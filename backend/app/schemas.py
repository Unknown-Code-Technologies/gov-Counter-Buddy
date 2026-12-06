"""Pydantic v2 schemas for Counter Buddy backend endpoints.

Owner: Sonal (Voice & AI Core).
All endpoints share the ErrorResponse envelope and strict Service Pack grounding metadata.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

LanguageCode = Literal["en", "si", "ta"]
RehearseMode = Literal["clerk", "coach"]
ScanIssueType = Literal[
    "name_match",
    "nic_match",
    "signature_present",
    "image_clarity",
    "expired_or_missing",
]
IssueSeverity = Literal["high", "medium", "low"]

CONFIRM_AT_COUNTER_FALLBACK = "please confirm at the information counter"
READINESS_COACH_DISCLAIMER = (
    "Counter Buddy is a readiness coach, not an official government decision. "
    "Verify any unconfirmed details at the information counter."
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


class ScanIssue(BaseModel):
    type: ScanIssueType
    document: str
    severity: IssueSeverity = "high"
    message: str


class ScanCheckSummary(BaseModel):
    name_match: bool = True
    nic_match: bool = True
    signature_present: bool = True
    image_clarity: bool = True
    expired_or_missing: bool = False


class ScanModelOutput(BaseModel):
    """Structured schema enforced on the standard Gemini API vision response."""

    ready_to_go: bool
    checks: ScanCheckSummary
    issues: list[ScanIssue] = Field(default_factory=list)
    detected_nic: str | None = None
    detected_address: str | None = None
    spoken_summary: str


class ScanResponse(BaseModel):
    pack_id: str
    language: LanguageCode
    source_url: str | None = None
    last_verified: str | None = None
    ready_to_go: bool
    checks: ScanCheckSummary
    issues: list[ScanIssue] = Field(default_factory=list)
    masked_preview: dict[str, str] = Field(default_factory=dict)
    spoken_summary: str
    disclaimer: str = READINESS_COACH_DISCLAIMER


class TranscriptTurn(BaseModel):
    role: Literal["user", "assistant"]
    mode: RehearseMode | None = None
    text: str


class RehearseTurnRequest(BaseModel):
    session_id: str | None = None
    pack_id: str
    mode: RehearseMode = "clerk"
    language: LanguageCode = "si"
    text: str | None = None


class RehearseTurnResponse(BaseModel):
    session_id: str
    pack_id: str
    mode: RehearseMode
    language: LanguageCode
    user_transcript: str | None = None
    reply_text: str
    audio_base64: str | None = None
    audio_mime_type: str | None = None
    source_url: str | None = None
    last_verified: str | None = None


class RehearseReportRequest(BaseModel):
    pack_id: str
    language: LanguageCode = "si"
    session_id: str | None = None
    transcript: list[TranscriptTurn] = Field(default_factory=list)


class RehearseReportModelOutput(BaseModel):
    """Structured schema enforced on the standard Gemini API report response."""

    would_be_rejected: list[str] = Field(default_factory=list)
    what_to_bring_or_say: list[str] = Field(default_factory=list)
    spoken_summary: str


class RehearseReportResponse(BaseModel):
    pack_id: str
    language: LanguageCode
    source_url: str | None = None
    last_verified: str | None = None
    would_be_rejected: list[str] = Field(default_factory=list)
    what_to_bring_or_say: list[str] = Field(default_factory=list)
    spoken_summary: str
    disclaimer: str = READINESS_COACH_DISCLAIMER
