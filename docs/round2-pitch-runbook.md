# Counter Buddy — Round 2 Pitch, Live Demo Runbook & Judge Q&A (`docs/round2-pitch-runbook.md`)

- **Event:** AI Kasthiram / GDG DevFest Sri Lanka 2026 — **Round 2 (Top 24)**
- **Date & Time:** **Sat 19 Dec 2026, 9:00 AM** (arrive & set up by **8:30 AM**)
- **Presenters (2-Person Split):**
  - **Ashendra (Lead / Architect):** Pitch, problem framing, live demo narration, architecture, Responsible AI, roadmap, and technical Q&A.
  - **Kaveen (QA / Demo Operator):** Operates the phone live on screen, triggers each demo flow, presents real evaluation & native-speaker numbers, and answers QA/testing questions.

---

## 1. 10-Minute Presentation Timeline

| Time | Segment | Lead | Key Message / Visual |
| --- | --- | --- | --- |
| **0:00 – 1:15** | **1. Hook & Problem** | Ashendra | Paint the real Sri Lankan DMT trip: taking a day off work, travelling to Werahera, queuing for hours, and getting rejected for a missing GN/JP seal or *Perera vs. Parera* typo. |
| **1:15 – 2:00** | **2. Why Not a Chatbot?** | Ashendra | Counter Buddy is **not** another FAQ chatbot. Three differentiators: (1) rehearses the human clerk, (2) cross-checks 2–4 real papers against each other, (3) 100% grounded in verified Service Pack JSONs (zero invented fees). |
| **2:00 – 6:15** | **3. Live Demo (5 Beats)** | Kaveen (phone) + Ashendra (narrate) | Walk through **Rehearse → Scan → Decode → Gazette → Counter Pass (Airplane Mode)** live on phone. |
| **6:15 – 7:45** | **4. Architecture & Google AI** | Ashendra | Show `docs/architecture.png`: Next.js trilingual PWA → Privacy Layer (memory-only, NIC/address masking) → FastAPI 4 agents (`google-genai`, 503/429 retry) → Service Pack JSON store + dotted arrow for future services. |
| **7:45 – 9:00** | **5. Real Evaluation & Responsible AI** | Kaveen | Share real numbers: **9/10 (90%)** Scan accuracy, **9/11 (81.8%)** defects caught, **0** FPs, **5/5 (100%)** Gazette, **4.56/5** Sinhala/Tamil naturalness, **5.0/5** grounding, **19/19** pytest, **5/5** phone/airplane-mode PASS. |
| **9:00 – 10:00** | **6. What's Next & Close** | Ashendra | New services = 1 new JSON file (Passport, NIC, Land), weekly Gazette pipeline, Cloud Run HTTPS PWA, Divisional Secretariat QR Counter Passes. *"Counter Buddy — ready before you queue."* |

---

## 2. Live Demo Choreography (2:00 – 6:15)

> **Stage Rule:** Kaveen never rushes taps; Ashendra narrates *what judges should watch for* while each Gemini call runs (~2–3 seconds). Turn phone volume up and place the phone mic/speaker near the presentation mic during Sinhala voice playback!

### Beat 1 — Rehearse the Counter (`2:00 – 3:15`)
- **Kaveen:** Switch language toggle to **සිංහල**. Open **Rehearse** (`dmt-vehicle-transfer`). In **Strict Clerk** mode, tap a Singlish/Sinhala prompt (e.g., *"Ayubowan, mama wahane transfer karanna awe, mage laga MTA 6 form eka thiyenawa"*). Let **Sinhala neural voice** (`si-LK-SameeraNeural`) play aloud. Then switch to **Coach** mode and ask about the missing GN seal or exact fee.
- **Ashendra:** *"Notice two things: first, it understands code-mixed Singlish and replies in natural spoken Sinhala—not stiff textbook prose. Second, when asked about fees not in our verified pack, it refuses to hallucinate and tells the citizen to confirm at the information counter."*

### Beat 2 — Scan Before You Go (`3:15 – 4:15`)
- **Kaveen:** Open **Scan**, upload `samples/eval-sets/set_04` (or `set_02`) marked **`SAMPLE`**. Tap **Scan Documents**. Show the structured issues list (`Perera` vs. `Parera` / missing signatures) and tap **Read Aloud**.
- **Ashendra:** *"Instead of reading one document in isolation, Gemini Vision cross-checks all uploaded papers against each other—catching subtle Sri Lankan transliteration mismatches and blank attestation boxes before you leave home. Notice our NIC is masked in logs and previews."*

### Beat 3 — Decode Official Letters (`4:15 – 4:50`)
- **Kaveen:** Open **Decode**, upload `samples/05_sample_dmt_official_letter_decode.jpg`. Show the 3-point action card (*what it is*, *what to do*, deadline `2026-12-18`) + mandatory verification note.
- **Ashendra:** *"Dense government letters become a 3-point spoken action card—and we always remind citizens to verify dates and amounts against the original physical letter."*

### Beat 4 — Gazette Radar → 1-Tap Rehearse (`4:50 – 5:35`)
- **Kaveen:** Open **Gazette Radar**, tap the Colombo ICT/A/L sample profile → show ranked match `GAZ-003` (*ICTA — DMT*, closing `2026-12-22`, `Part I: Sec (IIA), Page 23`) → tap **Rehearse Application** to jump straight into Rehearse with `gazette-job-application`.
- **Ashendra:** *"Every closing date and page reference is hydrated directly from our pre-processed Gazette JSON—Gemini ranks relevance, but Python guarantees zero hallucinated dates or page numbers."*

### Beat 5 — Counter Pass in Airplane Mode (`5:35 – 6:15`)
- **Kaveen:** Pull down phone Quick Settings, turn ON **Airplane Mode**, then open **Counter Pass** (`/pass`). Scroll through the cached document checklist, counter steps, and trilingual key phrases.
- **Ashendra:** *"Signal inside government buildings is often terrible. Our PWA Service Worker caches Counter Pass so citizens keep their verified checklist and key phrases even in Airplane Mode."*

---

## 3. 8:30 AM Venue Setup & Emergency Fallback Checklist

### Start Both Servers (Laptop on Personal Mobile Hotspot — Avoid Unreliable Venue Wi-Fi!)
1. Connect **both laptop and Kaveen's phone** to **Ashendra's phone hotspot** (clean private LAN, zero venue firewall/AP isolation).
2. **Terminal 1 (Backend):**
   ```bash
   cd backend
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
3. **Terminal 2 (Frontend — Production Build):**
   ```bash
   cd frontend
   npm run build
   npm run start -- -H 0.0.0.0 -p 3000
   ```
4. **Pre-Warm (8:45 AM):**
   - Run `curl http://localhost:8000/api/health` → confirm `{"status":"ok"}`.
   - Open `http://<LAPTOP_IP>:3000` on Kaveen's phone → confirm top-right badge shows **`Live API`**.
   - Open `/pass` once online so the Service Worker caches **Counter Pass** before the demo.
   - Put phone on **Do Not Disturb** (no incoming calls/notifications on screen!), brightness 100%, volume 100%.
   - Stage `samples/eval-sets/set_04` and `samples/05_sample_dmt_official_letter_decode.jpg` in a dedicated `Demo` album on Kaveen's phone.

### Emergency Fallbacks (Zero Panic on Stage)
- **If Gemini API spikes or hotspot drops:** Every screen has a one-tap **Mock Mode** fallback so Kaveen can keep demonstrating the full flow seamlessly while Ashendra explains the live architecture.
- **If phone screen-mirroring fails:** Keep `http://localhost:3000` open in Chrome DevTools mobile viewport (`390×844`) on the laptop as instant backup.

---

## 4. Top 10 Tough Judge Q&A Cheat Sheet

1. **Q: Why didn't you use Gemini Live API for real-time voice?**
   - **A:** We built `WS /ws/rehearse` and ran a dedicated verification spike (`backend/verify_live_api.py`). All 5 Live WebSocket candidates returned `HTTP 403` on our hackathon key, so at Gate 1 we honestly locked **Push-to-Talk (`POST /api/rehearse/turn`)** + Sri Lankan neural TTS (`si-LK` / `ta-LK`) as primary. The WebSocket route is ready to flip on as soon as a Live-enabled production key is attached.
2. **Q: How do you stop the AI from hallucinating Sri Lankan government fees or rules?**
   - **A:** Strict Service Pack grounding. Every prompt is grounded in a verified JSON file (`packs/dmt-vehicle-transfer.json`) with `source_url` and `last_verified`. Any unverified fee or counter number is explicitly `null`, which `format_pack_grounding()` maps to *"please confirm at the information counter"*. In native-speaker reviews across 9 scripts, grounding scored **5.00 / 5** with zero invented fees.
3. **Q: What about privacy? Citizens are uploading NICs and vehicle documents.**
   - **A:** Zero database, zero disk writes—every image and audio clip is processed strictly in memory (`test_uploads_stay_in_memory_without_writing_to_disk`). Our privacy layer (`privacy.py`) redacts both old (9-digit+V/X) and new (12-digit) NICs and street addresses across all logs and UI previews (`1995****5678`, `[REDACTED_ADDRESS]`). We state transparently that media is sent to the Gemini API, and our repo uses 100% synthetic `SAMPLE` data.
4. **Q: Your Scan evaluation was 9/10 (90%) — what did it miss and how do you fix it?**
   - **A:** On Tue 8 Dec we got `8/10`, missing `set_02` (blank signature boxes) and `set_09` (mildly blurred NIC). We added stricter signature-box auditing and an in-memory Pillow sharpness pre-check (`a7797f0`), which immediately lifted accuracy to **9/10 (`90.0%`)** with **0 false positives** and **`3.6s`** average latency. Next step is stronger glare/handwriting handling.
5. **Q: How does this scale from 1 service (DMT) to a national super-app?**
   - **A:** Every service is a standalone JSON file in `packs/`—we proved this by adding `packs/gazette-job-application.json` with **zero changes** to `packs.py`, `rehearse.py`, or `main.py`. Adding Passport Renewal, NIC Replacement, or Land Registry extracts is a content-verification step, not a software rewrite.
6. **Q: How did you prevent Gazette Radar from inventing fake jobs or wrong closing dates?**
   - **A:** We never parse raw 50-page Gazette PDFs live on request. We pre-process the Gazette into `packs/gazette-notices.json`. Gemini only selects and ranks `notice_id`s with plain-language reasons; Python hydrates the `title`, `department`, `closing_date`, and `page_reference` directly from JSON—giving **5/5 (100%)** accuracy across English, Sinhala, and Tamil.
7. **Q: Why did you add `edge-tts` instead of relying on browser `speechSynthesis`?**
   - **A:** During real-phone testing, we discovered iOS and macOS don't ship local `si-LK` (Sinhala) OS voices—browser TTS skipped Sinhala script and read punctuation aloud. Adding memory-only `edge-tts` (`si-LK-SameeraNeural`/`ThiliniNeural`, `ta-LK-KumarNeural`/`SaranyaNeural`) via `POST /api/tts` gave us crisp Sri Lankan voices on every device.
8. **Q: Does Counter Pass really work offline without internet?**
   - **A:** Yes—our Next.js PWA Service Worker (`public/sw.js`) precaches the app shell and stores the Service Pack checklist in local storage. We verified it in Airplane Mode on a real phone (`BUG-007` closed), and we'll show it live in Beat 5.
9. **Q: Who would adopt or fund this in Sri Lanka?**
   - **A:** Two natural paths: (1) Public-sector partnership with ICTA / Department of Motor Traffic / Divisional Secretariats—placing QR-code Counter Passes at office entrances and websites to cut counter rework; (2) Civic/NGO or telco-sponsored zero-rated PWA for rural citizens.
10. **Q: Why are only two of you here today, and how did the team split the work?**
    - **A:** All four teammates built Counter Buddy in 7 days with strict lane ownership tracked in `AGENTS.md` and `docs/Team Execution Plan.md`: Sonal built the FastAPI core, Scan, Rehearse, privacy layer, and eval runner; Dilsha built the trilingual Next.js PWA and architecture diagram; Kaveen built the DMT Service Pack, synthetic `SAMPLE` eval sets, native-speaker QA, and demo video; and Ashendra led coordination, API contract, Decode, Gazette Matcher, and integration.
