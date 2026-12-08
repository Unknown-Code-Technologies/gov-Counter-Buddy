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

## Mon 7 Dec 2026 — First Evaluation Run & Build Test (Commit `32fe296`)

### Closed from Sun 6 Dec
- `BUG-001` (**Closed**): Dilsha merged the full trilingual Next.js PWA (`32fe296`).
- `BUG-002` (**Closed**): Sonal pushed `eval/run_eval.py` (`d02684e`).
- `BUG-003` (**Closed**): Installed `uv` locally and ran `eval/run_eval.py --with-gazette`.

### Summary
- **Gazette Matcher (`eval/gazette-queries.csv`):** **5/5 (100.0% hit rate)** across `en`, `si`, `ta`; avg latency `1,805 ms`.
- **Document Scan (`eval/cases.csv`):** **5/5 (100.0%)** on all calls that did not hit transient Gemini `503 UNAVAILABLE` (`set_02`, `set_03`, `set_06`, `set_07`, `set_08`); **0 false positives**. Privacy masking verified live in logs (`1995****5678`, `[REDACTED_ADDRESS]`).

### Logged Bugs & Improvements

| Bug ID | Severity | Component | Description | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| `BUG-004` | **High** | `backend/app/agents/scan.py` | Transient Gemini `503 UNAVAILABLE` ("high demand") caused 5/10 Scan eval cases (`set_01`, `set_04`, `set_05`, `set_09`, `set_10`) to fail immediately without retry. Add automatic retry with exponential backoff (e.g. 2–3 retries on 503/429). | Sonal | **Closed** (`2168c93` — 4-attempt backoff verified live Tue 8 Dec) |
| `BUG-005` | **High** | `frontend/` + `backend/` | Opening the app on a real phone over LAN (`http://192.168.1.77:3000`) stays stuck on `Checking...` because `NEXT_PUBLIC_API_BASE_URL` defaults to `http://localhost:8000` and CORS defaults to `http://localhost:3000`. | Dilsha / Sonal | **Closed** (`2168c93` + `f28614a` — phone shows `Live API` Tue 8 Dec) |
| `BUG-006` | **High** | `frontend/` | Tapping `සිංහල` / `தமிழ்` language toggle on real phone browser did not switch UI labels. | Dilsha | **Closed** (`f28614a` — verified working on phone Tue 8 Dec) |
| `BUG-007` | **High** | `frontend/` | Counter Pass failed to load offline when Airplane Mode was enabled on a real phone (`http://192.168.1.77:3000` in `next dev`; note mobile browsers require HTTPS or `localhost` for Service Workers + production build). | Dilsha | **Closed** (`f28614a` — Counter Pass stays usable in Airplane Mode, gracefully switches to `Mock Mode` Tue 8 Dec) |
| `BUG-008` | **High** | `frontend/` | Unable to upload photos on the Scan screen from a real phone browser. | Dilsha | **Closed** (`f28614a` — photo upload verified on phone Tue 8 Dec) |

---

## Tue 8 Dec 2026 — Final Verification & Phone Re-Test (Commit `f28614a`)
- **All 5 Top Bugs (`BUG-004` to `BUG-008`) verified CLOSED.**
- **Final Scan Eval (`gemini-3.5-flash-lite`):** `8/10` (`80.0%`) status accuracy, `9/11` (`81.8%`) planted defects caught, `1/1` clean baseline, `0` false positives.
- **Final Gazette Eval (`gemini-3.5-flash-lite`):** `5/5` (`100.0%`) hit rate across `en`, `si`, `ta`.
- **Native-Speaker Review (9 scripts, 2 native speakers):** `4.56/5` Naturalness, `5.00/5` Accuracy/Grounding, `5.00/5` Helpfulness.
- **Real Phone & Airplane Mode Test:** **5/5 PASS** (`Live API`, trilingual toggle, Scan photo upload, Counter Pass offline in Airplane Mode, privacy masking).
