"""Counter Buddy FastAPI application serving all 7 contract endpoints.

Owner: Sonal (Voice & AI Core).
Aligned 1:1 with `docs/api-contract.md` (v1 Proposed Lock).

Sonal's routes:
- GET  /health and GET /api/health
- GET  /api/packs and GET /api/packs/{pack_id}
- POST /api/scan
- WS   /ws/rehearse
- POST /api/rehearse/turn
- POST /api/rehearse/report

Mounted from Ashendra's modules (untouched):
- POST /api/decode (`app.agents.decode.router`)
- POST /api/gazette/match (`app.agents.gazette.router`)
"""

from __future__ import annotations

import logging
import os

from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.agents.decode import router as decode_router
from app.agents.gazette import router as gazette_router
from app.agents.rehearse import (
    generate_rehearse_report,
    handle_rehearse_turn,
    handle_rehearse_ws,
    synthesize_speech_base64,
)
from app.agents.scan import scan_documents_in_memory
from app.gemini_client import (
    GeminiConfigError,
    get_auth_mode,
    get_live_model,
    get_standard_model,
)
from app.packs import PackNotFoundError, list_service_packs, load_service_pack
from app.privacy import (
    ALLOWED_AUDIO_MIME_TYPES,
    MAX_AUDIO_BYTES,
    MAX_IMAGE_BYTES,
    configure_private_logging,
    mask_sensitive_text,
    read_upload_in_memory,
)
from app.schemas import (
    ErrorDetail,
    ErrorResponse,
    RehearseMode,
    RehearseReportRequest,
    RehearseReportResponse,
    RehearseTurnResponse,
    ScanResponse,
    ServicePack,
    ServicePackListResponse,
)

configure_private_logging()
logger = logging.getLogger("counter_buddy.api")

SUPPORTED_LANGUAGES = frozenset({"en", "si", "ta"})
CONTRACT_IMAGE_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}

app = FastAPI(
    title="Counter Buddy API",
    version="1.0.0",
    description="Voice-first pocket Aiya/Akka backend for Sri Lankan government counters.",
)

DEFAULT_LAN_CORS_REGEX = (
    r"^https?://(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|"
    r"192\.168\.\d{1,3}\.\d{1,3}|"
    r"172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$"
)

cors_origins_raw = os.getenv("BACKEND_CORS_ORIGINS", "http://localhost:3000")
cors_origins = [origin.strip() for origin in cors_origins_raw.split(",") if origin.strip()]
cors_origin_regex = os.getenv("BACKEND_CORS_ORIGIN_REGEX", DEFAULT_LAN_CORS_REGEX).strip() or None
allow_credentials = "*" not in cors_origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=cors_origin_regex,
    allow_credentials=allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Ashendra's endpoints onto the unified FastAPI app
app.include_router(decode_router)
app.include_router(gazette_router)


def _error_json(status_code: int, code: str, message: str) -> JSONResponse:
    payload = ErrorResponse(error=ErrorDetail(code=code, message=mask_sensitive_text(message)))
    return JSONResponse(status_code=status_code, content=payload.model_dump())


@app.exception_handler(PackNotFoundError)
async def pack_not_found_handler(_request: Request, exc: PackNotFoundError) -> JSONResponse:
    return _error_json(404, "INVALID_PACK_ID", str(exc))


@app.exception_handler(ValueError)
async def value_error_handler(_request: Request, exc: ValueError) -> JSONResponse:
    return _error_json(400, "VALIDATION_ERROR", str(exc))


@app.exception_handler(GeminiConfigError)
async def gemini_config_error_handler(_request: Request, exc: GeminiConfigError) -> JSONResponse:
    return _error_json(502, "AI_PROVIDER_ERROR", str(exc))


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    detail = exc.detail if isinstance(exc.detail, str) else "Request failed."
    return _error_json(exc.status_code, f"HTTP_{exc.status_code}", detail)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled backend error: %s", exc)
    return _error_json(500, "AI_PROVIDER_ERROR", "An unexpected server error occurred.")


def _health_payload() -> dict[str, object]:
    return {
        "status": "ok",
        "auth_mode": get_auth_mode(),
        "model": get_standard_model(),
        "live_model_configured": bool(get_live_model()),
    }


@app.get("/health")
async def health() -> dict[str, object]:
    return _health_payload()


@app.get("/api/health")
async def api_health() -> dict[str, object]:
    return _health_payload()


@app.get("/api/packs", response_model=ServicePackListResponse)
async def get_packs() -> ServicePackListResponse:
    return ServicePackListResponse(packs=list_service_packs())


@app.get(
    "/api/packs/{pack_id}",
    response_model=ServicePack,
    responses={404: {"model": ErrorResponse}},
)
async def get_pack(pack_id: str) -> ServicePack:
    return load_service_pack(pack_id)


@app.post(
    "/api/scan",
    response_model=ScanResponse,
    responses={400: {"model": ErrorResponse}, 404: {"model": ErrorResponse}},
)
async def scan_documents(
    pack_id: str = Form(...),
    language: str = Form("si"),
    files: list[UploadFile] = File(...),
) -> ScanResponse | JSONResponse:
    if language not in SUPPORTED_LANGUAGES:
        return _error_json(400, "INVALID_LANGUAGE", "Language must be one of: 'en', 'si', 'ta'.")

    if not (2 <= len(files) <= 4):
        return _error_json(400, "INVALID_IMAGE_COUNT", "Please upload between 2 and 4 document photos.")

    in_memory_images: list[tuple[bytes, str]] = []
    for upload in files:
        mime_type = (upload.content_type or "").split(";")[0].strip().lower()
        if mime_type not in CONTRACT_IMAGE_MIME_TYPES:
            return _error_json(
                415,
                "UNSUPPORTED_MEDIA_TYPE",
                "Document photos must be image/jpeg, image/png, or image/webp.",
            )
        raw_bytes = await upload.read(MAX_IMAGE_BYTES + 1)
        if not raw_bytes:
            return _error_json(400, "VALIDATION_ERROR", "Uploaded document photo is empty.")
        if len(raw_bytes) > MAX_IMAGE_BYTES:
            return _error_json(413, "IMAGE_TOO_LARGE", "Uploaded document photo exceeds the 10 MB limit.")
        in_memory_images.append((raw_bytes, mime_type))

    return scan_documents_in_memory(
        images=in_memory_images,
        pack_id=pack_id,
        language=language,  # type: ignore[arg-type]
    )


@app.post(
    "/api/rehearse/turn",
    response_model=RehearseTurnResponse,
    responses={400: {"model": ErrorResponse}, 404: {"model": ErrorResponse}},
)
async def rehearse_turn(
    pack_id: str = Form(...),
    mode: RehearseMode = Form("clerk"),
    language: str = Form("si"),
    session_id: str | None = Form(None),
    user_text: str | None = Form(None),
    text: str | None = Form(None),
    audio: UploadFile | None = File(None),
) -> RehearseTurnResponse | JSONResponse:
    if language not in SUPPORTED_LANGUAGES:
        return _error_json(400, "INVALID_LANGUAGE", "Language must be one of: 'en', 'si', 'ta'.")

    effective_text = user_text if (user_text and user_text.strip()) else text
    audio_bytes: bytes | None = None
    audio_mime_type: str | None = None
    if audio is not None:
        audio_bytes, audio_mime_type = await read_upload_in_memory(
            audio,
            allowed_mime_types=ALLOWED_AUDIO_MIME_TYPES,
            max_bytes=MAX_AUDIO_BYTES,
            default_mime_type="audio/webm",
        )

    return handle_rehearse_turn(
        pack_id=pack_id,
        mode=mode,
        language=language,  # type: ignore[arg-type]
        session_id=session_id,
        user_text=effective_text,
        audio_bytes=audio_bytes,
        audio_mime_type=audio_mime_type,
    )


@app.post(
    "/api/rehearse/report",
    response_model=RehearseReportResponse,
    responses={400: {"model": ErrorResponse}, 404: {"model": ErrorResponse}},
)
async def rehearse_report(body: RehearseReportRequest) -> RehearseReportResponse | JSONResponse:
    if body.language not in SUPPORTED_LANGUAGES:
        return _error_json(400, "INVALID_LANGUAGE", "Language must be one of: 'en', 'si', 'ta'.")

    return generate_rehearse_report(
        pack_id=body.pack_id,
        language=body.language,  # type: ignore[arg-type]
        transcript=body.transcript,
        session_id=body.session_id,
    )


@app.post("/api/tts")
async def text_to_speech(payload: dict[str, str]) -> JSONResponse:
    text = (payload.get("text") or "").strip()
    language = (payload.get("language") or "en").strip()
    mode = (payload.get("mode") or "coach").strip()
    if language not in SUPPORTED_LANGUAGES:
        return _error_json(400, "INVALID_LANGUAGE", "Language must be one of: 'en', 'si', 'ta'.")
    if not text:
        return _error_json(400, "VALIDATION_ERROR", "Text must not be empty.")
    effective_mode = "clerk" if mode == "clerk" else "coach"
    audio_b64, audio_mime = synthesize_speech_base64(
        mask_sensitive_text(text),
        language,  # type: ignore[arg-type]
        effective_mode,  # type: ignore[arg-type]
        timeout_s=12.0,
    )
    return JSONResponse(
        status_code=200,
        content={"audio_base64": audio_b64, "audio_mime_type": audio_mime},
    )


@app.websocket("/ws/rehearse")
async def rehearse_ws(
    websocket: WebSocket,
    pack_id: str = Query(...),
    mode: RehearseMode = Query("clerk"),
    language: str = Query("si"),
    session_id: str | None = Query(None),
) -> None:
    if language not in SUPPORTED_LANGUAGES:
        await websocket.accept()
        await websocket.send_json(
            {"type": "error", "code": "INVALID_LANGUAGE", "message": "Language must be one of: 'en', 'si', 'ta'."}
        )
        await websocket.close(code=1008)
        return

    await handle_rehearse_ws(
        websocket,
        pack_id=pack_id,
        mode=mode,
        language=language,  # type: ignore[arg-type]
        session_id=session_id,
    )
