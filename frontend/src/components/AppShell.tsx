"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_OPTIONS, UI_COPY } from "@/lib/i18n";

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.25 : 1.9}
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 10.75 12 3l9 7.75M5.25 9.5V20a1 1 0 0 0 1 1H10v-5.25a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V21h3.75a1 1 0 0 0 1-1V9.5"
      />
    </svg>
  );
}

function ScanIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.25 : 1.9}
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"
      />
      <rect x="7.5" y="7.5" width="9" height="9" rx="1.5" />
    </svg>
  );
}

function MicIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.25 : 1.9}
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-3.5 0h7"
      />
    </svg>
  );
}

function PassIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.25 : 1.9}
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m8.5 12 2.25 2.25L15.5 9.5"
      />
    </svg>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    language,
    setLanguage,
    backendStatus,
    forceMockMode,
    setForceMockMode,
    isUsingMock,
  } = useApp();

  const t = UI_COPY[language];

  const navItems = [
    { href: "/", label: t.nav.home, icon: HomeIcon },
    { href: "/scan", label: t.nav.scan, icon: ScanIcon },
    { href: "/rehearse", label: t.nav.rehearse, icon: MicIcon },
    { href: "/pass", label: t.nav.pass, icon: PassIcon },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900">
      {/* Sticky Top Header with Brand + Trilingual Toggle */}
      <header className="sticky top-0 z-30 border-b border-emerald-950/10 bg-emerald-900 text-white shadow-sm">
        <div className="mx-auto w-full max-w-md px-4 pb-3 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-sm font-extrabold text-emerald-950 shadow-xs">
                CB
              </span>
              <div>
                <p className="text-base font-bold leading-tight tracking-tight">
                  {t.appName}
                </p>
                <p className="text-[11px] leading-tight text-emerald-100/90">
                  Sri Lanka Counter Coach
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setForceMockMode(!forceMockMode)}
              title={
                isUsingMock ? t.home.modeToggleToLive : t.home.modeToggleToMock
              }
              className={`inline-flex min-h-9 cursor-pointer touch-manipulation select-none items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                backendStatus === "checking"
                  ? "bg-emerald-800 text-emerald-100"
                  : isUsingMock
                    ? "bg-amber-400/20 text-amber-200 ring-1 ring-amber-300/40"
                    : "bg-emerald-700/90 text-emerald-50 ring-1 ring-emerald-400/40"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === "checking"
                    ? "bg-amber-300 animate-pulse"
                    : isUsingMock
                      ? "bg-amber-300"
                      : "bg-emerald-300"
                }`}
              />
              {backendStatus === "checking"
                ? t.checkingBadge
                : isUsingMock
                  ? t.mockBadge
                  : t.liveBadge}
            </button>
          </div>

          {/* Large Trilingual Toggle (Sinhala / Tamil / English) */}
          <div
            className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-emerald-950/45 p-1"
            role="group"
            aria-label="Language switcher"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  aria-pressed={active}
                  data-lang={opt.code}
                  className={`min-h-11 cursor-pointer touch-manipulation select-none rounded-lg px-2 py-2 text-sm font-semibold transition active:scale-[0.98] ${
                    active
                      ? "bg-white text-emerald-950 shadow-sm"
                      : "text-emerald-100 hover:bg-emerald-800/70"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Mobile-First Content Area */}
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pb-28 pt-5">
        {children}

        {/* Responsible AI Footer */}
        <footer className="mt-2 rounded-2xl border border-stone-200 bg-white/80 p-3.5 text-center text-xs leading-relaxed text-slate-600">
          {t.disclaimer}
        </footer>
      </main>

      {/* Fixed Bottom Mobile Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 backdrop-blur"
      >
        <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1 px-2 py-2">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`flex min-h-14 touch-manipulation select-none flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-50 text-emerald-900"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <Icon active={active} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
