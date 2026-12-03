# Counter Buddy — API Contract (Draft v0)

> **STATUS: DRAFT — to be finalized by Ashendra & Sonal on Fri 4 Dec, 10:00 AM.**
>
> Dilsha builds the frontend UI against mock responses matching these endpoints until each backend route is live.

## 1. Endpoints Overview

| Method & Path | Input | Output | Owner |
| --- | --- | --- | --- |
| `GET /api/packs/{id}` | `id` (pack id) | Verified Service Pack JSON (`id`, `titles`, `source_url`, `last_verified`, `required_documents`, `common_rejection_reasons`, `clerk_questions`, `coach_tips`) | Sonal |
| `POST /api/scan` | 2 to 4 document images, `pack_id`, `language` (`en` \| `si` \| `ta`) | Issues list (`type`, `document`, `message`) + spoken summary | Sonal |
| `WS /ws/rehearse` | `pack_id`, `mode` (`clerk` \| `coach`), `language`, audio stream (16 kHz 16-bit PCM in) | Audio stream (24 kHz PCM out) + transcript stream | Sonal |
| `POST /api/rehearse/turn` | Text or audio turn, `session_id` (plus `pack_id`, `mode`, `language` on start) | Reply text (and optional audio): push-to-talk / text fallback | Sonal |
| `POST /api/rehearse/report` | `transcript`, `pack_id`, `language` | What would be rejected, what to bring or say | Sonal |
| `POST /api/decode` | Letter image, `language` (`en` \| `si` \| `ta`) | Three-point action card (`what_it_is`, `what_to_do`, `deadline`), verification note, spoken text | Ashendra |
| `POST /api/gazette/match` | Profile text, `language` (`en` \| `si` \| `ta`) | Ranked matches with reason, closing date, and Gazette page reference | Ashendra |

## 2. Fixed Rules & Schema Constraints (Section 5.4)

- **Language codes:** `en` (English), `si` (Sinhala), `ta` (Tamil). Prompts demand everyday spoken Sinhala/Tamil and accept code-mixed Singlish/Tanglish.
- **Scan issue types (fixed schema):**
  - `name_match`
  - `nic_match`
  - `signature_present`
  - `image_clarity`
  - `expired_or_missing`
  - Every issue must include a plain-language `message` in the requested language.
- **Decode safety note:** Every `/api/decode` response must include a reminder to verify dates and amounts against the original official letter.
- **Gazette verifiability:** Every `/api/gazette/match` item must include `closing_date` and its `page_reference` from `packs/gazette-notices.json`.
- **Service Pack grounding:** Clerks and checkers may only cite rules from the Service Pack JSON; anything missing or `null` maps to *"please confirm at the information counter"*.
- **Live vs. Standard API split:** Use the Gemini Live API only for `WS /ws/rehearse` voice conversation. Use the standard Gemini API for `/api/scan`, `/api/decode`, `/api/gazette/match`, and `/api/rehearse/report` (structured JSON).
- **Privacy & memory-only handling:** Process uploaded images and audio in memory only (never write to disk). Mask NIC numbers (old: 9 digits + letter; new: 12 digits) and addresses in all logs and previews.

## 3. Open Decisions to Lock on Fri 4 Dec, 10:00 AM

- [ ] **Shared error response shape:** Confirm standard JSON error envelope (e.g., `{"error": {"code": "...", "message": "..."}}`) across all endpoints.
- [ ] **Audio format & push-to-talk encoding:** Confirm multipart file vs. base64 audio payload for `POST /api/rehearse/turn` and whether spoken summaries in `/api/scan` and `/api/decode` return text-for-TTS or audio bytes.
- [ ] **Exact mock JSON payloads for Dilsha:** Freeze sample request/response fixtures for all 7 endpoints so frontend and backend build in parallel cleanly.
- [ ] **Active Gemini auth & billing mode:** Lock whether the team is running on **Vertex AI** (`GOOGLE_GENAI_USE_VERTEXAI=true`) or **AI Studio** (`GEMINI_API_KEY`) once the temporary Google Builders Hub credit status is confirmed.
- [ ] **Confirmed Gemini model names:** Record the verified standard model and Live model names from Sonal's Thu 3 Dec API spike (and update `.env.example` / `README.md` if needed).
