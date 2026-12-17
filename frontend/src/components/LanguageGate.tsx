"use client";

import { useApp } from "@/context/AppContext";
import type { Language } from "@/lib/types";

const CHOICES: {
  code: Language;
  nativeLabel: string;
  subtitle: string;
}[] = [
  {
    code: "si",
    nativeLabel: "සිංහල",
    subtitle: "සිංහලෙන් ඉදිරියට යන්න",
  },
  {
    code: "ta",
    nativeLabel: "தமிழ்",
    subtitle: "தமிழில் தொடரவும்",
  },
  {
    code: "en",
    nativeLabel: "English",
    subtitle: "Continue in English",
  },
];

export default function LanguageGate() {
  const { setLanguage } = useApp();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-5 py-10 text-slate-900">
      <div className="w-full max-w-sm space-y-7">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Counter Buddy"
            width={72}
            height={72}
            className="h-18 w-18 rounded-2xl shadow-sm"
          />
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-emerald-950">
            Counter Buddy
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-600">
            ආයුබෝවන් · வணக்கம் · Welcome
          </p>
        </div>

        {/* Language Picker Cards */}
        <div className="space-y-2.5" role="group" aria-label="Choose your language">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
            භාෂාව තෝරන්න · மொழியைத் தேர்ந்தெடுக்கவும் · Choose language
          </p>

          {CHOICES.map((choice) => (
            <button
              key={choice.code}
              type="button"
              onClick={() => setLanguage(choice.code)}
              className="group flex min-h-18 w-full cursor-pointer touch-manipulation items-center justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white px-5 py-4 text-left shadow-2xs transition hover:border-emerald-700/60 hover:bg-emerald-50/40 active:scale-[0.985]"
            >
              <div>
                <p className="text-lg font-bold tracking-tight text-slate-900">
                  {choice.nativeLabel}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {choice.subtitle}
                </p>
              </div>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-base font-bold text-emerald-800 transition group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                →
              </span>
            </button>
          ))}
        </div>

        <p className="text-center text-[11px] leading-relaxed text-slate-500">
          You can switch languages anytime from the top bar.
        </p>
      </div>
    </div>
  );
}
