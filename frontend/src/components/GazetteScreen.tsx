"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { ApiError, matchGazetteProfile } from "@/lib/api";
import { LANGUAGE_OPTIONS, UI_COPY } from "@/lib/i18n";
import { getMockGazetteResponse } from "@/lib/mocks";
import { maskSensitiveText } from "@/lib/privacy";
import type { GazetteMatchItem, GazetteMatchResponse } from "@/lib/types";

export default function GazetteScreen() {
  const router = useRouter();
  const { language, isUsingMock, setSelectedPackId } = useApp();
  const t = UI_COPY[language];

  const [profileText, setProfileText] = useState("");
  const [maxResults, setMaxResults] = useState<number>(5);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [result, setResult] = useState<GazetteMatchResponse | null>(null);
  const [resultSource, setResultSource] = useState<"live" | "mock" | null>(
    null,
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Stop speechSynthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Keep active mock gazette result synchronized when language toggle changes
  useEffect(() => {
    if (resultSource === "mock") {
      queueMicrotask(() => {
        setResult(getMockGazetteResponse(language));
      });
    }
  }, [language, resultSource]);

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

  const handleSelectSample = (sampleText: string) => {
    setProfileText(sampleText);
    setValidationError(null);
    setApiError(null);
  };

  const handleClear = () => {
    stopSpeech();
    setProfileText("");
    setResult(null);
    setResultSource(null);
    setValidationError(null);
    setApiError(null);
  };

  const runMockMatch = useCallback(() => {
    stopSpeech();
    setValidationError(null);
    setApiError(null);
    setResult(getMockGazetteResponse(language));
    setResultSource("mock");
  }, [language, stopSpeech]);

  const handleMatch = async () => {
    stopSpeech();
    setValidationError(null);
    setApiError(null);

    const cleaned = maskSensitiveText(profileText.trim());
    if (!cleaned) {
      setValidationError(t.gazette.emptyProfileError);
      return;
    }

    if (isUsingMock) {
      setIsMatching(true);
      await new Promise((resolve) => setTimeout(resolve, 450));
      setResult(getMockGazetteResponse(language));
      setResultSource("mock");
      setIsMatching(false);
      return;
    }

    setIsMatching(true);
    try {
      const data = await matchGazetteProfile({
        profileText: cleaned,
        language,
        maxResults,
      });
      setResult(data);
      setResultSource("live");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${err.code}: ${err.message}`
          : err instanceof Error
            ? err.message
            : "Could not reach /api/gazette/match.";
      setApiError(maskSensitiveText(message));
    } finally {
      setIsMatching(false);
    }
  };

  const handleOpenRehearse = (match: GazetteMatchItem) => {
    stopSpeech();
    const packId = match.rehearse_pack_id || "gazette-job-application";
    setSelectedPackId(packId);
    const params = new URLSearchParams({
      pack_id: packId,
      notice_id: match.notice_id,
      title: match.title,
      department: match.department,
      closing_date: match.closing_date,
      page_ref: match.page_reference,
    });
    router.push(`/rehearse?${params.toString()}`);
  };

  const handleOpenPassChecklist = (match: GazetteMatchItem) => {
    stopSpeech();
    const packId = match.rehearse_pack_id || "gazette-job-application";
    setSelectedPackId(packId);
    router.push("/pass");
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Page Intro */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <Link
          href="/"
          className="text-xs font-semibold text-emerald-800 hover:underline"
        >
          ← {t.gazette.backHome}
        </Link>

        <h1 className="mt-2.5 text-xl font-bold text-slate-900">
          {t.gazette.title}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          {t.gazette.subtitle}
        </p>
      </section>

      {/* Profile Input Form */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="gazette-profile-input"
            className="text-xs font-bold uppercase tracking-wide text-slate-700"
          >
            {t.gazette.profileLabel}
          </label>
          {profileText.trim().length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="text-xs font-bold text-rose-700 hover:underline"
            >
              {t.gazette.clearBtn}
            </button>
          )}
        </div>

        <textarea
          id="gazette-profile-input"
          rows={4}
          value={profileText}
          onChange={(e) => {
            setProfileText(e.target.value);
            if (validationError) setValidationError(null);
          }}
          placeholder={t.gazette.profilePlaceholder}
          className="mt-2 w-full rounded-xl border border-slate-300 bg-stone-50 p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
        />

        {/* Quick Sample Profile Chips */}
        <div className="mt-3">
          <p className="text-[11px] font-semibold text-slate-500">
            {t.gazette.sampleChipsHeading}:
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {t.gazette.samples.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(sample.text)}
                className="min-h-9 rounded-full border border-emerald-800/20 bg-emerald-50/70 px-3 py-1 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-100"
              >
                + {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Max Results Picker */}
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2 text-xs">
          <label
            htmlFor="gazette-max-results"
            className="font-medium text-slate-600"
          >
            {t.gazette.maxResultsLabel}
          </label>
          <select
            id="gazette-max-results"
            value={maxResults}
            onChange={(e) => setMaxResults(Number(e.target.value))}
            className="min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value={3}>3</option>
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </div>

        {/* Privacy Notice */}
        <p className="mt-3 rounded-xl bg-stone-50 p-3 text-[11px] leading-relaxed text-slate-600">
          {t.gazette.privacyNote}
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
              onClick={runMockMatch}
              className="mt-2.5 inline-flex min-h-10 items-center justify-center rounded-lg bg-rose-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-900"
            >
              {t.gazette.fallbackAction}
            </button>
          </div>
        )}

        {/* Primary Match & Sample Preview Buttons */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            disabled={isMatching || !profileText.trim()}
            onClick={() => void handleMatch()}
            className="flex min-h-14 w-full items-center justify-center rounded-xl bg-amber-400 px-4 py-3 text-base font-extrabold text-emerald-950 shadow-xs transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-500"
          >
            {isMatching ? t.gazette.matching : t.gazette.findMatchesBtn}
          </button>

          <button
            type="button"
            disabled={isMatching}
            onClick={runMockMatch}
            className="flex min-h-11 w-full items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-50"
          >
            {t.gazette.previewMockBtn}
          </button>
        </div>
      </section>

      {/* Gazette Match Results */}
      {result && (
        <section
          aria-live="polite"
          className="space-y-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
        >
          {/* Spoken Summary Header + Gazette Issue + Read Aloud */}
          <div className="rounded-xl bg-emerald-900 p-4 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-emerald-800 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-100">
                {t.gazette.issueBadgeLabel}: {result.gazette_issue}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-50">
                {resultSource === "mock" ? t.mockBadge : t.liveBadge}
              </span>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-emerald-50">
              {maskSensitiveText(result.spoken_summary)}
            </p>

            <button
              type="button"
              onClick={() =>
                handleReadAloud(maskSensitiveText(result.spoken_summary))
              }
              className={`mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                isSpeaking
                  ? "bg-white text-slate-900"
                  : "bg-amber-400 text-emerald-950 hover:bg-amber-300"
              }`}
            >
              <span aria-hidden="true">{isSpeaking ? "⏹" : "🔊"}</span>
              {isSpeaking ? t.gazette.stopReading : t.gazette.readAloud}
            </button>
          </div>

          {/* Ranked Match Cards */}
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {t.gazette.matchesHeading} ({result.matches.length})
            </h2>

            {result.matches.length === 0 ? (
              <div className="mt-2.5 rounded-xl border border-stone-200 bg-stone-50 p-4 text-center text-xs text-slate-600">
                <p className="font-semibold text-slate-800">
                  {t.gazette.noMatchesTitle}
                </p>
              </div>
            ) : (
              <ol className="mt-2.5 space-y-3">
                {result.matches.map((match) => (
                  <li
                    key={match.notice_id}
                    className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                        #{match.rank}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 ring-1 ring-stone-200">
                        {match.notice_id}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-bold leading-snug text-slate-900">
                      {match.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-emerald-900">
                      {t.gazette.departmentLabel}: {match.department}
                    </p>

                    {/* Grounded Metadata Grid (Closing Date, Page Ref, District) */}
                    <dl className="mt-3 grid grid-cols-1 gap-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-1.5 ring-1 ring-amber-200">
                        <dt className="font-medium text-amber-950">
                          📅 {t.gazette.closingDateLabel}
                        </dt>
                        <dd className="font-mono font-bold text-amber-950">
                          {match.closing_date}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-1.5 ring-1 ring-stone-200">
                        <dt className="font-medium text-slate-600">
                          📖 {t.gazette.pageRefLabel}
                        </dt>
                        <dd className="text-right font-mono text-[11px] font-semibold text-slate-900">
                          {match.page_reference}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-1.5 ring-1 ring-stone-200">
                        <dt className="font-medium text-slate-600">
                          📍 {t.gazette.districtLabel}
                        </dt>
                        <dd className="text-right font-semibold text-slate-800">
                          {match.district}
                        </dd>
                      </div>
                    </dl>

                    {/* Match Reason */}
                    <div className="mt-3 rounded-xl bg-white p-3 text-xs leading-relaxed text-slate-700 ring-1 ring-stone-200/80">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                        {t.gazette.whyFitsLabel}
                      </p>
                      <p className="mt-1">{maskSensitiveText(match.reason)}</p>
                    </div>

                    {/* Action Buttons: Rehearse Application + Offline Checklist */}
                    <div className="mt-3 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenRehearse(match)}
                        className="flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-900 active:scale-[0.99]"
                      >
                        {t.gazette.rehearseApplicationBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenPassChecklist(match)}
                        className="flex min-h-10 w-full items-center justify-center rounded-xl border border-emerald-800/25 bg-white px-3 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                      >
                        {t.gazette.openPassChecklistBtn}
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Grounded Gazette Verification Disclaimer */}
          <p className="border-t border-stone-200 pt-3 text-[11px] leading-relaxed text-slate-500">
            {maskSensitiveText(result.disclaimer)}
          </p>
        </section>
      )}
    </div>
  );
}
