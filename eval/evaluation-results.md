# Counter Buddy — Evaluation Results (`eval/evaluation-results.md`)

- **Owner:** Kaveen (Content & Quality)
- **Rule:** Record **real, honest numbers** observed from running `eval/run_eval.py`, native-speaker reviews, and phone/airplane-mode tests. Never invent statistics.

---

## 1. Document Scan Defect Catch Rate (10 Sets — `eval/cases.csv`)
- **First Run (Mon 7 Dec):** _Pending `eval/run_eval.py` (Sonal, Mon 3:00 PM)_
- **Final Run (Tue 8 Dec):** _Pending_

| Metric | First Run (Mon 7 Dec) | Final Run (Tue 8 Dec) | Notes |
| --- | --- | --- | --- |
| Sets tested | 10 | 10 | `samples/eval-sets/set_01` – `set_10` |
| Exact `overall_status` match | _TBD / 10_ | _TBD / 10_ | |
| Planted defects caught | _TBD / 11_ | _TBD / 11_ | Across `name_match`, `nic_match`, `signature_present`, `image_clarity`, `expired_or_missing` |
| False positives on clean baseline (`set_01`) | _TBD_ | _TBD_ | |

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
- **Queries tested:** 5 (`GQ-01` – `GQ-05`)
- **Top match & closing date verified against `packs/gazette-notices.json`:** _TBD / 5_

---

## 4. Real Phone & Airplane Mode Test (Tue 8 Dec, 8:00 PM)
- [ ] Mobile browser UI loads cleanly with Sinhala/Tamil fonts
- [ ] Camera upload works for Scan & Decode
- [ ] Counter Pass loads offline in **Airplane Mode**
- [ ] NIC numbers masked in logs and on-screen previews
