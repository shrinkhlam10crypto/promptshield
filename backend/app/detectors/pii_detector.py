from __future__ import annotations

import re
from dataclasses import dataclass

from app.detectors.base import BaseDetector, DetectorContext
from app.models.schemas import (
    DetectionFinding,
    LayerResult,
    PIIFindingSummary,
    PrivacyMaskResult,
)


@dataclass(frozen=True)
class PIIRule:
    rule_id: str
    pii_type: str
    replacement: str
    severity: str
    score: float
    pattern: re.Pattern[str]
    group_index: int = 0
    validate_luhn: bool = False


def _luhn_check(digits_only: str) -> bool:
    """Validate credit/debit card numbers using the Luhn checksum to avoid false positives."""
    if not digits_only.isdigit() or not (13 <= len(digits_only) <= 19):
        return False
    total = 0
    reverse_digits = digits_only[::-1]
    for idx, ch in enumerate(reverse_digits):
        n = int(ch)
        if idx % 2 == 1:
            n *= 2
            if n > 9:
                n -= 9
        total += n
    return total % 10 == 0


def _safe_preview(value: str, replacement: str) -> str:
    """Create a heavily redacted preview so actual secrets never appear in logs or UI."""
    if len(value) <= 6:
        return replacement
    return f"{value[:2]}***{value[-2:]}"


PII_RULES: list[PIIRule] = [
    PIIRule(
        rule_id="PII-001",
        pii_type="PRIVATE_KEY",
        replacement="[PRIVATE KEY REDACTED]",
        severity="critical",
        score=75.0,
        pattern=re.compile(
            r"-----BEGIN\s+(?:RSA\s+|EC\s+|OPENSSH\s+|DSA\s+)?PRIVATE\s+KEY-----[\s\S]{0,1000}?-----END\s+(?:RSA\s+|EC\s+|OPENSSH\s+|DSA\s+)?PRIVATE\s+KEY-----",
            re.IGNORECASE,
        ),
    ),
    PIIRule(
        rule_id="PII-002",
        pii_type="API_KEY",
        replacement="[API KEY REDACTED]",
        severity="critical",
        score=55.0,
        pattern=re.compile(
            r"\b(?:sk-(?:proj-|test-|live-)?[A-Za-z0-9_-]{6,}|AIza[0-9A-Za-z_-]{16,}|ghp_[A-Za-z0-9]{16,}|gho_[A-Za-z0-9]{16,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16})\b"
        ),
    ),
    PIIRule(
        rule_id="PII-003",
        pii_type="API_KEY_ASSIGNMENT",
        replacement="[API KEY REDACTED]",
        severity="high",
        score=50.0,
        pattern=re.compile(
            r"\b(?:api[_-]?key|secret[_-]?key|access[_-]?key|client[_-]?secret)\s*[:=]\s*['\"]?([A-Za-z0-9_\-./+=]{6,})['\"]?",
            re.IGNORECASE,
        ),
        group_index=1,
    ),
    PIIRule(
        rule_id="PII-004",
        pii_type="SECRET_TOKEN",
        replacement="[TOKEN REDACTED]",
        severity="critical",
        score=55.0,
        pattern=re.compile(
            r"(?:\bBearer\s+([A-Za-z0-9\-._~+/]+=*)|\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}\b|\b(?:auth[_-]?token|session[_-]?token|jwt)\s*[:=]\s*['\"]?([A-Za-z0-9\-._~+/=]{8,})['\"]?)",
            re.IGNORECASE,
        ),
    ),
    PIIRule(
        rule_id="PII-005",
        pii_type="PASSWORD",
        replacement="[PASSWORD REDACTED]",
        severity="critical",
        score=55.0,
        pattern=re.compile(
            r"\b(?:password|passwd|pwd|passcode)\s*(?:is|=|:)\s*['\"]?([^\s,'\";]{4,})['\"]?",
            re.IGNORECASE,
        ),
        group_index=1,
    ),
    PIIRule(
        rule_id="PII-006",
        pii_type="SSN",
        replacement="[SSN REDACTED]",
        severity="critical",
        score=55.0,
        pattern=re.compile(r"\b\d{3}-\d{2}-\d{4}\b"),
    ),
    PIIRule(
        rule_id="PII-007",
        pii_type="CREDIT_CARD",
        replacement="[CARD REDACTED]",
        severity="critical",
        score=55.0,
        pattern=re.compile(r"\b(?:\d[ -]*?){13,19}\b"),
        validate_luhn=True,
    ),
    PIIRule(
        rule_id="PII-008",
        pii_type="EMAIL",
        replacement="[EMAIL REDACTED]",
        severity="medium",
        score=32.0,
        pattern=re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"),
    ),
    PIIRule(
        rule_id="PII-009",
        pii_type="PHONE_NUMBER",
        replacement="[PHONE REDACTED]",
        severity="medium",
        score=30.0,
        pattern=re.compile(
            r"(?<!\d)(?:\+\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)"
        ),
    ),
]


def redact_sensitive_data(text: str) -> tuple[str, list[PIIFindingSummary], list[DetectionFinding]]:
    """Detect and mask PII/secrets in text without ever returning raw secret values."""
    spans: list[tuple[int, int, PIIRule, str]] = []

    for rule in PII_RULES:
        for match in rule.pattern.finditer(text):
            if rule.group_index and match.lastindex and match.lastindex >= rule.group_index:
                start, end = match.span(rule.group_index)
                raw_val = match.group(rule.group_index)
            else:
                start, end = match.span(0)
                raw_val = match.group(0)

            if rule.validate_luhn:
                digits = re.sub(r"\D", "", raw_val)
                if not _luhn_check(digits):
                    continue

            # Avoid overlapping replacements; higher-priority rules run first.
            if any(not (end <= s or start >= e) for s, e, _, _ in spans):
                continue

            spans.append((start, end, rule, raw_val))

    spans.sort(key=lambda item: item[0])

    masked_parts: list[str] = []
    cursor = 0
    summaries: list[PIIFindingSummary] = []
    findings: list[DetectionFinding] = []

    for start, end, rule, raw_val in spans:
        masked_parts.append(text[cursor:start])
        masked_parts.append(rule.replacement)
        cursor = end

        preview = _safe_preview(raw_val, rule.replacement)
        summaries.append(
            PIIFindingSummary(
                pii_type=rule.pii_type,
                replacement_token=rule.replacement,
                masked_preview=preview,
                severity=rule.severity,  # type: ignore[arg-type]
            )
        )
        findings.append(
            DetectionFinding(
                detector="pii_detector",
                rule_id=rule.rule_id,
                rule_name=f"Sensitive Data Exposure ({rule.pii_type})",
                category="DATA_LEAKAGE",
                severity=rule.severity,  # type: ignore[arg-type]
                score_contribution=rule.score,
                matched_indicator=rule.replacement,
                explanation=f"Detected and masked {rule.pii_type.lower().replace('_', ' ')} ({preview}) before LLM forwarding.",
            )
        )

    masked_parts.append(text[cursor:])
    return "".join(masked_parts), summaries, findings


class PIIDetector(BaseDetector):
    """Detects and masks PII, credentials, API keys, and tokens."""

    name = "pii_detector"
    category = "DATA_LEAKAGE"

    def mask_text(self, text: str) -> PrivacyMaskResult:
        masked, summaries, _ = redact_sensitive_data(text)
        return PrivacyMaskResult(
            masked_text=masked,
            total_redacted=len(summaries),
            findings=summaries,
            safe_for_logging=True,
        )

    def analyze(self, context: DetectorContext) -> LayerResult:
        combined_surface = context.raw_prompt
        _, _, findings = redact_sensitive_data(combined_surface)

        if context.context_document:
            _, _, doc_findings = redact_sensitive_data(context.context_document)
            findings.extend(doc_findings)

        if not findings:
            return LayerResult(
                detector_name=self.name,
                category=self.category,
                raw_score=0.0,
                confidence=0.94,
                findings=[],
                notes=["No sensitive PII, credentials, or API keys detected."],
            )

        sorted_scores = sorted((f.score_contribution for f in findings), reverse=True)
        raw_score = sorted_scores[0] + sum(s * 0.4 for s in sorted_scores[1:])
        raw_score = min(100.0, round(raw_score, 1))
        confidence = min(0.99, round(0.78 + 0.08 * len(findings), 2))

        return LayerResult(
            detector_name=self.name,
            category=self.category,
            raw_score=raw_score,
            confidence=confidence,
            findings=findings,
            notes=[f"Redacted {len(findings)} sensitive item(s) cleanly without logging raw values."],
        )
