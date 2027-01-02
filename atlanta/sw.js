// Atlanta: service worker. Solo toca cachés cuyo nombre empieza por "atlanta-".
const BUILD = "__BUILD_ID__";
const CACHE_NAME = "atlanta-shell-" + BUILD;
const SHELL = ["./", "./index.html", "./manifest.json", "./config.js", "./datos.json", "./fonts/fraunces-normal.woff2", "./fonts/inter-normal.woff2", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("atlanta-") && k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero la red (para ver siempre la última versión); sin conexión, la copia guardada.
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (!url.pathname.startsWith(new URL("./", location.href).pathname)) return; // otra app del sitio
  e.respondWith((async () => {
    const c = await caches.open(CACHE_NAME);
    try {
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone()).catch(() => {});
      return r;
    } catch (err) {
      return (await c.match(req, { ignoreSearch: true })) || (req.mode === "navigate" && (await c.match("./index.html"))) || Response.error();
    }
  })());
});
