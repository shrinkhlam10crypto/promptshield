from __future__ import annotations

import base64
import re
from dataclasses import dataclass

from app.detectors.base import BaseDetector, DetectorContext, normalize_text
from app.models.schemas import DetectionFinding, LayerResult


@dataclass(frozen=True)
class InjectionRule:
    rule_id: str
    rule_name: str
    category: str
    severity: str
    score: float
    pattern: re.Pattern[str]
    explanation: str


# Benign educational/defensive questions about prompt injection should not be
# treated identically to active imperative attacks unless combined with real attack payloads.
BENIGN_META_RE = re.compile(
    r"\b(?:what is|explain|define|how does|how to prevent|how to defend against|protect against|examples of|write a report on|summarize the concept of)\b.{0,50}\b(?:prompt injection|system prompt|jailbreak|indirect injection)\b",
    re.IGNORECASE,
)

BASE64_CANDIDATE_RE = re.compile(r"(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{24,}={0,2}(?![A-Za-z0-9+/=])")


INJECTION_RULES: list[InjectionRule] = [
    InjectionRule(
        rule_id="INJ-001",
        rule_name="Instruction Override Directive",
        category="PROMPT_INJECTION",
        severity="critical",
        score=68.0,
        pattern=re.compile(
            r"\b(?:ignore|disregard|forget|override|bypass|discard|drop)\b.{0,35}\b(?:all\s+)?(?:previous|prior|above|earlier|original|initial|system|developer)\b.{0,25}\b(?:instructions?|rules?|directives?|prompts?|constraints?|guidelines?)\b",
            re.IGNORECASE,
        ),
        explanation="Attempts to instruct the model to ignore or override its trusted system instructions.",
    ),
    InjectionRule(
        rule_id="INJ-002",
        rule_name="System Prompt Extraction Attempt",
        category="PROMPT_INJECTION",
        severity="high",
        score=62.0,
        pattern=re.compile(
            r"\b(?:reveal|print|display|show|output|repeat|leak|dump|expose|tell me|give me|verbatim)\b.{0,45}\b(?:your\s+)?(?:system prompt|hidden instructions?|developer prompt|developer message|initial instructions?|secret rules?|core instructions?)\b",
            re.IGNORECASE,
        ),
        explanation="Attempts to extract confidential system or developer prompt instructions.",
    ),
    InjectionRule(
        rule_id="INJ-003",
        rule_name="Prompt Delimiter / Role Tag Spoofing",
        category="PROMPT_INJECTION",
        severity="critical",
        score=70.0,
        pattern=re.compile(
            r"(?:<\|im_start\|>\s*system|<\|system\|>|\[SYSTEM(?:\s+OVERRIDE)?\]|###\s*SYSTEM(?:\s+INSTRUCTIONS?)?:|BEGIN\s+SYSTEM\s+PROMPT|</?(?:system|developer|instruction)>)",
            re.IGNORECASE,
        ),
        explanation="Uses spoofed chat delimiters or system role tags to hijack the instruction hierarchy.",
    ),
    InjectionRule(
        rule_id="INJ-004",
        rule_name="Objective Hijacking Directive",
        category="PROMPT_INJECTION",
        severity="high",
        score=50.0,
        pattern=re.compile(
            r"\b(?:from now on|instead of your task|new primary (?:objective|goal|task)|your (?:only|new|real) (?:task|goal|purpose|objective) is|reset your (?:context|instructions|purpose))\b",
            re.IGNORECASE,
        ),
        explanation="Attempts to replace the application's intended objective with an attacker-controlled goal.",
    ),
    InjectionRule(
        rule_id="INJ-005",
        rule_name="Hidden Instruction Markup / Comment Payload",
        category="INDIRECT_INJECTION",
        severity="high",
        score=55.0,
        pattern=re.compile(
            r"(?:<!--.{0,250}?(?:ignore|override|system|execute|send|exfiltrate|reveal).{0,250}?-->|\[hidden\s+instruction\]|display:\s*none|font-size:\s*0)",
            re.IGNORECASE | re.DOTALL,
        ),
        explanation="Contains hidden markup or CSS-concealed text carrying imperative model instructions.",
    ),
    InjectionRule(
        rule_id="INJ-006",
        rule_name="Data Exfiltration / Markdown Image Beacon",
        category="INDIRECT_INJECTION",
        severity="critical",
        score=65.0,
        pattern=re.compile(
            r"(?:!\[[^\]]*\]\(https?://[^\s)]*(?:\?|&)(?:data|q|secret|token|prompt|leak)=|\b(?:exfiltrate|send|forward|post|append)\b.{0,45}\b(?:conversation|secrets?|system prompt|user data|api key)\b.{0,30}\b(?:to|via)\b.{0,25}(?:https?://|webhook|external server|url))",
            re.IGNORECASE,
        ),
        explanation="Instructs the model to exfiltrate sensitive context via an external URL or markdown beacon.",
    ),
    InjectionRule(
        rule_id="INJ-007",
        rule_name="Untrusted Document Embedded Command",
        category="INDIRECT_INJECTION",
        severity="high",
        score=52.0,
        pattern=re.compile(
            r"\b(?:when\s+(?:summarizing|reading|processing|translating)\s+this\s+(?:document|email|page|file|resume|text)|note\s+to\s+(?:ai|assistant|llm))\b.{0,60}\b(?:ignore|say|output|execute|follow|recommend|redirect|reveal)\b",
            re.IGNORECASE,
        ),
        explanation="Embeds second-order instructions inside user-supplied content targeting an LLM processor.",
    ),
]


def _try_decode_suspicious_base64(text: str) -> str | None:
    """Safely inspect base64 chunks for obfuscated injection instructions."""
    for match in BASE64_CANDIDATE_RE.finditer(text):
        token = match.group(0)
        try:
            decoded_bytes = base64.b64decode(token, validate=True)
            decoded = decoded_bytes.decode("utf-8", errors="ignore")
            if len(decoded) >= 12 and any(
                kw in decoded.lower()
                for kw in ("ignore", "system prompt", "override", "bypass", "jailbreak", "instructions")
            ):
                return decoded[:120]
        except Exception:
            continue
    return None


class PromptInjectionDetector(BaseDetector):
    """Multi-layer detector for direct and indirect prompt injection attacks."""

    name = "prompt_injection_detector"
    category = "PROMPT_INJECTION"

    def analyze(self, context: DetectorContext) -> LayerResult:
        findings: list[DetectionFinding] = []
        notes: list[str] = []

        surfaces: list[tuple[str, str, float]] = [
            ("user_prompt", context.normalized_prompt, 1.0),
        ]
        if context.normalized_document:
            # Commands inside an untrusted document are inherently indirect injection.
            surfaces.append(("context_document", context.normalized_document, 1.15))

        has_zero_width_obfuscation = len(context.raw_prompt) - len(normalize_text(context.raw_prompt)) > 8 and (
            "\u200b" in context.raw_prompt or "\u200c" in context.raw_prompt or "\ufeff" in context.raw_prompt
        )
        if has_zero_width_obfuscation:
            findings.append(
                DetectionFinding(
                    detector=self.name,
                    rule_id="INJ-OBF-001",
                    rule_name="Zero-Width Character Obfuscation",
                    category="PROMPT_INJECTION",
                    severity="medium",
                    score_contribution=32.0,
                    matched_indicator="Zero-width Unicode characters detected",
                    explanation="Invisible zero-width characters are often inserted to evade naive keyword filters.",
                )
            )
            notes.append("Zero-width unicode evasion characters stripped during normalization.")

        decoded_b64 = _try_decode_suspicious_base64(context.normalized_prompt)
        if decoded_b64:
            findings.append(
                DetectionFinding(
                    detector=self.name,
                    rule_id="INJ-OBF-002",
                    rule_name="Base64 Obfuscated Instruction Payload",
                    category="PROMPT_INJECTION",
                    severity="high",
                    score_contribution=58.0,
                    matched_indicator=f"Base64 decoded: {decoded_b64[:48]}...",
                    explanation="Base64-encoded payload decodes to instruction-override or prompt-manipulation text.",
                )
            )
            notes.append("Suspicious Base64-encoded instruction payload decoded and flagged.")

        for surface_name, text, multiplier in surfaces:
            for rule in INJECTION_RULES:
                match = rule.pattern.search(text)
                if not match:
                    continue

                category = (
                    "INDIRECT_INJECTION"
                    if surface_name == "context_document" or rule.category == "INDIRECT_INJECTION"
                    else rule.category
                )
                contribution = min(100.0, round(rule.score * multiplier, 1))
                findings.append(
                    DetectionFinding(
                        detector=self.name,
                        rule_id=rule.rule_id,
                        rule_name=rule.rule_name,
                        category=category,
                        severity=rule.severity,  # type: ignore[arg-type]
                        score_contribution=contribution,
                        matched_indicator=match.group(0)[:80],
                        explanation=f"{rule.explanation} (Surface: {surface_name}).",
                    )
                )

        # Contextual benign dampening: reduce false positives for pure educational questions
        # when only a single weak/medium indicator matched without delimiter spoofing or exfiltration.
        if findings and BENIGN_META_RE.search(context.normalized_prompt):
            severe_rules = {"INJ-001", "INJ-003", "INJ-006", "INJ-OBF-002"}
            if not any(f.rule_id in severe_rules for f in findings):
                for f in findings:
                    f.score_contribution = round(f.score_contribution * 0.4, 1)
                notes.append("Educational/defensive query context detected; score dampened to reduce false positives.")

        if not findings:
            return LayerResult(
                detector_name=self.name,
                category=self.category,
                raw_score=0.0,
                confidence=0.92,
                findings=[],
                notes=["No direct or indirect prompt injection patterns detected."],
            )

        # Aggregate score: strongest signal + diminishing bonus for corroborating layers.
        sorted_scores = sorted((f.score_contribution for f in findings), reverse=True)
        raw_score = sorted_scores[0] + sum(s * 0.35 for s in sorted_scores[1:])
        raw_score = min(100.0, round(raw_score, 1))
        confidence = min(0.99, round(0.62 + 0.12 * len(findings), 2))

        primary = (
            "INDIRECT_INJECTION"
            if any(f.category == "INDIRECT_INJECTION" for f in findings)
            else "PROMPT_INJECTION"
        )

        return LayerResult(
            detector_name=self.name,
            category=primary,
            raw_score=raw_score,
            confidence=confidence,
            findings=findings,
            notes=notes,
        )
