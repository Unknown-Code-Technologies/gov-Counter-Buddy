"use client";

export function PageSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 animate-pulse"
      role="status"
      aria-label="Loading"
    >
      {/* Hero / Intro Card Skeleton */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-2xs">
        <div className="h-3.5 w-2/3 rounded-full bg-stone-200" />
        <div className="mt-3 h-3 w-1/3 rounded-full bg-stone-100" />
        <div className="mt-2 h-11 w-full rounded-xl bg-stone-100" />
      </div>

      {/* Primary Action Card Skeleton */}
      <div className="space-y-3">
        <div className="ml-1 h-3 w-24 rounded-full bg-stone-200" />
        <div className="h-24 w-full rounded-2xl bg-emerald-900/15" />
        <div className="h-20 w-full rounded-2xl border border-stone-200/80 bg-white p-4">
          <div className="h-4 w-1/2 rounded-full bg-stone-200" />
          <div className="mt-2.5 h-3 w-5/6 rounded-full bg-stone-100" />
        </div>
        <div className="h-20 w-full rounded-2xl border border-stone-200/80 bg-white p-4">
          <div className="h-4 w-2/5 rounded-full bg-stone-200" />
          <div className="mt-2.5 h-3 w-3/4 rounded-full bg-stone-100" />
        </div>
      </div>

      {/* Secondary 2-Column Grid Skeleton */}
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 rounded-2xl border border-stone-200/80 bg-white p-4">
          <div className="h-4 w-3/4 rounded-full bg-stone-200" />
          <div className="mt-3 h-3 w-full rounded-full bg-stone-100" />
        </div>
        <div className="h-24 rounded-2xl border border-stone-200/80 bg-white p-4">
          <div className="h-4 w-3/4 rounded-full bg-stone-200" />
          <div className="mt-3 h-3 w-full rounded-full bg-stone-100" />
        </div>
      </div>
    </div>
  );
}

export function ResultCardSkeleton({ label }: { label?: string }) {
  return (
    <section
      aria-busy="true"
      aria-live="polite"
      className="space-y-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-2xs animate-pulse"
    >
      <div className="rounded-xl bg-emerald-900/10 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-1/2 rounded-full bg-emerald-900/20" />
          <div className="h-5 w-14 rounded-full bg-emerald-900/15" />
        </div>
        <div className="mt-3 h-3 w-full rounded-full bg-emerald-900/15" />
        <div className="mt-2 h-3 w-4/5 rounded-full bg-emerald-900/15" />
      </div>

      <div className="space-y-2.5">
        <div className="rounded-xl border border-stone-200/70 bg-stone-50 p-3.5">
          <div className="h-3.5 w-1/3 rounded-full bg-stone-200" />
          <div className="mt-2 h-3 w-full rounded-full bg-stone-200/70" />
        </div>
        <div className="rounded-xl border border-stone-200/70 bg-stone-50 p-3.5">
          <div className="h-3.5 w-2/5 rounded-full bg-stone-200" />
          <div className="mt-2 h-3 w-5/6 rounded-full bg-stone-200/70" />
        </div>
      </div>

      {label && (
        <p className="text-center text-xs font-medium text-slate-500">
          {label}
        </p>
      )}
    </section>
  );
}
