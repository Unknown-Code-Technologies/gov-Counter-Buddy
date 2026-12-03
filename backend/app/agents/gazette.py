"""Gazette Radar matcher agent module (`POST /api/gazette/match`).

Owner: Ashendra.
Status: Starter stub — implementation starts after the Fri 4 Dec, 10:00 AM API contract lock.

Contract & Rules (Section 5.3 / 5.4):
- Input: user profile text (spoken/typed skills, qualifications, district) and language (`en` | `si` | `ta`).
- Grounding: matches strictly against pre-processed notices in `packs/gazette-notices.json`.
- Model: standard Gemini API (structured JSON output; do not use Live API).
- Output: ranked matches with match reason, `closing_date`, and Gazette `page_reference` so users can verify.
"""
