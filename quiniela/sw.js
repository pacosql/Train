// Service worker de "Quiniela". El Cache Storage es compartido por todo el
// origen github.io, así que la caché lleva el prefijo "quiniela-" y el
// cleanup solo toca cachés con ese prefijo.
// Red primero (la app y data.json cambian cada jornada); la caché solo
// sirve cuando no hay conexión.
const CACHE_PREFIX = "quiniela-shell-";
const CACHE_NAME = `${CACHE_PREFIX}__BUILD_ID__`;
const SHELL = ["./", "./index.html", "./manifest.json", "./config.js", "./data.json", "./icons/icon-192.png", "./icons/icon-512.png"];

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
  // Nunca cachear Supabase ni terceros.
  if (u.origin !== self.location.origin || !u.pathname.includes("/quiniela/")) return;
  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(request, { ignoreSearch: true })) || new Response("Sin conexión", { status: 503 });
      })
  );
});
