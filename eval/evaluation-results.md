# Counter Buddy — Evaluation Results (`eval/evaluation-results.md`)

- **Owner:** Kaveen (Content & Quality)
- **Rule:** Record **real, honest numbers** observed from running `eval/run_eval.py`, native-speaker reviews, and phone/airplane-mode tests. Never invent statistics.

---

## 1. Document Scan Defect Catch Rate (10 Sets — `eval/cases.csv`)
- **First Run (Mon 7 Dec, 5:15 PM):** `ai_studio` | `gemini-3.1-flash-lite` via `eval/run_eval.py`
  - **Raw First Run:** `5/10` overall status accuracy (`50.0%`), `5/11` planted defect instances caught (`45.5%`), `0` false positives.
  - **Completed-Call Accuracy (excluding transient HTTP 503):** **`5/5` (100.0%)** on all calls that reached the model (`set_02`, `set_03`, `set_06`, `set_07`, `set_08`); `set_01`, `set_04`, `set_05`, `set_09`, `set_10` returned transient Gemini `503 UNAVAILABLE` (logged as `BUG-004` to add retry-with-backoff).
  - **Privacy Masking Verified Live:** Logs showed `{'detected_nic': '1995****5678', 'detected_address': '[REDACTED_ADDRESS]'}`.
- **Final Run (Wed 9 Dec, 11:39 AM — Post-Fix `a7797f0`):** `ai_studio` | `gemini-3.5-flash-lite` (10/10 HTTP `200 OK`, zero 503 errors)
  - **Overall Status Accuracy:** **`9/10` (`90.0%`)** — up from `8/10` (`80.0%`) after `a7797f0` fixed `set_02` (missing seller/buyer signatures)!
  - **Planted Defect Catch Rate:** **`9/11` defect instances (`81.8%`)** — `set_01` through `set_08` all **100% PASS**; `set_10` flagged `fix_before_you_go` catching 2/3 multi-defects.
  - **Clean Baseline (`set_01`):** **`1/1` PASS (`0` false positives)**.
  - **Average Latency:** **`3,630 ms` (`3.6s`)** per 4-image scan (down from `8.0s`).

| Metric | First Run (Mon 7 Dec) | Final Run (Wed 9 Dec — `gemini-3.5-flash-lite`) | Notes |
| --- | --- | --- | --- |
| Sets tested | 10 (5 succeeded, 5 HTTP 503) | **10 / 10 (`200 OK`)** | `samples/eval-sets/set_01` – `set_10` |
| Exact `overall_status` match | 5 / 10 (5 / 5 non-503) | **9 / 10 (`90.0%`)** | Clean baseline `set_01` + 8/9 defect sets (`set_02` fixed in `a7797f0`) |
| Planted defects caught | 5 / 11 (5 / 5 non-503) | **9 / 11 (`81.8%`)** | Avg latency improved to `3.6s` |
| False positives on clean baseline (`set_01`) | 0 (HTTP 503 on `set_01`) | **0 (`1/1` PASS)** | Zero false positives across all 10 sets |

---

## 2. Voice & Text Native-Speaker Review (10 Scripts — `eval/voice-text-scripts.md` & `eval/native-speaker-review-sheet.md`)
- **Reviewers:** 2 native speakers (1 Sinhala native speaker for `VS-01`–`VS-05`, 1 Tamil native speaker for `VS-06`–`VS-09`) + English grounding check (`VS-10`)
- **Session Date:** Tue 8 Dec 2026 (`gemini-3.5-flash-lite`)
- **Overall Native-Speaker Average (`VS-01`–`VS-09`):** Naturalness **`4.56 / 5`** | Accuracy / Grounding **`5.00 / 5`** | Helpfulness **`5.00 / 5`**

| Script ID | Language | Naturalness (1–5) | Grounding / Accuracy (1–5) | Helpfulness (1–5) | Reviewer Notes |
| --- | --- | --- | --- | --- | --- |
| `VS-01` – `VS-05` | Sinhala / Singlish (5 scripts) | **4.6 / 5** | **5.0 / 5** | **5.0 / 5** | Natural spoken tone overall (`VS-02`, `VS-04`, `VS-05` rated 5/5/5); minor stiffness on `"පෝරම"` and `"ඒක පස්සෙ දාමු"` in clerk mode. Zero invented fees. |
| `VS-06` – `VS-09` | Tamil / Tanglish (4 scripts) | **4.5 / 5** | **5.0 / 5** | **5.0 / 5** | Strong Tanglish comprehension (`VS-09` 5/5/5) & zero invented fees; minor phrasing polish needed (`"தலைநகர எழுத்துக்களில்"` → `"பெரிய எழுத்துக்களில்"`, `"தகவற்"` → `"தகவல்"`). |
| `VS-10` | English (1 script) | 5.0 / 5 (QA) | 5.0 / 5 (QA) | 5.0 / 5 (QA) | Correctly caught missing leasing `'No Objection'` release letter. |

---

## 3. Gazette Radar Match Accuracy (5 Queries — `eval/gazette-queries.csv`)
- **First Run (Mon 7 Dec, 5:15 PM):** `gemini-3.1-flash-lite` — **5 / 5 (`100.0%` Hit Rate)** | Avg Latency: `1,805 ms`
- **Final Run (Tue 8 Dec, 7:40 PM):** `gemini-3.5-flash-lite` — **5 / 5 (`100.0%` Hit Rate)** across `en`, `si`, `ta` | Avg Latency: `3,596 ms` (`3.6s`)

---

## 4. Real Phone & Airplane Mode Test (Re-Test: Tue 8 Dec, 8:00 PM — Commit `f28614a`)
- [x] **PASS (`BUG-005` fixed):** Home screen loads on real phone over LAN (`http://192.168.1.77:3000`) and top-right status shows **`Live API`**
- [x] **PASS (`BUG-006` fixed):** Sinhala (`සිංහල`) and Tamil (`தமிழ்`) language toggle switches UI labels and fonts cleanly on phone
- [x] **PASS (`BUG-008` fixed):** Camera / photo upload works on Scan screen from real phone browser
- [x] **PASS (`BUG-007` fixed):** Counter Pass stays usable offline in **Airplane Mode** on real phone (status badge gracefully switches from `Live API` to `Mock Mode`)
- [x] **PASS:** NIC numbers and addresses masked in backend logs (`1995****5678`, `[REDACTED_ADDRESS]`)
