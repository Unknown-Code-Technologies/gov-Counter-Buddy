"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let cancelled = false;

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        await navigator.serviceWorker.ready;
        if (cancelled) return;

        // Warm core offline routes so Counter Pass loads in Airplane Mode even before visiting /pass
        if (navigator.onLine) {
          void Promise.allSettled([
            fetch("/pass", { credentials: "same-origin" }),
            fetch("/", { credentials: "same-origin" }),
          ]);
        }

        void registration.update().catch(() => {
          // Ignore update check failure when already in Airplane Mode
        });
      } catch {
        // Ignore service worker registration errors in unsupported contexts
      }
    };

    void register();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
