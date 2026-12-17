/* Counter Buddy Offline PWA Service Worker (v2)
 * Precaches app shell HTML AND every referenced /_next/static/* JS/CSS/woff2 font chunk,
 * normalizes Next.js RSC route payloads by pathname so client navigations work offline,
 * and caches public GET /api/packs JSON so Counter Pass loads reliably in Airplane Mode.
 * Privacy rule: NEVER caches non-GET requests (user photos and audio stay strictly in memory).
 */

const SHELL_CACHE = "counter-buddy-shell-v3";
const ASSET_CACHE = "counter-buddy-assets-v3";
const PACK_CACHE = "counter-buddy-packs-v3";

const PRECACHE_ROUTES = [
  "/",
  "/pass",
  "/scan",
  "/rehearse",
  "/decode",
  "/gazette",
  "/manifest.webmanifest",
  "/logo.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/apple-touch-icon.png",
];

const NEXT_STATIC_URL_RE = /(?:src|href)="(\/_next\/static\/[^"<>]+)"/g;

async function warmOfflineShellAndAssets() {
  const shellCache = await caches.open(SHELL_CACHE);
  const assetCache = await caches.open(ASSET_CACHE);
  const discoveredAssets = new Set();

  await Promise.allSettled(
    PRECACHE_ROUTES.map(async (route) => {
      const response = await fetch(route, { cache: "no-cache" });
      if (!response.ok) return;

      await shellCache.put(route, response.clone());

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("text/html")) {
        const html = await response.text();
        let match;
        NEXT_STATIC_URL_RE.lastIndex = 0;
        while ((match = NEXT_STATIC_URL_RE.exec(html)) !== null) {
          const assetPath = match[1].replace(/&amp;/g, "&");
          discoveredAssets.add(assetPath);
        }
      }
    }),
  );

  if (discoveredAssets.size > 0) {
    await Promise.allSettled(
      Array.from(discoveredAssets).map(async (assetUrl) => {
        const existing = await assetCache.match(assetUrl);
        if (existing) return;
        const assetRes = await fetch(assetUrl, { cache: "force-cache" });
        if (assetRes.ok) {
          await assetCache.put(assetUrl, assetRes);
        }
      }),
    );
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    warmOfflineShellAndAssets().then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const allowed = new Set([SHELL_CACHE, ASSET_CACHE, PACK_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !allowed.has(key))
            .map((staleKey) => caches.delete(staleKey)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "WARM_OFFLINE_PASS") {
    event.waitUntil(
      warmOfflineShellAndAssets().then(() => {
        if (event.source && "postMessage" in event.source) {
          event.source.postMessage({ type: "OFFLINE_PASS_READY" });
        }
      }),
    );
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Never intercept non-GET requests (user document photos and audio must never touch disk cache)
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // 1. Public Service Pack metadata (GET /api/packs and /api/packs/{id}): Network-first, cache fallback
  if (url.pathname === "/api/packs" || url.pathname.startsWith("/api/packs/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches
              .open(PACK_CACHE)
              .then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        })
        .catch(async () => {
          const packCache = await caches.open(PACK_CACHE);
          const cached =
            (await packCache.match(url.pathname)) ||
            (await packCache.match(request));
          if (cached) return cached;
          return new Response(
            JSON.stringify({
              error: { code: "OFFLINE", message: "Device is offline." },
            }),
            {
              status: 503,
              headers: { "Content-Type": "application/json" },
            },
          );
        }),
    );
    return;
  }

  // Only cache same-origin requests beyond /api/packs
  if (url.origin !== self.location.origin) {
    return;
  }

  // Skip Next.js HMR / dev streams and /api/health checks
  if (
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.pathname.includes("hot-update") ||
    url.pathname.startsWith("/__nextjs") ||
    url.pathname === "/api/health"
  ) {
    return;
  }

  // 2. Static assets (JS chunks, CSS, self-hosted Noto Sans Sinhala/Tamil woff2 fonts, icons): Cache-first with background refresh
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.endsWith(".woff2") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".ico") ||
    url.pathname.endsWith(".webmanifest")
  ) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached =
          (await cache.match(request)) || (await cache.match(url.pathname));
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) {
              void cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          void networkFetch;
          return cached;
        }
        const fresh = await networkFetch;
        if (fresh) return fresh;
        return new Response("Offline asset unavailable", { status: 503 });
      }),
    );
    return;
  }

  // 3. Page navigations & Next.js RSC route payloads: Network-first with normalized pathname cache fallback
  const isNavigation = request.mode === "navigate";
  const isRscRequest =
    request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");

  if (isNavigation || isRscRequest) {
    const normalizedKey = isNavigation
      ? url.pathname
      : `${url.pathname}::rsc`;

    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches
              .open(SHELL_CACHE)
              .then((cache) => cache.put(normalizedKey, copy));
          }
          return response;
        })
        .catch(async () => {
          const shellCache = await caches.open(SHELL_CACHE);
          const exact =
            (await shellCache.match(normalizedKey)) ||
            (await shellCache.match(request));
          if (exact) return exact;

          if (isNavigation) {
            const passFallback = await shellCache.match("/pass");
            if (passFallback) return passFallback;
            const rootFallback = await shellCache.match("/");
            if (rootFallback) return rootFallback;
          }
          return new Response("Offline", { status: 503 });
        }),
    );
  }
});
