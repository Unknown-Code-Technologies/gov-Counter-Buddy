"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      role="alert"
      className="flex flex-col items-center rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xs"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="Counter Buddy"
        width={56}
        height={56}
        className="h-14 w-14 rounded-2xl shadow-xs"
      />
      <h1 className="mt-4 text-lg font-extrabold tracking-tight text-slate-900">
        Something went wrong
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
        We hit an unexpected issue loading this screen. Your offline Counter Pass
        and saved language are safe.
      </p>
      <div className="mt-5 flex w-full flex-col gap-2">
        <button
          type="button"
          onClick={() => reset()}
          className="flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-900 active:scale-[0.985]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="flex min-h-11 w-full items-center justify-center rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-100"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
