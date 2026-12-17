"""Offline verification tests for Counter Buddy unified FastAPI backend.

Aligned with `docs/api-contract.md` (v1 Proposed Lock).
Covers:
- Privacy masking (old 9-digit+letter NIC, new 12-digit NIC, street address, log filter)
- Health & Pack discovery (/health, /api/health, /api/packs, /api/packs/{id})
- Contract error envelopes (INVALID_PACK_ID, INVALID_LANGUAGE, INVALID_IMAGE_COUNT, UNSUPPORTED_MEDIA_TYPE)
- Unified router mounting for all 7 contract endpoints (including Ashendra's /api/decode and /api/gazette/match)
"""

from __future__ import annotations

import logging

from fastapi.testclient import TestClient

from app.main import app
from app.packs import format_pack_grounding, load_service_pack
from app.privacy import PrivacyRedactingFilter, mask_addresses, mask_nic, mask_sensitive_text
from app.schemas import CONFIRM_AT_COUNTER_FALLBACK

client = TestClient(app)


def test_mask_nic_old_and_new_formats() -> None:
    sample = "Old NIC 951234567V and new NIC 199512345678 and 882345678x"
    masked = mask_nic(sample)
    assert "951234567V" not in masked
    assert "199512345678" not in masked
    assert "882345678x" not in masked
    assert "95*****67V" in masked
    assert "1995****5678" in masked


def test_mask_addresses() -> None:
    sample = "Resident of No. 45, Temple Road, Kurunegala applied today."
    masked = mask_addresses(sample)
    assert "Temple Road" not in masked
    assert "[REDACTED_ADDRESS]" in masked

    street_only_1 = mask_addresses("Temple Road, Kurunegala")
    assert street_only_1 == "[REDACTED_ADDRESS]"

    street_only_2 = mask_addresses("Office near Galle Road, Colombo 03 today.")
    assert "Galle Road" not in street_only_2
    assert "[REDACTED_ADDRESS]" in street_only_2

    normal_prose = "Please bring Form MTA 6 and your NIC to the information counter."
    assert mask_addresses(normal_prose) == normal_prose


def test_uploads_stay_in_memory_without_writing_to_disk(tmp_path, monkeypatch) -> None:
    """Ensure read_upload_in_memory never creates files on disk."""
    import asyncio
    import io
    from fastapi import UploadFile
    from app.privacy import ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES, read_upload_in_memory

    before = set(tmp_path.iterdir())
    fake_upload = UploadFile(
        filename="sample_nic.jpg",
        file=io.BytesIO(b"\xff\xd8\xff\xe0fake-jpeg-data"),
        headers={"content-type": "image/jpeg"},
    )
    raw, mime = asyncio.run(
        read_upload_in_memory(
            fake_upload,
            allowed_mime_types=ALLOWED_IMAGE_MIME_TYPES,
            max_bytes=MAX_IMAGE_BYTES,
            default_mime_type="image/jpeg",
        )
    )
    assert raw.startswith(b"\xff\xd8\xff\xe0")
    assert mime == "image/jpeg"
    assert set(tmp_path.iterdir()) == before


def test_logging_filter_redacts_nic_and_address(caplog) -> None:
    logger = logging.getLogger("counter_buddy.test_privacy")
    logger.addFilter(PrivacyRedactingFilter())
    with caplog.at_level(logging.INFO, logger="counter_buddy.test_privacy"):
        logger.info("Citizen NIC 199512345678 at No. 45, Temple Road, Kurunegala")
    assert len(caplog.records) == 1
    msg = caplog.records[0].getMessage()
    assert "199512345678" not in msg
    assert "1995****5678" in msg
    assert "Temple Road" not in msg
    assert "[REDACTED_ADDRESS]" in msg


def test_health_endpoints() -> None:
    for path in ("/health", "/api/health"):
        resp = client.get(path)
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"
        assert data["auth_mode"] in ("ai_studio", "vertex_ai")
        assert isinstance(data["model"], str) and len(data["model"]) > 0


def test_list_and_get_service_pack() -> None:
    list_resp = client.get("/api/packs")
    assert list_resp.status_code == 200
    packs = list_resp.json()["packs"]
    assert any(p["id"] == "dmt-vehicle-transfer" for p in packs)
    assert all(p["id"] != "gazette-notices" for p in packs)

    resp = client.get("/api/packs/dmt-vehicle-transfer")
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == "dmt-vehicle-transfer"
    assert set(data["titles"].keys()) == {"en", "si", "ta"}
    assert data["source_url"] == "https://dmt.gov.lk"
    assert data["fee_note"] is None
    assert len(data["counter_steps"]) > 0
    assert set(data["key_phrases"].keys()) == {"en", "si", "ta"}

    pack = load_service_pack("dmt-vehicle-transfer")
    grounded = format_pack_grounding(pack)
    assert CONFIRM_AT_COUNTER_FALLBACK in grounded


def test_get_missing_pack_returns_shared_error_envelope() -> None:
    resp = client.get("/api/packs/does-not-exist")
    assert resp.status_code == 404
    data = resp.json()
    assert data["error"]["code"] == "INVALID_PACK_ID"


def test_scan_validation_errors() -> None:
    resp = client.post(
        "/api/scan",
        data={"pack_id": "dmt-vehicle-transfer", "language": "en"},
        files=[("files", ("one.jpg", b"fake-jpeg-bytes", "image/jpeg"))],
    )
    assert resp.status_code == 400
    assert resp.json()["error"]["code"] == "INVALID_IMAGE_COUNT"

    bad_lang = client.post(
        "/api/scan",
        data={"pack_id": "dmt-vehicle-transfer", "language": "fr"},
        files=[
            ("files", ("one.jpg", b"fake", "image/jpeg")),
            ("files", ("two.jpg", b"fake", "image/jpeg")),
        ],
    )
    assert bad_lang.status_code == 400
    assert bad_lang.json()["error"]["code"] == "INVALID_LANGUAGE"

    bad_mime = client.post(
        "/api/scan",
        data={"pack_id": "dmt-vehicle-transfer", "language": "en"},
        files=[
            ("files", ("one.pdf", b"%PDF", "application/pdf")),
            ("files", ("two.jpg", b"fake", "image/jpeg")),
        ],
    )
    assert bad_mime.status_code == 415
    assert bad_mime.json()["error"]["code"] == "UNSUPPORTED_MEDIA_TYPE"


def test_rehearse_turn_and_report_validation() -> None:
    resp = client.post(
        "/api/rehearse/turn",
        data={"pack_id": "dmt-vehicle-transfer", "mode": "clerk", "language": "si"},
    )
    assert resp.status_code == 400
    assert resp.json()["error"]["code"] == "VALIDATION_ERROR"

    report_resp = client.post(
        "/api/rehearse/report",
        json={"pack_id": "dmt-vehicle-transfer", "language": "en", "transcript": []},
    )
    assert report_resp.status_code == 400
    assert report_resp.json()["error"]["code"] == "VALIDATION_ERROR"


def test_ashendra_decode_and_gazette_routers_mounted() -> None:
    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/decode" in openapi_paths
    assert "/api/gazette/match" in openapi_paths
    assert "/api/scan" in openapi_paths
    assert "/api/packs" in openapi_paths
    assert "/api/packs/{pack_id}" in openapi_paths
    assert "/api/rehearse/turn" in openapi_paths
    assert "/api/rehearse/report" in openapi_paths

    # Verify decode validation responds with shared error envelope
    decode_resp = client.post(
        "/api/decode",
        data={"language": "invalid"},
        files={"file": ("letter.jpg", b"fake", "image/jpeg")},
    )
    assert decode_resp.status_code == 400
    assert decode_resp.json()["error"]["code"] == "INVALID_LANGUAGE"

    # Verify gazette validation responds with shared error envelope
    gaz_resp = client.post(
        "/api/gazette/match",
        json={"profile_text": "", "language": "en"},
    )
    assert gaz_resp.status_code == 400
    assert gaz_resp.json()["error"]["code"] == "VALIDATION_ERROR"


def test_mask_sensitive_text_combined() -> None:
    out = mask_sensitive_text("NIC 199512345678, No. 45, Temple Road, Kurunegala")
    assert "199512345678" not in out
    assert "Temple Road" not in out


def test_gemini_retry_on_503_and_429_with_backoff(monkeypatch) -> None:
    """BUG-004: Retry transient 503/429 errors with exponential backoff."""
    from app.gemini_client import generate_content_with_retry

    sleeps: list[float] = []
    monkeypatch.setattr("app.gemini_client.time.sleep", lambda s: sleeps.append(s))

    attempts = {"count": 0}

    class _FakeModels:
        def generate_content(self, **_kwargs):
            attempts["count"] += 1
            if attempts["count"] == 1:
                raise RuntimeError("503 UNAVAILABLE: high demand")
            if attempts["count"] == 2:
                raise RuntimeError("429 RESOURCE_EXHAUSTED")
            return {"ok": True}

    class _FakeClient:
        models = _FakeModels()

    result = generate_content_with_retry(
        _FakeClient(),  # type: ignore[arg-type]
        model="gemini-3.1-flash-lite",
        contents="test",
        max_retries=3,
        base_delay_s=1.0,
    )
    assert result == {"ok": True}
    assert attempts["count"] == 3
    assert sleeps == [1.0, 2.0]


def test_gemini_retry_does_not_retry_non_transient_error(monkeypatch) -> None:
    """BUG-004: Non-transient 400 errors should fail immediately without sleeping."""
    import pytest
    from app.gemini_client import generate_content_with_retry

    sleeps: list[float] = []
    monkeypatch.setattr("app.gemini_client.time.sleep", lambda s: sleeps.append(s))
    attempts = {"count": 0}

    class _FakeModels:
        def generate_content(self, **_kwargs):
            attempts["count"] += 1
            raise ValueError("400 INVALID_ARGUMENT")

    class _FakeClient:
        models = _FakeModels()

    with pytest.raises(ValueError, match="400 INVALID_ARGUMENT"):
        generate_content_with_retry(
            _FakeClient(),  # type: ignore[arg-type]
            model="gemini-3.1-flash-lite",
            contents="test",
            max_retries=3,
            base_delay_s=1.0,
        )
    assert attempts["count"] == 1
    assert sleeps == []


def test_lan_cors_allows_phone_origins_and_blocks_external() -> None:
    """BUG-005: Real phone over LAN (e.g., 192.168.1.77:3000) must pass CORS."""
    lan_origin = "http://192.168.1.77:3000"
    resp = client.get("/api/health", headers={"Origin": lan_origin})
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == lan_origin

    preflight = client.options(
        "/api/scan",
        headers={
            "Origin": "http://10.0.0.15:3000",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert preflight.status_code == 200
    assert preflight.headers.get("access-control-allow-origin") == "http://10.0.0.15:3000"

    blocked = client.get("/api/health", headers={"Origin": "https://evil.example.com"})
    assert blocked.status_code == 200
    assert blocked.headers.get("access-control-allow-origin") is None


def test_tts_endpoint_validation() -> None:
    bad_lang = client.post("/api/tts", json={"text": "Hello", "language": "fr"})
    assert bad_lang.status_code == 400
    assert bad_lang.json()["error"]["code"] == "INVALID_LANGUAGE"

    empty_text = client.post("/api/tts", json={"text": "   ", "language": "si"})
    assert empty_text.status_code == 400
    assert empty_text.json()["error"]["code"] == "VALIDATION_ERROR"


def test_ws_rehearse_graceful_fallback_error_when_live_model_unset(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_LIVE_MODEL", "")
    with client.websocket_connect(
        "/ws/rehearse?pack_id=dmt-vehicle-transfer&mode=clerk&language=si"
    ) as ws:
        msg = ws.receive_json()
        assert msg["type"] == "error"
        assert msg["code"] == "AI_PROVIDER_ERROR"
        assert "rehearse/turn" in msg["message"]


def test_gemini_retry_handles_transient_timeout(monkeypatch) -> None:
    from app.gemini_client import generate_content_with_retry

    sleeps: list[float] = []
    monkeypatch.setattr("app.gemini_client.time.sleep", lambda s: sleeps.append(s))
    attempts = {"count": 0}

    class _FakeModels:
        def generate_content(self, **_kwargs):
            attempts["count"] += 1
            if attempts["count"] == 1:
                raise TimeoutError("upstream read timed out")
            return {"ok": True}

    class _FakeClient:
        models = _FakeModels()

    result = generate_content_with_retry(
        _FakeClient(),  # type: ignore[arg-type]
        model="gemini-3.1-flash-lite",
        contents="test",
        max_retries=2,
        base_delay_s=0.5,
    )
    assert result == {"ok": True}
    assert attempts["count"] == 2
    assert sleeps == [0.5]


def test_prepare_tts_text_normalizes_sinhala_terms_without_mutating_display() -> None:
    from app.agents.rehearse import prepare_tts_text

    original = (
        "**MTA 6** සහ MTA 8 පෝරමයේ GN/JP අත්සන සහ NIC (1995****5678), original CR පොත, "
        "දින 14ක් ඇතුළත photocopy සහ තොරතුරු කවුන්ටරය (information counter) [REDACTED_ADDRESS] — DMT."
    )
    spoken = prepare_tts_text(original, "si")

    assert "**" not in spoken
    assert "(information counter)" not in spoken
    assert "1995****5678" not in spoken
    assert "[REDACTED_ADDRESS]" not in spoken
    assert "14" not in spoken
    assert "දහහතරක්" in spoken
    assert "ඔරිජිනල්" in spoken
    assert "ෆොටෝකොපි" in spoken
    assert "එම් ටී ඒ හය" in spoken
    assert "එම් ටී ඒ අට" in spoken
    assert "ග්‍රාම නිලධාරී හෝ සාම විනිසුරු" in spoken
    assert "ජාතික හැඳුනුම්පත" in spoken
    assert "සී ආර්" in spoken
    assert "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව" in spoken


def test_synthesize_speech_base64_uses_normalized_text_and_sinhala_rate(monkeypatch) -> None:
    import base64
    from app.agents import rehearse

    captured: dict[str, str] = {}

    async def _fake_synth(text: str, voice: str, rate: str = "+0%") -> bytes:
        captured["text"] = text
        captured["voice"] = voice
        captured["rate"] = rate
        return b"FAKE-MP3-BYTES"

    monkeypatch.setattr(rehearse, "_synthesize_edge_tts_bytes", _fake_synth)
    b64, mime = rehearse.synthesize_speech_base64(
        "MTA 6 සහ NIC දින 14ක් ඇතුළත ගේන්න (information counter)",
        "si",
        "coach",
    )
    assert mime == "audio/mpeg"
    assert b64 == base64.b64encode(b"FAKE-MP3-BYTES").decode("ascii")
    assert captured["voice"] == "si-LK-ThiliniNeural"
    assert captured["rate"] == "-8%"
    assert "එම් ටී ඒ හය" in captured["text"]
    assert "ජාතික හැඳුනුම්පත" in captured["text"]
    assert "දහහතරක්" in captured["text"]
    assert "(information counter)" not in captured["text"]
