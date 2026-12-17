"""Rehearse the Counter agent (`WS /ws/rehearse`, `POST /api/rehearse/turn`, `POST /api/rehearse/report`).

Owner: Sonal (Voice & AI Core).
Aligned 1:1 with `docs/api-contract.md` Sections 4.3, 4.4, and 4.5.
"""

from __future__ import annotations

import asyncio
import base64
from concurrent.futures import ThreadPoolExecutor
import json
import logging
import re
import uuid
from collections import OrderedDict
from dataclasses import dataclass, field

try:
    import edge_tts
except ImportError:  # pragma: no cover - optional server-side neural TTS
    edge_tts = None  # type: ignore[assignment]

from fastapi import WebSocket, WebSocketDisconnect
from google.genai import types

from app.gemini_client import (
    GeminiConfigError,
    generate_content_with_retry,
    get_genai_client,
    get_live_model,
    get_standard_model,
)
from app.packs import format_pack_grounding, load_service_pack
from app.privacy import mask_sensitive_text
from app.schemas import (
    CONFIRM_AT_COUNTER_FALLBACK,
    LanguageCode,
    RehearseMode,
    RehearseReportModelOutput,
    RehearseReportResponse,
    RehearseTurnModelOutput,
    RehearseTurnResponse,
    ServicePack,
    TranscriptTurn,
)

logger = logging.getLogger("counter_buddy.rehearse")

MAX_IN_MEMORY_SESSIONS = 200

LANGUAGE_STYLE: dict[LanguageCode, str] = {
    "en": "natural, everyday Sri Lankan English (short spoken sentences, conversational, never robotic)",
    "si": (
        "natural, everyday spoken Sinhala written in clean Sinhala Unicode script (සිංහල) — "
        "NEVER formal literary/textbook Sinhala and NEVER romanized Singlish in your reply, so browser "
        "Sinhala TTS (si-LK) reads it aloud naturally. Prefer natural spoken 'ෆෝම් එක' or 'අයදුම්පත' "
        "instead of stiff 'පෝරම', and avoid awkward filler like 'ඒක පස්සෙ දාමු'. Keep official form "
        "codes (MTA 6, MTA 8, NIC, CR, GN, JP) clear, and fully understand code-mixed Singlish user input."
    ),
    "ta": (
        "natural, everyday spoken Sri Lankan Tamil written in clean Tamil Unicode script (தமிழ்) — "
        "NEVER stiff textbook Tamil and NEVER romanized Tanglish in your reply, so browser "
        "Tamil TTS (ta-IN) reads it aloud naturally. Use 'பெரிய எழுத்துக்களில்' (NEVER literal "
        "'தலைநகர எழுத்துக்களில்') for capital letters and 'தகவல்' (NEVER 'தகவற்') for information. "
        "Keep official form codes (MTA 6, MTA 8, NIC, CR, GN, JP) clear, and fully understand "
        "code-mixed Tanglish user input."
    ),
}


TTS_VOICES: dict[tuple[LanguageCode, RehearseMode], str] = {
    ("si", "clerk"): "si-LK-SameeraNeural",
    ("si", "coach"): "si-LK-ThiliniNeural",
    ("ta", "clerk"): "ta-LK-KumarNeural",
    ("ta", "coach"): "ta-LK-SaranyaNeural",
    ("en", "clerk"): "en-US-GuyNeural",
    ("en", "coach"): "en-US-JennyNeural",
}

TTS_RATES: dict[LanguageCode, str] = {
    "si": "-8%",
    "ta": "-4%",
    "en": "+0%",
}

_MARKDOWN_RE = re.compile(r"[*_`~#]+")
_MASKED_NIC_RE = re.compile(r"\b\d{2,4}\*{4,5}\d{2,4}[vVxX]?\b")
_LATIN_PAREN_GLOSS_RE = re.compile(r"\s*\([A-Za-z0-9\s/,'\-]{2,50}\)")
_WHITESPACE_RE = re.compile(r"\s+")
_SI_DIGIT_RE = re.compile(r"(?<!\d)(\d{1,3})(ක්|වෙනි|දෙනා|ට|න්)?(?!\d)")

_SI_NUMBERS_0_TO_19 = [
    "බිංදුව", "එක", "දෙක", "තුන", "හතර", "පහ", "හය", "හත", "අට", "නවය",
    "දහය", "එකොළහ", "දොළහ", "දහතුන", "දහහතර", "පහළොව", "දහසය", "දහහත", "දහඅට", "දහනවය",
]
_SI_TENS = {
    20: "විස්ස",
    30: "තිහ",
    40: "හතළිහ",
    50: "පනහ",
    60: "හැට",
    70: "හැත්තෑව",
    80: "අසූව",
    90: "අනූව",
}
_SI_TENS_PREFIX = {
    20: "විසි",
    30: "තිස්",
    40: "හතළිස්",
    50: "පනස්",
    60: "හැට",
    70: "හැත්තෑ",
    80: "අසූ",
    90: "අනූ",
}


def _sinhala_number_word(n: int) -> str:
    if 0 <= n < 20:
        return _SI_NUMBERS_0_TO_19[n]
    if n < 100:
        tens = (n // 10) * 10
        rem = n % 10
        if rem == 0:
            return _SI_TENS[tens]
        return f"{_SI_TENS_PREFIX[tens]} {_SI_NUMBERS_0_TO_19[rem]}"
    if n < 1000:
        hundreds = n // 100
        rem = n % 100
        h_word = "සියය" if hundreds == 1 else f"{_SI_NUMBERS_0_TO_19[hundreds]} සියය"
        if rem == 0:
            return h_word
        h_prefix = "එකසිය" if hundreds == 1 else f"{_SI_NUMBERS_0_TO_19[hundreds]} සිය"
        return f"{h_prefix} {_sinhala_number_word(rem)}"
    return str(n)


def _replace_sinhala_digits(match: re.Match[str]) -> str:
    num = int(match.group(1))
    suffix = match.group(2) or ""
    word = _sinhala_number_word(num)
    if suffix == "ක්":
        # e.g., "14ක්" -> "දහහතරක්", "20ක්" -> "විස්සක්"
        return f"{word}ක්"
    if suffix:
        return f"{word} {suffix}"
    return word


_SI_TTS_REPLACEMENTS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\[REDACTED_ADDRESS\]", re.IGNORECASE), "ලිපිනය"),
    (re.compile(r"\bForm\s+MTA[\s\-]?6\b", re.IGNORECASE), "එම් ටී ඒ හය ෆෝම් එක"),
    (re.compile(r"\bForm\s+MTA[\s\-]?8\b", re.IGNORECASE), "එම් ටී ඒ අට ෆෝම් එක"),
    (re.compile(r"\bMTA[\s\-]?6\b", re.IGNORECASE), "එම් ටී ඒ හය"),
    (re.compile(r"\bMTA[\s\-]?8\b", re.IGNORECASE), "එම් ටී ඒ අට"),
    (re.compile(r"\bGN\s*/\s*JP\b", re.IGNORECASE), "ග්‍රාම නිලධාරී හෝ සාම විනිසුරු"),
    (re.compile(r"\bNIC\b", re.IGNORECASE), "ජාතික හැඳුනුම්පත"),
    (re.compile(r"\bCR\b"), "සී ආර්"),
    (re.compile(r"\bDMT\b", re.IGNORECASE), "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව"),
    (re.compile(r"\bGN\b"), "ග්‍රාම නිලධාරී"),
    (re.compile(r"\bJP\b"), "සාම විනිසුරු"),
    (re.compile(r"\binformation\s+counter\b", re.IGNORECASE), "තොරතුරු කවුන්ටරය"),
    (re.compile(r"\brevenue\s+licen[cs]e\b", re.IGNORECASE), "ආදායම් බලපත්‍රය"),
    (re.compile(r"\bemission\s+(?:test\s+)?certificate\b", re.IGNORECASE), "දුම් පරීක්ෂණ සහතිකය"),
    (re.compile(r"\bNo\s+Objection\b", re.IGNORECASE), "විරෝධතාවයක් නොමැති"),
    (re.compile(r"\bcapital\s+letters\b", re.IGNORECASE), "කැපිටල් අකුරු"),
    (re.compile(r"\bopen\s+papers\b", re.IGNORECASE), "ඕපන් පේපර්ස්"),
    (re.compile(r"\blate\s+fees?\b", re.IGNORECASE), "ප්‍රමාද ගාස්තුව"),
    (re.compile(r"\bphotocop(?:y|ies)\b", re.IGNORECASE), "ෆොටෝකොපි"),
    (re.compile(r"\boriginal\b", re.IGNORECASE), "ඔරිජිනල්"),
    (re.compile(r"\btransfer\b", re.IGNORECASE), "ට්‍රාන්ස්ෆර්"),
    (re.compile(r"\bsignatures?\b", re.IGNORECASE), "අත්සන්"),
    (re.compile(r"\bseal\b", re.IGNORECASE), "මුද්‍රාව"),
    (re.compile(r"\bcounter\b", re.IGNORECASE), "කවුන්ටරය"),
    (re.compile(r"\bform\b", re.IGNORECASE), "ෆෝම්"),
    (re.compile(r"\bexpired\b", re.IGNORECASE), "කල් ඉකුත් වූ"),
    (re.compile(r"\bblurry\b", re.IGNORECASE), "බොඳ වූ"),
]

_TA_TTS_REPLACEMENTS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\[REDACTED_ADDRESS\]", re.IGNORECASE), "முகவரி"),
    (re.compile(r"\bGN\s*/\s*JP\b", re.IGNORECASE), "கிராம சேவகர் அல்லது சமாதான நீதவான்"),
    (re.compile(r"\bForm\s+MTA[\s\-]?6\b", re.IGNORECASE), "எம் டி ஏ ஆறு படிவம்"),
    (re.compile(r"\bForm\s+MTA[\s\-]?8\b", re.IGNORECASE), "எம் டி ஏ எட்டு படிவம்"),
    (re.compile(r"\bMTA[\s\-]?6\b", re.IGNORECASE), "எம் டி ஏ ஆறு"),
    (re.compile(r"\bMTA[\s\-]?8\b", re.IGNORECASE), "எம் டி ஏ எட்டு"),
    (re.compile(r"\bNIC\b", re.IGNORECASE), "தேசிய அடையாள அட்டை"),
    (re.compile(r"\bCR\b"), "சி ஆர்"),
    (re.compile(r"\bDMT\b", re.IGNORECASE), "மோட்டார் போக்குவரத்துத் திணைக்களம்"),
]


def prepare_tts_text(text: str, language: LanguageCode) -> str:
    """Normalize text for clear TTS pronunciation without mutating displayed UI text."""
    cleaned = _MARKDOWN_RE.sub("", text or "").strip()
    if not cleaned:
        return ""

    if language == "si":
        # Remove redundant English parenthetical glosses (e.g. "(information counter)")
        cleaned = _LATIN_PAREN_GLOSS_RE.sub("", cleaned)
        cleaned = _MASKED_NIC_RE.sub("හැඳුනුම්පත් අංකය", cleaned)
        for pattern, replacement in _SI_TTS_REPLACEMENTS:
            cleaned = pattern.sub(replacement, cleaned)
        cleaned = _SI_DIGIT_RE.sub(_replace_sinhala_digits, cleaned)
        cleaned = re.sub(r"\s*/\s*", " හෝ ", cleaned)
        cleaned = cleaned.replace('"', "").replace("'", "")
    elif language == "ta":
        cleaned = _LATIN_PAREN_GLOSS_RE.sub("", cleaned)
        cleaned = _MASKED_NIC_RE.sub("அடையாள அட்டை எண்", cleaned)
        for pattern, replacement in _TA_TTS_REPLACEMENTS:
            cleaned = pattern.sub(replacement, cleaned)
        cleaned = re.sub(r"\s*/\s*", " அல்லது ", cleaned)
    else:
        cleaned = re.sub(r"\[REDACTED_ADDRESS\]", "your address", cleaned, flags=re.IGNORECASE)
        cleaned = _MASKED_NIC_RE.sub("your NIC number", cleaned)
        cleaned = re.sub(r"\bGN\s*/\s*JP\b", "Grama Niladhari or JP", cleaned, flags=re.IGNORECASE)

    # Smooth sentence spacing & punctuation for natural TTS pausing
    cleaned = cleaned.replace("\n", ". ")
    cleaned = re.sub(r"[•·]+", ", ", cleaned)
    cleaned = _WHITESPACE_RE.sub(" ", cleaned).strip()
    return cleaned


async def _synthesize_edge_tts_bytes(text: str, voice: str, rate: str = "+0%") -> bytes:
    """Stream MP3 audio bytes from edge-tts strictly in memory (zero disk writes)."""
    assert edge_tts is not None
    comm = edge_tts.Communicate(text, voice, rate=rate)
    chunks: list[bytes] = []
    async for chunk in comm.stream():
        if chunk.get("type") == "audio" and chunk.get("data"):
            chunks.append(chunk["data"])
    return b"".join(chunks)


def synthesize_speech_base64(
    text: str,
    language: LanguageCode,
    mode: RehearseMode,
    timeout_s: float = 8.0,
) -> tuple[str | None, str | None]:
    """Synthesize natural Sinhala/Tamil/English MP3 audio in memory for Rehearse playback.

    Returns (base64_mp3, "audio/mpeg") on success, or (None, None) on fallback so the
    frontend cleanly falls back to browser speechSynthesis.
    """
    if edge_tts is None or not text.strip():
        return None, None

    spoken_text = prepare_tts_text(text, language)
    if not spoken_text:
        return None, None

    voice = TTS_VOICES.get((language, mode), "en-US-JennyNeural")
    rate = TTS_RATES.get(language, "+0%")

    def _run_sync() -> bytes:
        return asyncio.run(
            asyncio.wait_for(
                _synthesize_edge_tts_bytes(spoken_text, voice, rate=rate),
                timeout=timeout_s,
            )
        )

    try:
        try:
            asyncio.get_running_loop()
            in_running_loop = True
        except RuntimeError:
            in_running_loop = False

        if in_running_loop:
            with ThreadPoolExecutor(max_workers=1) as pool:
                audio_bytes = pool.submit(_run_sync).result(timeout=timeout_s + 2.0)
        else:
            audio_bytes = _run_sync()

        if not audio_bytes:
            return None, None
        return base64.b64encode(audio_bytes).decode("ascii"), "audio/mpeg"
    except Exception as exc:  # noqa: BLE001
        logger.warning(
            "Server-side TTS fallback (lang=%s mode=%s voice=%s error=%s)",
            language,
            mode,
            voice,
            type(exc).__name__,
        )
        return None, None


@dataclass
class RehearseSession:
    session_id: str
    pack_id: str
    mode: RehearseMode
    language: LanguageCode
    turn_number: int = 0
    transcript: list[TranscriptTurn] = field(default_factory=list)


_SESSIONS: OrderedDict[str, RehearseSession] = OrderedDict()


def get_or_create_session(
    *,
    session_id: str | None,
    pack_id: str,
    mode: RehearseMode,
    language: LanguageCode,
) -> RehearseSession:
    if session_id and session_id in _SESSIONS:
        session = _SESSIONS[session_id]
        session.mode = mode
        session.language = language
        _SESSIONS.move_to_end(session_id)
        return session

    new_id = session_id or f"reh_{uuid.uuid4().hex[:8]}"
    session = RehearseSession(
        session_id=new_id,
        pack_id=pack_id,
        mode=mode,
        language=language,
    )
    _SESSIONS[new_id] = session
    while len(_SESSIONS) > MAX_IN_MEMORY_SESSIONS:
        _SESSIONS.popitem(last=False)
    return session


def get_session(session_id: str) -> RehearseSession | None:
    return _SESSIONS.get(session_id)


def build_rehearse_system_instruction(
    pack: ServicePack,
    mode: RehearseMode,
    language: LanguageCode,
) -> str:
    """Shared system prompt used by both Live API voice and push-to-talk fallback."""
    grounded_json = format_pack_grounding(pack)
    lang_desc = LANGUAGE_STYLE[language]

    if mode == "clerk":
        persona = (
            "ROLE: STRICT COUNTER CLERK.\n"
            "- Act like a busy, slightly impatient Sri Lankan government counter officer.\n"
            "- Ask the Service Pack's `clerk_questions` in order, one question at a time.\n"
            "- Challenge the citizen ONLY using `common_rejection_reasons` and `required_documents` from the Service Pack.\n"
            "- Keep replies short (1-3 spoken sentences) so it feels like a real counter queue."
        )
    else:
        persona = (
            "ROLE: FRIENDLY POCKET AIYA/AKKA COACH.\n"
            "- Pause the strict clerk roleplay and explain warmly and clearly why something would be rejected.\n"
            "- Give practical wording the citizen can say at the counter, using `coach_tips` and `required_documents`.\n"
            "- Keep replies short, encouraging, and easy to act on (2-4 spoken sentences)."
        )

    return f"""You are Counter Buddy, helping a Sri Lankan citizen rehearse a government counter visit.

{persona}

LANGUAGE RULE:
- Reply in {lang_desc}.
- Always understand code-mixed Singlish and Tanglish naturally.

STRICT GROUNDING RULE:
- Use ONLY the facts, documents, questions, tips, and rejection reasons in the Service Pack JSON below.
- NEVER invent government fees, form numbers, office hours, or legal rules from memory.
- If the citizen asks about anything missing or marked "{CONFIRM_AT_COUNTER_FALLBACK}", tell them "{CONFIRM_AT_COUNTER_FALLBACK}".

=== VERIFIED SERVICE PACK ===
{grounded_json}
=============================
"""


def handle_rehearse_turn(
    *,
    pack_id: str,
    mode: RehearseMode,
    language: LanguageCode,
    session_id: str | None = None,
    user_text: str | None = None,
    audio_bytes: bytes | None = None,
    audio_mime_type: str | None = None,
) -> RehearseTurnResponse:
    """Push-to-talk / text fallback turn using the standard Gemini API."""
    if not (user_text and user_text.strip()) and not audio_bytes:
        raise ValueError("Provide either non-empty 'user_text' or an 'audio' upload for a rehearse turn.")

    pack = load_service_pack(pack_id)
    session = get_or_create_session(
        session_id=session_id,
        pack_id=pack.id,
        mode=mode,
        language=language,
    )
    system_instruction = (
        build_rehearse_system_instruction(pack, mode, language)
        + "\nReturn JSON with:\n"
        + "- `user_transcript`: cleaned transcript of what the citizen said (if audio was uploaded, transcribe it).\n"
        + "- `reply_text`: your in-character spoken reply.\n"
        + "- `suggested_action`: `'switch_to_coach'` if the clerk just spotted a rejection defect, "
        + "`'finish_and_report'` if the rehearsal covered the key checks, otherwise `'continue'`."
    )

    contents: list[types.Content] = []
    for turn in session.transcript[-16:]:
        role = "user" if turn.speaker == "user" else "model"
        contents.append(types.Content(role=role, parts=[types.Part.from_text(text=turn.text)]))

    user_parts: list[types.Part] = []
    fallback_transcript: str | None = None
    if user_text and user_text.strip():
        clean_text = mask_sensitive_text(user_text.strip())
        fallback_transcript = clean_text
        user_parts.append(types.Part.from_text(text=clean_text))
    if audio_bytes:
        user_parts.append(
            types.Part.from_bytes(
                data=audio_bytes,
                mime_type=audio_mime_type or "audio/webm",
            )
        )
        if not fallback_transcript:
            user_parts.append(
                types.Part.from_text(
                    text="Listen to the citizen's voice message above, transcribe it into user_transcript, and reply in character."
                )
            )
            fallback_transcript = "[Voice message]"

    contents.append(types.Content(role="user", parts=user_parts))

    client = get_genai_client()
    model_name = get_standard_model()
    logger.info(
        "Rehearse fallback turn session=%s pack=%s mode=%s lang=%s has_audio=%s",
        session.session_id,
        pack.id,
        mode,
        language,
        bool(audio_bytes),
    )

    response = generate_content_with_retry(
        client,
        model=model_name,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.4,
            response_mime_type="application/json",
            response_schema=RehearseTurnModelOutput,
        ),
    )

    if response.parsed is not None:
        parsed = RehearseTurnModelOutput.model_validate(response.parsed)
    else:
        parsed = RehearseTurnModelOutput.model_validate_json(response.text or "{}")

    final_user_tx = mask_sensitive_text((parsed.user_transcript or fallback_transcript or "").strip())
    reply_text = mask_sensitive_text((parsed.reply_text or "").strip()) or CONFIRM_AT_COUNTER_FALLBACK

    session.turn_number += 1
    session.transcript.append(TranscriptTurn(speaker="user", text=final_user_tx or "[Voice message]"))
    session.transcript.append(TranscriptTurn(speaker=mode, text=reply_text))

    audio_b64, audio_mime = synthesize_speech_base64(reply_text, language, mode)

    return RehearseTurnResponse(
        session_id=session.session_id,
        mode=mode,
        language=language,
        user_transcript=final_user_tx or None,
        reply_text=reply_text,
        audio_base64=audio_b64,
        audio_mime_type=audio_mime,
        suggested_action=parsed.suggested_action,
        turn_number=session.turn_number,
    )


def generate_rehearse_report(
    *,
    pack_id: str,
    language: LanguageCode,
    transcript: list[TranscriptTurn],
    session_id: str | None = None,
) -> RehearseReportResponse:
    """Generate a structured end-of-session rejection & action report via standard Gemini API."""
    pack = load_service_pack(pack_id)

    effective_transcript = list(transcript)
    if not effective_transcript and session_id:
        existing = get_session(session_id)
        if existing:
            effective_transcript = list(existing.transcript)

    if not effective_transcript:
        raise ValueError("Transcript is empty. Provide 'transcript' turns or an active 'session_id'.")

    grounded_json = format_pack_grounding(pack)
    lang_desc = LANGUAGE_STYLE[language]
    transcript_lines = "\n".join(
        f"[{t.speaker.upper()}]: {mask_sensitive_text(t.text)}"
        for t in effective_transcript
    )

    prompt = f"""You are reviewing a completed Counter Buddy rehearsal transcript.
Produce a concise, actionable readiness report strictly grounded in the Service Pack below.

Rules:
- Only list rejection reasons and preparation steps supported by the Service Pack.
- If any asked-about rule/fee/detail is missing or marked "{CONFIRM_AT_COUNTER_FALLBACK}", include "{CONFIRM_AT_COUNTER_FALLBACK}".
- Write all items and `spoken_summary` in {lang_desc}.
- `readiness`: `"ready"` (no blocking gaps), `"needs_fixes"` (minor fixes needed), or `"not_ready"` (would be turned away).
- `would_be_rejected`: bullet list of specific things from the rehearsal that would get the citizen sent away.
- `what_to_bring`: bullet list of concrete documents/attestations to prepare and bring.
- `what_to_say`: bullet list of practical phrases the citizen can say at the counter.
- `spoken_summary`: 2-3 short spoken sentences summarizing readiness.

=== VERIFIED SERVICE PACK ===
{grounded_json}
=============================

=== REHEARSAL TRANSCRIPT ===
{transcript_lines}
============================
"""

    client = get_genai_client()
    model_name = get_standard_model()
    logger.info("Generating rehearse report pack=%s lang=%s turns=%d", pack.id, language, len(effective_transcript))

    response = generate_content_with_retry(
        client,
        model=model_name,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json",
            response_schema=RehearseReportModelOutput,
        ),
    )

    if response.parsed is not None:
        parsed = RehearseReportModelOutput.model_validate(response.parsed)
    else:
        parsed = RehearseReportModelOutput.model_validate_json(response.text or "{}")

    return RehearseReportResponse(
        pack_id=pack.id,
        language=language,
        readiness=parsed.readiness,
        would_be_rejected=[mask_sensitive_text(item) for item in parsed.would_be_rejected],
        what_to_bring=[mask_sensitive_text(item) for item in parsed.what_to_bring],
        what_to_say=[mask_sensitive_text(item) for item in parsed.what_to_say],
        spoken_summary=mask_sensitive_text(parsed.spoken_summary),
        source_url=pack.source_url,
        last_verified=pack.last_verified,
    )


async def handle_rehearse_ws(
    websocket: WebSocket,
    *,
    pack_id: str,
    mode: RehearseMode,
    language: LanguageCode,
    session_id: str | None = None,
) -> None:
    """Bi-directional voice rehearsal proxy over Gemini Live API (`WS /ws/rehearse`).

    Aligned 1:1 with `docs/api-contract.md` Section 4.3:
    Server -> Client:
      - Binary frames: 24 kHz 16-bit mono PCM audio
      - `{"type": "session_ready", "session_id": "...", "mode": "...", "language": "..."}`
      - `{"type": "transcript", "speaker": "clerk" | "coach" | "user", "text": "..."}`
      - `{"type": "turn_complete"}`
      - `{"type": "error", "code": "...", "message": "..."}`
    Client -> Server:
      - Binary frames: 16 kHz 16-bit mono PCM audio
      - `{"type": "switch_mode", "mode": "clerk" | "coach"}`
      - `{"type": "end_turn"}`
      - `{"type": "end_session"}`
      - `{"type": "text", "text": "..."}`
    """
    await websocket.accept()

    try:
        pack = load_service_pack(pack_id)
    except Exception as exc:
        await websocket.send_json({"type": "error", "code": "INVALID_PACK_ID", "message": str(exc)})
        await websocket.close(code=1008)
        return

    live_model = get_live_model()
    if not live_model:
        await websocket.send_json(
            {
                "type": "error",
                "code": "AI_PROVIDER_ERROR",
                "message": "GEMINI_LIVE_MODEL is not configured. Use POST /api/rehearse/turn fallback.",
            }
        )
        await websocket.close(code=1011)
        return

    try:
        client = get_genai_client()
    except GeminiConfigError as exc:
        await websocket.send_json({"type": "error", "code": "AI_PROVIDER_ERROR", "message": str(exc)})
        await websocket.close(code=1011)
        return

    session = get_or_create_session(
        session_id=session_id,
        pack_id=pack.id,
        mode=mode,
        language=language,
    )
    current_mode: RehearseMode = mode

    try:
        while True:
            system_instruction = build_rehearse_system_instruction(pack, current_mode, language)
            config = types.LiveConnectConfig(
                response_modalities=["AUDIO"],
                system_instruction=system_instruction,
                input_audio_transcription={},
                output_audio_transcription={},
            )

            switch_requested: RehearseMode | None = None
            end_requested = False

            async with client.aio.live.connect(model=live_model, config=config) as live_session:
                await websocket.send_json(
                    {
                        "type": "session_ready",
                        "session_id": session.session_id,
                        "mode": current_mode,
                        "language": language,
                    }
                )

                async def _client_to_gemini() -> None:
                    nonlocal switch_requested, end_requested
                    while True:
                        message = await websocket.receive()
                        if message.get("type") == "websocket.disconnect":
                            raise WebSocketDisconnect()

                        if message.get("bytes") is not None:
                            await live_session.send_realtime_input(
                                audio=types.Blob(
                                    data=message["bytes"],
                                    mime_type="audio/pcm;rate=16000",
                                )
                            )
                        elif message.get("text") is not None:
                            try:
                                payload = json.loads(message["text"])
                            except json.JSONDecodeError:
                                continue

                            msg_type = payload.get("type")
                            if msg_type == "switch_mode" and payload.get("mode") in ("clerk", "coach"):
                                switch_requested = payload["mode"]
                                return
                            if msg_type == "end_session":
                                end_requested = True
                                return
                            if msg_type == "text" and payload.get("text"):
                                clean = mask_sensitive_text(str(payload["text"]).strip())
                                if clean:
                                    session.transcript.append(TranscriptTurn(speaker="user", text=clean))
                                    await live_session.send_client_content(
                                        turns=types.Content(role="user", parts=[types.Part(text=clean)]),
                                        turn_complete=True,
                                    )
                            elif msg_type == "end_turn":
                                await live_session.send_realtime_input(audio_stream_end=True)

                async def _gemini_to_client() -> None:
                    assistant_buf: list[str] = []
                    user_buf: list[str] = []
                    async for response in live_session.receive():
                        server_content = getattr(response, "server_content", None)
                        if not server_content:
                            continue

                        in_tx = getattr(server_content, "input_transcription", None)
                        if in_tx and getattr(in_tx, "text", None):
                            masked_in = mask_sensitive_text(in_tx.text)
                            user_buf.append(masked_in)
                            await websocket.send_json(
                                {
                                    "type": "transcript",
                                    "speaker": "user",
                                    "text": masked_in,
                                }
                            )

                        model_turn = getattr(server_content, "model_turn", None)
                        if model_turn and getattr(model_turn, "parts", None):
                            for part in model_turn.parts:
                                inline = getattr(part, "inline_data", None)
                                if inline and getattr(inline, "data", None):
                                    await websocket.send_bytes(inline.data)

                        out_tx = getattr(server_content, "output_transcription", None)
                        if out_tx and getattr(out_tx, "text", None):
                            masked_out = mask_sensitive_text(out_tx.text)
                            assistant_buf.append(masked_out)
                            await websocket.send_json(
                                {
                                    "type": "transcript",
                                    "speaker": current_mode,
                                    "text": masked_out,
                                }
                            )

                        if getattr(server_content, "turn_complete", False):
                            if user_buf:
                                session.transcript.append(
                                    TranscriptTurn(speaker="user", text="".join(user_buf).strip())
                                )
                                user_buf.clear()
                            if assistant_buf:
                                session.transcript.append(
                                    TranscriptTurn(speaker=current_mode, text="".join(assistant_buf).strip())
                                )
                                assistant_buf.clear()
                            await websocket.send_json({"type": "turn_complete"})

                c2g = asyncio.create_task(_client_to_gemini())
                g2c = asyncio.create_task(_gemini_to_client())
                done, pending = await asyncio.wait({c2g, g2c}, return_when=asyncio.FIRST_COMPLETED)
                for task in pending:
                    task.cancel()
                for task in done:
                    exc = task.exception()
                    if exc and not isinstance(exc, (WebSocketDisconnect, asyncio.CancelledError)):
                        raise exc

            if end_requested:
                await websocket.close(code=1000)
                break
            if switch_requested:
                current_mode = switch_requested
                session.mode = current_mode
                continue
            break

    except WebSocketDisconnect:
        logger.info("Rehearse WS disconnected session=%s", session.session_id)
    except Exception as exc:
        logger.warning("Rehearse WS error session=%s: %s", session.session_id, exc)
        try:
            await websocket.send_json(
                {
                    "type": "error",
                    "code": "AI_PROVIDER_ERROR",
                    "message": "Voice session interrupted. Please retry or use push-to-talk fallback.",
                }
            )
        except Exception:
            pass
