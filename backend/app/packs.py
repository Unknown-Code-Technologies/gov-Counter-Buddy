"""Service Pack loader, discovery, and grounding formatter.

Owner: Sonal (Voice & AI Core).
Reads verified Service Pack JSON files from `<repo_root>/packs/`.
Any unverified or `null` field maps explicitly to "please confirm at the information counter".
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from app.schemas import CONFIRM_AT_COUNTER_FALLBACK, ServicePack, ServicePackSummary

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
PACKS_DIR = REPO_ROOT / "packs"
SAFE_PACK_ID = re.compile(r"^[a-z0-9][a-z0-9\-_]{0,63}$")
NON_SERVICE_PACK_FILES = frozenset({"gazette-notices.json"})


class PackNotFoundError(FileNotFoundError):
    """Raised when a requested Service Pack ID does not exist."""


def list_service_packs(packs_dir: Path | None = None) -> list[ServicePackSummary]:
    """List all valid Service Pack JSON files in `packs/`."""
    base_dir = packs_dir or PACKS_DIR
    if not base_dir.is_dir():
        return []

    summaries: list[ServicePackSummary] = []
    for path in sorted(base_dir.glob("*.json")):
        if path.name in NON_SERVICE_PACK_FILES:
            continue
        try:
            raw_data = json.loads(path.read_text(encoding="utf-8"))
            pack = ServicePack.model_validate(raw_data)
            summaries.append(ServicePackSummary(id=pack.id, titles=pack.titles))
        except Exception:
            continue
    return summaries


def load_service_pack(pack_id: str, packs_dir: Path | None = None) -> ServicePack:
    """Load and validate a Service Pack JSON by ID."""
    clean_id = pack_id.strip()
    if not SAFE_PACK_ID.match(clean_id) or f"{clean_id}.json" in NON_SERVICE_PACK_FILES:
        raise PackNotFoundError(f"Invalid Service Pack ID '{pack_id}'.")

    base_dir = packs_dir or PACKS_DIR
    pack_path = base_dir / f"{clean_id}.json"
    if not pack_path.is_file():
        raise PackNotFoundError(f"Service Pack '{clean_id}' was not found.")

    raw_data = json.loads(pack_path.read_text(encoding="utf-8"))
    return ServicePack.model_validate(raw_data)


def format_pack_grounding(pack: ServicePack) -> str:
    """Serialize a Service Pack into a strict grounding context block for Gemini prompts."""
    pack_dict = pack.model_dump()

    def _replace_nulls(value):
        if value is None:
            return CONFIRM_AT_COUNTER_FALLBACK
        if isinstance(value, list):
            return [_replace_nulls(v) for v in value]
        if isinstance(value, dict):
            return {k: _replace_nulls(v) for k, v in value.items()}
        return value

    grounded = _replace_nulls(pack_dict)
    return json.dumps(grounded, ensure_ascii=False, indent=2)
