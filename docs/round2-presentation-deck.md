# Counter Buddy — Round 2 Presentation Deck (`docs/round2-presentation-deck.md`)

- **Format:** 10 slides (designed for a **10-minute** pitch + live demo + Q&A on **Sat 19 Dec, 9:00 AM**)
- **Team:** **Unknown Code** — Ashendra de Silva, Sonal Hansaka, Dilsha Ilangakoon, Kaveen Perera *(Presented in Round 2 by Ashendra & Kaveen)*
- **Track:** Track 1 — **Government Digitalisation** (AI Kasthiram / GDG DevFest Sri Lanka 2026)

---

## Slide 1 — Title Slide (`0:00 – 0:20` · Ashendra)
- **Title:** **Counter Buddy**
- **Subtitle:** *Your voice-first pocket Aiya/Akka for Sri Lankan government counters*
- **Languages:** සිංහල · தமிழ் · English
- **Footer:** Team Unknown Code · AI Kasthiram / GDG DevFest Sri Lanka 2026 · Track 1: Government Digitalisation
- **Visual:** Clean emerald/amber hero mockup of the Counter Buddy mobile home screen.

---

## Slide 2 — The Real Problem (`0:20 – 1:15` · Ashendra)
- **Headline:** One Missing Seal Costs a Full Day's Wages
- **On-Slide Bullets:**
  - Citizens travel hours to DMT (Werahera / District Offices) and queue for hours—only to be turned away over preventable paperwork errors.
  - **Common rejections:** Missing GN/JP attestation seal on Form MTA 6, blank signatures, subtle name mismatches (*Perera vs. Parera*), expired Revenue Licence.
  - **Who hurts most:** Sinhala- & Tamil-speaking citizens, first-time visitors, and overloaded counter clerks rejecting incomplete files.
  - **Beyond the counter:** Dense official letters with strict deadlines & 50+ page Government Gazettes nobody has time to dig through.
- **Speaker Note:** Keep it relatable—every Sri Lankan judge has experienced or seen a rejected DMT/government counter trip.

---

## Slide 3 — Why Counter Buddy Is NOT Another FAQ Chatbot (`1:15 – 2:00` · Ashendra)
- **Headline:** Task-First Readiness Coach, Not a Blank Chat Box
- **3-Column Visual Comparison:**
  1. **Rehearses the Human Counter** — Strict Clerk ↔ Friendly Coach roleplay in everyday spoken Sinhala, Tamil, Singlish & Tanglish.
  2. **Cross-Checks Real Papers** — Compares 2–4 uploaded photos *against each other* (names, NICs, signatures, blur, expiry).
  3. **Zero-Hallucination Service Packs** — Every rule comes from a verified JSON file (`source_url`, `last_verified`); unknown fees stay `null` → *"please confirm at the information counter"*.

---

## Slide 4 — Live Demo Transition (`2:00 – 6:15` · Kaveen on Phone + Ashendra Narrating)
- **Headline:** Live Prototype Walkthrough (5 Flows on Real Phone)
- **On-Slide Checklist (so judges can follow along):**
  1. **Rehearse the Counter** — Strict Clerk → Coach in Sinhala/Singlish with Sri Lankan neural voice
  2. **Scan Before You Go** — Cross-document audit (`Perera` vs. `Parera` / unsigned MTA 6)
  3. **Decode Official Letters** — Photo → 3-point spoken action card (`deadline: 2026-12-18`)
  4. **Gazette Radar** — Skills profile → `GAZ-003` with page ref → 1-tap **Rehearse Application**
  5. **Counter Pass (Airplane Mode)** — Offline PWA checklist & trilingual key phrases
- **Visual:** Mirror Kaveen's phone screen live (see `docs/round2-pitch-runbook.md` for exact choreography).

---

## Slide 5 — System Architecture (`6:15 – 7:00` · Ashendra)
- **Headline:** One Engine, Zero Database — New Service = New JSON File
- **Visual:** Embed **`docs/architecture.png`** full-bleed on the slide.
- **3 Key Callouts:**
  - **Mobile PWA (`frontend/`):** Offline Service Worker + LAN `/api/*` proxy + self-hosted Sinhala/Tamil fonts.
  - **Privacy Layer (`privacy.py`):** In-memory media only (zero disk writes) + automatic NIC & address redaction.
  - **4 Modular Agents + Service Pack Store (`packs/`):** Adding Passport, NIC, or Land Registry requires **1 new JSON file, zero code changes** (proven with `gazette-job-application.json`).

---

## Slide 6 — Tech Stack & Google AI (`7:00 – 7:45` · Ashendra)
- **Headline:** Built With Google AI & Modern Web/Python Stack

| Layer | Technology | Role in Counter Buddy |
| --- | --- | --- |
| **Google AI** | **Google GenAI SDK (`google-genai`)** — **Gemini API**, **Google AI Studio** (`gemini-3.5-flash-lite` / `gemini-3.1-flash-lite`), **Vertex AI** (`gemini-3-flash-preview`, `global`) | Multimodal Vision (Scan & Decode), structured Pydantic JSON outputs, Clerk/Coach reasoning, Gazette ranking, 4-attempt 503/429 retry backoff |
| **Voice / TTS** | **Push-to-Talk (`POST /api/rehearse/turn`)** + **`edge-tts`** (`si-LK-SameeraNeural`/`ThiliniNeural`, `ta-LK-KumarNeural`/`SaranyaNeural`) via `POST /api/tts` | Natural Sri Lankan Sinhala & Tamil neural voice on every device (Gate 1 fallback after Live WS HTTP 403; `WS /ws/rehearse` kept ready) |
| **Backend** | **Python 3.11+**, **FastAPI**, **Uvicorn**, **Pydantic v2**, **Pillow** (`uv`) | 7 contract endpoints, in-memory image sharpness pre-check, NIC/address redaction, `19/19` automated `pytest` tests |
| **Frontend** | **TypeScript**, **Next.js 16 (React)**, **Tailwind CSS**, **PWA Service Worker (`sw.js`)** | Trilingual (`si`/`ta`/`en`) mobile-first UI, self-hosted `Noto Sans Sinhala` & `Tamil`, client image normaliser, offline Counter Pass |
| **Data** | **Verified JSON Service Packs (`packs/*.json`)** | Zero database overhead; deterministic Gazette closing-date & page-reference hydration |
| **Dev Tooling** | **Google Antigravity**, **Git/GitHub**, **pytest**, **`eval/run_eval.py`** | Agent-first development with strict teammate lane rules (`AGENTS.md`) and automated evaluation |

---

## Slide 7 — Real Evaluation Results (`7:45 – 8:35` · Kaveen)
- **Headline:** Tested Honestly — Real Numbers, Not Estimates
- **4 Big Metric Cards:**
  - **9 / 10 (`90.0%`)** Document Scan status accuracy · **9 / 11 (`81.8%`)** planted defects caught · **`0` false positives** · **`3.6s`** avg latency *(improved from 80% → 90% after our blur & signature hardening)*
  - **5 / 5 (`100%`)** Gazette Radar accuracy across `en`, `si`, `ta` with exact closing dates & page references
  - **4.56 / 5** Naturalness · **5.00 / 5** Grounding · **5.00 / 5** Helpfulness *(2 native Sinhala & Tamil reviewers, 9 scripts, zero invented fees)*
  - **5 / 5 PASS** Real Phone & Airplane Mode test + **19 / 19** backend `pytest` unit tests passing

---

## Slide 8 — Responsible AI & Privacy (`8:35 – 9:10` · Ashendra)
- **Headline:** Honest Safeguards Built In From Day 1
- **On-Slide Bullets:**
  - **Memory-Only Processing:** Uploaded photos & audio are never written to disk (unit-tested).
  - **Automatic PII Masking:** Old (9-digit+V/X) & new (12-digit) Sri Lankan NICs and street addresses are redacted in logs and UI previews (`1995****5678`, `[REDACTED_ADDRESS]`).
  - **Full Transparency:** Plainly discloses that media is sent to the Gemini API; 100% synthetic `SAMPLE`-marked data in the public repo.
  - **Readiness Coach, Not Official Decision:** Unknown rules map to *"please confirm at the information counter"*; Decode always reminds users to check the original physical letter.

---

## Slide 9 — Roadmap & Scale (`9:10 – 9:45` · Ashendra)
- **Headline:** From One Deep Service to a National Citizen Companion
- **4 Phases:**
  1. **Service Pack Expansion:** Passport Renewal (Immigration), NIC Replacement (DRP), Land Registry extracts, GN certificates — zero code changes.
  2. **Weekly Gazette Pipeline:** Automated ingestion of newly published Government Gazettes with human spot-checks & district alerts.
  3. **Production Deployment:** Cloud Run + HTTPS for full mobile PWA installability & low-latency Gemini Live voice once regional audio is enabled.
  4. **Public-Sector Rollout:** QR-code Counter Passes at DMT & Divisional Secretariat entrances to cut counter rework islandwide.

---

## Slide 10 — Closing & Q&A (`9:45 – 10:00` · Ashendra & Kaveen)
- **Headline:** **Counter Buddy — Ready Before You Queue**
- **On-Slide Links:**
  - **GitHub:** `github.com/Unknown-Code-Technologies/gov-buddy`
  - **Team Unknown Code:** Ashendra · Sonal · Dilsha · Kaveen
- **Closing Line:** *"Thank you—we're happy to take your questions!"*
