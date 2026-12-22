// Sección «Instagram» de Ortografía10: ideas de Reels, Stories y Post para clasificar
// con «Me gusta» / «No me gusta». Los votos van a ortografia10_votos con tipo "ig:<id>"
// (valor 1, -1 o 0 = voto quitado), igual que las pestañas Ideas y Citas.
import { REELS } from "./reels.js?v=__BUILD_ID__";
import { STORIES } from "./stories.js?v=__BUILD_ID__";
import { POSTS } from "./posts.js?v=__BUILD_ID__";
import { R2, S2, P2 } from "./tanda2.js?v=__BUILD_ID__";
import { FIRMA } from "./firma.js?v=__BUILD_ID__";
import { REFS } from "./refs.js?v=__BUILD_ID__";

const CFG = window.ORTOGRAFIA10_CONFIG;
const $main = document.getElementById("main");
const ls = {
  get(k, d) { try { const v = localStorage.getItem("o10." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("o10." + k, JSON.stringify(v)); } catch {} },
};
// ?yo=<código> adopta el código de dispositivo de otro navegador, como en la portada.
const yo = new URLSearchParams(location.search).get("yo");
if (yo && /^[a-z0-9]{6,12}$/.test(yo)) ls.set("dev", yo);
let DISP = ls.get("dev", null);
if (!DISP) { DISP = Math.random().toString(36).slice(2, 10); ls.set("dev", DISP); }

const SECC = {
  reels: { n: "Reels", lista: [...REELS, ...R2], v: true, video: true, uno: "Escena", formato: "Vídeo vertical de 1080 × 1920 píxeles, de entre siete y treinta segundos. Todos están pensados para entenderse sin sonido: la mayoría de la gente los ve en silencio. Toca «Ver el vídeo» para verlo en movimiento, o la maqueta para pasar de escena a mano." },
  stories: { n: "Stories", lista: [...STORIES, ...S2], v: true, uno: "Historia", formato: "Imagen o vídeo vertical de 1080 × 1920 píxeles que dura veinticuatro horas. Las historias solo las ven los seguidores, así que aquí «viral» quiere decir que provocan respuestas, menciones y que la gente las comparta en las suyas. Toca cada maqueta para ver la siguiente." },
  posts: { n: "Post", lista: [...POSTS, ...P2], v: false, uno: "Lámina", formato: "Imagen de 1080 × 1350 píxeles. La cuadrícula del perfil la recorta un poco por los lados, así que lo importante va centrado. Un carrusel admite hasta veinte láminas. Toca cada maqueta para pasar de lámina." },
  refs: { n: "Imitar", lista: REFS, v: false, uno: "Lámina", ref: true, formato: "Cuentas conocidas cuya fórmula podemos imitar. De cada una te cuento qué hace, por qué funciona y cómo la adaptaríamos. La maqueta enseña siempre nuestra versión, no una captura suya: sus imágenes tienen derechos y esta dirección web es pública. El enlace abre la cuenta en Instagram para que la veas tú. Marca «Me gusta» en las fórmulas que quieras que desarrollemos." },
  firma: { n: "Firma", lista: FIRMA, v: false, uno: "Ejemplo", firma: true, formato: "Opciones para el bloque que irá en todas las publicaciones y en la web: el icono de la app, la orden de descargarla, las dos tiendas, ortografia10.com y la cuenta de Instagram. Se pueden combinar. Los recuadros de «App Store», «Google Play» y «Logotipo de Instagram» son huecos: ahí irán los distintivos oficiales, que no se pueden redibujar. Marca «Me gusta» en las que quieras y las aplico a todas las maquetas." },
};
const SERIES = [["", "Todas las series"], ["hum", "Humor"], ["reg", "Reglas"], ["ret", "Retos"], ["com", "Comunidad"], ["dia", "Reto del día"], ["app", "Conseguir descargas"], ["csh", "Cómo se hizo"]];
const IDEAS = [...REELS, ...R2, ...STORIES, ...S2, ...POSTS, ...P2];
const TODAS = [...IDEAS, ...REFS, ...FIRMA];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// ~tachado~, **negrita**, *cursiva*
const fmt = (s) => esc(s).replace(/~([^~]+)~/g, "<s>$1</s>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>");
function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1600); }

// ------------------------------------------------------------ votos (local + Supabase con cola)
const H = { apikey: CFG.anonKey, Authorization: `Bearer ${CFG.anonKey}`, "Content-Type": "application/json" };
const URLV = `${CFG.url}/rest/v1/${CFG.tablePrefix}votos`;
const PRUEBAS = new Set(["8qzg79on"]); // dispositivo de pruebas de Claude: no cuenta
const votos = () => ls.get("igvotos", {});
let vaciando = false;
async function vaciarCola() {
  if (vaciando) return; vaciando = true;
  try {
    let c = ls.get("igcola", []);
    while (c.length) {
      const r = await fetch(URLV, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(c[0]) });
      if (!r.ok) break;
      c = ls.get("igcola", []); c.shift(); ls.set("igcola", c);
    }
  } catch {} finally { vaciando = false; }
}
function votar(id, valor) {
  const v = votos(); const nuevo = v[id] === valor ? 0 : valor;
  if (nuevo) v[id] = nuevo; else delete v[id];
  ls.set("igvotos", v);
  const c = ls.get("igcola", []); c.push({ tipo: "ig:" + id, valor: nuevo, dispositivo: DISP }); ls.set("igcola", c.slice(-300));
  vaciarCola();
  return nuevo;
}
// Un solo votante (Paco): cuenta su último voto, venga del móvil o del ordenador.
async function cargarServidor() {
  try {
    const r = await fetch(`${URLV}?select=tipo,valor,dispositivo&tipo=like.ig:*&order=created_at.asc&limit=20000`, { headers: H });
    if (!r.ok) return false;
    const v = {};
    for (const f of await r.json()) if (!PRUEBAS.has(f.dispositivo) || PRUEBAS.has(DISP)) { const id = f.tipo.slice(3); if (f.valor) v[id] = f.valor > 0 ? 1 : -1; else delete v[id]; }
    for (const f of ls.get("igcola", [])) { const id = f.tipo.slice(3); if (f.valor) v[id] = f.valor; else delete v[id]; }
    const cambia = JSON.stringify(v) !== JSON.stringify(votos());
    ls.set("igvotos", v);
    return cambia;
  } catch { return false; }
}

// ------------------------------------------------------------ maquetas
const LOGO = `<div class="llogo"><span>Orto-</span><span>grafía</span><span>10</span></div>`;
const ICO = (t) => `<div class="lico ${t}"><span>Orto-</span><span>grafía</span><span>10</span></div>`;
const PIES = {
  franja: `<div class="lpie franja">${ICO("p")}<b>Descarga la app</b><span>@ortografia10app</span></div>`,
  colofon: `<div class="lpie colofon"><span><b>App:</b> Ortografía10, en App Store y Google Play</span><span><b>Web:</b> ortografia10.com</span><span><b>Instagram:</b> @ortografia10app</span></div>`,
  icono: `<div class="lpie icono">${ICO("p")}<b>Descárgala</b></div>`,
  boton: `<div class="lpie boton"><div class="lbtn">Descargar la app</div><span>@ortografia10app</span></div>`,
  nada: "",
};
function lamina(s, vertical) {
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
const pos = {}; // lámina visible de cada idea
const dur = (s) => Math.min(6000, Math.round(1300 + 34 * JSON.stringify(s).replace(/"[a-z]+":/g, "").length)); // milisegundos por escena
function maqueta(idea, sec, play) {
  const n = idea.s.length, i = Math.min(pos[idea.id] || 0, n - 1);
  if (play) return `<div class="maq v play" data-maq="${idea.id}">
    <div class="lprog">${idea.s.map((s, k) => `<i><b ${k < i ? 'style="width:100%"' : k === i ? `class="va" style="animation-duration:${dur(s)}ms"` : ""}></b></i>`).join("")}</div>
    ${lamina(idea.s[i], true)}
    <div class="nav"><button data-video="0">Parar</button><span>${sec.uno} ${i + 1} de ${n}</span><span></span></div>
  </div>`;
  return `<div class="maq ${sec.v ? "v" : ""}" data-maq="${idea.id}">
    ${sec.video ? `<button class="vervideo" data-video="1">Ver el vídeo</button>` : ""}
    ${lamina(idea.s[i], sec.v)}
    ${n > 1 ? `<div class="puntos">${idea.s.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
    <div class="nav"><button data-paso="-1" ${i === 0 ? "disabled" : ""}>Anterior</button><span>${sec.uno} ${i + 1} de ${n}</span><button data-paso="1" ${i === n - 1 ? "disabled" : ""}>Siguiente</button></div>` : `<div class="nav"><span>${sec.uno} única</span></div>`}
  </div>`;
}

// ------------------------------------------------------------ vista
const veredicto = (v) => v >= 9 ? "Muy viral" : v >= 7 ? "Viral" : v >= 6 ? "Puede funcionar" : "No es viral, pero da fondo a la cuenta";
// Apartados y series se pueden combinar: varios marcados a la vez.
let filtro = null;
const tabs = new Set(ls.get("igtabs", [ls.get("igtab", "reels")]).filter((k) => SECC[k]));
if (!tabs.size) tabs.add("reels");
const series = new Set();

const nomSerieDe = (idea) => SERIES.find(([k]) => k === idea.serie)[1];
function tarjeta(idea, sec) {
  const v = votos()[idea.id] || 0;
  if (sec.firma) return `<article class="idea" data-id="${idea.id}">
    <p class="tec">${esc(idea.tec)}</p>
    <h2>${fmt(idea.n)}</h2>
    <div class="cuerpo">
      ${maqueta(idea, sec)}
      <div class="txt">
        <div class="viral"><b class="nota">Mi valoración: ${idea.v} de 10</b>
          <div class="barra">${Array.from({ length: 10 }, (_, k) => `<i class="${k < idea.v ? "on" : ""}"></i>`).join("")}</div>${fmt(idea.vt)}</div>
        <h3>Cómo se aplica</h3><p>${fmt(idea.g)}</p>
        <h3>Para que sea legal</h3><p>${fmt(idea.leg)}</p>
      </div>
    </div>
    <div class="pie"><button class="voto ${v > 0 ? "on" : ""}" data-voto="1">Me gusta</button><button class="voto ${v < 0 ? "on" : ""}" data-voto="-1">No me gusta</button></div>
  </article>`;
  if (sec.ref) return `<article class="idea" data-id="${idea.id}">
    <p class="tec">${esc(nomSerieDe(idea))}. ${esc(idea.tec)}</p>
    <h2>${fmt(idea.n)}</h2>
    <p class="cuenta"><a href="https://www.instagram.com/${idea.cuenta}/" target="_blank" rel="noopener">Ver @${esc(idea.cuenta)} en Instagram</a></p>
    <div class="cuerpo">
      ${maqueta(idea, sec)}
      <div class="txt">
        <h3 style="margin-top:0">Qué hacen</h3><p>${fmt(idea.que)}</p>
        <div class="viral" style="margin-top:10px"><b class="nota">Encaja con Ortografía10: ${idea.v} de 10</b>
          <div class="barra">${Array.from({ length: 10 }, (_, k) => `<i class="${k < idea.v ? "on" : ""}"></i>`).join("")}</div>${fmt(idea.vt)}</div>
        <h3>Cómo la adaptamos</h3><p>${fmt(idea.g)}</p>
        <h3>Texto que acompaña</h3><p>${fmt(idea.txt)}</p>
        ${idea.leg ? `<h3>Para que sea legal</h3><p>${fmt(idea.leg)}</p>` : ""}
      </div>
    </div>
    <div class="pie"><button class="voto ${v > 0 ? "on" : ""}" data-voto="1">Me gusta</button><button class="voto ${v < 0 ? "on" : ""}" data-voto="-1">No me gusta</button></div>
  </article>`;
  const forma = sec === SECC.posts ? (idea.s.length > 1 ? `Carrusel de ${idea.s.length} láminas` : "Imagen única") : "";
  const nomSerie = SERIES.find(([k]) => k === idea.serie)[1];
  return `<article class="idea" data-id="${idea.id}">
    <p class="tec">${esc(nomSerie)}. ${esc(idea.tec)}${forma ? ". " + forma : ""}</p>
    <h2>${fmt(idea.n)}</h2>
    <div class="cuerpo">
      ${maqueta(idea, sec)}
      <div class="txt">
        <div class="viral"><b class="nota">${veredicto(idea.v)}: ${idea.v} de 10</b>
          <div class="barra">${Array.from({ length: 10 }, (_, k) => `<i class="${k < idea.v ? "on" : ""}"></i>`).join("")}</div>${fmt(idea.vt)}</div>
        <h3>Cómo se hace</h3><p>${fmt(idea.g)}</p>
        <h3>Texto que acompaña</h3><p>${fmt(idea.txt)}</p>
        ${idea.leg ? `<h3>Para que sea legal</h3><p>${fmt(idea.leg)}</p>` : ""}
      </div>
    </div>
    <div class="pie"><button class="voto ${v > 0 ? "on" : ""}" data-voto="1">Me gusta</button><button class="voto ${v < 0 ? "on" : ""}" data-voto="-1">No me gusta</button></div>
  </article>`;
}

const LEGAL = `<details class="legal"><summary>Antes de publicar: once normas para que todo sea legal</summary>
  <ol>
    <li><b>Imágenes y vídeos.</b> Propios o de bancos con licencia para uso comercial. Hay que guardar una copia de cada licencia. Los memes y las fotos de otras cuentas no se reutilizan.</li>
    <li><b>Música.</b> Solo la que Instagram ofrece dentro de la aplicación para el tipo de cuenta que se tenga. Las cuentas de empresa tienen un catálogo más pequeño, pensado para uso comercial. No se pega una canción conocida por fuera.</li>
    <li><b>Personas.</b> Quien salga en una imagen debe dar su permiso por escrito. Con menores, siempre el consentimiento de los padres; lo más seguro es no mostrar caras.</li>
    <li><b>Mensajes ajenos.</b> No se publican capturas de conversaciones reales ni de publicaciones de otras personas para corregirlas. Los ejemplos se inventan o se recrean.</li>
    <li><b>Carteles y negocios.</b> Se recrean o se tapa todo lo que identifique al comercio. Se corrige la falta, no se ridiculiza a nadie.</li>
    <li><b>Cifras.</b> Todos los porcentajes, mapas y clasificaciones deben salir de datos reales y decir sobre cuántas respuestas se han calculado. Las cifras de estas maquetas son de ejemplo.</li>
    <li><b>Sorteos.</b> Con bases publicadas y con la frase que aclara que Instagram no patrocina ni administra el sorteo.</li>
    <li><b>Publicidad.</b> Toda colaboración pagada o con regalo se identifica con la etiqueta de colaboración pagada.</li>
    <li><b>Marcas.</b> No se usan logotipos ni diseños de otros (Pantone, periódicos, la Academia) como si fueran propios o como reclamo.</li>
    <li><b>Citas.</b> Breves, con el nombre del autor y la obra. Nunca frases «atribuidas» sin comprobar.</li>
    <li><b>Seguidores.</b> No se compran seguidores ni se usan programas que siguen, comentan o escriben mensajes de forma automática. Tampoco se contacta con nadie con un pretexto falso.</li>
  </ol>
  <p>Esto es una guía práctica, no un asesoramiento jurídico. Antes de un sorteo importante o de una campaña de pago conviene consultarlo con un abogado.</p>
</details>`;

const fijas = new Set();
function pintar() {
  const v = votos(), secs = Object.entries(SECC).filter(([k]) => tabs.has(k)).map(([, s]) => s);
  const de = (l) => ({ sin: l.filter((i) => !v[i.id]), nuevas: l.filter((i) => i.t2), si: l.filter((i) => v[i.id] > 0), no: l.filter((i) => v[i.id] < 0), todas: l });
  const secDe = new Map(); for (const s of secs) for (const i of s.lista) secDe.set(i, s);
  const g = de(secs.flatMap((s) => s.lista));
  if (!filtro || !g[filtro] || (filtro === "nuevas" && !g.nuevas.length)) filtro = g.sin.length ? "sin" : "si";
  const total = de(TODAS), todo = tabs.size === Object.keys(SECC).length;
  const lista = g.todas.filter((i) => g[filtro].includes(i) || fijas.has(i.id)).filter((i) => !series.size || series.has(i.serie)).sort((a, b) => b.v - a.v);
  const y = scrollY;
  $main.innerHTML = `
    <h1>Instagram</h1>
    <p class="sub">${IDEAS.length} ideas para la cuenta de Instagram de Ortografía10 (@ortografia10app), ordenadas de más a menos virales, ${REFS.length} cuentas conocidas para imitar y ${FIRMA.length} opciones de firma. En cada idea te digo si la veo viral y por qué. Clasifícalas con «Me gusta» o «No me gusta». Te quedan ${total.sin.length} por clasificar; te gustan ${total.si.length} y has descartado ${total.no.length}.</p>
    ${LEGAL}
    <p class="ayuda">Puedes marcar varios apartados y varias series a la vez.</p>
    <nav class="tabs"><button data-tab="*" class="${todo ? "on" : ""}">Todo<small>${total.sin.length} por clasificar</small></button>${Object.entries(SECC).map(([k, s]) => `<button data-tab="${k}" class="${tabs.has(k) ? "on" : ""}" aria-pressed="${tabs.has(k)}">${s.n}<small>${de(s.lista).sin.length} por clasificar</small></button>`).join("")}</nav>
    <div class="pegado">
      <div class="filtros">${[["sin", "Por clasificar"], ["nuevas", "Nuevas del 10 de diciembre"], ["si", "Me gustan"], ["no", "No me gustan"], ["todas", "Todas"]].filter(([k]) => k !== "nuevas" || g.nuevas.length).map(([k, n]) => `<button data-f="${k}" class="${filtro === k ? "on" : ""}">${n} (${g[k].length})</button>`).join("")}</div>
      <div class="filtros fino">${SERIES.map(([k, n]) => { const c = g[filtro].filter((i) => !k || i.serie === k).length; return `<button data-s="${k}" class="${(k ? series.has(k) : !series.size) ? "on" : ""}">${n} (${c})</button>`; }).join("")}</div>
    </div>
    ${secs.length === 1 ? `<p class="formato">${secs[0].formato}</p>` : `<p class="formato">Estás viendo juntos: ${secs.map((s) => s.n).join(", ")}${series.size ? `. Series: ${SERIES.filter(([k]) => series.has(k)).map(([, n]) => n).join(", ")}` : ""}. En cada idea pone a qué apartado pertenece.</p>`}
    ${lista.length ? lista.map((i) => { const s = secDe.get(i), h = tarjeta(i, s); return secs.length > 1 ? h.replace('<p class="tec">', `<p class="tec">${s.n}. `) : h; }).join("") : `<p class="vacio">${filtro === "sin" ? (series.size ? "No queda ninguna por clasificar con estos filtros." : "Ya las has clasificado todas.") : filtro === "si" ? "Todavía no has marcado ninguna con «Me gusta»." : filtro === "no" ? "Todavía no has descartado ninguna." : "No hay ninguna con estos filtros."}</p>`}`;
  for (const id in relojes) clearTimeout(relojes[id]);
  scrollTo(0, y);
}

$main.addEventListener("click", (e) => {
  const b = e.target.closest("button"), maq = e.target.closest("[data-maq]");
  if (b && b.dataset.tab) {
    const k = b.dataset.tab, todas = Object.keys(SECC);
    if (k === "*") { const lleno = tabs.size === todas.length; tabs.clear(); (lleno ? ["reels"] : todas).forEach((x) => tabs.add(x)); }
    else if (tabs.has(k)) { if (tabs.size > 1) tabs.delete(k); }
    else tabs.add(k);
    ls.set("igtabs", [...tabs]); pintar(); return;
  }
  if (b && b.dataset.f) { filtro = b.dataset.f; fijas.clear(); pintar(); return; }
  if (b && b.dataset.s != null) { const k = b.dataset.s; if (!k) series.clear(); else if (series.has(k)) series.delete(k); else series.add(k); pintar(); return; }
  if (b && b.dataset.voto) {
    const art = b.closest(".idea"), id = art.dataset.id, nuevo = votar(id, +b.dataset.voto);
    art.querySelectorAll(".voto").forEach((x) => x.classList.toggle("on", +x.dataset.voto === nuevo));
    toast(nuevo > 0 ? "Guardada en «Me gustan»" : nuevo < 0 ? "Guardada en «No me gustan»" : "Voto quitado");
    art.classList.toggle("nog", nuevo < 0); fijas.add(id); // sigue en la lista, marcada, hasta cambiar de filtro o volver a entrar: la pantalla no se rehace
    return;
  }
  if (b && b.dataset.video) { const id = maq.dataset.maq; if (b.dataset.video === "1") { pos[id] = 0; reproducir(id); } else parar(id); return; }
  if (maq && maq.classList.contains("play")) { parar(maq.dataset.maq); return; }
  if (maq) {
    const id = maq.dataset.maq, idea = TODAS.find((i) => i.id === id), n = idea.s.length;
    if (n < 2) return;
    const paso = b && b.dataset.paso ? +b.dataset.paso : e.target.closest(".lam") ? 1 : 0;
    if (!paso) return;
    pos[id] = b ? Math.max(0, Math.min(n - 1, (pos[id] || 0) + paso)) : ((pos[id] || 0) + 1) % n;
    const sec = Object.values(SECC).find((s) => s.lista.includes(idea));
    maq.outerHTML = maqueta(idea, sec);
  }
});

// Reproducción de un Reel: las escenas pasan solas, con los elementos entrando uno a uno.
const relojes = {};
function reproducir(id) {
  const maq = $main.querySelector(`[data-maq="${id}"]`), idea = TODAS.find((x) => x.id === id);
  if (!maq) return;
  clearTimeout(relojes[id]);
  maq.outerHTML = maqueta(idea, SECC.reels, true);
  const el = $main.querySelector(`[data-maq="${id}"]`);
  el.querySelectorAll(".lin > *").forEach((x, k) => x.style.setProperty("--i", k));
  const i = pos[id] || 0;
  relojes[id] = setTimeout(() => {
    if (!$main.querySelector(`[data-maq="${id}"].play`)) return;
    if (i + 1 < idea.s.length) { pos[id] = i + 1; reproducir(id); } else parar(id, true);
  }, dur(idea.s[i]));
}
function parar(id, fin) {
  clearTimeout(relojes[id]);
  const maq = $main.querySelector(`[data-maq="${id}"]`), idea = TODAS.find((x) => x.id === id);
  if (fin) pos[id] = idea.s.length - 1;
  if (maq) maq.outerHTML = maqueta(idea, SECC.reels);
}

pintar();
vaciarCola();
cargarServidor().then((cambia) => { if (cambia && !$main.querySelector(".maq.play")) pintar(); });
