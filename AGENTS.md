# Counter Buddy — Workspace Rules for AI Assistants

These rules apply to **all four teammates** (Ashendra, Sonal, Dilsha, Kaveen) working in this repository.

## 1. Project & Sprint Context

- **Project:** Counter Buddy — a voice-first pocket Aiya/Akka for Sri Lankan government counters.
- **Event:** AI Kasthiram / GDG DevFest Sri Lanka 2026, Track 1 (Government Digitalisation).
- **Schedule:** 7-day sprint from **Thu 3 Dec 2026** to **Thu 10 Dec 2026** (target submit **Thu 3:00 PM**, hard deadline 11:59 PM; team lock **Sat 5 Dec 11:59 PM**; Gate 1 **Fri 4 Dec 12:00 PM**; Gate 2 feature freeze **Mon 7 Dec 9:00 PM**).
- **Execution Discipline:** Every step must count toward a working, demoable prototype. Do not spend cycles on out-of-scope features, premature infra, or unrequested refactors.

## 2. Strict Lane Discipline (Mandatory for All Users)

1. **Identify the active teammate first:** Determine whether you are assisting **Ashendra**, **Sonal**, **Dilsha**, or **Kaveen**. If the user did not state who they are, ask before editing files.
2. **Stay strictly inside that teammate's lane:** NEVER implement tasks, scaffold deliverables, or edit files owned by another teammate unless the active user explicitly instructs you to cross lanes.
3. **Ownership Matrix** (source: `docs/Team Execution Plan.md`):
   - **Ashendra (Lead & hands-on):** Repo setup & ground rules, API contract alignment (with Sonal), Gate 1 & Gate 2 decisions, `POST /api/decode` (`backend/app/agents/decode.py`), Gazette sheet → `packs/gazette-notices.json`, `POST /api/gazette/match` (`backend/app/agents/gazette.py`), Gazette → Rehearse integration (with Dilsha), `README.md`, submission materials & registration/credits/Antigravity proofs.
   - **Sonal (Voice & AI core):** Live API voice spike, API contract alignment (with Ashendra), backend skeleton (`backend/app/main.py`, `backend/app/schemas.py`, Service Pack loader, `GET /api/packs/{id}`), `backend/app/agents/scan.py`, `backend/app/agents/rehearse.py` (WS Live + push-to-talk fallback + report), `backend/app/privacy.py`, `eval/run_eval.py`, backend merge reviews.
   - **Dilsha (Interface & supporting features):** `frontend/` (Next.js + Tailwind mobile-first PWA, `si`/`ta`/`en` language toggle, self-hosted Noto Sans Sinhala & Tamil, camera upload, Counter Pass offline PWA screen, Decode screen, Gazette Radar screen, Gazette → Rehearse UI with Ashendra), architecture diagram PNG in `docs/`.
   - **Kaveen (Content & quality):** `samples/` (fake `SAMPLE`-marked documents and defect sets), `packs/` Service Pack v1 from official sources, Gazette notice sheet, voice/text test scripts, `eval/` test cases & evaluation results, daily 9 PM test log, native-speaker reviews, demo video editing & English subtitles.

## 3. Priority Tiers & Scope Control

- **Must:** Service Pack (one deep service), Scan Before You Go, Rehearse the Counter (voice with push-to-talk fallback), Counter Pass (offline PWA checklist).
- **Should:** Decode Official Letters, Gazette Radar (one pre-processed Gazette).
- **Optional (Nice):** Google ADK orchestration, Cloud Run hosting.
- **Cut order if behind:** Cloud Run → Google ADK → Gazette Radar polish → Decode. **Never cut the Must tier.**
- Only **Ashendra** changes scope, and only at Gate 1 or Gate 2.

## 4. Non-Negotiable Technical & Responsible AI Rules

- **No secrets in git:** API keys and Google Cloud credentials/service-account JSON files live only in `.env` or local credential paths outside git (never committed). The browser/frontend must never receive `GEMINI_API_KEY` or GCP credentials.
- **Fake data only:** Every sample document in `samples/` and every demo artifact must use invented names/numbers and be visibly marked `SAMPLE`. Never commit real NICs, certificates, or personal data.
- **Strict Service Pack grounding:** The clerk and checker may ONLY use content from the verified Service Pack JSON. Any missing or unverified field stays `null` and maps to *"please confirm at the information counter"*.
- **Gemini API split:** The Live API cannot return structured JSON — use it ONLY for voice conversation. Use the standard Gemini API for Scan, Decode, Gazette matching, and Rehearse end-of-session reports.
- **Natural spoken language:** System prompts must demand everyday spoken Sinhala or Tamil (not formal/textbook language) and accept code-mixed Singlish and Tanglish.
- **Privacy & storage:** Process uploaded images and audio in memory only — never write user uploads to disk. Mask NIC numbers (old 9 digits + letter; new 12 digits) and addresses in all logs and on-screen previews.
- **Truthful claims only:** State plainly that images/audio are processed in memory and sent to the Gemini API; position Counter Buddy as a readiness coach, not an official government decision.

## 5. Git & Collaboration Workflow

- **Fetch first (mandatory):** Before editing files, creating branches, or assessing repo status, always run `git fetch origin` and check whether your local branch is behind `origin/main` so you never work on stale code or miss a teammate's push.
- **`main` always runs:** Only merge code that starts and demos cleanly.
- **Branches:** Work on personal branches named `feature/<name>-<task>` (e.g., `feature/sonal-scan-v1`, `feature/dilsha-ui-shell`).
- **Reviews & commits:** Make small commits and push/merge daily. **Sonal** reviews backend merges; **Ashendra** reviews everything else.
- **AI tool log:** Whenever an AI tool or model is used on the project, add a row to `docs/ai-tools-log.md` for the submission's "How you built it" section.

## 6. Proof Screenshots & Documentation Hygiene

- **Organized folders & naming:** Never drop loose screenshots directly into `docs/screenshots/`. Use lowercase `YYYY-MM-DD_<teammate>_<type>.png` filenames inside the matching subfolder:
  - `docs/screenshots/credits/` → `YYYY-MM-DD_<teammate>_credits.png`
  - `docs/screenshots/antigravity/` → `YYYY-MM-DD_<teammate>_antigravity.png`
  - `docs/screenshots/submission/` → `2026-12-10_submission_confirmation.png`
- **Index sync:** Whenever you add or rename a proof screenshot, update `docs/screenshots/README.md` (and `docs/README.md` when adding a new top-level file in `docs/`).
- **Secret safety:** Never commit or save screenshots that expose `.env`, API keys (`AIza...`, `AQ....`), tokens, or personal credentials.
