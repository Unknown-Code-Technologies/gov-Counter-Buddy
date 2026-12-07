# Frontend (`frontend/`)

- **Owner:** Dilsha (Interface & supporting features), with Ashendra on Gazette → Rehearse UI integration.
- **Stack:** Next.js (TypeScript, App Router), Tailwind CSS, mobile-first PWA.
- **Fonts & Audio:** Self-hosted `Noto Sans`, `Noto Sans Sinhala`, and `Noto Sans Tamil` via `next/font/google`; Web Audio API (`AudioWorklet`) / push-to-talk for voice rehearsal.
- **Security Rule:** NEVER place `GEMINI_API_KEY` or secrets in `NEXT_PUBLIC_*` environment variables or client-side code. Only `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:8000`) is exposed to the browser.

## Local Development (Frontend + Backend)

1. **Start the FastAPI backend** (from repo root):
   ```bash
   cd backend
   .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
2. **Start the Next.js frontend** (in a second terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser. The starter screen verifies live connectivity to `http://localhost:8000/api/health` and loads verified Service Packs from `http://localhost:8000/api/packs`.
