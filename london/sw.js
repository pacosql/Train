// Service worker for the London guide. The Cache Storage is shared by every
// app on this origin, so the cache name carries the "london-" prefix and the
// cleanup only touches caches with that prefix.
const CACHE_PREFIX = "london-shell-";
const CACHE_NAME = `${CACHE_PREFIX}__BUILD_ID__`;
const SHELL = ["./", "./index.html", "./manifest.json", "./config.js", "./content.json", "./vendor/leaflet.js", "./vendor/leaflet.css",
  "./fonts/atkinson-400.woff2", "./fonts/atkinson-700.woff2", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const u = new URL(request.url);
  // Only this app's own files: never Supabase, map tiles, YouTube stills or audio (range requests).
  if (u.origin !== self.location.origin || !u.pathname.includes("/london/") || u.pathname.endsWith(".mp3")) return;

  // Page and content: network first (always the latest version when online), cache as offline fallback.
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 6000);
        const res = await fetch(request, { cache: "no-store", signal: ctl.signal });
        clearTimeout(t);
        if (res && res.ok) { cache.put(request, res.clone()); return res; }
        throw new Error("bad");
      } catch {
        return (await cache.match(request, { ignoreSearch: true })) || new Response("Offline", { status: 503 });
      }
    })
  );
});
