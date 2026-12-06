"""Counter Buddy FastAPI application and Sonal's core routes.

Owner: Sonal (Voice & AI Core).
Routes owned by Sonal:
- GET  /health
- GET  /api/packs/{pack_id}
- POST /api/scan
- WS   /ws/rehearse
- POST /api/rehearse/turn
- POST /api/rehearse/report

Ashendra's routes (`POST /api/decode`, `POST /api/gazette/match`) can be mounted as
routers or endpoints here once `decode.py` and `gazette.py` are implemented.
"""

from __future__ import annotations

import logging
import os

from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.agents.rehearse import (
    generate_rehearse_report,
    handle_rehearse_turn,
    handle_rehearse_ws,
)
from app.agents.scan import scan_documents_in_memory
from app.gemini_client import GeminiConfigError, get_live_model, get_standard_model
from app.packs import PackNotFoundError, load_service_pack
from app.privacy import (
    ALLOWED_AUDIO_MIME_TYPES,
    ALLOWED_IMAGE_MIME_TYPES,
    MAX_AUDIO_BYTES,
    MAX_IMAGE_BYTES,
    configure_private_logging,
    mask_sensitive_text,
    read_upload_in_memory,
)
from app.schemas import (
    ErrorDetail,
    ErrorResponse,
    LanguageCode,
    RehearseMode,
    RehearseReportRequest,
    RehearseReportResponse,
    RehearseTurnResponse,
    ScanResponse,
    ServicePack,
)

configure_private_logging()
logger = logging.getLogger("counter_buddy.api")

app = FastAPI(
    title="Counter Buddy API",
    version="0.1.0",
    description="Voice-first pocket Aiya/Akka backend for Sri Lankan government counters.",
)

cors_origins_raw = os.getenv("BACKEND_CORS_ORIGINS", "http://localhost:3000")
cors_origins = [origin.strip() for origin in cors_origins_raw.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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
    return _error_json(503, "GEMINI_CONFIG_ERROR", str(exc))


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    detail = exc.detail if isinstance(exc.detail, str) else "Request failed."
    return _error_json(exc.status_code, f"HTTP_{exc.status_code}", detail)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled backend error: %s", exc)
    return _error_json(500, "INTERNAL_ERROR", "An unexpected server error occurred.")


@app.get("/health")
async def health() -> dict[str, object]:
    return {
        "status": "ok",
        "standard_model": get_standard_model(),
        "live_model_configured": bool(get_live_model()),
    }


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
    language: LanguageCode = Form("si"),
    files: list[UploadFile] = File(...),
) -> ScanResponse:
    if not (2 <= len(files) <= 4):
        raise ValueError("Upload between 2 and 4 document images.")

    in_memory_images: list[tuple[bytes, str]] = []
    for upload in files:
        raw_bytes, mime_type = await read_upload_in_memory(
            upload,
            allowed_mime_types=ALLOWED_IMAGE_MIME_TYPES,
            max_bytes=MAX_IMAGE_BYTES,
            default_mime_type="image/jpeg",
        )
        in_memory_images.append((raw_bytes, mime_type))

    return scan_documents_in_memory(
        images=in_memory_images,
        pack_id=pack_id,
        language=language,
    )


@app.post(
    "/api/rehearse/turn",
    response_model=RehearseTurnResponse,
    responses={400: {"model": ErrorResponse}, 404: {"model": ErrorResponse}},
)
async def rehearse_turn(
    pack_id: str = Form(...),
    mode: RehearseMode = Form("clerk"),
    language: LanguageCode = Form("si"),
    session_id: str | None = Form(None),
    text: str | None = Form(None),
    audio: UploadFile | None = File(None),
) -> RehearseTurnResponse:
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
        language=language,
        session_id=session_id,
        text=text,
        audio_bytes=audio_bytes,
        audio_mime_type=audio_mime_type,
    )


@app.post(
    "/api/rehearse/report",
    response_model=RehearseReportResponse,
    responses={400: {"model": ErrorResponse}, 404: {"model": ErrorResponse}},
)
async def rehearse_report(body: RehearseReportRequest) -> RehearseReportResponse:
    return generate_rehearse_report(
        pack_id=body.pack_id,
        language=body.language,
        transcript=body.transcript,
        session_id=body.session_id,
    )


@app.websocket("/ws/rehearse")
async def rehearse_ws(
    websocket: WebSocket,
    pack_id: str = Query(...),
    mode: RehearseMode = Query("clerk"),
    language: LanguageCode = Query("si"),
    session_id: str | None = Query(None),
) -> None:
    await handle_rehearse_ws(
        websocket,
        pack_id=pack_id,
        mode=mode,
        language=language,
        session_id=session_id,
    )
