# Evaluation (`eval/`)

## Ownership

- **Kaveen:** Creates `cases.csv` and test sets (10 fake document sets with planted defects, 10 voice/text scripts across Sinhala/Tamil/Singlish, 5 Gazette profile queries), runs native-speaker review sessions, and records evaluation results.
- **Sonal:** Builds `run_eval.py` to run cases and report catch rates.

## Evaluation Rules

- Report real, honest numbers observed on our test sets (never invent statistics).
- All test documents and transcripts must use synthetic `SAMPLE` data only.
