# Frontend (`frontend/`)

- **Owner:** Dilsha (Interface & supporting features), with Ashendra on Gazette → Rehearse UI integration.
- **Stack:** Next.js `16.5` (TypeScript, App Router), Tailwind CSS, mobile-first PWA (`sw.js` + `manifest.webmanifest` + `localStorage`).
- **Fonts & Audio:** Self-hosted `Noto Sans`, `Noto Sans Sinhala`, and `Noto Sans Tamil` via `next/font/google`; push-to-talk `MediaRecorder` + browser `speechSynthesis` (`si-LK`, `ta-LK`, `en-US`).
- **Security Rule:** NEVER place `GEMINI_API_KEY` or secrets in `NEXT_PUBLIC_*` environment variables or client-side code. Next.js `rewrites()` proxies `/api/:path*` to `BACKEND_INTERNAL_URL` (default `http://127.0.0.1:8000`), so phones over LAN talk to port `3000` directly without cross-origin or port-8000 issues.

## Local Development (Laptop + Real Phone over LAN)

1. **Start the FastAPI backend** (from repo root):
   ```bash
   cd backend
   .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
2. **Start the Next.js frontend** (in a second terminal):
   ```bash
   cd frontend
   npm install
   npm run dev:lan
   ```
3. Open `http://localhost:3000` on your laptop, or `http://<YOUR-LAN-IP>:3000` on a phone on the same Wi-Fi (`next.config.ts` automatically allowlists active LAN IPv4 addresses in `allowedDevOrigins` and proxies `/api/*` to the FastAPI backend).

## Testing Counter Pass in Airplane Mode on a Real Phone

Mobile browsers (`iOS Safari` and `Android Chrome`) only allow offline **Service Workers** on `localhost` or `https://` origins (not plain `http://192.168.x.x`). To test full Airplane Mode reload on a physical phone:

1. Build and start the production PWA server:
   ```bash
   cd frontend
   npm run build
   npm run start:lan
   ```
2. Expose port `3000` over an HTTPS tunnel (e.g. Cloudflare Quick Tunnel or ngrok):
   ```bash
   npx cloudflared tunnel --url http://localhost:3000
   ```
3. Open the `https://...` URL on your phone, visit `/pass` once until the **"Saved Offline • Airplane Mode Ready"** badge appears, enable **Airplane Mode**, and refresh `/pass`.
