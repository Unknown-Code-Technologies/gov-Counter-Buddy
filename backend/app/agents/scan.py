"""Scan Before You Go agent (`POST /api/scan`).

Owner: Sonal (Voice & AI Core).
Rules (Section 5.4 / Responsible AI):
- Accepts 2 to 4 document images strictly in memory (never written to disk).
- Uses the standard Gemini API (never Live API) with structured JSON output.
- Grounded strictly in the requested Service Pack; missing/null rules map to
  "please confirm at the information counter".
- Cross-document comparison for names (including transliteration differences like
  Perera vs Parera), NIC numbers, signatures/attestations, image clarity, and
  expired or missing required documents.
- Masks NIC numbers and street addresses in logs and `masked_preview`.

CLI smoke test against `samples/` (from `gov-buddy/`):
    uv run --directory backend python -m app.agents.scan \
      --pack dmt-vehicle-transfer --language en \
      ../samples/01_sample_nic_k_a_nimal_perera.jpg \
      ../samples/02_sample_form_mta6_unsigned_unattested.jpg \
      ../samples/03_sample_revenue_licence_wp_caa_9876.jpg \
      ../samples/04_sample_vehicle_emission_certificate.jpg
"""

from __future__ import annotations

import argparse
import json
import logging
import mimetypes
from pathlib import Path

from google.genai import types

from app.gemini_client import get_genai_client, get_standard_model
from app.packs import format_pack_grounding, load_service_pack
from app.privacy import mask_addresses, mask_nic, mask_sensitive_text
from app.schemas import (
    CONFIRM_AT_COUNTER_FALLBACK,
    LanguageCode,
    ScanIssue,
    ScanModelOutput,
    ScanResponse,
    ServicePack,
)

logger = logging.getLogger("counter_buddy.scan")

LANGUAGE_LABELS: dict[LanguageCode, str] = {
    "en": "clear, everyday Sri Lankan English",
    "si": "natural, everyday spoken Sinhala (not formal textbook Sinhala; Singlish terms for official forms like Form MTA 6, NIC, CR are fine)",
    "ta": "natural, everyday spoken Tamil (not formal textbook Tamil; common English/Tanglish terms for official forms like Form MTA 6, NIC, CR are fine)",
}


def _build_scan_prompt(pack: ServicePack, language: LanguageCode, image_count: int) -> str:
    lang_style = LANGUAGE_LABELS[language]
    grounded_json = format_pack_grounding(pack)
    return f"""You are the Document Auditor for Counter Buddy, a Sri Lankan government counter readiness coach.

You are given {image_count} document images uploaded by a citizen preparing for this service.
You MUST ground every check and rule ONLY in the verified Service Pack JSON below.
Never invent government fees, form numbers, or extra rules from memory.
If any detail or rule is missing or says "{CONFIRM_AT_COUNTER_FALLBACK}", tell the user "{CONFIRM_AT_COUNTER_FALLBACK}".

=== VERIFIED SERVICE PACK ===
{grounded_json}
=============================

Audit instructions:
1. Perform CROSS-DOCUMENT checks across all {image_count} images:
   - `name_match`: Compare names and initials across all documents, explicitly catching subtle spelling or transliteration differences (e.g., Perera vs Parera, initials order/omission).
   - `nic_match`: Compare NIC numbers across all documents (both old 9-digit+V/X and new 12-digit formats).
   - `signature_present`: Check required signatures and official GN/JP attestation seals (especially on transfer forms such as Form MTA 6).
   - `image_clarity`: Flag any blurry, cropped, glared, or unreadable text/numbers/seals.
   - `expired_or_missing`: Flag any expired dates (compare against the validity dates visible on Revenue Licence, Emission Certificate, etc.) or required documents from the Service Pack that are missing from this upload set.
2. For every problem found, add an item to `issues` using ONLY these exact `type` values:
   `name_match`, `nic_match`, `signature_present`, `image_clarity`, `expired_or_missing`.
3. Write every issue `message` and `spoken_summary` in {lang_style}.
   Keep `spoken_summary` short (2-3 sentences), practical, and ready to be read aloud.
4. Set `ready_to_go` to `true` ONLY if there are zero high/medium issues.
5. Put any detected NIC number in `detected_nic` and detected street address in `detected_address` (they will be masked by the privacy layer before returning to the UI).
"""


def scan_documents_in_memory(
    *,
    images: list[tuple[bytes, str]],
    pack_id: str,
    language: LanguageCode,
) -> ScanResponse:
    """Run Gemini Vision cross-document audit over 2-4 in-memory images."""
    if not (2 <= len(images) <= 4):
        raise ValueError("Please upload between 2 and 4 document images for cross-document scanning.")

    pack = load_service_pack(pack_id)
    prompt = _build_scan_prompt(pack, language, len(images))

    parts: list[types.Part] = [types.Part.from_text(text=prompt)]
    for raw_bytes, mime_type in images:
        parts.append(types.Part.from_bytes(data=raw_bytes, mime_type=mime_type))

    client = get_genai_client()
    model_name = get_standard_model()
    logger.info("Running Scan v1 on pack=%s language=%s images=%d model=%s", pack.id, language, len(images), model_name)

    response = client.models.generate_content(
        model=model_name,
        contents=types.Content(role="user", parts=parts),
        config=types.GenerateContentConfig(
            temperature=0.1,
            response_mime_type="application/json",
            response_schema=ScanModelOutput,
        ),
    )

    if response.parsed is not None:
        parsed = ScanModelOutput.model_validate(response.parsed)
    else:
        parsed = ScanModelOutput.model_validate_json(response.text or "{}")

    # Mask any sensitive NICs or addresses in issues, summary, and preview
    masked_issues = [
        ScanIssue(
            type=issue.type,
            document=mask_sensitive_text(issue.document),
            severity=issue.severity,
            message=mask_sensitive_text(issue.message),
        )
        for issue in parsed.issues
    ]

    masked_preview: dict[str, str] = {}
    if parsed.detected_nic:
        masked_preview["detected_nic"] = mask_nic(parsed.detected_nic)
    if parsed.detected_address:
        masked_preview["detected_address"] = mask_addresses(parsed.detected_address)

    result = ScanResponse(
        pack_id=pack.id,
        language=language,
        source_url=pack.source_url,
        last_verified=pack.last_verified,
        ready_to_go=parsed.ready_to_go and len(masked_issues) == 0,
        checks=parsed.checks,
        issues=masked_issues,
        masked_preview=masked_preview,
        spoken_summary=mask_sensitive_text(parsed.spoken_summary),
    )
    logger.info(
        "Scan complete pack=%s ready_to_go=%s issues=%d preview=%s",
        pack.id,
        result.ready_to_go,
        len(result.issues),
        result.masked_preview,
    )
    return result


def _cli() -> int:
    parser = argparse.ArgumentParser(description="Run Counter Buddy Scan v1 on local SAMPLE images.")
    parser.add_argument("--pack", default="dmt-vehicle-transfer", help="Service Pack ID")
    parser.add_argument("--language", default="en", choices=["en", "si", "ta"])
    parser.add_argument("files", nargs="+", help="Paths to 2-4 SAMPLE images")
    args = parser.parse_args()

    images: list[tuple[bytes, str]] = []
    for file_str in args.files:
        p = Path(file_str)
        if not p.is_file():
            raise FileNotFoundError(f"Sample image not found: {p}")
        mime_type = mimetypes.guess_type(p.name)[0] or "image/jpeg"
        images.append((p.read_bytes(), mime_type))

    result = scan_documents_in_memory(
        images=images,
        pack_id=args.pack,
        language=args.language,
    )
    print(json.dumps(result.model_dump(), ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(_cli())
