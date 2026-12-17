import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex flex-col items-center rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-xs">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="Counter Buddy"
        width={56}
        height={56}
        className="h-14 w-14 rounded-2xl shadow-xs"
      />
      <p className="mt-3 rounded-full bg-emerald-50 px-3 py-0.5 font-mono text-xs font-bold text-emerald-900">
        404
      </p>
      <h1 className="mt-2.5 text-lg font-extrabold tracking-tight text-slate-900">
        Page not found
      </h1>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">
        This page doesn&apos;t exist. Head back to Counter Buddy to scan your
        documents, rehearse, or open your offline Counter Pass.
      </p>
      <Link
        href="/"
        className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-900"
      >
        Back to Home
      </Link>
    </section>
  );
}
