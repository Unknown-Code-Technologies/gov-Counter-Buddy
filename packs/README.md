# Service Packs & Gazette Data (`packs/`)

All government rules and Gazette notices live here as verified JSON files so adding a service requires adding data, not changing code.

## Locked Demo Service (Fri 4 Dec)

- **Service ID & File:** `dmt-vehicle-transfer` → `packs/dmt-vehicle-transfer.json` (**Vehicle Ownership Transfer — Department of Motor Traffic**)
- **Starting Official References (verified `200 OK`):**
  - Department of Motor Traffic portal: `https://dmt.gov.lk` *(open in browser to capture the exact Transfer of Ownership sub-page URL for `source_url`)*
  - Official Divisional Secretariat MTA 6 / MTA 8 form PDFs:
    - `http://ruwanwella.ds.gov.lk/images/2022/pdf/mta6mta8.pdf`
    - `http://www.maho.ds.gov.lk/images/PDF/DownloadApplication2026/MortorVehicl/MTA6CC1.pdf`

## Ownership

- **Kaveen:** Authors Service Pack v1 from official government sources (`<service-id>.json`, e.g. `dmt-vehicle-transfer.json`) and compiles the Gazette notice sheet.
- **Ashendra:** Reviews Service Pack v1 before Sonal's loader depends on it, and converts Kaveen's Gazette sheet into `packs/gazette-notices.json`.

## Service Pack Format (Section 5.5)

- `id`
- `titles` (`en`, `si`, `ta`)
- `source_url` & `last_verified` (from the official department source, never AI-invented)
- `required_documents` (each with applicable checks: legible, signed, not expired, name must match)
- `common_rejection_reasons`
- `clerk_questions` (in counter order)
- `coach_tips`
- Any unverified or unknown field MUST be left `null` and handled as *"please confirm at the information counter"*.

## Gazette JSON Format (`gazette-notices.json`)

Each notice entry includes: `title`, `department`, `qualifications`, `district`, `closing_date`, and `page_reference`.
