"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useApp } from "@/context/AppContext";
import { ApiError, decodeOfficialLetter } from "@/lib/api";
import { LANGUAGE_OPTIONS, UI_COPY } from "@/lib/i18n";
import {
  PhoneImageError,
  preparePhoneImageForUpload,
} from "@/lib/imageUtils";
import { getMockDecodeResponse } from "@/lib/mocks";
import { maskSensitiveText } from "@/lib/privacy";
import type { DecodeResponse } from "@/lib/types";

interface SelectedLetter {
  file: File;
  previewUrl: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DecodeScreen() {
  const { language, isUsingMock } = useApp();
  const t = UI_COPY[language];

  const [letter, setLetter] = useState<SelectedLetter | null>(null);
  const [isPreparingPhoto, setIsPreparingPhoto] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);
  const [result, setResult] = useState<DecodeResponse | null>(null);
  const [resultSource, setResultSource] = useState<"live" | "mock" | null>(
    null,
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const letterRef = useRef<SelectedLetter | null>(null);

  useEffect(() => {
    letterRef.current = letter;
  }, [letter]);

  // Keep active mock decode result synchronized when language toggle changes
  useEffect(() => {
    if (resultSource === "mock") {
      queueMicrotask(() => {
        setResult(getMockDecodeResponse(language));
      });
    }
  }, [language, resultSource]);

  // Revoke in-memory object URL and cancel speechSynthesis on unmount
  useEffect(() => {
    return () => {
      if (letterRef.current) {
        URL.revokeObjectURL(letterRef.current.previewUrl);
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const handleReadAloud = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      if (isSpeaking) {
        stopSpeech();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langOpt = LANGUAGE_OPTIONS.find((opt) => opt.code === language);
      utterance.lang = langOpt?.speechLang || "en-US";
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSpeaking, language, stopSpeech],
  );

  const handleSelectFile = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      const rawFile = fileList[0];
      setValidationError(null);
      setApiError(null);
      setIsPreparingPhoto(true);

      try {
        const prepared = await preparePhoneImageForUpload(rawFile);
        setLetter((prev) => {
          if (prev) {
            URL.revokeObjectURL(prev.previewUrl);
          }
          return {
            file: prepared,
            previewUrl: URL.createObjectURL(prepared),
          };
        });
      } catch (err) {
        if (err instanceof PhoneImageError && err.kind === "TOO_LARGE") {
          setValidationError(t.decode.fileTooLargeError);
        } else {
          setValidationError(t.decode.invalidTypeError);
        }
      } finally {
        setIsPreparingPhoto(false);
      }
    },
    [t.decode],
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    void handleSelectFile(selectedFiles);
    event.target.value = "";
  };

  const handleClear = () => {
    if (letter) {
      URL.revokeObjectURL(letter.previewUrl);
    }
    setLetter(null);
    setResult(null);
    setResultSource(null);
    setValidationError(null);
    setApiError(null);
    stopSpeech();
  };

  const runMockDecode = useCallback(() => {
    stopSpeech();
    setValidationError(null);
    setApiError(null);
    setResult(getMockDecodeResponse(language));
    setResultSource("mock");
  }, [language, stopSpeech]);

  const handleDecode = async () => {
    stopSpeech();
    setValidationError(null);
    setApiError(null);

    if (!letter) {
      setValidationError(t.decode.needPhotoError);
      return;
    }

    if (isUsingMock) {
      setIsDecoding(true);
      await new Promise((resolve) => setTimeout(resolve, 450));
      setResult(getMockDecodeResponse(language));
      setResultSource("mock");
      setIsDecoding(false);
      return;
    }

    setIsDecoding(true);
    try {
      const data = await decodeOfficialLetter({
        file: letter.file,
        language,
      });
      setResult(data);
      setResultSource("live");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${err.code}: ${err.message}`
          : err instanceof Error
            ? err.message
            : "Could not reach /api/decode.";
      setApiError(maskSensitiveText(message));
    } finally {
      setIsDecoding(false);
    }
  };

  const uploadDisabled = isDecoding || isPreparingPhoto;

  return (
    <div className="flex flex-col gap-4">
      {/* Page Intro */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <Link
          href="/"
          className="text-xs font-semibold text-emerald-800 hover:underline"
        >
          ← {t.decode.backHome}
        </Link>

        <h1 className="mt-2.5 text-xl font-bold text-slate-900">
          {t.decode.title}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          {t.decode.subtitle}
        </p>
      </section>

      {/* Native Mobile-Compatible Label + File Inputs */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-2.5">
          <label
            htmlFor="decode-camera-input"
            aria-disabled={uploadDisabled}
            className={`relative flex min-h-14 w-full touch-manipulation select-none items-center justify-center gap-2.5 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-xs transition ${
              uploadDisabled
                ? "pointer-events-none cursor-not-allowed opacity-50"
                : "cursor-pointer hover:bg-emerald-900 active:scale-[0.99]"
            }`}
          >
            <input
              id="decode-camera-input"
              type="file"
              accept="image/*"
              capture="environment"
              disabled={uploadDisabled}
              onChange={handleFileChange}
              className="sr-only"
            />
            <span aria-hidden="true" className="text-lg">
              📷
            </span>
            <span>{t.decode.takePhotoBtn}</span>
          </label>

          <label
            htmlFor="decode-gallery-input"
            aria-disabled={uploadDisabled}
            className={`relative flex min-h-12 w-full touch-manipulation select-none items-center justify-center gap-2 rounded-xl border-2 border-emerald-800/20 bg-emerald-50/70 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition ${
              uploadDisabled
                ? "pointer-events-none cursor-not-allowed opacity-50"
                : "cursor-pointer hover:bg-emerald-100/70 active:scale-[0.99]"
            }`}
          >
            <input
              id="decode-gallery-input"
              type="file"
              accept="image/*"
              disabled={uploadDisabled}
              onChange={handleFileChange}
              className="sr-only"
            />
            <span aria-hidden="true">📄</span>
            <span>
              {letter ? t.decode.replacePhotoBtn : t.decode.chooseGalleryBtn}
            </span>
          </label>
        </div>

        <p className="mt-2.5 text-[11px] text-slate-500">{t.decode.fileHint}</p>

        {/* Single Letter In-Memory Preview */}
        {letter && (
          <div className="mt-3 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={letter.previewUrl}
              alt="Selected official letter preview"
              className="max-h-56 w-full bg-stone-900/5 object-contain"
            />
            <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 text-xs">
              <span className="truncate font-medium text-slate-700">
                {formatFileSize(letter.file.size)}
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="shrink-0 cursor-pointer touch-manipulation font-bold text-rose-700 hover:underline"
              >
                {t.decode.clearPhotoBtn}
              </button>
            </div>
          </div>
        )}

        {/* Privacy Notice */}
        <p className="mt-3 rounded-xl bg-stone-50 p-3 text-[11px] leading-relaxed text-slate-600">
          {t.decode.privacyNote}
        </p>

        {/* Validation Alert */}
        {validationError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-950"
          >
            {validationError}
          </div>
        )}

        {/* API Error + One-Tap Mock Fallback */}
        {apiError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-950"
          >
            <p className="font-semibold">{apiError}</p>
            <button
              type="button"
              onClick={runMockDecode}
              className="mt-2.5 inline-flex min-h-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg bg-rose-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-900"
            >
              {t.decode.fallbackAction}
            </button>
          </div>
        )}

        {/* Submit / Sample Mock Buttons */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            disabled={!letter || isDecoding || isPreparingPhoto}
            onClick={() => void handleDecode()}
            className="flex min-h-14 w-full cursor-pointer touch-manipulation items-center justify-center rounded-xl bg-amber-400 px-4 py-3 text-base font-extrabold text-emerald-950 shadow-xs transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-500"
          >
            {isDecoding ? t.decode.decoding : t.decode.decodeLiveBtn}
          </button>

          <button
            type="button"
            disabled={isDecoding}
            onClick={runMockDecode}
            className="flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-50"
          >
            {t.decode.decodeMockBtn}
          </button>
        </div>
      </section>

      {/* 3-Point Action Card Result */}
      {result && (
        <section
          aria-live="polite"
          className="space-y-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
        >
          {/* Header + Read Aloud Primary Button */}
          <div className="rounded-xl bg-emerald-900 p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold">
                {t.decode.cardHeading}
              </h2>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-50">
                {resultSource === "mock" ? t.mockBadge : t.liveBadge}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-emerald-100">
              {maskSensitiveText(result.spoken_text)}
            </p>

            <button
              type="button"
              onClick={() =>
                handleReadAloud(maskSensitiveText(result.spoken_text))
              }
              className={`mt-3 inline-flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
                isSpeaking
                  ? "bg-white text-slate-900"
                  : "bg-amber-400 text-emerald-950 hover:bg-amber-300"
              }`}
            >
              <span aria-hidden="true">{isSpeaking ? "⏹" : "🔊"}</span>
              {isSpeaking ? t.decode.stopReading : t.decode.readAloud}
            </button>
          </div>

          {/* 3 Numbered Points */}
          <ol className="space-y-2.5">
            {/* Point 1: What it is */}
            <li className="rounded-xl border border-stone-200 bg-stone-50/80 p-3.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-extrabold text-white">
                  1
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  {t.decode.point1Label}
                </h3>
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
                {maskSensitiveText(result.what_it_is)}
              </p>
            </li>

            {/* Point 2: What to do */}
            <li className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-xs font-extrabold text-white">
                  2
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-900">
                  {t.decode.point2Label}
                </h3>
              </div>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-emerald-950">
                {maskSensitiveText(result.what_to_do)}
              </p>
            </li>

            {/* Point 3: Deadline & Reference Number (strictly null-safe — never invented) */}
            <li className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-emerald-950">
                  3
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wide text-amber-950">
                  {t.decode.point3Label}
                </h3>
              </div>

              <div className="mt-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 rounded-lg bg-white/90 px-3 py-2 ring-1 ring-amber-200/80">
                  <span className="font-semibold text-slate-600">📅</span>
                  <span
                    className={`text-right font-bold ${
                      result.deadline
                        ? "font-mono text-sm text-amber-950"
                        : "text-slate-600"
                    }`}
                  >
                    {result.deadline
                      ? maskSensitiveText(result.deadline)
                      : t.decode.noDeadline}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg bg-white/90 px-3 py-2 ring-1 ring-amber-200/80">
                  <span className="font-medium text-slate-600">
                    {t.decode.refLabel}
                  </span>
                  <span
                    className={`text-right font-semibold ${
                      result.reference_number
                        ? "font-mono text-slate-900"
                        : "text-slate-500"
                    }`}
                  >
                    {result.reference_number
                      ? maskSensitiveText(result.reference_number)
                      : t.decode.noRef}
                  </span>
                </div>
              </div>
            </li>
          </ol>

          {/* Mandatory Verification Note */}
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs leading-relaxed text-slate-700">
            <p className="font-bold text-slate-900">{t.decode.verifyHeading}</p>
            <p className="mt-0.5">
              {maskSensitiveText(result.verification_note)}
            </p>
          </div>

          {/* Quick Jump to Scan Documents */}
          <Link
            href="/scan"
            className="flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-900"
          >
            {t.decode.scanDocsCta}
          </Link>
        </section>
      )}
    </div>
  );
}
