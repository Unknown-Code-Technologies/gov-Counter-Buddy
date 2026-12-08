"""Decode Official Letters agent module (`POST /api/decode`).

Owner: Ashendra.
Contract: `docs/api-contract.md` Section 4.6.
Rules:
- Standard Gemini API with structured JSON output (never Live API).
- Processes uploaded letter images strictly in memory (never written to disk).
- Demands everyday spoken Sinhala (`si`), Tamil (`ta`), or plain English (`en`).
- Never invents deadlines or reference numbers (`null` when not printed).
- Masks Sri Lankan NIC numbers in logs and returned text.
"""

from __future__ import annotations

import json
import logging
import os
import re
from typing import Literal, Optional

from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import JSONResponse
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.gemini_client import generate_content_with_retry

logger = logging.getLogger(__name__)

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_MIME_TYPES = frozenset({"image/jpeg", "image/png", "image/webp"})
DEFAULT_MODEL = "gemini-3.1-flash-lite"

_OLD_NIC_RE = re.compile(r"\b(\d{2})\d{4}(\d{3}[VvXx])\b")
_NEW_NIC_RE = re.compile(r"\b(\d{4})\d{4}(\d{4})\b")

_LANGUAGE_CONFIG: dict[str, dict[str, str]] = {
    "en": {
        "label": "plain, everyday English",
        "verification_note": (
            "Always verify all dates, reference numbers, and amounts against "
            "the original physical letter."
        ),
    },
    "si": {
        "label": (
            "everyday spoken Sinhala (natural conversational Sinhala, not formal "
            "or textbook prose)"
        ),
        "verification_note": (
            "දින, යොමු අංක සහ මුදල් ප්‍රමාණ සෑම විටම මුල් ලිපිය සමඟ සසඳා තහවුරු කරගන්න."
        ),
    },
    "ta": {
        "label": (
            "everyday spoken Tamil (natural conversational Tamil, not formal or "
            "textbook prose)"
        ),
        "verification_note": (
            "திகதிகள், குறிப்பு எண்கள் மற்றும் தொகைகளை எப்போதும் அசல் கடிதத்துடன் "
            "சரிபார்த்து உறுதிப்படுத்தவும்."
        ),
    },
}

router = APIRouter(tags=["decode"])


class DecodeResponse(BaseModel):
    """Structured action-card response for `POST /api/decode`."""

    language: Literal["en", "si", "ta"]
    what_it_is: str
    what_to_do: str
    deadline: Optional[str] = None
    reference_number: Optional[str] = None
    spoken_text: str
    verification_note: str


class _DecodeLLMOutput(BaseModel):
    """Schema requested from the Gemini structured output endpoint."""

    what_it_is: str = Field(
        description="Concise summary of what this official letter is about."
    )
    what_to_do: str = Field(
        description="Clear next action(s) the citizen must take."
    )
    deadline: Optional[str] = Field(
        default=None,
        description=(
            "Closing date or deadline in YYYY-MM-DD if printed on the letter, "
            "otherwise null. Never invent a date."
        ),
    )
    reference_number: Optional[str] = Field(
        default=None,
        description=(
            "Official letter reference number exactly as printed if present, "
            "otherwise null. Never invent a reference."
        ),
    )
    spoken_text: str = Field(
        description=(
            "Natural spoken read-aloud summary combining what it is, what to do, "
            "any deadline, and a short reminder to verify dates/amounts against "
            "the original letter."
        )
    )
    verification_note: str = Field(
        description=(
            "Reminder in the requested language to verify dates, reference "
            "numbers, and amounts against the original physical letter."
        )
    )


def mask_sensitive_text(text: str) -> str:
    """Mask Sri Lankan NIC numbers (9 digits + V/X, or 12 digits) in text."""
    masked = _NEW_NIC_RE.sub(r"\1****\2", text)
    return _OLD_NIC_RE.sub(r"\1****\2", masked)


def _error_response(status_code: int, code: str, message: str) -> JSONResponse:
    """Return the shared Counter Buddy JSON error envelope."""
    return JSONResponse(
        status_code=status_code,
        content={"error": {"code": code, "message": message}},
    )


def _build_prompt(language: str) -> tuple[str, str]:
    """Return (system_instruction, user_prompt) for the requested language."""
    lang_info = _LANGUAGE_CONFIG[language]
    system_instruction = (
        "You are Counter Buddy's Letter Decoder, a helpful Sri Lankan readiness "
        "coach (not an official government decision). Read the uploaded official "
        "letter image and produce a clear 3-point action card.\n"
        f"Language requirement: Write every field in {lang_info['label']}.\n"
        "Strict grounding rules:\n"
        "1. Base every fact strictly on what is visibly printed in the image.\n"
        "2. If no deadline/due date is printed, return deadline as null. "
        "Never guess or invent a date.\n"
        "3. If no reference number is printed, return reference_number as null.\n"
        "4. Always include a reminder to verify all dates, reference numbers, "
        "and amounts against the original physical letter."
    )
    user_prompt = (
        f"Decode this official letter in language '{language}'. "
        "Extract: what_it_is, what_to_do, deadline (YYYY-MM-DD or null), "
        "reference_number (exact string or null), spoken_text (for read-aloud), "
        "and verification_note."
    )
    return system_instruction, user_prompt


def _clean_optional_field(value: Optional[str]) -> Optional[str]:
    """Normalize empty or string-'null' values to None and mask NICs."""
    if value is None:
        return None
    stripped = value.strip()
    if not stripped or stripped.lower() == "null":
        return None
    return mask_sensitive_text(stripped)


def _parse_llm_output(response: types.GenerateContentResponse) -> _DecodeLLMOutput:
    """Extract and validate `_DecodeLLMOutput` from a Gemini response."""
    if getattr(response, "parsed", None) is not None:
        return _DecodeLLMOutput.model_validate(response.parsed)
    raw_text = (response.text or "").strip()
    if not raw_text:
        raise ValueError("Gemini returned an empty response for decode.")
    return _DecodeLLMOutput.model_validate(json.loads(raw_text))


def decode_letter(
    image_bytes: bytes,
    mime_type: str,
    language: str = "en",
    client: Optional[genai.Client] = None,
    model: Optional[str] = None,
) -> DecodeResponse:
    """Decode an official letter image in memory into a structured action card."""
    if language not in _LANGUAGE_CONFIG:
        raise ValueError(f"Unsupported language '{language}'. Use 'en', 'si', or 'ta'.")
    if mime_type not in ALLOWED_MIME_TYPES:
        raise ValueError(f"Unsupported MIME type '{mime_type}'.")
    if not image_bytes:
        raise ValueError("Uploaded letter image is empty.")
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise ValueError("Uploaded letter image exceeds the 10 MB limit.")

    active_client = client or genai.Client()
    active_model = model or os.environ.get("GEMINI_MODEL") or DEFAULT_MODEL
    system_instruction, user_prompt = _build_prompt(language)

    logger.info(
        "Decoding letter in memory (language=%s, mime=%s, bytes=%d, model=%s)",
        language,
        mime_type,
        len(image_bytes),
        active_model,
    )

    response = generate_content_with_retry(
        active_client,
        model=active_model,
        contents=[
            types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            user_prompt,
        ],
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=_DecodeLLMOutput,
            temperature=0.1,
        ),
    )

    parsed = _parse_llm_output(response)
    default_note = _LANGUAGE_CONFIG[language]["verification_note"]
    verification_note = mask_sensitive_text(parsed.verification_note.strip()) or default_note
    spoken_text = mask_sensitive_text(parsed.spoken_text.strip())

    return DecodeResponse(
        language=language,  # type: ignore[arg-type]
        what_it_is=mask_sensitive_text(parsed.what_it_is.strip()),
        what_to_do=mask_sensitive_text(parsed.what_to_do.strip()),
        deadline=_clean_optional_field(parsed.deadline),
        reference_number=_clean_optional_field(parsed.reference_number),
        spoken_text=spoken_text,
        verification_note=verification_note,
    )


@router.post("/api/decode", response_model=DecodeResponse)
async def decode_endpoint(
    file: UploadFile = File(...),
    language: str = Form("en"),
) -> DecodeResponse | JSONResponse:
    """Decode an uploaded official letter photo into a 3-point action card."""
    if language not in _LANGUAGE_CONFIG:
        return _error_response(
            400,
            "INVALID_LANGUAGE",
            "Language must be one of: 'en', 'si', 'ta'.",
        )

    mime_type = (file.content_type or "").lower()
    if mime_type not in ALLOWED_MIME_TYPES:
        return _error_response(
            415,
            "UNSUPPORTED_MEDIA_TYPE",
            "Letter photo must be image/jpeg, image/png, or image/webp.",
        )

    image_bytes = await file.read()
    if not image_bytes:
        return _error_response(
            400,
            "VALIDATION_ERROR",
            "Uploaded letter image file is empty.",
        )
    if len(image_bytes) > MAX_IMAGE_BYTES:
        return _error_response(
            413,
            "IMAGE_TOO_LARGE",
            "Uploaded letter image exceeds the 10 MB limit.",
        )

    try:
        return decode_letter(
            image_bytes=image_bytes,
            mime_type=mime_type,
            language=language,
        )
    except Exception as exc:  # noqa: BLE001
        logger.warning(
            "Decode provider failure (language=%s, error=%s)",
            language,
            type(exc).__name__,
        )
        return _error_response(
            502,
            "AI_PROVIDER_ERROR",
            "Unable to decode the official letter right now. Please try again.",
        )
