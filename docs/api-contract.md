# Counter Buddy — API Contract (v1 — LOCKED)

> **STATUS: v1 LOCKED — All 7 endpoints aligned 1:1 in `backend/app/main.py` & `schemas.py`; Gate 1 locked to Push-to-Talk primary (`POST /api/rehearse/turn`).**
>
> Dilsha can build the frontend UI immediately against the concrete mock JSON payloads below (or directly against the running FastAPI backend).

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
- **Live voice model (`WS /ws/rehearse`) & Gate 1 Decision:** **Push-to-Talk primary via `POST /api/rehearse/turn`** (verified via `backend/verify_live_api.py`: `gemini-3.1-flash-lite` OK in `815 ms`; all 5 Live WS candidates returned HTTP `403` on the current AI Studio key). `WS /ws/rehearse` stays implemented as optional if a Live-enabled key is configured later.
- **Audio & Read-Aloud Strategy:**
  - `/api/scan`, `/api/decode`, `/api/gazette/match`, and `/api/rehearse/turn` always return spoken text (`spoken_summary` / `spoken_text` / `reply_text`) so the frontend can read results aloud immediately via browser `speechSynthesis`.
  - `/api/rehearse/turn` additionally supports optional `audio_base64` + `audio_mime_type` (`null` when text-only / browser TTS is used).
  - Live voice streaming uses `WS /ws/rehearse` (16 kHz 16-bit PCM in, 24 kHz 16-bit PCM out).

---

## 4. Endpoints & Mock JSON Payloads

### 4.1 `GET /api/packs/{pack_id}` — Owner: Sonal

Returns the verified Service Pack JSON (Section 5.5 + Counter Pass `counter_steps` & `key_phrases`). Any unverified field is `null` and displayed as *"Please confirm at the information counter"*.

*(Note: `"https://dmt.gov.lk"` below is a placeholder until Kaveen confirms the exact official transfer page URL in Service Pack v1.)*

**Mock Response (`200 OK`):**
```json
{
  "id": "dmt-vehicle-transfer",
  "titles": {
    "en": "Vehicle Ownership Transfer (DMT)",
    "si": "වාහන හිමිකම් පැවරීම (මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව)",
    "ta": "வாகன உரிமை மாற்றம் (மோட்டார் போக்குவரத்துத் திணைக்களம்)"
  },
  "source_url": "https://dmt.gov.lk",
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
  "counter_steps": [
    "Verify Form MTA 6 is signed by both parties and attested before queuing.",
    "Collect a queue token and ask at the information counter if unsure of the counter number.",
    "Present your attested transfer form, NIC copies, and supporting vehicle documents together."
  ],
  "key_phrases": {
    "en": [
      "Good morning, I am here to submit a vehicle ownership transfer.",
      "Could you please confirm which counter handles MTA 6 submissions?"
    ],
    "si": [
      "ආයුබෝවන්, මම වාහන අයිතිය මාරු කිරීමේ අයදුම්පත භාර දෙන්න ආවේ.",
      "කරුණාකරලා MTA 6 භාර දෙන කවුන්ටරය කොහෙද කියලා කියන්න පුළුවන්ද?"
    ],
    "ta": [
      "வணக்கம், வாகன உரிமை மாற்ற விண்ணப்பத்தை சமர்ப்பிக்க வந்துள்ளேன்.",
      "MTA 6 படிவத்தை எந்த கவுண்டரில் சமர்ப்பிக்க வேண்டும் எனக் கூற முடியுமா?"
    ]
  },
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
- **`overall_status` enum:** `"ready" | "fix_before_you_go"`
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
      "message": "Possible spelling difference detected: 'Perera' on the NIC appears as 'Parera' on the transfer form. Double-check before submitting."
    }
  ],
  "spoken_summary": "Stop before you leave home. Your Form MTA 6 is missing signatures and attestation, and there is a possible Perera versus Parera spelling difference.",
  "source_url": "https://dmt.gov.lk",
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
- **Response fields:**
  - `audio_base64` (`string | null`), `audio_mime_type` (`string | null`)
  - `suggested_action` enum: `"continue" | "switch_to_coach" | "finish_and_report"`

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

- **`readiness` enum:** `"ready" | "needs_fixes" | "not_ready"`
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
  "source_url": "https://dmt.gov.lk",
  "last_verified": "2026-12-04"
}
```

---

### 4.6 `POST /api/decode` — Owner: Ashendra

- **Request (`multipart/form-data`):**
  - `file` (1 official letter image)
  - `language` (`"en" | "si" | "ta"`)
- **Nullability & required fields:**
  - `deadline` (`string | null`) and `reference_number` (`string | null`) — set to `null` if not printed on the letter (never invent a date or reference).
  - `verification_note` (`string`, always required) — reminds the user to verify dates and amounts against the original letter.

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

- **Request rules:** `max_results` defaults to `5` (valid range `1..10`).
- **Empty-match behavior:** `matches` may be `[]` when no notice in `packs/gazette-notices.json` fits the profile, paired with a helpful `spoken_summary`.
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

### 4.8 `POST /api/tts` — Owner: Sonal (Neural Speech Synthesis)

Synthesizes natural Sinhala (`si-LK-SameeraNeural` / `ThiliniNeural`), Tamil (`ta-LK-KumarNeural` / `SaranyaNeural`), or English (`en-US-GuyNeural` / `JennyNeural`) MP3 audio strictly in memory via `edge-tts`, masking NICs and street addresses before synthesis. Returns `audio_base64: null` if TTS is unavailable so the frontend cleanly falls back to browser `speechSynthesis`.

- **Request (`application/json`):**
```json
{
  "text": "ආයුබෝවන්, පෝරමය අත්සන් කරන්න.",
  "language": "si",
  "mode": "coach"
}
```

**Mock Response (`200 OK`):**
```json
{
  "audio_base64": "<base64-encoded-mp3-or-null>",
  "audio_mime_type": "audio/mpeg"
}
```

---

## 5. Fri 4 Dec Sign-Off Checklist

- [x] **Shared error response shape:** `{"error": {"code": "...", "message": "..."}}` locked.
- [x] **Audio format & push-to-talk encoding:** `multipart/form-data` + spoken text (`speechSynthesis`) + optional `audio_base64` on `/api/rehearse/turn`; raw PCM on `WS /ws/rehearse`.
- [x] **Exact mock JSON payloads for Dilsha:** Concrete mock payloads added for all 7 endpoints above.
- [x] **Active Gemini auth & billing mode:** Dual-mode `.env` locked — **Vertex AI** (`gemini-3-flash-preview`, `global`) during daily Dec 3–7 Builders Hub 12h credit windows, with **AI Studio** (`GEMINI_API_KEY`, `gemini-3.1-flash-lite`) as the zero-downtime bridge between windows and after Dec 7.
- [x] **Standard Gemini models:** `gemini-3-flash-preview` verified on Vertex AI (`global`); `gemini-3.1-flash-lite` verified on AI Studio (`gemini-3.5-flash` optional upgrade).
- [x] **Gate 1 Live voice vs. fallback (`GEMINI_LIVE_MODEL`):** Locked **Push-to-Talk primary (`POST /api/rehearse/turn`)** after `backend/verify_live_api.py` confirmed HTTP `403` across all 5 Live WS candidates on the current key (`WS /ws/rehearse` kept optional).
- [x] **Sonal backend sign-off:** All 7 endpoints aligned 1:1 in `backend/app/schemas.py` & `backend/app/main.py` (commit `6bc11ce`).
