const CACHE_NAME = "sautilink-router-v6-provider-logos-global-20261201-r2";
const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.json",
  "/manifest.json?v=20261017-1",
  "/assets/brand/system.css",
  "/assets/app.css",
  "/assets/app.css?v=20261201-2",
  "/assets/public-select.css",
  "/assets/public-select.css?v=20261019-1",
  "/assets/public-select.js",
  "/assets/public-select.js?v=20261019-1",
  "/assets/app.js",
  "/assets/app.js?v=20261201-2",
  "/assets/public-icons/icons.css",
  "/assets/public-icons/icons.css?v=20261019-1",
  "/assets/public-icons/icons.js",
  "/assets/public-icons/icons.js?v=20261019-1",
  "/assets/public-icons/adapter.js",
  "/assets/public-icons/adapter.js?v=20261019-1",
  "/assets/router-theme.js?v=20261017-1",
  "/assets/router-setup-hero.webp",
  "/assets/router-setup-hero-768.webp",
  "/assets/router-catalog.json",
  "/assets/providers/zuku-202612.png",
  "/assets/providers/liquid-202612.png",
  "/assets/providers/mtn-202612.png",
  "/assets/providers/orange-202612.png",
  "/assets/providers/safaricom-202612.png",
  "/assets/providers/airtel-202612.png",
  "/assets/providers/vodacom-202612.png",
  "/assets/providers/yas-202612.png",
  "/assets/providers/ttcl-202612.png",
  "/assets/providers/halotel-202612.png",
  "/assets/icons/router-logo.png",
  "/assets/icons/router-icon-192.png",
  "/assets/icons/router-icon-512.png",
  "/assets/icons/router-icon-maskable-512.png",
  "/assets/icons/apple-touch-icon.png",
  "/assets/icons/favicon.ico",
  "/assets/fonts/inter/InterVariable.woff2",
  "/assets/fonts/inter/InterVariable-Italic.woff2"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== "GET" || requestUrl.pathname.startsWith("/api/")) return;

  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => caches.match("/index.html")));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fresh = fetch(event.request)
        .then((response) => {
          if (response.ok && requestUrl.origin === self.location.origin) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
