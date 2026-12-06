"""Shared Google GenAI client and environment loader.

Owner: Sonal (Voice & AI Core).
Loads `.env` from the repository root (never exposing secrets to the frontend).
Supports both Gemini Developer API (`GEMINI_API_KEY`) and Vertex AI (`GOOGLE_GENAI_USE_VERTEXAI=true`).
"""

from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from google import genai

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
ENV_PATH = REPO_ROOT / ".env"

if ENV_PATH.is_file():
    load_dotenv(ENV_PATH, override=False)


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
