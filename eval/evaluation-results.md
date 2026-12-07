# Counter Buddy — Evaluation Results (`eval/evaluation-results.md`)

- **Owner:** Kaveen (Content & Quality)
- **Rule:** Record **real, honest numbers** observed from running `eval/run_eval.py`, native-speaker reviews, and phone/airplane-mode tests. Never invent statistics.

---

## 1. Document Scan Defect Catch Rate (10 Sets — `eval/cases.csv`)
- **First Run (Mon 7 Dec, 5:15 PM):** `ai_studio` | `gemini-3.1-flash-lite` via `eval/run_eval.py`
  - **Raw First Run:** `5/10` overall status accuracy (`50.0%`), `5/11` planted defect instances caught (`45.5%`), `0` false positives.
  - **Completed-Call Accuracy (excluding transient HTTP 503):** **`5/5` (100.0%)** on all calls that reached the model (`set_02`, `set_03`, `set_06`, `set_07`, `set_08`); `set_01`, `set_04`, `set_05`, `set_09`, `set_10` returned transient Gemini `503 UNAVAILABLE` (logged as `BUG-004` to add retry-with-backoff).
  - **Privacy Masking Verified Live:** Logs showed `{'detected_nic': '1995****5678', 'detected_address': '[REDACTED_ADDRESS]'}`.
- **Final Run (Tue 8 Dec):** _Pending (after retry-on-503 fix)_

| Metric | First Run (Mon 7 Dec) | Final Run (Tue 8 Dec) | Notes |
| --- | --- | --- | --- |
| Sets tested | 10 (5 succeeded, 5 HTTP 503) | 10 | `samples/eval-sets/set_01` – `set_10` |
| Exact `overall_status` match | 5 / 10 (5 / 5 non-503) | _TBD / 10_ | 100% accuracy on all non-503 calls |
| Planted defects caught | 5 / 11 (5 / 5 non-503) | _TBD / 11_ | Caught `signature_present` (2), `nic_match` (1), `expired_or_missing` (2) |
| False positives on clean baseline (`set_01`) | 0 (HTTP 503 on `set_01`) | _TBD_ | Re-run `set_01` after retry fix |

---

## 2. Voice & Text Native-Speaker Review (10 Scripts — `eval/voice-text-scripts.md`)
- **Reviewers (2–3 native Sinhala/Tamil speakers):** _TBD_
- **Session Date:** Tue 8 Dec, 3:00 PM

| Script ID | Language | Naturalness (1–5) | Grounding / Accuracy (1–5) | Helpfulness (1–5) | Reviewer Notes |
| --- | --- | --- | --- | --- | --- |
| `VS-01` – `VS-05` | Sinhala / Singlish | _TBD_ | _TBD_ | _TBD_ | |
| `VS-06` – `VS-09` | Tamil / Tanglish | _TBD_ | _TBD_ | _TBD_ | |
| `VS-10` | English | _TBD_ | _TBD_ | _TBD_ | |

---

## 3. Gazette Radar Match Accuracy (5 Queries — `eval/gazette-queries.csv`)
- **First Run (Mon 7 Dec, 5:15 PM):** `ai_studio` | `gemini-3.1-flash-lite`
- **Queries tested:** 5 (`GQ-01` – `GQ-05` across `en`, `si`, `ta`)
- **Top match & closing date verified against `packs/gazette-notices.json`:** **5 / 5 (100.0% Hit Rate)** | **Avg Latency:** `1,805 ms` (`1.8s`)

---

## 4. Real Phone & Airplane Mode Test (Pre-Fix Run: Mon 7 Dec, 6:40 PM | Re-Test: Tue 8 Dec, 8:00 PM)
- [x] Home screen renders cleanly on phone & PC browser (`http://192.168.1.77:3000`)
- [ ] **FAIL (`BUG-005`):** Backend status stuck on `Checking...` over phone LAN IP (`localhost:8000` default)
- [ ] **FAIL (`BUG-006`):** Sinhala / Tamil language toggle did not switch UI on phone browser
- [ ] **FAIL (`BUG-008`):** Camera / photo upload did not work on Scan screen from phone browser
- [ ] **FAIL (`BUG-007`):** Counter Pass did not load offline in **Airplane Mode** on phone (`http://` LAN + `next dev`)
- [x] NIC numbers masked in backend logs (`1995****5678`, `[REDACTED_ADDRESS]`) — UI preview masking pending Scan upload fix
