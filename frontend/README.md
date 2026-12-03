# Frontend (`frontend/`)

- **Owner:** Dilsha (Interface & supporting features), with Ashendra on Gazette → Rehearse UI integration.
- **Target Stack:** Next.js (TypeScript), Tailwind CSS, mobile-first PWA (service worker + local storage for the offline Counter Pass).
- **Fonts & Audio:** Self-hosted `Noto Sans Sinhala` and `Noto Sans Tamil`; Web Audio API with `AudioWorklet` (16 kHz 16-bit PCM capture, 24 kHz PCM playback).
- **Security Rule:** NEVER place `GEMINI_API_KEY` or secrets in `NEXT_PUBLIC_*` environment variables or client-side code.
- **Setup Note:** Remove or temporarily move this `README.md` if `create-next-app` requires an empty target directory.
