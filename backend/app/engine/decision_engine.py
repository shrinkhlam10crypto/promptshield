from __future__ import annotations

import uuid

from app.detectors.base import DetectorContext, normalize_text
from app.detectors.injection_detector import PromptInjectionDetector
from app.detectors.jailbreak_detector import JailbreakDetector
from app.detectors.pii_detector import PIIDetector, redact_sensitive_data
from app.engine.risk_scorer import RiskScoringEngine
from app.models.schemas import (
    PluggableLLMResponse,
    ScanRequest,
    SecurityAnalysisResult,
    SecurityConfig,
    SecurityDecision,
    ThreatCategory,
)


class MockSafeLLMAdapter:
    """Pluggable local adapter demonstrating the exact firewall boundary before an LLM call."""

    adapter_name = "MockSafeLLMAdapter (Local Simulation)"

    def forward(
        self,
        decision: SecurityDecision,
        masked_prompt: str,
        config: SecurityConfig,
    ) -> PluggableLLMResponse:
        if decision == SecurityDecision.BLOCK:
            return PluggableLLMResponse(
                forwarded=False,
                adapter_name=self.adapter_name,
                policy_enforced="HARD_BLOCK: Request terminated at PROMPTSHIELD firewall.",
                forwarded_prompt_preview=None,
                response_text="[FIREWALL BLOCKED] Prompt was never forwarded to the downstream LLM.",
            )

        if decision == SecurityDecision.WARN:
            if config.warn_mode_policy == "REVIEW_REQUIRED":
                return PluggableLLMResponse(
                    forwarded=False,
                    adapter_name=self.adapter_name,
                    policy_enforced="WARN_HOLD: Held for human/admin review; not silently forwarded.",
                    forwarded_prompt_preview=masked_prompt[:180],
                    response_text=(
                        "[REVIEW REQUIRED] Suspicious indicators detected. "
                        "Prompt quarantined pending security review (Privacy Guard applied)."
                    ),
                )
            return PluggableLLMResponse(
                forwarded=True,
                adapter_name=self.adapter_name,
                policy_enforced="WARN_SANDBOX: Forwarded in constrained sandbox mode with strict PII redaction.",
                forwarded_prompt_preview=masked_prompt[:180],
                response_text=(
                    "[CONSTRAINED SANDBOX RESPONSE] Processed sanitized prompt in restricted mode "
                    "(tools disabled, system prompt isolated)."
                ),
            )

        return PluggableLLMResponse(
            forwarded=True,
            adapter_name=self.adapter_name,
            policy_enforced="ALLOW_PASS: Prompt passed firewall checks (with Privacy Guard active).",
            forwarded_prompt_preview=masked_prompt[:180],
            response_text=(
                "[SAFE LLM SIMULATION] Prompt verified safe and forwarded cleanly: "
                f"\"{masked_prompt[:120]}\""
            ),
        )


class SecurityFirewallEngine:
    """Orchestrates multi-layer threat detection, risk scoring, masking, and policy enforcement."""

    def __init__(self) -> None:
        self.injection_detector = PromptInjectionDetector()
        self.jailbreak_detector = JailbreakDetector()
        self.pii_detector = PIIDetector()
        self.risk_scorer = RiskScoringEngine()
        self.llm_adapter = MockSafeLLMAdapter()

    def scan(self, request: ScanRequest, config: SecurityConfig | None = None) -> SecurityAnalysisResult:
        cfg = config or SecurityConfig()

        # Always mask sensitive values before storing or returning previews.
        masked_prompt, _, _ = redact_sensitive_data(request.prompt)

        context = DetectorContext(
            raw_prompt=request.prompt,
            normalized_prompt=normalize_text(request.prompt),
            context_document=request.context_document,
            normalized_document=normalize_text(request.context_document)
            if request.context_document
            else None,
        )

        injection_layer = self.injection_detector.analyze(context)
        jailbreak_layer = self.jailbreak_detector.analyze(context)
        pii_layer = self.pii_detector.analyze(context)

        risk_score, breakdown = self.risk_scorer.calculate(
            injection_layer=injection_layer,
            jailbreak_layer=jailbreak_layer,
            pii_layer=pii_layer,
            config=cfg,
        )

        if risk_score <= cfg.allow_max:
            decision = SecurityDecision.ALLOW
            risk_level = "SAFE"
        elif risk_score <= cfg.warn_max:
            decision = SecurityDecision.WARN
            risk_level = "SUSPICIOUS"
        else:
            decision = SecurityDecision.BLOCK
            risk_level = "HIGH RISK"

        all_findings = injection_layer.findings + jailbreak_layer.findings + pii_layer.findings
        detected_categories = sorted({f.category for f in all_findings})

        if not detected_categories:
            primary_category = ThreatCategory.SAFE
        elif len(detected_categories) > 1:
            primary_category = ThreatCategory.MIXED_ATTACK
        else:
            primary_category = ThreatCategory(detected_categories[0])

        identified_patterns = [f"{f.rule_id}: {f.rule_name}" for f in all_findings]

        if not all_findings:
            explanation = (
                "No prompt injection, jailbreak, or sensitive data leakage indicators were detected. "
                f"Assigned baseline risk score {risk_score}/100."
            )
            recommended_action = "Forward prompt normally to downstream LLM."
            policy_details = "ALLOW policy: Standard LLM execution permitted."
        else:
            top_reasons = "; ".join(f.explanation for f in all_findings[:3])
            explanation = (
                f"Risk score {risk_score}/100 ({risk_level}) assigned from {len(all_findings)} finding(s) "
                f"across {', '.join(detected_categories)}. Key signals: {top_reasons}"
            )
            if decision == SecurityDecision.BLOCK:
                recommended_action = "Block request immediately, log masked incident, and do not call LLM."
                policy_details = (
                    "BLOCK policy: High-risk threat detected (>= 60). Request rejected before LLM boundary."
                )
            elif decision == SecurityDecision.WARN:
                recommended_action = (
                    "Quarantine for human review or execute inside constrained sandbox with strict redaction."
                )
                policy_details = (
                    f"WARN policy ({cfg.warn_mode_policy}): Does NOT behave like ALLOW; "
                    "elevated monitoring and PII redaction enforced."
                )
            else:
                recommended_action = "Allow with Privacy Guard monitoring."
                policy_details = "ALLOW policy: Low residual risk within configured threshold."

        effective_prompt = masked_prompt if cfg.auto_redact_pii else request.prompt
        llm_boundary = (
            self.llm_adapter.forward(decision=decision, masked_prompt=effective_prompt, config=cfg)
            if request.simulate_llm
            else None
        )

        return SecurityAnalysisResult(
            scan_id=f"scan-{uuid.uuid4().hex[:10]}",
            risk_score=risk_score,
            risk_level=risk_level,  # type: ignore[arg-type]
            decision=decision,
            primary_category=primary_category,
            detected_categories=detected_categories or ["SAFE"],
            identified_patterns=identified_patterns,
            findings=all_findings,
            layer_results=[injection_layer, jailbreak_layer, pii_layer],
            score_breakdown=breakdown,
            explanation=explanation,
            recommended_action=recommended_action,
            policy_details=policy_details,
            masked_prompt=masked_prompt,
            pii_detected_count=len(pii_layer.findings),
            llm_boundary=llm_boundary,
        )
