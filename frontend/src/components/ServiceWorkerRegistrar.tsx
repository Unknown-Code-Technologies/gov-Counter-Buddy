"use client";

import { useEffect } from "react";
import { useApp } from "@/context/AppContext";

export default function ServiceWorkerRegistrar() {
  const { setSwCacheState } = useApp();

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    // Mobile browsers restrict Service Workers to HTTPS or localhost/127.0.0.1
    if (!window.isSecureContext) {
      queueMicrotask(() => {
        setSwCacheState("insecure_origin");
      });
      return;
    }

    if (!("serviceWorker" in navigator)) {
      queueMicrotask(() => {
        setSwCacheState("unsupported");
      });
      return;
    }

    let cancelled = false;

    const handleMessage = (event: MessageEvent) => {
      if (!cancelled && event.data?.type === "OFFLINE_PASS_READY") {
        setSwCacheState("ready");
      }
    };

    navigator.serviceWorker.addEventListener("message", handleMessage);

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        const readyReg = await navigator.serviceWorker.ready;
        if (cancelled) return;

        setSwCacheState("ready");

        if (navigator.onLine) {
          readyReg.active?.postMessage({ type: "WARM_OFFLINE_PASS" });
          void registration.update().catch(() => {
            // Ignore update check failure when offline
          });
        }
      } catch {
        if (!cancelled) {
          setSwCacheState("unsupported");
        }
      }
    };

    void register();

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener("message", handleMessage);
    };
  }, [setSwCacheState]);

  return null;
}
