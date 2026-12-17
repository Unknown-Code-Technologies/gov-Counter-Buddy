"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useApp } from "@/context/AppContext";
import {
  ApiError,
  fetchRehearseReport,
  fetchTtsAudio,
  sendRehearseTurn,
} from "@/lib/api";
import { LANGUAGE_OPTIONS, UI_COPY } from "@/lib/i18n";
import {
  getMockRehearseReport,
  getMockRehearseTurn,
} from "@/lib/mocks";
import { maskSensitiveText } from "@/lib/privacy";
import { getSharedAudio, unlockSharedAudio } from "@/lib/tts";
import type {
  RehearseMode,
  RehearseReportResponse,
  SuggestedAction,
  TranscriptTurn,
} from "@/lib/types";

function prepareBrowserSpeechText(text: string, language: string): string {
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
  languageCode: string,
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

export default function RehearseScreen() {
  const searchParams = useSearchParams();
  const {
    language,
    packs,
    selectedPackId,
    setSelectedPackId,
    activePack,
    isUsingMock,
  } = useApp();

  const t = UI_COPY[language];

  // Gazette -> Rehearse handoff query params
  const queryPackId = searchParams.get("pack_id");
  const gazetteNoticeId = searchParams.get("notice_id");
  const gazetteTitle = searchParams.get("title");
  const gazetteDepartment = searchParams.get("department");
  const gazetteClosingDate = searchParams.get("closing_date");
  const gazettePageRef = searchParams.get("page_ref");
  const hasGazetteContext = Boolean(gazetteNoticeId || gazetteTitle);

  const [mode, setMode] = useState<RehearseMode>("clerk");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [inputText, setInputText] = useState("");
  const [suggestedAction, setSuggestedAction] =
    useState<SuggestedAction>("continue");
  const [autoSpeak, setAutoSpeak] = useState(true);

  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastPendingText, setLastPendingText] = useState<string | null>(null);

  const [report, setReport] = useState<RehearseReportResponse | null>(null);
  const [reportSource, setReportSource] = useState<"live" | "mock" | null>(
    null,
  );
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const htmlAudioUrlRef = useRef<string | null>(null);
  const turnAudioRef = useRef<Record<string, { base64: string; mime: string }>>({});
  const transcriptCountRef = useRef(0);
  const playbackTokenRef = useRef(0);
  const syncedQueryPackRef = useRef<string | null>(null);

  // Sync pack_id once when arriving from Gazette Radar without locking the dropdown
  useEffect(() => {
    if (queryPackId && syncedQueryPackRef.current !== queryPackId) {
      syncedQueryPackRef.current = queryPackId;
      if (queryPackId !== selectedPackId) {
        queueMicrotask(() => {
          setSelectedPackId(queryPackId);
        });
      }
    }
  }, [queryPackId, selectedPackId, setSelectedPackId]);

  const stopAllAudio = useCallback(() => {
    playbackTokenRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (htmlAudioRef.current) {
      htmlAudioRef.current.onended = null;
      htmlAudioRef.current.onerror = null;
      htmlAudioRef.current.pause();
    }
    if (htmlAudioUrlRef.current) {
      URL.revokeObjectURL(htmlAudioUrlRef.current);
      htmlAudioUrlRef.current = null;
    }
    setSpeakingId(null);
  }, []);

  const releaseMicStream = useCallback(() => {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  // Cleanup mic tracks and speech playback on unmount
  useEffect(() => {
    return () => {
      releaseMicStream();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
      }
    };
  }, [releaseMicStream]);

  const speakText = useCallback(
    (text: string, id: string, audioBase64?: string | null, mime?: string | null) => {
      if (speakingId === id) {
        stopAllAudio();
        return;
      }
      stopAllAudio();
      setAudioNotice(null);
      const currentToken = playbackTokenRef.current;

      const speakWithBrowserTts = (requireNativeVoice = false) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          setAudioNotice(t.rehearse.audioUnavailable);
          setSpeakingId(null);
          return;
        }
        const spokenText = prepareBrowserSpeechText(text, language);
        if (!spokenText) {
          setSpeakingId(null);
          return;
        }
        const langOpt = LANGUAGE_OPTIONS.find((opt) => opt.code === language);
        const targetLang = langOpt?.speechLang || "en-US";
        const matchedVoice = pickBrowserVoice(
          window.speechSynthesis.getVoices(),
          targetLang,
          language,
        );
        // Never let an English system voice mangle Sinhala/Tamil when no native voice exists
        if (requireNativeVoice && (language === "si" || language === "ta") && !matchedVoice) {
          setAudioNotice(t.rehearse.audioOfflineNoVoice);
          setSpeakingId(null);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(spokenText);
        utterance.lang = targetLang;
        utterance.rate = language === "si" ? 0.9 : language === "ta" ? 0.94 : 1.0;
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.onend = () => setSpeakingId(null);
        utterance.onerror = () => setSpeakingId(null);
        setSpeakingId(id);
        window.speechSynthesis.speak(utterance);
      };

      const playNeuralMp3 = (b64: string, audioMime: string) => {
        try {
          const binary = atob(b64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: audioMime });
          const objectUrl = URL.createObjectURL(blob);
          if (htmlAudioUrlRef.current) {
            URL.revokeObjectURL(htmlAudioUrlRef.current);
          }
          htmlAudioUrlRef.current = objectUrl;

          const audio = getSharedAudio() ?? new Audio();
          htmlAudioRef.current = audio;
          setSpeakingId(id);
          audio.onended = () => stopAllAudio();
          audio.onerror = () => {
            stopAllAudio();
            speakWithBrowserTts(true);
          };
          audio.src = objectUrl;
          void audio.play().catch((err: unknown) => {
            const isAutoplayBlocked =
              err instanceof DOMException && err.name === "NotAllowedError";
            stopAllAudio();
            // On autoplay block, keep neural MP3 cached for manual tap rather than
            // falling back to a mismatched browser voice.
            if (isAutoplayBlocked) {
              setAudioNotice(t.rehearse.audioAutoplayPaused);
            } else {
              speakWithBrowserTts(true);
            }
          });
        } catch {
          speakWithBrowserTts(true);
        }
      };

      const cached = turnAudioRef.current[id];
      const effectiveB64 = audioBase64 || cached?.base64;
      const effectiveMime = mime || cached?.mime;
      if (effectiveB64 && effectiveMime) {
        playNeuralMp3(effectiveB64, effectiveMime);
        return;
      }

      if (!isUsingMock && (language === "si" || language === "ta")) {
        setSpeakingId(id);
        unlockSharedAudio();
        void fetchTtsAudio({ text, language, mode })
          .then((tts) => {
            if (currentToken !== playbackTokenRef.current) return;
            if (tts.audio_base64 && tts.audio_mime_type) {
              turnAudioRef.current[id] = {
                base64: tts.audio_base64,
                mime: tts.audio_mime_type,
              };
              playNeuralMp3(tts.audio_base64, tts.audio_mime_type);
            } else {
              speakWithBrowserTts(true);
            }
          })
          .catch(() => {
            if (currentToken !== playbackTokenRef.current) return;
            speakWithBrowserTts(true);
          });
        return;
      }

      speakWithBrowserTts(language === "si" || language === "ta");
    },
    [
      isUsingMock,
      language,
      mode,
      speakingId,
      stopAllAudio,
      t.rehearse.audioAutoplayPaused,
      t.rehearse.audioOfflineNoVoice,
      t.rehearse.audioUnavailable,
    ],
  );

  const appendTurnResult = useCallback(
    (params: {
      newSessionId: string;
      turnMode: RehearseMode;
      userTranscript: string;
      replyText: string;
      nextAction: SuggestedAction;
      audioBase64?: string | null;
      audioMime?: string | null;
    }) => {
      const safeUser = maskSensitiveText(params.userTranscript);
      const safeReply = maskSensitiveText(params.replyText);

      const msgId = `turn-${transcriptCountRef.current + 1}`;
      transcriptCountRef.current += 2;
      if (params.audioBase64 && params.audioMime) {
        turnAudioRef.current[msgId] = {
          base64: params.audioBase64,
          mime: params.audioMime,
        };
      }

      setSessionId(params.newSessionId);
      setSuggestedAction(params.nextAction);
      setTranscript((prev) => [
        ...prev,
        { speaker: "user", text: safeUser },
        { speaker: params.turnMode, text: safeReply },
      ]);

      if (autoSpeak) {
        speakText(safeReply, msgId, params.audioBase64, params.audioMime);
      }
    },
    [autoSpeak, speakText],
  );

  const submitTurn = useCallback(
    async (options: {
      text?: string;
      audioFile?: File;
      overrideMode?: RehearseMode;
      forceMock?: boolean;
    }) => {
      const effectiveMode = options.overrideMode ?? mode;
      if (options.overrideMode && options.overrideMode !== mode) {
        setMode(options.overrideMode);
      }

      const rawText = (options.text || "").trim();
      if (!rawText && !options.audioFile) return;

      stopAllAudio();
      unlockSharedAudio();
      setApiError(null);
      setLastPendingText(rawText || "[Voice message]");

      const effectivePackId = selectedPackId;
      const shouldMock = options.forceMock || isUsingMock;

      if (shouldMock) {
        setIsSending(true);
        await new Promise((resolve) => setTimeout(resolve, 400));
        const mockTurn = getMockRehearseTurn({
          packId: effectivePackId,
          mode: effectiveMode,
          language,
          turnNumber: Math.floor(transcript.length / 2) + 1,
          userText: rawText || "[Voice message]",
          gazetteTitle,
        });
        appendTurnResult({
          newSessionId: mockTurn.session_id,
          turnMode: effectiveMode,
          userTranscript: mockTurn.user_transcript || rawText || "[Voice message]",
          replyText: mockTurn.reply_text,
          nextAction: mockTurn.suggested_action,
        });
        setInputText("");
        setIsSending(false);
        return;
      }

      setIsSending(true);
      try {
        const turnRes = await sendRehearseTurn({
          packId: effectivePackId,
          mode: effectiveMode,
          language,
          sessionId,
          userText: rawText ? maskSensitiveText(rawText) : undefined,
          audioFile: options.audioFile,
        });

        appendTurnResult({
          newSessionId: turnRes.session_id,
          turnMode: turnRes.mode,
          userTranscript:
            turnRes.user_transcript || rawText || "[Voice message]",
          replyText: turnRes.reply_text,
          nextAction: turnRes.suggested_action,
          audioBase64: turnRes.audio_base64,
          audioMime: turnRes.audio_mime_type,
        });
        setInputText("");
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `${err.code}: ${err.message}`
            : err instanceof Error
              ? err.message
              : "Could not reach /api/rehearse/turn.";
        setApiError(maskSensitiveText(message));
      } finally {
        setIsSending(false);
      }
    },
    [
      appendTurnResult,
      gazetteTitle,
      isUsingMock,
      language,
      mode,
      selectedPackId,
      sessionId,
      stopAllAudio,
      transcript.length,
    ],
  );

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!inputText.trim() || isSending) return;
    void submitTurn({ text: inputText });
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    stopAllAudio();
    setApiError(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setApiError(t.rehearse.micDeniedError);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ];
      const supportedMime =
        preferredTypes.find((candidate) =>
          MediaRecorder.isTypeSupported(candidate),
        ) || "";

      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const cleanMime =
          (recorder.mimeType || "audio/webm").split(";")[0].trim() ||
          "audio/webm";
        const ext = cleanMime.includes("mp4")
          ? "m4a"
          : cleanMime.includes("ogg")
            ? "ogg"
            : "webm";
        const blob = new Blob(audioChunksRef.current, { type: cleanMime });
        audioChunksRef.current = [];
        releaseMicStream();

        if (blob.size > 0) {
          const audioFile = new File([blob], `rehearse-turn.${ext}`, {
            type: cleanMime,
          });
          void submitTurn({ audioFile });
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      releaseMicStream();
      setIsRecording(false);
      setApiError(t.rehearse.micDeniedError);
    }
  };

  const handleStartGazetteRehearsal = () => {
    const details = [
      gazetteNoticeId ? `[${gazetteNoticeId}]` : null,
      gazetteTitle,
      gazetteDepartment ? `(${gazetteDepartment})` : null,
      gazetteClosingDate ? `Closing: ${gazetteClosingDate}` : null,
      gazettePageRef ? `Ref: ${gazettePageRef}` : null,
    ]
      .filter(Boolean)
      .join(" ");

    const introByLang: Record<typeof language, string> = {
      en: `I am preparing my application for ${details}. What will you check at the counter before accepting it?`,
      si: `මම ${details} ගැසට් දැන්වීමට අයදුම්පත සූදානම් කරගෙන ආවා. කවුන්ටරයේදී මොනවද පරීක්ෂා කරන්නේ?`,
      ta: `நான் ${details} வர்த்தமானி அறிவிப்பிற்கான விண்ணப்பத்தைத் தயார் செய்துள்ளேன். கவுண்டரில் எவற்றைச் சரிபார்ப்பீர்கள்?`,
    };

    void submitTurn({ text: introByLang[language] });
  };

  const handleSwitchToCoachSuggestion = () => {
    const promptByLang: Record<typeof language, string> = {
      en: "Can you explain how I should fix that issue and what I should say at the counter?",
      si: "ඒ අඩුපාඩුව හදාගන්නේ කොහොමද සහ කවුන්ටරයේදී කියන්න ඕන මොකක්ද කියලා පැහැදිලි කරන්න පුළුවන්ද?",
      ta: "அந்தக் குறையை எப்படிச் சரிசெய்வது, கவுண்டரில் என்ன சொல்ல வேண்டும் என்று விளக்க முடியுமா?",
    };
    void submitTurn({
      text: promptByLang[language],
      overrideMode: "coach",
    });
  };

  const handleGenerateReport = async (forceMock = false) => {
    stopAllAudio();
    setApiError(null);
    const effectivePackId = queryPackId || selectedPackId;

    if (forceMock || isUsingMock || transcript.length === 0) {
      setIsGeneratingReport(true);
      await new Promise((resolve) => setTimeout(resolve, 350));
      const mockReport = getMockRehearseReport({
        packId: effectivePackId,
        language,
      });
      setReport(mockReport);
      setReportSource("mock");
      setIsGeneratingReport(false);
      return;
    }

    setIsGeneratingReport(true);
    try {
      const data = await fetchRehearseReport({
        packId: effectivePackId,
        language,
        sessionId,
        transcript,
      });
      setReport(data);
      setReportSource("live");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${err.code}: ${err.message}`
          : err instanceof Error
            ? err.message
            : "Could not generate rehearsal report.";
      setApiError(maskSensitiveText(message));
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleResetSession = () => {
    stopAllAudio();
    transcriptCountRef.current = 0;
    turnAudioRef.current = {};
    setSessionId(null);
    setTranscript([]);
    setReport(null);
    setReportSource(null);
    setSuggestedAction("continue");
    setApiError(null);
    setMode("clerk");
  };

  const starterChips =
    selectedPackId === "gazette-job-application"
      ? t.rehearse.gazetteStarters
      : t.rehearse.dmtStarters;

  return (
    <div className="flex flex-col gap-4">
      {/* Page Intro + Service Pack Switcher */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          {hasGazetteContext ? (
            <Link
              href="/gazette"
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              ← {t.rehearse.backGazette}
            </Link>
          ) : (
            <Link
              href="/"
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              ← {t.rehearse.backHome}
            </Link>
          )}

          {transcript.length > 0 && (
            <button
              type="button"
              onClick={handleResetSession}
              className="text-xs font-bold text-rose-700 hover:underline"
            >
              {t.rehearse.resetSessionBtn}
            </button>
          )}
        </div>

        <h1 className="mt-2.5 text-xl font-bold text-slate-900">
          {t.rehearse.title}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          {t.rehearse.subtitle}
        </p>

        {/* Active Service Pack Selector */}
        <div className="mt-3">
          <label htmlFor="rehearse-pack-select" className="sr-only">
            {t.home.activeServiceLabel}
          </label>
          <select
            id="rehearse-pack-select"
            value={selectedPackId}
            onChange={(e) => {
              setSelectedPackId(e.target.value);
              handleResetSession();
            }}
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
          >
            {packs.map((pack) => (
              <option key={pack.id} value={pack.id}>
                {pack.titles[language] || pack.titles.en}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Gazette -> Rehearse Handoff Context Banner */}
      {hasGazetteContext && (
        <section className="rounded-2xl border-2 border-emerald-700/35 bg-emerald-50/75 p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-900">
              {t.rehearse.gazetteBannerTitle}
            </span>
            {gazetteNoticeId && (
              <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-950 ring-1 ring-emerald-700/20">
                {gazetteNoticeId}
              </span>
            )}
          </div>

          {gazetteTitle && (
            <p className="mt-1.5 text-sm font-bold text-slate-900">
              {gazetteTitle}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-700">
            {gazetteDepartment && <span>🏛️ {gazetteDepartment}</span>}
            {gazetteClosingDate && (
              <span className="font-semibold text-amber-950">
                📅 {gazetteClosingDate}
              </span>
            )}
            {gazettePageRef && (
              <span className="font-mono text-[11px]">📖 {gazettePageRef}</span>
            )}
          </div>

          {transcript.length === 0 && (
            <button
              type="button"
              disabled={isSending}
              onClick={handleStartGazetteRehearsal}
              className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-900 disabled:opacity-50"
            >
              {t.rehearse.startGazetteRehearsalBtn} →
            </button>
          )}
        </section>
      )}

      {/* Clerk vs. Pocket Coach Mode Toggle */}
      <section className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
        <div
          className="grid grid-cols-2 gap-2"
          role="group"
          aria-label="Rehearsal persona mode"
        >
          <button
            type="button"
            onClick={() => setMode("clerk")}
            aria-pressed={mode === "clerk"}
            className={`flex min-h-14 flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition ${
              mode === "clerk"
                ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                : "border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100"
            }`}
          >
            <span className="text-xs font-extrabold">
              🏛️ {t.rehearse.clerkModeLabel}
            </span>
            <span
              className={`text-[11px] ${
                mode === "clerk" ? "text-slate-300" : "text-slate-500"
              }`}
            >
              {t.rehearse.clerkModeSub}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMode("coach")}
            aria-pressed={mode === "coach"}
            className={`flex min-h-14 flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition ${
              mode === "coach"
                ? "border-emerald-800 bg-emerald-800 text-white shadow-xs"
                : "border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100"
            }`}
          >
            <span className="text-xs font-extrabold">
              🤝 {t.rehearse.coachModeLabel}
            </span>
            <span
              className={`text-[11px] ${
                mode === "coach" ? "text-emerald-100" : "text-slate-500"
              }`}
            >
              {t.rehearse.coachModeSub}
            </span>
          </button>
        </div>

        {/* Auto-Read Toggle */}
        <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-xs text-slate-700">
          <span className="font-medium">🔊 {t.rehearse.autoSpeakLabel}</span>
          <input
            type="checkbox"
            checked={autoSpeak}
            onChange={(e) => setAutoSpeak(e.target.checked)}
            className="h-4 w-4 accent-emerald-800"
          />
        </label>

        {audioNotice && (
          <p
            role="status"
            className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900"
          >
            ℹ️ {audioNotice}
          </p>
        )}
      </section>

      {/* Conversation Transcript & Starter Chips */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        {transcript.length === 0 ? (
          <div className="space-y-3">
            <p className="rounded-xl bg-stone-50 p-3 text-xs leading-relaxed text-slate-600">
              {t.rehearse.emptyChatHint}
            </p>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                {t.rehearse.quickRepliesLabel}
              </p>
              <div className="mt-2 flex flex-col gap-2">
                {starterChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isSending}
                    onClick={() => void submitTurn({ text: chip })}
                    className="rounded-xl border border-emerald-800/20 bg-emerald-50/60 p-3 text-left text-xs font-medium leading-relaxed text-emerald-950 transition hover:bg-emerald-100/70 disabled:opacity-50"
                  >
                    “{chip}”
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <ul className="space-y-3" aria-live="polite">
            {transcript.map((turn, idx) => {
              const isUser = turn.speaker === "user";
              const isCoach = turn.speaker === "coach";
              const msgId = `turn-${idx}`;
              const isPlaying = speakingId === msgId;

              return (
                <li
                  key={idx}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <span className="mb-1 px-1 text-[11px] font-bold text-slate-500">
                    {isUser
                      ? t.rehearse.userLabel
                      : isCoach
                        ? `🤝 ${t.rehearse.coachLabel}`
                        : `🏛️ ${t.rehearse.clerkLabel}`}
                  </span>

                  <div
                    className={`max-w-[92%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                      isUser
                        ? "bg-emerald-900 text-white"
                        : isCoach
                          ? "border border-emerald-200 bg-emerald-50/80 text-slate-900"
                          : "border border-stone-200 bg-stone-100 text-slate-900"
                    }`}
                  >
                    <p>{maskSensitiveText(turn.text)}</p>

                    {!isUser && (
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const saved = turnAudioRef.current[msgId];
                            speakText(
                              maskSensitiveText(turn.text),
                              msgId,
                              saved?.base64,
                              saved?.mime,
                            );
                          }}
                          className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            isPlaying
                              ? "bg-slate-900 text-white"
                              : "bg-white text-slate-800 ring-1 ring-slate-300 hover:bg-stone-50"
                          }`}
                        >
                          <span aria-hidden="true">
                            {isPlaying ? "⏹" : "🔊"}
                          </span>
                          {isPlaying
                            ? t.rehearse.stopAudio
                            : t.rehearse.listenReply}
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Smart Suggested Action Callout from Backend */}
        {suggestedAction === "switch_to_coach" &&
          mode === "clerk" &&
          !isSending && (
            <div className="mt-3.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <p className="font-medium">{t.rehearse.suggestCoachBanner}</p>
              <button
                type="button"
                onClick={handleSwitchToCoachSuggestion}
                className="mt-2 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-900"
              >
                {t.rehearse.suggestCoachBtn}
              </button>
            </div>
          )}

        {suggestedAction === "finish_and_report" &&
          !report &&
          !isGeneratingReport && (
            <div className="mt-3.5 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
              <p className="font-medium">{t.rehearse.suggestReportBanner}</p>
            </div>
          )}

        {/* API Error + One-Tap Mock Turn Fallback */}
        {apiError && (
          <div
            role="alert"
            className="mt-3.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-950"
          >
            <p className="font-semibold">{apiError}</p>
            <button
              type="button"
              onClick={() =>
                void submitTurn({
                  text: lastPendingText || starterChips[0],
                  forceMock: true,
                })
              }
              className="mt-2.5 inline-flex min-h-10 items-center justify-center rounded-lg bg-rose-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-900"
            >
              {t.rehearse.fallbackAction}
            </button>
          </div>
        )}

        {/* Push-to-Talk Voice Button + Text Input */}
        <div className="mt-4 space-y-2.5 border-t border-stone-200 pt-3.5">
          <button
            type="button"
            disabled={isSending}
            onClick={() => void handleToggleRecording()}
            className={`flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold shadow-xs transition ${
              isRecording
                ? "animate-pulse bg-rose-700 text-white hover:bg-rose-800"
                : "bg-amber-400 text-emerald-950 hover:bg-amber-300 disabled:opacity-50"
            }`}
          >
            <span aria-hidden="true" className="text-lg">
              {isRecording ? "⏹" : "🎙️"}
            </span>
            {isRecording ? t.rehearse.stopRecordBtn : t.rehearse.recordBtn}
          </button>

          {isRecording && (
            <p className="text-center text-[11px] font-semibold text-rose-700">
              {t.rehearse.recordingHint}
            </p>
          )}

          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              disabled={isSending || isRecording}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.rehearse.textPlaceholder}
              className="min-h-12 flex-1 rounded-xl border border-slate-300 bg-stone-50 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isSending || isRecording}
              className="min-h-12 shrink-0 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-500"
            >
              {isSending ? t.rehearse.sending : t.rehearse.sendBtn}
            </button>
          </form>
        </div>

        {/* End-of-Session Report Trigger Buttons */}
        <div className="mt-3 flex flex-col gap-2">
          {transcript.length > 0 && (
            <button
              type="button"
              disabled={isGeneratingReport || isSending}
              onClick={() => void handleGenerateReport(false)}
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {isGeneratingReport
                ? t.rehearse.generatingReport
                : t.rehearse.getReportBtn}
            </button>
          )}

          <button
            type="button"
            disabled={isGeneratingReport || isSending}
            onClick={() => void handleGenerateReport(true)}
            className="flex min-h-10 w-full items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-50"
          >
            {t.rehearse.previewMockReportBtn}
          </button>
        </div>
      </section>

      {/* Structured End-of-Session Readiness Report */}
      {report && (
        <section
          aria-live="polite"
          className="space-y-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
        >
          {/* Readiness Banner + Spoken Summary */}
          <div
            className={`rounded-xl p-4 ${
              report.readiness === "ready"
                ? "bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200"
                : report.readiness === "needs_fixes"
                  ? "bg-amber-50 text-amber-950 ring-1 ring-amber-200"
                  : "bg-rose-50 text-rose-950 ring-1 ring-rose-200"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold">
                {t.rehearse.reportHeading}
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-extrabold">
                  {report.readiness === "ready"
                    ? `✓ ${t.rehearse.readinessReady}`
                    : report.readiness === "needs_fixes"
                      ? `! ${t.rehearse.readinessNeedsFixes}`
                      : `× ${t.rehearse.readinessNotReady}`}
                </span>
                <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  {reportSource === "mock" ? t.mockBadge : t.liveBadge}
                </span>
              </div>
            </div>

            <p className="mt-2 text-xs leading-relaxed">
              {maskSensitiveText(report.spoken_summary)}
            </p>

            <button
              type="button"
              onClick={() =>
                speakText(
                  maskSensitiveText(report.spoken_summary),
                  "report-summary",
                )
              }
              className={`mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                speakingId === "report-summary"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-300 hover:bg-stone-50"
              }`}
            >
              <span aria-hidden="true">
                {speakingId === "report-summary" ? "⏹" : "🔊"}
              </span>
              {speakingId === "report-summary"
                ? t.rehearse.stopAudio
                : t.rehearse.listenReply}
            </button>
          </div>

          {/* Would Be Rejected */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-rose-800">
              {t.rehearse.rejectedHeading}
            </h3>
            {report.would_be_rejected.length === 0 ? (
              <p className="mt-1.5 rounded-xl bg-emerald-50/60 p-3 text-xs text-emerald-900">
                {t.rehearse.noRejections}
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-800">
                {report.would_be_rejected.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-rose-200 bg-rose-50/50 p-3"
                  >
                    × {maskSensitiveText(item)}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* What to Bring */}
          {report.what_to_bring.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                {t.rehearse.bringHeading}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-800">
                {report.what_to_bring.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3"
                  >
                    ✓ {maskSensitiveText(item)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* What to Say */}
          {report.what_to_say.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-900">
                {t.rehearse.sayHeading}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-emerald-950">
                {report.what_to_say.map((phrase, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 font-medium"
                  >
                    “{maskSensitiveText(phrase)}”
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Open Offline Counter Pass */}
          <Link
            href="/pass"
            className="flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-900"
          >
            {t.rehearse.openPassCta}
          </Link>

          {/* Grounding Footer */}
          <div className="border-t border-stone-200 pt-2.5 text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {report.source_url || activePack.source_url ? (
                <a
                  href={(report.source_url || activePack.source_url) ?? "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-emerald-800 underline underline-offset-2"
                >
                  {t.home.sourceLabel}:{" "}
                  {(report.source_url || activePack.source_url || "").replace(
                    /^https?:\/\//,
                    "",
                  )}
                </a>
              ) : (
                <span>
                  {t.home.sourceLabel}: {t.confirmAtCounter}
                </span>
              )}
              {(report.last_verified || activePack.last_verified) && (
                <span>
                  {t.home.verifiedLabel}:{" "}
                  {report.last_verified || activePack.last_verified}
                </span>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
