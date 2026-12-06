"""Offline verification tests for Sonal's Counter Buddy backend core.

Covers:
- Privacy masking (old 9-digit+letter NIC, new 12-digit NIC, street address, log filter)
- Service Pack loader & null-to-counter-fallback grounding
- FastAPI routes (/health, /api/packs/{id}, 404 error envelope, /api/scan & /api/rehearse validation)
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


def test_health_endpoint() -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert "standard_model" in data


def test_get_service_pack_and_null_grounding() -> None:
    resp = client.get("/api/packs/dmt-vehicle-transfer")
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == "dmt-vehicle-transfer"
    assert set(data["titles"].keys()) == {"en", "si", "ta"}
    assert data["source_url"] == "https://dmt.gov.lk"
    assert data["fee_note"] is None  # unverified fields remain null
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
    assert "does-not-exist" in data["error"]["message"]


def test_scan_rejects_fewer_than_two_images() -> None:
    resp = client.post(
        "/api/scan",
        data={"pack_id": "dmt-vehicle-transfer", "language": "en"},
        files=[("files", ("one.jpg", b"fake-jpeg-bytes", "image/jpeg"))],
    )
    assert resp.status_code == 400
    assert resp.json()["error"]["code"] == "VALIDATION_ERROR"


def test_rehearse_turn_requires_text_or_audio() -> None:
    resp = client.post(
        "/api/rehearse/turn",
        data={"pack_id": "dmt-vehicle-transfer", "mode": "clerk", "language": "si"},
    )
    assert resp.status_code == 400
    assert resp.json()["error"]["code"] == "VALIDATION_ERROR"


def test_rehearse_report_requires_transcript() -> None:
    resp = client.post(
        "/api/rehearse/report",
        json={"pack_id": "dmt-vehicle-transfer", "language": "en", "transcript": []},
    )
    assert resp.status_code == 400
    assert resp.json()["error"]["code"] == "VALIDATION_ERROR"


def test_mask_sensitive_text_combined() -> None:
    out = mask_sensitive_text("NIC 199512345678, No. 45, Temple Road, Kurunegala")
    assert "199512345678" not in out
    assert "Temple Road" not in out
