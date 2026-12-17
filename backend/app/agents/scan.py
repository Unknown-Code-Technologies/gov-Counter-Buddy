"""Scan Before You Go agent (`POST /api/scan`).

Owner: Sonal (Voice & AI Core).
Aligned 1:1 with `docs/api-contract.md` Section 4.2.
Rules:
- Accepts 2 to 4 document images strictly in memory (never written to disk).
- Uses the standard Gemini API (never Live API) with structured JSON output.
- Grounded strictly in the requested Service Pack; missing/null rules map to
  "please confirm at the information counter".
- Cross-document comparison for names (including transliteration differences like
  Perera vs Parera), NIC numbers, signatures/attestations, image clarity, and
  expired or missing required documents.
- Masks NIC numbers and street addresses in logs and `masked_preview`.
"""

from __future__ import annotations

import argparse
import io
import json
import logging
import mimetypes
from datetime import date
from pathlib import Path

from google.genai import types

try:
    from PIL import Image, ImageFilter, ImageStat
except ImportError:  # pragma: no cover - optional blur pre-check dependency
    Image = None  # type: ignore[assignment]
    ImageFilter = None  # type: ignore[assignment]
    ImageStat = None  # type: ignore[assignment]

from app.gemini_client import generate_content_with_retry, get_genai_client, get_standard_model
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
    "en": "plain, everyday Sri Lankan English",
    "si": "natural, everyday spoken Sinhala (not formal textbook Sinhala; Singlish terms for official forms like Form MTA 6, NIC, CR are fine)",
    "ta": "natural, everyday spoken Tamil (not formal textbook Tamil; common English/Tanglish terms for official forms like Form MTA 6, NIC, CR are fine)",
}


BLUR_EDGE_MEAN_THRESHOLD = 7.5
BLUR_EDGE_STD_THRESHOLD = 38.0


def _detect_blur_hints(images: list[tuple[bytes, str]]) -> list[str]:
    """In-memory Pillow edge-sharpness pre-check to flag blurry uploads for Gemini Vision."""
    if Image is None or ImageFilter is None or ImageStat is None:
        return []
    hints: list[str] = []
    for idx, (raw_bytes, _mime) in enumerate(images, start=1):
        try:
            with Image.open(io.BytesIO(raw_bytes)) as img:
                edges = img.convert("L").filter(ImageFilter.FIND_EDGES)
                stat = ImageStat.Stat(edges)
                edge_mean = float(stat.mean[0])
                edge_std = float(stat.stddev[0])
                if edge_mean < BLUR_EDGE_MEAN_THRESHOLD and edge_std < BLUR_EDGE_STD_THRESHOLD:
                    hints.append(
                        f"Image #{idx} failed the automated sharpness pre-check "
                        f"(edge_mean={edge_mean:.1f}, edge_std={edge_std:.1f}) and appears blurry."
                    )
        except Exception:  # noqa: BLE001
            continue
    return hints


def _build_scan_prompt(
    pack: ServicePack,
    language: LanguageCode,
    image_count: int,
    blur_hints: list[str] | None = None,
) -> str:
    lang_style = LANGUAGE_LABELS[language]
    grounded_json = format_pack_grounding(pack)
    today_iso = date.today().isoformat()
    blur_section = ""
    if blur_hints:
        joined = "\n".join(f"- {h}" for h in blur_hints)
        blur_section = (
            "\n=== AUTOMATED SHARPNESS PRE-CHECK ===\n"
            f"{joined}\n"
            "Verify these image(s) carefully and report `type: \"image_clarity\"` if text or details are blurry.\n"
            "=====================================\n"
        )
    return f"""You are the Document Auditor for Counter Buddy, a Sri Lankan government counter readiness coach.

Today's date is {today_iso}.
You are given {image_count} document images uploaded by a citizen preparing for this service.
You MUST ground every check and rule ONLY in the verified Service Pack JSON below.
Never invent government fees, form numbers, or extra rules from memory.
If any detail or rule is missing or says "{CONFIRM_AT_COUNTER_FALLBACK}", tell the user "{CONFIRM_AT_COUNTER_FALLBACK}".

=== VERIFIED SERVICE PACK ===
{grounded_json}
=============================
{blur_section}
Audit instructions:
1. Perform CROSS-DOCUMENT checks strictly across the {image_count} UPLOADED images:
   - `name_match`: Compare names and initials across all uploaded documents, explicitly catching subtle spelling or transliteration differences (e.g., Perera vs Parera, surname mismatch, initials omission).
   - `nic_match`: Compare NIC numbers digit-by-digit across all uploaded documents (both old 9-digit+V/X and new 12-digit formats).
   - `signature_present`: Carefully inspect EVERY signature box (Current Owner / Seller signature, New Owner / Buyer signature, and Grama Niladhari / JP attestation seal) on uploaded transfer forms (e.g., Form MTA 6 / MTA 8). If ANY required signature box or attestation seal box is visually blank/empty (even if dates or other fields are filled), ALWAYS report `type: "signature_present"` with `severity: "blocking"`.
   - `image_clarity`: Carefully inspect every uploaded image for blur, out-of-focus text, low resolution, glare, or illegible/unreadable fields (especially on NIC photocopies). If text, names, or NIC digits on an uploaded document are blurry or illegible, ALWAYS report `type: "image_clarity"` and NEVER misclassify blur/illegibility as `expired_or_missing`.
   - `expired_or_missing`: ONLY report `expired_or_missing` if an UPLOADED document has an expired validity date (earlier than {today_iso}, e.g., an expired Revenue Licence or expired Emission Certificate) or is missing a critical printed field on that uploaded document. NEVER flag other Service Pack documents that were simply not included in this 2-4 photo upload batch (do NOT flag un-uploaded Form MTA 8, CR book, or passport photos as missing).
2. MULTI-DEFECT COMPLETENESS: A document set may contain MULTIPLE simultaneous defects (for example, a name spelling mismatch AND missing signatures/attestation AND an expired Revenue Licence at the same time). Do NOT stop after finding the first issue — evaluate ALL 5 checks independently and add a separate entry in `issues` for every real problem found using ONLY:
   - `type`: `name_match` | `nic_match` | `signature_present` | `image_clarity` | `expired_or_missing`
   - `severity`: `blocking` (would get rejected at the counter) or `warning` (double-check before leaving home)
3. Set `overall_status` to `"ready"` if all uploaded documents are clear, consistent, signed/attested, and valid (zero issues); otherwise set `"fix_before_you_go"`.
4. Write every issue `message` and `spoken_summary` in {lang_style}.
   Keep `spoken_summary` short (2-3 sentences), practical, and ready to be read aloud.
5. Put any detected NIC number in `detected_nic` and detected street address in `detected_address` (they will be masked by the privacy layer before returning).
"""


def scan_documents_in_memory(
    *,
    images: list[tuple[bytes, str]],
    pack_id: str,
    language: LanguageCode,
) -> ScanResponse:
    """Run Gemini Vision cross-document audit over 2-4 in-memory images."""
    if not (2 <= len(images) <= 4):
        raise ValueError("Please upload between 2 and 4 document photos.")

    pack = load_service_pack(pack_id)
    blur_hints = _detect_blur_hints(images)
    prompt = _build_scan_prompt(pack, language, len(images), blur_hints=blur_hints)

    parts: list[types.Part] = [types.Part.from_text(text=prompt)]
    for raw_bytes, mime_type in images:
        parts.append(types.Part.from_bytes(data=raw_bytes, mime_type=mime_type))

    client = get_genai_client()
    model_name = get_standard_model()
    logger.info("Running Scan v1 on pack=%s language=%s images=%d model=%s", pack.id, language, len(images), model_name)

    response = generate_content_with_retry(
        client,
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

    masked_issues = [
        ScanIssue(
            type=issue.type,
            severity=issue.severity,
            document=mask_sensitive_text(issue.document),
            message=mask_sensitive_text(issue.message),
        )
        for issue in parsed.issues
    ]

    masked_preview: dict[str, str] = {}
    if parsed.detected_nic:
        masked_preview["detected_nic"] = mask_nic(parsed.detected_nic)
    if parsed.detected_address:
        masked_preview["detected_address"] = mask_addresses(parsed.detected_address)

    overall_status = "ready" if (parsed.overall_status == "ready" and len(masked_issues) == 0) else "fix_before_you_go"

    result = ScanResponse(
        pack_id=pack.id,
        language=language,
        overall_status=overall_status,
        issues=masked_issues,
        spoken_summary=mask_sensitive_text(parsed.spoken_summary),
        source_url=pack.source_url,
        last_verified=pack.last_verified,
        masked_preview=masked_preview,
    )
    logger.info(
        "Scan complete pack=%s status=%s issues=%d preview=%s",
        pack.id,
        result.overall_status,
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
