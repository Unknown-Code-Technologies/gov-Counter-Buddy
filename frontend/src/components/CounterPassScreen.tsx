"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_OPTIONS, UI_COPY } from "@/lib/i18n";
import {
  clearLastScanReminder,
  loadChecklistState,
  loadLastScanReminder,
  saveChecklistState,
  type OfflineChecklistState,
  type SavedScanReminder,
} from "@/lib/offlineStorage";
import { maskSensitiveText } from "@/lib/privacy";

export default function CounterPassScreen() {
  const {
    language,
    packs,
    selectedPackId,
    setSelectedPackId,
    activePack,
    isBrowserOnline,
    swCacheState,
  } = useApp();

  const t = UI_COPY[language];

  const [checklist, setChecklist] = useState<OfflineChecklistState>({
    checkedDocs: {},
    checkedSteps: {},
    updatedAt: null,
  });
  const [scanReminder, setScanReminder] = useState<SavedScanReminder | null>(
    null,
  );
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  // Hydrate persisted offline checklist and masked scan reminder whenever selectedPackId changes
  useEffect(() => {
    const storedChecklist = loadChecklistState(selectedPackId);
    const storedReminder = loadLastScanReminder(selectedPackId);
    queueMicrotask(() => {
      setChecklist(storedChecklist);
      setScanReminder(storedReminder);
    });
  }, [selectedPackId]);

  // Clean up speechSynthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleDoc = useCallback(
    (docId: string) => {
      setChecklist((prev) => {
        const next: OfflineChecklistState = {
          ...prev,
          checkedDocs: {
            ...prev.checkedDocs,
            [docId]: !prev.checkedDocs[docId],
          },
          updatedAt: new Date().toISOString(),
        };
        saveChecklistState(selectedPackId, next);
        return next;
      });
    },
    [selectedPackId],
  );

  const toggleStep = useCallback(
    (stepIndex: number) => {
      setChecklist((prev) => {
        const next: OfflineChecklistState = {
          ...prev,
          checkedSteps: {
            ...prev.checkedSteps,
            [stepIndex]: !prev.checkedSteps[stepIndex],
          },
          updatedAt: new Date().toISOString(),
        };
        saveChecklistState(selectedPackId, next);
        return next;
      });
    },
    [selectedPackId],
  );

  const handleResetChecklist = useCallback(() => {
    const empty: OfflineChecklistState = {
      checkedDocs: {},
      checkedSteps: {},
      updatedAt: null,
    };
    setChecklist(empty);
    saveChecklistState(selectedPackId, empty);
  }, [selectedPackId]);

  const handleClearReminders = useCallback(() => {
    clearLastScanReminder(selectedPackId);
    setScanReminder(null);
  }, [selectedPackId]);

  const handleSpeakPhrase = useCallback(
    (phrase: string, index: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      if (speakingIndex === index) {
        window.speechSynthesis.cancel();
        setSpeakingIndex(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase);
      const langOpt = LANGUAGE_OPTIONS.find((opt) => opt.code === language);
      utterance.lang = langOpt?.speechLang || "en-US";
      utterance.onend = () => setSpeakingIndex(null);
      utterance.onerror = () => setSpeakingIndex(null);
      setSpeakingIndex(index);
      window.speechSynthesis.speak(utterance);
    },
    [language, speakingIndex],
  );

  const requiredDocs = activePack.required_documents.filter(
    (doc) => !doc.optional,
  );
  const packedRequiredCount = requiredDocs.filter(
    (doc) => checklist.checkedDocs[doc.id],
  ).length;
  const totalRequiredCount = requiredDocs.length;
  const progressPct =
    totalRequiredCount > 0
      ? Math.round((packedRequiredCount / totalRequiredCount) * 100)
      : 0;
  const isAllPacked =
    totalRequiredCount > 0 && packedRequiredCount === totalRequiredCount;

  const phrases =
    activePack.key_phrases[language] || activePack.key_phrases.en || [];

  return (
    <div className="flex flex-col gap-4">
      {/* Wallet-Style Offline Pass Header */}
      <section className="overflow-hidden rounded-2xl bg-emerald-900 text-white shadow-sm">
        <div className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              className="text-xs font-semibold text-emerald-100 hover:underline"
            >
              ← {t.pass.backHome}
            </Link>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                !isBrowserOnline
                  ? "bg-amber-400 text-emerald-950"
                  : swCacheState === "insecure_origin"
                    ? "bg-amber-300/20 text-amber-100 ring-1 ring-amber-300/40"
                    : "bg-emerald-800 text-emerald-100 ring-1 ring-emerald-400/35"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  !isBrowserOnline
                    ? "bg-emerald-950"
                    : swCacheState === "insecure_origin"
                      ? "bg-amber-300"
                      : "bg-emerald-300"
                }`}
              />
              {!isBrowserOnline
                ? t.pass.airplaneActiveBadge
                : swCacheState === "insecure_origin"
                  ? t.pass.insecureOriginBadge
                  : t.pass.offlineReadyBadge}
            </span>
          </div>

          <h1 className="mt-3 text-xl font-extrabold tracking-tight">
            {t.pass.title}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-emerald-100/95">
            {t.pass.subtitle}
          </p>

          {isBrowserOnline && swCacheState === "insecure_origin" && (
            <p className="mt-2.5 rounded-xl bg-amber-400/15 p-2.5 text-[11px] leading-relaxed text-amber-100 ring-1 ring-amber-300/30">
              {t.pass.insecureOriginHint}
            </p>
          )}

          {/* Service Switcher (works offline using cached/bundled packs) */}
          <div className="mt-3">
            <label htmlFor="pass-service-select" className="sr-only">
              {t.home.activeServiceLabel}
            </label>
            <select
              id="pass-service-select"
              value={selectedPackId}
              onChange={(e) => setSelectedPackId(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-white focus:border-amber-300 focus:outline-none"
            >
              {packs.map((pack) => (
                <option
                  key={pack.id}
                  value={pack.id}
                  className="bg-white text-slate-900"
                >
                  {pack.titles[language] || pack.titles.en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Folder Packing Progress Bar */}
        <div className="border-t border-emerald-800/80 bg-emerald-950/45 px-4 py-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-emerald-50">
              <strong>
                {packedRequiredCount} / {totalRequiredCount}
              </strong>{" "}
              {t.pass.progressLabel}
            </span>

            {isAllPacked ? (
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-950">
                ✓ {t.pass.allPackedBadge}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResetChecklist}
                className="text-[11px] font-semibold text-emerald-200 underline underline-offset-2 hover:text-white"
              >
                {t.pass.resetChecklist}
              </button>
            )}
          </div>
          <div
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-emerald-950"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Saved Masked Reminders from Last Scan (if available) */}
      {scanReminder && scanReminder.issues.length > 0 && (
        <section className="rounded-2xl border border-amber-300 bg-amber-50/85 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-amber-950">
              ! {t.pass.scanRemindersTitle}
            </h2>
            <button
              type="button"
              onClick={handleClearReminders}
              className="text-[11px] font-semibold text-amber-900 underline underline-offset-2"
            >
              {t.pass.clearReminders}
            </button>
          </div>
          <ul className="mt-2.5 space-y-2">
            {scanReminder.issues.map((issue, idx) => (
              <li
                key={`${issue.type}-${idx}`}
                className="rounded-xl bg-white/90 p-3 text-xs text-slate-800 ring-1 ring-amber-200"
              >
                <p className="font-bold text-slate-900">
                  {maskSensitiveText(issue.document)}
                </p>
                <p className="mt-0.5 leading-relaxed text-slate-700">
                  {maskSensitiveText(issue.message)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 1. Interactive Required Documents Checklist */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            {t.pass.docsSectionTitle}
          </h2>
          {isAllPacked && (
            <button
              type="button"
              onClick={handleResetChecklist}
              className="text-xs font-semibold text-slate-500 underline underline-offset-2"
            >
              {t.pass.resetChecklist}
            </button>
          )}
        </div>

        <ul className="mt-3 space-y-2.5">
          {activePack.required_documents.map((doc) => {
            const checked = Boolean(checklist.checkedDocs[doc.id]);
            return (
              <li key={doc.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleDoc(doc.id)}
                  className={`flex min-h-14 w-full items-start gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                    checked
                      ? "border-emerald-300 bg-emerald-50/70"
                      : "border-stone-200 bg-stone-50/60 hover:border-emerald-700/35"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-extrabold transition ${
                      checked
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-slate-400 bg-white text-transparent"
                    }`}
                  >
                    ✓
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-xs font-bold leading-snug ${
                          checked
                            ? "text-emerald-950 line-through decoration-emerald-700/60"
                            : "text-slate-900"
                        }`}
                      >
                        {doc.name}
                      </span>
                      {doc.optional && (
                        <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {t.pass.optionalBadge}
                        </span>
                      )}
                    </div>

                    {doc.checks.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {doc.checks.map((chk) => (
                          <span
                            key={chk}
                            className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-stone-200"
                          >
                            {t.pass.checkLabels[chk] || chk}
                          </span>
                        ))}
                      </div>
                    )}

                    {doc.notes && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                        {doc.notes}
                      </p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 2. Polite Counter Phrases (Offline Read-Aloud & Show-to-Clerk Card) */}
      {phrases.length > 0 && (
        <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900">
            {t.pass.phrasesSectionTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-600">{t.pass.phrasesHint}</p>

          <ul className="mt-3 space-y-2.5">
            {phrases.map((phrase, index) => {
              const speaking = speakingIndex === index;
              return (
                <li
                  key={index}
                  className="rounded-xl border border-emerald-900/15 bg-emerald-50/45 p-3.5"
                >
                  <p className="text-sm font-semibold leading-relaxed text-slate-900">
                    “{phrase}”
                  </p>
                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleSpeakPhrase(phrase, index)}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                        speaking
                          ? "bg-slate-900 text-white"
                          : "bg-white text-emerald-900 shadow-2xs ring-1 ring-emerald-800/20 hover:bg-emerald-50"
                      }`}
                    >
                      <span aria-hidden="true">{speaking ? "⏹" : "🔊"}</span>
                      {speaking ? t.pass.stopBtn : t.pass.listenBtn}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 3. Queue & Submission Steps + Fee/Counter Grounding */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900">
          {t.pass.stepsSectionTitle}
        </h2>

        <ol className="mt-3 space-y-2">
          {activePack.counter_steps.map((step, idx) => {
            const done = Boolean(checklist.checkedSteps[idx]);
            return (
              <li key={idx}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggleStep(idx)}
                  className={`flex min-h-12 w-full items-start gap-3 rounded-xl border p-3 text-left text-xs leading-relaxed transition ${
                    done
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 line-through"
                      : "border-stone-200 bg-stone-50/50 text-slate-800"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                      done
                        ? "bg-emerald-700 text-white"
                        : "bg-emerald-900/10 text-emerald-950"
                    }`}
                  >
                    {done ? "✓" : idx + 1}
                  </span>
                  <span>{step}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Grounded Fee & Counter Info */}
        <dl className="mt-3 space-y-1.5 border-t border-stone-200 pt-3 text-xs">
          <div className="flex items-start justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
            <dt className="shrink-0 font-medium text-slate-600">
              {t.home.feeLabel}
            </dt>
            <dd className="text-right font-semibold text-slate-900">
              {activePack.fee_note || activePack.fees || t.confirmAtCounter}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
            <dt className="shrink-0 font-medium text-slate-600">
              {t.home.counterLabel}
            </dt>
            <dd className="text-right font-semibold text-slate-900">
              {activePack.counter_number || t.confirmAtCounter}
            </dd>
          </div>
        </dl>
      </section>

      {/* 4. Pocket Coach Tips & Common Rejection Traps */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        {activePack.coach_tips.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {t.pass.tipsSectionTitle}
            </h2>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
              {activePack.coach_tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-stone-50 px-3 py-2.5"
                >
                  • {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        {activePack.common_rejection_reasons.length > 0 && (
          <div className="mt-4 border-t border-stone-200 pt-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-rose-800">
              {t.pass.rejectionsSectionTitle}
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
              {activePack.common_rejection_reasons.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-bold text-rose-700" aria-hidden="true">
                    ×
                  </span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Grounding Footer */}
        <div className="mt-4 border-t border-stone-200 pt-3 text-[11px] text-slate-500">
          <p className="font-medium text-emerald-900">{t.pass.syncedNote}</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            {activePack.source_url ? (
              <a
                href={activePack.source_url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-emerald-800 underline underline-offset-2"
              >
                {t.home.sourceLabel}:{" "}
                {activePack.source_url.replace(/^https?:\/\//, "")}
              </a>
            ) : (
              <span>
                {t.home.sourceLabel}: {t.confirmAtCounter}
              </span>
            )}
            {activePack.last_verified && (
              <span>
                {t.home.verifiedLabel}: {activePack.last_verified}
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
