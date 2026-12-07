# AI Tools Log

Running log of every AI coding tool, assistant, and model used while building Counter Buddy (required for the submission's "How you built it" section).

| Date | Teammate | AI Tool / Model | How It Was Used |
| --- | --- | --- | --- |
| 2026-12-03 | Ashendra | Google Antigravity | Repository groundwork, workspace rules (`AGENTS.md`), `.gitignore`, `.env.example`, and kickoff docs |
| 2026-12-04 | Sonal | Google Antigravity | Created Gemini Standard & Live API verification spike script (`backend/verify_live_api.py`) and drafted API contract lock resolutions |
| 2026-12-06 | Sonal | Google Antigravity | Implemented backend core (`schemas.py`, `privacy.py`, `packs.py`, `gemini_client.py`, `main.py`), draft Service Pack (`dmt-vehicle-transfer.json`), Scan v1 (`scan.py`), Rehearse WS/fallback/report (`rehearse.py`), and core unit tests |
| 2026-12-06 | Sonal | Google Antigravity | Aligned backend endpoints 1:1 with locked `docs/api-contract.md` v1 (`GET /api/health`, `GET /api/packs`, `POST /api/scan`, `WS /ws/rehearse`, `POST /api/rehearse/turn`, `POST /api/rehearse/report`) and mounted Ashendra's `decode` & `gazette` routers |
| 2026-12-06 | Sonal | Google Antigravity + Gemini (`gemini-3.1-flash-lite`) | Ran Live API & model verification spike, verified live `POST /api/scan` on `samples/` and `POST /api/rehearse/turn` + `/api/rehearse/report` across Sinhala/Tamil/Singlish, and fixed street-address redaction boundary bug in `privacy.py` |
| 2026-12-07 | Sonal | Google Antigravity + Gemini (`gemini-3.1-flash-lite`) | Built `eval/run_eval.py` and ran first full 10-set Scan evaluation (`eval/cases.csv`): 90.0% status accuracy, 90.9% planted defect catch rate (10/11) |
| 2026-12-07 | Sonal | Google Antigravity + Gemini (`gemini-3.1-flash-lite`) | Fixed top eval bugs (`scan.py` 4-photo scope + date-grounded expiry, `privacy.py` street-only address masking, `rehearse.py` TTS-ready Sinhala/Tamil Unicode script); re-ran `eval/run_eval.py --with-gazette` (0 FP, 1/1 clean baseline, 10/11 defects, 5/5 Gazette) |
| 2026-12-03 | Kaveen | Google Antigravity | Indexed and organized 5 synthetic `SAMPLE`-marked vision/decode test documents in `samples/` and `samples/README.md` |
| 2026-12-04 | Kaveen | Google Antigravity | Authored and validated DMT Service Pack v1 (`packs/dmt-vehicle-transfer.json`), Gazette notice sheet (`packs/gazette-notices-sheet.csv`), 10 synthetic `SAMPLE` evaluation document sets (`samples/eval-sets/` + `eval/cases.csv`), 10 Sinhala/Tamil/Singlish voice scripts, and 5 Gazette queries |
| 2026-12-06 | Kaveen | Google Antigravity | Performed backend syntax smoke test and created daily test log (`eval/daily-test-log.md`), evaluation results template (`eval/evaluation-results.md`), and demo video shot list (`eval/demo-video-plan.md`) |
| 2026-12-04 | Ashendra | Google Antigravity + Gemini (`gemini-3.1-flash-lite`) | Locked `docs/api-contract.md` v1, dual-mode `.env.example`, and demo service decision (`dmt-vehicle-transfer`); built and live-tested `POST /api/decode` (`backend/app/agents/decode.py`) |
| 2026-12-06 | Ashendra | Google Antigravity + Gemini (`gemini-3.1-flash-lite`) | Converted `packs/gazette-notices-sheet.csv` to `packs/gazette-notices.json` and built/live-tested `POST /api/gazette/match` (`backend/app/agents/gazette.py`) |
| 2026-12-07 | Ashendra | Google Antigravity + Gemini (`gemini-3.1-flash-lite`) | Created `packs/gazette-job-application.json`, synced screenshot index, and verified end-to-end Gazette → Rehearse API integration |
