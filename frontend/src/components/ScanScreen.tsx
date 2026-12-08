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
import { ApiError, scanDocuments } from "@/lib/api";
import { LANGUAGE_OPTIONS, UI_COPY } from "@/lib/i18n";
import {
  PhoneImageError,
  preparePhoneImageForUpload,
} from "@/lib/imageUtils";
import { getMockScanResponse } from "@/lib/mocks";
import { saveLastScanReminder } from "@/lib/offlineStorage";
import { maskSensitiveText } from "@/lib/privacy";
import type { ScanResponse } from "@/lib/types";

const MIN_PHOTOS = 2;
const MAX_PHOTOS = 4;

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ScanScreen() {
  const { language, selectedPackId, activePack, isUsingMock } = useApp();
  const t = UI_COPY[language];

  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [isPreparingPhotos, setIsPreparingPhotos] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [resultSource, setResultSource] = useState<"live" | "mock" | null>(
    null,
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const photosRef = useRef<SelectedPhoto[]>([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  // Keep active mock scan result synchronized when language toggle changes
  useEffect(() => {
    if (resultSource === "mock") {
      queueMicrotask(() => {
        setResult(getMockScanResponse(selectedPackId, language));
      });
    }
  }, [language, resultSource, selectedPackId]);

  // Clean up object URLs and speech synthesis on unmount
  useEffect(() => {
    return () => {
      for (const item of photosRef.current) {
        URL.revokeObjectURL(item.previewUrl);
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
      const langOption = LANGUAGE_OPTIONS.find((opt) => opt.code === language);
      utterance.lang = langOption?.speechLang || "en-US";
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSpeaking, language, stopSpeech],
  );

  const addFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setValidationError(null);
      setApiError(null);

      const incoming = Array.from(fileList);
      const remainingSlots = MAX_PHOTOS - photosRef.current.length;
      if (remainingSlots <= 0) {
        setValidationError(t.scan.maxReached);
        return;
      }

      setIsPreparingPhotos(true);
      const validAdditions: SelectedPhoto[] = [];
      let errorMsg: string | null = null;

      try {
        for (const rawFile of incoming) {
          if (validAdditions.length >= remainingSlots) {
            errorMsg = t.scan.maxReached;
            break;
          }
          try {
            const prepared = await preparePhoneImageForUpload(rawFile);
            validAdditions.push({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              file: prepared,
              previewUrl: URL.createObjectURL(prepared),
            });
          } catch (err) {
            if (err instanceof PhoneImageError && err.kind === "TOO_LARGE") {
              errorMsg = t.scan.fileTooLargeError;
            } else {
              errorMsg = t.scan.invalidTypeError;
            }
          }
        }

        if (validAdditions.length > 0) {
          setPhotos((prev) => [...prev, ...validAdditions]);
        }
        if (errorMsg) {
          setValidationError(errorMsg);
        }
      } finally {
        setIsPreparingPhotos(false);
      }
    },
    [t.scan],
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    void addFiles(selectedFiles);
    // Reset input value after copying FileList so selecting the same photo again works
    event.target.value = "";
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
    setValidationError(null);
  };

  const handleClearAll = () => {
    for (const item of photos) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setPhotos([]);
    setResult(null);
    setResultSource(null);
    setApiError(null);
    setValidationError(null);
    stopSpeech();
  };

  const runMockResult = useCallback(() => {
    stopSpeech();
    setApiError(null);
    setValidationError(null);
    const mockData = getMockScanResponse(selectedPackId, language);
    setResult(mockData);
    setResultSource("mock");
    saveLastScanReminder(selectedPackId, mockData);
  }, [language, selectedPackId, stopSpeech]);

  const handleScan = async () => {
    stopSpeech();
    setValidationError(null);
    setApiError(null);

    if (photos.length < MIN_PHOTOS || photos.length > MAX_PHOTOS) {
      setValidationError(t.scan.needMorePhotos);
      return;
    }

    if (isUsingMock) {
      setIsScanning(true);
      await new Promise((resolve) => setTimeout(resolve, 450));
      const mockData = getMockScanResponse(selectedPackId, language);
      setResult(mockData);
      setResultSource("mock");
      saveLastScanReminder(selectedPackId, mockData);
      setIsScanning(false);
      return;
    }

    setIsScanning(true);
    try {
      const data = await scanDocuments({
        packId: selectedPackId,
        language,
        files: photos.map((p) => p.file),
      });
      setResult(data);
      setResultSource("live");
      saveLastScanReminder(selectedPackId, data);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${err.code}: ${err.message}`
          : err instanceof Error
            ? err.message
            : "Could not reach /api/scan.";
      setApiError(maskSensitiveText(message));
    } finally {
      setIsScanning(false);
    }
  };

  const sortedIssues = result
    ? [...result.issues].sort((a, b) => {
        if (a.severity === b.severity) return 0;
        return a.severity === "blocking" ? -1 : 1;
      })
    : [];

  const uploadDisabled =
    photos.length >= MAX_PHOTOS || isScanning || isPreparingPhotos;
  const canSubmit =
    photos.length >= MIN_PHOTOS &&
    photos.length <= MAX_PHOTOS &&
    !isPreparingPhotos;

  return (
    <div className="flex flex-col gap-4">
      {/* Page Intro */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="text-xs font-semibold text-emerald-800 hover:underline"
          >
            ← {t.scan.backHome}
          </Link>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
            {activePack.id}
          </span>
        </div>

        <h1 className="mt-2.5 text-xl font-bold text-slate-900">
          {t.scan.title}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          {t.scan.subtitle}
        </p>
        <p className="mt-2 text-xs font-semibold text-emerald-900">
          {activePack.titles[language] || activePack.titles.en}
        </p>
      </section>

      {/* Native Mobile-Compatible Label + File Inputs (Camera & Gallery) */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-2.5">
          <label
            htmlFor="scan-camera-input"
            aria-disabled={uploadDisabled}
            className={`relative flex min-h-14 w-full touch-manipulation select-none items-center justify-center gap-2.5 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-xs transition ${
              uploadDisabled
                ? "pointer-events-none cursor-not-allowed opacity-50"
                : "cursor-pointer hover:bg-emerald-900 active:scale-[0.99]"
            }`}
          >
            <input
              id="scan-camera-input"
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
            <span>{t.scan.takePhotoBtn}</span>
          </label>

          <label
            htmlFor="scan-gallery-input"
            aria-disabled={uploadDisabled}
            className={`relative flex min-h-12 w-full touch-manipulation select-none items-center justify-center gap-2 rounded-xl border-2 border-emerald-800/20 bg-emerald-50/70 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition ${
              uploadDisabled
                ? "pointer-events-none cursor-not-allowed opacity-50"
                : "cursor-pointer hover:bg-emerald-100/70 active:scale-[0.99]"
            }`}
          >
            <input
              id="scan-gallery-input"
              type="file"
              accept="image/*"
              multiple
              disabled={uploadDisabled}
              onChange={handleFileChange}
              className="sr-only"
            />
            <span aria-hidden="true">🖼️</span>
            <span>{t.scan.chooseGalleryBtn}</span>
          </label>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
          <span>
            <strong className="text-slate-900">
              {photos.length} / {MAX_PHOTOS}
            </strong>{" "}
            {t.scan.photosSelected}
          </span>
          {photos.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="cursor-pointer touch-manipulation font-semibold text-rose-700 hover:underline"
            >
              {t.scan.clearAll}
            </button>
          )}
        </div>

        <p className="mt-1 text-[11px] text-slate-500">{t.scan.slotsHint}</p>

        {/* 2-4 Photo Thumbnails */}
        {photos.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.previewUrl}
                  alt={`Document photo ${index + 1}`}
                  className="h-32 w-full object-cover"
                />
                <div className="flex items-center justify-between gap-1 bg-white/95 px-2.5 py-1.5 text-[11px]">
                  <span className="truncate font-medium text-slate-700">
                    #{index + 1} • {formatFileSize(photo.file.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    className="shrink-0 cursor-pointer touch-manipulation font-bold text-rose-700 hover:underline"
                  >
                    {t.scan.removePhoto}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Privacy Notice */}
        <p className="mt-3 rounded-xl bg-stone-50 p-3 text-[11px] leading-relaxed text-slate-600">
          {t.scan.privacyNote}
        </p>

        {/* Client Validation Message */}
        {validationError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-950"
          >
            {validationError}
          </div>
        )}

        {/* Backend API Error + Instant Mock Fallback */}
        {apiError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-950"
          >
            <p className="font-semibold">{apiError}</p>
            <button
              type="button"
              onClick={runMockResult}
              className="mt-2.5 inline-flex min-h-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg bg-rose-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-900"
            >
              {t.scan.fallbackAction}
            </button>
          </div>
        )}

        {/* Submit / Mock Preview Buttons */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            disabled={!canSubmit || isScanning}
            onClick={() => void handleScan()}
            className="flex min-h-14 w-full cursor-pointer touch-manipulation items-center justify-center rounded-xl bg-amber-400 px-4 py-3 text-base font-extrabold text-emerald-950 shadow-xs transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-500"
          >
            {isScanning ? t.scan.scanning : t.scan.runLiveScan}
          </button>

          <button
            type="button"
            disabled={isScanning}
            onClick={runMockResult}
            className="flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-50"
          >
            {t.scan.runMockScan}
          </button>
        </div>
      </section>

      {/* Scan Result Section */}
      {result && (
        <section
          aria-live="polite"
          className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
        >
          {/* Overall Status Banner */}
          <div
            className={`rounded-xl p-4 ${
              result.overall_status === "ready"
                ? "bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200"
                : "bg-rose-50 text-rose-950 ring-1 ring-rose-200"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold">
                {result.overall_status === "ready"
                  ? `✓ ${t.scan.statusReady}`
                  : `! ${t.scan.statusFix}`}
              </span>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                {resultSource === "mock" ? t.mockBadge : t.liveBadge}
              </span>
            </div>

            <p className="mt-2 text-sm leading-relaxed">
              {maskSensitiveText(result.spoken_summary)}
            </p>

            <button
              type="button"
              onClick={() =>
                handleReadAloud(maskSensitiveText(result.spoken_summary))
              }
              className={`mt-3 inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                isSpeaking
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-900 shadow-xs ring-1 ring-slate-300 hover:bg-stone-50"
              }`}
            >
              <span aria-hidden="true">{isSpeaking ? "⏹" : "🔊"}</span>
              {isSpeaking ? t.scan.stopReading : t.scan.readAloud}
            </button>
          </div>

          {/* Issues List */}
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {t.scan.issuesHeading} ({sortedIssues.length})
            </h2>

            {sortedIssues.length === 0 ? (
              <p className="mt-2 rounded-xl bg-emerald-50/60 p-3 text-xs font-medium text-emerald-900">
                {t.scan.noIssues}
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2.5">
                {sortedIssues.map((issue, idx) => {
                  const isBlocking = issue.severity === "blocking";
                  return (
                    <li
                      key={`${issue.type}-${issue.document}-${idx}`}
                      className={`rounded-xl border p-3.5 ${
                        isBlocking
                          ? "border-rose-200 bg-rose-50/50"
                          : "border-amber-200 bg-amber-50/60"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isBlocking
                              ? "bg-rose-700 text-white"
                              : "bg-amber-400 text-amber-950"
                          }`}
                        >
                          {isBlocking
                            ? t.scan.blockingBadge
                            : t.scan.warningBadge}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
                          {t.scan.issueTypes[issue.type] || issue.type}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-bold text-slate-900">
                        {maskSensitiveText(issue.document)}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">
                        {maskSensitiveText(issue.message)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Masked Preview Metadata */}
          {result.masked_preview &&
            Object.keys(result.masked_preview).length > 0 && (
              <div className="rounded-xl bg-stone-50 p-3 text-xs">
                <p className="font-bold text-slate-700">
                  {t.scan.maskedPreviewHeading}
                </p>
                <dl className="mt-1.5 space-y-1">
                  {Object.entries(result.masked_preview).map(([key, val]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2"
                    >
                      <dt className="font-mono text-[11px] text-slate-500">
                        {key}
                      </dt>
                      <dd className="font-mono text-[11px] font-semibold text-slate-800">
                        {maskSensitiveText(val)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

          {/* Grounding Metadata & Counter Pass Link */}
          <Link
            href="/pass"
            prefetch={true}
            className="flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-900"
          >
            {t.scan.openPassCta}
          </Link>

          <div className="border-t border-stone-200 pt-3 text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {result.source_url && (
                <a
                  href={result.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-emerald-800 underline underline-offset-2"
                >
                  {t.home.sourceLabel}:{" "}
                  {result.source_url.replace(/^https?:\/\//, "")}
                </a>
              )}
              {result.last_verified && (
                <span>
                  {t.home.verifiedLabel}: {result.last_verified}
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed">{result.disclaimer}</p>
          </div>
        </section>
      )}
    </div>
  );
}
