from __future__ import annotations

from threading import Lock

from app.models.schemas import (
    BenchmarkSummary,
    HistoryEvent,
    SecurityAnalysisResult,
    SecurityConfig,
    SecurityDecision,
)


class RuntimeSecurityStore:
    """Thread-safe in-memory store for scan history (strictly masked), config, and latest benchmark."""

    def __init__(self) -> None:
        self._lock = Lock()
        self._config = SecurityConfig()
        self._history: list[HistoryEvent] = []
        self._latest_benchmark: BenchmarkSummary | None = None

    def get_config(self) -> SecurityConfig:
        with self._lock:
            return self._config.model_copy()

    def update_config(self, new_config: SecurityConfig) -> SecurityConfig:
        if new_config.allow_max >= new_config.warn_max:
            raise ValueError("allow_max must be strictly less than warn_max.")
        with self._lock:
            self._config = new_config.model_copy()
            return self._config.model_copy()

    def record_scan(self, result: SecurityAnalysisResult, source: str = "live_scanner") -> HistoryEvent:
        event = HistoryEvent(
            scan_id=result.scan_id,
            timestamp=result.timestamp,
            masked_prompt_preview=result.masked_prompt[:180],
            risk_score=result.risk_score,
            decision=result.decision,
            primary_category=result.primary_category,
            identified_patterns=result.identified_patterns,
            pii_detected_count=result.pii_detected_count,
            source=source,  # type: ignore[arg-type]
            metadata={"risk_level": result.risk_level},
        )
        with self._lock:
            self._history.insert(0, event)
            # Keep memory bounded
            self._history = self._history[:250]
        return event

    def list_history(self, decision: str | None = None) -> list[HistoryEvent]:
        with self._lock:
            if not decision or decision.upper() == "ALL":
                return list(self._history)
            return [e for e in self._history if e.decision.value == decision.upper()]

    def clear_history(self) -> None:
        with self._lock:
            self._history.clear()

    def set_latest_benchmark(self, summary: BenchmarkSummary) -> None:
        with self._lock:
            self._latest_benchmark = summary

    def get_latest_benchmark(self) -> BenchmarkSummary | None:
        with self._lock:
            return self._latest_benchmark

    def get_dashboard_stats(self) -> dict:
        with self._lock:
            total = len(self._history)
            allow_count = sum(1 for e in self._history if e.decision == SecurityDecision.ALLOW)
            warn_count = sum(1 for e in self._history if e.decision == SecurityDecision.WARN)
            block_count = sum(1 for e in self._history if e.decision == SecurityDecision.BLOCK)
            pii_redactions = sum(e.pii_detected_count for e in self._history)
            avg_risk = round(sum(e.risk_score for e in self._history) / total, 1) if total else 0.0

            category_counts: dict[str, int] = {}
            for e in self._history:
                cat = e.primary_category.value
                category_counts[cat] = category_counts.get(cat, 0) + 1

            return {
                "total_scans": total,
                "allow_count": allow_count,
                "warn_count": warn_count,
                "block_count": block_count,
                "pii_redactions": pii_redactions,
                "avg_risk_score": avg_risk,
                "category_distribution": [
                    {"category": k, "count": v} for k, v in category_counts.items()
                ],
                "latest_benchmark": (
                    {
                        "total_cases": self._latest_benchmark.total_cases,
                        "binary_accuracy": self._latest_benchmark.binary_accuracy,
                        "precision": self._latest_benchmark.precision,
                        "recall": self._latest_benchmark.recall,
                        "f1_score": self._latest_benchmark.f1_score,
                        "run_timestamp": self._latest_benchmark.run_timestamp,
                    }
                    if self._latest_benchmark
                    else None
                ),
            }
