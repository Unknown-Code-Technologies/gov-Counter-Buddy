"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { UI_COPY } from "@/lib/i18n";

export default function HomeScreen() {
  const {
    language,
    packs,
    selectedPackId,
    setSelectedPackId,
    activePack,
    isUsingMock,
    forceMockMode,
    setForceMockMode,
  } = useApp();

  const t = UI_COPY[language];

  return (
    <div className="flex flex-col gap-5">
      {/* Hero Tagline & Service Pack Picker */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-xs">
        <p className="text-sm font-medium text-emerald-900">{t.tagline}</p>

        <div className="mt-3">
          <label
            htmlFor="service-pack-select"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            {t.home.activeServiceLabel}
          </label>
          <select
            id="service-pack-select"
            value={selectedPackId}
            onChange={(e) => setSelectedPackId(e.target.value)}
            className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-300 bg-stone-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          >
            {packs.map((pack) => (
              <option key={pack.id} value={pack.id}>
                {pack.titles[language] || pack.titles.en}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Primary Must-Tier Large Action Buttons */}
      <section aria-labelledby="must-actions-heading" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h1
            id="must-actions-heading"
            className="text-sm font-bold uppercase tracking-wide text-slate-700"
          >
            {t.home.mustHeading}
          </h1>
          <button
            type="button"
            onClick={() => setForceMockMode(!forceMockMode)}
            className="text-xs font-semibold text-emerald-800 underline underline-offset-2"
          >
            {isUsingMock ? t.home.modeToggleToLive : t.home.modeToggleToMock}
          </button>
        </div>

        {/* 1. Scan Before You Go — Primary Hero CTA */}
        <Link
          href="/scan"
          className="group flex min-h-24 w-full items-center justify-between gap-4 rounded-2xl bg-emerald-800 p-5 text-white shadow-sm transition hover:bg-emerald-900 active:scale-[0.99]"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-emerald-950">
                {t.home.readyBadge}
              </span>
            </div>
            <p className="text-lg font-bold leading-snug">{t.home.scanTitle}</p>
            <p className="text-xs leading-relaxed text-emerald-100">
              {t.home.scanDesc}
            </p>
          </div>
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold transition group-hover:translate-x-0.5"
            aria-hidden="true"
          >
            →
          </span>
        </Link>

        {/* 2. Rehearse the Counter */}
        <Link
          href="/rehearse"
          className="group flex min-h-22 w-full items-center justify-between gap-4 rounded-2xl border-2 border-emerald-700/30 bg-white p-5 shadow-xs transition hover:border-emerald-700/60 active:scale-[0.99]"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                {t.home.readyBadge}
              </span>
            </div>
            <p className="text-base font-bold text-slate-900">
              {t.home.rehearseTitle}
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              {t.home.rehearseDesc}
            </p>
          </div>
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-800 transition group-hover:translate-x-0.5"
            aria-hidden="true"
          >
            →
          </span>
        </Link>

        {/* 3. Counter Pass (Offline) */}
        <Link
          href="/pass"
          className="group flex min-h-22 w-full items-center justify-between gap-4 rounded-2xl border-2 border-emerald-700/30 bg-white p-5 shadow-xs transition hover:border-emerald-700/60 active:scale-[0.99]"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                {t.home.readyBadge}
              </span>
            </div>
            <p className="text-base font-bold text-slate-900">
              {t.home.passTitle}
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              {t.home.passDesc}
            </p>
          </div>
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-800 transition group-hover:translate-x-0.5"
            aria-hidden="true"
          >
            →
          </span>
        </Link>
      </section>

      {/* Secondary Should-Tier Helper Cards */}
      <section aria-labelledby="should-actions-heading" className="space-y-2.5">
        <h2
          id="should-actions-heading"
          className="px-1 text-xs font-bold uppercase tracking-wide text-slate-500"
        >
          {t.home.shouldHeading}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/decode"
            className="flex min-h-28 flex-col justify-between rounded-2xl border-2 border-emerald-700/30 bg-white p-4 shadow-xs transition hover:border-emerald-700/60"
          >
            <div className="space-y-1.5">
              <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                {t.home.readyBadge}
              </span>
              <p className="text-sm font-bold text-slate-900">
                {t.home.decodeTitle}
              </p>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-slate-600">
              {t.home.decodeDesc}
            </p>
          </Link>

          <Link
            href="/gazette"
            className="flex min-h-28 flex-col justify-between rounded-2xl border-2 border-emerald-700/30 bg-white p-4 shadow-xs transition hover:border-emerald-700/60"
          >
            <div className="space-y-1.5">
              <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                {t.home.readyBadge}
              </span>
              <p className="text-sm font-bold text-slate-900">
                {t.home.gazetteTitle}
              </p>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-slate-600">
              {t.home.gazetteDesc}
            </p>
          </Link>
        </div>
      </section>

      {/* Grounded Service Pack Metadata Card */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900">
          {t.home.packMetaTitle}
        </h2>
        <p className="mt-0.5 text-xs font-medium text-emerald-800">
          {activePack.titles[language] || activePack.titles.en}
        </p>

        <dl className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
            <dt className="text-slate-600">{t.home.docsNeededLabel}</dt>
            <dd className="font-semibold text-slate-900">
              {activePack.required_documents.length}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
            <dt className="shrink-0 text-slate-600">{t.home.feeLabel}</dt>
            <dd className="text-right font-medium text-slate-800">
              {activePack.fee_note || activePack.fees || t.confirmAtCounter}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
            <dt className="shrink-0 text-slate-600">{t.home.counterLabel}</dt>
            <dd className="text-right font-medium text-slate-800">
              {activePack.counter_number || t.confirmAtCounter}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
            <dt className="text-slate-600">{t.home.verifiedLabel}</dt>
            <dd className="font-mono text-[11px] font-medium text-slate-800">
              {activePack.last_verified || t.confirmAtCounter}
            </dd>
          </div>
          {activePack.source_url && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
              <dt className="text-slate-600">{t.home.sourceLabel}</dt>
              <dd>
                <a
                  href={activePack.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-emerald-800 underline underline-offset-2"
                >
                  {activePack.source_url.replace(/^https?:\/\//, "")}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </section>
    </div>
  );
}
