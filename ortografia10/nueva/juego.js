// Ortografía 10 · App: usuarios, nota por áreas, Reto del día, Practicar,
// Fichas y Reels.
//
// · Usuarios por nombre (Paco, Juan…) en ortografia10_usuarios.
// · Cada respuesta sube a ortografia10_app_respuestas con su área (las 13
//   categorías de nota.js), su ficha (competencia de Orto) y su formato. La
//   nota de cada área = 10 × aciertos / respuestas sobre las últimas 40 de esa
//   área, igual que la pestaña Nota; la global es la media de las áreas con
//   al menos 5 respuestas.
// · Reto del día: 10 preguntas (una por área, iguales para todos ese día),
//   120 s. El primer intento cuenta (ortografia10_app_retos) y se comparte
//   como imagen 1080×1920 (Web Share API → Instagram) o se guarda.
// · Practicar: libre, con más peso en las áreas y fichas flojas. Al fallar
//   entra un reel corto de esa ficha (reels.js).
// · Los formatos de ejercicio son los que el usuario marcó con en
//   «Ejercicios» (bien o mal, ¿cómo se escribe?, el intruso, rellena el
//   hueco, caza la falta, el cartel, ¿por qué se escribe así?, aguda/llana/
//   esdrújula, sílaba fuerte, separa en sílabas, diptongo o hiato, comas y
//   mayúsculas); y salen más cuantas más estrellas tienen.
const V = new URL(import.meta.url).searchParams.get("v") || "0";
const S0 = await import("../silabas.js?v=" + V);
// Sin flechas ni palabras en mayúsculas en los textos que se leen (normas de estilo). Solo cambia lo que se enseña, no las preguntas.
const limpia = (t) => String(t ?? "").replace(/\?\s*→\s*/g, "? Entonces, ").replace(/\s*→\s*(?=(no )?lleva tilde|hiato|diptongo|triptongo|aguda|llana|esdrújula|sobresdrújula)/g, ": ").replace(/\s*←\s*/g, " de ").replace(/\s*→\s*/g, " y ").replace(/\bSIEMPRE\b/g, "siempre").replace(/\bNO(?= terminan)/g, "no");
const S = { ...S0, explicarTilde: (w) => limpia(S0.explicarTilde(w)) };
const { CATS, catDe } = await import("../nota.js?v=" + V);
const { abrirReel, videosDe, compartirVideo } = await import("./reels.js?v=" + V);
const PG = await import("./progreso.js?v=" + V);
const PT = await import("./portada.js?v=" + V);
const G = await import("./guia.js?v=" + V); // el modelo de la guía de aprendizaje
// Variantes de «Tu progreso» (app/progreso.js). ?progreso=<k> abre esa variante sin
// publicarla; con &ejemplo=1 usa datos inventados y no hace falta entrar con un usuario
// (así las enseña la página de diseño ortografia10/progreso/).
const PROG_VER = (() => { try { const v = (new URLSearchParams(location.search).get("progreso") || "").toLowerCase(); return PG.VARIANTES.some((x) => x.k === v) ? v : null; } catch { return null; } })();
// ?progreso=publicada&ejemplo=1 enseña, con datos inventados, la que esté publicada.
const EJEMPLO = (() => { try { const q = new URLSearchParams(location.search); return !!(q.get("progreso") || q.get("portada")) && q.get("ejemplo") === "1"; } catch { return false; } })();
// Variantes de la portada (app/portada.js). ?portada=<k> la enseña sin publicarla; con
// &ejemplo=1, con datos inventados y botones inertes (página de diseño ortografia10/portada/).
const PORT_VER = (() => { try { const v = (new URLSearchParams(location.search).get("portada") || "").toLowerCase(); return PT.VARIANTES.some((x) => x.k === v) ? v : null; } catch { return null; } })();
const EJ_PORT = EJEMPLO && (() => { try { return !!new URLSearchParams(location.search).get("portada"); } catch { return false; } })();
let EJ_RETOS = null;

const CFG = window.ORTOGRAFIA10_CONFIG;
const $main = document.getElementById("main");
const $yo = document.getElementById("yo");

// ------------------------------------------------------------ utilidades
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const mayus = (t) => String(t).replace(/^./, (c) => c.toUpperCase());
const sinPunto = (t) => String(t).replace(/([^.])\.$/, "$1"); // el punto va después de las comillas de cierre
let rng = Math.random;
const rnd = (n) => Math.floor(rng() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function semilla(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function pesado(items, peso) {
  const tot = items.reduce((s, x) => s + peso(x), 0);
  let r = rng() * tot;
  for (const x of items) { r -= peso(x); if (r <= 0) return x; }
  return items[items.length - 1];
}
const ls = {
  get(k, d) { try { const v = localStorage.getItem("o10app." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("o10app." + k, JSON.stringify(v)); } catch {} },
};
function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2000); }
const f2 = (x) => (x == null ? "—" : x.toFixed(2).replace(".", ","));
const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fechaBonita = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const tokens = (s) => s.match(/[\p{L}\p{M}]+|[^\p{L}\p{M}]+/gu) || [];
const esPal = (t) => /\p{L}/u.test(t);

// ------------------------------------------------------------ Supabase (con cola)
const H = { apikey: CFG.anonKey, Authorization: `Bearer ${CFG.anonKey}`, "Content-Type": "application/json" };
const T = (n) => CFG.tablePrefix + n;
async function leer(tabla, q) {
  const r = await fetch(`${CFG.url}/rest/v1/${T(tabla)}?${q}`, { headers: H });
  if (!r.ok) throw new Error(`${tabla}: ${r.status}`);
  return r.json();
}
function encolar(tabla, fila) { const c = ls.get("cola", []); c.push({ tabla, fila }); ls.set("cola", c.slice(-2000)); vaciarCola(); }
let vaciando = false;
async function vaciarCola() {
  if (vaciando) return; vaciando = true;
  try {
    let c = ls.get("cola", []);
    while (c.length) {
      const { tabla, fila } = c[0];
      const r = await fetch(`${CFG.url}/rest/v1/${T(tabla)}`, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(fila) });
      if (!r.ok && r.status !== 409) break;
      c.shift(); ls.set("cola", c);
    }
  } catch {} finally { vaciando = false; }
}
addEventListener("online", vaciarCola);

// Votos de «Ejercicios» (un solo votante: cuenta el último voto de cada tipo).
const PESO = { 1: 1.5, 2: 2, 3: 3, 4: 4.5, 5: 6 };
let GUSTOS = {};
async function cargarGustos() {
  try {
    const ult = {};
    for (const v of await leer("votos", "select=tipo,valor,dispositivo&order=created_at.asc&limit=20000")) if (v.dispositivo !== "8qzg79on") ult[v.tipo] = v.valor;
    GUSTOS = ult; ls.set("gustos", ult);
  } catch { GUSTOS = ls.get("gustos", {}); }
}
// Formato de la app → tipo de ejercicio que se votó en «Ejercicios».
const TIPO_DE = { elige: "elige", eligeM: "elige", bienmal: "bienmal", intruso: "intruso", porque: "porque", clase: "clase", tonica: "tonica", separa: "separa", diptongo: "diptongo", hueco: "hueco", frase: "puntua", caza: "caza", cartel: "cartel" };
const pesoFormato = (fmt) => { const v = GUSTOS[TIPO_DE[fmt]]; return v > 0 ? PESO[v] : v < 0 ? 0.25 : 1; };

// ------------------------------------------------------------ material
let D = null;
const FICHAS = {};
const AREAS = CATS.map(([id, , n, d]) => ({ id, e: "", n, d, fichas: [] })); // sin iconos
const AREA = Object.fromEntries(AREAS.map((a) => [a.id, a]));
const HABILIDAD = { "ACE.SILABAS": "separa", "ACE.TONICA": "tonica", "ACE.CLASIFICA": "clase", "ACE.DIPTONGO": "diptongo" };
const CLASIFICABLES = new Set(["ACE.AGUDA_NS", "ACE.AGUDA_VOCAL", "ACE.AGUDA_SIN", "ACE.LLANA_CON", "ACE.LLANA_SIN", "ACE.ESDRUJULA"]);
let POOL_ACE = [];
const pal = (i) => ({ i, w: D.P[i][0], alts: D.P[i][1] || [], g: D.P[i][2], op: D.P[i][3], c: D.P[i][4], fr: D.P[i][5] });

async function cargarDatos() {
  D = await (await fetch("../datos.json?v=" + V)).json();
  // Las reglas nuevas de la guía viven aparte (datos_nuevas.json) para no cambiar el reto del día ni la App publicada.
  try { const N = await (await fetch("../datos_nuevas.json?v=" + V)).json(); Object.assign(G.META, N.META || {}); Object.assign(D.C, N.C); D.M.push(...N.M); for (const [k, v] of Object.entries(N.META || {})) G.REQ[k] = v.hab || []; } catch {}
  const porComp = {};
  D.P.forEach((p, i) => { (porComp[p[4]] = porComp[p[4]] || []).push(i); });
  const man = {};
  for (const m of D.M) {
    const t = m.t === "hueco" && m.q && m.q.includes("___") && m.o ? "hueco"
      : m.t === "elige" && m.o && m.o.length >= 2 ? "eligeM"
      : m.t === "caza" && (m.mal == null || (!m.mal.includes(" ") && tokens(m.q).includes(m.mal))) ? "caza"
      : m.t === "frase" && m.o ? "frase" : null;
    if (!t) continue;
    const g = (man[m.c] = man[m.c] || {}); (g[t] = g[t] || []).push(m);
  }
  // Frases reales que contienen una palabra de la regla: con ellas las reglas de palabras también tienen «Rellena el hueco» y «Toca la falta».
  const frs = {};
  for (const [fr, i] of D.F) { const p = D.P[i]; if ((p[1] || []).length && fr.length <= 110 && tokens(fr).includes(p[0])) (frs[p[4]] ||= []).push([fr, i]); }
  for (const [id, c] of Object.entries(D.C)) {
    const pals = (porComp[id] || []).filter((i) => (D.P[i][1] || []).length).sort((a, b) => D.P[a][5] - D.P[b][5] || a - b);
    const f = {
      id, titulo: c[0], regla: c[1], truco: c[2], ej: c[3] || [], exc: c[4] || [], bloque: c[5], curso: c[6] || 1,
      cursoTxt: D.CU[c[6]] || "", area: catDe(id), pals, man: man[id] || {}, formatos: [], frs: frs[id] || [],
    };
    if (HABILIDAD[id]) f.formatos.push(HABILIDAD[id]);
    if (pals.length >= 4) {
      f.formatos.push("elige", "bienmal", "intruso");
      // «¿Por qué se escribe así?» quitado (2026-12-08): demasiado lioso.
      if (CLASIFICABLES.has(id)) f.formatos.push("clase");
    }
    for (const t of ["hueco", "eligeM", "frase"]) if ((f.man[t] || []).length) f.formatos.push(t);
    if ((f.man.caza || []).length) f.formatos.push("caza", "cartel");
    f.fReto = f.formatos.slice(); // el reto del día usa solo los formatos de siempre, para que sea el mismo que en la App publicada
    // Las frases reales (D.F) no se usan en Entrenar: salen de prensa y no todas están a la altura (temas, frases a medias). Harán falta frases escritas a propósito.
    FICHAS[id] = f;
    if (AREA[f.area] && !G.META[id]) AREA[f.area].fichas.push(f);
  }
  for (const f of Object.values(FICHAS)) { f.titulo = limpia(f.titulo); f.regla = limpia(f.regla); f.truco = limpia(f.truco); f.exc = f.exc.map(limpia); f.ej = f.ej.map(limpia); }
  for (const m of D.M) if (m.x) m.x = limpia(m.x);
  prepararGuia();
  POOL_ACE = D.P.map((p, i) => i).filter((i) => D.P[i][4].startsWith("ACE.") && D.P[i][5] === 1 && !/\s/.test(D.P[i][0]) && !/mente$/.test(D.P[i][0]));
}
const conFormatos = (a) => a.fichas.filter((f) => f.formatos.length);

// ------------------------------------------------------------ generadores de preguntas
// Cada pregunta: { f, area, formato, k: "op"|"toca"|"silaba", ... , bien, explic }
function palDe(f) { const n = f.pals.length; return pal(f.pals[rnd(Math.max(4, Math.min(n, Math.ceil(n * 0.6))))] ?? f.pals[0]); }
const marca = (p) => (p.g ? `${esc(p.w.slice(0, p.g[0]))}<mark>${esc(p.w.slice(p.g[0], p.g[1]))}</mark>${esc(p.w.slice(p.g[1]))}` : esc(p.w));
const explicaPal = (p) => (p.c.startsWith("ACE.") ? S.explicarTilde(p.w) : `Se escribe «${p.w}».`);
const GEN = {
  elige(f) {
    const p = palDe(f), ops = shuffle([p.w, ...p.alts.slice(0, 2)]);
    return { k: "op", enun: "¿Cómo se escribe?", ops, ok: ops.indexOf(p.w), lay: ops.length === 2 ? "dos" : "", bien: p.w, explic: explicaPal(p), pal: p };
  },
  bienmal(f) {
    const p = palDe(f), bien = rng() < 0.5, w = bien ? p.w : p.alts[0];
    return { k: "op", enun: "¿Está bien escrita?", palabra: esc(w), ops: ["Bien", "Mal"], ok: bien ? 0 : 1, lay: "dos", bien: p.w, mal: bien ? null : w, explic: explicaPal(p), pal: p };
  },
  intruso(f) {
    const vistos = new Set(), ps = [];
    for (let k = 0; k < 40 && ps.length < 4; k++) { const p = palDe(f); if (!vistos.has(p.w)) { vistos.add(p.w); ps.push(p); } }
    if (ps.length < 4) return null;
    const m = rnd(4), ops = ps.map((p, i) => (i === m ? p.alts[0] : p.w));
    return { k: "op", enun: "¿Cuál está mal escrita?", ops, ok: m, lay: "dos", bien: ps[m].w, mal: ops[m], explic: `«${ops[m]}» está mal: se escribe «${ps[m].w}».${ps[m].c.startsWith("ACE.") ? " " + explicaPal(ps[m]) : ""}`, pal: ps[m] };
  },
  porque(f) {
    const p = palDe(f);
    const otras = shuffle(AREA[f.area].fichas.filter((x) => x.id !== f.id && x.pals.length && !/MEMORIA|FRECUENTES/.test(x.id)));
    const resto = shuffle(Object.values(FICHAS).filter((x) => x.id !== f.id && x.pals.length && !/MEMORIA|FRECUENTES/.test(x.id) && x.area !== f.area));
    const distr = [...otras, ...resto].slice(0, 2);
    const ops = shuffle([f, ...distr]).map((x) => x.titulo);
    return { k: "op", enun: "¿Por qué se escribe así?", palabra: marca(p), ops, ok: ops.indexOf(f.titulo), lay: "", bien: p.w, explic: `${f.regla}`, pal: p };
  },
  clase(f) {
    for (let k = 0; k < 60; k++) {
      const i = f.id === "ACE.CLASIFICA" || !f.pals.length ? pick(POOL_ACE) : palDe(f).i;
      const w = D.P[i][0], a = S.analizar(w);
      if (a.silabas.length < 2 || a.tipo === "sobresdrújula") continue;
      const ops = ["Aguda", "Llana", "Esdrújula"];
      return { k: "op", enun: "¿Aguda, llana o esdrújula?", palabra: esc(w), ops, ok: ops.map((x) => x.toLowerCase()).indexOf(a.tipo), lay: "tres", bien: `${w}: ${a.tipo}`, explic: S.explicarTilde(w), pal: pal(i) };
    }
    return null;
  },
  tonica(f) {
    for (let k = 0; k < 60; k++) {
      const w = D.P[pick(POOL_ACE)][0], a = S.analizar(w);
      if (a.silabas.length < 2) continue;
      return { k: "silaba", enun: "Toca la sílaba fuerte (tónica)", sils: a.silabas, ok: a.tonica, bien: S.marcarTonica(a), explic: S.explicarTilde(w) };
    }
    return null;
  },
  separa(f) {
    for (let k = 0; k < 80; k++) {
      const w = D.P[pick(POOL_ACE)][0], s = S.silabear(w);
      if (s.length < 3) continue;
      const bien = s.join("-"), malas = new Set();
      for (let t = 0; t < 30 && malas.size < 2; t++) {
        const b = 1 + rnd(s.length - 1), x = s.slice(), d = rng() < 0.5 ? -1 : 1;
        if (d < 0 && x[b - 1].length > 1) { x[b] = x[b - 1].slice(-1) + x[b]; x[b - 1] = x[b - 1].slice(0, -1); }
        else if (d > 0 && x[b].length > 1) { x[b - 1] = x[b - 1] + x[b][0]; x[b] = x[b].slice(1); }
        const m = x.join("-"); if (m !== bien) malas.add(m);
      }
      if (malas.size < 2) continue;
      const ops = shuffle([bien, ...malas]);
      return { k: "op", enun: "¿Cómo se separa en sílabas?", ops, ok: ops.indexOf(bien), lay: "", bien, explic: `${bien}: ${s.length} sílabas. Cada sílaba tiene una vocal (o un diptongo); una consonante entre vocales va con la vocal de detrás.` };
    }
    return null;
  },
  diptongo(f) {
    for (let k = 0; k < 120; k++) {
      const w = D.P[pick(POOL_ACE)][0], g = S.gruposVocalicos(w);
      if (g.length !== 1) continue;
      const pos = w.toLowerCase().indexOf(g[0].grupo); if (pos < 0) continue;
      const ops = ["Diptongo", "Hiato", "Triptongo"], cl = g[0].clase;
      const sil = S.silabear(w).join("-");
      return { k: "op", enun: `«${g[0].grupo}» en esta palabra es…`, palabra: `${esc(w.slice(0, pos))}<mark>${esc(w.slice(pos, pos + g[0].grupo.length))}</mark>${esc(w.slice(pos + g[0].grupo.length))}`, ops, ok: ops.indexOf(cl[0].toUpperCase() + cl.slice(1)), lay: "tres", bien: `${sil}: ${cl}`, explic: cl === "hiato" ? `${sil}: las dos vocales van en sílabas distintas: hiato.` : `${sil}: las vocales van en la misma sílaba: ${cl}.` };
    }
    return null;
  },
  hueco(f) {
    if (!(f.man.hueco || []).length) { // con una frase real de la regla
      const [fr, i] = pick(f.frs), p = pal(i), ops = shuffle([p.w, ...p.alts.slice(0, 2)]);
      const toks = tokens(fr), k = toks.indexOf(p.w); toks[k] = "___";
      return { k: "op", enun: "Rellena el hueco", frase: esc(toks.join("")).replace("___", '<b style="border-bottom:3px solid #000;padding:0 15px">&nbsp;</b>'), ops, ok: ops.indexOf(p.w), lay: ops.length === 2 ? "dos" : ops.length === 3 ? "tres" : "", bien: p.w, explic: explicaPal(p), pal: p };
    }
    const m = pick(f.man.hueco);
    return { k: "op", enun: "Rellena el hueco", frase: esc(m.q).replace("___", '<b style="border-bottom:3px solid #000;padding:0 15px">&nbsp;</b>'), ops: m.o, ok: m.a, lay: m.o.length === 2 ? "dos" : m.o.length === 3 ? "tres" : "", bien: m.q.replace("___", m.o[m.a]), explic: m.x || "" };
  },
  eligeM(f) {
    const m = pick(f.man.eligeM);
    // Siempre hay pregunta: si el dato no trae enunciado (o trae solo una pista, como «Plural de "examen"»), se pregunta cuál está bien y la pista va debajo.
    const q = (m.q || "").trim(), fr = q.match(/^Forma (recomendada|correcta) en: (.+)$/);
    const enun = fr ? `¿Cuál es la forma ${fr[1]}?` : m.o.some((o) => o.includes(" ")) ? "¿Cuál es la forma correcta?" : "¿Cuál está bien escrita?";
    return { k: "op", enun, frase: esc(fr ? fr[2] : q), ops: m.o, ok: m.a, lay: m.o.length === 2 ? "dos" : "", bien: m.o[m.a], explic: m.x || "" };
  },
  frase(f) {
    const m = pick(f.man.frase);
    return { k: "op", enun: m.q || "¿Cuál está bien escrita?", ops: m.o, ok: m.a, lay: "fr", bien: m.o[m.a], explic: m.x || "" };
  },
  caza(f, cartel = false) {
    if (!(f.man.caza || []).length) { // con una frase real de la regla: la mitad de las veces lleva la falta
      if (cartel || !f.frs.length) return null;
      const [fr, i] = pick(f.frs), p = pal(i), con = rng() < 0.6, toks = tokens(fr), k = toks.indexOf(p.w);
      if (con) toks[k] = p.alts[0];
      if (con && toks.filter((t) => t === p.alts[0]).length !== 1) return null;
      return { k: "toca", enun: "Toca la falta", texto: toks.join(""), mal: con ? p.alts[0] : null, cartel: false, bien: con ? p.w : "No había ninguna falta", explic: con ? explicaPal(p) : "", pal: p };
    }
    const lista = cartel ? f.man.caza.filter((m) => m.q.length < 90) : f.man.caza;
    if (!lista.length) return null;
    const m = pick(lista);
    return { k: "toca", enun: cartel ? "¿Este cartel tiene una falta? Tócala" : "Toca la falta", texto: m.q, mal: m.mal, cartel, bien: m.mal ? m.bien : "No había ninguna falta", explic: m.x || "" };
  },
  cartel(f) { return (f.man.caza || []).length ? GEN.caza(f, true) : null; },
  // --- tipos nuevos de la guía (solo tocar)
  tilde(f) {
    for (let k = 0; k < 40; k++) {
      const p = palDe(f), w = p.w; if (/[\s-]/.test(w) || (w.match(/[áéíóú]/gi) || []).length > 1) continue;
      const base = S.quitarTildes(w);
      return { k: "letra", enun: "Toca la vocal que lleva tilde", base, toc: S.vocalesTildables(base), ok: S.indiceTilde(w), bien: w, explic: explicaPal(p), pal: p };
    }
    return null;
  },
  pasos(f) {
    for (let k = 0; k < 60; k++) {
      const p = palDe(f), w = p.w; if (/[\s-]/.test(w)) continue;
      const a = S.analizar(w); if (a.silabas.length < 2 || !a.coherente || a.hiato || a.mente || a.tipo === "sobresdrújula") continue;
      const pos = a.silabas.length - 1 - a.tonica, u = S.quitarTildes(w).slice(-1).toLowerCase(), fin = "aeiou".includes(u) ? 0 : "ns".includes(u) ? 1 : 2;
      return { k: "pasos", enun: "Paso a paso", palabra: S.quitarTildes(w), bien: w, explic: S.explicarTilde(w), pal: p, pasos: [
        { enun: "¿Dónde cae la fuerza?", ops: ["En la última sílaba", "En la penúltima", "Antes de la penúltima"], ok: Math.min(pos, 2), lay: "" },
        { enun: "¿En qué acaba?", ops: ["En vocal", "En n o en s", "En otra consonante"], ok: fin, lay: "" },
        { enun: "Entonces, ¿lleva tilde?", ops: ["Sí", "No"], ok: a.conTilde ? 0 : 1, lay: "dos" }] };
    }
    return null;
  },
  ultima() {
    const w = D.P[pick(POOL_ACE)][0], u = S.quitarTildes(w).slice(-1).toLowerCase(), ops = ["En vocal", "En n o en s", "En otra consonante"], ok = "aeiou".includes(u) ? 0 : "ns".includes(u) ? 1 : 2;
    return { k: "op", enun: "¿En qué termina?", palabra: esc(w), ops, ok, lay: "", bien: `${w}: ${ops[ok].toLowerCase()}`, explic: `«${w}» acaba en «${w.slice(-1)}». La última letra decide si las agudas y las llanas llevan tilde.` };
  },
  vocal() {
    for (let k = 0; k < 40; k++) {
      const w = D.P[pick(POOL_ACE)][0], vs = S.vocalesTildables(S.quitarTildes(w)); if (!vs.length) continue;
      const i = pick(vs), c = S.quitarTildes(w[i]).toLowerCase(), ok = "iu".includes(c) ? 1 : 0;
      return { k: "op", enun: "La vocal marcada es…", palabra: `${esc(w.slice(0, i))}<mark>${esc(w[i])}</mark>${esc(w.slice(i + 1))}`, ops: ["Abierta", "Cerrada"], ok, lay: "dos", bien: `${c}: ${ok ? "cerrada" : "abierta"}`, explic: "Abiertas: a, e y o. Cerradas: i y u. Sirve para saber si dos vocales juntas forman diptongo o hiato." };
    }
    return null;
  },
};
function generar(fid, { formato = null, uniforme = false } = {}) {
  const f = FICHAS[fid];
  const base = f.fReto || f.formatos, fmts = formato && base.includes(formato) ? [formato] : base;
  for (let k = 0; k < 6; k++) {
    const fmt = uniforme ? pick(fmts) : pesado(fmts, pesoFormato);
    const q = GEN[fmt](f);
    if (q) return Object.assign(q, { f: f.id, area: f.area, formato: fmt });
  }
  return null;
}

// ------------------------------------------------------------ usuario, respuestas y notas
let U = ls.get("usuario", null);
let USERS = ls.get("usuarios", []);
let RESP = [];
const inicial = (n) => (String(n || "?").trim()[0] || "?").toUpperCase();
const AVATARES = ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""];
async function cargarUsuarios() {
  try { USERS = await leer("usuarios", "select=id,nombre,avatar,created_at&order=created_at.asc"); ls.set("usuarios", USERS); } catch {}
  for (const { tabla, fila } of ls.get("cola", [])) if (tabla === "usuarios" && !USERS.some((u) => u.id === fila.id)) USERS.push(fila);
  if (U && !USERS.some((u) => u.id === U.id)) USERS.push(U);
  return USERS;
}
async function cargarRespuestas() {
  const local = ls.get("resp." + U.id, []);
  try {
    const srv = await leer("app_respuestas", `usuario=eq.${encodeURIComponent(U.id)}&select=area,ficha,formato,acierto,modo,created_at&order=created_at.asc&limit=20000`);
    const pend = ls.get("cola", []).filter((c) => c.tabla === "app_respuestas" && c.fila.usuario === U.id).map((c) => c.fila);
    RESP = [...srv, ...pend];
  } catch { RESP = local; }
  ls.set("resp." + U.id, RESP.slice(-5000));
}
// Retos del día hechos: se guardan en el dispositivo (con el detalle de cada
// pregunta) y en ortografia10_app_retos. Al entrar se traen los del servidor
// que falten aquí, para que el reto hecho en el móvil conste también en la
// tableta. Cuenta el primer intento de cada día, igual que en la clasificación.
async function cargarRetos() {
  if (!U) return false;
  const id = U.id;
  try {
    const filas = await leer("app_retos", `usuario=eq.${encodeURIComponent(id)}&select=fecha,puntos,aciertos,total,segundos,created_at&order=created_at.asc&limit=2000`);
    const t = ls.get("retos." + id, {});
    let cambio = false;
    for (const f of filas) {
      if (t[f.fecha]) continue;
      t[f.fecha] = { fecha: f.fecha, puntos: f.puntos, aciertos: f.aciertos, total: f.total, segundos: f.segundos, oficial: true, hist: histServidor(f) };
      cambio = true;
    }
    if (cambio) ls.set("retos." + id, t);
    return cambio;
  } catch { return false; }
}
// Detalle (acierto o fallo de cada pregunta) de un reto de hoy hecho en otro
// dispositivo, a partir de las respuestas subidas en esos dos minutos. La
// opción que se marcó no se guarda en el servidor. Si no cuadra, sin detalle.
function histServidor(f) {
  try {
    if (f.fecha !== hoyISO()) return [];
    const fin = new Date(f.created_at).getTime();
    const rs = RESP.filter((r) => { if (r.modo !== "reto") return false; const x = new Date(r.created_at).getTime(); return x > fin - (RETO_S + 30) * 1000 && x < fin + 30000; });
    const qs = preguntasReto(f.fecha);
    if (qs.length !== f.total || rs.length > qs.length || rs.filter((r) => r.acierto).length !== f.aciertos) return [];
    return qs.map((q, i) => ({ ok: !!(rs[i] && rs[i].acierto), f: rs[i] ? rs[i].ficha : q.f, area: q.area, bien: rs[i] && rs[i].ficha !== q.f ? "" : q.bien, elegido: null, sinDato: !!rs[i] }));
  } catch { return []; }
}
function registrar(q, ok, modo) {
  if (SIM) return; // en la simulación de un reto futuro no se guarda nada
  const fila = { usuario: U.id, area: q.area, ficha: q.f, formato: q.formato, acierto: ok, modo };
  RESP.push({ ...fila, created_at: new Date().toISOString() });
  ls.set("resp." + U.id, RESP.slice(-5000));
  encolar("app_respuestas", fila);
}
const ULTIMAS = 40, MIN = 5;
function notaArea(id) {
  const h = RESP.filter((r) => r.area === id).slice(-ULTIMAS);
  const ok = h.filter((r) => r.acierto).length;
  return { n: h.length, ok, nota: h.length ? (10 * ok) / h.length : null };
}
function notas() {
  const filas = AREAS.map((a) => ({ ...a, nom: a.n, ...notaArea(a.id) }));
  const firmes = filas.filter((f) => f.n >= MIN), algo = filas.filter((f) => f.n);
  const base = firmes.length ? firmes : algo;
  return { filas, global: base.length ? base.reduce((s, f) => s + f.nota, 0) / base.length : null, provisional: !firmes.length };
}
function statsFicha(id) {
  const h = RESP.filter((r) => r.ficha === id);
  const ult = h.slice(-20);
  return { n: h.length, ok: h.filter((r) => r.acierto).length, fallosRec: ult.filter((r) => !r.acierto).length, nota: ult.length ? (10 * ult.filter((r) => r.acierto).length) / ult.length : null };
}
const NIVELES = [[0, "Aprendiz", ""], [3, "En marcha", ""], [5, "Aprobado", ""], [6.5, "Notable", ""], [8.5, "Sobresaliente", ""], [9.5, "Matrícula", ""]];
function nivel(g) { let n = NIVELES[0]; for (const x of NIVELES) if ((g ?? 0) >= x[0]) n = x; return n; }
// Curso de referencia para recomendar fichas: sube con la nota global.
const cursoObjetivo = (g) => Math.max(2, Math.min(11, Math.round(1 + (g ?? 2.5) * 1.1)));

// ------------------------------------------------------------ cabecera
function pintarYo() {
  $yo.innerHTML = U ? `<span class="yo">Hola, <button id="cambiar" title="Ajustes">${esc(U.nombre)}</button></span>` : "";
  const b = $yo.querySelector("#cambiar"); if (b) b.onclick = () => ajustes();
}

// ------------------------------------------------------------ pantalla: ajustes (al tocar el nombre)
let alSalir = null; // lo que hay que parar si se sale de la pantalla tocando «Ortografía10»
function ponModo(m) { ls.set("modo", m); document.documentElement.classList.toggle("oscuro", m === "oscuro"); }
function ponLetra(l) { ls.set("letra", l); document.documentElement.classList.toggle("grande", l === "grande"); }
function ajustes() {
  pararReloj(); sesion = null; scrollTo(0, 0);
  const m = ls.get("modo", "claro");
  const g = ls.get("letra", "normal") === "grande";
  $main.innerHTML = `<h2>Ajustes</h2>
    <h3>Usuario</h3>
    <p>Has entrado como <b>${esc(U.nombre)}</b>.</p>
    <button class="btn big" id="cambiar-u">Cambiar de usuario</button>
    <h3>Modo</h3>
    <div class="modos">
      <button class="modo ${m === "claro" ? "on" : ""}" data-m="claro"><b>Claro</b>Negro sobre blanco</button>
      <button class="modo ${m === "oscuro" ? "on" : ""}" data-m="oscuro"><b>Oscuro</b>Blanco sobre negro</button>
    </div>
    <p class="sub">Los vídeos cortos también cambian: en modo claro se ven en blanco y en modo oscuro, en negro.</p>
    <h3>Tamaño de letra</h3>
    <div class="modos">
      <button class="modo ${g ? "" : "on"}" data-l="normal"><b>Normal</b>Como hasta ahora</button>
      <button class="modo ${g ? "on" : ""}" data-l="grande"><b>Grande</b>Textos y botones mayores</button>
    </div>
    <p class="sub">Se aplica a la portada, el reto, Entrenar, las reglas y el progreso. Los juegos y los vídeos cortos no cambian.</p>`;

  $main.querySelector("#cambiar-u").onclick = () => usuarios();
  $main.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { ponModo(b.dataset.m); ajustes(); });
  $main.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => { ponLetra(b.dataset.l); ajustes(); });
}

// ------------------------------------------------------------ pantalla: usuarios
async function usuarios() {
  pararReloj();
  $main.innerHTML = `<h2>¿Quién eres?</h2><p class="sub">Elige tu usuario o crea uno nuevo. Tu nota se guarda con tu nombre.</p><div class="usuarios" id="us"></div><div id="nuevo"></div>`;
  const pinta = () => {
    $main.querySelector("#us").innerHTML = USERS.map((u) => `<button class="usuario" data-u="${esc(u.id)}">${esc(u.nombre)}${U && U.id === u.id ? "<small>ahora</small>" : ""}</button>`).join("")
      + `<button class="usuario nuevo" id="crear">Nuevo<small>usuario</small></button>`;
    $main.querySelectorAll("[data-u]").forEach((b) => b.onclick = () => entrar(USERS.find((u) => u.id === b.dataset.u)));
    $main.querySelector("#crear").onclick = formNuevo;
  };
  pinta();
  if (!USERS.length) formNuevo();
  await cargarUsuarios();
  if ($main.querySelector("#us")) pinta();
}
function formNuevo() {
  let av = "";
  const n = $main.querySelector("#nuevo");
  n.innerHTML = `<h3>Nuevo usuario</h3><input class="txt" id="nom" placeholder="Tu nombre (Paco, Juan…)" maxlength="24" autocomplete="off">
    
    <button class="btn neg big" id="ok">Crear y entrar</button>`;
  n.querySelectorAll("[data-av]").forEach((b) => b.onclick = () => { av = b.dataset.av; n.querySelectorAll("[data-av]").forEach((x) => x.classList.toggle("on", x === b)); });
  const inp = n.querySelector("#nom"); inp.focus();
  const crear = () => {
    const nombre = inp.value.trim().replace(/\s+/g, " ");
    if (!nombre) return toast("Escribe un nombre");
    const ya = USERS.find((u) => u.nombre.toLowerCase() === nombre.toLowerCase());
    if (ya) { toast(`${ya.nombre} ya existe: entras con él`); return entrar(ya); }
    const u = { id: Math.random().toString(36).slice(2, 10), nombre, avatar: av };
    USERS.push(u); ls.set("usuarios", USERS);
    encolar("usuarios", u);
    entrar(u);
  };
  n.querySelector("#ok").onclick = crear;
  inp.onkeydown = (e) => { if (e.key === "Enter") crear(); };
  n.scrollIntoView({ behavior: "smooth" });
}
async function entrar(u) {
  U = u; ls.set("usuario", u); pintarYo();
  $main.innerHTML = `<p class="sub">Cargando tu nota…</p>`;
  await cargarRespuestas();
  await cargarRetos();
  menu();
}

// ------------------------------------------------------------ siempre al día
// La app suele quedarse abierta días en el móvil o la tableta. Cada vez que
// vuelve a primer plano se comprueba (sin caché) si hay una versión publicada
// más nueva y si el reto de hoy ya se hizo en otro dispositivo. La recarga
// solo se hace desde el menú, nunca en mitad de una partida, y una sola vez
// por versión (por si la red devolviera todavía la página antigua).
let versionNueva = null;
function recargarPorVersion() {
  try { if (sessionStorage.getItem("o10app.recarga") === versionNueva) return false; sessionStorage.setItem("o10app.recarga", versionNueva); } catch { return false; }
  location.reload();
  return true;
}
async function comprobarVersion() {
  if (!/^[0-9a-f]{7}$/.test(V)) return;
  try {
    const t = await (await fetch("./index.html?fresco=" + Date.now(), { cache: "no-store" })).text();
    const m = t.match(/Versión ([0-9a-f]{7})/);
    if (m && m[1] !== V) { versionNueva = m[1]; if ($main.querySelector(".mnu")) recargarPorVersion(); }
  } catch {}
}
let ultimaPuesta = Date.now();
async function ponerAlDia() {
  if (SIM || document.visibilityState !== "visible" || Date.now() - ultimaPuesta < 5000) return;
  ultimaPuesta = Date.now();
  try { navigator.serviceWorker?.getRegistration().then((r) => r && r.update()).catch(() => {}); } catch {}
  comprobarVersion();
  if (!U || !$main.querySelector(".mnu")) return;
  const dia = $main.dataset.dia;
  await vaciarCola();
  const cambio = await cargarRetos();
  if ((cambio || dia !== hoyISO()) && $main.querySelector(".mnu")) menu();
}
document.addEventListener("visibilitychange", ponerAlDia);
addEventListener("pageshow", (e) => { if (e.persisted) ponerAlDia(); });
addEventListener("online", ponerAlDia);
setInterval(ponerAlDia, 10 * 60 * 1000);

// ------------------------------------------------------------ pantalla: menú
const misRetos = () => EJ_RETOS || ls.get("retos." + U.id, {});
function retoHecho(fecha = hoyISO()) { return misRetos()[fecha] || null; }
// Frase del día: homenaje a quienes usan bien el español. Una por día, igual para todos.
const FRASES = [
  ["Despacito y buena letra: el hacer las cosas bien importa más que el hacerlas.", "Antonio Machado", "«Proverbios y cantares», en *Nuevas canciones*"],
  ["¡Intelijencia, dame el nombre exacto de las cosas!", "Juan Ramón Jiménez", "*Eternidades* (Juan Ramón escribía «intelijencia» con jota)"],
  ["La pluma es lengua del alma.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["El que lee mucho y anda mucho ve mucho y sabe mucho.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["Verde que te quiero verde. Verde viento. Verdes ramas.", "Federico García Lorca", "«Romance sonámbulo»"],
  ["Caminante, no hay camino, se hace camino al andar.", "Antonio Machado", "*Campos de Castilla*"],
  ["Hoy es siempre todavía.", "Antonio Machado", "*Nuevas canciones*"],
  ["Lo bueno, si breve, dos veces bueno.", "Baltasar Gracián", "*Oráculo manual y arte de prudencia*"],
  ["¿Qué es poesía?, dices mientras clavas en mi pupila tu pupila azul. ¿Qué es poesía? ¿Y tú me lo preguntas? Poesía… eres tú.", "Gustavo Adolfo Bécquer", "«Rima XXI»"],
  ["Yo, que me figuraba el Paraíso bajo la especie de una biblioteca.", "Jorge Luis Borges", "«Poema de los dones»"],
  ["La vida no es la que uno vivió, sino la que uno recuerda y cómo la recuerda para contarla.", "Gabriel García Márquez", "*Vivir para contarla*"],
  ["Puedo escribir los versos más tristes esta noche.", "Pablo Neruda", "*Veinte poemas de amor y una canción desesperada*"],
  ["Que toda la vida es sueño, y los sueños, sueños son.", "Pedro Calderón de la Barca", "*La vida es sueño*"],
  ["Poderoso caballero es don Dinero.", "Francisco de Quevedo", "letrilla «Poderoso caballero es don Dinero»"],
  ["Tristes guerras si no es amor la empresa.", "Miguel Hernández", "*Cancionero y romancero de ausencias*"],
];
// Fija por decisión de Paco (2026-12-08) hasta que se decida cómo se eligen las frases.
const FRASE_FIJA = ["El que lee mucho y anda mucho ve mucho y sabe mucho.", "Miguel de Cervantes", "*Don Quijote de la Mancha*, segunda parte"];
// Atribución de una cita: «Autor, obra», con *cursiva* para libros y «comillas» para poemas.
const refCita = (autor, obra) => `${esc(autor)}, ${esc(obra).replace(/\*([^*]+)\*/g, "<i>$1</i>")}`;
function fraseDelDia(fecha = hoyISO()) { if (FRASE_FIJA) return FRASE_FIJA; const r = semilla("ortografia10-frase-" + fecha); return FRASES[Math.floor(r() * FRASES.length)]; }

// «Ver citas de días anteriores» (Paco, 2026-12-22): la frase de cada día pasado, de ayer hacia atrás.
// Los días seguidos con la misma frase se juntan en una sola entrada («Del 8 al 21 de diciembre»).
const FRASE_DESDE = "2026-12-08"; // primer día con frase del día en la portada
function citasAnteriores() {
  sesion = null; pararReloj(); scrollTo(0, 0);
  const dia = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const dm = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  const grupos = [];
  for (let f = dia(hoyISO(), -1), i = 0; f >= FRASE_DESDE && i < 3660; f = dia(f, -1), i++) {
    const fr = fraseDelDia(f), g = grupos[grupos.length - 1];
    if (g && g.fr[0] === fr[0]) g.de = f; else grupos.push({ fr, de: f, a: f });
  }
  const rotulo = (g) => { if (g.de === g.a) { const t = fechaBonita(g.a); return t.charAt(0).toUpperCase() + t.slice(1); }
    return g.de.slice(0, 7) === g.a.slice(0, 7) ? `Del ${+g.de.slice(8)} al ${dm(g.a)}` : `Del ${dm(g.de)} al ${dm(g.a)}`; };
  const una = (g) => `<figure class="cita cita-lista"><span class="k">${esc(rotulo(g))}</span>
      <blockquote>«${esc(sinPunto(g.fr[0]))}».</blockquote><figcaption>${refCita(g.fr[1], g.fr[2])}</figcaption></figure>`;
  // De quince en quince: el resto solo aparece al pulsar «Ver más».
  const TANDA = 15; let vistas = 0;
  $main.innerHTML = `<h2>Citas de días anteriores</h2><div id="citas-ant"></div>
    ${grupos.length ? "" : `<p class="sub">Todavía no hay citas de días anteriores.</p>`}
    <button class="btn" id="citas-mas" style="width:100%;display:none">Ver más</button>`;
  const $l = $main.querySelector("#citas-ant"), $mas = $main.querySelector("#citas-mas");
  const mas = () => { $l.insertAdjacentHTML("beforeend", grupos.slice(vistas, vistas + TANDA).map(una).join("")); vistas += TANDA; $mas.style.display = vistas >= grupos.length ? "none" : ""; };
  $mas.onclick = mas; mas();
}

// Racha: días seguidos con alguna respuesta, terminando hoy (o ayer, si hoy aún no ha jugado).
const diaDe = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function racha() {
  const dias = new Set(RESP.map((r) => r.created_at && diaDe(r.created_at)));
  const d = new Date(); let n = 0;
  if (!dias.has(diaDe(d))) d.setDate(d.getDate() - 1);
  while (dias.has(diaDe(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function deHoy() {
  const h = RESP.filter((r) => r.created_at && diaDe(r.created_at) === hoyISO());
  const ok = h.filter((r) => r.acierto).length;
  return { n: h.length, ok, nota: h.length ? (10 * ok) / h.length : null };
}
// Nota global calculada solo con las respuestas anteriores a «hasta» (para ver la evolución).
function notaGlobalHasta(hasta) {
  const prev = RESP; RESP = prev.filter((x) => x.created_at && x.created_at <= hasta);
  try { return notas().global; } finally { RESP = prev; }
}
function evolucion(dias = 14) {
  const out = [], d = new Date(); d.setHours(23, 59, 59, 999);
  for (let k = dias - 1; k >= 0; k--) { const t = new Date(d); t.setDate(d.getDate() - k); out.push(notaGlobalHasta(t.toISOString())); }
  return out;
}
function sparkline(vals) {
  const pts = vals.map((v, i) => [i, v]).filter(([, v]) => v != null);
  if (pts.length < 2) return "";
  const W = 84, H = 30, n = vals.length - 1, lo = Math.min(...pts.map((p) => p[1])), hi = Math.max(...pts.map((p) => p[1]));
  const rg = Math.max(0.5, hi - lo), X = (i) => (i / n) * (W - 4) + 2, Y = (v) => H - 3 - ((v - lo) / rg) * (H - 6);
  const d = pts.map(([i, v], k) => `${k ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const [li, lv] = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Evolución de tu nota en los últimos 14 días"><path d="${d}" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(li).toFixed(1)}" cy="${Y(lv).toFixed(1)}" r="3" fill="#000"/></svg>`;
}
// ------------------------------------------------------------ versiones del marcador (2026-12-12)
// Paco quiere comparar varias maquetaciones del cuadro de la portada. Cada versión pinta los
// mismos cuatro datos: nota, racha, faltas en dos folios y faltas en diez mensajes de texto.
const MARCADORES = [
  ["a", 1, "Con racha", "La primera que hubo en la portada, con la racha de días seguidos."],
  ["b", 2, "Cifras grandes", "Solo dos tamaños: la cifra grande y una línea debajo."],
  ["e", 5, "Nota protagonista", "La nota en grande y los otros tres datos al lado."],
  ["f", 6, "Cuatro cifras", "Rótulo arriba y cifra muy grande, sin texto debajo."],
  ["g", 7, "Actual con mensajes", "Las cuatro secciones de ahora. En negrita solo la cifra; el resto, en letra normal."],
  ["h", 8, "Actual con cifras más grandes", "Como la 7, con las cifras más grandes."],
  ["i", 9, "Conversación", "La cifra en grande y la frase sigue en pequeño: «8 faltas, y eso quita puntos»."],
  ["j", 10, "Faltas como el «/ 10»", "El número en grande y «faltas» en pequeño, igual que «7,58 / 10»."],
  ["k", 11, "Con «deslices»", "Como la 7. En el examen son faltas; en los mensajes, deslices."],
  ["l", 12, "Con «despistes»", "Como la 7. En los mensajes, despistes."],
  ["m", 13, "Con «gazapos»", "Como la 7. En los mensajes, gazapos."],
  ["n", 14, "Con «erratas»", "Como la 7. En los mensajes, erratas."],
  ["o", 15, "Sin sustantivo", "Como la 7. En los mensajes, «te equivocarías 4 veces»."],
  ["p", 16, "Gazapos que se cuelan", "Como la 7. En los mensajes: «Hoy se te colarían 4 gazapos»."],
  ["q", 17, "Con «patinazos»", "Como la 7. En los mensajes: «Hoy darías 4 patinazos»."],
  ["r", 18, "Con «resbalones»", "Como la 7. En los mensajes: «Hoy darías 4 resbalones»."],
  ["s", 19, "Con «tropiezos»", "Como la 7. En los mensajes: «Hoy tendrías 4 tropiezos»."],
  ["t", 20, "Con «lapsus»", "Como la 7. En los mensajes: «Hoy tendrías 4 lapsus»."],
  ["u", 21, "Con «descuidos»", "Como la 7. En los mensajes: «Hoy tendrías 4 descuidos»."],
  ["w", 22, "Con «borrones»", "Como la 7. En los mensajes: «Hoy echarías 4 borrones»."],
  ["r1", 23, "Remates distintos", "Como la 16, sin repetir «Y eso»: «Y eso quita puntos» y «Dicen mucho de ti»."],
  ["r2", 24, "Remates distintos", "Como la 16, sin repetir «Y eso»: «Te quitan puntos» y «Y eso dice mucho de ti»."],
  ["r3", 25, "Remates distintos", "Como la 16, sin repetir «Y eso»: «Y eso quita puntos» y «Quien los lee se fija»."],
  ["r4", 26, "Remates distintos", "Como la 16, sin repetir «Y eso»: «Bajan tu nota» y «Y eso dice mucho de ti»."],
  ["r5", 27, "Remates distintos", "Como la 16, sin repetir «Y eso»: «Y eso quita puntos» y «Así te leen los demás»."],
  ["r6", 28, "Remates distintos", "Como la 16, sin repetir «Y eso»: «Cada una resta» y «Cada uno se nota»."],
];
// Palabra de la casilla de los mensajes, para no repetir «faltas» (singular, plural, rótulo).
const PALABRA_MSJ = { k: ["desliz", "deslices"], l: ["despiste", "despistes"], m: ["gazapo", "gazapos"], n: ["errata", "erratas"], o: ["vez", "veces", "Si escribieras diez mensajes de texto, hoy te equivocarías"],
  p: ["gazapo", "gazapos", "Si escribieras diez mensajes de texto, hoy se te colarían"], q: ["patinazo", "patinazos", "Si escribieras diez mensajes de texto, hoy darías"], r: ["resbalón", "resbalones", "Si escribieras diez mensajes de texto, hoy darías"], s: ["tropiezo", "tropiezos", "Si escribieras diez mensajes de texto, hoy tendrías"], t: ["lapsus", "lapsus", "Si escribieras diez mensajes de texto, hoy tendrías"], u: ["descuido", "descuidos", "Si escribieras diez mensajes de texto, hoy tendrías"], w: ["borrón", "borrones", "Si escribieras diez mensajes de texto, hoy echarías"] };
// Versiones con la rejilla actual de cuatro secciones (reto, nota con gráfica, examen, mensajes).
// Remates que no repiten «Y eso» en las dos casillas de abajo (examen, mensajes en plural, mensajes en singular).
const REMATE = { r1: ["Y eso quita puntos.", "Dicen mucho de ti.", "Dice mucho de ti."], r2: ["Te quitan puntos.", "Y eso dice mucho de ti.", "Y eso dice mucho de ti."], r3: ["Y eso quita puntos.", "Quien los lee se fija.", "Quien lo lee se fija."], r4: ["Bajan tu nota.", "Y eso dice mucho de ti.", "Y eso dice mucho de ti."], r5: ["Y eso quita puntos.", "Así te leen los demás.", "Así te leen los demás."], r6: ["Cada una resta.", "Cada uno se nota.", "Y se nota."] };
const REJILLA = ["g", "h", "i", "j", ...Object.keys(PALABRA_MSJ), ...Object.keys(REMATE)];
function marcadorRejilla(v, ej) {
  const r = retoHecho(), d = { ...marcadorDatos(), ...(ej || {}) };
  const nRetos = Object.keys(misRetos()).length;
  const num = (x) => (Number.isInteger(x) ? String(x) : f2(x));
  let ev = evolucion(14);
  if (ej && ev.filter((x) => x != null).length < 2) ev = [6.9, 6.9, 7, 7, 7.1, 7.1, 7.1, 7.08, 7.08, 7.2, 7.4, 7.5, 7.58, 7.58];
  const tend = d.dif == null ? (d.nota == null ? "Juega para tener nota." : "Tu primera semana.") : Math.abs(d.dif) < 0.05 ? "Igual que hace una semana." : `${d.dif > 0 ? "Sube" : "Baja"} ${d.dif.toFixed(1).replace("-", "").replace(".", ",")} esta semana.`;
  const sub = d.racha > 1 ? `Llevas ${d.racha} días seguidos` : nRetos ? `Has completado ${nRetos} ${nRetos === 1 ? "reto" : "retos"}` : "Aún no has completado ninguno";
  const celda = (k, v2, s2, extra = "") => `<div class="sc"><span class="k">${k}</span><div class="sc-v"><b>${v2}</b>${extra}</div>${s2 ? `<small>${s2}</small>` : ""}</div>`;
  const rm = REMATE[v], pm = PALABRA_MSJ[v] || (rm && PALABRA_MSJ.p);
  const faltas = (n, largo, corto, pal = ["falta", "faltas"]) => {
    if (n == null) return ["—", "Juega para calcularlo."];
    const u = pal[n === 1 ? 0 : 1];
    if (v === "i") return [`<span class="g">${n} ${u}</span>, ${corto}`, ""];
    return [v === "j" ? `${n}<span class="sobre"> ${u}</span>` : `${n} ${u}`, largo];
  };
  const [vx, sx] = faltas(d.fx, d.fx > 2 ? (rm ? rm[0] : "Y eso quita puntos.") : "Con dos o menos no restan.", d.fx > 2 ? "y eso quita puntos." : "y con dos o menos no restan.");
  const [vm, sm] = faltas(d.fm, d.fm > 0 ? (rm ? rm[d.fm === 1 ? 2 : 1] : "Y eso dice mucho de ti.") : "Y eso habla bien de ti.", d.fm > 0 ? "y eso dice mucho de ti." : "y eso habla bien de ti.", pm);
  return `<section class="score mk-r mk-${pm ? "g" : v}">
      ${celda("Reto del día", r ? `${num((10 * r.aciertos) / r.total)}<span class="sobre"> / 10</span>` : "Pendiente", r ? `${sub}. <a href="#" class="sc-a" data-sc="compartir">Compartir</a>` : `<a href="#" class="sc-a" data-sc="jugar">Jugar ahora</a>. ${sub}.`, r ? `<a href="#" class="sc-a sc-re" data-sc="jugar">Volver a jugar</a>` : "")}
      ${celda("Tu nota a día de hoy", d.nota == null ? "—" : `${f2(d.nota)}<span class="sobre"> / 10</span>`, tend, sparkline(ev))}
      ${celda("En un examen de dos folios, hoy cometerías", vx, sx)}
      ${celda((pm && pm[2]) || "Si escribieras diez mensajes de texto, hoy cometerías", vm, sm)}
    </section>`;
}
function marcadorDatos() {
  const { global } = notas(), ra = racha();
  const rec = RESP.slice(-100), okRec = rec.filter((x) => x.acierto).length;
  const tasa = rec.length >= 10 ? (1 - okRec / rec.length) * 6 / 100 : null;
  const ev = evolucion(14), hace7 = ev[ev.length - 8];
  // Dos folios: unas 600 palabras. Diez mensajes de texto: unas 300 palabras (30 por mensaje).
  return { nota: global, dif: global != null && hace7 != null ? global - hace7 : null, racha: ra, fx: tasa == null ? null : Math.round(tasa * 600), fm: tasa == null ? null : Math.round(tasa * 300) };
}
function marcadorHTML(v, d) {
  const NUM = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const nReglas = (n) => (n === 1 ? "una regla" : `${NUM[n] || n} reglas`); // hasta diez, en letra
const f1 = (x) => x.toFixed(1).replace(".", ",");
  const nota = d.nota == null ? "—" : f2(d.nota);
  const tend = d.dif == null ? "" : Math.abs(d.dif) < 0.05 ? "Igual que hace una semana" : `${d.dif > 0 ? "Sube" : "Baja"} ${f1(Math.abs(d.dif))}`;
  const faltas = (n) => (n == null ? "—" : `${n} ${n === 1 ? "falta" : "faltas"}`);
  const dias = `${d.racha} ${d.racha === 1 ? "día" : "días"}`, seg = d.racha === 1 ? "seguido" : "seguidos";
  const pFx = d.fx == null ? "" : d.fx > 2 ? "Y eso quita puntos." : "Con dos o menos no restan.";
  const pFm = d.fm == null ? "" : d.fm > 0 ? "Y eso dice mucho de ti." : "Y eso habla bien de ti.";
  const n = (x) => (x == null ? "—" : String(x));
  if (v === "b") return `<section class="mk mk-b">
      <div><b>${nota}</b><span>Tu nota a día de hoy.${tend ? ` ${tend}.` : ""}</span></div>
      <div><b>${d.racha}</b><span>${d.racha === 1 ? "Día seguido" : "Días seguidos"}.</span></div>
      <div><b>${n(d.fx)}</b><span>${d.fx === 1 ? "Falta" : "Faltas"} en un examen de dos folios. ${pFx}</span></div>
      <div><b>${n(d.fm)}</b><span>${d.fm === 1 ? "Falta" : "Faltas"} en diez mensajes de texto. ${pFm}</span></div>
    </section>`;
  if (v === "c") return `<section class="mk mk-c">
      <p>Tu nota a día de hoy es <b>${nota}</b>.${tend ? ` ${tend} esta semana.` : ""}</p>
      <p>Llevas <b>${dias}</b> ${seg}.</p>
      <p>En un examen de dos folios, hoy cometerías <b>${faltas(d.fx)}</b>. ${pFx}</p>
      <p>En diez mensajes de texto cometerías <b>${faltas(d.fm)}</b>. ${pFm}</p>
    </section>`;
  if (v === "d") return `<section class="mk mk-d">
      <div><span>Tu nota a día de hoy</span><b>${nota}</b></div>
      <div><span>Días seguidos</span><b>${d.racha}</b></div>
      <div><span>Faltas en un examen de dos folios</span><b>${n(d.fx)}</b></div>
      <div><span>Faltas en diez mensajes de texto</span><b>${n(d.fm)}</b></div>
    </section>`;
  if (v === "e") return `<section class="mk mk-e">
      <div class="mk-e1"><span>Tu nota a día de hoy</span><b>${nota}</b><span>${tend ? `${tend}.` : ""}</span></div>
      <div class="mk-e2">
        <p><b>${d.racha}</b> ${d.racha === 1 ? "día seguido" : "días seguidos"}</p>
        <p><b>${n(d.fx)}</b> ${d.fx === 1 ? "falta" : "faltas"} en dos folios de examen</p>
        <p><b>${n(d.fm)}</b> ${d.fm === 1 ? "falta" : "faltas"} en diez mensajes de texto</p>
      </div>
    </section>`;
  return `<section class="mk mk-f">
      <div><span>Tu nota a día de hoy</span><b>${nota}</b></div>
      <div><span>Días seguidos</span><b>${d.racha}</b></div>
      <div><span>En un examen de dos folios, hoy cometerías</span><b>${faltas(d.fx)}</b></div>
      <div><span>En diez mensajes de texto cometerías</span><b>${faltas(d.fm)}</b></div>
    </section>`;
}
// Por defecto, la versión 13 («gazapos»): es la que Paco quiere ver en todos sus dispositivos (2026-12-21).
// Quien tenía guardada la anterior con racha pasa una sola vez a la 13; después puede volver a elegir la que quiera.
const MARCADOR_DEF = "m";
if (!ls.get("marcador.def13", false)) { if (ls.get("marcador", "a") === "a") ls.set("marcador", MARCADOR_DEF); ls.set("marcador.def13", true); }
const marcadorElegido = () => { const v = ls.get("marcador", MARCADOR_DEF); return MARCADORES.some((m) => m[0] === v) ? v : MARCADOR_DEF; };
const marcadorPinta = (v, d, ej) => (REJILLA.includes(v) ? marcadorRejilla(v, ej) : marcadorHTML(v, d));
const enlacesMarcador = () => `<p class="ver-prog"><a href="#" class="sc-a sc-mini" data-sc="versiones">Ver versiones de este cuadro</a><a href="#" class="sc-a" data-sc="progreso">Ver tu progreso</a></p>`;
// Si una cifra con su palabra no cabe en la casilla (palabras largas, móviles estrechos), se encoge hasta caber.
function ajustarMarcador() {
  document.querySelectorAll(".mk-r .sc").forEach((sc) => {
    const b = sc.querySelector("b"); if (!b) return;
    b.style.fontSize = "";
    let f = parseFloat(getComputedStyle(b).fontSize);
    while (sc.scrollWidth > sc.clientWidth + 1 && f > 15) { f -= 1; b.style.fontSize = f + "px"; }
  });
}
new MutationObserver(ajustarMarcador).observe($main, { childList: true });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarMarcador);
addEventListener("resize", ajustarMarcador);
function versionesMarcador() {
  pararReloj(); scrollTo(0, 0);
  const ej = { nota: 7.58, dif: 0.5, racha: 7, fx: 8, fm: 4 }, el = marcadorElegido();
  const fuera = ls.get("marcador.descartadas", []).filter((x) => x !== el);
  const ver = MARCADORES.filter((m) => !fuera.includes(m[0]));
  $main.innerHTML = `<h2>Versiones del marcador</h2>
    <p class="sub">La primera lleva tus datos; las demás, datos de ejemplo. Elige la que más te guste y la verás en la portada con tus datos.</p>
    ${ver.map(([id, n, nom, des]) => `<div class="mk-caja">
      <h3>Versión ${n}. ${nom}</h3>
      <p class="sub">${des}</p>
      ${id === "a" ? scorecard(false, true) : marcadorPinta(id, ej, ej)}
      <p class="mk-usar">${id === el ? "<b>Es la que está en la portada.</b>" : `<a href="#" class="sc-a" data-usar="${id}">Usar esta en la portada</a><a href="#" class="sc-a" data-fuera="${id}">Descartar</a>`}</p>
    </div>`).join("")}
    ${fuera.length ? `<p class="mk-usar mk-rec">${fuera.length === 1 ? "Has descartado una versión." : `Has descartado ${fuera.length} versiones.`} <a href="#" class="sc-a" id="mk-rec">Volver a mostrarlas</a></p>` : ""}`;
  $main.querySelectorAll("[data-sc]").forEach((a) => a.onclick = (e) => e.preventDefault());

  $main.querySelectorAll("[data-usar]").forEach((a) => a.onclick = (e) => { e.preventDefault(); ls.set("marcador", a.dataset.usar); menu(); });
  $main.querySelectorAll("[data-fuera]").forEach((a) => a.onclick = (e) => { e.preventDefault(); // la caja se queda en su sitio, marcada; deja de salir la próxima vez que se abra esta pantalla
    const id = a.dataset.fuera, l = ls.get("marcador.descartadas", []), ya = l.includes(id);
    ls.set("marcador.descartadas", ya ? l.filter((x) => x !== id) : [...l, id]); a.textContent = ya ? "Descartar" : "Descartada"; a.closest(".mk-caja").classList.toggle("mk-desc", !ya); });
  const rec = $main.querySelector("#mk-rec"); if (rec) rec.onclick = (e) => { e.preventDefault(); ls.set("marcador.descartadas", []); versionesMarcador(); };
}
function scorecard(enlace = true, actual = false) {
  if (!actual && marcadorElegido() !== "a") return marcadorPinta(marcadorElegido(), marcadorDatos()) + (enlace ? enlacesMarcador() : "");
  const { global } = notas(), r = retoHecho(), ra = racha();
  const nRetos = Object.keys(misRetos()).length;
  const notaReto = r ? (10 * r.aciertos) / r.total : null;
  const num = (x) => (Number.isInteger(x) ? String(x) : f2(x));
  // Faltas en 2 folios (4 caras, unas 600 palabras) con tus últimas 100 respuestas: (1 − aciertos) × 6 por cada 100 palabras.
  const rec = RESP.slice(-100), okRec = rec.filter((x) => x.acierto).length;
  const fx = rec.length >= 10 ? Math.round((1 - okRec / rec.length) * 6 * 600 / 100) : null;
  // Tendencia: nota de hoy frente a la de hace 7 días.
  const ev = evolucion(14), hace7 = ev[ev.length - 8], dif = global != null && hace7 != null ? global - hace7 : null;
  const tend = dif == null ? (global == null ? "Juega para tener nota." : "Tu primera semana.") : Math.abs(dif) < 0.05 ? "Igual que hace una semana." : `${dif > 0 ? "Sube" : "Baja"} ${f2(Math.abs(dif))} esta semana.`;
  const retosTxt = nRetos ? `Has completado ${nRetos} ${nRetos === 1 ? "reto" : "retos"}` : "Aún no has completado ninguno";
  const celda = (k, v, s, extra = "") => `<div class="sc"><span class="k">${k}</span><div class="sc-v"><b>${v}</b>${extra}</div><small>${s}</small></div>`;
  return `<section class="score">
      ${celda("Reto del día", r ? `${num(notaReto)}<span class="sobre"> / 10</span>` : "Pendiente", r ? `${retosTxt}. <a href="#" class="sc-a" data-sc="compartir">Compartir</a>` : `<a href="#" class="sc-a" data-sc="jugar">Jugar ahora</a>. ${retosTxt}.`, r ? `<a href="#" class="sc-a sc-re" data-sc="jugar">Volver a jugar</a>` : "")}
      ${celda("Tu nota a día de hoy", global == null ? "—" : `${f2(global)}<span class="sobre"> / 10</span>`, tend, sparkline(ev))}
      ${celda("En un examen de dos folios, hoy cometerías", fx == null ? "—" : `${fx} ${fx === 1 ? "falta" : "faltas"}`, fx == null ? "Juega para calcularlo." : fx > 2 ? "Y eso quita puntos." : "Con dos o menos no restan.")}
      ${celda("Racha de días seguidos", String(ra), ra ? (ra === 1 ? "Un día jugando." : `${ra} días jugando.`) : "Juega hoy para empezar.")}
    </section>
    ${enlace ? enlacesMarcador() : ""}`;
}
function menu() {
  if (versionNueva && recargarPorVersion()) return;
  pararReloj(); scrollTo(0, 0);
  const r = retoHecho(), [fr, autor, obra] = fraseDelDia();
  $main.dataset.dia = hoyISO();
  const item = (ir, t, d, cls = "") => `<button class="mi ${cls}" data-ir="${ir}"><b>${t}</b><small>${d}</small></button>`;
  const toca = EJEMPLO ? null : hoyToca();
  const it = {
    reto: { t: "Reto del día", d: "Diez preguntas cronometradas. El mismo para todos." },
    practicar: { t: "Entrenar", d: toca ? `Hoy toca: ${toca.titulo.replace(/\.$/, "").replace(/^\p{Lu}(?=[\p{Ll} ])/u, (c) => c.toLowerCase())}${/[?!]$/.test(toca.titulo) ? "" : "."}` : "Te lleva justo a lo que te toca." },
    juegos: { t: "Jugar", d: "Juegos de habilidad para practicar la ortografía." },
    reels: { t: "Vídeos cortos", d: "Para aprender sin esfuerzo. Pasan solos." },
    fichas: { t: "Índice", d: "Todas las reglas y habilidades, para entrenar lo que quieras." },
  };
  const cita = `<figure class="cita">
      <span class="k">Frase del día</span>
      <blockquote>«${esc(sinPunto(fr))}».</blockquote>
      <figcaption>${refCita(autor, obra)}</figcaption>
    </figure>`;
  const lema = `<p class="lema"><b>Ortografía10</b> rinde homenaje a quienes escriben bien en español.</p>
    <p class="cita-ant"><a href="#" data-citas>Ver citas de días anteriores</a></p>`;
  // La portada publicada se elige en ortografia10/portada/ (prueba «portadas» de ortografia10_ab).
  const pv = PT.VARIANTES.find((x) => x.k === (PORT_VER || PORT)) || PT.VARIANTES[0];
  // Con el reto de hoy hecho, el menú no ofrece «Volver a jugar el reto del día» (Paco, 2026-12-22):
  // queda el enlace «Volver a jugar» del marcador. La variante «d» enseña arriba el resultado.
  const abv = AB_PORTADA || pv.ab || null;
  // Algunas variantes cambian también la cabecera (campo cab): vale para toda la App mientras esté esa portada.
  if (pv.cab) document.body.dataset.cab = pv.cab; else delete document.body.dataset.cab;
  document.querySelector("header").dataset.fecha = mayus(fechaBonita(hoyISO()));
  if (PT.tiene(pv.k) || pv.cab) { if (!document.getElementById("pt-css")) { const st = document.createElement("style"); st.id = "pt-css"; st.textContent = PT.CSS; document.head.appendChild(st); } }
  if (PT.tiene(pv.k)) {
    $main.innerHTML = PT.pinta(pv.k, { sc: scorecard(), r, d: marcadorDatos(), it, cita, lema, fecha: fechaBonita(hoyISO()), hoyN: deHoy().n, nombre: esc(U.nombre) });
  } else $main.innerHTML = `
    ${scorecard()}
    <nav class="mnu">
      ${r && abv === "d" ? item("compartir", `Has sacado ${r.aciertos} de ${r.total} en el reto de hoy`, "Ver el resultado y compartirlo.") : ""}
      ${Object.entries(it).filter(([k]) => k !== "reto" || !r).map(([k, x]) => item(k, x.t, x.d)).join("")}
    </nav>
    ${cita}
    ${lema}`;
  $main.querySelectorAll("[data-yo]").forEach((b) => b.onclick = () => { if (!EJEMPLO) $yo.querySelector("#cambiar")?.click(); });
  if (EJEMPLO) $main.querySelectorAll("[data-ir], .sc-a").forEach((b) => b.onclick = (e) => e.preventDefault()); // maqueta: los botones no hacen nada
  else {
  $main.querySelectorAll("[data-citas]").forEach((x) => x.onclick = (e) => { e.preventDefault(); e.stopPropagation(); citasAnteriores(); });
  $main.querySelectorAll("[data-ir]").forEach((b) => b.onclick = () => ({ reto: retoIntro, compartir: () => resultadoReto(r), practicar: () => practicar(), juegos: () => juegosApp(), fichas: () => fichas(), reels })[b.dataset.ir]());
  $main.querySelectorAll(".sc-a").forEach((a) => a.onclick = (e) => { e.preventDefault(); ({ jugar: retoIntro, compartir: () => resultadoReto(r), progreso, versiones: versionesMarcador })[a.dataset.sc](); });
  }
  abPortada(abv);
  if (AB_AMIGOS) import("../ab/clasificacion/amigos.js").then((m) => { if ($main.querySelector(".mnu")) m.pinta($main, AB_AMIGOS, { nota: notas().global }); });
}
// Prueba A/B «clasificacion» (maqueta de la clasificación de amigos, con datos de
// ejemplo): solo con ?amigos=b, c o d en la dirección. Sin él, no se carga nada.
const AB_AMIGOS = (() => { try { const v = new URLSearchParams(location.search).get("amigos"); return ["c", "d"].includes(v) ? v : null; } catch { return null; } })();
// Prueba A/B de la portada (ab.js, prueba «portada»): solo con ?ab=b, c o d en la
// dirección. Sin ese parámetro la portada no cambia. Recoloca lo ya pintado.
const AB_PORTADA = (() => { try { const v = new URLSearchParams(location.search).get("ab"); return ["b", "c", "d"].includes(v) ? v : null; } catch { return null; } })();
function abPortada(v) {
  if (!document.getElementById("ab-portada-css")) {
    const st = document.createElement("style"); st.id = "ab-portada-css";
    st.textContent = `
      .ab-prog { font-size: 13px; }
      .score + .mnu { margin-top: 0; }
      .ab-c.score, .ab-d.score { border-top: 0 !important; margin-top: 4px !important; }
      .ab-c.score { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
      .ab-c.score .sc { border-right: 1px solid #000 !important; padding: 12px 10px !important; border-bottom: 0 !important; min-height: 0; }
      .ab-c.score .sc:nth-child(2) { padding-left: 10px !important; }
      .ab-c.score .sc:last-child { border-right: 0 !important; padding-right: 0 !important; }
      .ab-c.score .sc.ab-nota { grid-column: 1 / -1; order: -1; border-right: 0 !important; border-bottom: 1px solid #000 !important; padding: 14px 0 !important; }
      .ab-c.score .sc:first-child { padding-left: 0 !important; }
      .ab-c.score .sc.ab-nota b { font-size: 52px; }
      .ab-c.score .sc.ab-nota b .sobre { font-size: 20px; }
      .ab-c.score .sc.ab-nota .spark { width: 120px; height: 44px; flex: 0 1 120px; }
      .ab-c.score .sc.ab-nota .ab-pie { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
      .ab-c.score .sc:not(.ab-nota) b { font-size: 21px; }
      .ab-c.score .sc:not(.ab-nota) .k { font-size: 12px !important; }
      .ab-dos { display: flex; gap: 16px; }
      .ab-comp { font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }
      .ab-comp2 { background: #000; color: #fff; border: 0; padding: 12px 14px; margin-top: 8px; width: 100%; }
      .ab-esq { position: relative; }
      .ab-comp3 { align-self: center; margin: 0 auto 0 14px; background: #fff; color: #000; border: 2px solid #000; padding: 6px 12px; font-size: 14px; }
      .ab-d-reto { display: block; width: 100%; text-align: left; background: #000; color: #fff; border: 0; padding: 16px 14px; margin: 14px 0 0; cursor: pointer; font: inherit; }
      .ab-d-reto b { display: block; font-family: var(--disp); font-weight: 800; font-size: 24px; line-height: 1.15; }
      .ab-d-reto small { display: block; font-size: 14px; margin-top: 4px; color: #fff !important; }
      .ab-d.score { margin-top: 0 !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; border-bottom: 1px solid #000 !important; }
      .ab-d.score .sc { border-bottom: 0 !important; border-right: 1px solid #000 !important; padding: 12px 10px !important; min-height: 0; }
      .ab-d.score .sc:first-child { padding-left: 0 !important; }
      .ab-d.score .sc:last-child { border-right: 0 !important; padding-right: 0 !important; }
      .ab-d.score .sc b { font-size: 21px; }
      .ab-d.score .sc .k { font-size: 12px !important; }
      .ab-d.score .spark { display: none; }
      .ab-d-ver { margin: 8px 0 18px !important; }
      html.grande .ab-c.score, html.grande .ab-d.score { grid-template-columns: minmax(0, 1fr) !important; }
      html.grande .ab-c.score .sc, html.grande .ab-d.score .sc { border-right: 0 !important; border-bottom: 1px solid #000 !important; padding: 12px 0 !important; }
      html.grande .ab-c.score .sc:last-child, html.grande .ab-d.score .sc:last-child { border-bottom: 0 !important; }
      html.grande .ab-c.score .sc.ab-nota b { font-size: 44px; }`;
    document.head.appendChild(st);
  }
  const sc = $main.querySelector(".score"), celdas = sc ? [...sc.querySelectorAll(".sc")] : [], prog = $main.querySelector('.ver-prog [data-sc="progreso"]');
  // Portada normal (nota de voz 13 de Paco): fuera el bloque de enlaces de debajo del marcador.
  // «Ver tu progreso» pasa a la casilla de la nota; las versiones del marcador siguen en ?ir=marcador.
  $main.querySelector(".ver-prog .sc-mini")?.remove();
  if (!sc || celdas.length < 4 || !prog) return;
  const nota = celdas[1]; nota.classList.add("ab-nota");
  if (!v) {
    const sm = document.createElement("small"); sm.className = "ab-prog"; sm.appendChild(prog); nota.appendChild(sm);
  } else if (v === "c") {
    sc.classList.add("ab-c");
    const pie = document.createElement("div"); pie.className = "ab-pie"; const tend = nota.querySelector("small");
    const sm = document.createElement("small"); sm.className = "ab-prog"; sm.appendChild(prog);
    nota.appendChild(pie); if (tend) pie.appendChild(tend); pie.appendChild(sm);
    // Prueba «compartir»: tres sitios para un botón de compartir la nota (maqueta: todavía no comparte).
    const comp = new URLSearchParams(location.search).get("comp");
    if (comp === "1") { const a = document.createElement("a"); a.href = "#"; a.className = "sc-a"; a.textContent = "Compartir"; a.onclick = (e) => e.preventDefault(); sm.append(" ", a); sm.classList.add("ab-dos"); }
    else if (comp === "2" || comp === "3") {
      const b = document.createElement("button"); b.type = "button"; b.className = "ab-comp ab-comp" + comp; b.textContent = comp === "2" ? "Compartir mi nota" : "Compartir";
      if (comp === "2") nota.appendChild(b); else nota.querySelector(".sc-v b").after(b); // pegado a la cifra (nota de voz 12)
    }
  } else {
    // D: primero se juega (reto en negro arriba); debajo, las cifras en una fila.
    sc.classList.add("ab-d");
    const reto = $main.querySelector(".mnu .mi");
    if (reto) { reto.classList.add("ab-d-reto"); reto.classList.remove("mi"); sc.before(reto); }
    celdas[0].remove();
    const sm = document.createElement("small"); sm.className = "ab-prog"; sm.appendChild(prog); nota.appendChild(sm);
  }
  $main.querySelector(".ver-prog")?.remove();
  ajustarMarcador();
}

// ------------------------------------------------------------ pantalla: progreso
// La variante publicada y las áreas que se enseñan se eligen en ortografia10/progreso/
// y se guardan en ortografia10_ab: prueba «progreso» (publicada:<k>) y «progreso-cats»
// (ids separados por comas, o «todas»). Vale lo último apuntado.
let PROG = ls.get("progreso", { v: "a", cats: null });
let PORT = ls.get("portada", "a");
async function cargarPortada() {
  try {
    const p = await leer("ab", "select=elegida&prueba=eq.portadas&elegida=like.publicada*&order=id.desc&limit=1");
    const v = p[0] ? p[0].elegida.slice(10) : "a", n = PT.VARIANTES.some((x) => x.k === v) ? v : "a", cambio = n !== PORT;
    PORT = n; ls.set("portada", n);
    return cambio;
  } catch { return false; }
}
async function cargarProgreso() {
  try {
    const [p, c] = await Promise.all([leer("ab", "select=elegida&prueba=eq.progreso&elegida=like.publicada*&order=id.desc&limit=1"), leer("ab", "select=elegida&prueba=eq.progreso-cats&order=id.desc&limit=1")]);
    const v = p[0] ? p[0].elegida.slice(10) : "a", ids = c[0] && c[0].elegida !== "todas" ? c[0].elegida.split(",").filter((x) => AREA[x]) : null;
    const n = { v: PG.VARIANTES.some((x) => x.k === v) ? v : "a", cats: ids && ids.length ? ids : null };
    const cambio = JSON.stringify(n) !== JSON.stringify(PROG);
    PROG = n; ls.set("progreso", n);
    return cambio;
  } catch { return false; }
}
const areasVisibles = (filas) => filas.filter((a) => !PROG.cats || PROG.cats.includes(a.id));
const faltasFolio = (lista) => { const rec = lista.slice(-100); return rec.length >= 10 ? Math.round((1 - rec.filter((x) => x.acierto).length / rec.length) * 6 * 600 / 100) : null; };
const gz = (fx) => (fx == null ? null : Math.round(fx / 2)); // diez mensajes de 30 palabras: la mitad que los dos folios, como en el marcador
// Todo lo que necesitan las variantes de app/progreso.js, calculado con las respuestas del usuario.
function datosProgreso() {
  const finDia = (k) => { const t = new Date(); t.setHours(23, 59, 59, 999); t.setDate(t.getDate() - k); return t; };
  const hace30 = finDia(30).toISOString(), ahora = notas(), ev = evolucion(30), retos = misRetos();
  const prev = RESP; RESP = prev.filter((x) => x.created_at && x.created_at <= hace30);
  let antes, faltasAntes; try { antes = notas(); faltasAntes = faltasFolio(RESP); } finally { RESP = prev; }
  const porDia = {};
  for (const r of RESP) if (r.created_at) { const x = (porDia[diaDe(r.created_at)] ||= { n: 0, ok: 0 }); x.n++; if (r.acierto) x.ok++; }
  const dias = [];
  for (let k = 34; k >= 0; k--) { const iso = diaDe(finDia(k)); dias.push({ iso, n: 0, ok: 0, ...porDia[iso], reto: retos[iso] ? { aciertos: retos[iso].aciertos, total: retos[iso].total } : null }); }
  const sem = dias.slice(-7), hace7 = ev[ev.length - 8];
  return {
    marcador: scorecard(false), nombre: U.nombre, global: ahora.global, globalAntes: antes.global, dif7: ahora.global != null && hace7 != null ? ahora.global - hace7 : null, ev,
    areas: areasVisibles(ahora.filas).map((a) => ({ id: a.id, nom: a.nom, nota: a.nota, n: a.n, antes: antes.filas.find((x) => x.id === a.id).nota })),
    dias, racha: racha(), faltas: faltasFolio(RESP), faltasAntes, gazapos: gz(faltasFolio(RESP)), gazaposAntes: gz(faltasAntes),
    retos: Object.values(retos).sort((a, b) => (a.fecha < b.fecha ? 1 : -1)).slice(0, 10), nRetos: Object.keys(retos).length,
    total: RESP.length, semana: { n: sem.reduce((s, x) => s + x.n, 0), ok: sem.reduce((s, x) => s + x.ok, 0), dias: sem.filter((x) => x.n).length },
  };
}
// La nota global al final de cada día, desde la primera respuesta hasta hoy (una sola pasada).
function historia() {
  const rs = RESP.filter((r) => r.created_at).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
  if (!rs.length) return [];
  const colas = {}, out = [], hoy = hoyISO();
  const global = () => { const f = Object.values(colas).filter((h) => h.length).map((h) => ({ n: h.length, nota: (10 * h.filter(Boolean).length) / h.length })); const firmes = f.filter((x) => x.n >= MIN), base = firmes.length ? firmes : f; return base.length ? base.reduce((s, x) => s + x.nota, 0) / base.length : null; };
  const d = new Date(diaDe(rs[0].created_at) + "T12:00:00"); let i = 0;
  for (let k = 0; k < 4000; k++) {
    const iso = diaDe(d);
    while (i < rs.length && diaDe(rs[i].created_at) <= iso) { const h = (colas[rs[i].area] ||= []); h.push(!!rs[i].acierto); if (h.length > ULTIMAS) h.shift(); i++; }
    out.push({ iso, nota: global() });
    if (iso >= hoy) break;
    d.setDate(d.getDate() + 1);
  }
  return out;
}
// ------------------------------------------------------------ Tu progreso (según la guía)
// La nota es relativa al nivel: una para Básico, otra para Medio y otra para Avanzado. Se pasa de nivel con un 8; con un 9 queda completado.
// La gráfica enseña la mejor nota alcanzada cada día, así que nunca baja.
function tresNiveles(E, abierto = null) {
  const act = nivelActual(E);
  return `<div class="tabla nivs">${G.NIVELES.map((n) => {
    const nota = notaNivel(E, n), f = faltanDe(E, n), tot = Object.values(REGLAS).filter((r) => r.niv === n && G.CAT[r.cat].peso > 0).length, hecho = (nota ?? 0) >= G.PASA - 1e-9;
    return `<button class="fila-a niv ${n === act ? "act" : ""}" data-nivel="${n}" aria-expanded="${abierto === n}"><span class="n">${n}${n === act ? ", tu nivel" : ""}</span><span class="v">${f1(nota)}</span><span class="bar"><i style="width:${(nota ?? 0) * 10}%"></i><u style="left:${G.PASA * 10}%"></u></span>
      <small>${(nota ?? 0) >= G.COMPLETO - 1e-9 ? "Completado" : hecho ? `Superado. Te ${f.length === 1 ? "queda" : "quedan"} ${nReglas(f.length)} para completarlo` : f.length === tot ? `${tot} reglas por delante` : `Te ${f.length === 1 ? "queda" : "quedan"} ${nReglas(f.length)} de ${tot}`}</small></button>
      ${abierto === n ? `<div class="idx-rs">${f.length ? f.sort((a, b) => E.st[b.id].e - E.st[a.id].e || a.dif - b.dif).map((r) => `<button class="idx-r" data-f="${r.id}"><span class="n">${esc(FICHAS[r.id].titulo)}</span>${casillas(E.st[r.id].e)}<small>Te falta ${G.ESC_FALTA[E.st[r.id].e]}</small></button>`).join("") : `<p class="sub">No te queda ninguna regla en este nivel.</p>`}</div>` : ""}`;
  }).join("")}</div>`;
}
let pgAbierto = null;
function progreso(o = {}) {
  sesion = null; pararReloj();
  const y = o.mantener ? scrollY : 0;
  const E = estado(), niv = nivelActual(E), nota = notaNivel(E, niv), prov = esProvisional(E), sigN = G.NIVELES[G.NIVELES.indexOf(niv) + 1];
  let max = 0; const serie = E.dias.map((d) => (max = Math.max(max, d.nota ?? 0)));
  const global = G.notaDe(REGLAS, E.st, null); if (serie.length) serie[serie.length - 1] = Math.max(max, global ?? 0);
  const retos = Object.values(misRetos()).sort((a, b) => (a.fecha < b.fecha ? 1 : -1)).slice(0, 5);
  $main.innerHTML = `<h2 data-pgv="guia">Tu progreso</h2>
    <div class="pgn"><span class="k">Nivel ${niv}</span><div class="pgn-n">${E.total ? f1(nota) : "—"}<small> / 10</small></div>
      <p>${prov ? "Nota provisional. " : ""}${sigN ? `Pasas al nivel ${sigN} cuando llegues a ${G.PASA}.` : `Completas el nivel con un ${G.COMPLETO}.`}</p></div>
    ${prov ? `<div class="pild"><p>Todavía no has jugado lo suficiente para saber tu nota. Haz una prueba si quieres conocerla en detalle.</p></div>
      <button class="btn neg big" id="prueba">Hacer la prueba de nivel</button>` : ""}
    ${serie.length > 1 ? `<h3>Tu avance</h3><div class="pg-graf">${sparkline(serie)}</div><p class="sub">Tu mejor nota de conjunto, día a día, desde que empezaste.</p>` : ""}
    <h3>Lo que te queda en cada nivel</h3>
    ${tresNiveles(E, pgAbierto)}
    <h3>Por categorías</h3>
    ${G.BLOQUES.map((b) => { const cs = G.CATS.filter((c) => c[0] === b && Object.values(REGLAS).some((r) => r.cat === c[1])); return cs.length ? `<p class="lab-a">${esc(b)}</p><div class="tabla">${cs.map(([, id, nom]) => { const n = G.notaDe(REGLAS, E.st, null, id); return `<button class="fila-a" data-icat="${id}"><span class="n">${esc(nom)}</span><span class="v">${f1(n)}</span><span class="bar"><i style="width:${(n ?? 0) * 10}%"></i></span></button>`; }).join("")}</div>` : ""; }).join("")}
    ${retos.length ? `<h3>Tus últimos retos</h3><div class="tabla">${retos.map((x) => `<div class="fila-a"><span class="n">${esc(mayus(fechaBonita(x.fecha)))}</span><span class="v">${x.aciertos} / ${x.total}</span></div>`).join("")}</div>` : ""}
    <button class="btn neg big" id="ent" style="margin-top:16px">Entrenar</button>
    ${prov ? "" : `<p class="cita-ant" style="margin-top:14px"><a href="#" id="prueba">Hacer la prueba de nivel</a></p>`}`;
  scrollTo(0, y);
  if (EJEMPLO) return;
  $main.querySelector("#prueba").onclick = (e) => { e.preventDefault(); pruebaIntro(); };
  $main.querySelector("#ent").onclick = () => practicar();
  $main.querySelectorAll("[data-nivel]").forEach((b) => b.onclick = () => { pgAbierto = pgAbierto === b.dataset.nivel ? null : b.dataset.nivel; progreso({ mantener: true }); });
  $main.querySelectorAll("[data-icat]").forEach((b) => b.onclick = () => indice({ cat: b.dataset.icat }));
  $main.querySelectorAll("button[data-f]").forEach((b) => b.onclick = () => ficha(b.dataset.f));
}

// ------------------------------------------------------------ Mecánicas (solo para diseño): cada tipo de ejercicio, para probarlo y valorarlo
// «Me gusta» y «Descartar» se guardan en la tabla ab con la prueba «mecanicas». Al pulsar no se mueve nada de la pantalla.
let MEC_V = null;
async function mecanicas() {
  sesion = null; pararReloj(); scrollTo(0, 0);
  let disp = null; try { disp = JSON.parse(localStorage.getItem("o10.dev")); } catch {}
  if (!disp) { disp = Math.random().toString(36).slice(2, 10); try { localStorage.setItem("o10.dev", JSON.stringify(disp)); } catch {} }
  if (!MEC_V) { MEC_V = {}; try { for (const x of await leer("ab", "select=elegida&prueba=eq.mecanicas&order=id.asc&limit=2000")) { const [k, v] = x.elegida.split(":"); if (k === "gusta") MEC_V[v] = "gusta"; else if (k === "descartada") MEC_V[v] = "descartada"; else if (k === "nada") delete MEC_V[v]; } } catch {} }
  const fams = [...new Set(G.MEC.map((m) => m[2]))];
  const est = { app: "Ya está en la App", nuevo: "Nuevo", apagado: "Apagado" };
  $main.innerHTML = `<h2>Tipos de ejercicio</h2>
    <p class="sub">Solo para diseño. Prueba cada tipo y márcalo. Al probar no se guarda ninguna respuesta.</p>
    <div class="pild"><span class="k">Qué pasa al responder</span><p>Si aciertas, pasa sola a la siguiente en cuatro segundos. Si fallas, ves la buena, el porqué y la regla en corto, con «Ver la regla» y «Ver el vídeo» debajo, y pasa sola en nueve segundos. Al segundo fallo en la misma regla entra solo el vídeo corto. Lo fallado vuelve al final de la partida.</p></div>
    ${fams.map((fam) => `<h3 class="idx-b">${esc(fam)}</h3>` + G.MEC.filter((m) => m[2] === fam).map(([id, , , paso, nom, desc, e]) => `<div class="mec ${MEC_V[id] || ""}" data-m="${id}"><b>${esc(nom)}</b><small>${paso ? `Escalón ${paso}: ${esc(G.ESC[paso].toLowerCase())}` : "Habilidades"}. ${est[e]}.</small><p>${esc(desc)}</p>
      <div class="fila"><button class="btn neg" data-probar="${id}">Probar</button><button class="btn" data-v="gusta">Me gusta</button><button class="btn" data-v="descartada">Descartar</button></div></div>`).join("")).join("")}
    <h3 class="idx-b">Fuera, por decisión tuya</h3>
    <p class="sub">Todo lo que obliga a escribir con el teclado. También quedan sin hacer, a la espera de tu opinión: «Toca todas las faltas», «Toca donde falta una coma», «¿Qué regla se ha roto?» y «Antes y después».</p>`;
  $main.querySelectorAll("[data-probar]").forEach((b) => b.onclick = () => practicar({ formato: b.dataset.probar, demo: true }));
  $main.querySelectorAll(".mec [data-v]").forEach((b) => b.onclick = () => {
    const caja = b.closest(".mec"), id = caja.dataset.m, v = MEC_V[id] === b.dataset.v ? "nada" : b.dataset.v;
    if (v === "nada") delete MEC_V[id]; else MEC_V[id] = v;
    caja.classList.remove("gusta", "descartada"); if (v !== "nada") caja.classList.add(v);
    fetch(`${CFG.url}/rest/v1/${T("ab")}`, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify({ prueba: "mecanicas", elegida: `${v}:${id}`, dispositivo: disp }) }).then((r) => { if (!r.ok) throw 0; }).catch(() => toast("No se ha podido guardar"));
  });
}

// Cómo se corrige la palabra mal escrita al responder: la variante que Paco ha publicado en la página de diseño tacha/
// (última fila «publicada:K» de la tabla ab con prueba «tacha»; sin ninguna, la A). Con ?tacha=K se prueba otra sin publicarla.
// Si el módulo no carga, se corrige como antes (clases .op-tach y .corr). falloK: cómo se marca lo tocado por error cuando
// está bien escrito (última fila «fallo:K»; sin ninguna, la S: no se pinta de rojo).
const ROJO_VALE = new Set(["elige", "eligeM", "frase", "separa"]); // formatos en los que la opción equivocada sí está mal escrita
let TACHA = null, falloK = ls.get("tachafallo", "S"), tachaK = new URLSearchParams(location.search).get("tacha") || ls.get("tacha", "A");
import("../tacha/tacha.js?v=" + V).then(async (M) => {
  M.poneCSS(); TACHA = M;
  if (!new URLSearchParams(location.search).get("tacha")) try { tachaK = M.publicadaDe(await leer("ab", "select=elegida&prueba=eq.tacha&elegida=like.publicada:*&order=id.desc&limit=1")); ls.set("tacha", tachaK); } catch {}
  try { falloK = M.falloDe(await leer("ab", "select=elegida&prueba=eq.tacha&elegida=like.fallo:*&order=id.desc&limit=1")); ls.set("tachafallo", falloK); } catch {}
}).catch(() => {});

// ------------------------------------------------------------ pintar una pregunta (devuelve {ok, elegido})
function pintarPregunta(q, cont) {
  return new Promise((res) => {
    const cab = "";
    if (q.k === "op") {
      cont.innerHTML = `${cab}<p class="enun">${esc(q.enun)}</p>${q.palabra ? `<div class="palabra">${q.palabra}</div>` : ""}${q.frase ? `<p class="frase">${q.frase}</p>` : ""}
        <div class="ops ${q.lay === "fr" ? "" : q.lay}">${q.ops.map((o, i) => `<button class="op ${q.lay === "fr" ? "fr" : ""}" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
      cont.querySelectorAll(".op").forEach((b) => b.onclick = () => {
        const i = +b.dataset.i, ok = i === q.ok;
        cont.querySelectorAll(".op").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add("ok"); });
        // El rojo solo cae sobre lo que está mal escrito de verdad (pedido por Paco el 2026-12-22). Si lo tocado por error es una palabra
        // correcta, «Bien», «Aguda»…, se marca sin rojo (marcaFallo de tacha/tacha.js) para que no parezca que la falta está ahí.
        if (!ok && q.formato !== "intruso") { if (TACHA && !ROJO_VALE.has(q.formato)) TACHA.marcaFallo(b, falloK); else b.classList.add("mal"); }
        if (!ok && q.formato === "intruso" && !(TACHA && q.mal && q.bien)) b.classList.add("mal");
        if (TACHA && q.formato === "bienmal" && q.mal && q.bien && q.bien !== q.mal && cont.querySelector(".palabra")) TACHA.corrige(cont.querySelector(".palabra"), q.mal, q.bien, tachaK, { color: true });
        // En «¿Cuál está mal escrita?», la palabra con la falta queda tachada y con la forma correcta al lado (pedido por Paco el 2026-12-22).
        if (q.formato === "intruso" && q.mal && q.bien) { const x = cont.querySelector(`.op[data-i="${q.ok}"]`);
          if (TACHA) TACHA.corrige(x, q.mal, q.bien, tachaK, { fallo: ok ? null : b, fk: falloK, tras: cont.querySelector(".ops") });
          else x.innerHTML = `<span class="op-tach">${esc(q.mal)}</span> <span class="op-bien">${esc(q.bien)}</span>`; }
        res({ ok, elegido: q.ops[i] });
      });
    } else if (q.k === "letra") {
      cont.innerHTML = `<p class="enun">${esc(q.enun)}</p><div class="sils letras">${[...q.base].map((c, i) => (q.toc.includes(i) ? `<button data-i="${i}">${esc(c)}</button>` : `<span>${esc(c)}</span>`)).join("")}</div>
        <button class="btn nohay" id="nohay">No lleva tilde</button>`;
      const fin = (i) => {
        const ok = i === q.ok, b = i >= 0 ? cont.querySelector(`.letras button[data-i="${i}"]`) : cont.querySelector("#nohay");
        cont.querySelectorAll("button").forEach((x) => { x.disabled = true; });
        if (q.ok >= 0) { const x = cont.querySelector(`.letras button[data-i="${q.ok}"]`); x.textContent = q.bien[q.ok]; x.classList.add("ok"); } else cont.querySelector("#nohay").classList.add("neg");
        if (!ok && i >= 0) { if (TACHA) TACHA.marcaFallo(b, falloK); else b.classList.add("mal"); }
        res({ ok, elegido: i >= 0 ? S.tildarEn(q.base, i) : q.base });
      };
      cont.querySelectorAll(".letras button").forEach((b) => b.onclick = () => fin(+b.dataset.i));
      cont.querySelector("#nohay").onclick = () => fin(-1);
    } else if (q.k === "pasos") {
      let n = 0;
      const pinta = () => {
        const p = q.pasos[n];
        cont.innerHTML = `<p class="enun">${esc(p.enun)}</p><div class="palabra">${esc(q.palabra)}</div><p class="paso-n">Paso ${n + 1} de ${q.pasos.length}</p>
          <div class="ops ${p.lay}">${p.ops.map((o, i) => `<button class="op" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
        cont.querySelectorAll(".op").forEach((b) => b.onclick = () => {
          const i = +b.dataset.i, ok = i === p.ok, ultimo = n === q.pasos.length - 1;
          cont.querySelectorAll(".op").forEach((x) => { x.disabled = true; if (+x.dataset.i === p.ok) x.classList.add("ok"); });
          if (!ok) { if (TACHA) TACHA.marcaFallo(b, falloK); else b.classList.add("mal"); }
          if (!ok || ultimo) { cont.querySelector(".palabra").textContent = q.bien; q.falloPaso = ok ? null : n; return res({ ok, elegido: p.ops[i] }); }
          n++; setTimeout(pinta, 450);
        });
      };
      pinta();
    } else if (q.k === "silaba") {
      cont.innerHTML = `${cab}<p class="enun">${esc(q.enun)}</p><div class="sils">${q.sils.map((s, i) => `<button data-i="${i}">${esc(s)}</button>`).join("")}</div>`;
      cont.querySelectorAll(".sils button").forEach((b) => b.onclick = () => {
        const i = +b.dataset.i, ok = i === q.ok;
        cont.querySelectorAll(".sils button").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add("ok"); });
        if (!ok) { if (TACHA) TACHA.marcaFallo(b, falloK); else b.classList.add("mal"); }
        res({ ok, elegido: q.sils[i] });
      });
    } else {
      const toks = tokens(q.texto);
      let malIdx = q.mal ? toks.indexOf(q.mal) : -1;
      cont.innerHTML = `${cab}<p class="enun">${esc(q.enun)}</p><div class="${q.cartel ? "cartel" : "frase"}">${toks.map((t, i) => { // el signo que sigue a una palabra va pegado a ella, para que no salte solo a otra línea
        if (!esPal(t)) return esc(i ? t.slice(t.search(/\s|$/)) : t);
        const pega = i + 1 < toks.length ? toks[i + 1].slice(0, toks[i + 1].search(/\s|$/)) : "";
        return `<span class="nb"><button class="tok" data-i="${i}">${esc(t)}</button>${esc(pega)}</span>`;
      }).join("")}</div>
        <button class="btn nohay" id="nohay">No hay ninguna falta</button>`;
      const fin = (i) => {
        const ok = i === malIdx;
        cont.querySelectorAll(".tok").forEach((x) => { x.disabled = true; if (+x.dataset.i === malIdx) x.classList.add(ok ? "ok" : "era"); });
        cont.querySelector("#nohay").disabled = true;
        if (!ok && i >= 0) { const t = cont.querySelector(`.tok[data-i="${i}"]`); if (TACHA) TACHA.marcaFallo(t, falloK, { linea: true }); else t.classList.add("mal"); }
        if (malIdx < 0 && ok) cont.querySelector("#nohay").classList.add("neg");
        // La palabra con la falta queda tachada y, a su lado, la forma correcta: así se ve qué fallaba (pedido por Paco el 2026-12-21).
        const tm = malIdx >= 0 && q.mal && q.bien && q.bien !== q.mal ? cont.querySelector(`.tok[data-i="${malIdx}"]`) : null;
        if (tm && TACHA) { tm.classList.remove("ok", "era"); TACHA.corrige(tm, q.mal, q.bien, tachaK, { linea: true, tras: cont.querySelector(".frase, .cartel") }); }
        else if (tm) { tm.classList.remove("ok"); tm.classList.add("tach"); tm.insertAdjacentHTML("afterend", `<span class="corr${ok ? " ok" : ""}">${esc(q.bien)}</span>`); tm.parentNode.before(tm, " "); }
        res({ ok, elegido: i >= 0 ? toks[i] : "no hay falta" });
      };
      cont.querySelectorAll(".tok").forEach((b) => b.onclick = () => fin(+b.dataset.i));
      cont.querySelector("#nohay").onclick = () => fin(-1);
    }
  });
}
function flash(ok, color = false) { const d = document.createElement("div"); d.className = "flash" + (color ? (ok ? " v" : " r") : ""); d.textContent = ok ? "Bien" : "Mal"; d.style.color = "#000"; document.body.appendChild(d); setTimeout(() => d.remove(), 600); }

// ------------------------------------------------------------ Reto del día
let reloj = null;
function pararReloj() { if (reloj) { clearInterval(reloj); reloj = null; } }
const RETO_N = 10, RETO_S = 120;
// Simulación (?simular=AAAA-MM-DD): se juega el reto de esa fecha tal como saldrá ese día, sin guardar ni subir nada.
// La usa la parte de diseño (../retos.html) para que Paco revise los retos antes de que salgan.
const SIM = (() => { const f = new URLSearchParams(location.search).get("simular") || ""; return /^\d{4}-\d{2}-\d{2}$/.test(f) && !isNaN(new Date(f + "T12:00:00")) ? f : null; })();
// Cambios a mano en el reto de un día concreto (pedidos por Paco). Se aplican después de generar el reto,
// así el resto de preguntas no cambia y el reto sigue siendo el mismo para todos.
const RETO_CAMBIOS = {
  // 21-12-2026: el cartel no tenía falta; ahora tiene una de tilde y hay que tocarla.
  "2026-12-21|El Ebro pasa por Zaragoza y Logroño.": () => {
    const f = FICHAS["ACE.AGUDA_NS"];
    return { texto: "El Ebro tambien pasa por Zaragoza y Logroño.", mal: "tambien", bien: "también", explic: "«También» es una palabra aguda terminada en «n»: lleva tilde.", ...(f ? { f: f.id, area: f.area } : {}) };
  },
};
function preguntasReto(fecha) {
  rng = semilla("ortografia10-reto-" + fecha);
  try {
    const areas = shuffle(AREAS.filter((a) => conFormatos(a).length)).slice(0, RETO_N);
    const qs = [];
    for (const a of areas) {
      const fs = conFormatos(a).filter((f) => f.curso <= 7);
      let q = null;
      for (let k = 0; k < 6 && !q; k++) q = generar(pick(fs.length ? fs : conFormatos(a)).id, { uniforme: true });
      if (q) qs.push(q);
    }
    return qs.map((q) => RETO_CAMBIOS[fecha + "|" + q.texto] ? Object.assign(q, RETO_CAMBIOS[fecha + "|" + q.texto](q)) : q);
  } finally { rng = Math.random; }
}
function retoIntro() {
  pararReloj(); scrollTo(0, 0);
  const r = SIM ? null : retoHecho(), fecha = SIM || hoyISO();
  $main.innerHTML = `<h2>Reto del día</h2><p class="sub">${esc(mayus(fechaBonita(fecha)))}. ${RETO_N} preguntas, una de cada área, cronometradas.${r ? "" : " Al terminar, podrás compartir el resultado."}</p>
    <p>Puntuación: <b>100 por acierto</b> + <b>3 por cada segundo que sobre</b>. Solo cuenta el primer intento del día.</p>
    ${r ? `<div class="sube"><span>Ya lo has hecho hoy</span><b>${r.puntos} puntos (${r.aciertos}/${r.total})</b></div>` : ""}
    <button class="btn neg big" id="go">${r ? "Volver a jugar (no cuenta)" : "¡Empezar!"}</button>
    ${r ? `<button class="btn big" id="ver" style="margin-top:10px">Ver mi resultado y compartir</button>` : ""}`;

  $main.querySelector("#go").onclick = () => jugarReto(!r);
  const v = $main.querySelector("#ver"); if (v) v.onclick = () => resultadoReto(r);
}
async function jugarReto(oficial) {
  const fecha = SIM || hoyISO(), qs = preguntasReto(fecha);
  if (SIM) oficial = false;
  const R = { fecha, qs, i: 0, hist: [], fin: false, t0: Date.now(), oficial };
  const restante = () => Math.max(0, RETO_S - (Date.now() - R.t0) / 1000);
  $main.innerHTML = `<div class="barra"><div class="prog tiempo"><i id="pt" style="width:100%"></i></div><span class="reloj" id="rl">2:00</span></div>
    <div class="etq" id="cont-n"></div><div id="q" class="q-reto"></div>`;
  alSalir = () => { R.fin = true; };
  const pt = $main.querySelector("#pt"), rl = $main.querySelector("#rl");
  const terminar = () => {
    if (R.fin) return; R.fin = true; pararReloj();
    const aciertos = R.hist.filter((h) => h.ok).length, seg = Math.round(RETO_S - restante());
    const puntos = aciertos * 100 + (aciertos ? Math.floor(restante()) * 3 : 0);
    const res = { fecha, puntos, aciertos, total: qs.length, segundos: seg, hist: R.hist.map((h) => ({ ok: h.ok, f: h.q.f, area: h.q.area, bien: h.q.bien, elegido: h.elegido })), oficial };
    if (oficial) {
      const t = ls.get("retos." + U.id, {}); t[fecha] = res; ls.set("retos." + U.id, t);
      encolar("app_retos", { usuario: U.id, fecha, puntos, aciertos, total: qs.length, segundos: seg });
    }
    resultadoReto(res, true);
  };
  reloj = setInterval(() => {
    const r = restante();
    pt.style.width = (100 * r) / RETO_S + "%"; pt.parentNode.classList.toggle("poco", r < 20);
    rl.textContent = `${Math.floor(r / 60)}:${String(Math.floor(r % 60)).padStart(2, "0")}`;
    if (r <= 0) terminar();
  }, 250);
  // Solo en la simulación: «Pregunta anterior» vuelve una atrás para revisarla otra vez (pedido por Paco el 2026-12-22).
  let atras = null, pedidaAtras = false;
  const ba = SIM ? document.createElement("button") : null;
  if (ba) { ba.className = "btn"; ba.textContent = "Pregunta anterior"; ba.style.marginTop = "22px"; $main.querySelector("#q").after(ba); ba.onclick = () => { pedidaAtras = true; if (atras) atras(); }; }
  for (let n = 0; n < qs.length; n++) {
    const q = qs[n];
    if (R.fin) return;
    $main.querySelector("#cont-n").textContent = `Pregunta ${R.i + 1} de ${qs.length}. Aciertos: ${R.hist.filter((h) => h.ok).length}`;
    if (ba) ba.hidden = n === 0;
    pedidaAtras = false;
    const r = await Promise.race([pintarPregunta(q, $main.querySelector("#q")), new Promise((res) => { atras = () => res({ atras: true }); })]);
    atras = null;
    if (R.fin) return;
    if (r.atras) { n = Math.max(0, n - 1); R.hist.length = n; R.i = n; n--; continue; }
    if (!SIM) registrar(q, r.ok, "reto");
    R.hist.push({ q, ok: r.ok, elegido: r.elegido }); R.i++;
    flash(r.ok, true);
    const corrige = (q.k === "toca" && q.mal) || q.formato === "intruso" || (q.formato === "bienmal" && q.mal); // se deja ver la corrección de la palabra tachada
    await espera(r.ok ? (corrige ? 2200 : 550) : (corrige ? 2800 : 1300));
    if (pedidaAtras) { R.hist.length = n; R.i = n; n--; } // pulsada mientras se veía la corrección: se repite esta misma
  }
  terminar();
}
const cuadros = (hist) => hist.map((h) => (h.ok ? "■" : "□")).join("");
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
// Icono de compartir (única excepción a «sin iconos», pedida por Paco el 2026-12-22): el de Apple (recuadro con flecha
// hacia arriba) en iPhone, iPad y Mac; el de Android (tres puntos unidos) en lo demás. En las aplicaciones de tienda irá el de cada una.
const ES_APPLE = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
const ICONO_COMPARTIR = ES_APPLE
  ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M7.5 7.5 12 3l4.5 4.5"/><path d="M8 11H6v10h12V11h-2"/></svg>`
  : `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12 18 5.5M6 12l12 6.5" fill="none"/><circle cx="18" cy="5.5" r="2.4" stroke="none"/><circle cx="6" cy="12" r="2.4" stroke="none"/><circle cx="18" cy="18.5" r="2.4" stroke="none"/></svg>`;
async function resultadoReto(res, recien = false) {
  pararReloj(); scrollTo(0, 0);
  const txt = `Reto del día de Ortografía10.com, ${res.fecha.slice(8, 10)}/${res.fecha.slice(5, 7)}\n${res.puntos} puntos: ${res.aciertos}/${res.total} en ${mmss(res.segundos)}${res.hist.length ? "\n" + cuadros(res.hist) : ""}\n¿Me superas? ${location.origin}${location.pathname}`;
  const dias = SIM ? [] : Object.values(ls.get("retos." + U.id, {})).sort((x, y) => (x.fecha < y.fecha ? 1 : -1));
  $main.innerHTML = `<img class="preview" id="prev" alt="Imagen del resultado para compartir">
    <button class="btn neg big" id="comp">${ICONO_COMPARTIR}Compartir</button>
    ${res.oficial ? "" : `<p class="sub" style="text-align:center;margin:10px 0 0">${SIM ? "Simulación: no cuenta ni se guarda." : "Repetición: no cuenta."}</p>`}
    ${res.hist.some((h) => !h.ok) ? `<h3>Repasa tus fallos</h3>${res.hist.filter((h) => !h.ok).map((h) => `<div class="repaso"><span>${h.bien ? `<b>${esc(h.bien)}</b><br>` : ""}<small>${esc(FICHAS[h.f]?.titulo || "")}${h.elegido ? `. Pusiste «${esc(h.elegido)}».` : h.sinDato ? "." : ". Sin tiempo."}</small></span><button class="mini" data-reel="${esc(h.f)}">Vídeo</button></div>`).join("")}` : ""}
    <button class="btn big" id="prac" style="margin-top:12px">${SIM ? "Volver a empezar" : "Entrenar"}</button>
    ${dias.length ? `<h3>Tus retos</h3><div class="tabla">${dias.map((x) => `<button class="fila-r${x.fecha === res.fecha && res.oficial ? " hoy" : ""}" data-dia="${esc(x.fecha)}"><span class="n">${esc(mayus(fechaBonita(x.fecha)))}</span><span class="v">${x.puntos} puntos (${x.aciertos}/${x.total})</span></button>`).join("")}</div>` : ""}`;
  $main.querySelectorAll("[data-dia]").forEach((b) => b.onclick = () => { const d = retoHecho(b.dataset.dia); if (d) resultadoReto(d); });
  $main.querySelector("#prac").onclick = () => (SIM ? retoIntro() : practicar());
  $main.querySelectorAll("[data-reel]").forEach((b) => b.onclick = () => verReel(b.dataset.reel));
  const blob = await imagenReto(res);
  if (!$main.querySelector("#prev")) return;
  const url = URL.createObjectURL(blob);
  $main.querySelector("#prev").src = url;
  const file = new File([blob], `ortografia10-reto-${res.fecha}.png`, { type: "image/png" });
  const guardar = () => { const a = document.createElement("a"); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast("Imagen guardada"); };
  $main.querySelector("#comp").onclick = async () => {
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: txt }); return; }
      if (navigator.share) { await navigator.share({ text: txt }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    guardar();
  };
}
// La tarjeta es la variante que Paco ha publicado en la página de diseño tarjeta/ (última fila «publicada:K» de la
// tabla ab con prueba «tarjeta»; sin ninguna, la A). Si algo falla, se pinta la de siempre (imagenRetoBase).
async function imagenReto(res) {
  try {
    const M = await import("../tarjeta/tarjetas.js?v=" + V);
    let k = ls.get("tarjeta", "A");
    try { k = M.publicadaDe(await leer("ab", "select=elegida&prueba=eq.tarjeta&elegida=like.publicada:*&order=id.desc&limit=1")); ls.set("tarjeta", k); } catch {}
    const c = document.createElement("canvas"), cuadros = res.hist.map((h) => !!h.ok);
    while (cuadros.length < res.total) cuadros.push(null);
    await M.pinta(c, k, { puntos: res.puntos, aciertos: res.aciertos, total: res.total, tiempo: mmss(res.segundos), fecha: fechaBonita(res.fecha), cuadros });
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    if (blob) return blob;
  } catch {}
  return imagenRetoBase(res);
}
async function imagenRetoBase(res) {
  try { await Promise.all([document.fonts.load('800 100px "P10"'), document.fonts.load('600 40px "P10"')]); } catch {}
  const W = 1080, Hh = 1920, c = document.createElement("canvas"); c.width = W; c.height = Hh;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, Hh);
  x.fillStyle = "#000"; x.textBaseline = "alphabetic";
  x.font = '800 92px "P10", Arial'; x.fillText("Ortografía10.com", 90, 400);
  x.fillRect(90, 450, W - 180, 8);
  x.font = '800 44px "P10", Arial'; x.fillText("Reto del día", 90, 560);
  x.font = '600 40px "P10", Arial'; x.fillText(fechaBonita(res.fecha), 90, 620);
  x.fillStyle = "#000"; x.font = '800 300px "P10", Arial'; x.fillText(String(res.puntos), 80, 960);
  x.font = '800 56px "P10", Arial'; x.fillText("puntos", 96, 1040);
  const n = res.hist.length, lado = Math.min(70, (W - 180 - (n - 1) * 14) / n);
  res.hist.forEach((h, i) => { const X = 90 + i * (lado + 14); x.fillStyle = h.ok ? "#15803d" : "#c81e1e"; x.fillRect(X, 1110, lado, lado); });
  x.fillStyle = "#000"; x.font = '600 52px "P10", Arial';
  x.fillText(`${res.aciertos} de ${res.total} bien`, 90, 1300);
  x.fillRect(90, 1560, W - 180, 230);
  x.fillStyle = "#fff"; x.font = '800 64px "P10", Arial'; x.fillText("¿Me superas?", 130, 1660);
  x.font = '600 36px "P10", Arial'; x.fillText("Ortografía10.com", 130, 1735);
  return new Promise((r) => c.toBlob(r, "image/png"));
}

// ------------------------------------------------------------ Practicar
// ------------------------------------------------------------ La guía: reglas, niveles, escalones
// REGLAS = las reglas que cuentan para la nota (sin las cuatro fichas que son habilidades y sin las que no tienen ejercicios).
const REGLAS = {}, HABF = {};
function prepararGuia() {
  for (const f of Object.values(FICHAS)) {
    if (G.ES_HAB[f.id]) continue;
    if (f.area === "ACE" && f.pals.length >= 4) { f.formatos.push("tilde"); if (CLASIFICABLES.has(f.id)) f.formatos.push("pasos"); }
    const fmts = f.formatos.filter((x) => x !== "clase");
    if (fmts.length) REGLAS[f.id] = { id: f.id, cat: G.catDe(f.id), dif: f.curso, niv: nivF(f), formatos: fmts };
  }
  for (const [h, [fmt, fid]] of Object.entries(G.HAB_EJ)) if (!FICHAS[fid]) HABF[fid] = { id: fid, titulo: G.HABN[h].n, area: "ACE", formatos: [fmt], pals: [], man: {}, frs: [] };
}
const nivF = (f) => (G.META[f.id] && G.META[f.id].nivel) || G.nivelDe(f.curso);
const fichaDe = (id) => FICHAS[id] || HABF[id];
let EST = null;
function estado() { if (!EST || EST.de !== RESP || EST.n !== RESP.length) { EST = G.calcular(REGLAS, RESP, { historia: true }); EST.de = RESP; EST.n = RESP.length; } return EST; }
const notaNivel = (E, niv) => G.notaDe(REGLAS, E.st, niv);
function nivelActual(E = estado()) { for (const n of G.NIVELES) if ((notaNivel(E, n) ?? 0) < G.PASA - 1e-9) return n; return "Avanzado"; }
const faltanDe = (E, niv) => Object.values(REGLAS).filter((r) => r.niv === niv && G.CAT[r.cat].peso > 0 && E.st[r.id].e < 4);
const esProvisional = (E) => !E.prueba && E.total < 40;
// El camino recomendado: primero el nivel, luego lo más fácil y, a igualdad, lo que más pesa en la nota.
let ORDEN = null;
function ordenCamino() {
  return (ORDEN ||= Object.values(REGLAS).sort((a, b) => G.NIVELES.indexOf(a.niv) - G.NIVELES.indexOf(b.niv) || a.dif - b.dif || G.CAT[b.cat].peso - G.CAT[a.cat].peso).map((r) => r.id));
}
function hoyToca(E = estado()) { const nv = nivelActual(E), p = ordenCamino().filter((x) => E.st[x].e < 4), id = p.find((x) => REGLAS[x].niv === nv) || p[0]; return id ? FICHAS[id] : null; }
// Cinco casillas con el escalón de una regla (o tres, para una habilidad).
const casillas = (e, n = 5) => `<span class="esc5" aria-label="Escalón ${e} de ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < e ? "on" : ""}"></i>`).join("")}</span>`;
const NUM = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const nReglas = (n) => (n === 1 ? "una regla" : `${NUM[n] || n} reglas`); // hasta diez, en letra
const f1 = (x) => (x == null ? "—" : x.toFixed(1).replace(".", ","));

// ------------------------------------------------------------ Entrenar
// Entra directo a la primera pregunta. Diez por partida: la regla que toca, repasos, una habilidad y una pregunta para estirar.
// Al fallar: la corrección y la regla en corto; al segundo fallo en la misma regla, entra solo el vídeo corto. Lo fallado vuelve al final.
let sesion = null;
const PRACT_N = 10;
const TURNOS = ["a", "a", "r", "a", "h", "a", "r", "a", "x", "a"];
function hacer(fid, fmt) {
  const f = fichaDe(fid); if (!f || !GEN[fmt]) return null;
  for (let k = 0; k < 6; k++) { const q = GEN[fmt](f); if (q) return Object.assign(q, { f: f.id, area: f.area, formato: fmt }); }
  return null;
}
function formatoPara(id, s, estira) {
  const r = REGLAS[id], de = (t) => r.formatos.filter((f) => G.PASO_DE[f] === t);
  if (s.n === 0 || estira || (s.propias === 1 && s.ok === 1 && s.e < 3)) { const c = [...de(3), ...de(4)]; if (c.length) return pick(c); } // sondeo: si lo sabe, se coloca arriba
  const t = s.e >= 4 ? pick([3, 4]) : s.e + 1;
  for (const k of [t, t + 1, t + 2, t + 3, t - 1, t - 2, t - 3]) { const c = de(k); if (c.length) return pesado(c, pesoFormato); }
  return pick(r.formatos);
}
function practicar(o = {}) {
  const E = estado();
  sesion = { o, n: 0, ok: 0, racha: 0, fallos: {}, rehacer: [], ult: [], e0: Object.fromEntries(Object.keys(REGLAS).map((id) => [id, E.st[id].e])), niv0: nivelActual(E), id: Math.random() };
  siguiente();
}
function siguientePregunta(ses) {
  const E = estado(), o = ses.o, ahora = Date.now();
  if (o.formato) { // revisar una mecánica: siempre el mismo tipo de ejercicio
    const con = o.formato === "porque" ? Object.values(FICHAS).filter((f) => REGLAS[f.id] && f.pals.length >= 4 && !/MEMORIA|FRECUENTES/.test(f.id)) : [...Object.values(FICHAS), ...Object.values(HABF)].filter((f) => f.formatos.includes(o.formato) && (o.formato === "clase" || !G.ES_HAB[f.id] || G.HAB_EJ[G.ES_HAB[f.id]][0] === o.formato));
    for (let k = 0; k < 10; k++) { const q = con.length && hacer(pick(con).id, o.formato); if (q) return q; }
    return null;
  }
  if (o.hab && G.HAB_EJ[o.hab]) return hacer(G.HAB_EJ[o.hab][1], G.HAB_EJ[o.hab][0]);
  const filtro = o.ficha ? (r) => r.id === o.ficha : o.cat ? (r) => r.cat === o.cat : o.hab ? (r) => (G.REQ[r.id] || []).includes(o.hab) : () => true;
  const orden = ordenCamino().filter((id) => filtro(REGLAS[id]));
  if (!orden.length) return null;
  // Primero las reglas del nivel en que está; lo que quedó suelto de niveles ya superados va detrás (y vuelve como repaso).
  const nv = nivelActual(E), pend = orden.filter((id) => E.st[id].e < 4);
  let act = [...pend.filter((id) => REGLAS[id].niv === nv), ...pend.filter((id) => REGLAS[id].niv !== nv)].slice(0, 3);
  if (!act.length) act = [...orden].sort((a, b) => E.st[a].ult - E.st[b].ult).slice(0, 4); // todo hecho: repaso de lo más antiguo
  const rep = orden.filter((id) => G.tocaRepaso(E.st[id], ahora) || (E.st[id].falloUlt && E.st[id].e >= 1 && !act.includes(id)));
  const mas = orden.filter((id) => E.st[id].e < 3 && !act.includes(id));
  let turno = TURNOS[ses.n % TURNOS.length];
  if (turno === "a" && ses.racha >= 3 && mas.length && rng() < 0.5) turno = "x"; // tres aciertos seguidos: se sube la dificultad
  let id = null, estira = false;
  if (turno === "r" && rep.length) id = pick(rep.slice(0, 4));
  else if (turno === "h" && !o.ficha) {
    const h = (G.REQ[act[0]] || []).find((x) => G.HAB_EJ[x] && E.hab[x].e < 2);
    if (h) { const q = hacer(G.HAB_EJ[h][1], G.HAB_EJ[h][0]); if (q) return q; }
  } else if (turno === "x" && mas.length) { id = mas[Math.min(mas.length - 1, rnd(3))]; estira = true; }
  if (!id) { const c = act.filter((x) => x !== ses.ult[0] || act.length === 1); id = c[ses.n % c.length]; }
  for (let k = 0; k < 6; k++) { const q = hacer(id, formatoPara(id, E.st[id], estira)); if (q) return q; id = pick(act); }
  return null;
}
// La regla en corto: el truco o, si no hay, la primera frase de la regla.
const enCorto = (f) => f.truco || String(f.regla || "").split(/(?<=\.)\s/)[0];
function hojaRegla(id, alCerrar) {
  const f = FICHAS[id]; if (!f) return;
  const d = document.createElement("div"); d.className = "hoja";
  d.innerHTML = `<div class="hoja-c"><div class="ficha-d">${cuerpoRegla(f)}</div><button class="btn neg big" id="hc">Seguir</button></div>`;
  document.body.appendChild(d);
  const cierra = () => { d.remove(); if (alCerrar) alCerrar(); };
  d.querySelector("#hc").onclick = cierra; d.onclick = (e) => { if (e.target === d) cierra(); };
}
async function siguiente() {
  const ses = sesion; if (!ses) return;
  let q = null, repite = false;
  if (ses.n >= PRACT_N) { if (ses.rehacer.length) { q = ses.rehacer.shift(); repite = true; } else return finSesion(); }
  else q = siguientePregunta(ses);
  if (!q) { toast("No hay ejercicios para esto"); sesion = null; return ses.o.demo ? mecanicas() : indice(); }
  scrollTo(0, 0);
  ses.ult.unshift(q.f); ses.ult.length = Math.min(ses.ult.length, 3);
  const hab = G.FICHA_HAB[q.f] || null, f = fichaDe(q.f), E0 = estado(), e0 = hab ? E0.hab[hab].e : REGLAS[q.f] ? E0.st[q.f].e : null;
  $main.innerHTML = `<div class="barra"><div class="prog"><i style="width:${(100 * Math.min(ses.n, PRACT_N)) / PRACT_N}%"></i></div><b>${repite ? "Otra vez" : `${ses.n + 1} de ${PRACT_N}`}</b></div>
    <div id="q"></div><div id="fb"></div>`;
  const r = await pintarPregunta(q, $main.querySelector("#q"));
  if (sesion !== ses) return;
  if (!ses.o.demo) registrar(q, r.ok, "practica");
  if (!repite) { ses.n++; if (r.ok) ses.ok++; }
  ses.racha = r.ok ? ses.racha + 1 : 0;
  if (!r.ok) { ses.fallos[q.f] = (ses.fallos[q.f] || 0) + 1; if (!repite && ses.rehacer.length < 3 && !ses.o.formato) ses.rehacer.push(q); }
  const E1 = estado(), e1 = hab ? E1.hab[hab].e : REGLAS[q.f] ? E1.st[q.f].e : null;
  const sube = e1 != null && e0 != null && e1 > e0 && !ses.o.demo;
  const linea = e1 == null ? "" : `<div class="fb-esc"><span class="fb-r">${esc(f.titulo)}</span>${casillas(e1, hab ? 3 : 5)}<span class="fb-e">${sube ? `Subes: ${hab ? G.ESC_H_YA[e1] : G.ESC_YA[e1]}.` : esc((hab ? G.ESC_H : G.ESC)[e1])}</span></div>`;
  const corto = !r.ok && FICHAS[q.f] && enCorto(f) && enCorto(f) !== q.explic ? `<div class="pild"><span class="k">La regla, en corto</span><p>${esc(enCorto(f))}</p></div>` : "";
  const ultima = ses.n >= PRACT_N && !ses.rehacer.length;
  const fb = $main.querySelector("#fb");
  fb.innerHTML = `<div class="fb">
    <h3 class="${r.ok ? "" : "mal"}">${r.ok ? pick(["¡Bien!", "¡Correcto!", "¡Eso es!", "¡Perfecto!"]) : "Casi…"}</h3>
    ${r.ok ? "" : `<p>La buena: <b>${esc(q.bien)}</b></p>`}
    ${q.explic ? `<p>${esc(q.explic)}</p>` : ""}
    ${corto}${linea}
    <button class="btn big cuenta-atras" id="sig"><i></i><span>${ultima ? "Ver resultado" : "Siguiente"}</span></button>
    ${FICHAS[q.f] ? `<div class="fb-l"><button class="volver" id="vregla">Ver la regla</button><button class="volver" id="reel">Ver el vídeo</button></div>` : ""}</div>`;
  fb.querySelector("#sig").onclick = () => { ses.auto = null; siguiente(); };
  // Cuenta atrás: el botón se va vaciando y pasa solo a la siguiente (se para mientras hay un vídeo o la regla abiertos).
  const dur = r.ok ? 4000 : 9000, relleno = fb.querySelector("#sig i"), marca = {};
  ses.auto = marca;
  let quedan = dur, ult = performance.now();
  const paso = (ts) => {
    if (sesion !== ses || ses.auto !== marca || !relleno.isConnected) return;
    const dt = ts - ult; ult = ts;
    if (!document.querySelector(".vd, .hoja") && !document.hidden) quedan -= dt;
    relleno.style.width = Math.max(0, (100 * quedan) / dur) + "%";
    if (quedan <= 0) { ses.auto = null; return siguiente(); }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
  const video = () => verReel(q.f, { corto: true, fallo: r.ok ? null : { mal: r.elegido, bien: q.bien } });
  if (fb.querySelector("#reel")) { fb.querySelector("#reel").onclick = video; fb.querySelector("#vregla").onclick = () => hojaRegla(q.f); }
  fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
  if (!r.ok && FICHAS[q.f] && ses.fallos[q.f] === 2) setTimeout(() => { if (sesion === ses && !document.querySelector(".vd, .hoja")) video(); }, 1100);
}
function finSesion() {
  const ses = sesion; sesion = null;
  if (!ses || !ses.n) return menu();
  scrollTo(0, 0);
  if (ses.o.demo) {
    $main.innerHTML = `<h2>Fin de la prueba</h2><p class="sub">Has visto ${NUM[ses.n] || ses.n} ejercicios de este tipo. No se ha guardado ninguna respuesta.</p>
      <button class="btn neg big" id="otra">Otros diez</button><button class="btn big" id="mec" style="margin-top:10px">Ver todos los tipos de ejercicio</button>`;
    $main.querySelector("#otra").onclick = () => practicar(ses.o); $main.querySelector("#mec").onclick = mecanicas; return;
  }
  const E = estado(), niv = nivelActual(E), nota = notaNivel(E, niv), faltan = faltanDe(E, niv).length;
  const subidas = Object.keys(REGLAS).filter((id) => E.st[id].e > ses.e0[id] && E.st[id].propias).map((id) => `<li><b>${esc(FICHAS[id].titulo)}:</b> ${G.ESC_YA[E.st[id].e]}.</li>`);
  const pasa = G.NIVELES.indexOf(niv) > G.NIVELES.indexOf(ses.niv0);
  $main.innerHTML = `<h2>Partida terminada</h2>
    <div class="puntos">${ses.ok}/${ses.n}</div>
    ${subidas.length ? `<h3>Lo que has subido</h3><ul class="subidas">${subidas.join("")}</ul>` : `<p class="sub" style="text-align:center;margin-top:8px">${ses.ok === ses.n ? "Sin fallos." : "Cada fallo es una regla que ya conoces mejor."}</p>`}
    <p class="niv-l">${pasa ? `<b>Has superado el nivel ${ses.niv0}.</b> Pasas al nivel ${niv}.` : `<b>Nivel ${niv}: ${f1(nota)}.</b> ${faltan ? `Te ${faltan === 1 ? "queda" : "quedan"} ${nReglas(faltan)} para completarlo.` : "Lo tienes completo."}`}</p>
    <button class="btn neg big" id="otra">Seguir entrenando</button>
    <p class="cita-ant" style="margin-top:14px"><a href="#" id="vp">Ver tu progreso</a></p>`;
  $main.querySelector("#otra").onclick = () => practicar(ses.o);
  $main.querySelector("#vp").onclick = (e) => { e.preventDefault(); progreso(); };
}

// ------------------------------------------------------------ Prueba de nivel (voluntaria, desde «Tu progreso»)
// Catorce preguntas, una por categoría. Se adapta: en cada bloque, acertar sube la dificultad de la siguiente y fallar la baja.
// Usa ejercicios con poco azar (frases y cazar la falta) cuando la regla los tiene. Una regla acertada queda en «La uso en frases».
function pruebaIntro() {
  sesion = null; pararReloj(); scrollTo(0, 0);
  const nc = G.CATS.filter((c) => c[3] > 0 && Object.values(REGLAS).some((r) => r.cat === c[1])).length;
  const letra = { 12: "Doce", 13: "Trece", 14: "Catorce", 15: "Quince", 16: "Dieciséis" }[nc] || String(nc);
  $main.innerHTML = `<h2>Prueba de nivel</h2>
    <p>${letra} preguntas, unos tres minutos. Se adapta a ti: si aciertas, la siguiente es más difícil; si fallas, más fácil.</p>
    <p>Al terminar verás tu nota en cada nivel.</p>
    <button class="btn neg big" id="ya" style="margin-top:10px">Empezar</button>`;
  $main.querySelector("#ya").onclick = prueba;
}
async function prueba() {
  const ses = (sesion = { prueba: true, id: Math.random() });
  const cats = G.CATS.filter((c) => c[3] > 0 && Object.values(REGLAS).some((r) => r.cat === c[1])).sort((a, b) => b[3] - a[3]);
  const dif = {}, usadas = new Set(); let ok = 0, n = 0;
  for (const [bloque, cat] of cats) {
    const obj = (dif[bloque] ??= 5);
    const rs = Object.values(REGLAS).filter((r) => r.cat === cat && !usadas.has(r.id)).sort((a, b) => Math.abs(a.dif - obj) - Math.abs(b.dif - obj));
    let q = null;
    for (const r of rs) { const fm = r.formatos.filter((f) => G.PASO_DE[f] >= 3); q = hacer(r.id, fm.length ? pick(fm) : pick(r.formatos)); if (q) { usadas.add(r.id); break; } }
    if (!q) continue;
    scrollTo(0, 0);
    $main.innerHTML = `<div class="barra"><div class="prog"><i style="width:${(100 * n) / cats.length}%"></i></div><b>${n + 1} de ${cats.length}</b></div><div id="q"></div>`;
    const r = await pintarPregunta(q, $main.querySelector("#q"));
    if (sesion !== ses) return;
    registrar(q, r.ok, "prueba"); n++; if (r.ok) ok++;
    dif[bloque] = Math.max(1, Math.min(11, obj + (r.ok ? 2 : -2)));
    flash(r.ok); await espera(r.ok ? 700 : 1500);
    if (sesion !== ses) return;
  }
  sesion = null; scrollTo(0, 0);
  const E = estado(), niv = nivelActual(E);
  $main.innerHTML = `<h2>Tu nota</h2>
    <div class="puntos">${ok}/${n}</div>
    ${tresNiveles(E)}
    <p class="niv-l"><b>Empiezas en el nivel ${niv}.</b> «Entrenar» te llevará desde ahí.</p>
    <button class="btn neg big" id="ent">Entrenar</button>
    <p class="cita-ant" style="margin-top:14px"><a href="#" id="vp">Ver tu progreso</a></p>`;
  $main.querySelector("#ent").onclick = () => practicar();
  $main.querySelector("#vp").onclick = (e) => { e.preventDefault(); progreso(); };
}

// ------------------------------------------------------------ Índice: bloques, categorías, reglas y habilidades
// Todo se toca: no hay buscador (en Ortografía10 no se escribe). Desde cualquier regla, categoría o habilidad se puede entrenar.
let iTab = "reglas", iNiv = "Todos";
const iAbiertas = new Set();
const tagNiv = (n) => `<span class="tagn">${n}</span>`;
function cuerpoRegla(f) {
  const ejemplos = f.pals.length ? f.pals.slice(0, 10).map((i) => marca(pal(i))) : f.ej.map(esc);
  const errores = f.pals.slice(0, 6).map((i) => pal(i)).filter((p) => p.alts[0]);
  const frases = [...(f.man.hueco || []).slice(0, 2).map((m) => m.q.replace("___", `«${m.o[m.a]}»`)), ...(f.man.caza || []).filter((m) => m.mal).slice(0, 1).map((m) => `${m.q.replace(m.mal, m.bien)}`)];
  return `<h2>${esc(f.titulo)}</h2>
    <p class="lab">Regla</p><p>${esc(f.regla)}</p>
    ${ejemplos.length ? `<p class="lab">Ejemplos</p><div class="ejs">${ejemplos.map((e) => `<span>${e}</span>`).join("")}</div>` : ""}
    ${frases.length ? `<p class="lab">En frases</p>${frases.map((x) => `<p>${esc(x)}</p>`).join("")}` : ""}
    ${f.exc.length ? `<p class="lab">Ojo</p>${f.exc.map((x) => `<p>${esc(x)}</p>`).join("")}` : ""}
    ${errores.length ? `<p class="lab">Errores típicos</p><p>${errores.map((p) => `<s>${esc(p.alts[0])}</s>: <b>${esc(p.w)}</b>`).join("; ")}</p>` : ""}
    ${f.truco ? `<div class="truco">${esc(f.truco)}</div>` : ""}`;
}
function indice(o = {}) {
  sesion = null; pararReloj();
  if (o.tab) iTab = o.tab;
  if (o.cat) { iTab = "reglas"; iNiv = "Todos"; iAbiertas.add(o.cat); }
  const E = estado(), y = o.mantener ? scrollY : 0;
  const chips = (lista, act, attr) => `<div class="chips idx-ch">${lista.map((x) => `<button class="chip ${act === x[0] ? "on" : ""}" ${attr}="${x[0]}">${x[1]}</button>`).join("")}</div>`;
  let cuerpo = "";
  if (iTab === "reglas") {
    cuerpo = chips([["Todos", "Todos los niveles"], ...G.NIVELES.map((n) => [n, n])], iNiv, "data-niv") + G.BLOQUES.map((b) => {
      const cats = G.CATS.filter((c) => c[0] === b).map(([, id, nom]) => {
        const rs = ordenCamino().map((x) => REGLAS[x]).filter((r) => r.cat === id && (iNiv === "Todos" || r.niv === iNiv));
        const teoria = Object.values(FICHAS).filter((f) => !REGLAS[f.id] && !G.ES_HAB[f.id] && G.catDe(f.id) === id && (iNiv === "Todos" || nivF(f) === iNiv));
        const titulos = new Set(Object.values(FICHAS).map((f) => f.titulo));
        const nuevas = Object.keys(G.META).length ? [] : G.POR_ESCRIBIR.filter((n) => n[0] === id && (iNiv === "Todos" || n[2] === iNiv) && !titulos.has(n[1]));
        if (!rs.length && !nuevas.length && !teoria.length) return "";
        const hechas = rs.filter((r) => E.st[r.id].e >= 4).length, nota = rs.length ? G.notaDe(REGLAS, E.st, iNiv === "Todos" ? null : iNiv, id) : null;
        const ab = iAbiertas.has(id);
        return `<div class="idx-cat ${ab ? "ab" : ""}"><button class="idx-c" data-cat="${id}" aria-expanded="${ab}"><span class="n">${esc(nom)}</span><span class="v">${rs.length ? f1(nota) : ""}</span><small>${rs.length ? `${hechas} de ${rs.length} ${rs.length === 1 ? "regla completa" : "reglas completas"}` : "Reglas por escribir"}</small></button>
          ${ab ? `<div class="idx-rs">${rs.length ? `<button class="btn idx-ent" data-entcat="${id}">Entrenar esta categoría</button>` : ""}
            ${rs.map((r) => `<button class="idx-r" data-f="${r.id}"><span class="n">${esc(FICHAS[r.id].titulo)}</span>${casillas(E.st[r.id].e)}<small>${tagNiv(r.niv)} ${esc(G.ESC[E.st[r.id].e])}${E.st[r.id].rev ? ", por repasar" : ""}</small></button>`).join("")}
            ${teoria.map((f) => `<button class="idx-r" data-f="${f.id}"><span class="n">${esc(f.titulo)}</span><small>${tagNiv(nivF(f))} Solo la regla, sin ejercicios todavía</small></button>`).join("")}
            ${nuevas.map((n) => `<div class="idx-r pe"><span class="n">${esc(n[1])}</span><small>${tagNiv(n[2])} Por escribir</small></div>`).join("")}</div>` : ""}</div>`;
      }).join("");
      return cats ? `<h3 class="idx-b">${esc(b)}</h3>${cats}` : "";
    }).join("");
  } else {
    cuerpo = `<p class="sub">Lo que hay que saber hacer para aplicar las reglas. Cada regla se apoya en una o varias.</p>` + G.FAMILIAS.map((fam) => `<h3 class="idx-b">${esc(fam)}</h3>` + G.HAB.filter((h) => h[0] === fam).map(([, id, nom, que]) => {
      const ent = G.HAB_EJ[id], n = Object.values(REGLAS).filter((r) => (G.REQ[r.id] || []).includes(id)).length;
      return `<button class="idx-r" data-hab="${id}"><span class="n">${esc(nom)}</span>${ent ? casillas(E.hab[id].e, 3) : ""}<small>${esc(que)} ${n ? `La ${n === 1 ? "usa" : "usan"} ${nReglas(n)}.` : ""}</small></button>`;
    }).join("")).join("");
  }
  $main.innerHTML = `<h2>Índice</h2>
    <div class="idx-tabs"><button class="${iTab === "reglas" ? "on" : ""}" data-tab="reglas">Reglas</button><button class="${iTab === "hab" ? "on" : ""}" data-tab="hab">Habilidades</button></div>
    ${cuerpo}`;
  scrollTo(0, y);
  $main.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => indice({ tab: b.dataset.tab }));
  $main.querySelectorAll("[data-niv]").forEach((b) => b.onclick = () => { iNiv = b.dataset.niv; indice({ mantener: true }); });
  $main.querySelectorAll("[data-cat]").forEach((b) => b.onclick = () => { const c = b.dataset.cat; if (iAbiertas.has(c)) iAbiertas.delete(c); else iAbiertas.add(c); indice({ mantener: true }); });
  $main.querySelectorAll("[data-entcat]").forEach((b) => b.onclick = () => practicar({ cat: b.dataset.entcat }));
  $main.querySelectorAll("button[data-f]").forEach((b) => b.onclick = () => ficha(b.dataset.f));
  $main.querySelectorAll("[data-hab]").forEach((b) => b.onclick = () => habilidad(b.dataset.hab));
}
const fichas = (abrir = null) => (abrir ? ficha(abrir) : indice());
function ficha(id) {
  sesion = null; scrollTo(0, 0);
  const f = FICHAS[id], r = REGLAS[id], E = estado(), s = r ? E.st[id] : null, cat = G.CAT[G.catDe(id)];
  const h = G.ES_HAB[id];
  if (h) return habilidad(h);
  const habs = (G.REQ[id] || []).filter((x) => G.HABN[x]);
  const escalera = s ? `<p class="lab">Tu escalón</p><ol class="escalera">${G.ESC.slice(1).map((n, i) => `<li class="${i + 1 <= s.e ? "on" : ""} ${i + 1 === s.e + 1 ? "sig" : ""}"><b>${i + 1}</b><span>${esc(n)}</span></li>`).join("")}</ol>
    <p>${s.e >= 5 ? "Dominada." : s.e === 4 ? (s.rev ? "Por repasar: la última vez la fallaste." : "Completa. Volverá en los repasos para confirmar que no se olvida.") : `Te falta ${G.ESC_FALTA[s.e]}.`}${s.n ? ` Llevas ${s.ok} de ${s.n} bien.` : ""}</p>` : "";
  $main.innerHTML = `<div class="ficha-d"><div class="etq"><span><a href="#" id="acat">${esc(cat ? cat.n : "")}</a>, nivel ${nivF(f)}</span></div>${cuerpoRegla(f)}
    ${escalera}
    ${habs.length ? `<p class="lab">Habilidades que necesita</p><div class="chips">${habs.map((x) => `<button class="chip" data-hab="${x}">${esc(G.HABN[x].n)}</button>`).join("")}</div>` : ""}</div>
    ${r ? `<button class="btn neg big" id="prac" style="margin-top:8px">Entrenar esta regla</button>` : `<p class="sub" style="margin-top:10px">Esta regla aún no tiene ejercicios propios.</p>`}
    <button class="btn big" id="reel" style="margin-top:10px">Ver los vídeos de esta regla</button>`;
  $main.querySelector("#reel").onclick = () => verRegla(id);
  $main.querySelector("#acat").onclick = (e) => { e.preventDefault(); indice({ cat: G.catDe(id) }); };
  const p = $main.querySelector("#prac"); if (p) p.onclick = () => practicar({ ficha: id });
  $main.querySelectorAll("[data-hab]").forEach((b) => b.onclick = () => habilidad(b.dataset.hab));
}
function habilidad(id) {
  sesion = null; scrollTo(0, 0);
  const h = G.HABN[id], E = estado(), ent = G.HAB_EJ[id], s = ent ? E.hab[id] : null;
  const rs = ordenCamino().filter((x) => (G.REQ[x] || []).includes(id));
  const fid = Object.keys(G.ES_HAB).find((k) => G.ES_HAB[k] === id), f = fid && FICHAS[fid];
  $main.innerHTML = `<div class="ficha-d"><div class="etq"><span><a href="#" id="ahab">Habilidades</a>, ${esc(h.fam.toLowerCase())}</span></div><h2>${esc(h.n)}</h2>
    <p>${esc(h.que)}</p>
    ${f ? `<p class="lab">Cómo se hace</p><p>${esc(f.regla)}</p>${f.truco ? `<div class="truco">${esc(f.truco)}</div>` : ""}` : ""}
    <p class="lab">Se comprueba así</p><p>«${esc(h.preg)}».</p>
    ${s ? `<p class="lab">Tu escalón</p><ol class="escalera tres">${G.ESC_H.slice(1).map((n, i) => `<li class="${i + 1 <= s.e ? "on" : ""}"><b>${i + 1}</b><span>${esc(n)}</span></li>`).join("")}</ol>${s.n ? `<p>Llevas ${s.ok} de ${s.n} bien.</p>` : ""}` : ""}</div>
    ${ent ? `<button class="btn neg big" id="prac" style="margin-top:8px">Entrenar esta habilidad</button>` : rs.length ? `<p class="sub" style="margin-top:10px">Esta habilidad se entrena dentro de sus reglas.</p><button class="btn neg big" id="prac">Entrenar sus reglas</button>` : ""}
    ${rs.length ? `<h3>Reglas que la usan</h3><div class="idx-rs">${rs.map((x) => `<button class="idx-r" data-f="${x}"><span class="n">${esc(FICHAS[x].titulo)}</span>${casillas(E.st[x].e)}<small>${tagNiv(REGLAS[x].niv)} ${esc(G.CAT[REGLAS[x].cat].n)}</small></button>`).join("")}</div>` : `<p class="sub">Todavía no hay reglas escritas que la usen.</p>`}`;
  $main.querySelector("#ahab").onclick = (e) => { e.preventDefault(); indice({ tab: "hab" }); };
  const p = $main.querySelector("#prac"); if (p) p.onclick = () => practicar({ hab: id });
  $main.querySelectorAll("button[data-f]").forEach((b) => b.onclick = () => ficha(b.dataset.f));
}

// ------------------------------------------------------------ Reels
const vistos = () => ls.get("vistos." + (U && U.id), {});
function recomendados() {
  const { global } = notas(), cur = cursoObjetivo(global), v = vistos();
  return Object.values(FICHAS).map((f) => {
    const s = statsFicha(f.id), na = notaArea(f.area);
    let p = 0, por = "";
    if (s.fallosRec) { p += 6 + s.fallosRec * 2; por = `Fallaste ${s.fallosRec} ${s.fallosRec === 1 ? "vez" : "veces"} hace poco`; }
    if (na.n >= MIN && na.nota < 7) { p += (7 - na.nota) * 0.8; por = por || `${AREA[f.area].n}: ${f2(na.nota)}`; }
    const dist = Math.abs(f.curso - cur);
    p += Math.max(0, 4 - dist);
    if (!por) por = f.curso <= cur ? `Tu nivel: ${f.cursoTxt}` : `Para subir: ${f.cursoTxt}`;
    p -= (v[f.id] || 0) * 2.5;
    if (HABILIDAD[f.id] && !v[f.id]) p += 1.5;
    return { f, p, por, visto: v[f.id] || 0 };
  }).sort((a, b) => b.p - a.p);
}
// Vídeos cortos: estudio pasivo. Se entra directo a ver: pasan solos, se desliza para saltar y se comparte en cualquier momento.
// El orden sigue el camino: primero lo fallado hace poco, luego las reglas que tocan; lo ya visto va quedando para el final.
function reels() {
  sesion = null; pararReloj();
  const E = estado(), v = vistos(), ord = ordenCamino();
  const peso = (id) => (E.st[id].falloUlt ? -100 : 0) + (v[id] || 0) * 40 + ord.indexOf(id);
  const lista = [...ord].sort((a, b) => peso(a) - peso(b)).map((id) => ({ id, v: 1 }));
  if (lista.length) verReel(lista[0].id, { lista, idx: 0 });
}
// Una regla: sus vídeos, uno detrás de otro.
function verRegla(id) {
  sesion = null; pararReloj(); scrollTo(0, 0);
  const f = FICHAS[id], vs = videosDe(f, ctx()), st = statsFicha(id);
  $main.innerHTML = `<p class="lab-a" style="margin-top:12px">${esc(AREA[f.area].n)}</p><h2>${esc(f.titulo)}</h2>
    ${st.fallosRec ? `<p class="sub"><span class="tag">Fallaste ${st.fallosRec} ${st.fallosRec === 1 ? "vez" : "veces"} hace poco</span></p>` : ""}
    <div class="tabla">${vs.map((x, i) => `<button class="fila-r" data-v="${i}"><span class="n">${esc(x.nombre)}</span><span class="v">${esc(x.dur)}</span></button>`).join("")}</div>
    <button class="btn neg big" id="todos" style="margin-top:14px">Ver los ${vs.length} seguidos</button>
    <button class="btn big" id="regla" style="margin-top:10px">Leer la regla</button>`;
  const lista = vs.map((x) => ({ id, v: x.v }));

  $main.querySelector("#regla").onclick = () => ficha(id);
  $main.querySelector("#todos").onclick = () => verReel(id, { lista, idx: 0 });
  $main.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => verReel(id, { lista, idx: +b.dataset.v }));
}
function ctx() { return { D, FICHAS, AREA, S, esc, pal, shuffle: (a) => shuffle(a), pick: (a) => pick(a), GEN, generar }; }
function verReel(id, o = {}) {
  if (o.lista && o.idx != null && o.lista[o.idx]) { id = o.lista[o.idx].id; o = { ...o, v: o.lista[o.idx].v }; }
  const v = vistos(); v[id] = (v[id] || 0) + 1; if (U) ls.set("vistos." + U.id, v);
  abrirReel(FICHAS[id], ctx(), {
    ...o,
    onPracticar: (fid) => { if (sesion && !sesion.prueba) return; practicar({ ficha: fid }); },
    onFicha: (fid) => { sesion = null; ficha(fid); },
    onOtro: (fid, o2) => verReel(fid, o2),
    onCompartir: (f, v2) => compartirVideo(f, ctx(), { v: v2 }),
  });
}

// ------------------------------------------------------------ Jugar
// Solo salen los juegos que Paco publica desde el panel de versiones de la portada de construcción
// (tabla ortografia10_app_juegos: una versión por juego). El motor es el mismo de ../juegos.js.
let JG = null;
async function modJuegos() { if (!JG) { JG = await import("../juegos.js?v=" + V); JG.prepararJuegos(D); } return JG; }
async function juegosElegidos() { try { const f = await leer("app_juegos", "select=familia,juego,ts&order=ts.asc"); ls.set("juegosapp", f); return f; } catch { return ls.get("juegosapp", []); } }
async function juegosApp() {
  pararReloj(); scrollTo(0, 0);
  $main.innerHTML = `<h2>Jugar</h2><div id="jlista"><p class="sub">Cargando los juegos.</p></div>`;

  let m, filas;
  try { [m, filas] = await Promise.all([modJuegos(), juegosElegidos()]); } catch (e) { console.error(e); const c = $main.querySelector("#jlista"); if (c) c.innerHTML = `<p class="sub">No se han podido cargar los juegos. Revisa la conexión.</p>`; return; }
  const caja = $main.querySelector("#jlista"); if (!caja) return;
  const lista = filas.map((x) => { const j = m.JUEGOS.find((q) => q.id === x.juego), f = j && m.familiaDe(j.id); return j && f ? { j, f } : null; }).filter(Boolean);
  if (!lista.length) { caja.innerHTML = `<p class="sub">Todavía no hay ningún juego publicado. Aparecerán aquí en cuanto se elijan.</p>`; return; }
  const recs = ls.get("jrec", {});
  caja.innerHTML = `<nav class="mnu">${lista.map(({ j, f }, i) => `<button class="mi" data-j="${i}"><b>${esc(f.n)}</b><small>${esc(j.tema)}.${recs[j.id] ? ` Tu récord: ${recs[j.id]}.` : ""}</small></button>`).join("")}</nav>`;
  caja.querySelectorAll("[data-j]").forEach((b) => b.onclick = () => jugarApp(m, lista[+b.dataset.j]));
}
// Lista de fallos de una partida: tachado a la izquierda y, a la derecha, la forma correcta en verde.
function listaFallos(fallos) {
  const vistos = new Set(), l = fallos.filter((f) => { const k = f.m + "|" + f.b; if (vistos.has(k)) return false; vistos.add(k); return true; }).slice(-12);
  const motivo = (f) => { const t = (f.p || "").split(/(?<=[.!?])\s/)[0]; return t && t.length <= 40 ? t : "No acertaste:"; };
  return `<div class="jfallos">${l.map((f) => `<div class="jfallo"><div class="jfallo-f">${f.m ? `<s>${esc(f.m)}</s>` : `<i>${esc(motivo(f))}</i>`}<b>${esc(f.b)}</b></div>${f.p && (f.m || motivo(f) !== (f.p || "").trim()) ? `<small>${esc(f.m ? f.p : f.p.replace(motivo(f), "").trim())}</small>` : ""}</div>`).join("")}</div>`;
}
let ctxJuego = null;
// Para las notas de voz (../notas.js): en qué pantalla de la App está Paco al grabar.
window.O10_CONTEXTO = () => { const h = $main.querySelector("h2"); return "App, " + ($main.querySelector(".mnu") ? "portada" : $main.querySelector("canvas, .jescena, .jz") && ctxJuego ? `jugando ${ctxJuego}` : h ? `pantalla «${h.textContent.trim().slice(0, 80)}»` : "pantalla sin título") + (AB_PORTADA ? `, variante ${AB_PORTADA} de la prueba de portada` : "") + (AB_AMIGOS ? `, variante ${AB_AMIGOS} de la clasificación de amigos` : ""); };
async function jugarApp(m, x) {
  ctxJuego = (x && x.j && (x.j.id || x.j.n)) || null;
  const { j, f } = x; scrollTo(0, 0);
  $main.innerHTML = `<div id="jesc" class="jescena"></div>`;

  const el = $main.querySelector("#jesc"), r = await m.jugar(el, j);
  if (!el.isConnected) return;
  await espera(600); if (!el.isConnected) return;
  const recs = ls.get("jrec", {}), rec = recs[j.id] || 0, nuevo = r.puntos > rec; if (nuevo) { recs[j.id] = r.puntos; ls.set("jrec", recs); }
  const unidad = r.puntos === 1 ? "punto" : "puntos";
  $main.innerHTML = `<h2>${esc(f.n)}: ${r.puntos} ${unidad}</h2>
    <p class="sub">${nuevo ? (rec ? `Nuevo récord. El anterior era ${rec}.` : "Primer récord apuntado.") : `Tu récord: ${rec}.`} ${r.aciertos} ${r.aciertos === 1 ? "acierto" : "aciertos"}.</p>
    <button class="btn neg big" id="otra">Otra vez</button>
    <button class="btn big" id="mas" style="margin-top:10px">Otros juegos</button>
    <h3 style="margin:24px 0 8px">Tus fallos</h3>${r.fallos.length ? listaFallos(r.fallos) : `<p>Ninguna palabra fallada en esta partida.</p>`}`;
  $main.querySelector("#mas").onclick = juegosApp;
  $main.querySelector("#otra").onclick = () => jugarApp(m, x);
}

// ------------------------------------------------------------ cabecera: «Ortografía10» lleva siempre al menú (no hay botones «Volver»)
document.querySelector("header .logo").onclick = (e) => {
  e.preventDefault();
  const f = alSalir; alSalir = null; if (f) f();
  sesion = null; ctxJuego = null;
  if (SIM) return retoIntro();
  if (EJEMPLO) return EJ_PORT ? menu() : progreso();
  if (U) menu(); else usuarios();
};

// ------------------------------------------------------------ arranque
try {
  if (EJEMPLO) { // maqueta de «Tu progreso» con datos inventados: no carga ejercicios ni usuario
    const ej = PG.ejemplo(AREAS.map((a) => a.id)); U = { id: "ejemplo", nombre: "Paco" }; RESP = ej.resp; EJ_RETOS = ej.retos;
    if (EJ_PORT) { try { await cargarDatos(); } catch {} }
    pintarYo(); $yo.querySelector("#cambiar").onclick = null;
    if (EJ_PORT) { menu(); cargarPortada().then((c) => { if (c) menu(); }); throw "ejemplo"; }
    progreso();
    cargarProgreso().then((c) => { if (c) progreso(); }); // por las áreas elegidas
    throw "ejemplo";
  }
  await cargarDatos();
  cargarGustos();
  vaciarCola();
  pintarYo();
  const q = new URLSearchParams(location.search);
  // Enlace ?reiniciar=<id de usuario>: borra de este dispositivo el reto de hoy de ese usuario (la fila de Supabase se borra aparte).
  if (U && q.get("reiniciar") === U.id) { const t = ls.get("retos." + U.id, {}); delete t[hoyISO()]; ls.set("retos." + U.id, t); history.replaceState(null, "", location.pathname + "?ir=reto"); q.delete("reiniciar"); q.set("ir", "reto"); }
  if (SIM) { U = U || { id: "simulacion", nombre: "Tu nombre" }; retoIntro(); }
  else if (U) { await cargarRespuestas(); await cargarRetos(); menu(); if (q.get("ir") === "reto") retoIntro(); if (q.get("ir") === "marcador") versionesMarcador(); if (q.get("ir") === "jugar") juegosApp(); { const d = { entrenar: () => practicar(), videos: reels, indice: () => indice(), habilidades: () => indice({ tab: "hab" }), mecanicas, prueba: pruebaIntro }[q.get("ir")]; if (d) d(); } if (PROG_VER || q.get("ir") === "progreso") progreso(); cargarProgreso(); cargarPortada().then((c) => { if (c && $main.querySelector(".mnu")) menu(); }); } else usuarios();
  if (!SIM) cargarUsuarios();
} catch (e) {
  if (e !== "ejemplo") {
  console.error(e);
  $main.innerHTML = `<p>No se ha podido cargar la app. ${esc(e.message)}</p>`;
  }
}
window.__o10n = { REGLAS, HABF, G, hacer, estado, practicar, siguientePregunta, get sesion() { return sesion; }, set RESP(v) { RESP = v; } };
window.__o10app = { FICHAS, AREAS, generar, preguntasReto, notas, verReel, ctx, get RESP() { return RESP; } };
