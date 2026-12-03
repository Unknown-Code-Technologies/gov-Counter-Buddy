# Backend (`backend/`)

- **Stack:** Python 3.11+, FastAPI, Uvicorn, Pydantic, Google GenAI SDK (`google-genai`).
- **Ownership:**
  - **Sonal:** `app/main.py`, `app/schemas.py`, `app/privacy.py`, Service Pack loader (`GET /api/packs/{id}`), `app/agents/scan.py`, `app/agents/rehearse.py` (`WS /ws/rehearse`, `POST /api/rehearse/turn`, `POST /api/rehearse/report`), and backend merge reviews.
  - **Ashendra:** `app/agents/decode.py` (`POST /api/decode`) and `app/agents/gazette.py` (`POST /api/gazette/match`).
- **AI Auth (`google-genai`):**
  - Supports **Google Cloud / Vertex AI** (`GOOGLE_GENAI_USE_VERTEXAI=true`, `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION`, and `gcloud auth application-default login` or `GOOGLE_APPLICATION_CREDENTIALS`) as well as **Gemini Developer API (AI Studio)** (`GEMINI_API_KEY` with `GOOGLE_GENAI_USE_VERTEXAI=false`).
- **AI & Privacy Rules:**
  - Use the Gemini Live API only for voice conversation (`WS /ws/rehearse`); use the standard Gemini API for structured JSON outputs.
  - Process uploaded images and audio in memory only (never write uploads to disk).
  - Mask NIC numbers (old: 9 digits + letter; new: 12 digits) and addresses in all logs and previews.
