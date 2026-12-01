const CACHE_NAME = "sautilink-router-v7-provider-visibility-20261201-r2";
const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.json",
  "/manifest.json?v=20261017-1",
  "/assets/brand/system.css",
  "/assets/app.css?v=20261201-4",
  "/assets/public-select.css",
  "/assets/public-select.css?v=20261019-1",
  "/assets/public-select.js",
  "/assets/public-select.js?v=20261019-1",
  "/assets/app.js?v=20261201-4",
  "/assets/public-icons/icons.css",
  "/assets/public-icons/icons.css?v=20261019-1",
  "/assets/public-icons/icons.js",
  "/assets/public-icons/icons.js?v=20261019-1",
  "/assets/public-icons/adapter.js",
  "/assets/public-icons/adapter.js?v=20261019-1",
  "/assets/router-theme.js?v=20261017-1",
  "/assets/router-setup-hero.webp",
  "/assets/router-setup-hero-768.webp",
  "/assets/router-catalog.json?v=20261201-4",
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


self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    cache.addAll(APP_SHELL.map(url => new Request(new URL(url, self.location.origin), {cache:"reload"})))
  ).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME && key.startsWith("sautilink-router-")).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  const dynamic = event.request.mode === "navigate" || url.pathname === "/assets/router-catalog.json";
  if (dynamic) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(event.request, {cache:"no-store"});
        if (!response.ok) throw Error("Unavailable");
        await cache.put(event.request, response.clone());
        return response;
      } catch {
        return (await cache.match(event.request)) || (await cache.match(event.request.mode === "navigate" ? "/index.html" : "/assets/router-catalog.json?v=20261201-4")) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response.ok) await cache.put(event.request, response.clone());
    return response;
  })());
});
