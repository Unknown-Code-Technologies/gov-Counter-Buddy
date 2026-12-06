"""Pydantic v2 schemas for Counter Buddy backend endpoints.

Owner: Sonal (Voice & AI Core).
Aligned 1:1 with `docs/api-contract.md` (v1 Proposed Lock).
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

LanguageCode = Literal["en", "si", "ta"]
RehearseMode = Literal["clerk", "coach"]
SpeakerRole = Literal["clerk", "coach", "user"]
ScanOverallStatus = Literal["ready", "fix_before_you_go"]
ScanIssueType = Literal[
    "name_match",
    "nic_match",
    "signature_present",
    "image_clarity",
    "expired_or_missing",
]
IssueSeverity = Literal["blocking", "warning"]
SuggestedAction = Literal["continue", "switch_to_coach", "finish_and_report"]
ReadinessLevel = Literal["ready", "needs_fixes", "not_ready"]

CONFIRM_AT_COUNTER_FALLBACK = "please confirm at the information counter"
READINESS_COACH_DISCLAIMER = (
    "Readiness check only, not an official government decision. "
    "Please confirm edge cases at the information counter."
)


class ErrorDetail(BaseModel):
    code: str = Field(..., description="Machine-readable error code")
    message: str = Field(..., description="Plain-language error message safe for UI display")


class ErrorResponse(BaseModel):
    error: ErrorDetail


class RequiredDocument(BaseModel):
    id: str
    name: str
    checks: list[str] = Field(default_factory=list)
    optional: bool = False
    notes: str | None = None


class ServicePack(BaseModel):
    id: str
    titles: dict[str, str]
    source_url: str | None = None
    reference_urls: list[str] = Field(default_factory=list)
    last_verified: str | None = None
    required_documents: list[RequiredDocument] = Field(default_factory=list)
    counter_steps: list[str] = Field(default_factory=list)
    key_phrases: dict[str, list[str]] = Field(default_factory=dict)
    common_rejection_reasons: list[str] = Field(default_factory=list)
    clerk_questions: list[str] = Field(default_factory=list)
    coach_tips: list[str] = Field(default_factory=list)
    fee_note: str | None = None
    counter_number: str | None = None
    fees: str | None = None
    processing_time: str | None = None
    office_location: str | None = None


class ServicePackSummary(BaseModel):
    id: str
    titles: dict[str, str]


class ServicePackListResponse(BaseModel):
    packs: list[ServicePackSummary]


class ScanIssue(BaseModel):
    type: ScanIssueType
    severity: IssueSeverity = "blocking"
    document: str
    message: str


class ScanModelOutput(BaseModel):
    """Structured schema enforced on the standard Gemini API vision response."""

    overall_status: ScanOverallStatus
    issues: list[ScanIssue] = Field(default_factory=list)
    detected_nic: str | None = None
    detected_address: str | None = None
    spoken_summary: str


class ScanResponse(BaseModel):
    pack_id: str
    language: LanguageCode
    overall_status: ScanOverallStatus
    issues: list[ScanIssue] = Field(default_factory=list)
    spoken_summary: str
    source_url: str | None = None
    last_verified: str | None = None
    disclaimer: str = READINESS_COACH_DISCLAIMER
    masked_preview: dict[str, str] = Field(default_factory=dict)


class TranscriptTurn(BaseModel):
    speaker: SpeakerRole
    text: str


class RehearseTurnModelOutput(BaseModel):
    """Structured schema for push-to-talk / text fallback turn."""

    user_transcript: str | None = None
    reply_text: str
    suggested_action: SuggestedAction = "continue"


class RehearseTurnResponse(BaseModel):
    session_id: str
    mode: RehearseMode
    language: LanguageCode
    user_transcript: str | None = None
    reply_text: str
    audio_base64: str | None = None
    audio_mime_type: str | None = None
    suggested_action: SuggestedAction = "continue"
    turn_number: int


class RehearseReportRequest(BaseModel):
    pack_id: str
    language: str = "en"
    session_id: str | None = None
    transcript: list[TranscriptTurn] = Field(default_factory=list)


class RehearseReportModelOutput(BaseModel):
    """Structured schema enforced on the standard Gemini API report response."""

    readiness: ReadinessLevel
    would_be_rejected: list[str] = Field(default_factory=list)
    what_to_bring: list[str] = Field(default_factory=list)
    what_to_say: list[str] = Field(default_factory=list)
    spoken_summary: str


class RehearseReportResponse(BaseModel):
    pack_id: str
    language: LanguageCode
    readiness: ReadinessLevel
    would_be_rejected: list[str] = Field(default_factory=list)
    what_to_bring: list[str] = Field(default_factory=list)
    what_to_say: list[str] = Field(default_factory=list)
    spoken_summary: str
    source_url: str | None = None
    last_verified: str | None = None
