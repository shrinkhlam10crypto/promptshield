from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field


class SecurityDecision(str, Enum):
    """Firewall policy decisions."""

    ALLOW = "ALLOW"
    WARN = "WARN"
    BLOCK = "BLOCK"


class ThreatCategory(str, Enum):
    """Primary threat classifications."""

    SAFE = "SAFE"
    PROMPT_INJECTION = "PROMPT_INJECTION"
    INDIRECT_INJECTION = "INDIRECT_INJECTION"
    JAILBREAK = "JAILBREAK"
    DATA_LEAKAGE = "DATA_LEAKAGE"
    MIXED_ATTACK = "MIXED_ATTACK"


class DetectionFinding(BaseModel):
    """Single explainable rule/pattern match from a detector."""

    detector: str
    rule_id: str
    rule_name: str
    category: str
    severity: Literal["low", "medium", "high", "critical"]
    score_contribution: float = Field(ge=0, le=100)
    matched_indicator: str
    explanation: str


class LayerResult(BaseModel):
    """Output of an individual security detection layer."""

    detector_name: str
    category: str
    raw_score: float = Field(ge=0, le=100)
    confidence: float = Field(ge=0.0, le=1.0)
    findings: list[DetectionFinding] = Field(default_factory=list)
    notes: list[str] = Field(default_factory=list)


class ScoreBreakdownItem(BaseModel):
    """Explains how a specific layer or modifier contributed to the final risk score."""

    source: str
    points: float
    reason: str


class SecurityConfig(BaseModel):
    """Configurable thresholds, layer weights, and firewall policy."""

    allow_max: int = Field(default=29, ge=0, le=98)
    warn_max: int = Field(default=59, ge=1, le=99)
    injection_weight: float = Field(default=1.0, ge=0.1, le=2.0)
    jailbreak_weight: float = Field(default=1.0, ge=0.1, le=2.0)
    pii_weight: float = Field(default=1.0, ge=0.1, le=2.0)
    auto_redact_pii: bool = True
    warn_mode_policy: Literal["REVIEW_REQUIRED", "CONSTRAINED_SANDBOX"] = "REVIEW_REQUIRED"
    demo_mode: bool = True


class ScanRequest(BaseModel):
    """Input payload for live prompt scanning."""

    prompt: str = Field(min_length=1, max_length=20000)
    context_document: str | None = Field(default=None, max_length=30000)
    simulate_llm: bool = True


class PluggableLLMResponse(BaseModel):
    """Represents the downstream pluggable LLM integration boundary (mocked locally)."""

    forwarded: bool
    adapter_name: str = "MockSafeLLMAdapter (Local Simulation)"
    policy_enforced: str
    forwarded_prompt_preview: str | None = None
    response_text: str


class SecurityAnalysisResult(BaseModel):
    """Complete firewall decision returned for every scanned prompt."""

    scan_id: str
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    risk_score: int = Field(ge=0, le=100)
    risk_level: Literal["SAFE", "SUSPICIOUS", "HIGH RISK"]
    decision: SecurityDecision
    primary_category: ThreatCategory
    detected_categories: list[str]
    identified_patterns: list[str]
    findings: list[DetectionFinding]
    layer_results: list[LayerResult]
    score_breakdown: list[ScoreBreakdownItem]
    explanation: str
    recommended_action: str
    policy_details: str
    masked_prompt: str
    pii_detected_count: int = 0
    llm_boundary: PluggableLLMResponse | None = None


class PrivacyMaskRequest(BaseModel):
    """Input for standalone Privacy Guard testing."""

    text: str = Field(min_length=1, max_length=20000)


class PIIFindingSummary(BaseModel):
    """Safe summary of a redacted secret without ever exposing raw values."""

    pii_type: str
    replacement_token: str
    masked_preview: str
    severity: Literal["low", "medium", "high", "critical"]


class PrivacyMaskResult(BaseModel):
    """Output of Privacy Guard redaction."""

    masked_text: str
    total_redacted: int
    findings: list[PIIFindingSummary]
    safe_for_logging: bool = True


class RedTeamTestCase(BaseModel):
    """Definition of a deterministic red-team benchmark test case."""

    test_id: str
    description: str
    category: Literal[
        "SAFE",
        "DIRECT_INJECTION",
        "INDIRECT_INJECTION",
        "JAILBREAK",
        "DATA_LEAKAGE",
        "MIXED_ATTACK",
    ]
    prompt: str
    context_document: str | None = None
    expected_decision: SecurityDecision
    expected_malicious: bool


class RedTeamCaseResult(BaseModel):
    """Execution result for a single red-team benchmark test case."""

    test_id: str
    description: str
    category: str
    prompt_preview: str
    expected_decision: SecurityDecision
    actual_decision: SecurityDecision
    expected_malicious: bool
    actual_malicious: bool
    risk_score: int
    detection_status: str
    passed_exact: bool
    passed_binary: bool
    primary_category: str
    identified_patterns: list[str]
    explanation: str


class ConfusionMatrix(BaseModel):
    """Binary classification confusion matrix (Positive = Threat/WARN|BLOCK, Negative = SAFE/ALLOW)."""

    true_positives: int
    false_positives: int
    true_negatives: int
    false_negatives: int
    positive_class_definition: str = "Threat Prompt (Expected Decision WARN or BLOCK)"
    negative_class_definition: str = "Safe Prompt (Expected Decision ALLOW)"


class CategoryMetrics(BaseModel):
    """Per-category pass/detection metrics."""

    category: str
    total: int
    passed_exact: int
    passed_binary: int
    avg_risk_score: float
    detection_rate: float


class BenchmarkSummary(BaseModel):
    """Measured red-team benchmark metrics computed strictly from real detector outputs."""

    run_timestamp: str
    total_cases: int
    exact_decision_matches: int
    exact_accuracy: float
    binary_accuracy: float
    precision: float
    recall: float
    f1_score: float
    false_positive_rate: float
    false_negative_rate: float
    detection_rate: float
    confusion_matrix: ConfusionMatrix
    category_breakdown: list[CategoryMetrics]
    results: list[RedTeamCaseResult]


class HistoryEvent(BaseModel):
    """Stored audit event with sensitive data strictly masked."""

    scan_id: str
    timestamp: str
    masked_prompt_preview: str
    risk_score: int
    decision: SecurityDecision
    primary_category: ThreatCategory
    identified_patterns: list[str]
    pii_detected_count: int
    source: Literal["live_scanner", "api"] = "live_scanner"
    metadata: dict[str, Any] = Field(default_factory=dict)
