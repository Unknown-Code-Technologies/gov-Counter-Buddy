# AI Tools Log

Running log of every AI coding tool, assistant, and model used while building Counter Buddy (required for the submission's "How you built it" section).

| Date | Teammate | AI Tool / Model | How It Was Used |
| --- | --- | --- | --- |
| 2026-12-03 | Ashendra | Google Antigravity | Repository groundwork, workspace rules (`AGENTS.md`), `.gitignore`, `.env.example`, and kickoff docs |
| 2026-12-04 | Sonal | Google Antigravity | Created Gemini Standard & Live API verification spike script (`backend/verify_live_api.py`) and drafted API contract lock resolutions |
| 2026-12-06 | Sonal | Google Antigravity | Implemented backend core (`schemas.py`, `privacy.py`, `packs.py`, `gemini_client.py`, `main.py`), draft Service Pack (`dmt-vehicle-transfer.json`), Scan v1 (`scan.py`), Rehearse WS/fallback/report (`rehearse.py`), and core unit tests |
| 2026-12-06 | Sonal | Google Antigravity | Aligned backend endpoints 1:1 with locked `docs/api-contract.md` v1 (`GET /api/health`, `GET /api/packs`, `POST /api/scan`, `WS /ws/rehearse`, `POST /api/rehearse/turn`, `POST /api/rehearse/report`) and mounted Ashendra's `decode` & `gazette` routers |
| 2026-12-06 | Sonal | Google Antigravity + Gemini (`gemini-3.1-flash-lite`) | Ran Live API & model verification spike, verified live `POST /api/scan` on `samples/` and `POST /api/rehearse/turn` + `/api/rehearse/report` across Sinhala/Tamil/Singlish, and fixed street-address redaction boundary bug in `privacy.py` |
