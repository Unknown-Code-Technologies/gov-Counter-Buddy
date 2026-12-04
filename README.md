# Counter Buddy (`gov-buddy`)

> **Kickoff README (Day 1 — Thu 3 Dec 2026).** Full submission documentation, verified model names, evaluation figures, and the "How you built it" write-up will be finalized on **Wed 9 Dec**.

**Counter Buddy** is a voice-first pocket Aiya/Akka for Sri Lankan government counters, built for **AI Kasthiram (GDG DevFest Sri Lanka 2026) — Track 1: Government Digitalisation**. It prepares citizens before they stand in the queue by rehearsing the counter interaction in everyday spoken Sinhala, Tamil, or Singlish/Tanglish and checking their documents against verified rules.

## Super-App Framing & Priority Tiers

The demo goes deep on **one government service**, powered by a **Service Pack** engine where adding another service means adding a verified JSON file rather than rewriting application code.

| Tier | Features | Notes |
| --- | --- | --- |
| **Must** | Service Pack (grounding layer), Scan Before You Go, Rehearse the Counter (voice + push-to-talk fallback), Counter Pass (offline PWA checklist) | Core demo; never cut |
| **Should** | Decode Official Letters, Gazette Radar (pre-processed Gazette JSON) | Cut from the bottom if behind schedule |
| **Optional** | Google ADK orchestration, Cloud Run hosting | Only if Must + Should are solid |

**Cut order if time runs short:** Cloud Run → Google ADK → Gazette Radar polish → Decode.

## Repository Layout

```text
gov-buddy/
  frontend/               Next.js (TypeScript + Tailwind) mobile-first PWA
  backend/
    app/                  FastAPI backend, schemas, privacy layer
    app/agents/           rehearse.py, scan.py, decode.py, gazette.py
  packs/                  Verified Service Pack JSONs & gazette-notices.json
  samples/                Synthetic test documents (all visibly marked SAMPLE)
  eval/                   Evaluation dataset (cases.csv) & run_eval.py
  docs/                   Execution plans, API contract, AI tools log, screenshots/
  AGENTS.md               Shared workspace & lane rules for all AI coding tools
  .env.example            Environment variable template
```

> **Note for Dilsha:** When initializing Next.js inside `frontend/`, remove or temporarily move `frontend/README.md` first if `create-next-app` requires an empty target directory.

## Team & Ownership

| Teammate | Role | Primary Ownership |
| --- | --- | --- |
| **Ashendra** | Lead & hands-on | Repo setup, registration & credits, Gate 1 & Gate 2 decisions, `POST /api/decode`, `gazette-notices.json`, `POST /api/gazette/match`, Gazette → Rehearse integration (with Dilsha), submission & video direction |
| **Sonal** | Voice & AI core | Live API voice spike, backend skeleton & Service Pack loader (`GET /api/packs/{id}`), `POST /api/scan`, `WS /ws/rehearse`, `POST /api/rehearse/turn`, `POST /api/rehearse/report`, privacy masking (`privacy.py`), `eval/run_eval.py`, backend merge reviews |
| **Dilsha** | Interface & supporting features | Trilingual `frontend/` PWA (`si`/`ta`/`en`, self-hosted Noto Sans Sinhala & Tamil), camera upload, Counter Pass offline screen, Decode & Gazette screens, architecture diagram PNG in `docs/` |
| **Kaveen** | Content & quality | `samples/` (`SAMPLE`-marked fake documents & defect sets), Service Pack v1 from official sources, Gazette notice sheet, voice/text scripts, daily 9 PM bug log, evaluation & native-speaker reviews, video editing & English subtitles |

## Quickstart & Environment Setup

- **Prerequisites:** Node.js 22+ and Python 3.11+ (`uv` or `pip`).
- **Environment variables:**
  ```bash
  cp .env.example .env
  ```
  Configure either authentication path in `.env`:
  - **Google Cloud / Vertex AI:** Enable the Vertex AI API (`aiplatform.googleapis.com`) in your Google Cloud project, run `gcloud auth application-default login` locally, and set `GOOGLE_GENAI_USE_VERTEXAI=true`, `GOOGLE_CLOUD_PROJECT`, and `GOOGLE_CLOUD_LOCATION` in `.env`.
  - **Gemini Developer API (AI Studio) fallback:** Set `GOOGLE_GENAI_USE_VERTEXAI=false` and fill in `GEMINI_API_KEY`.
  Fill in the confirmed `GEMINI_MODEL` and `GEMINI_LIVE_MODEL` names once verified. **Never commit `.env` or any Google Cloud service-account JSON key**, and **never place API keys or credentials in `NEXT_PUBLIC_*` variables**—only the Python backend may hold or use them.

## Git & Collaboration Workflow

- **`main` always runs:** Only merge work that starts and demos cleanly.
- **Branches:** Use personal feature branches named `feature/<name>-<task>`.
- **Reviews:** Make small commits and merge daily. **Sonal** reviews backend merges; **Ashendra** reviews all other merges.
- **AI tools tracking:** Log every AI tool or model used in [docs/ai-tools-log.md](docs/ai-tools-log.md).

## Responsible AI & Data Safety

- **No real personal data:** All test documents in `samples/` and the demo are synthetic and visibly marked `SAMPLE`. Never commit real NICs, names, or certificates.
- **Memory-only processing:** Uploaded images and audio are processed in memory only and never saved to disk; NIC numbers and addresses are redacted in logs and on-screen previews.
- **External API transparency:** Document images and audio are sent to the Gemini API for analysis.
- **Grounded readiness coach:** Counter Buddy is a readiness coach, not an official government decision. Every rule comes from a verified Service Pack with `source_url` and `last_verified` metadata, or falls back to *"please confirm at the information counter"*.

## Key Project Docs

- [AGENTS.md](AGENTS.md) — Shared rules and strict teammate lane boundaries for AI assistants
- [docs/README.md](docs/README.md) — Central documentation index (plans, contracts, logs, and architecture assets)
- [docs/Team Execution Plan.md](docs/Team%20Execution%20Plan.md) — Full 7-day schedule, tasks, gates, and technical spec
- [docs/api-contract.md](docs/api-contract.md) — API contract (v1 Proposed Lock) and mock JSON payloads
- [docs/ai-tools-log.md](docs/ai-tools-log.md) — Running log of AI coding tools used
- [docs/screenshots/README.md](docs/screenshots/README.md) — Organized proof screenshots (`credits/`, `antigravity/`, `submission/`)
