"""Privacy layer: NIC & address redaction for logs/previews and memory-only uploads.

Owner: Sonal (Voice & AI Core).
Rules (Section 5.4 / Responsible AI):
- Mask Sri Lankan NIC numbers:
  - Old format: 9 digits + letter V or X (e.g., 951234567V -> 95*****67V)
  - New format: 12 digits (e.g., 199512345678 -> 1995****5678)
- Mask street addresses in logs and on-screen previews.
- Process uploaded images and audio strictly in memory; never write user uploads to disk.
"""

from __future__ import annotations

import logging
import re
from typing import Any

from fastapi import UploadFile

# Old Sri Lankan NIC: 9 digits followed by V or X (case-insensitive)
OLD_NIC_PATTERN = re.compile(r"\b(\d{2})\d{5}(\d{2}[vVxX])\b")

# New Sri Lankan NIC: 12 digits starting with 19 or 20 (or any standalone 12-digit NIC)
NEW_NIC_PATTERN = re.compile(r"\b((?:19|20)\d{2})\d{4}(\d{4})\b")

# Common Sri Lankan street address patterns (e.g., "No. 45, Temple Road, Kurunegala")
ADDRESS_PATTERN = re.compile(
    r"(?i)\b(?:no\.?\s*\d+[a-z0-9/\-]*\s*,?\s*[^,\n]{2,40}?"
    r"\b(?:road|rd\.?|street|st\.?|lane|ln\.?|avenue|ave\.?|mawatha|mw\.?|place|pl\.?|gardens?|watte|watta)\b"
    r"(?:\s*,\s*[a-z0-9\s\-]{2,35})?)",
)

# Street-only addresses without a "No. XX" prefix (e.g., "Temple Road, Kurunegala", "Galle Road, Colombo 03")
STREET_ONLY_ADDRESS_PATTERN = re.compile(
    r"\b(?:[A-Z][a-zA-Z0-9'\-]{1,25}\s+){1,3}"
    r"(?:Road|Rd\.?|Street|St\.?|Lane|Ln\.?|Avenue|Ave\.?|Mawatha|Mw\.?|Place|Pl\.?|Gardens?|Watte|Watta)\b"
    r"(?:\s*,\s*[A-Z][a-zA-Z0-9\s\-]{1,30})?",
)

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB per image in memory
MAX_AUDIO_BYTES = 15 * 1024 * 1024  # 15 MB per audio turn in memory

ALLOWED_IMAGE_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
}

ALLOWED_AUDIO_MIME_TYPES = {
    "audio/wav",
    "audio/x-wav",
    "audio/webm",
    "audio/ogg",
    "audio/mpeg",
    "audio/mp3",
    "audio/mp4",
    "audio/m4a",
    "audio/pcm",
}


def mask_nic(text: str) -> str:
    """Mask both old (9 digits + V/X) and new (12 digits) Sri Lankan NIC numbers."""
    masked = OLD_NIC_PATTERN.sub(r"\1*****\2", text)
    masked = NEW_NIC_PATTERN.sub(r"\1****\2", masked)
    return masked


def mask_addresses(text: str) -> str:
    """Redact street addresses (both numbered and street-only) in logs and previews."""
    masked = ADDRESS_PATTERN.sub("[REDACTED_ADDRESS]", text)
    return STREET_ONLY_ADDRESS_PATTERN.sub("[REDACTED_ADDRESS]", masked)


def mask_sensitive_text(text: str) -> str:
    """Apply both NIC and street address masking to arbitrary text."""
    if not text:
        return text
    return mask_addresses(mask_nic(text))


def mask_payload(data: Any) -> Any:
    """Recursively mask strings inside dicts/lists for safe previews or structured logs."""
    if isinstance(data, str):
        return mask_sensitive_text(data)
    if isinstance(data, list):
        return [mask_payload(item) for item in data]
    if isinstance(data, dict):
        return {k: mask_payload(v) for k, v in data.items()}
    return data


class PrivacyRedactingFilter(logging.Filter):
    """Logging filter that redacts Sri Lankan NIC numbers and street addresses."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = mask_sensitive_text(record.msg)
        if record.args:
            if isinstance(record.args, tuple):
                record.args = tuple(
                    mask_sensitive_text(a) if isinstance(a, str) else a
                    for a in record.args
                )
            elif isinstance(record.args, dict):
                record.args = {
                    k: mask_sensitive_text(v) if isinstance(v, str) else v
                    for k, v in record.args.items()
                }
        return True


def configure_private_logging(level: int = logging.INFO) -> None:
    """Attach PrivacyRedactingFilter to root and uvicorn loggers."""
    logging.basicConfig(
        level=level,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )
    redactor = PrivacyRedactingFilter()
    for logger_name in ("", "uvicorn", "uvicorn.error", "uvicorn.access", "counter_buddy"):
        logger = logging.getLogger(logger_name)
        if not any(isinstance(f, PrivacyRedactingFilter) for f in logger.filters):
            logger.addFilter(redactor)
        for handler in logger.handlers:
            if not any(isinstance(f, PrivacyRedactingFilter) for f in handler.filters):
                handler.addFilter(redactor)


async def read_upload_in_memory(
    upload: UploadFile,
    *,
    allowed_mime_types: set[str],
    max_bytes: int,
    default_mime_type: str,
) -> tuple[bytes, str]:
    """Read an uploaded file strictly into memory without writing anything to disk."""
    mime_type = (upload.content_type or default_mime_type).split(";")[0].strip().lower()
    if mime_type not in allowed_mime_types:
        raise ValueError(f"Unsupported content type '{mime_type}'.")

    raw_bytes = await upload.read(max_bytes + 1)
    if not raw_bytes:
        raise ValueError("Uploaded file is empty.")
    if len(raw_bytes) > max_bytes:
        raise ValueError(f"Uploaded file exceeds in-memory limit of {max_bytes // (1024 * 1024)} MB.")
    return raw_bytes, mime_type
