// Service worker: sirve el shell de la app desde caché AL INSTANTE y
// comprueba por detrás si hay versión nueva (stale-while-revalidate).
//
// Historia: "caché primero" dejaba versiones viejas colgadas; "red
// primero" (lo anterior) obligaba a esperar a la red en cada apertura —
// en el wifi del gimnasio, segundos en blanco. Esto da lo mejor de las
// dos: abre al momento con lo que hay, y si el index.html del servidor
// es distinto, avisa a la página (mensaje "new-version") para recargar.
//
// Este repo aloja varias apps en subcarpetas; el Cache Storage es
// compartido por todo el origen, así que el nombre de caché lleva el
// prefijo "ortografia10-" y el cleanup solo toca cachés con ese prefijo.
const CACHE_PREFIX = "ortografia10-shell-";
const CACHE_NAME = `${CACHE_PREFIX}__BUILD_ID__`;
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./config.js",
  "./app.js",
  "./silabas.js",
  "./nota.js",
  "./ideas.js",
  "./ideas2.js",
  "./frases.js", "./frases-motor.js", "./refranes.js", "./impacto.js",
  "./citas.js",
  "./citas2.js",
  "./juegos.js",
  "./juegos.css",
  "./juegos2.js",
  "./juegos3.js",
  "./juegos4.js",
  "./juegos5.js",
  "./frases4.js",
  "./vendor/matter.min.js",
  "./ejercicios2.js",
  "./seguimiento.js",
  "./notas.js",
  "./datos.json",
  "./fonts/poppins-800.woff2",
  "./fonts/poppins-600.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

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

function isShell(request) {
  const u = new URL(request.url);
  return u.origin === self.location.origin && u.pathname.includes("/ortografia10/");
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  // Nunca cachear Supabase ni scripts de terceros: datos siempre frescos.
  if (!isShell(request)) return;
  // Datos pedidos expresamente sin caché (panel de seguimiento): directos a la red.
  if (new URL(request.url).search.includes("fresco=")) return;

  // La página (index.html) va con red primero: así nunca se queda una
  // versión vieja de la cabecera con un app.js nuevo. Sin red, la de caché.
  if (request.mode === "navigate") {
    event.respondWith(
      // «no-cache»: se pregunta siempre al servidor si la página ha cambiado
      // (GitHub Pages deja guardarla 10 minutos y se abría la versión anterior).
      fetch(request, { cache: "no-cache" }).catch(() => fetch(request)).then(async (r) => { if (r && r.ok) (await caches.open(CACHE_NAME)).put(request, r.clone()); return r; })
        .catch(async () => (await caches.match(request, { ignoreSearch: true })) || new Response("Sin conexión", { status: 503 }))
    );
    return;
  }
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Con ?v=<build> (app.js, nota.js) solo vale la copia de ESA versión:
      // así una página nueva nunca recibe el script viejo de la caché.
      const versionado = new URL(request.url).search.includes("v=");
      const cached = await cache.match(request, { ignoreSearch: !versionado });
      const network = fetch(request)
        .then(async (response) => {
          if (!response || !response.ok) return response;
          const fresh = response.clone();
          // ¿Ha cambiado el index? Comparar con lo que había antes de
          // sobrescribir la caché, y avisar a las pestañas abiertas.
          if (cached && /\/(index\.html)?$/.test(new URL(request.url).pathname)) {
            const [a, b] = await Promise.all([cached.clone().text(), fresh.clone().text()]);
            if (a !== b) {
              const clients = await self.clients.matchAll({ type: "window" });
              clients.forEach((c) => c.postMessage({ type: "new-version" }));
            }
          }
          await cache.put(request, fresh);
          return response;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      return (await network) || (await cache.match(request, { ignoreSearch: true })) || new Response("Sin conexión", { status: 503 });
    })
  );
});
