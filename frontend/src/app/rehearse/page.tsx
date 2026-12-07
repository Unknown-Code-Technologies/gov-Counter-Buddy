import { Suspense } from "react";
import RehearseScreen from "@/components/RehearseScreen";

export default function RehearsePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-stone-200 bg-white p-5 text-xs text-slate-600">
          Loading rehearsal coach...
        </div>
      }
    >
      <RehearseScreen />
    </Suspense>
  );
}
