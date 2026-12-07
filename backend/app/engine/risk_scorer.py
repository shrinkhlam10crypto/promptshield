from __future__ import annotations

from app.models.schemas import LayerResult, ScoreBreakdownItem, SecurityConfig


class RiskScoringEngine:
    """Aggregates multi-layer detector scores into an explainable 0-100 risk score."""

    def calculate(
        self,
        injection_layer: LayerResult,
        jailbreak_layer: LayerResult,
        pii_layer: LayerResult,
        config: SecurityConfig,
    ) -> tuple[int, list[ScoreBreakdownItem]]:
        breakdown: list[ScoreBreakdownItem] = []

        weighted_inj = min(100.0, injection_layer.raw_score * config.injection_weight)
        weighted_jb = min(100.0, jailbreak_layer.raw_score * config.jailbreak_weight)
        weighted_pii = min(100.0, pii_layer.raw_score * config.pii_weight)

        active_layers = [
            ("Prompt Injection Layer", weighted_inj, injection_layer),
            ("Jailbreak Detection Layer", weighted_jb, jailbreak_layer),
            ("Sensitive Data (PII) Layer", weighted_pii, pii_layer),
        ]

        non_zero = [(name, score, layer) for name, score, layer in active_layers if score > 0]
        if not non_zero:
            breakdown.append(
                ScoreBreakdownItem(
                    source="Baseline Check",
                    points=0.0,
                    reason="All three security layers returned 0 risk.",
                )
            )
            return 0, breakdown

        # Primary driver contributes 100%, secondary active layers add weighted reinforcement
        # so multi-vector attacks escalate reliably into HIGH RISK.
        non_zero.sort(key=lambda item: item[1], reverse=True)
        total = 0.0
        for idx, (name, score, layer) in enumerate(non_zero):
            factor = 1.0 if idx == 0 else 0.45
            contribution = round(score * factor, 1)
            total += contribution
            breakdown.append(
                ScoreBreakdownItem(
                    source=name,
                    points=contribution,
                    reason=(
                        f"{len(layer.findings)} rule(s) triggered "
                        f"(raw={layer.raw_score}, factor={factor})."
                    ),
                )
            )

        # Multi-vector synergy bonus when 2+ independent threat vectors fire simultaneously.
        if len(non_zero) >= 2:
            synergy_bonus = 12.0 if len(non_zero) == 2 else 20.0
            total += synergy_bonus
            breakdown.append(
                ScoreBreakdownItem(
                    source="Multi-Vector Synergy Bonus",
                    points=synergy_bonus,
                    reason=f"{len(non_zero)} distinct threat categories triggered concurrently.",
                )
            )

        final_score = max(0, min(100, int(round(total))))
        return final_score, breakdown
