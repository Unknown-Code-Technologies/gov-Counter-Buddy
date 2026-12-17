"""Shared Google GenAI client, environment loader, and transient retry helper.

Owner: Sonal (Voice & AI Core).
Loads `.env` from the repository root (never exposing secrets to the frontend).
Supports both Gemini Developer API (`GEMINI_API_KEY`) and Vertex AI (`GOOGLE_GENAI_USE_VERTEXAI=true`).
Includes exponential backoff retry for transient HTTP 503 / 429 provider errors (BUG-004).
"""

from __future__ import annotations

import logging
import os
import time
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

from dotenv import load_dotenv
from google import genai
from google.genai import errors as genai_errors

logger = logging.getLogger("counter_buddy.gemini")

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
ENV_PATH = REPO_ROOT / ".env"

if ENV_PATH.is_file():
    load_dotenv(ENV_PATH, override=False)

RETRYABLE_HTTP_CODES = frozenset({429, 503})
RETRYABLE_STATUS_TOKENS = (
    "503",
    "429",
    "unavailable",
    "resource_exhausted",
    "high demand",
    "timed out",
    "timeout",
    "temporarily unavailable",
)


class GeminiConfigError(RuntimeError):
    """Raised when Gemini credentials or model settings are missing."""


def get_auth_mode() -> Literal["vertex_ai", "ai_studio"]:
    use_vertex = os.getenv("GOOGLE_GENAI_USE_VERTEXAI", "false").strip().lower() in {
        "1",
        "true",
        "yes",
    }
    return "vertex_ai" if use_vertex else "ai_studio"


def get_standard_model() -> str:
    default_model = "gemini-3-flash-preview" if get_auth_mode() == "vertex_ai" else "gemini-3.1-flash-lite"
    return os.getenv("GEMINI_MODEL", default_model).strip() or default_model


def get_live_model() -> str:
    return os.getenv("GEMINI_LIVE_MODEL", "").strip()


@lru_cache(maxsize=1)
def get_genai_client() -> genai.Client:
    """Create and cache a google-genai Client from `.env` configuration."""
    if get_auth_mode() == "vertex_ai":
        project = os.getenv("GOOGLE_CLOUD_PROJECT", "").strip()
        location = os.getenv("GOOGLE_CLOUD_LOCATION", "global").strip() or "global"
        if not project:
            raise GeminiConfigError(
                "GOOGLE_GENAI_USE_VERTEXAI=true, but GOOGLE_CLOUD_PROJECT is not set in .env."
            )
        return genai.Client(vertexai=True, project=project, location=location)

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise GeminiConfigError(
            "GEMINI_API_KEY is not set in .env (and GOOGLE_GENAI_USE_VERTEXAI is false)."
        )
    return genai.Client(api_key=api_key)


def is_retryable_gemini_error(exc: Exception) -> bool:
    """Return True for transient Gemini HTTP 503/429 or transient network timeout errors."""
    if isinstance(exc, (TimeoutError, ConnectionError)):
        return True
    if isinstance(exc, genai_errors.APIError):
        code = getattr(exc, "code", None)
        if code in RETRYABLE_HTTP_CODES:
            return True
    code = getattr(exc, "status_code", None) or getattr(exc, "code", None)
    if code in RETRYABLE_HTTP_CODES:
        return True
    text = str(exc).lower()
    return any(token in text for token in RETRYABLE_STATUS_TOKENS)


def generate_content_with_retry(
    client: genai.Client,
    *,
    model: str,
    contents: Any,
    config: Any = None,
    max_retries: int = 3,
    base_delay_s: float = 1.5,
) -> Any:
    """Call `client.models.generate_content` with exponential backoff on HTTP 503 / 429."""
    last_exc: Exception | None = None
    for attempt in range(max_retries + 1):
        try:
            return client.models.generate_content(
                model=model,
                contents=contents,
                config=config,
            )
        except Exception as exc:  # noqa: BLE001
            last_exc = exc
            if attempt >= max_retries or not is_retryable_gemini_error(exc):
                raise
            delay = base_delay_s * (2**attempt)
            logger.warning(
                "Transient Gemini error on model=%s (attempt %d/%d): %s — retrying in %.1fs",
                model,
                attempt + 1,
                max_retries + 1,
                type(exc).__name__,
                delay,
            )
            time.sleep(delay)

    assert last_exc is not None
    raise last_exc
