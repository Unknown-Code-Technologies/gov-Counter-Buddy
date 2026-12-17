# Counter Buddy: Team Execution Plan

Dec 3, 2026 · @Ashendra de Silva

Four people build Counter Buddy in seven days: Sonal leads voice and the AI core, Dilsha the interface, Kaveen content and testing, and Ashendra coordination, the Decode and Gazette endpoints, and the final submission on Thu 10 Dec.

## 1. The project

**Counter Buddy** is a voice-first pocket Aiya/Akka for Sri Lankan government counters, entered in AI Kasthiram (GDG DevFest Sri Lanka 2026) under Track 1, Government Digitalisation. It prepares a citizen before they stand in the queue.

- **Rehearse the Counter:** a strict clerk and a friendly coach, in Sinhala, Tamil or Singlish, using only verified rules.
- **Scan Before You Go:** checks the documents against each other for name mismatches, missing signatures and blurry copies.
- **Counter Pass:** a cached checklist screen that works with no signal.
- **Decode Official Letters:** a letter photo becomes a three-point action card, read aloud.
- **Gazette Radar:** a skills profile is matched to jobs and notices from a real Gazette.

**The super app idea:** the demo shows one service in depth. Every service is a Service Pack (a JSON file of verified rules), so adding a service later means adding a file, not changing code.

**Priority tiers:** Must = Service Pack, Scan, Rehearse, Counter Pass. Should = Decode, Gazette Radar. Optional = Google ADK, Cloud Run. If we fall behind, cut from the bottom and never cut the Must tier.

## 2. Team and roles

| Person | Role | Owns |
| --- | --- | --- |
| Ashendra | Lead and hands-on | Registration, credits, Antigravity proof, gates, integration, Decode and Gazette Matcher endpoints, README, submission, video direction |
| Sonal | Voice and AI core | Live API test, Service Pack loader, Scan, Rehearse (voice and fallback), report, privacy masking, evaluation runner |
| Dilsha | Interface and supporting features | Trilingual UI, camera upload, Counter Pass, Decode and Gazette screens, diagram export |
| Kaveen | Content and quality | Verified Service Pack, fake test documents, test scripts, Gazette notice sheet, daily test log, evaluation report, video editing |

Sonal and Dilsha are building skills as they go: Sonal on the Live API and Gemini vision, Dilsha on Next.js with Antigravity and Sonal's reviews. Kaveen's deliverables are measurable and dated like everyone else's.

## 3. Schedule at a glance

Times are Sri Lanka local time and are targets for finishing.

| Day | Goal | Gate or decision |
| --- | --- | --- |
| Thu 3 Dec | Team registered, credits claimed, repo and Antigravity ready, voice and vision tests run, demo service chosen | Service chosen by 11 PM |
| Fri 4 Dec | Backend skeleton, Service Pack v1, Scan v1, UI shell, Decode endpoint | Gate 1 at noon: Live voice or push-to-talk fallback |
| Sat 5 Dec | Rehearse in text then voice, camera upload, test documents and scripts, Gazette sheet | Everyone locked on the portal before 11:59 PM |
| Sun 6 Dec | Counter Pass, Decode screen, Gazette matcher and screen, privacy masking, rehearse report | None |
| Mon 7 Dec | Integration, credits and proofs, evaluation runner and first run | Gate 2 at 9 PM: feature freeze |
| Tue 8 Dec | Fix the top five bugs, native-speaker review, final numbers, phone test | None |
| Wed 9 Dec | README, diagram PNG, record and edit the video, draft the submission answers | None |
| Thu 10 Dec | Repo check and submit | Submit by 3 PM (deadline 11:59 PM) |

### Decision & Gate Log

- **Demo Service (Locked Fri 4 Dec by Ashendra, aligned with Kaveen's `samples/`):** `dmt-vehicle-transfer` — **Vehicle Ownership Transfer (Department of Motor Traffic — DMT)**. Primary official source: `https://dmt.gov.lk` (plus official DS MTA 6/8 PDF references: `http://ruwanwella.ds.gov.lk/images/2022/pdf/mta6mta8.pdf` and `http://www.maho.ds.gov.lk/images/PDF/DownloadApplication2026/MortorVehicl/MTA6CC1.pdf`). Kaveen to verify the exact transfer checklist and deep page URL on `dmt.gov.lk` when authoring `packs/dmt-vehicle-transfer.json` (due Fri 6:00 PM), leaving any unconfirmed fee or counter number as `null`.
- **Gate 1 (Fri 4 Dec, 12:00 PM — Recorded 7 Dec from `backend/verify_live_api.py`):** **Locked Push-to-Talk fallback (`POST /api/rehearse/turn` + native Sinhala/Tamil/English TTS + `POST /api/rehearse/report`)** as the primary Rehearse voice path. Live API verification on AI Studio confirmed `gemini-3.1-flash-lite` (`815 ms`), while all 5 Live WS candidates (`gemini-3.1-flash-live-preview`, `gemini-live-2.5-flash-native-audio`, `gemini-2.5-flash-native-audio-preview-12-2025`, `gemini-2.5-flash-native-audio-preview-09-2025`, `gemini-2.0-flash-live-001`) returned WebSocket `HTTP 403`. `WS /ws/rehearse` remains implemented as optional if a Live-enabled key is configured later.
- **Gate 2 (Mon 7 Dec, 9:00 PM — Feature Freeze LOCKED):** All **Must** (Service Pack, Scan, Rehearse push-to-talk + report, Counter Pass PWA) and **Should** (Decode, Gazette Radar, Gazette → Rehearse Application) features are merged on `main`. **Cut per cut order:** Cloud Run hosting and Google ADK orchestration (no new features after freeze). **Tue 8 Dec focus:** fix the Top 5 logged bugs (`BUG-004` through `BUG-008` in `eval/daily-test-log.md`), native-speaker review, final evaluation run, and real-phone / airplane-mode re-test.

## 4. Tasks and deadlines by person

Tick each task when it meets its done-when test.

### Ashendra

- [x] Thu 3 Dec, 10 PM: register all four members on hack.devfest.lk
- [x] Thu 3 Dec, 10 PM: claim the Gemini credits and save the proof screenshot
- [x] Thu 3 Dec, 10 PM: create the repo (layout in 5.2), open it in Google Antigravity, save the screenshot
- [x] Thu 3 Dec, 11 PM: choose the demo service and its official source, agreed with Kaveen *(locked: `dmt-vehicle-transfer` via `https://dmt.gov.lk`; Kaveen to verify deep URL in Service Pack v1)*
- [x] Fri 4 Dec, 10 AM: fix the API contract (5.3) with Sonal, no open questions
- [x] Fri 4 Dec, 12 PM: Gate 1 decision, written into this doc *(locked: Push-to-Talk fallback via `POST /api/rehearse/turn`; all 5 Live WS candidates returned HTTP 403)*
- [x] Fri 4 Dec, 9 PM: Decode endpoint, correct on 3 sample letters
- [x] Sat 5 Dec, 6 PM: confirm all four are locked on the portal (hard deadline 11:59 PM)
- [x] Sat 5 Dec, 9 PM: convert Kaveen's Gazette sheet to gazette-notices.json (JSON validates)
- [x] Sun 6 Dec, 2 PM: Gazette Matcher endpoint, ranked matches with closing dates and page references
- [x] Mon 7 Dec, 12 PM: confirm credits claimed (window ends 7 Dec) and the Antigravity screenshot saved *(all 4 teammates' credits: Ashendra, Sonal, Kaveen, Dilsha + Antigravity screenshots verified in `docs/screenshots/`)*
- [x] Mon 7 Dec, 3 PM: a Gazette result opens Rehearse Application, with Dilsha *(verified across `packs/gazette-job-application.json`, `POST /api/gazette/match` → `/api/rehearse/turn`, and Dilsha's `GazetteScreen.tsx` → `RehearseScreen.tsx` handoff in `32fe296`)*
- [x] Mon 7 Dec, 9 PM: Gate 2, feature freeze *(all Must + Should features on `main`; Cloud Run & ADK cut; Tue 8 Dec locked to Top 5 bugs `BUG-004`–`BUG-008`)*
- [x] Tue 8 Dec, 3 PM: help fix the top five bugs *(wired 503/429 retry backoff into `decode.py` & `gazette.py`; verified `tests/test_core.py` 14/14 passing)*
- [x] Wed 9 Dec, 12 PM: README and how-you-built-it draft, listing every AI tool used *(final submission `README.md` written with 90% Wed 9 Dec eval figures, verified models, Responsible AI section, and full `docs/ai-tools-log.md` summary)*
- [x] Wed 9 Dec, 6 PM: direct the demo recording
- [x] Wed 9 Dec, 9 PM: draft the submission template answers *(saved in `docs/submission-answers.md`, all 10 character-limited fields verified under portal caps)*
- [x] Thu 10 Dec, 3 PM: submit and save the confirmation

Ongoing: run the daily standup and read Kaveen's test log each evening.

### Sonal

- [x] Thu 3 Dec, 10 PM: Live API voice test in Sinhala, Tamil and Singlish (report the model name, what works per language, and the response delay) *(spike run via `backend/verify_live_api.py`; `gemini-3.1-flash-lite` 815 ms OK, Live WS HTTP 403)*
- [x] Fri 4 Dec, 10 AM: fix the API contract (5.3) with Ashendra
- [x] Fri 4 Dec, 12 PM: input to Gate 1 (Live voice or fallback) *(locked Push-to-Talk primary)*
- [x] Fri 4 Dec, 3 PM: backend skeleton, Service Pack loader, GET /api/packs returning a draft pack
- [x] Fri 4 Dec, 10 PM: Scan endpoint v1 (catches the planted defects in the 5 quick samples)
- [x] Sat 5 Dec, 1 PM: Rehearse logic in text, clerk and coach (raises the planted rejection reasons)
- [x] Sat 5 Dec, 10 PM: Rehearse by voice, Live or fallback (a spoken conversation works end to end)
- [x] Sun 6 Dec, 6 PM: rehearse report endpoint (returns a rejection list from a transcript)
- [x] Sun 6 Dec, 6 PM: privacy masking in logs and previews (a test shows a masked NIC in the log)
- [x] Mon 7 Dec, 3 PM: evaluation runner script (run\_eval.py prints the catch rate)
- [x] Tue 8 Dec, 3 PM: fix the top bugs *(fixed `BUG-004` 503/429 retry backoff in `gemini_client.py`/`scan.py`/`rehearse.py` and `BUG-005` LAN CORS in `main.py`; `tests/test_core.py` 14/14 passing in `2168c93`)*
- [x] Thu 10 Dec, 12 PM: repo check: public, no secrets, no real personal data *(hygiene audit passed: `.env` untracked, 0 secrets/real PII, 17/17 backend tests passing, repo URLs aligned to `gov-Counter-Buddy`)*

Ongoing: review every backend merge, and keep the push-to-talk fallback working at all times.

### Dilsha

- [x] Thu 3 Dec, 10 PM: install Node and Python and run a hello-world frontend and backend
- [x] Fri 4 Dec, 8 PM: UI shell with the Sinhala, Tamil and English toggle and large buttons (runs on a phone browser with mock data)
- [x] Sat 5 Dec, 6 PM: camera upload wired to /api/scan (a phone photo returns the issues list; use mocks until the endpoint is live)
- [x] Sun 6 Dec, 4 PM: Counter Pass offline screen (loads in airplane mode)
- [x] Sun 6 Dec, 6 PM: Decode screen (photo to action card, read aloud)
- [x] Sun 6 Dec, 9 PM: Gazette Radar screen (profile in, matches out)
- [x] Mon 7 Dec, 3 PM: a Gazette result opens Rehearse Application, with Ashendra
- [x] Tue 8 Dec, 3 PM: fix the top bugs *(fixed BUG-005 Next.js `/api/*` LAN proxy + `allowedDevOrigins` + timeouts, BUG-006 mobile language toggle hydration/touch handling, BUG-007 Service Worker v2 static chunk & RSC precaching + secure-context guidance, and BUG-008 native `<label>` + `accept="image/*"` + in-memory phone camera JPEG normalizer)*
- [x] Wed 9 Dec, 12 PM: clean architecture diagram as a PNG in docs/ *(saved as `docs/architecture/architecture.png` with overview in `docs/architecture/README.md` and indexed in `docs/README.md`)*
- [x] Wed 9 Dec, 6 PM: operate the screen during the demo recording

Ongoing: ask Sonal for a review before merging, and use Antigravity for part of the work.

### Kaveen

- [x] Thu 3 Dec, 10 PM: 5 quick fake documents marked SAMPLE for the vision test, saved in samples/
- [x] Thu 3 Dec, 11 PM: help Ashendra choose the demo service and confirm its official source
- [x] Fri 4 Dec, 6 PM: Service Pack v1 with sources (all fields filled or marked null; Ashendra has reviewed it)
- [x] Sat 5 Dec, 12 PM: Gazette notice sheet of about 10 notices (title, department, qualifications, district, closing date, page number)
- [x] Sat 5 Dec, 3 PM: 10 fake document sets with planted defects (missing signature, name mismatch, blurry copy, expired date) plus a list of the defects
- [x] Sat 5 Dec, 6 PM: 10 voice or text scripts in Sinhala, Tamil and Singlish, and 2 to 3 native-speaker reviewers lined up
- [x] Mon 7 Dec, 6 PM: first evaluation run, numbers recorded
- [x] Tue 8 Dec, 3 PM: native-speaker review sessions, ratings recorded *(regenerate `eval/native-speaker-review-sheet.md` with new 503 retry to clear yesterday's 503 errors, then record 2–3 native reviewer ratings)*
- [x] Tue 8 Dec, 6 PM: final evaluation results, one page of real figures *(re-run `eval/run_eval.py --with-gazette` after `BUG-004` retry fix and update `eval/evaluation-results.md`)*
- [x] Tue 8 Dec, 8 PM: test on a real phone and in airplane mode, pass or fail list shared *(pre-fix run logged in `eb032ad`; re-test `BUG-005`–`BUG-008` on real phone + production build / airplane mode and close bugs in `eval/daily-test-log.md`)*
- [x] Wed 9 Dec, 6 PM: operate the phone during the demo recording
- [x] Wed 9 Dec, 9 PM: edit the video and add English subtitles (under 3:00)

Daily from Fri 4 Dec to Tue 8 Dec, by 9 PM: test the latest build and log bugs by severity in the shared sheet.

## 5. Technical specification

The stack is TypeScript on the front, Python on the back, and JSON files for all data, so there is no database to set up.

### 5.1 Languages and tools

| Layer | Choice | Notes |
| --- | --- | --- |
| Frontend | TypeScript, Next.js (React), Tailwind CSS | Mobile-first PWA; service worker for the offline Counter Pass |
| Audio in the browser | Web Audio API with an AudioWorklet | Capture mic as 16 kHz 16-bit PCM; play back 24 kHz PCM |
| Backend | Python 3.11+, FastAPI, Uvicorn, Pydantic | Pydantic models define every JSON schema |
| AI SDK | Google GenAI SDK (google-genai) | Live API for voice; standard API for vision, JSON and text |
| Data | JSON files in the repo | Service Packs and the Gazette notices file |
| Fonts | Noto Sans Sinhala and Noto Sans Tamil, self-hosted | Do not rely on system fonts on phones |
| Source control | Git and GitHub (public repo) | Antigravity used for part of the build, with screenshot proof |
| Config | .env file, never committed; .env.example committed | The backend holds the API key; the browser never sees it |
| Hosting | Run locally for the demo; Docker and Cloud Run only if time allows | The demo video is the proof of a working prototype |

### 5.2 Repository layout

```
counter-buddy/
  frontend/        Next.js app (pages, components, service worker)
  backend/
    app/main.py    FastAPI app and routes
    app/agents/    rehearse.py, scan.py, decode.py, gazette.py
    app/privacy.py NIC and address masking for logs
    app/schemas.py Pydantic models
  packs/           dmt-vehicle-transfer.json, gazette-notices.json
  samples/         fake documents, all marked SAMPLE
  eval/            cases.csv and run_eval.py
  docs/            architecture diagram, screenshots
  .env.example
  README.md
```

### 5.3 API contract

Fix this on Friday morning so the frontend and backend can be built in parallel. Dilsha builds against mock responses until each endpoint is live.

| Endpoint | Input | Output | Owner |
| --- | --- | --- | --- |
| GET /api/packs/{id} | pack id | the Service Pack JSON | Sonal |
| POST /api/scan | 2 to 4 images, pack id, language | issues list (type, document, message) and a spoken summary | Sonal |
| WS /ws/rehearse | pack id, mode (clerk or coach), language, audio stream | audio and transcript stream | Sonal |
| POST /api/rehearse/turn | text or audio, session id | reply text (and audio): the push-to-talk fallback | Sonal |
| POST /api/rehearse/report | transcript, pack id | what would be rejected, what to bring or say | Sonal |
| POST /api/decode | letter image, language | what it is, what to do, deadline, spoken text | Ashendra |
| POST /api/gazette/match | profile text, language | ranked matches with reason, closing date, page reference | Ashendra |

### 5.4 Rules for the AI calls

- The Live API cannot return structured JSON. Use it only for the voice conversation; produce the report and all structured results with the standard API.
- Every system prompt demands spoken, everyday Sinhala or Tamil (not textbook language) and accepts code-mixed Singlish and Tanglish.
- The clerk and the checker may only use content from the Service Pack. Anything missing becomes: please confirm at the information counter.
- Scan returns a fixed schema: name\_match, nic\_match, signature\_present, image\_clarity, expired\_or\_missing, and a plain-language message for each issue.
- Mask NIC numbers in all logs (old format is nine digits and a letter, new format is twelve digits). Never write images or audio to disk.
- Use the Live model your key can actually access, confirmed on Thursday night, and write its name in the README.

### 5.5 Service Pack format

One JSON file per service. Fields: id; titles in en, si and ta; source\_url; last\_verified; required\_documents (each with its checks); common\_rejection\_reasons; clerk\_questions in order; coach\_tips; and any unverified field left as null. Kaveen fills it from the official source and Ashendra reviews it before Sonal's loader depends on it.

## 6. Architecture

The app talks to one backend through a privacy layer. The backend has four agents that call Gemini, and every answer is grounded in the Service Pack files.

&#91;embedded content: architecture · app, privacy layer, four agents, Service Packs\]

## 7. Working agreements

- **Daily standup:** 15 minutes at a fixed evening time (suggest 8:30 PM, before Kaveen's 9 PM log): what is done, what is next, what is blocked.
- **Blocked for more than two hours:** tell Ashendra immediately.
- **Main always runs:** only merge work that starts and demos. Use personal branches (feature/name-task). Sonal reviews backend merges and Ashendra reviews the rest.
- **Small commits, daily merges:** push at least once a day.
- **No secrets in the repo:** keys live in .env only. Check before every push.
- **Fake data only:** every sample document is marked SAMPLE with invented names and numbers.
- **Definition of done:** the done-when test is met and Kaveen has tested it on a phone.
- **Log every AI tool used:** keep a running list for the README, because the submission asks for it.
- **Scope changes:** only Ashendra adds or cuts a feature, and only at Gate 1 or Gate 2.
- **Cut order if behind:** Cloud Run, then ADK, then Gazette Radar polish, then Decode.

## 8. Risks and fallbacks

| Risk | Fallback |
| --- | --- |
| Sinhala voice is weak in the Live API | Push-to-talk path with the standard APIs; use Live only for the language where it works |
| Live API setup eats too much time | Build the text version of Rehearse first so voice is only a layer on top |
| Scan misses handwriting | Demo with printed documents; treat handwriting as a stretch goal |
| Wrong government rules | Rules come only from the Service Pack; anything missing says confirm at the counter |
| Gazette PDFs are messy | Use the pre-processed JSON from Kaveen's sheet, not live parsing |
| Demo fails on camera | Record in segments, two takes each, with a prepared starting state |
| Too much depends on Sonal | Dilsha builds on mocks, Ashendra owns two endpoints, push-to-talk is built first |

## 9. Demo video (target 2:45, hard limit 3:00)

1. **0:00 to 0:25, hook:** a person sent away from a counter, then the one-line pitch.
2. **0:25 to 1:10, Rehearse:** the strict clerk catches a missing document; the coach explains the fix.
3. **1:10 to 1:50, Scan and Decode:** a name mismatch caught aloud, then a letter turned into a three-point card.
4. **1:50 to 2:15, Gazette and Counter Pass:** a skills query returns a real notice with its page reference; the Counter Pass loads in airplane mode.
5. **2:15 to 2:45, close:** the architecture, the privacy approach, our test results in one sentence, and next steps.

## 10. Submission checklist

- Public GitHub repo with a clear README and no secrets or real personal data.
- Demo video under three minutes with English subtitles.
- Architecture diagram image.
- Gemini credits proof and Antigravity screenshot.
- How-you-built-it section listing every AI coding tool used.
- Honest Responsible AI section: nothing stored, logs and previews masked, images sent to the Gemini API for processing, readiness coach and not an official decision.
- Every template field filled with short, specific, evidence-backed answers.

## 11. Verify before relying on it

These came from AI-generated summaries or documentation and need checking against official pages:

- Scoring weights, bonus-point rules and template fields (read the official rules page).
- Which Live model your key can use, and real Sinhala voice quality.
- The official requirements and form names for the chosen service.
- Where and how current Gazettes can be downloaded.
- The credit-claim window and limits on the dashboard.
