# Counter Buddy — Daily Test & Bug Log (`eval/daily-test-log.md`)

- **Owner:** Kaveen (Content & Quality)
- **Schedule:** Daily from Fri 4 Dec to Tue 8 Dec, by 9:00 PM (shared with Ashendra each evening).

---

## Sun 6 Dec 2026 — Build Smoke Test (Commit `240eabb`)

### Summary
- **Backend (`backend/`):** All 7 contract endpoints (`GET /api/packs/{id}`, `POST /api/scan`, `WS /ws/rehearse`, `POST /api/rehearse/turn`, `POST /api/rehearse/report`, `POST /api/decode`, `POST /api/gazette/match`) are present and pass Python syntax compilation (`compileall` exit code `0`).
- **Packs & Samples (`packs/`, `samples/`):** `packs/dmt-vehicle-transfer.json`, `packs/gazette-notices.json`, 5 quick vision samples, and 10 evaluation document sets (`samples/eval-sets/`) are present and valid.
- **Frontend (`frontend/`):** Not yet merged to `main` (only `frontend/README.md` exists).

### Logged Bugs & Blockers

| Bug ID | Severity | Component | Description | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| `BUG-001` | **High / Blocker** | `frontend/` | Next.js UI shell, language toggle, camera upload, Counter Pass, Decode screen, and Gazette Radar screen are not yet merged to `main`. Cannot perform end-to-end UI or phone browser testing yet. | Dilsha | Open |
| `BUG-002` | **Medium** | `eval/` | `eval/run_eval.py` is not yet in `eval/` (due Mon 7 Dec, 3:00 PM). Needed before Mon 6:00 PM first evaluation run. | Sonal | Pending (on schedule) |
| `BUG-003` | **Low** | Local QA env | `uv` / `pytest` not installed on Kaveen's local test machine to execute `backend/tests/test_core.py` directly. | Kaveen | Open |

---

## Mon 7 Dec 2026 — Build Smoke Test (Pending 9:00 PM)

| Bug ID | Severity | Component | Description | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| _TBD_ | | | | | |
