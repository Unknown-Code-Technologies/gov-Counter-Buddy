# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "google-genai>=1.10.0",
#   "python-dotenv>=1.0.0",
# ]
# ///
"""Counter Buddy — Gemini Standard & Live API Verification Spike (Sonal).

Verifies:
1. Credentials loaded from `.env` (Vertex AI or Gemini Developer API / AI Studio).
2. Accessible standard and Live models, explicitly checking:
   - `gemini-3.1-flash-live-preview`
   - `gemini-live-2.5-flash-native-audio`
   - Plus `GEMINI_LIVE_MODEL` from `.env` and any discovered Live/native-audio models.
3. Short Live API voice/audio test across Sinhala, Tamil, and Singlish, reporting:
   - Confirmed working model name
   - Per-language audio generation status & output transcript
   - Time-to-first-audio (TTFA) and total response latency

Usage (from `gov-buddy/`):
    uv run backend/verify_live_api.py
    uv run backend/verify_live_api.py --live-model gemini-live-2.5-flash-native-audio
    uv run backend/verify_live_api.py --save-wav   # Optional: save synthetic test audio to OS temp dir to listen
"""

from __future__ import annotations

import argparse
import asyncio
import os
import sys
import tempfile
import time
import wave
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

# Ensure UTF-8 console output on Windows for Sinhala/Tamil transcripts
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

PCM_OUT_SAMPLE_RATE = 24_000
PCM_OUT_SAMPLE_WIDTH = 2  # 16-bit
PCM_OUT_CHANNELS = 1
BYTES_PER_SECOND = PCM_OUT_SAMPLE_RATE * PCM_OUT_SAMPLE_WIDTH * PCM_OUT_CHANNELS

DEFAULT_STANDARD_MODELS = [
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3-flash-preview",
]

DEFAULT_LIVE_CANDIDATES = [
    "gemini-3.1-flash-live-preview",
    "gemini-live-2.5-flash-native-audio",
    "gemini-2.5-flash-native-audio-preview-12-2025",
    "gemini-2.5-flash-native-audio-preview-09-2025",
    "gemini-2.0-flash-live-001",
]

SYSTEM_INSTRUCTION = (
    "You are Counter Buddy, a friendly Sri Lankan government counter readiness coach. "
    "Respond concisely in 1-2 short sentences using natural, everyday spoken Sinhala, "
    "Tamil, or Singlish matching the user's language (never formal textbook language). "
    "This is a quick connectivity test; do not invent official government fees or rules."
)

LANGUAGE_PROBES: list[tuple[str, str, str]] = [
    (
        "si",
        "Sinhala",
        "ආයුබෝවන්, මගේ වාහනේ transfer කරන්න යනකොට මම ඉස්සෙල්ලාම මොකක්ද check කරන්න ඕනේ?",
    ),
    (
        "ta",
        "Tamil",
        "வணக்கம், என் வாகனத்தை மாற்றப் போகும்போது நான் முதலில் எதை சரிபார்க்க வேண்டும்?",
    ),
    (
        "singlish",
        "Singlish",
        "Aiya, mage vehicle transfer ekata counter ekata yanna kalin monawada check karanna one?",
    ),
]


@dataclass
class ProbeResult:
    code: str
    label: str
    ok: bool
    ttfa_ms: float | None = None
    total_ms: float | None = None
    audio_bytes: int = 0
    transcript: str = ""
    error: str = ""
    wav_path: str | None = None

    @property
    def audio_seconds(self) -> float:
        return self.audio_bytes / BYTES_PER_SECOND


def load_environment() -> Path | None:
    repo_root = Path(__file__).resolve().parent.parent
    candidates = [repo_root / ".env", Path.cwd() / ".env"]
    for env_path in candidates:
        if env_path.is_file():
            load_dotenv(env_path, override=False)
            return env_path
    return None


def build_client(location_override: str | None = None) -> tuple[genai.Client, str]:
    use_vertex = os.getenv("GOOGLE_GENAI_USE_VERTEXAI", "false").strip().lower() in {
        "1",
        "true",
        "yes",
    }

    if use_vertex:
        project = os.getenv("GOOGLE_CLOUD_PROJECT", "").strip()
        location = (location_override or os.getenv("GOOGLE_CLOUD_LOCATION", "global")).strip()
        if not project:
            raise RuntimeError(
                "GOOGLE_GENAI_USE_VERTEXAI=true, but GOOGLE_CLOUD_PROJECT is empty in .env. "
                "Set GOOGLE_CLOUD_PROJECT or switch to GOOGLE_GENAI_USE_VERTEXAI=false with GEMINI_API_KEY."
            )
        client = genai.Client(vertexai=True, project=project, location=location)
        return client, f"Vertex AI (project={project}, location={location})"

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is empty in .env and GOOGLE_GENAI_USE_VERTEXAI is not true. "
            "Copy .env.example to .env and configure either Vertex AI or GEMINI_API_KEY."
        )
    client = genai.Client(api_key=api_key)
    return client, "Gemini Developer API (AI Studio)"


def discover_models(client: genai.Client) -> tuple[list[str], list[str]]:
    """Return (standard_models, live_models) visible to the current credentials."""
    standard: list[str] = []
    live: list[str] = []
    try:
        for model in client.models.list():
            name = (getattr(model, "name", "") or "").replace("models/", "")
            if not name or "gemini" not in name.lower():
                continue
            actions = getattr(model, "supported_actions", None) or []
            lower = name.lower()
            is_live = (
                "live" in lower
                or "native-audio" in lower
                or any("bidi" in str(a).lower() for a in actions)
            )
            if is_live:
                live.append(name)
            elif "flash" in lower or "pro" in lower:
                standard.append(name)
    except Exception as exc:
        print(f"[WARN] Could not list models dynamically ({exc}). Falling back to direct probes.")
    return sorted(set(standard)), sorted(set(live))


def verify_standard_model(client: genai.Client, candidates: list[str]) -> tuple[str | None, float | None]:
    for model_name in candidates:
        t0 = time.perf_counter()
        try:
            resp = client.models.generate_content(
                model=model_name,
                contents="Reply with exactly: OK",
            )
            elapsed_ms = (time.perf_counter() - t0) * 1000
            text = (resp.text or "").strip().replace("\n", " ")
            print(f"  [OK]   {model_name} ({elapsed_ms:.0f} ms) -> {text[:40]}")
            return model_name, elapsed_ms
        except Exception as exc:
            print(f"  [FAIL] {model_name} -> {exc}")
    return None, None


async def run_live_probe(
    client: genai.Client,
    model_name: str,
    code: str,
    label: str,
    prompt: str,
    timeout_s: float,
    save_wav: bool,
) -> ProbeResult:
    config = types.LiveConnectConfig(
        response_modalities=["AUDIO"],
        system_instruction=SYSTEM_INSTRUCTION,
        output_audio_transcription={},
    )
    audio_buffer = bytearray()
    transcript_parts: list[str] = []
    text_parts: list[str] = []
    ttfa_ms: float | None = None
    t0 = time.perf_counter()

    try:
        async with asyncio.timeout(timeout_s):
            async with client.aio.live.connect(model=model_name, config=config) as session:
                await session.send_client_content(
                    turns=types.Content(
                        role="user",
                        parts=[types.Part(text=prompt)],
                    ),
                    turn_complete=True,
                )
                async for response in session.receive():
                    server_content = getattr(response, "server_content", None)
                    if not server_content:
                        continue

                    model_turn = getattr(server_content, "model_turn", None)
                    if model_turn and getattr(model_turn, "parts", None):
                        for part in model_turn.parts:
                            inline = getattr(part, "inline_data", None)
                            if inline and getattr(inline, "data", None):
                                if ttfa_ms is None:
                                    ttfa_ms = (time.perf_counter() - t0) * 1000
                                audio_buffer.extend(inline.data)
                            if getattr(part, "text", None):
                                text_parts.append(part.text)

                    out_tx = getattr(server_content, "output_transcription", None)
                    if out_tx and getattr(out_tx, "text", None):
                        transcript_parts.append(out_tx.text)

                    if getattr(server_content, "turn_complete", False):
                        break

        total_ms = (time.perf_counter() - t0) * 1000
        transcript = "".join(transcript_parts).strip() or "".join(text_parts).strip()
        wav_path: str | None = None

        if save_wav and audio_buffer:
            out_dir = Path(tempfile.gettempdir()) / "counter_buddy_live_spike"
            out_dir.mkdir(parents=True, exist_ok=True)
            out_file = out_dir / f"sample_{code}.wav"
            with wave.open(str(out_file), "wb") as wf:
                wf.setnchannels(PCM_OUT_CHANNELS)
                wf.setsampwidth(PCM_OUT_SAMPLE_WIDTH)
                wf.setframerate(PCM_OUT_SAMPLE_RATE)
                wf.writeframes(bytes(audio_buffer))
            wav_path = str(out_file)

        ok = len(audio_buffer) > 0
        return ProbeResult(
            code=code,
            label=label,
            ok=ok,
            ttfa_ms=ttfa_ms,
            total_ms=total_ms,
            audio_bytes=len(audio_buffer),
            transcript=transcript,
            error="" if ok else "Session completed but returned 0 audio bytes.",
            wav_path=wav_path,
        )
    except Exception as exc:
        return ProbeResult(
            code=code,
            label=label,
            ok=False,
            total_ms=(time.perf_counter() - t0) * 1000,
            error=str(exc),
        )


async def test_live_candidates(
    client: genai.Client,
    candidates: list[str],
    timeout_s: float,
    save_wav: bool,
) -> tuple[str | None, list[ProbeResult]]:
    print("\n3. Testing Live API candidates (connect + Sinhala probe)...")
    working_model: str | None = None
    first_probe_result: ProbeResult | None = None

    si_code, si_label, si_prompt = LANGUAGE_PROBES[0]
    for model_name in candidates:
        res = await run_live_probe(
            client, model_name, si_code, si_label, si_prompt, timeout_s, save_wav
        )
        if res.ok:
            print(
                f"  [OK]   {model_name} -> TTFA {res.ttfa_ms:.0f} ms, "
                f"audio {res.audio_seconds:.2f}s"
            )
            working_model = model_name
            first_probe_result = res
            break
        print(f"  [FAIL] {model_name} -> {res.error}")

    if not working_model or not first_probe_result:
        return None, []

    results = [first_probe_result]
    print(f"\n4. Running remaining language probes on {working_model}...")
    for code, label, prompt in LANGUAGE_PROBES[1:]:
        res = await run_live_probe(
            client, working_model, code, label, prompt, timeout_s, save_wav
        )
        results.append(res)
        if res.ok:
            print(
                f"  [OK]   {label:<8} -> TTFA {res.ttfa_ms:.0f} ms, "
                f"total {res.total_ms:.0f} ms, audio {res.audio_seconds:.2f}s"
            )
        else:
            print(f"  [FAIL] {label:<8} -> {res.error}")

    return working_model, results


def unique_ordered(items: list[str]) -> list[str]:
    seen: set[str] = set()
    out: list[str] = []
    for item in items:
        clean = item.strip()
        if clean and clean not in seen:
            seen.add(clean)
            out.append(clean)
    return out


async def main() -> int:
    parser = argparse.ArgumentParser(description="Counter Buddy Gemini Standard & Live API Spike")
    parser.add_argument("--live-model", help="Test a specific Live model name first")
    parser.add_argument("--location", help="Override GOOGLE_CLOUD_LOCATION (Vertex AI mode only)")
    parser.add_argument("--timeout", type=float, default=25.0, help="Per-probe timeout in seconds")
    parser.add_argument(
        "--save-wav",
        action="store_true",
        help="Save synthetic audio responses to OS temp dir for manual listening (outside git)",
    )
    args = parser.parse_args()

    env_path = load_environment()
    print("=== Counter Buddy: Gemini & Live API Verification Spike ===")
    print(f"Env file: {env_path if env_path else 'NOT FOUND (using process environment)'}")

    try:
        client, auth_desc = build_client(location_override=args.location)
    except RuntimeError as exc:
        print(f"\n[ERROR] {exc}")
        return 1

    print(f"Auth mode: {auth_desc}")

    print("\n1. Discovering accessible models...")
    discovered_std, discovered_live = discover_models(client)
    print(f"  Discovered standard Gemini models ({len(discovered_std)}): {', '.join(discovered_std[:8]) or 'none listed'}")
    print(f"  Discovered Live / audio models   ({len(discovered_live)}): {', '.join(discovered_live[:8]) or 'none listed'}")

    env_std = os.getenv("GEMINI_MODEL", "")
    std_candidates = unique_ordered([env_std, *DEFAULT_STANDARD_MODELS, *discovered_std[:3]])
    print("\n2. Verifying standard Gemini model (for Scan, Report, Decode, Gazette)...")
    confirmed_std, std_ms = verify_standard_model(client, std_candidates)

    env_live = os.getenv("GEMINI_LIVE_MODEL", "")
    live_candidates = unique_ordered(
        [args.live_model or "", env_live, *DEFAULT_LIVE_CANDIDATES, *discovered_live]
    )
    confirmed_live, probe_results = await test_live_candidates(
        client, live_candidates, timeout_s=args.timeout, save_wav=args.save_wav
    )

    print("\n=== Gate 1 Summary (Copy into Team Execution Plan / .env) ===")
    print(f"Auth Mode:      {auth_desc}")
    print(
        f"GEMINI_MODEL:   {confirmed_std or 'NONE WORKED'}"
        + (f" ({std_ms:.0f} ms)" if std_ms is not None else "")
    )
    print(f"GEMINI_LIVE_MODEL: {confirmed_live or 'NONE WORKED (use Push-to-Talk fallback)'}")

    if probe_results:
        print("\nPer-language Live API results:")
        for r in probe_results:
            if r.ok:
                snippet = (r.transcript[:90] + "...") if len(r.transcript) > 90 else r.transcript
                print(
                    f"  - {r.label:<8}: PASS | TTFA={r.ttfa_ms:.0f}ms | Total={r.total_ms:.0f}ms | "
                    f"Audio={r.audio_seconds:.2f}s | Transcript: {snippet or '(no transcription returned)'}"
                )
                if r.wav_path:
                    print(f"              Saved WAV: {r.wav_path}")
            else:
                print(f"  - {r.label:<8}: FAIL | Error: {r.error}")
    else:
        print("\nNo Live API model succeeded. Recommendation for Gate 1: lock Push-to-Talk fallback.")
        if "Vertex AI" in auth_desc and "global" in auth_desc:
            print("Tip: Some Vertex AI Live models require a regional endpoint (try `--location us-central1`).")

    return 0 if confirmed_std else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
