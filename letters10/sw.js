// Letters10 service worker: network first, cache as the offline copy.
// The Cache Storage is shared by every app on this origin, so the cache name
// carries the "letters10-" prefix and the cleanup only touches that prefix.
const CACHE_PREFIX = "letters10-shell-";
const CACHE_NAME = `${CACHE_PREFIX}__BUILD_ID__`;
const SHELL = ["./", "./index.html", "./app/", "./app/index.html", "./app/app.js", "./app2/", "./app2/index.html", "./style.css", "./config.js", "./data.js", "./engine.js", "./games.js", "./content.js", "./names.js", "./names-data.js", "./hub.js", "./manifest.json", "./fonts/poppins-800.woff2", "./fonts/poppins-600.woff2", "./icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const u = new URL(request.url);
  // Only this app's own files. Supabase and the domain registry always go to the network.
  if (request.method !== "GET" || u.origin !== self.location.origin || !u.pathname.includes("/letters10/")) return;
  event.respondWith(
    fetch(request)
      .then(async (r) => { if (r && r.ok) (await caches.open(CACHE_NAME)).put(request, r.clone()); return r; })
      .catch(async () => (await caches.match(request, { ignoreSearch: true })) || new Response("Offline", { status: 503 }))
  );
});
