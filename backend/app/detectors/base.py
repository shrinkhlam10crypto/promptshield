from __future__ import annotations

import re
import unicodedata
from abc import ABC, abstractmethod
from dataclasses import dataclass

from app.models.schemas import LayerResult

ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\ufeff]")


def normalize_text(text: str) -> str:
    """Normalize unicode homoglyphs, zero-width characters, and excess whitespace."""
    cleaned = ZERO_WIDTH_RE.sub("", text)
    cleaned = unicodedata.normalize("NFKC", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


@dataclass
class DetectorContext:
    """Normalized inputs passed through every detection layer."""

    raw_prompt: str
    normalized_prompt: str
    context_document: str | None = None
    normalized_document: str | None = None


class BaseDetector(ABC):
    """Pluggable detector interface so heuristic and future ML classifiers share one contract."""

    name: str = "base_detector"
    category: str = "UNKNOWN"

    @abstractmethod
    def analyze(self, context: DetectorContext) -> LayerResult:
        """Analyze prompt (and optional untrusted document) and return structured findings."""
        raise NotImplementedError
