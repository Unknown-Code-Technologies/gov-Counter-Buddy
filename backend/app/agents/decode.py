"""Decode Official Letters agent module (`POST /api/decode`).

Owner: Ashendra.
Status: Starter stub — implementation starts after the Fri 4 Dec, 10:00 AM API contract lock.

Contract & Rules (Section 5.3 / 5.4):
- Input: official letter image (processed in memory only; never written to disk) and language (`en` | `si` | `ta`).
- Model: standard Gemini API (structured JSON output; do not use Live API).
- Output: three-point action card (`what_it_is`, `what_to_do`, `deadline`), spoken text in everyday
  spoken Sinhala/Tamil/English, and an explicit note reminding the user to verify dates and
  amounts against the original letter.
"""
