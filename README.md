# Counter Buddy (`gov-Counter-Buddy`)

**Counter Buddy** is a voice-first pocket Aiya/Akka in **Sinhala, Tamil, and English** that prepares Sri Lankan citizens before they stand in a government counter queue—rehearsing the real counter conversation, cross-checking their documents at home, decoding official letters, and matching them to Government Gazette opportunities.

Built by **Team Unknown Code** for **AI Kasthiram — GDG DevFest Sri Lanka 2026 (Track 1: Government Digitalisation)**.

---

## Why Counter Buddy Is Different From a Chatbot

- **Rehearses the human side of the counter:** Strict Clerk ↔ Friendly Coach roleplay in everyday spoken Sinhala, Tamil, Singlish, and Tanglish (not a blank FAQ box).
- **Cross-checks real documents against each other:** Compares 2–4 photos simultaneously for subtle Sri Lankan name-spelling mismatches (*Perera* vs. *Parera*), NIC digit typos, blank signature/attestation boxes, blurry copies, and expired licences.
- **Zero-hallucination Service Pack engine:** Every rule comes from a verified JSON file (`packs/`) with `source_url` and `last_verified` metadata. Unknown fees or counter numbers stay `null` and map to *"please confirm at the information counter"*. Adding a new government service means adding one JSON file—zero code changes.

---

## Key Features

1. **Rehearse the Counter (`/rehearse`):** Push-to-talk voice or text rehearsal in `si` / `ta` / `en` (accepting Singlish & Tanglish) with **Strict Clerk** and **Coach** modes plus an end-of-session rejection & readiness report.
2. **Scan Before You Go (`/scan`):** Upload 2–4 document photos (NIC, Form MTA 6, Revenue Licence, Emission Certificate) for in-memory blur pre-checking and Gemini Vision cross-document auditing read aloud.
3. **Counter Pass (`/pass`):** Offline-ready PWA checklist, counter steps, and trilingual key phrases cached by a Service Worker (`frontend/public/sw.js`)—verified working in **Airplane Mode** on a real phone.
4. **Decode Official Letters (`/decode`):** Photo of a government letter → spoken 3-point action card (*what it is*, *what to do*, *deadline*) with a mandatory check-against-original reminder.
5. **Gazette Radar (`/gazette`):** Skills profile → ranked Government Gazette notices with verified closing dates, exact page references, and a one-tap **Rehearse Application** flow powered by `packs/gazette-job-application.json`.

---

## Architecture

```text
Mobile Browser / PWA (Next.js + Tailwind + Noto Sans Sinhala/Tamil + Service Worker)
        │  /api/* LAN proxy (memory-only uploads, browser TTS)
        ▼
Privacy Layer (backend/app/privacy.py — memory-only bytes, NIC & address redaction)
        │
        ▼
FastAPI Router (backend/app/main.py — 7 contract endpoints + 503/429 retry client)
  ├── Rehearsal Agent   (rehearse.py: POST /api/rehearse/turn, /report, WS /ws/rehearse)
  ├── Document Auditor  (scan.py:     POST /api/scan + Pillow blur pre-check)
  ├── Letter Decoder    (decode.py:   POST /api/decode)
  └── Gazette Matcher   (gazette.py:  POST /api/gazette/match)
        │
        ▼
Verified Service Pack Store (packs/*.json)   ╌╌╌▶  Future Service Packs (Passport, NIC, Land...)
  ├── dmt-vehicle-transfer.json
  ├── gazette-job-application.json
  └── gazette-notices.json
```

*(See [docs/README.md](docs/README.md) for the full documentation index and architecture diagram asset `docs/architecture.png`.)*

---

## Verified Google AI Models & Gate Decisions

- **SDK:** Official Python Google GenAI SDK (`google-genai`) with 4-attempt exponential backoff on transient HTTP `503`/`429` errors (`backend/app/gemini_client.py`).
- **Dual-Mode Auth (`.env`):**
  - **Vertex AI (Daily DevFest Builders Hub credits):** `gemini-3-flash-preview` (`GOOGLE_CLOUD_LOCATION=global`).
  - **Google AI Studio (Bridge / Eval):** `gemini-3.5-flash-lite` and `gemini-3.1-flash-lite`.
- **Gate 1 (Voice Path):** `backend/verify_live_api.py` confirmed all 5 Gemini Live WebSocket candidates returned `HTTP 403` on our project key; we locked **Push-to-Talk fallback (`POST /api/rehearse/turn`)** + native Sinhala/Tamil Unicode TTS as primary while keeping `WS /ws/rehearse` ready as optional.
- **Gate 2 (Feature Freeze):** All **Must** and **Should** features shipped on `main`; Cloud Run hosting and Google ADK were cut per our cut order to protect quality and testing.

---

## Real Evaluation Results

Measured honestly on our synthetic `SAMPLE` test suite via `eval/run_eval.py`, native-speaker review sessions, and real-phone testing (full details in [eval/evaluation-results.md](eval/evaluation-results.md)):

| Evaluation | Real Result | Details |
| --- | --- | --- |
| **Document Scan (10 sets, `gemini-3.5-flash-lite`)** | **9 / 10 (`90.0%`)** status accuracy, **9 / 11 (`81.8%`)** defects caught, **`0` false positives** | `10/10` HTTP `200 OK`; `3.6s` avg latency per 4-image scan (post-fix `a7797f0`) |
| **Gazette Radar (5 queries across `en`/`si`/`ta`)** | **5 / 5 (`100.0%`)** hit rate | Exact closing dates & Gazette page references hydrated from JSON (`3.6s` avg) |
| **Native-Speaker Review (9 `si`/`ta` scripts + `en`)** | **4.56 / 5** Naturalness, **5.00 / 5** Grounding, **5.00 / 5** Helpfulness | 2 native Sinhala/Tamil reviewers; zero invented fees or counter numbers |
| **Real Phone & Airplane Mode Test** | **5 / 5 PASS** | `Live API` over LAN, `si`/`ta` toggle, phone camera Scan, offline Counter Pass in Airplane Mode, log masking |
| **Backend Automated Unit Tests (`pytest`)** | **14 / 14 PASS** | Privacy redaction, memory-only uploads, error envelopes, 503/429 retry, LAN CORS, all 7 routes mounted |

---

## How to Run Locally

### Prerequisites
- **Python 3.11+** with [`uv`](https://docs.astral.sh/uv/)
- **Node.js 22+** and `npm`

### 1. Configure Environment Variables
```bash
cp .env.example .env
```
Edit `.env` (never committed):
- **Google AI Studio:** set `GOOGLE_GENAI_USE_VERTEXAI=false`, `GEMINI_API_KEY=<your_key>`, and `GEMINI_MODEL=gemini-3.5-flash-lite` (or `gemini-3.1-flash-lite`).
- **Google Cloud / Vertex AI:** set `GOOGLE_GENAI_USE_VERTEXAI=true`, `GOOGLE_CLOUD_PROJECT=<project_id>`, `GOOGLE_CLOUD_LOCATION=global`, `GEMINI_MODEL=gemini-3-flash-preview`, and authenticate via `gcloud auth application-default login`.

### 2. Start the Backend (Terminal 1)
```bash
cd backend
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Verify: `curl http://localhost:8000/api/health`

### 3. Start the Frontend PWA (Terminal 2)
```bash
cd frontend
npm install
npm run build
npm run start -- -H 0.0.0.0 -p 3000
```
- Open `http://localhost:3000` on desktop, or `http://<YOUR_LAN_IP>:3000` on a phone on the same Wi-Fi (Next.js proxies `/api/*` to port `8000` automatically).

### 4. Run Tests & Evaluations
```bash
# Backend unit tests (14 tests)
cd backend && uv run --with pytest pytest tests/test_core.py -v

# Full Scan + Gazette evaluation runner
uv run eval/run_eval.py --with-gazette
```

---

## Responsible AI & Privacy

- **Memory-only media processing:** Uploaded document photos and voice recordings are read into memory only and never written to disk (`test_uploads_stay_in_memory_without_writing_to_disk`).
- **Automatic PII redaction:** Sri Lankan NIC numbers (both old 9-digit+`V`/`X` and new 12-digit formats) and street addresses are masked in all backend logs and UI previews (e.g., `1995****5678`, `[REDACTED_ADDRESS]`).
- **API transparency:** Uploaded images and audio are sent to the Gemini API for analysis; users are informed plainly on upload screens.
- **Grounded readiness coach:** Counter Buddy is a readiness coach, not an official government decision. Rules come strictly from verified Service Packs (`source_url`, `last_verified`), unverified fields map to *"please confirm at the information counter"*, and Decode always reminds users to check dates and amounts against the original physical letter.
- **Synthetic data only:** Every document in `samples/` is 100% synthetic and visibly marked `SAMPLE`. Zero real NICs or personal records exist in this repository.

---

## How We Built It (AI Tools Used)

All four teammates used **Google Antigravity** (powered by Gemini models) throughout our 7-day sprint, with every session logged in [docs/ai-tools-log.md](docs/ai-tools-log.md):
- **Ashendra (Lead & hands-on):** Repo groundwork, workspace lane rules ([AGENTS.md](AGENTS.md)), [docs/api-contract.md](docs/api-contract.md), dual-mode `.env.example`, `POST /api/decode`, `packs/gazette-notices.json`, `POST /api/gazette/match`, `packs/gazette-job-application.json`, Gates 1 & 2, and submission materials.
- **Sonal (Voice & AI core):** FastAPI backend (`main.py`, `schemas.py`, `packs.py`, `privacy.py`, `gemini_client.py` 503/429 retry), `scan.py`, `rehearse.py`, `verify_live_api.py`, `tests/test_core.py`, and `eval/run_eval.py`.
- **Dilsha (Interface & PWA):** Trilingual Next.js + Tailwind PWA (`frontend/`), Service Worker offline Counter Pass, mobile camera normaliser, Gazette-to-Rehearse UI, and architecture diagram.
- **Kaveen (Content & QA):** AI-generated synthetic `SAMPLE` test documents (`samples/`), DMT Service Pack v1 (`packs/dmt-vehicle-transfer.json`), Gazette notice sheet, evaluation runs, native-speaker reviews, phone/airplane-mode testing, and demo video editing & English subtitles.

Proof screenshots for **Google Builders Hub Gemini credits** (all 4 teammates) and **Google Antigravity** usage are indexed in [docs/screenshots/README.md](docs/screenshots/README.md).

---

## Key Project Docs

- [AGENTS.md](AGENTS.md) — Shared rules and strict teammate lane boundaries
- [docs/README.md](docs/README.md) — Central documentation index
- [docs/Team Execution Plan.md](docs/Team%20Execution%20Plan.md) — 7-day sprint plan, Decision & Gate Log, and checklists
- [docs/api-contract.md](docs/api-contract.md) — Locked v1 API contract (7 endpoints + mock JSON payloads)
- [docs/ai-tools-log.md](docs/ai-tools-log.md) — Complete running log of AI coding tools used
- [docs/submission-answers.md](docs/submission-answers.md) — Portal submission answers verified under exact character limits
- [eval/evaluation-results.md](eval/evaluation-results.md) — Full evaluation metrics & native-speaker review summary
