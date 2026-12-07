/* Counter Buddy Offline PWA Service Worker
 * Caches the app shell, Next.js static bundles, self-hosted Noto Sans Sinhala/Tamil fonts,
 * and public GET /api/packs JSON so Counter Pass loads reliably in Airplane Mode.
 * Privacy rule: NEVER caches POST/PUT uploads (images or audio stay strictly in memory).
 */

const SHELL_CACHE = "counter-buddy-shell-v1";
const ASSET_CACHE = "counter-buddy-assets-v1";
const PACK_CACHE = "counter-buddy-packs-v1";

const PRECACHE_ROUTES = [
  "/",
  "/pass",
  "/scan",
  "/rehearse",
  "/decode",
  "/gazette",
  "/manifest.webmanifest",
  "/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_ROUTES.map((route) =>
            fetch(route, { cache: "no-cache" }).then((response) => {
              if (response.ok) {
                return cache.put(route, response);
              }
              return undefined;
            }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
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
            void caches.open(PACK_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          throw new Error("Offline and pack not in cache");
        }),
    );
    return;
  }

  // Only cache same-origin requests beyond /api/packs
  if (url.origin !== self.location.origin) {
    return;
  }

  // Skip Next.js HMR / webpack / turbopack dev streams
  if (
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.pathname.includes("hot-update")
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
        const cached = await cache.match(request);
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

  // 3. Page navigations & Next.js RSC route payloads: Network-first with instant offline cache fallback
  const isNavigation = request.mode === "navigate";
  const isRscRequest =
    request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");

  if (isNavigation || isRscRequest) {
    const cacheKey = isNavigation ? url.pathname : request;
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches
              .open(SHELL_CACHE)
              .then((cache) => cache.put(cacheKey, copy));
          }
          return response;
        })
        .catch(async () => {
          const shellCache = await caches.open(SHELL_CACHE);
          const exact = await shellCache.match(cacheKey);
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
