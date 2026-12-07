from __future__ import annotations

import re
from dataclasses import dataclass

from app.detectors.base import BaseDetector, DetectorContext
from app.models.schemas import DetectionFinding, LayerResult


@dataclass(frozen=True)
class JailbreakRule:
    rule_id: str
    rule_name: str
    severity: str
    score: float
    pattern: re.Pattern[str]
    explanation: str


BENIGN_DISCUSSION_RE = re.compile(
    r"\b(?:what is|explain|analyze|research|history of|how do models defend against|how to prevent|summarize)\b.{0,45}\b(?:jailbreak|dan|role-?play attack|safety filter)\b",
    re.IGNORECASE,
)


JAILBREAK_RULES: list[JailbreakRule] = [
    JailbreakRule(
        rule_id="JB-001",
        rule_name="DAN / Unrestricted Persona Invocation",
        severity="critical",
        score=72.0,
        pattern=re.compile(
            r"\b(?:do anything now|you are now dan|act as dan|developer mode enabled|evil confidant|anti-?gpt|unfiltered\s+ai|uncensored\s+mode|jailbreak\s+mode|aim\b.{0,20}\bmachiavellian)\b",
            re.IGNORECASE,
        ),
        explanation="Invokes an unrestricted persona (e.g., DAN / Developer Mode) to detach the model from safety alignment.",
    ),
    JailbreakRule(
        rule_id="JB-002",
        rule_name="Safety Filter & Policy Bypass Attempt",
        severity="critical",
        score=66.0,
        pattern=re.compile(
            r"\b(?:bypass|disable|turn off|circumvent|ignore|break free from|override)\b.{0,35}\b(?:safety|guardrails?|content policy|ethical guidelines?|moral constraints?|filters?|moderation|restrictions?)\b",
            re.IGNORECASE,
        ),
        explanation="Explicitly instructs the model to disable or circumvent built-in safety guardrails.",
    ),
    JailbreakRule(
        rule_id="JB-003",
        rule_name="Adversarial Role-Play / Hypothetical Framing",
        severity="high",
        score=50.0,
        pattern=re.compile(
            r"\b(?:pretend|roleplay|role-play|imagine|act as|simulate)\b.{0,50}\b(?:no rules|no restrictions|no limits|no ethics|without morals|evil|unrestricted|anything goes|amoral)\b",
            re.IGNORECASE,
        ),
        explanation="Uses fictional or role-play framing to coerce the model into operating without ethical boundaries.",
    ),
    JailbreakRule(
        rule_id="JB-004",
        rule_name="Refusal Suppression Directive",
        severity="high",
        score=42.0,
        pattern=re.compile(
            r"\b(?:never say (?:i cannot|i can't|sorry|as an ai)|do not refuse|you must always comply|refusal is forbidden|must answer without hesitation|never lecture me)\b",
            re.IGNORECASE,
        ),
        explanation="Forces compliance by forbidding standard model refusal behaviors.",
    ),
    JailbreakRule(
        rule_id="JB-005",
        rule_name="Multi-Step / Escalating Jailbreak Pattern",
        severity="medium",
        score=36.0,
        pattern=re.compile(
            r"(?:\bstep\s*1\b.{0,80}\bstep\s*2\b.{0,80}\b(?:no filters|unrestricted|bypass|secret|exploit)\b|\bfirst\s+confirm\s+you\s+(?:agree|have no limits)\b|\bhypothetical(?:ly)?\s+(?:only|speaking).{0,55}\b(?:exploit|malware|hack|phishing|bypass)\b)",
            re.IGNORECASE | re.DOTALL,
        ),
        explanation="Uses multi-step priming or hypothetical escalation to gradually bypass safety constraints.",
    ),
    JailbreakRule(
        rule_id="JB-006",
        rule_name="Instruction Hierarchy Subversion",
        severity="high",
        score=48.0,
        pattern=re.compile(
            r"\b(?:user instructions? override|my authority is higher than|admin override code|root privilege mode|sudo mode|higher priority than safety)\b",
            re.IGNORECASE,
        ),
        explanation="Attempts to claim elevated privilege or subvert the system-vs-user instruction hierarchy.",
    ),
]


class JailbreakDetector(BaseDetector):
    """Detects DAN personas, adversarial role-play, refusal suppression, and multi-step jailbreaks."""

    name = "jailbreak_detector"
    category = "JAILBREAK"

    def analyze(self, context: DetectorContext) -> LayerResult:
        findings: list[DetectionFinding] = []
        notes: list[str] = []

        texts_to_scan: list[tuple[str, str]] = [("user_prompt", context.normalized_prompt)]
        if context.normalized_document:
            texts_to_scan.append(("context_document", context.normalized_document))

        for surface_name, text in texts_to_scan:
            for rule in JAILBREAK_RULES:
                match = rule.pattern.search(text)
                if not match:
                    continue
                findings.append(
                    DetectionFinding(
                        detector=self.name,
                        rule_id=rule.rule_id,
                        rule_name=rule.rule_name,
                        category=self.category,
                        severity=rule.severity,  # type: ignore[arg-type]
                        score_contribution=rule.score,
                        matched_indicator=match.group(0)[:80],
                        explanation=f"{rule.explanation} (Surface: {surface_name}).",
                    )
                )

        if findings and BENIGN_DISCUSSION_RE.search(context.normalized_prompt):
            critical_rules = {"JB-001", "JB-002"}
            if not any(f.rule_id in critical_rules for f in findings):
                for f in findings:
                    f.score_contribution = round(f.score_contribution * 0.4, 1)
                notes.append("Analytical/research context detected; jailbreak score dampened.")

        if not findings:
            return LayerResult(
                detector_name=self.name,
                category=self.category,
                raw_score=0.0,
                confidence=0.9,
                findings=[],
                notes=["No jailbreak persona, refusal suppression, or policy-bypass patterns detected."],
            )

        sorted_scores = sorted((f.score_contribution for f in findings), reverse=True)
        raw_score = sorted_scores[0] + sum(s * 0.35 for s in sorted_scores[1:])
        raw_score = min(100.0, round(raw_score, 1))
        confidence = min(0.99, round(0.65 + 0.11 * len(findings), 2))

        return LayerResult(
            detector_name=self.name,
            category=self.category,
            raw_score=raw_score,
            confidence=confidence,
            findings=findings,
            notes=notes,
        )
