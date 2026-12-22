// Archivos listos para subir a la cuenta real: imágenes PNG, vídeo y PDF en la medida
// exacta de cada formato. Cada lámina se dibuja con el mismo HTML que se ve en pantalla
// (SVG con foreignObject sobre un lienzo), así que lo descargado es idéntico a la maqueta.
import { pieza, ajustar, dur } from "./laminas.js?v=__BUILD_ID__";
import { DESTINOS } from "./formatos.js?v=__BUILD_ID__";

const SANS = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", Roboto, Arial, sans-serif';
let cssListo = null;
const b64 = (buf) => { let s = ""; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
function css() {
  return (cssListo ||= (async () => {
    const [hoja, f8, f6] = await Promise.all([
      fetch(new URL("./laminas.css?v=__BUILD_ID__", import.meta.url)).then((r) => r.text()),
      ...["800", "600"].map((p) => fetch(new URL(`../fonts/poppins-${p}.woff2`, import.meta.url)).then((r) => r.arrayBuffer()).then(b64)),
    ]);
    // dentro de la imagen no hay contenedor que medir: cada cqw pasa a ser una centésima del ancho de la lámina
    return `@font-face{font-family:"P10";src:url(data:font/woff2;base64,${f8}) format("woff2");font-weight:800}
      @font-face{font-family:"P10";src:url(data:font/woff2;base64,${f6}) format("woff2");font-weight:600}
      *{box-sizing:border-box} .raiz{--sans:${SANS};font-family:${SANS};line-height:1.45;color:#000;margin:0}
      ${hoja.replace(/(-?[\d.]+)cqw/g, "calc($1 * var(--u))")}`;
  })());
}
// Monta la lámina fuera de la vista, a tamaño real, para medirla y ajustarla.
function montar(html, W) {
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:-30000px;top:0;width:${W}px;line-height:1.45;font-family:${SANS};pointer-events:none`;
  host.innerHTML = html; document.body.appendChild(host);
  ajustar(host);
  host.querySelectorAll(".lam").forEach((l) => l.style.setProperty("--u", l.clientWidth / 100 + "px"));
  return host;
}
async function foto(host, W, H) {
  const xml = new XMLSerializer().serializeToString(host.firstElementChild);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" class="raiz" style="width:${W}px;height:${H}px"><style>${(await css()).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</style>${xml}</div></foreignObject></svg>`;
  const img = new Image();
  await new Promise((ok, mal) => { img.onload = ok; img.onerror = () => mal(new Error("No se ha podido dibujar la lámina")); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
  try { await img.decode(); } catch {}
  return img;
}
async function lienzo(idea, i, dest) {
  const d = DESTINOS[dest], host = montar(pieza(idea, i, d.f), d.w);
  try {
    const cv = document.createElement("canvas"); cv.width = d.w; cv.height = d.h;
    const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, d.w, d.h);
    x.drawImage(await foto(host, d.w, d.h), 0, 0, d.w, d.h);
    return cv;
  } finally { host.remove(); }
}
const aBlob = (cv, tipo, q) => new Promise((ok, mal) => { try { cv.toBlob((b) => (b ? ok(b) : mal(new Error("El navegador no deja guardar la imagen"))), tipo, q); } catch (e) { mal(e); } });
export function descargar(blob, nombre) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const base = (idea, dest) => `ortografia10-${dest.replace(":", "-")}-${idea.id}`;

// Imágenes PNG, una por lámina
export async function imagenes(idea, dest, avisa = () => {}) {
  const n = idea.s.length;
  for (let i = 0; i < n; i++) {
    avisa(`Imagen ${i + 1} de ${n}`);
    descargar(await aBlob(await lienzo(idea, i, dest), "image/png"), `${base(idea, dest)}${n > 1 ? "-" + String(i + 1).padStart(2, "0") : ""}.png`);
    if (n > 1) await new Promise((r) => setTimeout(r, 350)); // los navegadores frenan las descargas en ráfaga
  }
}
// Miniatura de YouTube: 1280 × 720
export async function miniatura(idea, dest) {
  const g = await lienzo(idea, 0, dest), cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720;
  cv.getContext("2d").drawImage(g, 0, 0, 1280, 720);
  descargar(await aBlob(cv, "image/jpeg", 0.92), `${base(idea, dest)}-miniatura.jpg`);
}
// Documento PDF con una página por lámina (carrusel de LinkedIn)
export async function pdf(idea, dest, avisa = () => {}) {
  const d = DESTINOS[dest], jpgs = [];
  for (let i = 0; i < idea.s.length; i++) { avisa(`Página ${i + 1} de ${idea.s.length}`); jpgs.push(new Uint8Array(await (await aBlob(await lienzo(idea, i, dest), "image/jpeg", 0.93)).arrayBuffer())); }
  const enc = new TextEncoder(), partes = [], pos = []; let largo = 0;
  const pon = (x) => { const u = typeof x === "string" ? enc.encode(x) : x; partes.push(u); largo += u.length; };
  const obj = (n, cuerpo) => { pos[n] = largo; pon(`${n} 0 obj\n`); cuerpo(); pon("\nendobj\n"); };
  pon("%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n");
  const N = jpgs.length;
  obj(1, () => pon("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => pon(`<< /Type /Pages /Count ${N} /Kids [${jpgs.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`));
  jpgs.forEach((j, i) => {
    const p = 3 + i * 3, c = `q ${d.w} 0 0 ${d.h} 0 0 cm /Im Do Q`;
    obj(p, () => pon(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${d.w} ${d.h}] /Resources << /XObject << /Im ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
    obj(p + 1, () => pon(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`));
    obj(p + 2, () => { pon(`<< /Type /XObject /Subtype /Image /Width ${d.w} /Height ${d.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`); pon(j); pon("\nendstream"); });
  });
  const xref = largo, total = 3 + N * 3;
  pon(`xref\n0 ${total}\n0000000000 65535 f \n${Array.from({ length: total - 1 }, (_, i) => String(pos[i + 1]).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  descargar(new Blob(partes, { type: "application/pdf" }), `${base(idea, dest)}.pdf`);
}
// Vídeo sin sonido: cada escena con sus elementos entrando uno a uno, como en el simulador.
// Se graba en tiempo real con MediaRecorder: MP4 si el navegador lo permite; si no, WebM.
export const puedeVideo = () => !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
export async function video(idea, dest, avisa = () => {}) {
  if (!puedeVideo()) throw new Error("Este navegador no puede grabar vídeo. Prueba con Chrome en el ordenador.");
  const d = DESTINOS[dest], escenas = [];
  for (let i = 0; i < idea.s.length; i++) {
    avisa(`Preparando la escena ${i + 1} de ${idea.s.length}`);
    const host = montar(pieza(idea, i, d.f), d.w);
    try {
      const hijos = [...host.querySelectorAll(".lin > *")], pasos = [];
      for (let k = 0; k <= hijos.length; k++) { hijos.forEach((h, j) => (h.style.opacity = j < k ? "" : "0")); const c = document.createElement("canvas"); c.width = d.w; c.height = d.h; c.getContext("2d").drawImage(await foto(host, d.w, d.h), 0, 0, d.w, d.h); pasos.push(c); } // a lienzo: dibujar el SVG en cada fotograma sería lentísimo
      escenas.push({ pasos, ms: dur(idea.s[i]) + (i === idea.s.length - 1 ? 900 : 0) });
    } finally { host.remove(); }
  }
  const total = escenas.reduce((a, e) => a + e.ms, 0);
  const cv = document.createElement("canvas"); cv.width = d.w; cv.height = d.h;
  const x = cv.getContext("2d");
  const pinta = (t) => {
    let j = 0, acc = 0; while (j < escenas.length - 1 && t >= acc + escenas[j].ms) acc += escenas[j++].ms;
    const e = escenas[j], n = e.pasos.length - 1, tl = t - acc - 100;
    const hechos = Math.max(0, Math.min(n, Math.floor((tl - 350) / 380) + 1)), a = hechos < n ? Math.max(0, Math.min(1, (tl - hechos * 380) / 350)) : 0;
    x.globalAlpha = 1; x.fillStyle = "#fff"; x.fillRect(0, 0, d.w, d.h); x.drawImage(e.pasos[hechos], 0, 0, d.w, d.h);
    if (a > 0) { x.globalAlpha = a; x.drawImage(e.pasos[hechos + 1], 0, 0, d.w, d.h); x.globalAlpha = 1; }
  };
  const tipos = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  const mime = tipos.find((m) => MediaRecorder.isTypeSupported(m)) || "";
  const rec = new MediaRecorder(cv.captureStream(30), mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : {});
  const trozos = []; rec.ondataavailable = (ev) => ev.data.size && trozos.push(ev.data);
  const fin = new Promise((r) => (rec.onstop = r));
  pinta(0); rec.start(250);
  const t0 = performance.now();
  await new Promise((r) => { const iv = setInterval(() => { const t = performance.now() - t0; pinta(Math.min(t, total - 1)); avisa(`Grabando: ${Math.min(100, Math.round((t / total) * 100))} %`); if (t >= total) { clearInterval(iv); r(); } }, 33); });
  rec.stop(); await fin;
  const tipo = (rec.mimeType || mime || "video/webm").split(";")[0], ext = tipo.includes("mp4") ? "mp4" : "webm";
  descargar(new Blob(trozos, { type: tipo }), `${base(idea, dest)}.${ext}`);
  return ext;
}
