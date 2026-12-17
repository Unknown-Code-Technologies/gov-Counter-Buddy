/**
 * Shared client-side speech playback helper for Counter Buddy.
 *
 * Uses backend neural TTS (`POST /api/tts`, `si-LK` / `ta-LK` voices) when online
 * for Sinhala and Tamil so pronunciation is natural even on devices without native
 * browser voices, with safe browser `speechSynthesis` fallback (never letting a
 * mismatched English system voice mangle Sinhala or Tamil).
 */

import { fetchTtsAudio } from "./api";
import { LANGUAGE_OPTIONS } from "./i18n";
import type { Language, RehearseMode } from "./types";

let sharedAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let playbackToken = 0;
const ttsCache = new Map<string, { base64: string; mime: string }>();

// Minimal 1-sample silent WAV used to unlock HTMLAudioElement synchronously inside a user tap on iOS Safari.
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

export type SpeechUnavailableReason = "autoplay_blocked" | "no_native_voice";

export function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
  }
  return sharedAudio;
}

export function unlockSharedAudio(): HTMLAudioElement | null {
  const audio = getSharedAudio();
  if (!audio) return null;
  try {
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.src = SILENT_WAV_DATA_URI;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      void playPromise.catch(() => {
        // Ignore if called outside a user gesture
      });
    }
  } catch {
    // Ignore unlock errors
  }
  return audio;
}

export function stopGlobalSpeech(): void {
  playbackToken += 1;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.pause();
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export function prepareBrowserSpeechText(text: string, language: Language): string {
  let cleaned = text.replace(/[*_`~#]+/g, "").trim();
  if (language === "si") {
    cleaned = cleaned
      .replace(/\s*\([A-Za-z0-9\s/,'\-]{2,50}\)/g, "")
      .replace(/\[REDACTED_ADDRESS\]/gi, "ලිපිනය")
      .replace(/\bForm\s+MTA[\s\-]?6\b/gi, "එම් ටී ඒ හය ෆෝම් එක")
      .replace(/\bForm\s+MTA[\s\-]?8\b/gi, "එම් ටී ඒ අට ෆෝම් එක")
      .replace(/\bMTA[\s\-]?6\b/gi, "එම් ටී ඒ හය")
      .replace(/\bMTA[\s\-]?8\b/gi, "එම් ටී ඒ අට")
      .replace(/\bGN\s*\/\s*JP\b/gi, "ග්‍රාම නිලධාරී හෝ සාම විනිසුරු")
      .replace(/\bNIC\b/gi, "ජාතික හැඳුනුම්පත")
      .replace(/\bCR\b/g, "සී ආර්")
      .replace(/\bDMT\b/gi, "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව")
      .replace(/\s*\/\s*/g, " හෝ ");
  } else if (language === "ta") {
    cleaned = cleaned
      .replace(/\s*\([A-Za-z0-9\s/,'\-]{2,50}\)/g, "")
      .replace(/\[REDACTED_ADDRESS\]/gi, "முகவரி")
      .replace(/\bGN\s*\/\s*JP\b/gi, "கிராம சேவகர் அல்லது சமாதான நீதவான்")
      .replace(/\bMTA[\s\-]?6\b/gi, "எம் டி ஏ ஆறு")
      .replace(/\bMTA[\s\-]?8\b/gi, "எம் டி ஏ எட்டு")
      .replace(/\bNIC\b/gi, "தேசிய அடையாள அட்டை")
      .replace(/\bCR\b/g, "சி ஆர்")
      .replace(/\s*\/\s*/g, " அல்லது ");
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

function pickBrowserVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: string,
  languageCode: Language,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const exact = voices.find(
    (v) => v.lang.toLowerCase() === targetLang.toLowerCase(),
  );
  if (exact) return exact;
  const prefix = voices.find((v) =>
    v.lang.toLowerCase().startsWith(`${languageCode.toLowerCase()}-`),
  );
  if (prefix) return prefix;
  return (
    voices.find((v) => v.lang.toLowerCase() === languageCode.toLowerCase()) ||
    null
  );
}

function speakWithBrowserTts(
  text: string,
  language: Language,
  requireNativeVoice: boolean,
  onEnd: () => void,
  onUnavailable?: (reason: SpeechUnavailableReason) => void,
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onUnavailable?.("no_native_voice");
    onEnd();
    return;
  }
  const spokenText = prepareBrowserSpeechText(text, language);
  if (!spokenText) {
    onEnd();
    return;
  }
  const langOpt = LANGUAGE_OPTIONS.find((opt) => opt.code === language);
  const targetLang = langOpt?.speechLang || "en-US";
  const matchedVoice = pickBrowserVoice(
    window.speechSynthesis.getVoices(),
    targetLang,
    language,
  );
  if (requireNativeVoice && (language === "si" || language === "ta") && !matchedVoice) {
    onUnavailable?.("no_native_voice");
    onEnd();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(spokenText);
  utterance.lang = targetLang;
  utterance.rate = language === "si" ? 0.9 : language === "ta" ? 0.94 : 1.0;
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.speak(utterance);
}

function playNeuralBlob(
  b64: string,
  mime: string,
  text: string,
  language: Language,
  onEnd: () => void,
  onUnavailable?: (reason: SpeechUnavailableReason) => void,
): void {
  try {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    const objectUrl = URL.createObjectURL(blob);
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
    }
    activeObjectUrl = objectUrl;

    const audio = getSharedAudio();
    if (!audio) {
      speakWithBrowserTts(text, language, true, onEnd, onUnavailable);
      return;
    }
    audio.onended = () => {
      stopGlobalSpeech();
      onEnd();
    };
    audio.onerror = () => {
      stopGlobalSpeech();
      speakWithBrowserTts(text, language, true, onEnd, onUnavailable);
    };
    audio.src = objectUrl;
    void audio.play().catch((err: unknown) => {
      const isAutoplayBlocked =
        err instanceof DOMException && err.name === "NotAllowedError";
      stopGlobalSpeech();
      if (isAutoplayBlocked) {
        onUnavailable?.("autoplay_blocked");
        onEnd();
      } else {
        speakWithBrowserTts(text, language, true, onEnd, onUnavailable);
      }
    });
  } catch {
    speakWithBrowserTts(text, language, true, onEnd, onUnavailable);
  }
}

export function playSpeech(options: {
  text: string;
  language: Language;
  mode?: RehearseMode;
  useNeural: boolean;
  onStart: () => void;
  onEnd: () => void;
  onUnavailable?: (reason: SpeechUnavailableReason) => void;
}): void {
  const { text, language, mode = "coach", useNeural, onStart, onEnd, onUnavailable } = options;
  stopGlobalSpeech();
  const currentToken = playbackToken;
  if (!text.trim()) {
    onEnd();
    return;
  }

  if (useNeural && (language === "si" || language === "ta")) {
    const cacheKey = `${language}:${mode}:${text}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      onStart();
      playNeuralBlob(cached.base64, cached.mime, text, language, onEnd, onUnavailable);
      return;
    }

    onStart();
    unlockSharedAudio();
    void fetchTtsAudio({ text, language, mode })
      .then((tts) => {
        if (currentToken !== playbackToken) return;
        if (tts.audio_base64 && tts.audio_mime_type) {
          if (ttsCache.size > 40) {
            ttsCache.clear();
          }
          ttsCache.set(cacheKey, {
            base64: tts.audio_base64,
            mime: tts.audio_mime_type,
          });
          playNeuralBlob(
            tts.audio_base64,
            tts.audio_mime_type,
            text,
            language,
            onEnd,
            onUnavailable,
          );
        } else {
          speakWithBrowserTts(text, language, true, onEnd, onUnavailable);
        }
      })
      .catch(() => {
        if (currentToken !== playbackToken) return;
        speakWithBrowserTts(text, language, true, onEnd, onUnavailable);
      });
    return;
  }

  onStart();
  speakWithBrowserTts(
    text,
    language,
    language === "si" || language === "ta",
    onEnd,
    onUnavailable,
  );
}
