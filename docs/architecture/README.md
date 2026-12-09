# Counter Buddy — System Architecture (`docs/architecture/`)

- **Owner:** Dilsha (Interface & Supporting Features)
- **Diagram Asset:** [architecture.png](architecture.png)

![Counter Buddy System Architecture](architecture.png)

## Architecture Overview

Counter Buddy uses a stateless, zero-database architecture pairing a mobile-first **Next.js 16 (TypeScript + Tailwind) PWA** with a **Python FastAPI** backend and verified **JSON Service Packs**. On the client, self-hosted Noto Sans Sinhala and Tamil fonts, browser `speechSynthesis` / `MediaRecorder` push-to-talk audio, and an offline Service Worker (`sw.js` + `localStorage`) ensure citizens can rehearse counter visits in everyday Sinhala, Tamil, or Singlish/Tanglish and still open their **Counter Pass** checklist in Airplane Mode inside government offices. All online requests flow through a same-origin `/api/*` proxy into FastAPI's **Privacy Layer** (`privacy.py`), which processes document photos and voice clips strictly in RAM—never writing user uploads to disk—and masks Sri Lankan NIC numbers and street addresses across logs and previews. Four specialized agents (**Scan**, **Rehearse**, **Decode**, and **Gazette Radar**) call the **Google GenAI SDK** (with exponential backoff retry and Pydantic v2 structured JSON schemas) while grounding every check, question, closing date, and page reference strictly in verified JSON files under `packs/`—mapping any unverified detail to *"please confirm at the information counter"* rather than guessing.
