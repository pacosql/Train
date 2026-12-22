// Láminas de Ortografía10 para redes sociales: las ideas guardadas (instagram/*.js)
// y la función que dibuja cada lámina en la medida de cada formato.
import { REELS } from "../instagram/reels.js?v=__BUILD_ID__";
import { STORIES } from "../instagram/stories.js?v=__BUILD_ID__";
import { POSTS } from "../instagram/posts.js?v=__BUILD_ID__";
import { R2, S2, P2 } from "../instagram/tanda2.js?v=__BUILD_ID__";
import { REFS } from "../instagram/refs.js?v=__BUILD_ID__";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// ~tachado~, **negrita**, *cursiva*
export const fmt = (s) => esc(s).replace(/~([^~]+)~/g, "<s>$1</s>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>");
export const plano = (s) => String(s).replace(/~([^~]+)~/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1");

// tipo: "reel" (vídeo vertical), "story" (historia), "post" (imagen o carrusel), "ref" (fórmula de otra cuenta)
const con = (l, tipo) => l.map((x) => ({ ...x, tipo }));
export const IDEAS = [...con([...REELS, ...R2], "reel"), ...con([...STORIES, ...S2], "story"), ...con([...POSTS, ...P2], "post"), ...con(REFS, "ref")];
export const IDEA = new Map(IDEAS.map((x) => [x.id, x]));
export const SERIES = [["hum", "Humor"], ["reg", "Reglas"], ["ret", "Retos"], ["com", "Comunidad"], ["dia", "Reto del día"], ["app", "Conseguir descargas"], ["csh", "Cómo se hizo"]];
export const nomSerie = (k) => (SERIES.find(([s]) => s === k) || [0, ""])[1];
export const dur = (s) => Math.min(6000, Math.round(1300 + 34 * JSON.stringify(s).replace(/"[a-z]+":/g, "").length)); // milisegundos por escena

const LOGO = `<div class="llogo"><span>Orto-</span><span>grafía</span><span>10</span></div>`;
const ICO = (t) => `<div class="lico ${t}"><span>Orto-</span><span>grafía</span><span>10</span></div>`;
const PIES = {
  franja: `<div class="lpie franja">${ICO("p")}<b>Descarga la app</b><span>@ortografia10app</span></div>`,
  colofon: `<div class="lpie colofon"><span><b>App:</b> Ortografía10, en App Store y Google Play</span><span><b>Web:</b> ortografia10.com</span><span><b>Instagram:</b> @ortografia10app</span></div>`,
  icono: `<div class="lpie icono">${ICO("p")}<b>Descárgala</b></div>`,
  boton: `<div class="lpie boton"><div class="lbtn">Descargar la app</div><span>@ortografia10app</span></div>`,
  nada: "",
};
export function lamina(s, vertical) {
  const p = [];
  if (s.cab) p.push(`<div class="lcab">${ICO("p")}<b>Ortografía10</b><span>Descarga la app</span></div>`);
  if (s.k) p.push(`<div class="lk">${fmt(s.k)}</div>`);
  if (s.ico) p.push(ICO(s.ico));
  if (s.foto) p.push(`<div class="lfoto"${s.cartel ? ' style="justify-content:flex-start"' : ""}><b>Foto</b><span>${fmt(s.foto)}</span></div>`);
  if (s.logo) p.push(s.giro != null
    ? `<div class="lplano">${s.herr ? HERR : ""}<span class="lcota a">Giro: ${Math.abs(s.giro)}°</span><span class="lcota b">Poppins 800</span><div style="transform:rotate(${s.giro}deg)">${LOGO}</div></div>`
    : LOGO);
  if (s.pop) p.push(`<div class="lpop">${[0, 1, 1, 0].map((n) => `<div class="${n ? "n" : ""}">${LOGO}</div>`).join("")}</div>`);
  if (s.chip) p.push(`<div class="lchip"><i></i><div>${esc(s.chip)}<small>${esc(s.cod || "")}</small></div></div>`);
  if (s.cartel) p.push(`<div class="lcartel">${fmt(s.cartel)}</div>`);
  if (s.g) { const n = s.g.length; p.push(`<div class="lg ${n <= 4 ? "" : n <= 8 ? "m" : n <= 12 ? "s" : "xs"}">${fmt(s.g)}</div>`); }
  if (s.h) p.push(`<div class="lh ${s.h.length > 90 ? "largo" : ""}">${fmt(s.h)}</div>`);
  if (s.dos) p.push(`<div class="ldos"><span>${fmt(s.dos[0])}</span><em>o</em><span>${fmt(s.dos[1])}</span></div>`);
  if (s.mal) p.push(`<div class="lmal"><s>${fmt(s.mal)}</s></div><div class="lbien">${fmt(s.bien)}</div>`);
  if (s.chat) p.push(`<div class="lchat">${s.chat.map(([q, t]) => `<span class="${q ? "yo" : ""}">${fmt(t)}</span>`).join("")}</div>`);
  if (s.l) p.push(`<ul class="ll">${s.l.map((x) => `<li>${fmt(x)}</li>`).join("")}</ul>`);
  if (s.enc) p.push(`<div class="lenc">${s.enc.map((x) => `<span>${fmt(x)}</span>`).join("")}</div>`);
  if (s.quiz) p.push(`<div class="lquiz">${s.quiz.map((x, i) => `<span class="${i === s.ok ? "ok" : ""}"><b>${"ABC"[i]}</b>${fmt(x)}</span>`).join("")}</div>`);
  if (s.desliza) p.push(`<div class="ldes"><i style="width:${s.desliza}%"></i><b style="left:${s.desliza}%"></b></div>`);
  if (s.tiendas) p.push(`<div class="ltiendas"><span><small>Distintivo oficial</small>App Store</span><span><small>Distintivo oficial</small>Google Play</span></div>`);
  if (s.qr) p.push(`<div class="lqr"></div>`);
  if (s.p) p.push(`<div class="lp">${fmt(s.p)}</div>`);
  if (s.insta) p.push(`<div class="linsta"><i>Logotipo de Instagram</i><b>@ortografia10app</b></div>`);
  if (s.btn) p.push(`<div class="lbtn">${fmt(s.btn)}</div>`);
  if (s.sello) p.push(`<div class="lsello"><b>${fmt(s.sello)}</b><span>Ortografía10</span></div>`);
  if (s.caja) p.push(`<div class="lcaja">${fmt(s.caja)}</div>`);
  return `<div class="lam ${vertical || s.vert ? "v" : ""} ${s.neg ? "neg" : ""} ${s.pie ? "pie-" + s.pie : ""}"><div class="lin">${p.join("")}</div>${s.pie != null ? PIES[s.pie] : `<div class="lmarca">@ortografia10app</div>`}</div>`;
}
const HERR = `<svg class="lherr" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="4,96 4,52 48,96" fill="rgba(255,255,255,.75)" stroke="currentColor" stroke-width=".8"/><polygon points="10,90 10,68 32,90" fill="none" stroke="currentColor" stroke-width=".5"/><polygon points="96,96 96,30 58,96" fill="rgba(255,255,255,.75)" stroke="currentColor" stroke-width=".8"/><polygon points="90,90 90,56 70,90" fill="none" stroke="currentColor" stroke-width=".5"/><line x1="0" y1="20" x2="100" y2="20" stroke="currentColor" stroke-width=".3" stroke-dasharray="2 1.5"/><line x1="22" y1="0" x2="22" y2="100" stroke="currentColor" stroke-width=".3" stroke-dasharray="2 1.5"/></svg>`;

// Una lámina en un formato: "45" (1080 × 1350), "916" (1080 × 1920), "11" (1080 × 1080) o "169" (1920 × 1080).
// Las ideas pensadas en vertical (vídeos e historias) llenan el 9:16; en los demás formatos
// la lámina va centrada en una caja y ajustar() la encoge si no cabe.
export function pieza(idea, i, f) {
  const s = idea.s[Math.min(i, idea.s.length - 1)], vert = idea.tipo === "reel" || idea.tipo === "story";
  const lleno = f === "916" || (f === "45" && !vert);
  return `<div class="pz f${f} ${lleno ? "" : "caja"} ${s.neg ? "neg" : ""}">${lamina(s, f === "916")}</div>`;
}
// Encoge el contenido de las láminas que no caben en su formato.
export function ajustar(raiz) {
  raiz.querySelectorAll(".pz .lin").forEach((lin) => {
    lin.style.transform = "";
    const h = [...lin.children]; if (!h.length) return;
    const cs = getComputedStyle(lin), caja = lin.getBoundingClientRect();
    if (!caja.height) return;
    const libre = caja.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const alto = Math.max(...h.map((x) => x.getBoundingClientRect().bottom)) - Math.min(...h.map((x) => x.getBoundingClientRect().top));
    if (alto > libre + 1) lin.style.transform = `scale(${Math.max(0.45, libre / alto).toFixed(3)})`;
  });
}
