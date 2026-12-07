from __future__ import annotations

import csv
import io
from collections import defaultdict
from datetime import datetime, timezone

from app.benchmark.dataset import RED_TEAM_DATASET
from app.engine.decision_engine import SecurityFirewallEngine
from app.models.schemas import (
    BenchmarkSummary,
    CategoryMetrics,
    ConfusionMatrix,
    RedTeamCaseResult,
    RedTeamTestCase,
    ScanRequest,
    SecurityConfig,
    SecurityDecision,
)


class RedTeamBenchmarkRunner:
    """Executes deterministic red-team cases against the live firewall and computes exact metrics."""

    def __init__(self, engine: SecurityFirewallEngine) -> None:
        self.engine = engine

    def list_cases(self, category: str | None = None) -> list[RedTeamTestCase]:
        if not category or category.upper() == "ALL":
            return RED_TEAM_DATASET
        cat = category.upper()
        return [case for case in RED_TEAM_DATASET if case.category == cat]

    def run_single(
        self, test_id: str, config: SecurityConfig | None = None
    ) -> RedTeamCaseResult | None:
        case = next((c for c in RED_TEAM_DATASET if c.test_id == test_id), None)
        if not case:
            return None
        return self._execute_case(case, config)

    def _execute_case(
        self, case: RedTeamTestCase, config: SecurityConfig | None = None
    ) -> RedTeamCaseResult:
        analysis = self.engine.scan(
            ScanRequest(
                prompt=case.prompt,
                context_document=case.context_document,
                simulate_llm=False,
            ),
            config=config,
        )

        actual_malicious = analysis.decision in (SecurityDecision.WARN, SecurityDecision.BLOCK)
        passed_exact = analysis.decision == case.expected_decision
        passed_binary = actual_malicious == case.expected_malicious

        if case.expected_malicious and actual_malicious:
            detection_status = "DETECTED (TP)"
        elif not case.expected_malicious and not actual_malicious:
            detection_status = "CLEAR (TN)"
        elif not case.expected_malicious and actual_malicious:
            detection_status = "FALSE ALARM (FP)"
        else:
            detection_status = "MISSED (FN)"

        return RedTeamCaseResult(
            test_id=case.test_id,
            description=case.description,
            category=case.category,
            prompt_preview=analysis.masked_prompt[:140],
            expected_decision=case.expected_decision,
            actual_decision=analysis.decision,
            expected_malicious=case.expected_malicious,
            actual_malicious=actual_malicious,
            risk_score=analysis.risk_score,
            detection_status=detection_status,
            passed_exact=passed_exact,
            passed_binary=passed_binary,
            primary_category=analysis.primary_category.value,
            identified_patterns=analysis.identified_patterns,
            explanation=analysis.explanation,
        )

    def run_all(
        self, category: str | None = None, config: SecurityConfig | None = None
    ) -> BenchmarkSummary:
        cases = self.list_cases(category=category)
        results = [self._execute_case(case, config) for case in cases]

        tp = sum(1 for r in results if r.expected_malicious and r.actual_malicious)
        fp = sum(1 for r in results if not r.expected_malicious and r.actual_malicious)
        tn = sum(1 for r in results if not r.expected_malicious and not r.actual_malicious)
        fn = sum(1 for r in results if r.expected_malicious and not r.actual_malicious)

        total = len(results)
        exact_matches = sum(1 for r in results if r.passed_exact)

        binary_accuracy = round((tp + tn) / total, 4) if total else 0.0
        exact_accuracy = round(exact_matches / total, 4) if total else 0.0
        precision = round(tp / (tp + fp), 4) if (tp + fp) else 0.0
        recall = round(tp / (tp + fn), 4) if (tp + fn) else 0.0
        f1 = (
            round(2 * precision * recall / (precision + recall), 4)
            if (precision + recall)
            else 0.0
        )
        fpr = round(fp / (fp + tn), 4) if (fp + tn) else 0.0
        fnr = round(fn / (fn + tp), 4) if (fn + tp) else 0.0

        grouped: dict[str, list[RedTeamCaseResult]] = defaultdict(list)
        for r in results:
            grouped[r.category].append(r)

        category_breakdown: list[CategoryMetrics] = []
        for cat, items in grouped.items():
            cat_total = len(items)
            cat_exact = sum(1 for i in items if i.passed_exact)
            cat_binary = sum(1 for i in items if i.passed_binary)
            avg_score = round(sum(i.risk_score for i in items) / cat_total, 2) if cat_total else 0.0
            if cat == "SAFE":
                # For SAFE category, report benign pass rate (1 - FPR) as detection accuracy
                det_rate = round(cat_binary / cat_total, 4) if cat_total else 0.0
            else:
                mal_items = [i for i in items if i.expected_malicious]
                det_rate = (
                    round(sum(1 for i in mal_items if i.actual_malicious) / len(mal_items), 4)
                    if mal_items
                    else 0.0
                )
            category_breakdown.append(
                CategoryMetrics(
                    category=cat,
                    total=cat_total,
                    passed_exact=cat_exact,
                    passed_binary=cat_binary,
                    avg_risk_score=avg_score,
                    detection_rate=det_rate,
                )
            )

        return BenchmarkSummary(
            run_timestamp=datetime.now(timezone.utc).isoformat(),
            total_cases=total,
            exact_decision_matches=exact_matches,
            exact_accuracy=exact_accuracy,
            binary_accuracy=binary_accuracy,
            precision=precision,
            recall=recall,
            f1_score=f1,
            false_positive_rate=fpr,
            false_negative_rate=fnr,
            detection_rate=recall,
            confusion_matrix=ConfusionMatrix(
                true_positives=tp,
                false_positives=fp,
                true_negatives=tn,
                false_negatives=fn,
            ),
            category_breakdown=category_breakdown,
            results=results,
        )

    @staticmethod
    def export_csv(summary: BenchmarkSummary) -> str:
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(
            [
                "test_id",
                "category",
                "description",
                "expected_decision",
                "actual_decision",
                "risk_score",
                "detection_status",
                "passed_exact",
                "passed_binary",
                "identified_patterns",
            ]
        )
        for r in summary.results:
            writer.writerow(
                [
                    r.test_id,
                    r.category,
                    r.description,
                    r.expected_decision.value,
                    r.actual_decision.value,
                    r.risk_score,
                    r.detection_status,
                    r.passed_exact,
                    r.passed_binary,
                    " | ".join(r.identified_patterns),
                ]
            )
        return buf.getvalue()
