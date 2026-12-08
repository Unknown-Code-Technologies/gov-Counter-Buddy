"""Gazette Radar matcher agent module (`POST /api/gazette/match`).

Owner: Ashendra.
Contract: `docs/api-contract.md` Section 4.7.
Rules:
- Standard Gemini API with structured JSON output (never Live API).
- Matches strictly against pre-processed notices in `packs/gazette-notices.json`.
- Hydrates `title`, `department`, `district`, `closing_date`, and `page_reference`
  directly from `packs/gazette-notices.json` so dates/pages cannot be hallucinated.
- Demands everyday spoken Sinhala (`si`), Tamil (`ta`), or plain English (`en`),
  and accepts Singlish/Tanglish input in `profile_text`.
- Masks Sri Lankan NIC numbers in logs and returned text.
"""

from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Literal, Optional

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.agents.decode import mask_sensitive_text
from app.gemini_client import generate_content_with_retry

logger = logging.getLogger(__name__)

DEFAULT_MODEL = "gemini-3.1-flash-lite"
DEFAULT_REHEARSE_PACK_ID = "gazette-job-application"
DEFAULT_GAZETTE_PATH = (
    Path(__file__).resolve().parents[3] / "packs" / "gazette-notices.json"
)

_LANGUAGE_CONFIG: dict[str, dict[str, str]] = {
    "en": {
        "label": "plain, everyday English",
        "disclaimer": (
            "Verify eligibility criteria and closing dates directly on the "
            "referenced Gazette page before applying."
        ),
        "empty_summary": (
            "I could not find a matching notice in this Gazette issue for your "
            "profile. Please check the official Gazette pages directly."
        ),
    },
    "si": {
        "label": (
            "everyday spoken Sinhala (natural conversational Sinhala, not formal "
            "or textbook prose)"
        ),
        "disclaimer": (
            "අයදුම් කිරීමට පෙර සුදුසුකම් සහ අවසන් දිනයන් සඳහන් ගැසට් පිටුවෙන් "
            "සෘජුවම තහවුරු කරගන්න."
        ),
        "empty_summary": (
            "මේ ගැසට් කලාපයේ ඔයාගේ සුදුසුකම්වලට ගැළපෙන දැන්වීමක් හමු වුණේ නැහැ. "
            "කරුණාකර මුල් ගැසට් පත්‍රයත් පරීක්ෂා කරලා බලන්න."
        ),
    },
    "ta": {
        "label": (
            "everyday spoken Tamil (natural conversational Tamil, not formal or "
            "textbook prose)"
        ),
        "disclaimer": (
            "விண்ணப்பிப்பதற்கு முன் தகுதி மற்றும் இறுதித் திகதிகளை குறிப்பிடப்பட்ட "
            "வர்த்தமானிப் பக்கத்தில் நேரடியாக உறுதிப்படுத்தவும்."
        ),
        "empty_summary": (
            "இந்த வர்த்தமானி இதழில் உங்கள் விவரங்களுக்குப் பொருத்தமான அறிவிப்பு "
            "எதுவும் கிடைக்கவில்லை. தயவுசெய்து அசல் வர்த்தமானிப் பக்கங்களைப் பார்க்கவும்."
        ),
    },
}

router = APIRouter(tags=["gazette"])


class GazetteMatchRequest(BaseModel):
    """Request body for `POST /api/gazette/match`."""

    profile_text: str
    language: str = "en"
    max_results: int = 5


class GazetteMatchItem(BaseModel):
    """Single ranked Gazette match hydrated from `packs/gazette-notices.json`."""

    notice_id: str
    rank: int
    title: str
    department: str
    district: str
    closing_date: str
    page_reference: str
    reason: str
    rehearse_pack_id: str = DEFAULT_REHEARSE_PACK_ID


class GazetteMatchResponse(BaseModel):
    """Structured response for `POST /api/gazette/match`."""

    language: Literal["en", "si", "ta"]
    gazette_issue: str
    matches: list[GazetteMatchItem]
    spoken_summary: str
    disclaimer: str


class _LLMNoticePick(BaseModel):
    """Ranked match candidate selected by Gemini."""

    notice_id: str = Field(
        description="Exact notice_id from the provided Gazette notices list."
    )
    reason: str = Field(
        description="Short plain-language reason why this notice fits the user profile."
    )


class _GazetteLLMOutput(BaseModel):
    """Structured selection schema returned by Gemini."""

    matches: list[_LLMNoticePick] = Field(
        default_factory=list,
        description=(
            "Ranked list of matching notice_ids in best-fit order, up to the "
            "requested max_results. Empty list if none fit."
        ),
    )
    spoken_summary: str = Field(
        description=(
            "Natural spoken summary mentioning the top match(es), closing date, "
            "and page reference, or a helpful message if no notices matched."
        )
    )


def _error_response(status_code: int, code: str, message: str) -> JSONResponse:
    """Return the shared Counter Buddy JSON error envelope."""
    return JSONResponse(
        status_code=status_code,
        content={"error": {"code": code, "message": message}},
    )


def load_gazette_data(path: Optional[Path] = None) -> dict:
    """Load and validate the pre-processed Gazette JSON dataset."""
    target = path or DEFAULT_GAZETTE_PATH
    if not target.exists():
        raise FileNotFoundError(f"Gazette notices file not found: {target}")
    data = json.loads(target.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("notices"), list):
        raise ValueError("Invalid gazette-notices.json format: expected 'notices' list.")
    return data


def _build_prompt(
    profile_text: str,
    language: str,
    max_results: int,
    notices: list[dict],
) -> tuple[str, str]:
    """Return (system_instruction, user_prompt) for Gazette matching."""
    lang_info = _LANGUAGE_CONFIG[language]
    system_instruction = (
        "You are Counter Buddy's Gazette Radar, helping Sri Lankan citizens find "
        "relevant opportunities in an official Gazette.\n"
        f"Language requirement: Write `reason` and `spoken_summary` in {lang_info['label']}.\n"
        "Input handling: Understand English, Sinhala, Tamil, Singlish, and Tanglish profiles.\n"
        "Strict grounding rules:\n"
        "1. Select ONLY `notice_id` values present in the provided Gazette JSON.\n"
        f"2. Return at most {max_results} ranked matches in best-fit order.\n"
        "3. If no notice genuinely fits the profile, return an empty matches list [].\n"
        "4. Never invent closing dates, districts, or page references."
    )
    notices_json = json.dumps(notices, ensure_ascii=False)
    user_prompt = (
        f"User profile: {profile_text}\n"
        f"Target language: {language}\n"
        f"Max results: {max_results}\n"
        f"Available Gazette notices:\n{notices_json}"
    )
    return system_instruction, user_prompt


def _parse_llm_output(response: types.GenerateContentResponse) -> _GazetteLLMOutput:
    """Extract and validate `_GazetteLLMOutput` from a Gemini response."""
    if getattr(response, "parsed", None) is not None:
        return _GazetteLLMOutput.model_validate(response.parsed)
    raw_text = (response.text or "").strip()
    if not raw_text:
        raise ValueError("Gemini returned an empty response for gazette match.")
    return _GazetteLLMOutput.model_validate(json.loads(raw_text))


def _hydrate_matches(
    picks: list[_LLMNoticePick],
    notices_by_id: dict[str, dict],
    max_results: int,
) -> list[GazetteMatchItem]:
    """Hydrate ranked matches strictly from `packs/gazette-notices.json`."""
    hydrated: list[GazetteMatchItem] = []
    seen_ids: set[str] = set()
    for pick in picks:
        notice_id = pick.notice_id.strip()
        if notice_id in seen_ids or notice_id not in notices_by_id:
            continue
        seen_ids.add(notice_id)
        notice = notices_by_id[notice_id]
        hydrated.append(
            GazetteMatchItem(
                notice_id=notice_id,
                rank=len(hydrated) + 1,
                title=notice["title"],
                department=notice["department"],
                district=notice["district"],
                closing_date=notice["closing_date"],
                page_reference=notice["page_reference"],
                reason=mask_sensitive_text(pick.reason.strip()),
                rehearse_pack_id=DEFAULT_REHEARSE_PACK_ID,
            )
        )
        if len(hydrated) >= max_results:
            break
    return hydrated


def match_gazette_profile(
    profile_text: str,
    language: str = "en",
    max_results: int = 5,
    client: Optional[genai.Client] = None,
    model: Optional[str] = None,
    gazette_path: Optional[Path] = None,
) -> GazetteMatchResponse:
    """Match a user profile against pre-processed Gazette notices."""
    if language not in _LANGUAGE_CONFIG:
        raise ValueError(f"Unsupported language '{language}'. Use 'en', 'si', or 'ta'.")
    cleaned_profile = profile_text.strip()
    if not cleaned_profile:
        raise ValueError("profile_text must not be empty.")
    if not 1 <= max_results <= 10:
        raise ValueError("max_results must be between 1 and 10.")

    data = load_gazette_data(gazette_path)
    notices: list[dict] = data["notices"]
    gazette_issue = str(data.get("gazette_issue") or "")
    notices_by_id = {str(item["notice_id"]): item for item in notices}

    active_client = client or genai.Client()
    active_model = model or os.environ.get("GEMINI_MODEL") or DEFAULT_MODEL
    system_instruction, user_prompt = _build_prompt(
        profile_text=mask_sensitive_text(cleaned_profile),
        language=language,
        max_results=max_results,
        notices=notices,
    )

    logger.info(
        "Matching Gazette profile (language=%s, max_results=%d, notices=%d, model=%s)",
        language,
        max_results,
        len(notices),
        active_model,
    )

    response = generate_content_with_retry(
        active_client,
        model=active_model,
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=_GazetteLLMOutput,
            temperature=0.1,
        ),
    )

    parsed = _parse_llm_output(response)
    hydrated_matches = _hydrate_matches(parsed.matches, notices_by_id, max_results)
    lang_info = _LANGUAGE_CONFIG[language]
    spoken_summary = mask_sensitive_text(parsed.spoken_summary.strip())
    if not hydrated_matches or not spoken_summary:
        spoken_summary = spoken_summary or lang_info["empty_summary"]

    return GazetteMatchResponse(
        language=language,  # type: ignore[arg-type]
        gazette_issue=gazette_issue,
        matches=hydrated_matches,
        spoken_summary=spoken_summary,
        disclaimer=lang_info["disclaimer"],
    )


@router.post("/api/gazette/match", response_model=GazetteMatchResponse)
async def gazette_match_endpoint(
    payload: GazetteMatchRequest,
) -> GazetteMatchResponse | JSONResponse:
    """Rank pre-processed Gazette notices matching a citizen profile."""
    if payload.language not in _LANGUAGE_CONFIG:
        return _error_response(
            400,
            "INVALID_LANGUAGE",
            "Language must be one of: 'en', 'si', 'ta'.",
        )
    if not payload.profile_text.strip():
        return _error_response(
            400,
            "VALIDATION_ERROR",
            "profile_text must not be empty.",
        )
    if not 1 <= payload.max_results <= 10:
        return _error_response(
            400,
            "VALIDATION_ERROR",
            "max_results must be between 1 and 10.",
        )

    try:
        return match_gazette_profile(
            profile_text=payload.profile_text,
            language=payload.language,
            max_results=payload.max_results,
        )
    except Exception as exc:  # noqa: BLE001
        logger.warning(
            "Gazette match provider failure (language=%s, error=%s)",
            payload.language,
            type(exc).__name__,
        )
        return _error_response(
            502,
            "AI_PROVIDER_ERROR",
            "Unable to match Gazette notices right now. Please try again.",
        )
