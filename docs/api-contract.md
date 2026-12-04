# Counter Buddy — API Contract (v1 — Proposed Lock)

> **STATUS: v1 Proposed Lock (Fri 4 Dec 2026) — awaiting Sonal's quick thumbs-up & `GEMINI_LIVE_MODEL` from Gate 1.**
>
> Dilsha can build the frontend UI immediately against the concrete mock JSON payloads below until each backend route is live.

## 1. Base URL, Conventions & Limits

- **Local Base URL:** `http://localhost:8000` (CORS allowed for `http://localhost:3000`).
- **Health & Pack Discovery:**
  - `GET /api/health` → `{"status": "ok", "auth_mode": "ai_studio" | "vertex_ai", "model": "gemini-3.1-flash-lite"}`
  - `GET /api/packs` → `{"packs": [{"id": "dmt-vehicle-transfer", "titles": {"en": "...", "si": "...", "ta": "..."}}]}`
- **Supported `language` codes:** `"en"` (English), `"si"` (Sinhala), `"ta"` (Tamil). Prompts demand everyday spoken Sinhala/Tamil and accept code-mixed Singlish/Tanglish.
- **Upload limits & memory-only rule:** Max **10 MB** per image; accepted MIME types: `image/jpeg`, `image/png`, `image/webp`. Images and audio are processed **in memory only** and never written to disk.
- **Privacy masking:** Mask NIC numbers (old: 9 digits + letter; new: 12 digits) and street addresses in all logs and UI previews.

## 2. Shared Error Envelope

All `4xx`/`5xx` JSON errors return:

```json
{
  "error": {
    "code": "INVALID_IMAGE_COUNT",
    "message": "Please upload between 2 and 4 document photos."
  }
}
```

Standard error codes: `INVALID_PACK_ID`, `INVALID_LANGUAGE`, `INVALID_IMAGE_COUNT`, `UNSUPPORTED_MEDIA_TYPE`, `IMAGE_TOO_LARGE`, `SESSION_NOT_FOUND`, `AI_PROVIDER_ERROR`, `VALIDATION_ERROR`.

## 3. Active Auth, Models & Audio Strategy

- **Dual-mode `google-genai` auth (configured via `.env`):**
  - **Daily Cloud Credit Mode (Vertex AI, Dec 3–7):** Claim each daily 12-hour Google Builders Hub project, enable `aiplatform.googleapis.com`, and set `GOOGLE_GENAI_USE_VERTEXAI=true`, `GOOGLE_CLOUD_PROJECT=<daily_project_id>`, `GOOGLE_CLOUD_LOCATION=global`, `GEMINI_MODEL=gemini-3-flash-preview`.
  - **Bridge / Fallback Mode (AI Studio, between 12h windows & post-Dec 7):** Set `GOOGLE_GENAI_USE_VERTEXAI=false`, `GEMINI_API_KEY=<key>`, `GEMINI_MODEL=gemini-3.1-flash-lite` (or `gemini-3.5-flash` when available).
- **Live voice model (`WS /ws/rehearse`):** `TBD — Sonal to fill at Gate 1`.
- **Audio & Read-Aloud Strategy:**
  - `/api/scan`, `/api/decode`, `/api/gazette/match`, and `/api/rehearse/turn` always return spoken text (`spoken_summary` / `spoken_text` / `reply_text`) so the frontend can read results aloud immediately via browser `speechSynthesis`.
  - `/api/rehearse/turn` additionally supports optional `audio_base64` + `audio_mime_type` (`null` when text-only / browser TTS is used).
  - Live voice streaming uses `WS /ws/rehearse` (16 kHz 16-bit PCM in, 24 kHz 16-bit PCM out).

---

## 4. Endpoints & Mock JSON Payloads

### 4.1 `GET /api/packs/{pack_id}` — Owner: Sonal

Returns the verified Service Pack JSON (Section 5.5). Any unverified field is `null` and displayed as *"Please confirm at the information counter"*.

**Mock Response (`200 OK`):**
```json
{
  "id": "dmt-vehicle-transfer",
  "titles": {
    "en": "Vehicle Ownership Transfer (DMT)",
    "si": "වාහන හිමිකම් පැවරීම (මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව)",
    "ta": "வாகன உரிமை மாற்றம் (மோட்டார் போக்குவரத்துத் திணைக்களம்)"
  },
  "source_url": "https://dmt.gov.lk/index.php?option=com_content&view=article&id=48&Itemid=165&lang=en",
  "last_verified": "2026-12-04",
  "required_documents": [
    {
      "id": "form_mta6",
      "name": "Form MTA 6 (Application for Transfer of Ownership)",
      "checks": ["signed", "attested_gn_or_jp", "name_match", "nic_match"]
    },
    {
      "id": "nic_copy",
      "name": "National Identity Card (Registered Owner / New Owner)",
      "checks": ["legible", "name_match", "nic_match"]
    },
    {
      "id": "revenue_licence",
      "name": "Current Annual Revenue Licence",
      "checks": ["not_expired", "name_match", "legible"]
    },
    {
      "id": "emission_cert",
      "name": "Valid Vehicle Emission Test Certificate",
      "checks": ["not_expired", "legible"]
    }
  ],
  "common_rejection_reasons": [
    "Form MTA 6 missing seller or buyer signature",
    "Form MTA 6 missing Grama Niladhari or JP attestation seal",
    "Owner name spelling differs between NIC and transfer form",
    "Expired revenue licence or emission certificate"
  ],
  "clerk_questions": [
    "Are both the current owner and new owner sections on Form MTA 6 filled and signed?",
    "Has the Grama Niladhari or Justice of the Peace attested the transfer form?",
    "Does the name on your NIC match the vehicle documents?"
  ],
  "coach_tips": [
    "Speak calmly and hand over Form MTA 6 on top with your NIC copy.",
    "If any field is unverified, ask politely at the information counter before queuing."
  ],
  "fee_note": null
}
```

---

### 4.2 `POST /api/scan` — Owner: Sonal

- **Request (`multipart/form-data`):**
  - `pack_id` (string, e.g. `"dmt-vehicle-transfer"`)
  - `language` (`"en" | "si" | "ta"`)
  - `files` (2 to 4 image files)
- **Issue `type` enum (fixed):** `"name_match" | "nic_match" | "signature_present" | "image_clarity" | "expired_or_missing"`
- **Severity enum:** `"blocking" | "warning"`

**Mock Response (`200 OK`):**
```json
{
  "pack_id": "dmt-vehicle-transfer",
  "language": "en",
  "overall_status": "fix_before_you_go",
  "issues": [
    {
      "type": "signature_present",
      "severity": "blocking",
      "document": "Form MTA 6",
      "message": "The current owner signature, new owner signature, and Grama Niladhari / JP attestation seal are blank on Form MTA 6."
    },
    {
      "type": "name_match",
      "severity": "warning",
      "document": "NIC vs Form MTA 6",
      "message": "NIC number 1995****5678 matches, and K. A. Nimal Perera matches across the uploaded pages."
    }
  ],
  "spoken_summary": "Stop before you leave home. Your Form MTA 6 is missing both signatures and the Grama Niladhari attestation seal.",
  "source_url": "https://dmt.gov.lk/index.php?option=com_content&view=article&id=48&Itemid=165&lang=en",
  "last_verified": "2026-12-04",
  "disclaimer": "Readiness check only, not an official government decision. Please confirm edge cases at the information counter."
}
```

---

### 4.3 `WS /ws/rehearse` — Owner: Sonal

- **Connect URL:** `ws://localhost:8000/ws/rehearse?pack_id=dmt-vehicle-transfer&mode=clerk&language=si`
- **Binary frames:**
  - Client → Server: raw `16 kHz`, `16-bit` mono PCM audio chunks.
  - Server → Client: raw `24 kHz`, `16-bit` mono PCM audio chunks.
- **JSON text control / transcript frames:**
  - Server → Client `session_ready`: `{"type": "session_ready", "session_id": "reh_01", "mode": "clerk", "language": "si"}`
  - Server → Client `transcript`: `{"type": "transcript", "speaker": "clerk", "text": "..."}`
  - Server → Client `turn_complete`: `{"type": "turn_complete"}`
  - Server → Client `error`: `{"type": "error", "code": "AI_PROVIDER_ERROR", "message": "..."}`
  - Client → Server `switch_mode`: `{"type": "switch_mode", "mode": "coach"}`
  - Client → Server `end_turn`: `{"type": "end_turn"}`
  - Client → Server `end_session`: `{"type": "end_session"}`

---

### 4.4 `POST /api/rehearse/turn` — Owner: Sonal (Push-to-Talk / Text Fallback)

- **Request (`multipart/form-data`):**
  - `session_id` (optional string on turn 1; required on follow-up turns)
  - `pack_id` (string, e.g. `"dmt-vehicle-transfer"`)
  - `mode` (`"clerk" | "coach"`)
  - `language` (`"en" | "si" | "ta"`)
  - `user_text` (string, optional if `audio` is provided)
  - `audio` (file, optional audio clip if `user_text` is empty)

**Mock Response (`200 OK`):**
```json
{
  "session_id": "reh_01",
  "mode": "clerk",
  "language": "en",
  "user_transcript": "I brought my NIC and Form MTA 6, is that enough?",
  "reply_text": "Where is the Grama Niladhari attestation seal on your MTA 6? Without that seal and both signatures, I cannot accept this at the counter.",
  "audio_base64": null,
  "audio_mime_type": null,
  "suggested_action": "switch_to_coach",
  "turn_number": 1
}
```

---

### 4.5 `POST /api/rehearse/report` — Owner: Sonal

- **Request (`application/json`):**
```json
{
  "pack_id": "dmt-vehicle-transfer",
  "language": "en",
  "transcript": [
    {"speaker": "clerk", "text": "Where is the Grama Niladhari attestation seal on your MTA 6?"},
    {"speaker": "user", "text": "I did not get it attested yet."}
  ]
}
```

**Mock Response (`200 OK`):**
```json
{
  "pack_id": "dmt-vehicle-transfer",
  "language": "en",
  "readiness": "not_ready",
  "would_be_rejected": [
    "Missing Grama Niladhari / JP attestation seal on Form MTA 6"
  ],
  "what_to_bring": [
    "Form MTA 6 signed by both current and new owners and attested by your Grama Niladhari or JP",
    "Original & photocopy of NIC (1995****5678)",
    "Valid Revenue Licence and Emission Certificate"
  ],
  "what_to_say": [
    "Good morning, here is my attested Form MTA 6 along with my NIC copy and current revenue licence for ownership transfer."
  ],
  "spoken_summary": "You would have been turned away because Form MTA 6 is not attested. Get your Grama Niladhari or JP seal before visiting the counter.",
  "source_url": "https://dmt.gov.lk/index.php?option=com_content&view=article&id=48&Itemid=165&lang=en",
  "last_verified": "2026-12-04"
}
```

---

### 4.6 `POST /api/decode` — Owner: Ashendra

- **Request (`multipart/form-data`):**
  - `file` (1 official letter image)
  - `language` (`"en" | "si" | "ta"`)

**Mock Response (`200 OK`):**
```json
{
  "language": "en",
  "what_it_is": "Notice from the Department of Motor Traffic suspending vehicle ownership transfer for WP CAA-9876 due to missing attestation on Form MTA 6.",
  "what_to_do": "Get Form MTA 6 properly attested by a Grama Niladhari or Justice of the Peace and submit it to Counter 04, Werahera Office.",
  "deadline": "2026-12-18",
  "reference_number": "DMT/WP/TRF/2026/402",
  "spoken_text": "This letter from the Department of Motor Traffic says your vehicle transfer for WP CAA-9876 is on hold because Form MTA 6 is missing attestation. Submit the attested form to Counter 04 at Werahera on or before December 18, 2026. Please check all dates and amounts against your original letter.",
  "verification_note": "Always verify all dates, reference numbers, and amounts against the original physical letter."
}
```

---

### 4.7 `POST /api/gazette/match` — Owner: Ashendra

- **Request (`application/json`):**
```json
{
  "profile_text": "24 years old, A/L Commerce, Diploma in IT, fluent in Sinhala and English, looking for government clerical or IT posts in Western Province.",
  "language": "en",
  "max_results": 5
}
```

**Mock Response (`200 OK`):**
```json
{
  "language": "en",
  "gazette_issue": "2026-11-27",
  "matches": [
    {
      "notice_id": "gaz_01",
      "rank": 1,
      "title": "Management Service Officer (Grade III) — Open Competitive Exam",
      "department": "Ministry of Public Administration",
      "district": "Islandwide / Western Province",
      "closing_date": "2026-12-22",
      "page_reference": "Part I: Sec (IIA) — Page 14",
      "reason": "Matches your A/L qualification and preference for government clerical posts in Western Province.",
      "rehearse_pack_id": "gazette-job-application"
    }
  ],
  "spoken_summary": "Found 1 strong match: Management Service Officer Grade Three exam, closing December 22, 2026, on Part 1 Section 2A page 14.",
  "disclaimer": "Verify eligibility and closing dates directly on the referenced Gazette page before applying."
}
```

---

## 5. Fri 4 Dec Sign-Off Checklist

- [x] **Shared error response shape:** `{"error": {"code": "...", "message": "..."}}` locked.
- [x] **Audio format & push-to-talk encoding:** `multipart/form-data` + spoken text (`speechSynthesis`) + optional `audio_base64` on `/api/rehearse/turn`; raw PCM on `WS /ws/rehearse`.
- [x] **Exact mock JSON payloads for Dilsha:** Concrete mock payloads added for all 7 endpoints above.
- [x] **Active Gemini auth & billing mode:** Dual-mode `.env` locked — **Vertex AI** (`gemini-3-flash-preview`, `global`) during daily Dec 3–7 Builders Hub 12h credit windows, with **AI Studio** (`GEMINI_API_KEY`, `gemini-3.1-flash-lite`) as the zero-downtime bridge between windows and after Dec 7.
- [x] **Standard Gemini models:** `gemini-3-flash-preview` verified on Vertex AI (`global`); `gemini-3.1-flash-lite` verified on AI Studio (`gemini-3.5-flash` optional upgrade).
- [ ] **Confirmed Live voice model (`GEMINI_LIVE_MODEL`):** Sonal to record verified Live model & Gate 1 decision.
- [ ] **Sonal backend sign-off:** Sonal confirms schemas & routes before building `backend/app/schemas.py`.
