// London trip guide: service worker. Only touches caches whose name starts with "london-".
const BUILD = "__BUILD_ID__";
const SHELL_CACHE = "london-shell-" + BUILD;
const AUDIO = "london-audio-v1"; // filled from the page by "Download everything"
const IMG = "london-img-v1";     // photos and map tiles, filled by the download and as you browse
const SHELL = ["./", "./index.html", "./manifest.json", "./config.js", "./content.json", "./hamlet.json", "./vendor/leaflet.js", "./vendor/leaflet.css",
  "./vendor/images/marker-icon.png",
  "./fonts/fraunces-normal.woff2", "./fonts/fraunces-italic.woff2", "./fonts/inter-normal.woff2", "./icons/icon-192.png", "./icons/icon-512.png"];
const IMG_HOSTS = /(^|\.)(upload\.wikimedia\.org|i\.ytimg\.com|basemaps\.cartocdn\.com)$/;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL_CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("london-shell-") && k !== SHELL_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Audio saved for offline is stored whole; players ask for byte ranges, so cut the piece they want.
async function audio(req) {
  const hit = await (await caches.open(AUDIO)).match(req.url);
  if (!hit) return fetch(req);
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  if (!range) return hit;
  const buf = await hit.arrayBuffer(), total = buf.byteLength;
  let start = range[1] === "" ? Math.max(0, total - Number(range[2])) : Number(range[1]);
  let end = range[1] === "" || range[2] === "" ? total - 1 : Math.min(Number(range[2]), total - 1);
  if (start >= total) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + total } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${total}` } });
}
async function image(req) {
  const c = await caches.open(IMG), hit = await c.match(req.url);
  if (hit) return hit;
  try {
    const r = await fetch(req.url, { mode: "cors", credentials: "omit" });
    if (r.ok) c.put(req.url, r.clone()).catch(() => {});
    return r;
  } catch (e) { return fetch(req); }
}
async function shell(req) {
  const c = await caches.open(SHELL_CACHE);
  try {
    const r = await fetch(req);
    if (r.ok) c.put(req, r.clone()).catch(() => {});
    return r;
  } catch (e) {
    return (await c.match(req, { ignoreSearch: true })) || (req.mode === "navigate" && (await c.match("./index.html"))) || Response.error();
  }
}
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    if (!url.pathname.startsWith(new URL("./", location.href).pathname)) return; // another app of this site
    e.respondWith(url.pathname.endsWith(".mp3") ? audio(req) : shell(req));
  } else if (IMG_HOSTS.test(url.hostname)) e.respondWith(image(req));
});
