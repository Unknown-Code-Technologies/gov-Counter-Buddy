# Counter Buddy — AI Kasthiram Submission Answers (`docs/submission-answers.md`)

Ready to copy-paste directly into `hack.devfest.lk` (**Unknown Code**). Every text field below is verified under its exact portal character limit and grounded in real evaluation figures from `eval/evaluation-results.md`.

---

## 1. Overview *(Presentation and clarity · 10%)*

### Project name
```text
Counter Buddy
```

### One-line pitch
```text
Counter Buddy is a voice-first pocket Aiya/Akka in Sinhala, Tamil, and English that rehearses Sri Lankan citizens for government counters, cross-checks their documents before they leave home, and matches them to official Gazette opportunities.
```

### Track
- Select: **Government Digitalisation**

---

## 2. Problem and impact *(Impact and fit to the theme · 25%)*

### The problem and who it affects *(limit: 1,500 chars)*
```text
Across Sri Lanka, visiting a government counter—such as the Department of Motor Traffic (DMT) for a vehicle ownership transfer—often means taking a full day off work, travelling hours to Werahera or a District Office, and waiting in long queues, only to be turned away over a preventable paperwork mistake: a missing Grama Niladhari or JP attestation seal on Form MTA 6, an unsigned buyer/seller section, a subtle name-spelling mismatch between NIC and transfer papers (such as Perera vs. Parera), or an expired revenue licence.

This hits everyday citizens hardest—especially Sinhala- and Tamil-speaking applicants, first-time visitors intimidated by bureaucratic jargon, and working families who lose daily wages on wasted repeat trips. It also overloads counter clerks who spend hours rejecting incomplete files instead of processing valid ones.

Even outside the counter, citizens struggle to decode dense official follow-up letters with strict deadlines and rarely dig through 50+ page Government Gazettes to discover jobs, exams, or tenders they qualify for. Most existing digital resources are static web pages or English-heavy PDFs that do not check a citizen's actual papers or prepare them for the real counter conversation.
```

### Impact in your track *(limit: 1,000 chars)*
```text
Counter Buddy reduces failed first-time counter visits, citizen anxiety, and clerk rework by catching paperwork errors at home before anyone joins a queue.

For Government Digitalisation, we measure impact through four concrete metrics:
1. Document defect catch rate before submission: In our 10-set evaluation (samples/eval-sets), Counter Buddy caught 9/11 planted defects (81.8%) with 0 false positives on clean files.
2. Language accessibility & grounding: Rated by native Sinhala and Tamil speakers at 4.56/5 for natural everyday speech and 5.00/5 for grounding accuracy (zero hallucinated fees or counter numbers).
3. Gazette discoverability: 5/5 (100%) match accuracy across English, Sinhala, and Tamil queries with exact closing dates and Gazette page references.
4. Connectivity resilience: Offline Counter Pass verified working in Airplane Mode on a real phone so citizens keep their checklist and key phrases even inside low-signal government buildings.
```

---

## 3. Solution and Google AI *(Use of Google AI and technical depth · 25%)*

### What you built *(limit: 2,000 chars)*
```text
Counter Buddy is a mobile-first trilingual (Sinhala, Tamil, English) web PWA backed by a modular FastAPI + Google GenAI engine. We go deep on one real Sri Lankan service—DMT Vehicle Ownership Transfer—powered by a reusable Service Pack architecture where adding a new government service means adding a verified JSON file, not rewriting code.

Main citizen flow:
1. Language & Service Selection: The user taps Sinhala, Tamil, or English on large mobile buttons. Every screen supports read-aloud TTS in the chosen language.
2. Scan Before You Go (/api/scan): The citizen uploads 2–4 document photos (NIC, Form MTA 6, Revenue Licence, Emission Certificate). Counter Buddy runs an in-memory sharpness pre-check plus Gemini Vision cross-document audit, catching name/NIC mismatches, blank signature or attestation boxes, blurry copies, and expired dates—reading fixes aloud before they leave home.
3. Rehearse the Counter (/api/rehearse/turn & /report): Using push-to-talk voice or text (accepting Singlish and Tanglish), the user practices with a Strict Clerk (asking the Service Pack's real counter questions) and can switch anytime to a friendly Coach (explaining why a file would be rejected and what to say). Ending the session generates a structured readiness report.
4. Counter Pass (/pass): A PWA service worker caches the verified checklist, counter steps, and trilingual key phrases so it works in Airplane Mode inside government offices.
5. Decode Official Letters (/api/decode): A photo of an official letter becomes a spoken 3-point action card (what it is, what to do, deadline) with a mandatory check-against-original reminder.
6. Gazette Radar (/api/gazette/match): A citizen's skills profile is matched against pre-processed Gazette notices with closing dates, page references, and a one-tap "Rehearse Application" button that opens Rehearse with our generic gazette-job-application Service Pack.
```

### Google AI products used
- Select: **Gemini API**, **Google AI Studio**, **Vertex AI**

### How you use Google AI *(limit: 1,500 chars)*
```text
We use the official Python Google GenAI SDK (`google-genai`) in dual-mode auth: Vertex AI (`gemini-3-flash-preview`, `global` region) during our daily DevFest Builders Hub credit windows, and Google AI Studio (`gemini-3.1-flash-lite` / `gemini-3.5-flash-lite`) as a seamless fallback via `.env`.

Four specialised agents use the standard Gemini API with strict Pydantic `response_schema` JSON outputs and 4-attempt exponential backoff on transient HTTP 503/429 errors:
- Document Auditor (`scan.py`): Multimodal Gemini Vision cross-checks 2–4 in-memory images against the verified Service Pack JSON plus an in-memory Pillow blur pre-check, returning a fixed 5-type issue schema.
- Rehearsal Agent (`rehearse.py`): Accepts push-to-talk audio or text in Sinhala, Tamil, Singlish, or Tanglish; enforces clean Sinhala/Tamil Unicode for TTS; generates structured end-of-session rejection reports. (Our Live API spike via `verify_live_api.py` hit HTTP 403 across 5 Live WS candidates, so Gate 1 locked push-to-talk as primary while keeping `WS /ws/rehearse` ready.)
- Letter Decoder (`decode.py`): Vision-to-JSON 3-point action card with strict `null` handling when no deadline is printed.
- Gazette Matcher (`gazette.py`): Ranks `notice_id`s from `packs/gazette-notices.json`; Python hydrates titles, closing dates, and page references directly from JSON so dates/pages can never be hallucinated.

Quality was verified via `eval/run_eval.py` (10 Scan sets, 5 Gazette queries) and native-speaker reviews.
```

### Architecture *(limit: 1,500 chars)*
```text
- Interface (`frontend/`): Next.js (TypeScript) + Tailwind CSS mobile-first PWA with self-hosted Noto Sans, Noto Sans Sinhala, and Noto Sans Tamil fonts, Web Speech API TTS, in-memory mobile image normaliser, and Service Worker (`public/sw.js`) for offline Counter Pass. Next.js proxies `/api/*` to the backend for seamless LAN phone testing.
- Privacy Layer (`backend/app/privacy.py`): Processes all uploaded images and audio strictly in memory (zero disk writes) and redacts Sri Lankan NIC numbers (both old 9-digit+V/X and new 12-digit formats) and street addresses across logs and UI previews.
- Backend & Agents (`backend/app/`): FastAPI + Pydantic v2 exposing 7 contract endpoints (`GET /api/packs/{id}`, `POST /api/scan`, `POST /api/rehearse/turn`, `POST /api/rehearse/report`, `WS /ws/rehearse`, `POST /api/decode`, `POST /api/gazette/match`) through a shared `google-genai` retry client (`gemini_client.py`).
- Grounding Data (`packs/`): Zero database required. Verified JSON Service Packs (`dmt-vehicle-transfer.json`, `gazette-job-application.json`) and pre-processed Gazette JSON (`gazette-notices.json`). Any unverified field stays `null` and maps to "please confirm at the information counter". Adding a new service means adding one JSON file with zero code changes.
```

### Other tools and services
- Select: **Next.js / React**, **Python**, **Node.js**, **Runs locally**
- Optional custom tags to add: `FastAPI`, `Tailwind CSS`, `Pydantic`

### Architecture diagram
- Upload: `docs/architecture.png` *(once Dilsha commits it today)*

---

## 4. What's new *(Innovation and originality · 20%)*

### What makes it different *(limit: 1,000 chars)*
```text
Most government-tech prototypes are generic FAQ chatbots that answer text questions from a model's memory—often hallucinating fees or rules. Counter Buddy is different in three concrete ways:

1. Human counter rehearsal, not just FAQ text: Strict Clerk vs. Friendly Coach mode prepares citizens for the real emotional and procedural friction of a Sri Lankan counter in everyday spoken Sinhala, Tamil, Singlish, and Tanglish.
2. Cross-document auditing: Instead of reading one file in isolation, Scan Before You Go compares 2–4 papers against each other (catching subtle Sri Lankan transliteration mismatches like Perera vs. Parera, NIC digit typos, blank attestation boxes, and expired licences).
3. Zero-hallucination Service Pack engine: Every rule comes from a verified JSON pack with `source_url` and `last_verified` metadata—unknown fields stay `null` ("confirm at the counter")—and Gazette Radar links every opportunity to its exact Gazette page and a 1-tap rehearsal.
```

---

## 5. Working prototype *(Working prototype · 15%)*

### Demo video
- Paste public YouTube or Google Drive link (under 3:00, English subtitles).

### Code repository
```text
https://github.com/Unknown-Code-Technologies/gov-buddy
```

### Live link
- *(Leave blank — optional; runs locally for the demo)*

### What works today *(limit: 1,000 chars)*
```text
Working end to end today (verified on real phone over LAN, 14/14 backend pytest tests passing, and eval/run_eval.py):
- DMT Vehicle Ownership Transfer Service Pack (`packs/dmt-vehicle-transfer.json`) grounded in official `dmt.gov.lk` / `ds.gov.lk` sources.
- Scan Before You Go (`POST /api/scan` + phone camera): 9/10 (90%) status accuracy, 9/11 planted defects caught, 0 false positives (`3.6s`).
- Rehearse (`POST /api/rehearse/turn` & `/report`): Strict Clerk & Coach modes in Sinhala, Tamil, Singlish, Tanglish, and English; rated 4.56/5 naturalness and 5.0/5 grounding.
- Counter Pass (`/pass`): Verified offline in Airplane Mode on a real phone.
- Decode (`POST /api/decode`): Verified on 3 sample letters across en/si/ta.
- Gazette Radar (`POST /api/gazette/match`): 5/5 (100%) accuracy + 1-tap Rehearse Application.

Limitations: Runs locally (Cloud Run/ADK cut at Gate 2); Push-to-Talk primary (Live WS hit HTTP 403); synthetic SAMPLE docs & pre-processed Gazette JSON.
```

---

## 6. Responsible AI and what's next *(Responsible AI and what's next · 5%)*

### Risks and safeguards *(limit: 1,000 chars)*
```text
- Hallucinated government rules: Clerks and checkers use ONLY verified Service Pack JSONs (`source_url`, `last_verified`). Unverified fees or counter numbers stay `null` ("please confirm at the information counter"). Decode always reminds users to verify dates and amounts against the original letter.
- Privacy & sensitive data: Uploaded images and audio are processed strictly in memory—never written to disk. Sri Lankan NIC numbers (old 9-digit+V/X and new 12-digit) and street addresses are redacted in all backend logs and UI previews. We state plainly that media is sent to the Gemini API, and the public repo uses 100% synthetic `SAMPLE`-marked data only.
- Decision authority & limitations: Counter Buddy is a readiness coach, not an official government decision. Vision checks work best on printed documents (handwriting and severe glare remain limitations; 2/11 eval defects were missed before our blur/signature hardening).
```

### What's next *(limit: 1,000 chars)*
```text
1. Expand the Service Pack library: Add verified JSON packs for Passport Renewal (Immigration), NIC Replacement (DRP), Land Registry extracts, and Grama Niladhari certificates—zero code changes required, ideally co-verified with each department.
2. Automated weekly Gazette pipeline: Schedule an ingestion job to parse newly published Government of Sri Lanka Gazette PDFs into `packs/gazette-notices.json` with human spot-checks and district-level alerts.
3. Native low-latency voice: Enable `WS /ws/rehearse` with Gemini Live API once regional Sinhala/Tamil Live audio access is available on production keys, plus on-device Whisper/TTS options for lower data usage.
4. Community & accessibility reach: Deploy via Cloud Run with HTTPS for full mobile PWA installability, partner with Divisional Secretariats and community centres to share QR-code Counter Passes, and add larger-text/high-contrast modes for elderly citizens.
```

---

## 7. Bonus points *(up to +10 points)*

- **Did your team claim the Gemini credits from Google?** → **Yes** *(proof screenshots for all 4 teammates in `docs/screenshots/credits/`)*
- **Did your team use Google Antigravity to build it?** → **Yes** *(proof screenshots in `docs/screenshots/antigravity/`)*

---

## 8. How you built it *(Required, not scored)*

### AI tools used to build it *(limit: 1,000 chars)*
```text
All four teammates used Google Antigravity (powered by Gemini models) throughout our 7-day sprint, logged in `docs/ai-tools-log.md`:
- Ashendra: Repo groundwork, lane rules (`AGENTS.md`), API contract v1, dual-mode `.env`, `POST /api/decode`, `packs/gazette-notices.json`, `POST /api/gazette/match`, and `packs/gazette-job-application.json`.
- Sonal: FastAPI backend (`main.py`, `schemas.py`, `packs.py`, `privacy.py`, `gemini_client.py` 503/429 retry), `scan.py`, `rehearse.py`, `verify_live_api.py`, `tests/test_core.py`, and `eval/run_eval.py`.
- Dilsha: Trilingual Next.js + Tailwind PWA (`frontend/`), Service Worker offline Counter Pass, mobile camera normaliser, and Gazette-to-Rehearse UI.
- Kaveen: AI-generated synthetic `SAMPLE` test documents (zero real personal data), DMT Service Pack v1, Gazette sheet, evaluation logs, and demo shot list.

Runtime AI: `google-genai` SDK with `gemini-3-flash-preview` (Vertex AI) and `gemini-3.1-flash-lite` / `gemini-3.5-flash-lite` (AI Studio).
```
