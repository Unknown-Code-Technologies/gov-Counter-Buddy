# Counter Buddy — Evaluation Results (`eval/evaluation-results.md`)

- **Owner:** Kaveen (Content & Quality)
- **Rule:** Record **real, honest numbers** observed from running `eval/run_eval.py`, native-speaker reviews, and phone/airplane-mode tests. Never invent statistics.

---

## 1. Document Scan Defect Catch Rate (10 Sets — `eval/cases.csv`)
- **First Run (Mon 7 Dec, 5:15 PM):** `ai_studio` | `gemini-3.1-flash-lite` via `eval/run_eval.py`
  - **Raw First Run:** `5/10` overall status accuracy (`50.0%`), `5/11` planted defect instances caught (`45.5%`), `0` false positives.
  - **Completed-Call Accuracy (excluding transient HTTP 503):** **`5/5` (100.0%)** on all calls that reached the model (`set_02`, `set_03`, `set_06`, `set_07`, `set_08`); `set_01`, `set_04`, `set_05`, `set_09`, `set_10` returned transient Gemini `503 UNAVAILABLE` (logged as `BUG-004` to add retry-with-backoff).
  - **Privacy Masking Verified Live:** Logs showed `{'detected_nic': '1995****5678', 'detected_address': '[REDACTED_ADDRESS]'}`.
- **Final Run (Tue 8 Dec, 7:40 PM):** `ai_studio` | `gemini-3.5-flash-lite` (10/10 HTTP `200 OK`, zero 503 errors)
  - **Overall Status Accuracy:** **`8/10` (`80.0%`)**
  - **Planted Defect Catch Rate:** **`9/11` defect instances (`81.8%`)** — including `set_03` (missing GN/JP attestation), `set_04` (`Perera`/`Parera`), `set_05` (`Perera`/`Bandara`), `set_06` (NIC digit mismatch), `set_07` & `set_08` (expired documents), and `set_10` (all 3 multi-defects caught!).
  - **Clean Baseline (`set_01`):** **`1/1` PASS (`0` false positives)**.
  - **Honest Misses (2 FN — Next-Step Improvement):** Missed `set_02` (empty signature boxes on printed mock) and `set_09` (mild Gaussian-blur NIC) — next step is adding a lightweight OpenCV/Laplacian blur pre-check before Gemini Vision.
  - **Average Latency:** `7,969 ms` (`~8.0s` per 4-image scan).

| Metric | First Run (Mon 7 Dec) | Final Run (Tue 8 Dec — `gemini-3.5-flash-lite`) | Notes |
| --- | --- | --- | --- |
| Sets tested | 10 (5 succeeded, 5 HTTP 503) | **10 / 10 (`200 OK`)** | `samples/eval-sets/set_01` – `set_10` |
| Exact `overall_status` match | 5 / 10 (5 / 5 non-503) | **8 / 10 (`80.0%`)** | Clean baseline `set_01` + 7/9 defect sets |
| Planted defects caught | 5 / 11 (5 / 5 non-503) | **9 / 11 (`81.8%`)** | All 3 multi-defects caught in `set_10` |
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
