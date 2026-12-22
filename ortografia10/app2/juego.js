// Ortografía 10 · App 2 (copia de app/ con los retos entre usuarios de la guía viral;
// ver la sección «App 2» al final). App: usuarios, nota por áreas, Reto del día, Practicar,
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
const S = await import("../silabas.js");
const { CATS, catDe } = await import("../nota.js?app=" + V);
const { abrirReel, ganchoHTML } = await import("./reels.js?v=" + V);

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
  // App 2 guarda lo suyo en «o10app2.»; usuario, respuestas y retos se heredan de la app 1 la primera vez.
  get(k, d) { try { let v = localStorage.getItem("o10app2." + k); if (v == null && /^(usuario|usuarios|retos\.|resp\.|vistos\.|voz)/.test(k)) v = localStorage.getItem("o10app." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("o10app2." + k, JSON.stringify(v)); } catch {} },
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
    // Se relee la cola en cada vuelta: lo que se encola mientras se vacía no se pierde.
    for (let c = ls.get("cola", []); c.length; c = ls.get("cola", [])) {
      const { tabla, fila } = c[0];
      const r = await fetch(`${CFG.url}/rest/v1/${T(tabla)}`, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(fila) });
      if (!r.ok && r.status !== 409) break;
      const d = ls.get("cola", []); d.shift(); ls.set("cola", d);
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
  D = await (await fetch("../datos.json")).json();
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
  for (const [id, c] of Object.entries(D.C)) {
    const pals = (porComp[id] || []).filter((i) => (D.P[i][1] || []).length).sort((a, b) => D.P[a][5] - D.P[b][5] || a - b);
    const f = {
      id, titulo: c[0], regla: c[1], truco: c[2], ej: c[3] || [], exc: c[4] || [], bloque: c[5], curso: c[6] || 1,
      cursoTxt: D.CU[c[6]] || "", area: catDe(id), pals, man: man[id] || {}, formatos: [],
    };
    if (HABILIDAD[id]) f.formatos.push(HABILIDAD[id]);
    if (pals.length >= 4) {
      f.formatos.push("elige", "bienmal", "intruso");
      // «¿Por qué se escribe así?» quitado (2026-12-08): demasiado lioso.
      if (CLASIFICABLES.has(id)) f.formatos.push("clase");
    }
    for (const t of ["hueco", "eligeM", "frase"]) if ((f.man[t] || []).length) f.formatos.push(t);
    if ((f.man.caza || []).length) f.formatos.push("caza", "cartel");
    FICHAS[id] = f;
    if (AREA[f.area]) AREA[f.area].fichas.push(f);
  }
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
      return { k: "op", enun: `«${g[0].grupo}» en esta palabra es…`, palabra: `${esc(w.slice(0, pos))}<mark>${esc(w.slice(pos, pos + g[0].grupo.length))}</mark>${esc(w.slice(pos + g[0].grupo.length))}`, ops, ok: ops.indexOf(cl[0].toUpperCase() + cl.slice(1)), lay: "tres", bien: `${sil}: ${cl}`, explic: cl === "hiato" ? `${sil}: las dos vocales van en sílabas distintas → hiato.` : `${sil}: las vocales van en la misma sílaba → ${cl}.` };
    }
    return null;
  },
  hueco(f) {
    const m = pick(f.man.hueco);
    return { k: "op", enun: "Rellena el hueco", frase: esc(m.q).replace("___", '<b style="border-bottom:3px solid #000;padding:0 15px">&nbsp;</b>'), ops: m.o, ok: m.a, lay: m.o.length === 2 ? "dos" : m.o.length === 3 ? "tres" : "", bien: m.q.replace("___", m.o[m.a]), explic: m.x || "" };
  },
  eligeM(f) {
    const m = pick(f.man.eligeM);
    // Siempre hay pregunta: si el dato no trae enunciado, se pregunta cuál está bien.
    const q = (m.q || "").trim();
    const enun = q || (m.o.some((o) => o.includes(" ")) ? "¿Cuál es la forma correcta?" : "¿Cuál está bien escrita?");
    return { k: "op", enun, ops: m.o, ok: m.a, lay: m.o.length === 2 ? "dos" : "", bien: m.o[m.a], explic: m.x || "" };
  },
  frase(f) {
    const m = pick(f.man.frase);
    return { k: "op", enun: m.q || "¿Cuál está bien escrita?", ops: m.o, ok: m.a, lay: "fr", bien: m.o[m.a], explic: m.x || "" };
  },
  caza(f, cartel = false) {
    const lista = cartel ? f.man.caza.filter((m) => m.q.length < 90) : f.man.caza;
    if (!lista.length) return null;
    const m = pick(lista);
    return { k: "toca", enun: cartel ? "¿Este cartel tiene una falta? Tócala" : "Toca la falta", texto: m.q, mal: m.mal, cartel, bien: m.mal ? m.bien : "No había ninguna falta", explic: m.x || "" };
  },
  cartel(f) { return GEN.caza(f, true); },
};
function generar(fid, { formato = null, uniforme = false } = {}) {
  const f = FICHAS[fid];
  const fmts = formato && f.formatos.includes(formato) ? [formato] : f.formatos;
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
function registrar(q, ok, modo) {
  if (!U) return;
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
  $yo.innerHTML = U ? `<button class="yo" id="cambiar" title="Cambiar de usuario">${esc(U.nombre)}</button>` : "";
  const b = $yo.querySelector("#cambiar"); if (b) b.onclick = () => usuarios();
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
  menu();
}

// ------------------------------------------------------------ pantalla: menú
function retoHecho(fecha = hoyISO()) { return (ls.get("retos." + U.id, {}))[fecha] || null; }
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
function fraseDelDia(fecha = hoyISO()) { const r = semilla("ortografia10-frase-" + fecha); return FRASES[Math.floor(r() * FRASES.length)]; }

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
function scorecard() {
  const { global, provisional } = notas(), nv = nivel(global), r = retoHecho(), hoy = deHoy(), ra = racha();
  return `<section class="score">
      <div class="score-n"><span class="k">Nota del día</span><b>${f2(hoy.nota)}</b><small>${hoy.n ? `${hoy.ok} de ${hoy.n} bien hoy` : "Aún no has jugado hoy"}</small></div>
      <div class="score-g">
        <div><span class="k">Nota global</span><b>${f2(global)}</b><small>${global == null ? "sin datos" : provisional ? "provisional" : nv[1]}</small></div>
        <div><span class="k">Reto de hoy</span><b>${r ? r.puntos : "—"}</b><small>${r ? `${r.aciertos}/${r.total} aciertos` : "pendiente"}</small></div>
        <div><span class="k">Racha</span><b>${ra}</b><small>${ra === 1 ? "día" : "días"} seguidos</small></div>
        <div><span class="k">Respuestas</span><b>${RESP.length}</b><small>en total</small></div>
      </div>
    </section>`;
}
function menu() {
  pararReloj(); scrollTo(0, 0);
  const r = retoHecho(), [fr, autor, obra] = fraseDelDia(), n = numReto(hoyISO());
  const item = (ir, t, d) => `<button class="mi" data-ir="${ir}"><b>${t}</b><small>${d}</small></button>`;
  $main.innerHTML = `
    <p class="fecha">${esc(fechaBonita(hoyISO()))}</p>
    <h2 class="hola">Hola, ${esc(U.nombre)}</h2>
    <div id="nov"></div>
    ${scorecard()}
    <nav class="mnu">
      ${item("retar", "Retar a alguien", "Diez preguntas iguales para los dos. Le mandas un enlace por WhatsApp y no necesita cuenta.")}
      ${item("duelos", "Mis duelos", "Quién te ha retado, a quién esperas y tus revanchas.")}
      ${item("reto", `Reto del día n.º ${n}`, r ? `Hecho: ${r.aciertos} de ${r.total}. Mándalo al grupo sin destripar las respuestas.` : "Diez preguntas, dos minutos. El mismo para todos.")}
      ${item("ranking", "Clasificación", "Tu clase, tu colegio, tu municipio y la región, por puntos de la semana.")}
      ${item("rival", "Rival de práctica", "Juega ya contra un rival que no es una persona, con su nivel a la vista.")}
      ${item("practicar", "Practicar", "Libre, a tu ritmo. Si fallas, un vídeo de la regla.")}
      ${item("progreso", "Progreso", "Tu nota por áreas, tus retos y tu evolución.")}
      ${item("fichas", "Fichas", `${Object.keys(FICHAS).length} reglas con ejemplos y truco.`)}
    </nav>
    <figure class="cita">
      <span class="k">Frase del día</span>
      <blockquote>«${esc(sinPunto(fr))}».</blockquote>
      <figcaption>${esc(autor)}, ${esc(obra).replace(/\*([^*]+)\*/g, "<i>$1</i>")}</figcaption>
    </figure>
    <p class="lema">Ortografía 10 rinde homenaje a quienes escriben bien en español.</p>
    <p class="lema"><a href="../app/">Volver a la app 1</a> · <a href="../versiones/">Versiones anteriores</a></p>`;
  $main.querySelectorAll("[data-ir]").forEach((b) => b.onclick = () => ({ retar: () => retar(), duelos: misDuelos, reto: retoIntro, ranking: () => ranking(), rival: rivales, practicar: () => practicar(), progreso, fichas: () => fichas() })[b.dataset.ir]());
  novedades($main.querySelector("#nov"));
}

// ------------------------------------------------------------ pantalla: progreso
function progreso() {
  pararReloj(); scrollTo(0, 0);
  const { filas, global, provisional } = notas(), nv = nivel(global);
  const ord = [...filas].sort((a, b) => (b.n > 0) - (a.n > 0) || (a.nota ?? 0) - (b.nota ?? 0));
  const retos = Object.values(ls.get("retos." + U.id, {})).sort((a, b) => (a.fecha < b.fecha ? 1 : -1)).slice(0, 10);
  $main.innerHTML = `<button class="volver" id="vol">← Menú</button>
    <h2>Progreso</h2>
    ${scorecard()}
    <p class="sub">Nivel: <b>${esc(nv[1])}</b>${provisional && global != null ? " (provisional)" : ""}. La nota global es la media de las áreas con al menos ${MIN} respuestas.</p>
    <h3>Tu nota por áreas</h3>
    <div class="areas">${ord.map((a) => `<div class="area" data-area="${a.id}"><span class="n">${esc(a.nom)}</span><span class="v ${a.n && a.n < MIN ? "prov" : ""}">${a.n ? f2(a.nota) : "—"}</span><div class="bar"><i style="width:${(a.nota ?? 0) * 10}%"></i></div></div>`).join("")}</div>
    <p class="sub" style="margin-top:12px">Toca un área para practicarla. Nota = aciertos de tus últimas ${ULTIMAS} respuestas de esa área (con menos de ${MIN}, provisional).</p>
    <h3>Tus últimos retos</h3>
    ${retos.length ? `<div class="rank">${retos.map((x) => `<div><span>${esc(fechaBonita(x.fecha))}</span><b>${x.puntos} · ${x.aciertos}/${x.total}</b></div>`).join("")}</div>` : `<p class="sub">Aún no has hecho ningún reto del día.</p>`}`;
  $main.querySelector("#vol").onclick = menu;
  $main.querySelectorAll("[data-area]").forEach((b) => b.onclick = () => practicar({ area: b.dataset.area }));
}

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
        if (!ok) b.classList.add("mal");
        res({ ok, elegido: q.ops[i] });
      });
    } else if (q.k === "silaba") {
      cont.innerHTML = `${cab}<p class="enun">${esc(q.enun)}</p><div class="sils">${q.sils.map((s, i) => `<button data-i="${i}">${esc(s)}</button>`).join("")}</div>`;
      cont.querySelectorAll(".sils button").forEach((b) => b.onclick = () => {
        const i = +b.dataset.i, ok = i === q.ok;
        cont.querySelectorAll(".sils button").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add("ok"); });
        if (!ok) b.classList.add("mal");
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
        if (!ok && i >= 0) cont.querySelector(`.tok[data-i="${i}"]`).classList.add("mal");
        if (malIdx < 0 && ok) cont.querySelector("#nohay").classList.add("neg");
        // La palabra con la falta queda tachada y, a su lado, la forma correcta: así se ve qué fallaba (pedido por Paco el 2026-12-21).
        const tm = malIdx >= 0 && q.mal && q.bien && q.bien !== q.mal ? cont.querySelector(`.tok[data-i="${malIdx}"]`) : null;
        if (tm) { tm.classList.remove("ok"); tm.classList.add("tach"); tm.insertAdjacentHTML("afterend", `<span class="corr${ok ? " ok" : ""}">${esc(q.bien)}</span>`); tm.parentNode.before(tm, " "); }
        res({ ok, elegido: i >= 0 ? toks[i] : "no hay falta" });
      };
      cont.querySelectorAll(".tok").forEach((b) => b.onclick = () => fin(+b.dataset.i));
      cont.querySelector("#nohay").onclick = () => fin(-1);
    }
  });
}
function flash(ok) { const d = document.createElement("div"); d.className = "flash"; d.textContent = ok ? "Bien" : "Mal"; d.style.color = "#000"; document.body.appendChild(d); setTimeout(() => d.remove(), 600); }

// ------------------------------------------------------------ Reto del día
let reloj = null;
function pararReloj() { if (reloj) { clearInterval(reloj); reloj = null; } }
const RETO_N = 10, RETO_S = 120;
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
  const r = retoHecho(), fecha = hoyISO();
  $main.innerHTML = `<button class="volver" id="vol">← Menú</button>
    <h2>Reto del día</h2><p class="sub">${esc(mayus(fechaBonita(fecha)))}. ${RETO_N} preguntas, una de cada área, en ${RETO_S / 60} minutos. Es el mismo reto para todos los usuarios hoy: compara con Juan, Paco… y compártelo.</p>
    <p>Puntos: <b>100 por acierto</b> + <b>3 por cada segundo que sobre</b>. Solo cuenta el primer intento del día.</p>
    ${r ? `<div class="sube"><span>Ya lo has hecho hoy</span><b>${r.puntos} pts · ${r.aciertos}/${r.total}</b></div>` : ""}
    <button class="btn neg big" id="go">${r ? "Repetir (no cuenta)" : "¡Empezar!"}</button>
    ${r ? `<button class="btn big" id="ver" style="margin-top:10px">Ver mi resultado y compartir</button>` : ""}
    <div id="rk"></div>`;
  $main.querySelector("#vol").onclick = menu;
  $main.querySelector("#go").onclick = () => jugarReto(!r);
  const v = $main.querySelector("#ver"); if (v) v.onclick = () => resultadoReto(r);
  pintarRanking($main.querySelector("#rk"), fecha);
}
async function jugarReto(oficial) {
  const fecha = hoyISO(), qs = preguntasReto(fecha);
  const R = { fecha, qs, i: 0, hist: [], fin: false, t0: Date.now(), oficial };
  const restante = () => Math.max(0, RETO_S - (Date.now() - R.t0) / 1000);
  $main.innerHTML = `<div class="barra"><button class="x" id="salir">← Volver</button><div class="prog tiempo"><i id="pt" style="width:100%"></i></div><span class="reloj" id="rl">2:00</span></div>
    <div class="etq" id="cont-n"></div><div id="q"></div>`;
  $main.querySelector("#salir").onclick = () => { R.fin = true; pararReloj(); retoIntro(); };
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
  for (const q of qs) {
    if (R.fin) return;
    $main.querySelector("#cont-n").textContent = `Pregunta ${R.i + 1} de ${qs.length} · ${R.hist.filter((h) => h.ok).length} bien`;
    const r = await pintarPregunta(q, $main.querySelector("#q"));
    if (R.fin) return;
    registrar(q, r.ok, "reto");
    R.hist.push({ q, ok: r.ok, elegido: r.elegido }); R.i++;
    flash(r.ok);
    await espera(r.ok ? (q.k === "toca" && q.mal ? 2200 : 550) : (q.k === "toca" && q.mal ? 2800 : 1300)); // en «toca la falta» se deja ver la corrección
  }
  terminar();
}
const cuadros = (hist) => hist.map((h) => (h.ok ? "■" : "□")).join("");
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
async function resultadoReto(res, recien = false) {
  pararReloj(); scrollTo(0, 0);
  const n = numReto(res.fecha), enlace = `${APP2}?r=${n}`, qs = preguntasReto(res.fecha);
  const previo = recien ? previoYApunta(res.aciertos) : null;
  $main.innerHTML = `<p class="sub">Preparando tu resultado…</p>`;
  const tasa = await tasaFallos(res.fecha);
  const tr = trampa(qs, tasa, res.hist), ra = racha();
  const txt = [`Ortografía 10 · Reto n.º ${n}`, `${cuadros(res.hist)} ${res.aciertos}/${res.total} · ${mmss(res.segundos)}`, ra > 1 ? `Racha: ${ra} días` : "", tr ? `La que pilla a todos: ${tr.texto}` : "", `¿Me superas? ${enlace}`].filter(Boolean).join("\n");
  $main.innerHTML = `<button class="volver" id="vol">Menú</button>
    <p class="k" style="margin-top:14px">Reto n.º ${n} · ${esc(fechaBonita(res.fecha))}</p>
    <p class="puntos">${res.aciertos} de ${res.total}</p><p class="sub" style="text-align:center;margin:0">${res.puntos} puntos · ${mmss(res.segundos)}${res.oficial ? "" : " · repetición, no cuenta"}</p>
    <div class="cuadros">${cuadros(res.hist)}</div>
    <h3>Mándalo al grupo</h3>
    <p class="sub">Así se verá en WhatsApp. No destripa ninguna respuesta.</p>
    ${bloqueEnvio(txt, enlace)}
    <button class="btn big" id="retar" style="margin-top:10px">Retar a alguien con este reto</button>
    <div id="tarj"></div>
    <div id="rk"></div>
    ${res.hist.some((h) => !h.ok) ? `<h3>Repasa tus fallos</h3>${res.hist.filter((h) => !h.ok).map((h) => `<div class="repaso"><span><b>${esc(h.bien)}</b><br><small>${esc(FICHAS[h.f]?.titulo || "")}${h.elegido ? ` · pusiste «${esc(h.elegido)}»` : " · sin tiempo"}</small></span><button class="mini" data-reel="${esc(h.f)}">Vídeo</button></div>`).join("")}` : ""}
    <h3>Imagen para historias</h3>
    <div class="fila"><button class="btn" id="comp">Compartir imagen</button><button class="btn" id="guar">Guardar imagen</button></div>
    <img class="preview" id="prev" alt="Imagen del resultado para compartir">`;
  $main.querySelector("#vol").onclick = menu;
  activarEnvio($main, txt, enlace);
  $main.querySelector("#retar").onclick = () => retar({ semilla: "reto:" + res.fecha, nivel: "normal", res });
  $main.querySelectorAll("[data-reel]").forEach((b) => b.onclick = () => verReel(b.dataset.reel));
  tarjetas($main.querySelector("#tarj"), { res, qs, enlace, previo, tasa });
  pintarRanking($main.querySelector("#rk"), res.fecha);
  const blob = await imagenReto(res);
  const url = URL.createObjectURL(blob);
  $main.querySelector("#prev").src = url;
  const file = new File([blob], `ortografia10-reto-${res.fecha}.png`, { type: "image/png" });
  const guardar = () => { const a = document.createElement("a"); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast("Imagen guardada"); };
  $main.querySelector("#guar").onclick = guardar;
  $main.querySelector("#comp").onclick = async () => {
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: txt }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    guardar();
  };
}
async function pintarRanking(el, fecha) {
  if (!el) return;
  try {
    if (!USERS.length) await cargarUsuarios();
    await vaciarCola();
    const filas = await leer("app_retos", `fecha=eq.${fecha}&select=usuario,puntos,aciertos,total,segundos,created_at&order=created_at.asc`);
    const primero = {};
    for (const f of filas) if (!primero[f.usuario]) primero[f.usuario] = f;
    const mia = retoHecho(fecha); if (mia && !primero[U.id]) primero[U.id] = { usuario: U.id, ...mia };
    const l = Object.values(primero).sort((a, b) => b.puntos - a.puntos || a.segundos - b.segundos);
    if (!l.length) { el.innerHTML = `<p class="sub">Aún nadie ha hecho el reto de hoy.</p>`; return; }
    const nom = (id) => { const u = USERS.find((x) => x.id === id); return u ? u.nombre : "?"; };
    el.innerHTML = `<h3>Clasificación de hoy</h3><div class="rank">${l.map((f, i) => `<div class="${f.usuario === U.id ? "me" : ""}"><span>${i + 1}. ${esc(nom(f.usuario))}</span><span>${f.puntos} pts · ${f.aciertos}/${f.total}</span></div>`).join("")}</div>`;
  } catch { el.innerHTML = ""; }
}
async function imagenReto(res) {
  try { await Promise.all([document.fonts.load('800 100px "P10"'), document.fonts.load('600 40px "P10"')]); } catch {}
  const W = 1080, Hh = 1920, c = document.createElement("canvas"); c.width = W; c.height = Hh;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, Hh);
  x.fillStyle = "#000"; x.textBaseline = "alphabetic";
  x.font = '800 92px "P10", Arial'; ["Orto-", "grafía", "10"].forEach((t, i) => x.fillText(t, 90, 210 + i * 96));
  x.fillRect(90, 450, W - 180, 8);
  x.font = '800 44px "P10", Arial'; x.fillText(`Reto del día n.º ${numReto(res.fecha)}`, 90, 560);
  x.font = '600 40px "P10", Arial'; x.fillStyle = "#555"; x.fillText(fechaBonita(res.fecha), 90, 620);
  x.fillStyle = "#000"; x.font = '800 300px "P10", Arial'; x.fillText(String(res.puntos), 80, 960);
  x.font = '800 56px "P10", Arial'; x.fillText("puntos", 96, 1040);
  const n = res.hist.length, lado = Math.min(70, (W - 180 - (n - 1) * 14) / n);
  res.hist.forEach((h, i) => { x.fillStyle = "#000"; if (h.ok) x.fillRect(90 + i * (lado + 14), 1110, lado, lado); else { x.lineWidth = 6; x.strokeRect(93 + i * (lado + 14), 1113, lado - 6, lado - 6); } });
  x.fillStyle = "#000"; x.font = '600 52px "P10", Arial';
  x.fillText(`${res.aciertos}/${res.total} bien · ${mmss(res.segundos)}`, 90, 1300);
  x.fillText(`${U.nombre}`, 90, 1380);
  x.fillRect(90, 1560, W - 180, 230);
  x.fillStyle = "#fff"; x.font = '800 64px "P10", Arial'; x.fillText("¿Me superas?", 130, 1660);
  x.font = '600 36px "P10", Arial'; x.fillText(`pacosql.github.io/Train/ortografia10/app2/?r=${numReto(res.fecha)}`, 130, 1735);
  return new Promise((r) => c.toBlob(r, "image/png"));
}

// ------------------------------------------------------------ Practicar
let sesion = null;
function elegirFicha({ area, ficha }) {
  if (ficha) return ficha;
  const { global } = notas(), cur = cursoObjetivo(global);
  const a = area ? AREA[area] : pesado(AREAS.filter((x) => conFormatos(x).length), (x) => { const n = notaArea(x.id); return n.n < MIN ? 2.2 : 1 + (10 - n.nota) / 2.5; });
  const fs = conFormatos(a);
  return pesado(fs, (f) => { const s = statsFicha(f.id); return (f.curso <= cur ? 1 : 0.35) + s.fallosRec * 1.5 + (s.n ? 0 : 0.5); }).id;
}
function practicar(o = {}) {
  sesion = { area: o.area || null, ficha: o.ficha || null, formato: o.formato || null, n: 0, ok: 0, vistos: new Set(), id: Math.random() };
  siguiente();
}
const PRACT_N = 10; // practicar va en partidas de 10 preguntas
async function siguiente() {
  const ses = sesion; if (!ses) return;
  if (ses.n >= PRACT_N) return finSesion();
  scrollTo(0, 0);
  let q = null;
  for (let k = 0; k < 8 && !q; k++) q = generar(elegirFicha(ses), { formato: ses.formato });
  if (!q) { toast("No hay ejercicios para esto"); return menu(); }
  const autoReel = ls.get("autoReel", true);
  $main.innerHTML = `<div class="barra"><button class="x" id="salir">← Volver</button><div class="prog"><i style="width:${(100 * ses.n) / PRACT_N}%"></i></div><b>${ses.n + 1} de ${PRACT_N}</b></div>
    <div id="q"></div><div id="fb"></div>`;
  $main.querySelector("#salir").onclick = () => finSesion();
  const antes = notaArea(q.area);
  const r = await pintarPregunta(q, $main.querySelector("#q"));
  if (sesion !== ses) return;
  registrar(q, r.ok, "practica");
  ses.n++; if (r.ok) ses.ok++;
  const desp = notaArea(q.area), f = FICHAS[q.f], A = AREA[q.area];
  const flecha = antes.nota == null ? "" : desp.nota > antes.nota + 1e-9 ? " ▲" : desp.nota < antes.nota - 1e-9 ? " ▼" : "";
  const fb = $main.querySelector("#fb");
  fb.innerHTML = `<div class="fb">
    <h3 class="${r.ok ? "" : "mal"}">${r.ok ? pick(["¡Bien!", "¡Correcto!", "¡Eso es!", "¡Perfecto!"]) : "Casi…"}</h3>
    ${r.ok ? "" : `<p>La buena: <b>${esc(q.bien)}</b></p>`}
    ${q.explic ? `<p>${esc(q.explic)}</p>` : ""}
    <button class="btn neg big" id="sig">${ses.n >= PRACT_N ? "Ver resultado" : "Siguiente"}</button>
    <button class="volver" id="reel" style="margin-top:14px">Ver el vídeo de esta regla</button></div>`;
  fb.querySelector("#sig").onclick = () => siguiente();
  fb.querySelector("#reel").onclick = () => verReel(q.f, { corto: true, fallo: r.ok ? null : { mal: r.elegido, bien: q.bien } });
  fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
  if (!r.ok && autoReel && !ses.vistos.has(q.f)) {
    ses.vistos.add(q.f);
    setTimeout(() => { if (sesion === ses && !document.querySelector(".rp")) verReel(q.f, { corto: true, fallo: { mal: r.elegido, bien: q.bien } }); }, 1100);
  }
}
function finSesion() {
  const ses = sesion; sesion = null;
  if (!ses || !ses.n) return menu();
  scrollTo(0, 0);
  $main.innerHTML = `<h2>Partida terminada</h2>
    <div class="puntos">${ses.ok}/${ses.n}</div>
    <p class="sub" style="text-align:center;margin-top:8px">${ses.ok === ses.n ? "Sin fallos." : ses.ok >= 7 ? "Muy bien." : "Cada fallo es una regla que ya conoces mejor."}</p>
    <button class="btn neg big" id="otra">Otra partida de ${PRACT_N}</button>
    <button class="btn big" id="m" style="margin-top:10px">Volver al menú</button>`;
  $main.querySelector("#otra").onclick = () => practicar({ area: ses.area, ficha: ses.ficha, formato: ses.formato });
  $main.querySelector("#m").onclick = menu;
}

// ------------------------------------------------------------ Fichas
let fArea = "todas", fTexto = "";
function fichas(abrir = null) {
  sesion = null; pararReloj();
  if (abrir) return ficha(abrir);
  scrollTo(0, 0);
  $main.innerHTML = `<button class="volver" id="vol">← Menú</button><h2>Fichas</h2>
    <p class="sub">Cada ficha es una regla: qué dice, ejemplos, excepciones y un truco, con su vídeo y sus ejercicios. Tu acierto en cada una sale en la barra.</p>
    <input class="txt" id="q" placeholder="Buscar: mb, esdrújula, porque, h…" value="${esc(fTexto)}" style="font-size:17px;font-weight:500">
    <div class="chips"><button class="chip ${fArea === "todas" ? "on" : ""}" data-a="todas">Todas</button>${AREAS.map((a) => `<button class="chip ${fArea === a.id ? "on" : ""}" data-a="${a.id}">${esc(a.n)}</button>`).join("")}</div>
    <div id="l"></div>`;
  $main.querySelector("#vol").onclick = menu;
  const sinT = (s) => S.quitarTildes(String(s).toLowerCase());
  const pinta = () => {
    const q = sinT(fTexto.trim());
    const l = AREAS.filter((a) => fArea === "todas" || a.id === fArea).map((a) => {
      const fs = a.fichas.filter((f) => !q || sinT(f.titulo + " " + f.regla + " " + f.ej.join(" ")).includes(q)).sort((x, y) => x.curso - y.curso);
      if (!fs.length) return "";
      return `<h3>${esc(a.n)}</h3>` + fs.map((f) => { const s = statsFicha(f.id); return `<button class="ficha-c" data-f="${f.id}"><b>${esc(f.titulo)}</b><small>${esc(f.cursoTxt)}${HABILIDAD[f.id] ? " · habilidad" : ""}${s.n ? ` · ${s.ok}/${s.n} bien` : ""}${f.formatos.length ? "" : " · solo teoría"}</small>${s.n ? `<div class="bar"><i style="width:${(s.nota ?? 0) * 10}%"></i></div>` : ""}</button>`; }).join("");
    }).join("");
    $main.querySelector("#l").innerHTML = l || `<p class="sub">No hay fichas con eso.</p>`;
    $main.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => ficha(b.dataset.f));
  };
  $main.querySelector("#q").oninput = (e) => { fTexto = e.target.value; pinta(); };
  $main.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => { fArea = b.dataset.a; fichas(); });
  pinta();
}
function ficha(id) {
  scrollTo(0, 0);
  const f = FICHAS[id], A = AREA[f.area], s = statsFicha(id);
  const ejemplos = f.pals.length ? f.pals.slice(0, 10).map((i) => marca(pal(i))) : f.ej.map(esc);
  const errores = f.pals.slice(0, 6).map((i) => pal(i)).filter((p) => p.alts[0]);
  const frases = [...(f.man.hueco || []).slice(0, 2).map((m) => m.q.replace("___", `«${m.o[m.a]}»`)), ...(f.man.caza || []).filter((m) => m.mal).slice(0, 1).map((m) => `${m.q.replace(m.mal, m.bien)}`)];
  const clasifica = f.formatos.includes("clase");
  $main.innerHTML = `<button class="volver" id="vol">← Fichas</button>
    <div class="ficha-d"><div class="etq">${esc(A.n)} · ${esc(f.cursoTxt)}</div><h2>${esc(f.titulo)}</h2>
    <p class="lab">Regla</p><p>${esc(f.regla)}</p>
    ${ejemplos.length ? `<p class="lab">Ejemplos</p><div class="ejs">${ejemplos.map((e) => `<span>${e}</span>`).join("")}</div>` : ""}
    ${frases.length ? `<p class="lab">En frases</p>${frases.map((x) => `<p>${esc(x)}</p>`).join("")}` : ""}
    ${f.exc.length ? `<p class="lab">Ojo</p>${f.exc.map((x) => `<p>${esc(x)}</p>`).join("")}` : ""}
    ${errores.length ? `<p class="lab">Errores típicos</p><p>${errores.map((p) => `<s>${esc(p.alts[0])}</s> → <b>${esc(p.w)}</b>`).join(" · ")}</p>` : ""}
    ${f.truco ? `<div class="truco">${esc(f.truco)}</div>` : ""}
    ${s.n ? `<p class="lab">Tú</p><p>${s.ok} de ${s.n} bien${s.nota != null ? ` · nota reciente ${f2(s.nota)}` : ""}</p>` : ""}</div>
    <button class="btn neg big" id="reel" style="margin-top:8px">Ver el vídeo</button>
    ${f.formatos.length ? `<button class="btn big" id="prac" style="margin-top:10px">Practicar esta ficha</button>` : `<p class="sub" style="margin-top:10px">Esta ficha aún no tiene ejercicios propios: practica su área.</p><button class="btn big" id="praca">Practicar ${esc(A.n)}</button>`}
    ${clasifica ? `<button class="btn big" id="clas" style="margin-top:10px">↔Clasifica: aguda, llana o esdrújula</button>` : ""}`;
  $main.querySelector("#vol").onclick = () => fichas();
  $main.querySelector("#reel").onclick = () => verReel(id);
  const p = $main.querySelector("#prac"); if (p) p.onclick = () => practicar({ ficha: id });
  const pa = $main.querySelector("#praca"); if (pa) pa.onclick = () => practicar({ area: f.area });
  const c = $main.querySelector("#clas"); if (c) c.onclick = () => practicar({ ficha: id, formato: "clase" });
}

// ------------------------------------------------------------ Reels
const vistos = () => ls.get("vistos." + (U && U.id), {});
function recomendados() {
  const { global } = notas(), cur = cursoObjetivo(global), v = vistos();
  return Object.values(FICHAS).map((f) => {
    const s = statsFicha(f.id), na = notaArea(f.area);
    let p = 0, por = "";
    if (s.fallosRec) { p += 6 + s.fallosRec * 2; por = `Fallaste ${s.fallosRec} hace poco`; }
    if (na.n >= MIN && na.nota < 7) { p += (7 - na.nota) * 0.8; por = por || `${AREA[f.area].n}: ${f2(na.nota)}`; }
    const dist = Math.abs(f.curso - cur);
    p += Math.max(0, 4 - dist);
    if (!por) por = f.curso <= cur ? `Tu nivel · ${f.cursoTxt}` : `Para subir · ${f.cursoTxt}`;
    p -= (v[f.id] || 0) * 2.5;
    if (HABILIDAD[f.id] && !v[f.id]) p += 1.5;
    return { f, p, por, visto: v[f.id] || 0 };
  }).sort((a, b) => b.p - a.p);
}
function reels() {
  sesion = null; pararReloj(); scrollTo(0, 0);
  const l = recomendados(), nv = nivel(notas().global);
  $main.innerHTML = `<button class="volver" id="vol">← Menú</button><h2>Vídeos para ti</h2>
    <p class="sub">Vídeos cortos, sin sonido, de cada ficha. Primero los de tus fallos y tus áreas flojas, y los de tu nivel (${nv[2]} ${nv[1]}). Toca → para saltar, mantén pulsado para pausar.</p>
    <button class="btn neg big" id="todo">Ver seguidos</button>
    <div class="reels" style="margin-top:14px">${l.slice(0, 24).map(({ f, por, visto }) => `<button class="reel-c ${visto ? "visto" : ""}" data-r="${f.id}"><span class="por">${esc(por)}</span><span class="play">${visto ? "Visto" : "Ver"}</span><span class="gancho">${ganchoHTML(f, ctx())}</span><span><b>${esc(f.titulo)}</b><br><small>${esc(AREA[f.area].n)}</small></span></button>`).join("")}</div>`;
  $main.querySelector("#vol").onclick = menu;
  const lista = l.slice(0, 24).map((x) => x.f.id);
  $main.querySelector("#todo").onclick = () => verReel(lista[0], { lista, idx: 0 });
  $main.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => verReel(b.dataset.r, { lista, idx: lista.indexOf(b.dataset.r) }));
}
function ctx() { return { D, FICHAS, AREA, S, esc, pal, shuffle: (a) => shuffle(a), pick: (a) => pick(a), GEN, generar }; }
function verReel(id, o = {}) {
  const v = vistos(); v[id] = (v[id] || 0) + 1; if (U) ls.set("vistos." + U.id, v);
  abrirReel(FICHAS[id], ctx(), {
    ...o,
    onPracticar: (fid) => { if (sesion && sesion.ficha === fid) return; if (sesion) { sesion.ficha = fid; sesion.area = null; sesion.formato = null; siguiente(); } else practicar({ ficha: fid }); },
    onFicha: (fid) => { sesion = null; ficha(fid); },
    onOtro: (fid, o2) => verReel(fid, o2),
  });
}

// ============================================================ App 2: retos entre usuarios
// Lo que propone la guía viral, montado para probarlo de punta a punta:
// · Duelo por enlace (?d=código): las mismas diez preguntas para los dos, el
//   retado juega sin registrarse (nombre al final) y ve «Lucía, Paco te reta.
//   Sacó 8 de 10». Al acabar, marcador cara a cara, revancha y retar a otro.
//   Si el nombre del retado coincide con un usuario, al abrir el enlace la app
//   entra como él: sabe que es a él a quien han retado.
// · Duelo de grupo (sin nombre): mini ranking con todos los que lo juegan.
// · Reto del día numerado (?r=n) con texto de diez cuadros para WhatsApp.
// · Compartir sin miedo: tarjetas de racha, mejora, «me ha pillado» y «hoy he
//   aprendido»; la nota solo si el niño la marca.
// · Escalera de rankings (clase, colegio, municipio, región) por puntos de la
//   semana, con rivales de práctica marcados como tales.
const APP2 = `${location.origin}${location.pathname.replace(/index\.html$/, "")}`;
const RETO1 = "2026-11-27"; // reto n.º 1
const numReto = (f) => Math.round((new Date(f + "T12:00:00") - new Date(RETO1 + "T12:00:00")) / 864e5) + 1;
const fechaReto = (n) => { const d = new Date(RETO1 + "T12:00:00"); d.setDate(d.getDate() + n - 1); return diaDe(d); };
const codigo = (n = 6) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const NIVEL_D = { facil: { n: "Fácil", min: 0, max: 4 }, normal: { n: "Normal", min: 0, max: 7 }, dificil: { n: "Difícil", min: 6, max: 99 } };
const histStr = (h) => (typeof h === "string" ? h : h.map((x) => (x.ok ? "1" : "0")).join(""));
const sq = (h) => [...histStr(h)].map((c) => (c === "1" ? "■" : "□")).join("");
const compara = (a, b) => (a.aciertos - b.aciertos) || (b.segundos - a.segundos); // > 0: gana a
const sinTags = (h) => String(h || "").replace(/<b[^>]*>\s*<\/b>/g, "___").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const waURL = (txt) => `https://wa.me/?text=${encodeURIComponent(txt)}`;
const mismo = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

function preguntasDuelo(d) {
  if (d.semilla.startsWith("reto:")) return preguntasReto(d.semilla.slice(5));
  const nv = NIVEL_D[d.nivel] || NIVEL_D.normal;
  rng = semilla("ortografia10-duelo-" + d.semilla);
  try {
    const areas = shuffle(AREAS.filter((a) => conFormatos(a).length)).slice(0, RETO_N);
    const qs = [];
    for (const a of areas) {
      const todas = conFormatos(a), fs = todas.filter((f) => f.curso >= nv.min && f.curso <= nv.max);
      let q = null;
      for (let k = 0; k < 6 && !q; k++) q = generar(pick(fs.length ? fs : todas).id, { uniforme: true });
      if (q) qs.push(q);
    }
    return qs;
  } finally { rng = Math.random; }
}

// Enunciado corto de una pregunta, sin la respuesta («¿haya, halla o aya?»).
function enunciadoCorto(q) {
  if (!q) return "";
  if (q.k === "op" && !q.palabra && !q.frase && q.ops.length >= 2 && q.ops.length <= 3 && q.ops.every((o) => o.length <= 22)) return `¿${q.ops.slice(0, -1).join(", ")} o ${q.ops[q.ops.length - 1]}?`;
  if (q.palabra) return `${q.enun.replace(/[?:]$/, "")}: «${sinTags(q.palabra)}»?`.replace(/^¿?/, "¿").replace(/\?»\?$/, "»?");
  if (q.frase) return `${q.enun}: «${sinPunto(sinTags(q.frase))}»`;
  if (q.texto) return `${q.enun.replace(/ \(.*\)$/, "")}: «${sinPunto(q.texto)}»`;
  return q.enun;
}

// ------------------------------------------------------------ partida genérica de 10 preguntas (con «fantasma» del rival)
function partida(qs, { arriba = "", rival = null } = {}) {
  return new Promise((resolve) => {
    pararReloj(); scrollTo(0, 0);
    const t0 = Date.now(), hist = []; let fin = false;
    const restante = () => Math.max(0, RETO_S - (Date.now() - t0) / 1000);
    $main.innerHTML = `${arriba}<div class="barra"><button class="x" id="salir">Volver</button><div class="prog tiempo"><i id="pt" style="width:100%"></i></div><span class="reloj" id="rl">2:00</span></div>
      ${rival ? `<div class="gh"><span>${esc(rival.nombre)}</span><span class="cu" id="cr">${"·".repeat(qs.length)}</span><span>Tú</span><span class="cu" id="cy">${"·".repeat(qs.length)}</span></div>` : ""}
      <div class="etq" id="cont-n"></div><div id="q"></div>`;
    const pt = $main.querySelector("#pt"), rl = $main.querySelector("#rl");
    const terminar = (cancel = false) => {
      if (fin) return; fin = true; pararReloj();
      if (cancel) return resolve(null);
      const aciertos = hist.filter((h) => h.ok).length, segundos = Math.round(RETO_S - restante());
      while (hist.length < qs.length) hist.push({ q: qs[hist.length], ok: false, elegido: null });
      resolve({ aciertos, total: qs.length, segundos, puntos: aciertos * 100 + (aciertos ? Math.floor(restante()) * 3 : 0), hist });
    };
    $main.querySelector("#salir").onclick = () => terminar(true);
    reloj = setInterval(() => {
      const r = restante();
      pt.style.width = (100 * r) / RETO_S + "%"; pt.parentNode.classList.toggle("poco", r < 20);
      rl.textContent = mmss(Math.floor(r));
      if (r <= 0) terminar();
    }, 250);
    (async () => {
      for (const q of qs) {
        if (fin) return;
        $main.querySelector("#cont-n").textContent = `Pregunta ${hist.length + 1} de ${qs.length} · ${hist.filter((h) => h.ok).length} bien`;
        const r = await pintarPregunta(q, $main.querySelector("#q"));
        if (fin) return;
        hist.push({ q, ok: r.ok, elegido: r.elegido });
        if (rival) {
          const i = hist.length, rh = histStr(rival.hist);
          $main.querySelector("#cr").textContent = sq(rh.slice(0, i)) + "·".repeat(qs.length - i);
          $main.querySelector("#cy").textContent = sq(hist) + "·".repeat(qs.length - i);
        }
        flash(r.ok);
        await espera(r.ok ? (q.k === "toca" && q.mal ? 2200 : 550) : (q.k === "toca" && q.mal ? 2800 : 1300)); // en «toca la falta» se deja ver la corrección
      }
      terminar();
    })();
  });
}

// ------------------------------------------------------------ datos de duelos
function crearDuelo(d) {
  const m = ls.get("duelos", {}); m[d.id] = { ...d, created_at: new Date().toISOString() }; ls.set("duelos", m);
  encolar("duelos", d);
}
function guardarPartida(d, res) {
  const fila = { duelo: d.id, usuario: U.id, nombre: U.nombre, aciertos: res.aciertos, total: res.total, segundos: res.segundos, puntos: res.puntos, hist: histStr(res.hist) };
  if (d.id) { encolar("duelo_partidas", fila); const m = ls.get("partidas", {}); (m[d.id] = m[d.id] || {})[U.id] = fila; ls.set("partidas", m); }
  return { ...fila, created_at: new Date().toISOString() };
}
async function leerDuelo(id) {
  try { const [d] = await leer("duelos", `id=eq.${encodeURIComponent(id)}&select=*`); if (d) return d; } catch {}
  return ls.get("duelos", {})[id] || null;
}
async function partidasDe(id, srv = null) {
  let ps = srv;
  if (!ps) { try { ps = await leer("duelo_partidas", `duelo=eq.${encodeURIComponent(id)}&select=*&order=created_at.asc`); } catch { ps = []; } }
  const loc = ls.get("partidas", {})[id] || {};
  for (const f of Object.values(loc)) if (!ps.some((p) => p.usuario === f.usuario)) ps.push(f);
  const vistos = new Set(); return ps.filter((p) => !vistos.has(p.usuario) && vistos.add(p.usuario)); // la primera de cada uno
}
function registrarTodo(res, modo) { for (const h of res.hist) if (h.q) registrar(h.q, h.ok, modo); }
function previoYApunta(n) {
  const k = "hist." + U.id, h = ls.get(k, []); const prev = h.length ? h[h.length - 1] : null;
  h.push(n); ls.set(k, h.slice(-60)); return prev;
}
async function setU(u) {
  U = u; ls.set("usuario", u); pintarYo();
  if (u) await cargarRespuestas(); else RESP = [];
}
const inicio = () => (U ? menu() : usuarios());

// ------------------------------------------------------------ envío (WhatsApp, compartir, copiar)
function bloqueEnvio(txt, enlace) {
  return `<pre class="chat">${esc(txt)}</pre>
    <div class="fila"><a class="btn neg" id="wa" href="${esc(waURL(txt))}" target="_blank" rel="noopener">Enviar por WhatsApp</a><button class="btn" id="cop">Copiar</button></div>
    ${navigator.share ? `<button class="btn big" id="sh" style="margin-top:10px">Compartir…</button>` : ""}
    <p class="enlace">Enlace: <a href="${esc(enlace)}">${esc(enlace.replace(/^https?:\/\//, ""))}</a></p>`;
}
function activarEnvio(el, txt) {
  el.querySelector("#cop").onclick = async () => { try { await navigator.clipboard.writeText(txt); toast("Copiado"); } catch { toast("No se ha podido copiar"); } };
  const s = el.querySelector("#sh"); if (s) s.onclick = async () => { try { await navigator.share({ text: txt }); } catch {} };
}

// ------------------------------------------------------------ pantalla: retar
async function retar(o = {}) {
  pararReloj(); scrollTo(0, 0);
  await cargarUsuarios();
  let para = o.para || "", paraId = o.paraId || null, tipo = "amigo", nivel = o.nivel || "normal";
  const otros = USERS.filter((u) => u.id !== U.id);
  const TIPOS = [["familia", "papá", "Tu padre"], ["familia", "mamá", "Tu madre"], ["profe", "la profe", "Tu profe"], ["grupo", "", "El grupo de la clase"]];
  $main.innerHTML = `<button class="volver" id="vol">Menú</button>
    <h2>¿A quién retas?</h2>
    <p class="sub">${o.res ? `Le mandas tus mismas preguntas: tú sacaste ${o.res.aciertos} de ${o.res.total}.` : "Juegas tú primero diez preguntas y luego le mandas un enlace con las mismas."} No necesita cuenta: su nombre se lo pide al final.</p>
    <input class="txt" id="para" placeholder="Su nombre o apodo (Lucía, Juan…)" maxlength="24" autocomplete="off" value="${esc(para)}">
    ${otros.length ? `<span class="k">Ya juegan</span><div class="chips" id="us">${otros.map((u) => `<button class="chip" data-u="${esc(u.id)}">${esc(u.nombre)}</button>`).join("")}</div>` : ""}
    <span class="k">O reta a</span><div class="chips" id="tp">${TIPOS.map(([t, n, l]) => `<button class="chip" data-t="${t}" data-n="${esc(n)}">${l}</button>`).join("")}</div>
    ${o.semilla ? "" : `<span class="k">Nivel de las preguntas</span><div class="chips" id="nv">${Object.entries(NIVEL_D).map(([k, v]) => `<button class="chip ${k === nivel ? "on" : ""}" data-nv="${k}">${v.n}</button>`).join("")}</div>
    <p class="sub">Si vas flojo, reta en fácil: así puedes ganar a cualquiera.</p>`}
    <button class="btn neg big" id="go">${o.res ? "Crear el enlace" : "Jugar mis diez preguntas"}</button>`;
  const inp = $main.querySelector("#para");
  const marcar = () => $main.querySelectorAll("[data-u],[data-t]").forEach((b) => b.classList.toggle("on", (b.dataset.u && b.dataset.u === paraId) || (b.dataset.t === "grupo" && tipo === "grupo") || (b.dataset.t && b.dataset.t !== "grupo" && tipo === b.dataset.t && mismo(b.dataset.n, para))));
  inp.oninput = () => { para = inp.value.trim(); const u = otros.find((x) => mismo(x.nombre, para)); paraId = u ? u.id : null; if (tipo === "grupo") tipo = "amigo"; marcar(); };
  $main.querySelectorAll("[data-u]").forEach((b) => b.onclick = () => { const u = otros.find((x) => x.id === b.dataset.u); para = u.nombre; paraId = u.id; tipo = "amigo"; inp.value = para; marcar(); });
  $main.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { tipo = b.dataset.t; para = b.dataset.n; paraId = null; inp.value = para; marcar(); });
  $main.querySelectorAll("[data-nv]").forEach((b) => b.onclick = () => { nivel = b.dataset.nv; $main.querySelectorAll("[data-nv]").forEach((x) => x.classList.toggle("on", x === b)); });
  $main.querySelector("#vol").onclick = menu;
  marcar();
  $main.querySelector("#go").onclick = () => {
    if (tipo !== "grupo" && !para) return toast("Escribe a quién retas");
    if (tipo !== "grupo" && mismo(para, U.nombre)) return toast("No puedes retarte a ti mismo");
    lanzarReto({ semilla: o.semilla, nivel, para: tipo === "grupo" ? null : para, paraId, tipo, padre: o.padre || null }, o.res);
  };
}
async function lanzarReto(c, res0 = null) {
  const d = { id: codigo(), semilla: c.semilla || codigo(10), nivel: c.nivel || "normal", retador: U.id, retador_nombre: U.nombre, retado: c.paraId || null, retado_nombre: c.para || null, tipo: c.tipo || "amigo", padre: c.padre || null };
  let res = res0;
  if (!res) {
    res = await partida(preguntasDuelo(d), { arriba: `<p class="k">Tu turno · reto para ${esc(c.para || "el grupo")}${d.nivel !== "normal" ? ` · ${NIVEL_D[d.nivel].n.toLowerCase()}` : ""}</p>` });
    if (!res) return menu();
  }
  crearDuelo(d);
  const fila = guardarPartida(d, res);
  if (!res0) registrarTodo(res, "duelo");
  if (!res0) previoYApunta(res.aciertos);
  vaciarCola();
  dueloCreado(d, fila);
}
function textoDuelo(d, p) {
  const enlace = `${APP2}?d=${d.id}`;
  const cab = d.retado_nombre ? `${d.retado_nombre}, te reto` : "Reto para el grupo";
  return { enlace, txt: [`Ortografía 10 · Duelo`, `${cab}: ${p.aciertos} de ${p.total} en ${mmss(p.segundos)}`, sq(p.hist), `${d.retado_nombre ? "¿Me ganas?" : "¿Quién me gana?"} ${enlace}`].join("\n") };
}
function dueloCreado(d, fila) {
  scrollTo(0, 0);
  const { txt, enlace } = textoDuelo(d, fila), nom = d.retado_nombre;
  $main.innerHTML = `<button class="volver" id="vol">Menú</button>
    <h2>${nom ? `Reto listo para ${esc(nom)}` : "Reto listo para el grupo"}</h2>
    <p class="sub">${nom ? `${esc(nom)} verá «${esc(U.nombre)} te reta. Sacó ${fila.aciertos} de ${fila.total} en ${mmss(fila.segundos)}. ¿Le ganas?» con la primera pregunta ya en pantalla, sin registrarse.` : "Quien lo abra jugará tus mismas diez preguntas; al final sale una pequeña clasificación con todos los del grupo que lo hayan hecho."}</p>
    ${bloqueEnvio(txt, enlace)}
    <section class="prueba"><span class="k">Para probarlo tú en este móvil</span>
      <p>${nom ? `Toca abajo y juegas como ${esc(nom)}${USERS.some((u) => mismo(u.nombre, nom)) ? "" : " (al final te pide el nombre, ya relleno)"}. Si abres el enlace desde otro sitio, la app también sabrá que es ${esc(nom)} quien ha sido retado. Para volver a ser ${esc(U.nombre)}, toca el nombre de arriba.` : "Toca abajo para jugarlo como otra persona del grupo."}</p>
      <button class="btn big" id="probar">${nom ? `Jugar como ${esc(nom)}` : "Jugar como otra persona"}</button></section>`;
  activarEnvio($main, txt);
  $main.querySelector("#vol").onclick = menu;
  $main.querySelector("#probar").onclick = () => probarComo(d);
}
async function probarComo(d) {
  const u = d.retado_nombre && USERS.find((x) => x.id === d.retado || mismo(x.nombre, d.retado_nombre));
  await setU(u || null);
  jugarDuelo(d, null, !!u);
}

// ------------------------------------------------------------ abrir un enlace de duelo
async function abrirDuelo(id) {
  $main.innerHTML = `<p class="sub">Abriendo el reto…</p>`;
  const d = await leerDuelo(id);
  if (!d) { $main.innerHTML = `<h2>Este reto no existe</h2><p class="sub">Puede que el enlace esté incompleto.</p><button class="btn big" id="ini">Ir a la app</button>`; $main.querySelector("#ini").onclick = inicio; return; }
  const ps = await partidasDe(d.id);
  if (U && U.id === d.retador) return verDuelo(d, { partidas: ps });
  // ¿Quién abre el enlace? Si el retado ya es usuario, la app entra como él.
  const retado = d.retado_nombre && d.tipo !== "grupo" ? USERS.find((x) => x.id === d.retado || mismo(x.nombre, d.retado_nombre)) : null;
  let cambiado = false;
  if (retado && (!U || U.id !== retado.id) && !ps.some((p) => U && p.usuario === U.id)) { await setU(retado); cambiado = true; }
  if (U && ps.some((p) => p.usuario === U.id)) return verDuelo(d, { partidas: ps });
  jugarDuelo(d, ps, cambiado);
}
async function jugarDuelo(d, ps = null, cambiado = false) {
  ps = ps || await partidasDe(d.id);
  const suya = ps.find((p) => p.usuario === d.retador);
  const para = d.retado_nombre && d.tipo !== "grupo" ? d.retado_nombre : null;
  const n = ps.filter((p) => p.usuario !== d.retador).length;
  const arriba = `${cambiado ? `<div class="aviso"><span>Entras como <b>${esc(U.nombre)}</b>: el reto es para ti.</span><button id="nosoy">No soy ${esc(U.nombre)}</button></div>` : ""}
    <section class="reta"><span class="k">Duelo${d.nivel !== "normal" ? ` · nivel ${NIVEL_D[d.nivel].n.toLowerCase()}` : ""}${d.tipo === "grupo" && n ? ` · ya lo han jugado ${n}` : ""}</span>
      <h2>${para ? `${esc(para)}, ` : ""}${esc(d.retador_nombre)} te reta</h2>
      <p>${suya ? `Sacó <b>${suya.aciertos} de ${suya.total}</b> en <b>${mmss(suya.segundos)}</b>. ¿Le ganas?` : "¿Le ganas?"}</p>
      ${U ? "" : `<p class="sub" style="margin:0">Sin registrarte. Tu nombre, al final.</p>`}</section>`;
  const p = partida(preguntasDuelo(d), { arriba, rival: suya ? { nombre: d.retador_nombre, hist: suya.hist } : null });
  const ns = $main.querySelector("#nosoy");
  if (ns) ns.onclick = async () => { pararReloj(); await setU(null); jugarDuelo(d, ps, false); };
  const res = await p;
  if (!res) return inicio();
  if (!U) { const ok = await pedirNombre(para); if (!ok) return; }
  if (U.id === d.retador) { toast("Este reto es tuyo"); return verDuelo(d); }
  const previo = previoYApunta(res.aciertos);
  const fila = guardarPartida(d, res);
  registrarTodo(res, "duelo");
  verDuelo(d, { partidas: [...ps.filter((x) => x.usuario !== U.id), fila], res, previo });
}
function pedirNombre(sugerido) {
  return new Promise((resolve) => {
    scrollTo(0, 0);
    $main.innerHTML = `<h2>¿Cómo te llamas?</h2><p class="sub">Para ver el marcador y que ${sugerido ? "quien te ha retado" : "el grupo"} sepa que has jugado. Un nombre o apodo, sin apellidos.</p>
      <input class="txt" id="nom" maxlength="24" autocomplete="off" placeholder="Tu nombre o apodo" value="${esc(sugerido || "")}">
      <button class="btn neg big" id="ok">Ver el marcador</button>`;
    const inp = $main.querySelector("#nom"); inp.focus();
    const ir = async () => {
      const nombre = inp.value.trim().replace(/\s+/g, " ");
      if (!nombre) return toast("Escribe un nombre");
      if (/\b(puta|puto|mierda|gilipollas|cabr[oó]n|imb[eé]cil|idiota|polla|co[ñn]o)\b/i.test(nombre)) return toast("Ese nombre no vale");
      let u = USERS.find((x) => mismo(x.nombre, nombre));
      if (!u) { u = { id: codigo(8), nombre, avatar: "" }; USERS.push(u); ls.set("usuarios", USERS); encolar("usuarios", u); }
      await setU(u);
      resolve(true);
    };
    $main.querySelector("#ok").onclick = ir;
    inp.onkeydown = (e) => { if (e.key === "Enter") ir(); };
  });
}

// ------------------------------------------------------------ marcador del duelo
async function verDuelo(d, { partidas = null, res = null, previo = null, rivalP = null } = {}) {
  pararReloj(); scrollTo(0, 0);
  if (!partidas) { $main.innerHTML = `<p class="sub">Cargando el duelo…</p>`; partidas = await partidasDe(d.id); }
  if (d.id) { const v = ls.get("vistos.duelos." + U.id, {}); v[d.id] = partidas.length; ls.set("vistos.duelos." + U.id, v); }
  const qs = preguntasDuelo(d), ps = partidas;
  const mia = ps.find((p) => p.usuario === U.id), soyR = d.retador === U.id;
  const grupo = d.tipo === "grupo" || ps.filter((p) => p.usuario !== d.retador).length > 1;
  const otro = soyR ? ps.find((p) => p.usuario !== U.id) : ps.find((p) => p.usuario === d.retador);
  const nomOtro = soyR ? d.retado_nombre || "el grupo" : d.retador_nombre;
  const etiqueta = (p) => (p.rival ? "<small>rival de práctica</small>" : p.usuario === d.retador && !soyR ? "<small>te retó</small>" : "");
  const filaM = (p, yo) => `<div class="mrow ${yo ? "me" : ""}"><span class="nm">${yo ? "Tú" : esc(p.nombre)}${etiqueta(p)}</span><span class="sc">${p.aciertos}<small>de ${p.total} · ${mmss(p.segundos)}</small></span><span class="cu">${sq(p.hist)}</span></div>`;
  let ver = "", sub = "";
  if (grupo) {
    const orden = [...ps].sort((a, b) => compara(b, a)), pos = orden.findIndex((p) => p.usuario === U.id) + 1;
    ver = mia ? `Vas ${pos}.º de ${orden.length}` : "Reto de grupo";
    sub = `${orden.length} ${orden.length === 1 ? "persona lo ha" : "personas lo han"} jugado. Mismas preguntas para todos.`;
  } else if (!otro) { ver = `Esperando a ${esc(nomOtro)}`; sub = `Cuando ${esc(nomOtro)} juegue, verás aquí el marcador. Te avisamos en el menú.`; }
  else { const c = compara(mia, otro); ver = c > 0 ? "Has ganado" : c < 0 ? `Te ha ganado ${esc(otro.nombre)}` : "Empate"; sub = mia.aciertos === otro.aciertos && c !== 0 ? "Empate a aciertos: gana quien tarda menos." : c < 0 ? "Por poco. La revancha trae diez preguntas nuevas." : c > 0 ? "Ahora le toca pedirte la revancha. O reta a otro." : ""; }
  const marc = grupo
    ? `<div class="marc">${[...ps].sort((a, b) => compara(b, a)).map((p, i) => `<div class="mrow ${p.usuario === U.id ? "me" : ""}"><span class="nm">${i + 1}. ${p.usuario === U.id ? "Tú" : esc(p.nombre)}${etiqueta(p)}</span><span class="sc">${p.aciertos}<small>de ${p.total} · ${mmss(p.segundos)}</small></span><span class="cu">${sq(p.hist)}</span></div>`).join("")}</div>`
    : `<div class="marc">${otro ? filaM(otro, false) : `<div class="mrow"><span class="nm">${esc(nomOtro)}</span><span class="sc">·<small>sin jugar</small></span><span class="cu">··········</span></div>`}${mia ? filaM(mia, true) : ""}</div>`;
  const falloI = mia ? [...histStr(mia.hist)].findIndex((c) => c === "0") : -1;
  $main.innerHTML = `<button class="volver" id="vol">Menú</button>
    <p class="k" style="margin-top:14px">${d.tipo === "rival" ? "Contra un rival de práctica" : `Duelo${d.nivel !== "normal" ? ` · nivel ${NIVEL_D[d.nivel].n.toLowerCase()}` : ""}`}</p>
    <p class="veredicto">${ver}</p>${sub ? `<p class="sub">${sub}</p>` : ""}
    ${!grupo && otro && mia ? `<p class="tanteo">${esc(otro.nombre)} ${otro.aciertos} – ${mia.aciertos} Tú</p>` : ""}
    ${marc}
    <div class="fila" id="acc"></div>
    <div id="env"></div>
    <div id="tarj"></div>
    ${falloI >= 0 ? `<h3>Las que te han pillado</h3>${qs.map((q, i) => (histStr(mia.hist)[i] === "0" ? `<div class="repaso"><span><b>${esc(q.bien)}</b><br><small>${esc(FICHAS[q.f]?.titulo || "")}</small></span><button class="mini" data-reel="${esc(q.f)}">Vídeo</button></div>` : "")).join("")}` : ""}`;
  $main.querySelector("#vol").onclick = menu;
  $main.querySelectorAll("[data-reel]").forEach((b) => b.onclick = () => verReel(b.dataset.reel));
  const acc = $main.querySelector("#acc");
  const boton = (t, f, neg = false) => { const b = document.createElement("button"); b.className = "btn" + (neg ? " neg" : ""); b.textContent = t; b.onclick = f; acc.appendChild(b); };
  if (d.tipo === "rival") {
    boton("Revancha", () => jugarRival(RIVALES.find((r) => r.n === d.retador_nombre)), true);
    boton("Retar a un amigo con estas", () => retar({ semilla: d.semilla, nivel: d.nivel, res: mia }));
  } else if (otro && mia && !grupo) {
    const rv = soyR ? { para: d.retado_nombre, paraId: otro.usuario } : { para: d.retador_nombre, paraId: d.retador };
    boton(compara(mia, otro) < 0 ? "Pedir revancha" : "Otra partida", () => lanzarReto({ nivel: d.nivel, para: rv.para, paraId: rv.paraId, tipo: d.tipo === "grupo" ? "amigo" : d.tipo, padre: d.id }), true);
    boton("Retar a otro con estas", () => retar({ semilla: d.semilla, nivel: d.nivel, res: mia, padre: d.id }));
  } else if (mia) {
    boton("Retar a otro con estas", () => retar({ semilla: d.semilla, nivel: d.nivel, res: mia, padre: d.id }), !soyR || grupo);
  }
  if (soyR && d.id && mia) {
    const { txt, enlace } = textoDuelo(d, mia);
    const env = $main.querySelector("#env");
    env.innerHTML = `<h3>${otro && !grupo ? "Volver a enviar" : grupo ? "Mándalo a más gente del grupo" : `Mándaselo a ${esc(nomOtro)}`}</h3>${bloqueEnvio(txt, enlace)}
      ${!otro || grupo ? `<button class="btn big" id="probar" style="margin-top:10px">${d.retado_nombre && !grupo ? `Probar como ${esc(d.retado_nombre)}` : "Jugar como otra persona"}</button>` : ""}`;
    activarEnvio(env, txt);
    const pr = env.querySelector("#probar"); if (pr) pr.onclick = () => probarComo(d);
  }
  if (mia) {
    const tasa = {}; // % de los que han jugado este duelo que fallan cada pregunta
    if (ps.length >= 2) qs.forEach((q, i) => { const n = ps.length, mal = ps.filter((p) => histStr(p.hist)[i] === "0").length; tasa[q.f] = { n, mal }; });
    const enlace = d.id ? `${APP2}?d=${d.id}` : APP2;
    tarjetas($main.querySelector("#tarj"), { res: { ...mia, hist: [...histStr(mia.hist)].map((c, i) => ({ ok: c === "1", bien: qs[i]?.bien })) }, qs, enlace, previo, tasa });
  }
}

// ------------------------------------------------------------ mis duelos y avisos
async function duelosMios() {
  const nom = U.nombre.replace(/["\\]/g, "");
  let ds = [];
  try { ds = await leer("duelos", `or=${encodeURIComponent(`(retador.eq.${U.id},retado.eq.${U.id},retado_nombre.ilike."${nom}")`)}&select=*&order=created_at.desc&limit=100`); } catch {}
  try {
    const jugados = (await leer("duelo_partidas", `usuario=eq.${encodeURIComponent(U.id)}&select=duelo&limit=500`)).map((x) => x.duelo).filter((id) => !ds.some((d) => d.id === id));
    if (jugados.length) ds.push(...await leer("duelos", `id=in.(${jugados.map(encodeURIComponent).join(",")})&select=*`));
  } catch {}
  for (const d of Object.values(ls.get("duelos", {}))) if (d.retador === U.id && !ds.some((x) => x.id === d.id)) ds.push(d);
  let ps = [];
  if (ds.length) { try { ps = await leer("duelo_partidas", `duelo=in.(${ds.map((d) => encodeURIComponent(d.id)).join(",")})&select=*&order=created_at.asc&limit=5000`); } catch {} }
  const out = [];
  for (const d of ds) out.push({ d, ps: await partidasDe(d.id, ps.filter((p) => p.duelo === d.id)) });
  return out.sort((a, b) => (a.d.created_at < b.d.created_at ? 1 : -1));
}
function estado({ d, ps }) {
  const mia = ps.find((p) => p.usuario === U.id), soyR = d.retador === U.id, visto = ls.get("vistos.duelos." + U.id, {})[d.id] || 0;
  const grupo = d.tipo === "grupo" || ps.filter((p) => p.usuario !== d.retador).length > 1;
  const nuevo = mia && ps.length > visto && ps.length > 1;
  if (!mia) return { t: `${d.retador_nombre} te reta`, s: "Te toca: juega tus diez preguntas", pend: true };
  if (grupo) { const pos = [...ps].sort((a, b) => compara(b, a)).findIndex((p) => p.usuario === U.id) + 1; return { t: d.retado_nombre ? `Duelo con ${soyR ? d.retado_nombre : d.retador_nombre} y más` : "Reto al grupo", s: `${ps.length} lo han jugado · vas ${pos}.º`, nuevo }; }
  const otro = soyR ? ps.find((p) => p.usuario !== U.id) : ps.find((p) => p.usuario === d.retador);
  const nomO = soyR ? d.retado_nombre : d.retador_nombre;
  if (!otro) return { t: `Tú contra ${nomO}`, s: `Esperando a ${nomO}` };
  const c = compara(mia, otro);
  return { t: `${otro.nombre} ${otro.aciertos} – ${mia.aciertos} Tú`, s: c > 0 ? "Has ganado" : c < 0 ? "Te ha ganado: pide la revancha" : "Empate", nuevo };
}
async function misDuelos() {
  pararReloj(); scrollTo(0, 0);
  $main.innerHTML = `<button class="volver" id="vol">Menú</button><h2>Mis duelos</h2><p class="sub">Cargando…</p>`;
  $main.querySelector("#vol").onclick = menu;
  const l = await duelosMios();
  if (!$main.querySelector("h2") || $main.querySelector("h2").textContent !== "Mis duelos") return;
  $main.innerHTML = `<button class="volver" id="vol">Menú</button><h2>Mis duelos</h2>
    ${l.length ? `<nav class="mnu">${l.map((x, i) => { const e = estado(x); return `<button class="mi ${e.pend || e.nuevo ? "nuevo" : ""}" data-i="${i}"><b>${esc(e.t)}</b><small>${esc(e.s)}${e.nuevo ? " · novedad" : ""} · ${esc(fechaCorta(x.d.created_at))}${x.d.padre ? " · revancha" : ""}</small></button>`; }).join("")}</nav>` : `<p class="sub">Aún no tienes duelos. Reta a alguien y aparecerá aquí.</p>`}
    <button class="btn neg big" id="retar">Retar a alguien</button>`;
  $main.querySelector("#vol").onclick = menu;
  $main.querySelector("#retar").onclick = () => retar();
  $main.querySelectorAll("[data-i]").forEach((b) => b.onclick = () => { const x = l[+b.dataset.i]; estado(x).pend ? jugarDuelo(x.d, x.ps) : verDuelo(x.d, { partidas: x.ps }); });
}
const fechaCorta = (iso) => (iso ? new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" }) : "ahora");
async function novedades(el) {
  if (!el || !U) return;
  const yo = U.id;
  const l = await duelosMios();
  if (!U || U.id !== yo || !el.isConnected) return;
  const av = l.map((x) => ({ x, e: estado(x) })).filter(({ e }) => e.pend || e.nuevo).slice(0, 3);
  el.innerHTML = av.map(({ e }, i) => `<button class="aviso nov" data-i="${i}"><span><b>${esc(e.t)}</b><br>${esc(e.s)}</span><span class="ir">${e.pend ? "Jugar" : "Ver"}</span></button>`).join("");
  el.querySelectorAll("[data-i]").forEach((b) => b.onclick = () => { const { x, e } = av[+b.dataset.i]; e.pend ? jugarDuelo(x.d, x.ps) : verDuelo(x.d, { partidas: x.ps }); });
}

// ------------------------------------------------------------ rivales de práctica (marcados como tales)
const RIVALES = [
  { n: "La Coma Despistada", p: 0.5, d: "Nivel 5. Se le escapan las comas y alguna tilde." },
  { n: "El de la Hache Muda", p: 0.62, d: "Nivel 6. Nunca sabe si va con hache." },
  { n: "Don Diéresis", p: 0.72, d: "Nivel 7. Fino con la güe, flojo con la be y la uve." },
  { n: "El Corrector", p: 0.82, d: "Nivel 8. Rápido, pero a veces corrige lo que estaba bien." },
  { n: "La Tilde Implacable", p: 0.9, d: "Nivel 9. No se le escapa una tilde." },
  { n: "Doña Ortografía", p: 0.96, d: "Nivel 10. Casi imbatible." },
];
function partidaRival(r, seed) {
  const g = semilla(r.n + "|" + seed);
  const hist = Array.from({ length: RETO_N }, () => (g() < r.p ? "1" : "0")).join("");
  const aciertos = [...hist].filter((c) => c === "1").length, segundos = Math.round(45 + (1 - r.p) * 70 + g() * 25);
  return { usuario: "rival:" + r.n, nombre: r.n, aciertos, total: RETO_N, segundos, puntos: aciertos * 100 + Math.max(0, RETO_S - segundos) * 3, hist, rival: true };
}
function rivales() {
  pararReloj(); scrollTo(0, 0);
  $main.innerHTML = `<button class="volver" id="vol">Menú</button><h2>Rival de práctica</h2>
    <p class="sub">No son personas: son rivales de práctica con un nivel fijo, para que siempre tengas a alguien a quien ganar. En las clasificaciones salen marcados como tales.</p>
    <nav class="mnu">${RIVALES.map((r, i) => `<button class="mi" data-i="${i}"><b>${esc(r.n)}</b><small>${esc(r.d)}</small></button>`).join("")}</nav>`;
  $main.querySelector("#vol").onclick = menu;
  $main.querySelectorAll("[data-i]").forEach((b) => b.onclick = () => jugarRival(RIVALES[+b.dataset.i]));
}
async function jugarRival(r) {
  const seed = codigo(10), d = { id: null, semilla: seed, nivel: "normal", retador: "rival:" + r.n, retador_nombre: r.n, tipo: "rival" };
  const rp = partidaRival(r, seed);
  const res = await partida(preguntasDuelo(d), { arriba: `<section class="reta"><span class="k">Rival de práctica</span><h2>${esc(r.n)} te reta</h2><p>Sacó <b>${rp.aciertos} de ${rp.total}</b> en <b>${mmss(rp.segundos)}</b>. ¿Le ganas?</p></section>`, rival: { nombre: r.n, hist: rp.hist } });
  if (!res) return rivales();
  registrarTodo(res, "duelo");
  const previo = previoYApunta(res.aciertos);
  verDuelo(d, { partidas: [rp, guardarPartida(d, res)], previo });
}

// ------------------------------------------------------------ reto del día por enlace (?r=n)
async function abrirRetoNum(n) {
  const hoy = hoyISO(), fecha = n > 0 ? fechaReto(n) : hoy;
  if (fecha !== hoy) {
    if (!U) return usuarios();
    toast(`El reto n.º ${n} ya pasó: este es el de hoy`); return retoIntro();
  }
  if (U) { const r = retoHecho(); return r ? resultadoReto(r) : jugarReto(true); }
  const qs = preguntasReto(fecha);
  const res = await partida(qs, { arriba: `<section class="reta"><span class="k">Reto n.º ${numReto(fecha)} · ${esc(fechaBonita(fecha))}</span><h2>El reto del día</h2><p>Diez preguntas, dos minutos. El mismo para todos hoy.</p><p class="sub" style="margin:0">Sin registrarte. Tu nombre, al final.</p></section>` });
  if (!res) return usuarios();
  if (!(await pedirNombre(""))) return;
  registrarTodo(res, "reto");
  const r = { fecha, puntos: res.puntos, aciertos: res.aciertos, total: res.total, segundos: res.segundos, hist: res.hist.map((h) => ({ ok: h.ok, f: h.q.f, area: h.q.area, bien: h.q.bien, elegido: h.elegido })), oficial: !retoHecho(fecha) };
  if (r.oficial) { const t = ls.get("retos." + U.id, {}); t[fecha] = r; ls.set("retos." + U.id, t); encolar("app_retos", { usuario: U.id, fecha, puntos: r.puntos, aciertos: r.aciertos, total: r.total, segundos: r.segundos }); }
  resultadoReto(r, true);
}

// La pregunta que más falla la gente hoy en el reto (sin la respuesta).
async function tasaFallos(fecha) {
  const tasa = {};
  try {
    const a = new Date(fecha + "T00:00:00"), b = new Date(fecha + "T23:59:59");
    const filas = await leer("app_respuestas", `modo=eq.reto&created_at=gte.${a.toISOString()}&created_at=lte.${b.toISOString()}&select=ficha,acierto&limit=20000`);
    for (const r of filas) { const t = (tasa[r.ficha] = tasa[r.ficha] || { n: 0, mal: 0 }); t.n++; if (!r.acierto) t.mal++; }
  } catch {}
  return tasa;
}
function trampa(qs, tasa, hist) {
  let m = null;
  qs.forEach((q, i) => { const t = tasa[q.f]; const p = t && t.n >= 2 ? t.mal / t.n : hist && hist[i] && !hist[i].ok ? 0.4 : 0.1; if (!m || p > m.p) m = { q, p, n: t ? t.n : 0 }; });
  return m ? { q: m.q, texto: enunciadoCorto(m.q), pct: m.n >= 2 ? Math.round(m.p * 100) : null } : null;
}

// ------------------------------------------------------------ compartir sin miedo: tarjetas
function tarjetas(el, { res, qs, enlace, previo = null, tasa = {} }) {
  if (!el) return;
  const ra = Math.max(1, racha()), fi = res.hist.findIndex((h) => !h.ok), qf = fi >= 0 ? qs[fi] : null;
  const t = qf && tasa[qf.f], pct = t && t.n >= 3 ? Math.round((100 * t.mal) / t.n) : null;
  const L = [];
  if (previo != null && res.aciertos > previo) L.push({ id: "mejora", k: "He mejorado", g: `+${res.aciertos - previo}`, s: `${res.aciertos - previo === 1 ? "acierto" : "aciertos"} más que la última vez`, p: "¿Y tú, cuánto subes?" });
  L.push({ id: "racha", k: "Mi racha", g: `${ra} ${ra === 1 ? "día" : "días"}`, s: "seguidos jugando", p: "¿Aguantas tú tanto?" });
  if (qf) L.push({ id: "pillado", k: "Me ha pillado", g: enunciadoCorto(qf), s: pct ? `El ${pct} % también la falla` : "A mucha gente le pasa", p: "¿Y a ti?", chico: true });
  if (qf) L.push({ id: "aprendido", k: "Hoy he aprendido", g: `«${qf.bien}»`, s: "y ya no se me olvida", p: "¿Lo sabías?", chico: String(qf.bien).length > 14 });
  const N = { id: "nota", k: "Mi resultado", g: `${res.aciertos} de ${res.total}`, s: `en ${mmss(res.segundos)}`, p: "¿Me superas?" };
  let sel = L[0].id, conNota = false;
  const pinta = () => {
    const lista = conNota ? [...L, N] : L, c = lista.find((x) => x.id === sel) || lista[0];
    const txt = `Ortografía 10 · ${c.k}\n${c.g}\n${c.s}\n${c.p} ${enlace}`;
    el.innerHTML = `<h3>O comparte otra cosa</h3><p class="sub">Elige la tarjeta. Tu nota no sale de la app si no la marcas.</p>
      <div class="tarjetas">${lista.map((x) => `<button class="tj ${x.id === c.id ? "on" : ""}" data-id="${x.id}"><span class="mk">Ortografía 10</span><span class="k">${esc(x.k)}</span><span class="g ${x.chico ? "chico" : ""}">${esc(x.g)}</span><small>${esc(x.s)}</small><small><b>${esc(x.p)}</b></small></button>`).join("")}</div>
      <label class="chk"><input type="checkbox" id="cn" ${conNota ? "checked" : ""}> Añadir también una tarjeta con mi nota</label>
      <div class="fila"><a class="btn neg" href="${esc(waURL(txt))}" target="_blank" rel="noopener">Enviar esta tarjeta</a><button class="btn" id="img">Imagen</button></div>`;
    el.querySelectorAll("[data-id]").forEach((b) => b.onclick = () => { sel = b.dataset.id; pinta(); });
    el.querySelector("#cn").onchange = (e) => { conNota = e.target.checked; if (conNota) sel = "nota"; pinta(); };
    el.querySelector("#img").onclick = async () => {
      const blob = await imagenTarjeta(c, enlace), file = new File([blob], `ortografia10-${c.id}.png`, { type: "image/png" });
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: txt }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast("Imagen guardada");
    };
  };
  pinta();
}
async function imagenTarjeta(c, enlace) {
  try { await document.fonts.load('800 100px "P10"'); } catch {}
  const W = 1080, Hh = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = Hh;
  const x = cv.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, Hh); x.fillStyle = "#000";
  x.font = '800 64px "P10", Arial'; x.fillText("Ortografía 10", 90, 160);
  x.fillRect(90, 200, W - 180, 6); x.fillRect(90, 216, W - 180, 2);
  x.font = '600 44px "P10", Arial'; x.fillText(c.k, 90, 330);
  const lineas = (txt, size, max) => { x.font = `800 ${size}px "P10", Arial`; const out = []; let l = ""; for (const w of txt.split(" ")) { const t = l ? l + " " + w : w; if (x.measureText(t).width > max && l) { out.push(l); l = w; } else l = t; } out.push(l); return out; };
  const size = c.g.length > 14 ? 92 : 220, ls2 = lineas(c.g, size, W - 180);
  let y = 330 + size * 1.15; ls2.forEach((l) => { x.fillText(l, 84, y); y += size * 1.08; });
  x.font = '600 48px "P10", Arial'; x.fillStyle = "#444"; x.fillText(c.s, 90, y + 20);
  x.fillStyle = "#000"; x.fillRect(90, 1080, W - 180, 170);
  x.fillStyle = "#fff"; x.font = '800 60px "P10", Arial'; x.fillText(c.p, 130, 1170);
  x.font = '600 30px "P10", Arial'; x.fillText(enlace.replace(/^https?:\/\//, ""), 130, 1222);
  return new Promise((r) => cv.toBlob(r, "image/png"));
}

// ------------------------------------------------------------ escalera de rankings
const MUNICIPIOS = ["Murcia", "Cartagena", "Lorca", "Molina de Segura", "Alcantarilla", "Mazarrón", "Águilas", "Cieza", "Yecla", "Totana", "San Javier", "Torre-Pacheco", "Caravaca de la Cruz", "Jumilla", "Las Torres de Cotillas", "San Pedro del Pinatar", "Alhama de Murcia", "Archena", "Santomera", "Mula", "Los Alcázares", "Puerto Lumbreras", "Cehegín", "Bullas", "Fortuna", "La Unión", "Fuente Álamo", "Beniel", "Abarán", "Otro"];
const CURSOS = ["1.º", "2.º", "3.º", "4.º", "5.º", "6.º", "1.º ESO", "2.º ESO", "3.º ESO", "4.º ESO", "Adulto"];
const miPerfil = () => ls.get("perfil." + U.id, null);
function lunes() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }
async function perfilForm(luego) {
  pararReloj(); scrollTo(0, 0);
  const pf = miPerfil() || {};
  let colegios = [];
  try { colegios = [...new Set((await leer("perfiles", "select=colegio&limit=2000")).map((x) => x.colegio).filter(Boolean))].sort(); } catch {}
  const [cur, letra] = pf.clase ? [pf.clase.replace(/ [A-F]$/, ""), (pf.clase.match(/ ([A-F])$/) || [])[1] || ""] : ["6.º", "A"];
  $main.innerHTML = `<button class="volver" id="vol">Menú</button><h2>Tu clase y tu colegio</h2>
    <p class="sub">Solo para la clasificación. Nunca pedimos dirección, teléfono ni ubicación, y en la clasificación solo salen tu nombre y tus puntos de la semana, nunca tu nota.</p>
    <span class="k">Municipio</span><select class="txt" id="mu">${MUNICIPIOS.map((m) => `<option ${m === (pf.municipio || "Murcia") ? "selected" : ""}>${esc(m)}</option>`).join("")}</select>
    <span class="k">Colegio</span><input class="txt" id="co" list="cols" maxlength="60" placeholder="Nombre del colegio o instituto" value="${esc(pf.colegio || "")}"><datalist id="cols">${colegios.map((c) => `<option value="${esc(c)}">`).join("")}</datalist>
    <span class="k">Clase</span><div class="fila"><select class="txt" id="cu">${CURSOS.map((c) => `<option ${c === cur ? "selected" : ""}>${esc(c)}</option>`).join("")}</select><select class="txt" id="le">${["", "A", "B", "C", "D", "E", "F"].map((l) => `<option ${l === letra ? "selected" : ""} value="${l}">${l || "Sin letra"}</option>`).join("")}</select></div>
    <button class="btn neg big" id="ok">Guardar</button>`;
  $main.querySelector("#vol").onclick = menu;
  $main.querySelector("#ok").onclick = () => {
    const co = $main.querySelector("#co").value.trim().replace(/\s+/g, " ");
    if (!co) return toast("Escribe tu colegio");
    const c = $main.querySelector("#cu").value, l = $main.querySelector("#le").value;
    const p = { usuario: U.id, municipio: $main.querySelector("#mu").value, colegio: co, clase: c === "Adulto" ? "Adultos" : l ? `${c} ${l}` : c };
    ls.set("perfil." + U.id, p); encolar("perfiles", p); luego();
  };
}
function puntosRival(r, semana, dias) {
  const g = semilla(r.n + "|" + semana); let t = 0;
  for (let i = 0; i < dias; i++) { if (g() > 0.35 + r.p * 0.6) continue; const a = [...Array(10)].filter(() => g() < r.p).length; t += a * 100 + Math.round((30 + r.p * 50) * 3) + 300; }
  return t;
}
async function ranking(tab = "clase") {
  pararReloj(); scrollTo(0, 0);
  if (!miPerfil()) { try { const [p] = await leer("perfiles", `usuario=eq.${encodeURIComponent(U.id)}&select=*&order=created_at.desc&limit=1`); if (p) ls.set("perfil." + U.id, p); } catch {} }
  const pf = miPerfil(); if (!pf) return perfilForm(() => ranking(tab));
  $main.innerHTML = `<button class="volver" id="vol">Menú</button><h2>Clasificación de la semana</h2><p class="sub">Cargando…</p>`;
  $main.querySelector("#vol").onclick = menu;
  const lu = lunes(), semana = diaDe(lu), dias = Math.floor((Date.now() - lu) / 864e5) + 1;
  let perfiles = [], retos = [], resp = [];
  try {
    [perfiles, retos, resp] = await Promise.all([
      leer("perfiles", "select=usuario,municipio,colegio,clase,created_at&order=created_at.asc&limit=5000"),
      leer("app_retos", `fecha=gte.${semana}&select=usuario,fecha,puntos,created_at&order=created_at.asc&limit=20000`),
      leer("app_respuestas", `created_at=gte.${lu.toISOString()}&select=usuario,created_at&limit=50000`),
    ]);
    await cargarUsuarios();
  } catch {}
  const P = {}; for (const p of perfiles) P[p.usuario] = p; P[U.id] = pf;
  const pts = {}, retoDia = {}, diasJ = {};
  for (const r of retos) { const k = r.usuario + r.fecha; if (retoDia[k]) continue; retoDia[k] = 1; pts[r.usuario] = (pts[r.usuario] || 0) + r.puntos; }
  for (const r of resp) (diasJ[r.usuario] = diasJ[r.usuario] || new Set()).add(diaDe(r.created_at));
  for (const [u, s] of Object.entries(diasJ)) pts[u] = (pts[u] || 0) + 300 * s.size;
  const nom = (id) => (USERS.find((u) => u.id === id) || {}).nombre || "?";
  const jug = Object.keys(P).filter((u) => USERS.some((x) => x.id === u)).map((u) => ({ id: u, n: nom(u), pts: pts[u] || 0, ...P[u] }));
  const yo = jug.find((j) => j.id === U.id) || { id: U.id, n: U.nombre, pts: pts[U.id] || 0, ...pf };
  const conRivales = (l, min) => { const out = [...l]; for (const r of RIVALES) { if (out.length >= min) break; out.push({ id: "rival:" + r.n, n: r.n, pts: puntosRival(r, semana, dias), rival: true }); } return out.sort((a, b) => b.pts - a.pts); };
  const media = (l) => (l.length ? Math.round(l.reduce((s, x) => s + x.pts, 0) / l.length) : 0);
  const filaJ = (j, i) => `<div class="${j.id === U.id ? "me" : ""}"><span>${i + 1}. ${esc(j.n)}${j.rival ? ' <small class="rv">rival de práctica</small>' : j.fund ? ' <small class="rv">fundador</small>' : ""}</span><b>${j.pts.toLocaleString("es-ES")}</b></div>`;
  const filaG = (g, i, me) => `<div class="${me ? "me" : ""}"><span>${i + 1}. ${esc(g.n)} <small class="rv">${g.k} ${g.k === 1 ? "jugador" : "jugadores"}</small></span><b>${g.pts.toLocaleString("es-ES")}</b></div>`;
  const agrupa = (l, clave) => { const m = {}; for (const j of l) (m[clave(j)] = m[clave(j)] || []).push(j); return Object.entries(m).map(([n, js]) => ({ n, k: js.length, pts: media(js) })).sort((a, b) => b.pts - a.pts); };
  let cab = "", cuerpo = "", nota = "";
  if (tab === "clase") {
    const reales = jug.filter((j) => j.municipio === pf.municipio && j.colegio === pf.colegio && j.clase === pf.clase);
    const l = conRivales(reales, 8), pos = l.findIndex((j) => j.id === U.id) + 1;
    cab = `Vas ${pos}.º de ${esc(pf.clase)}`; cuerpo = l.map(filaJ).join("");
    nota = reales.length < 3 ? `Solo ${reales.length === 1 ? "estás tú" : `sois ${reales.length}`} de tu clase: completamos con rivales de práctica, marcados como tales. Reta a tus compañeros para que entren.` : "";
  } else if (tab === "colegio") {
    const g = agrupa(jug.filter((j) => j.municipio === pf.municipio && j.colegio === pf.colegio), (j) => j.clase), pos = g.findIndex((x) => x.n === pf.clase) + 1;
    cab = `${esc(pf.clase)} va ${pos}.º de ${esc(pf.colegio)}`; cuerpo = g.map((x, i) => filaG(x, i, x.n === pf.clase)).join("");
    nota = "Clase contra clase: cuenta la media de puntos de cada clase, así un 5 que sube aporta tanto como un 9.";
  } else if (tab === "municipio") {
    const reales = jug.filter((j) => j.municipio === pf.municipio).sort((a, b) => b.pts - a.pts).map((j) => ({ ...j, fund: true }));
    const l = conRivales(reales, 10), pos = l.findIndex((j) => j.id === U.id) + 1;
    cab = `Vas ${pos}.º de ${esc(pf.municipio)}`; cuerpo = l.slice(0, 30).map(filaJ).join("");
    nota = reales.length < 50 ? `Sé uno de los 50 primeros de ${esc(pf.municipio)}: los fundadores llevan su marca para siempre. Ahora sois ${reales.length}.` : "";
  } else {
    const g = agrupa(jug, (j) => j.municipio), pos = g.findIndex((x) => x.n === pf.municipio) + 1;
    const hoy = retos.filter((r) => r.fecha === hoyISO()), primero = {}; for (const r of hoy) if (!primero[r.usuario]) primero[r.usuario] = r;
    const mr = Object.values(primero), mm = mr.length ? mr.reduce((s, r) => s + r.puntos, 0) / mr.length : null, mio = retoHecho();
    const ay = new Date(); ay.setDate(ay.getDate() - 1); const fantasma = retoHecho(diaDe(ay));
    cab = `${esc(pf.municipio)} va ${pos}.º de la Región de Murcia`; cuerpo = g.map((x, i) => filaG(x, i, x.n === pf.municipio)).join("");
    nota = `${mm != null ? `Media de hoy en el reto: ${Math.round(mm)} puntos. ${mio ? `Tú: ${mio.puntos}.` : "Tú aún no lo has hecho."}` : "Hoy aún nadie ha hecho el reto."} ${fantasma ? `Tu fantasma de ayer: ${fantasma.puntos} puntos. ¿Le ganas hoy?` : ""}`;
  }
  const TABS = [["clase", "Mi clase"], ["colegio", "Mi colegio"], ["municipio", "Mi municipio"], ["region", "Región"]];
  $main.innerHTML = `<button class="volver" id="vol">Menú</button><h2>Clasificación de la semana</h2>
    <div class="tabs">${TABS.map(([k, t]) => `<button class="${k === tab ? "on" : ""}" data-tab="${k}">${t}</button>`).join("")}</div>
    <p class="veredicto" style="font-size:26px">${cab}</p>
    <div class="rank">${cuerpo || "<div><span>Aún no hay nadie.</span></div>"}</div>
    ${nota ? `<p class="sub">${nota}</p>` : ""}
    <p class="sub">Puntos de la semana: los del reto del día más 300 por cada día que juegas. Ser constante cuenta más que acertar mucho un día. Solo se ven tu nombre y tus puntos, nunca tu nota por áreas.</p>
    <p class="sub">${esc(pf.clase)} · ${esc(pf.colegio)} · ${esc(pf.municipio)} · <button class="volver" id="cam">Cambiar</button></p>
    <button class="btn neg big" id="retar">Retar a alguien de mi clase</button>`;
  $main.querySelector("#vol").onclick = menu;
  $main.querySelector("#cam").onclick = () => perfilForm(() => ranking(tab));
  $main.querySelector("#retar").onclick = () => retar();
  $main.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => ranking(b.dataset.tab));
}

// ------------------------------------------------------------ arranque
try {
  await cargarDatos();
  cargarGustos();
  vaciarCola();
  pintarYo();
  const q = new URLSearchParams(location.search);
  // Enlace ?reiniciar=<id de usuario>: borra de este dispositivo el reto de hoy de ese usuario (la fila de Supabase se borra aparte).
  if (U && q.get("reiniciar") === U.id) { const t = ls.get("retos." + U.id, {}); delete t[hoyISO()]; ls.set("retos." + U.id, t); history.replaceState(null, "", location.pathname + "?ir=reto"); q.delete("reiniciar"); q.set("ir", "reto"); }
  if (U) await cargarRespuestas();
  if (q.get("d") || q.get("r")) { await cargarUsuarios(); history.replaceState(null, "", location.pathname); }
  if (q.get("d")) await abrirDuelo(q.get("d"));
  else if (q.get("r")) await abrirRetoNum(parseInt(q.get("r"), 10));
  else if (U) { menu(); if (q.get("ir") === "reto") retoIntro(); } else usuarios();
  cargarUsuarios();
} catch (e) {
  console.error(e);
  $main.innerHTML = `<p>No se ha podido cargar la app. ${esc(e.message)}</p>`;
}
window.__o10app = { FICHAS, AREAS, generar, preguntasReto, preguntasDuelo, notas, verReel, get RESP() { return RESP; }, get U() { return U; } };
