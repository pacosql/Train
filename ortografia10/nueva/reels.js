// Ortografía10 · Vídeos cortos y lecciones (rehechos el 2026-12-17).
//
// Son «vídeos» verticales hechos con HTML, CSS y JS a partir del material de
// cada regla. Están pensados PARA VERSE SIN SONIDO (Ortografía10 no tiene voz):
//   · una sola idea por pantalla, con letra grande, y el tiempo justo para
//     leerla (unos 400 ms por palabra);
//   · la regla se trocea en frases, listas de ejemplos y parejas, en vez de
//     soltar el párrafo entero como si alguien lo fuese a leer en voz alta;
//   · lo que antes «decía» la voz ahora se ve: una barrita de espera para
//     pensar, la opción mala se tacha, la buena se recuadra y debajo sale el
//     porqué;
//   · un solo color de fondo en todo el vídeo: papel blanco y tinta negra en
//     modo claro, y al revés en modo oscuro (lo invierte html.oscuro). Ninguna
//     escena cambia de fondo.
//
// Cada regla tiene hasta tres vídeos (videosDe):
//   0 · La lección: portada, pregunta, la regla por partes, ejemplos, ojo,
//       truco y repaso.
//   1 · Vídeo corto: pregunta, lo esencial y el truco (unos 20 s). Es también
//       el que entra al fallar en Entrenar, empezando por tu fallo.
//   2 · Más ejemplos: una tanda de preguntas resueltas.
//
// Pantalla: arriba solo la barra de progreso; abajo, una línea con Volver,
// Compartir, Practicar y Siguiente. Tocar = pausa; deslizar hacia arriba o
// hacia abajo = vídeo siguiente o anterior; Esc = volver.
// Estilos en reels.css (clases vd-…).

let actual = null;
const HAB = {
  "ACE.CLASIFICA": { gancho: "¿Aguda, llana o esdrújula?", palabras: ["camión", "árbol", "música"] },
  "ACE.TONICA": { gancho: "¿Dónde suena más fuerte?", palabras: ["reloj", "lápiz", "teléfono"] },
  "ACE.SILABAS": { gancho: "mur-cié-la-go", palabras: ["murciélago", "casa", "estrella"] },
  "ACE.DIPTONGO": { gancho: "ciu-dad, pa-ís", palabras: ["ciudad", "país", "buey"] },
};

// Diferencia entre la palabra bien escrita y una mal escrita: prefijo y sufijo comunes.
function diff(w, alt) {
  let a = 0; while (a < w.length && a < alt.length && w[a] === alt[a]) a++;
  let b = 0; while (b < w.length - a && b < alt.length - a && w[w.length - 1 - b] === alt[alt.length - 1 - b]) b++;
  return { pre: w.slice(0, a), ws: w.slice(a, w.length - b), as: alt.slice(a, alt.length - b), suf: w.slice(w.length - b) };
}
const nPal = (t) => String(t || "").split(/\s+/).filter(Boolean).length;
// Tiempo de lectura en silencio: 400 ms por palabra, con un mínimo.
const lectura = (t, base = 1500) => Math.max(2800, base + nPal(t) * 400);
const d = (s) => `style="--d:${s.toFixed(2)}s"`;
function azar(str) {
  let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ------------------------------------------------------------ trocear la regla
// Corta un texto por los separadores que estén fuera de paréntesis y comillas.
function cortar(t, es) {
  const out = []; let prof = 0, ini = 0;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === "(" || ch === "«") prof++;
    else if (ch === ")" || ch === "»") prof = Math.max(0, prof - 1);
    if (prof) continue;
    const n = es(t, i);
    if (n) { out.push(t.slice(ini, i + n[0]).trim()); ini = i + n[1]; i = ini - 1; }
  }
  out.push(t.slice(ini).trim());
  return out.filter(Boolean);
}
const finFrase = (t, i) => (".?!…".includes(t[i]) && t[i + 1] === " " && /[A-ZÁÉÍÓÚÑ¿¡«]/.test(t[i + 2] || "") ? [1, 2] : null);
const puntoYComa = (t, i) => (t[i] === ";" && t[i + 1] === " " ? [0, 2] : null);
const dosPuntos = (t, i) => (t[i] === ":" && t[i + 1] === " " ? [0, 2] : null);
const coma = (t, i) => (t[i] === "," && t[i + 1] === " " ? [0, 2] : null);
const barra = (t, i) => (t[i] === "/" && t[i - 1] === " " && t[i + 1] === " " ? [0, 2] : null);
const sinPunto = (s) => s.replace(/\.$/, "");
const conPunto = (s) => (/[.?!…:]$/.test(s) ? s : s + ".");
const lineaEj = (s) => (/^[\p{Lu}«¿¡]/u.test(s) ? conPunto(s) : sinPunto(s));
const minus = (s) => s.replace(/^\p{Lu}/u, (a) => a.toLowerCase());
const parLados = (ls) => { const l = ls.map(terminoYNota); if (l[1] && /^\p{Ll}/u.test(l[1][0])) l[0][0] = minus(l[0][0]); return l; };
const mayus = (s) => s.replace(/^([«¿¡(]*)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase());
// «término (aclaración)» → [término, aclaración]
function terminoYNota(s) {
  const m = s.match(/^([^(]+?)\s*\((.+)\)$/);
  return m ? [m[1], m[2]] : [s, ""];
}
// Un paréntesis o unas comillas al final, si son los únicos: es el ejemplo de la frase.
function ejemploFinal(s) {
  const t = sinPunto(s);
  const m = t.match(/^([^(«]+?)\s*\(([^()]+(?:\([^()]*\)[^()]*)*)\)$/);
  if (m && m[1].length > 8) return [m[1], m[2]];
  return [s, ""];
}
// ¿Es una lista de ejemplos cortos? Devuelve los elementos o null.
function lista(tail, noLista) {
  if (noLista) return null;
  const its = cortar(sinPunto(tail), coma);
  if (its.length < 2 || (its.length === 2 && !/^[\p{Ll}-]/u.test(its[0]))) return null;
  for (const it of its) {
    if (cortar(it, dosPuntos).length > 1) return null;
    if (nPal(terminoYNota(it)[0]) > 3 || nPal(it) > 7) return null;
  }
  if (its.length >= 3 && its.slice(0, -1).every((x) => nPal(x) === 1) && nPal(terminoYNota(its[its.length - 1])[0]) > 2) return null;
  return its;
}
// La regla (o una excepción), en tarjetas: una idea por pantalla.
//   txt   frase suelta (con su ejemplo final aparte, si lo tiene)
//   def   palabra que se define + definición («Hay: del verbo haber»)
//   par   pareja de palabras que se confunden («tuvo (tener) / tubo (cilindro)»)
//   lista frase + ejemplos cortos, uno debajo de otro
//   ejs   frase + ejemplos largos (frases)
export function tarjetas(texto, noLista = false) {
  const out = [];
  for (const frase of cortar(texto, finFrase)) {
    const trozos = cortar(frase, puntoYComa);
    trozos.forEach((tr, k) => {
      const suelto = trozos.length > 1;
      const lados = cortar(sinPunto(tr), barra);
      const hc = cortar(tr, dosPuntos);
      if (lados.length > 1 && hc.length === 1 && lados.every((l) => nPal(terminoYNota(l)[0]) <= 3)) return out.push({ tipo: "par", lados: parLados(lados) });
      if (hc.length > 1) {
        const h = hc[0], tail = tr.slice(tr.indexOf(": ", h.length) + 2);
        const lt = cortar(sinPunto(tail), barra);
        if (lt.length > 1) { out.push({ tipo: "txt", t: mayus(h) + ":" }); return out.push({ tipo: "par", lados: parLados(lt) }); }
        const its = nPal(h) <= 3 && cortar(sinPunto(tail), coma).length < 3 ? null : lista(tail, noLista);
        if (its) {
          const n = Math.ceil(its.length / 5), por = Math.ceil(its.length / n);
          for (let j = 0; j < n; j++) out.push({ tipo: "lista", h: j ? "" : mayus(h) + ":", items: its.slice(j * por, (j + 1) * por).map(terminoYNota), sigue: j > 0 });
          return;
        }
        if (nPal(h) <= 3) { const [t, ej] = ejemploFinal(tail); return out.push({ tipo: "def", h: mayus(h), t: conPunto(mayus(sinPunto(t))), ej }); }
        if (!/^[\p{Lu}«¿¡]/u.test(tail) && !tail.includes("→") && nPal(tail) >= 4) return out.push({ tipo: "txt", t: conPunto(mayus(tr)), ej: "" });
        const citas = cortar(sinPunto(tail), coma);
        const lineas = citas.length > 1 && citas.every((x) => x.startsWith("«")) ? citas.map(conPunto) : [lineaEj(tail)];
        return out.push({ tipo: "ejs", h: mayus(h) + ":", lineas });
      }
      const ant = out[out.length - 1];
      if (ant && ant.tipo === "ejs" && tr.length <= 46 && ant.lineas.length < 6 && (k > 0 || !suelto)) return ant.lineas.push(lineaEj(tr));
      const [t, ej] = ejemploFinal(tr);
      out.push({ tipo: "txt", t: conPunto(mayus(ej ? t : tr)), ej: ej ? ej : "" });
    });
  }
  return out;
}

// ------------------------------------------------------------ escenas
// Tamaño de letra según lo largo que sea el texto (en unidades del vídeo).
const cuerpo = (t) => { const n = String(t).length; return n <= 45 ? "g" : n <= 95 ? "m" : n <= 170 ? "p" : "pp"; };
const ejemplo = (s) => (/^[\p{Lu}«¿¡]/u.test(s) ? conPunto(s) : s);

function escTarjeta(c, e, k) {
  if (c.tipo === "txt") {
    const t0 = 0.35 + nPal(c.t) * 0.3;
    return { html: `<div class="vd-k">${k}</div><div class="vd-x ${cuerpo(c.t)} ap">${e(c.t)}</div>${c.ej ? `<div class="vd-ej ap" ${d(t0)}>${e(ejemplo(c.ej))}</div>` : ""}`, dur: lectura(c.t + " " + (c.ej || "")) };
  }
  if (c.tipo === "def") {
    const t0 = 0.9 + nPal(c.t) * 0.3;
    return { html: `<div class="vd-k">${k}</div><div class="vd-t ap">${e(c.h)}</div><div class="vd-x ${cuerpo(c.t) === "g" ? "m" : cuerpo(c.t)} ap" ${d(0.5)}>${e(c.t)}</div>${c.ej ? `<div class="vd-ej ap" ${d(t0)}>${e(ejemplo(c.ej))}</div>` : ""}`, dur: lectura(c.h + " " + c.t + " " + (c.ej || ""), 1900) };
  }
  if (c.tipo === "par") {
    const largo = c.lados.some(([w]) => w.length > 16);
    return {
      html: `<div class="vd-k">${k}</div><div class="vd-par">${c.lados.map(([w, n], i) => `<div class="ap" ${d(0.1 + i * 0.9)}><b class="${largo ? "vd-x m" : "vd-t"}">${e(w)}</b>${n ? `<span>${e(n)}</span>` : ""}</div>`).join("")}</div>`,
      dur: 1600 + c.lados.length * 900 + nPal(c.lados.flat().join(" ")) * 330,
    };
  }
  if (c.tipo === "lista") {
    const t0 = c.h ? 0.5 + nPal(c.h) * 0.28 : 0.1, largo = c.items.some(([w, n]) => (w + n).length > 20);
    return {
      html: `<div class="vd-k">${k}</div>${c.h ? `<div class="vd-x ${cuerpo(c.h) === "g" ? "m" : cuerpo(c.h)} ap">${e(c.h)}</div>` : ""}<div class="vd-lista ${largo ? "largo" : ""}">${c.items.map(([w, n], i) => `<div class="ap" ${d(t0 + i * 0.55)}><b>${e(w)}</b>${n ? `<span>${e(n)}</span>` : ""}</div>`).join("")}</div>`,
      dur: Math.round(t0 * 1000) + 1300 + c.items.length * 800 + nPal(c.items.map((x) => x[1]).join(" ")) * 300,
    };
  }
  // ejs
  const t0 = 0.5 + nPal(c.h) * 0.28, todo = c.lineas.join(" ");
  return {
    html: `<div class="vd-k">${k}</div><div class="vd-x ${cuerpo(c.h) === "g" ? "m" : cuerpo(c.h)} ap">${e(c.h)}</div><div class="vd-frases ${todo.length > 110 ? "largo" : ""}">${c.lineas.map((l, i) => `<div class="ap" ${d(t0 + i * 0.9)}>${e(l)}</div>`).join("")}</div>`,
    dur: lectura(c.h + " " + todo, 1700 + c.lineas.length * 400),
  };
}
function escRegla(texto, e, etiqueta, noLista) {
  const cs = tarjetas(texto, noLista);
  return cs.map((c, i) => escTarjeta(c, e, cs.length > 1 ? `${etiqueta}, ${i + 1} de ${cs.length}` : etiqueta));
}

// Pregunta resuelta sin tocar: se ve, una barrita da tiempo a pensar, la mala
// se tacha, la buena se recuadra y (si hay) sale el porqué.
const espera = (s) => `<div class="vd-espera" style="--t:${s}s"><i></i></div>`;
const tamOp = (ops) => { const n = Math.max(...ops.map((x) => String(x).length)); return n <= 13 ? "vd-t" : n <= 24 ? "vd-x m" : n <= 44 ? "vd-x p" : "vd-x pp"; };
function opciones(ops, ok, e, r) {
  const cl = tamOp(ops);
  return `<div class="vd-ops">${ops.map((x, i) => `<div class="vd-op ${i === ok ? "bien" : "mal"}" ${d(r + (i === ok ? 0.25 : 0))}><span class="w ${cl}">${e(x)}</span><span class="vd-et">${i === ok ? "Bien" : "Mal"}</span></div>`).join("")}</div>`;
}
const porque = (x, e, r) => (x ? `<div class="vd-ej ap" ${d(r + 1)}>${e(x)}</div>` : "");
function escPar(p, e, rnd, k = "¿Cuál está bien escrita?", pensar = 2.2) {
  const ops = rnd() < 0.5 ? [p.alts[0], p.w] : [p.w, p.alts[0]];
  return { html: `<div class="vd-k">${k}</div>${espera(pensar)}${opciones(ops, ops.indexOf(p.w), e, pensar + 0.2)}`, dur: Math.round(pensar * 1000) + 2600 };
}
function escPregunta(m, e, o = {}) {
  const k = o.k || "", conX = o.x !== false && m.x;
  if (m.t === "caza" || m.mal) {
    const i = m.q.indexOf(m.mal), pensar = 1.2 + nPal(m.q) * 0.3, r = pensar + 0.2;
    const fr = i < 0 ? e(m.q) : `${e(m.q.slice(0, i))}<span class="vd-caza" ${d(r)}>${e(m.mal)}</span>${e(m.q.slice(i + m.mal.length))}`;
    return {
      html: `<div class="vd-k">${k || "¿Ves la falta?"}</div>${espera(pensar)}<div class="vd-x ${cuerpo(m.q) === "g" ? "m" : cuerpo(m.q)}">${fr}</div><div class="vd-asi ap" ${d(r + 0.4)}><span>Se escribe</span><b class="${tamOp([m.bien])}">${e(m.bien)}</b></div>${conX ? porque(m.x, e, r) : ""}`,
      dur: Math.round(r * 1000) + 2200 + (conX ? lectura(m.x, 600) : 0),
    };
  }
  const hueco = (m.q || "").includes("___");
  const pensar = 1.4 + nPal(m.q) * 0.28 + (hueco ? 0 : nPal(m.o.join(" ")) * 0.2), r = pensar + 0.2;
  const enun = hueco
    ? `<div class="vd-x ${cuerpo(m.q) === "g" ? "m" : cuerpo(m.q)}">${e(m.q.split("___")[0])}<span class="vd-hueco" ${d(r)}><b>${e(m.o[m.a])}</b></span>${e(m.q.split("___")[1] || "")}</div>`
    : m.q && !/^¿Cuál está bien/.test(m.q) ? `<div class="vd-x ${cuerpo(m.q) === "g" ? "m" : cuerpo(m.q)}">${e(m.q)}</div>` : "";
  return {
    html: `<div class="vd-k">${k || (hueco ? "¿Cuál va en el hueco?" : "¿Cuál está bien escrita?")}</div>${espera(pensar)}${enun}${opciones(m.o, m.a, e, r)}${conX ? porque(m.x, e, r) : ""}`,
    dur: Math.round(r * 1000) + 2400 + (conX ? lectura(m.x, 600) : 0),
  };
}
function escSilabas(w, f, S, e) {
  const a = S.analizar(w), sil = a.silabas, n = sil.length;
  const g = f.id === "ACE.DIPTONGO" ? S.gruposVocalicos(w)[0] : null;
  const tipo = n === 1 ? "monosílaba" : a.tipo;
  const regla = f.id === "ACE.SILABAS" ? "" : g ? `«${g.grupo}»: ${g.clase}.` : tipo === "aguda" ? (a.pide ? "Termina en vocal, n o s: lleva tilde." : "No termina en vocal, n ni s: sin tilde.")
    : tipo === "llana" ? (a.pide || a.conTilde ? "No termina en vocal, n ni s: lleva tilde." : "Termina en vocal, n o s: sin tilde.") : tipo === "monosílaba" ? "Una sola sílaba: sin tilde." : "Siempre lleva tilde.";
  const dT = 0.9 + n * 0.45, verTon = f.id !== "ACE.SILABAS" && !g;
  const nombre = g ? g.clase[0].toUpperCase() + g.clase.slice(1) : f.id === "ACE.SILABAS" ? `${n} ${n === 1 ? "sílaba" : "sílabas"}` : tipo[0].toUpperCase() + tipo.slice(1);
  return {
    html: `<div class="vd-k">Sílaba a sílaba</div><div class="vd-t ap">${e(w)}</div>
      <div class="vd-sil">${sil.map((s, i) => `<span class="ap ${verTon && i === a.tonica ? "ton" : ""}" style="--d:${(0.7 + i * 0.45).toFixed(2)}s;--dt:${(dT + 0.5).toFixed(2)}s">${e(s)}${verTon ? `<small>${n - i}.ª</small>` : ""}</span>`).join("")}</div>
      <div class="vd-x m ap" ${d(dT + 1.2)}>${e(nombre)}</div>${regla ? `<div class="vd-ej ap" ${d(dT + 1.7)}>${e(regla)}</div>` : ""}`,
    dur: Math.round(dT * 1000) + 3600 + (regla ? 900 : 0),
  };
}
// Palabras con la letra clave recuadrada.
function escFijate(ps, e, k = "Fíjate en la letra") {
  return {
    html: `<div class="vd-k">${k}</div><div class="vd-lista">${ps.map((p, i) => { const x = diff(p.w, p.alts[0]); return `<div class="ap" ${d(0.2 + i * 0.7)}><b>${e(x.pre)}${x.ws ? `<mark>${e(x.ws)}</mark>` : ""}${e(x.suf)}</b></div>`; }).join("")}</div>`,
    dur: 1700 + ps.length * 950,
  };
}

// Material «de manual» de la regla (frases con hueco, faltas que cazar, opciones), sin las que no tienen fallo.
const manual = (f) => [...(f.man.hueco || []), ...(f.man.eligeM || []), ...(f.man.frase || []), ...(f.man.caza || []).filter((x) => x.mal)]
  .filter((m) => m.mal || (m.o && m.o.join(" ").length <= 150 && (m.q || "").length <= 110));
// Reparte el material alternando tipos, para que no salgan cuatro iguales seguidos.
function alternar(f) {
  const gr = [(f.man.hueco || []), (f.man.caza || []).filter((x) => x.mal), (f.man.eligeM || []), (f.man.frase || [])].map((g) => g.filter((m) => manual(f).includes(m)));
  const out = []; for (let i = 0; out.length < gr.reduce((s, g) => s + g.length, 0); i++) for (const g of gr) if (g[i]) out.push(g[i]);
  return out;
}

// Vídeos de cada regla: 0 = la lección, 1 = vídeo corto, 2 = más ejemplos (si hay material).
export function videosDe(f, c) {
  const vs = [{ v: 0, nombre: "La lección" }, { v: 1, nombre: "Vídeo corto" }];
  if (f.pals.length >= 12 || manual(f).length >= 8) vs.push({ v: 2, nombre: "Más ejemplos" });
  if (c) for (const x of vs) x.dur = durTxt(escenas(f, c, { v: x.v }).reduce((s, y) => s + y.dur, 0));
  return vs;
}
function durTxt(ms) {
  const s = Math.round(ms / 5000) * 5;
  return s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`;
}

export function escenas(f, c, o = {}) {
  const rnd = azar(f.id + ":" + (o.v || 0));
  const e = c.esc, S = c.S, A = c.AREA[f.area];
  const corto = o.v === 1 || o.corto, mas = o.v === 2 && !corto;
  const noLista = f.id.startsWith("PUN.");
  const ps = f.pals.slice(0, 40).map(c.pal).filter((p) => p.alts[0]);
  const man = alternar(f);
  const out = [];
  const fin = () => out.push({ fin: true, html: `<div class="vd-k">${e(A.n)}</div><div class="vd-x m">${e(f.titulo)}</div>`, dur: 2000 });

  // ---- Más ejemplos: una tanda de preguntas resueltas
  if (mas) {
    out.push({ html: `<div class="vd-k">Más ejemplos</div><div class="vd-x ${cuerpo(f.titulo)} ap">${e(f.titulo)}</div>`, dur: 2400 });
    if (ps.length >= 12) {
      ps.slice(6, 12).forEach((p, i) => out.push(escPar(p, e, rnd, `¿Cuál está bien escrita? ${i + 1} de 6`, 1.6)));
      out.push(escFijate(ps.slice(6, 11), e, "Todas juntas"));
    } else {
      const ms = man.slice(4, 9);
      ms.forEach((m, i) => out.push(escPregunta(m, e, { k: `Ejemplo ${i + 1} de ${ms.length}` })));
    }
    out.push({ html: `<div class="vd-k">Truco</div><div class="vd-x ${cuerpo(f.truco)} ap">${e(f.truco)}</div>`, dur: lectura(f.truco, 1800) });
    fin();
    return out;
  }

  // ---- 1 · Portada (solo en la lección)
  if (!corto) out.push({ html: `<div class="vd-k">Lección</div><div class="vd-x ${cuerpo(f.titulo)} ap">${e(f.titulo)}</div>`, dur: 2600 });

  // ---- 2 · Pregunta para empezar (o tu fallo)
  if (o.fallo && o.fallo.bien) {
    const ops = [o.fallo.mal, o.fallo.bien].filter(Boolean);
    out.push({ html: `<div class="vd-k">Antes has fallado esta</div>${opciones(ops, ops.length - 1, e, 1)}<div class="vd-ej ap" ${d(2.2)}>Vamos a ver por qué.</div>`, dur: 4400 });
  } else if (HAB[f.id]) {
    out.push({ html: `<div class="vd-k">${e(A.n)}</div><div class="vd-t ap">${e(HAB[f.id].gancho)}</div>${corto ? `<div class="vd-ej ap" ${d(0.8)}>${e(f.titulo)}.</div>` : ""}`, dur: 2800 });
  } else if (ps.length) {
    const p6 = ps.slice(0, 6);
    out.push(escPar(p6[Math.floor(rnd() * p6.length)], e, rnd));
  } else if (man.length) {
    out.push(escPregunta(man[0], e, { x: false }));
  }

  // ---- 3 · La regla, por partes (en el corto, solo si cabe en dos pantallas)
  const regla = escRegla(f.regla, e, "La regla", noLista);
  if (!corto) out.push(...regla);
  else if (regla.length <= 2 && f.regla.length <= 130) out.push(...regla);

  // ---- 4 · Ejemplos
  if (HAB[f.id]) {
    for (const w of corto ? HAB[f.id].palabras.slice(0, 1) : HAB[f.id].palabras) out.push(escSilabas(w, f, S, e));
  } else if (ps.length) {
    if (!corto && /^ACE\.(AGUDA|LLANA|ESDRU)/.test(f.id)) out.push(escSilabas(ps[0].w, f, S, e));
    out.push(escFijate(ps.slice(0, corto ? 3 : 5), e));
  } else if (!corto) {
    man.slice(1, 3).forEach((m, i, a) => out.push(escPregunta(m, e, { k: a.length > 1 ? `Ejemplo ${i + 1} de ${a.length}` : "Ejemplo" })));
  }

  // ---- 5 · Ojo (excepciones)
  if (!corto) for (const x of f.exc.slice(0, 2)) out.push(...escRegla(x, e, "Ojo", noLista));

  // ---- 6 · Truco
  if (f.truco) out.push({ html: `<div class="vd-k">Truco</div><div class="vd-x ${cuerpo(f.truco)} ap">${e(f.truco)}</div>`, dur: lectura(f.truco, 1800) });

  // ---- 7 · Repaso (solo en la lección)
  if (!corto && !HAB[f.id]) {
    if (ps.length > 7) out.push(escPar(ps[6], e, rnd, "Repaso"), escPar(ps[7], e, rnd, "Repaso", 1.8));
    else if (man[3]) out.push(escPregunta(man[3], e, { k: "Repaso" }));
  }

  fin();
  return out;
}

// ------------------------------------------------------------ reproductor

export function abrirReel(f, c, o = {}) {
  if (actual) actual.cerrar(true);
  const sc = escenas(f, c, o);
  const sig = o.lista && o.idx != null && o.idx + 1 < o.lista.length ? o.lista[o.idx + 1] : null;
  const ant = o.lista && o.idx > 0 ? o.lista[o.idx - 1] : null;
  const otro = (dir) => o.onOtro(null, { lista: o.lista, idx: o.idx + dir, dir });
  const root = document.createElement("div");
  root.className = "vd";
  root.innerHTML = `<div class="vd-st">
    <div class="vd-barra"><i></i></div>
    <div class="vd-pausa" hidden>Pausa</div>
    <div class="vd-esc"></div>
    <div class="vd-tap"></div>
    <nav class="vd-pie"><button data-b="x">Volver</button><button data-b="comp">Compartir</button>${f.formatos.length ? `<button data-b="prac">Practicar</button>` : ""}${sig ? `<button data-b="sig">Siguiente</button>` : ""}</nav>
  </div>`;
  document.body.appendChild(root);
  document.body.style.overflow = "hidden";
  const st = root.querySelector(".vd-st"), cont = root.querySelector(".vd-esc"), tap = root.querySelector(".vd-tap");
  if (o.dir) st.classList.add(o.dir > 0 ? "sube" : "baja");
  const barra = root.querySelector(".vd-barra i"), $pausa = root.querySelector(".vd-pausa");
  const TOTAL = sc.reduce((a, x) => a + x.dur, 0), antes = sc.map((_, k) => sc.slice(0, k).reduce((a, x) => a + x.dur, 0));
  let i = -1, t = 0, pausa = false, raf = 0, ult = 0, cerrado = false;

  const ir = (k) => {
    if (k >= sc.length) { if (sig) return otro(1); i = sc.length - 1; t = sc[i].dur; return; }
    k = Math.max(0, k);
    i = k; t = 0;
    const s = sc[i], ultimo = s.fin && !sig;
    barra.style.width = (100 * antes[i]) / TOTAL + "%";
    cont.innerHTML = `<div class="vd-e">${s.html}${ultimo ? finBotones() : ""}</div>`;
    tap.style.display = ultimo ? "none" : "";
    if (ultimo) cont.querySelectorAll("[data-b]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); boton(b.dataset.b); });
  };
  const finBotones = () => `<div class="vd-fin">
      ${f.formatos.length ? `<button data-b="prac">Entrenar esta regla</button>` : ""}
      <button data-b="otra" class="sec">Verlo otra vez</button>
      <button data-b="ficha" class="sec">Leer la regla</button>
    </div>`;
  function boton(b) {
    if (b === "x") return cerrar();
    if (b === "prac") { cerrar(); return o.onPracticar && o.onPracticar(f.id); }
    if (b === "ficha") { cerrar(); return o.onFicha && o.onFicha(f.id); }
    if (b === "otra") return ir(0);
    if (b === "sig") { if (sig) return otro(1); return cerrar(); }
    if (b === "comp") {
      ponPausa(true);
      const btn = root.querySelector('[data-b="comp"]'); btn.textContent = "Preparando…"; btn.disabled = true;
      Promise.resolve(o.onCompartir && o.onCompartir(f, o.v || 0)).catch(() => false).then((r) => {
        if (cerrado) return;
        ponPausa(false); btn.disabled = false; btn.textContent = r === false ? "No disponible" : "Compartir";
        if (r === false) setTimeout(() => { if (!cerrado) btn.textContent = "Compartir"; }, 2500);
      });
    }
  }
  root.querySelectorAll(".vd-pie [data-b]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); boton(b.dataset.b); });

  // Tocar = pausa (mantener también); arrastrar = el vídeo sigue al dedo.
  let hold = null, porHold = false, y0 = 0, arrastre = false;
  const desliza = (dir) => { if (dir > 0 && sig) return otro(1); if (dir < 0 && ant) return otro(-1); if (dir > 0) return ir(sc.length - 1); };
  function ponPausa(v) { pausa = v; $pausa.hidden = !v; root.classList.toggle("pausado", v); }
  tap.addEventListener("pointermove", (ev) => {
    if (ev.buttons === 0 && ev.pointerType === "mouse") return;
    const dy = ev.clientY - y0;
    if (!arrastre && Math.abs(dy) > 8) { arrastre = true; clearTimeout(hold); }
    if (arrastre) { const lim = (dy < 0 && !sig) || (dy > 0 && !ant) ? 0.25 : 1; st.style.transition = "none"; st.style.transform = `translateY(${dy * lim}px)`; }
  });
  tap.addEventListener("pointerdown", (ev) => {
    porHold = false; arrastre = false; y0 = ev.clientY; try { tap.setPointerCapture(ev.pointerId); } catch {}
    hold = setTimeout(() => { porHold = true; ponPausa(true); }, 300);
  });
  tap.addEventListener("pointerup", (ev) => {
    clearTimeout(hold);
    const dy = ev.clientY - y0;
    if (arrastre) {
      arrastre = false;
      const vaA = dy < -70 && sig ? 1 : dy > 70 && ant ? -1 : 0;
      if (vaA) { st.style.transition = "transform .22s ease"; st.style.transform = `translateY(${vaA > 0 ? "-100%" : "100%"})`; setTimeout(() => desliza(vaA), 200); }
      else { st.style.transition = "transform .2s ease"; st.style.transform = ""; }
      if (porHold) ponPausa(false);
      return;
    }
    if (porHold) return ponPausa(false);
    ponPausa(!pausa);
  });
  tap.addEventListener("pointercancel", () => { clearTimeout(hold); if (porHold) ponPausa(false); });
  const tecla = (ev) => {
    if (ev.key === "Escape") cerrar();
    else if (ev.key === "ArrowRight") ir(i + 1);
    else if (ev.key === "ArrowLeft") ir(i - 1);
    else if (ev.key === "ArrowDown") desliza(1);
    else if (ev.key === "ArrowUp") desliza(-1);
    else if (ev.key === " ") { ponPausa(!pausa); ev.preventDefault(); }
  };
  document.addEventListener("keydown", tecla);
  let rueda = 0;
  root.addEventListener("wheel", (ev) => { ev.preventDefault(); const ahora = Date.now(); if (ahora - rueda < 700 || Math.abs(ev.deltaY) < 25) return; rueda = ahora; desliza(ev.deltaY > 0 ? 1 : -1); }, { passive: false });
  tap.style.touchAction = "none";
  let oculto = false;
  const vis = () => { oculto = document.hidden; };
  document.addEventListener("visibilitychange", vis);

  const bucle = (ts) => {
    if (cerrado) return;
    const dt = ult ? Math.min(100, ts - ult) : 0; ult = ts;
    const s = sc[i];
    if (s && !pausa && !oculto && !(s.fin && !sig)) {
      t += dt;
      barra.style.width = Math.min(100, (100 * (antes[i] + Math.min(t, s.dur))) / TOTAL) + "%";
      if (t >= s.dur) ir(i + 1);
    } else if (s && s.fin && !sig) barra.style.width = "100%";
    raf = requestAnimationFrame(bucle);
  };
  function cerrar(silencio = false) {
    if (cerrado) return; cerrado = true;
    cancelAnimationFrame(raf); clearTimeout(hold);
    document.removeEventListener("keydown", tecla);
    document.removeEventListener("visibilitychange", vis);
    root.remove(); if (!silencio) document.body.style.overflow = "";
    if (actual && actual.root === root) actual = null;
    if (!silencio && o.onCerrar) o.onCerrar();
  }
  actual = { root, cerrar, ir, escenas: sc };
  ir(0);
  raf = requestAnimationFrame(bucle);
  return actual;
}

// ------------------------------------------------------------ compartir el vídeo
// Graba en un lienzo 720×1280 una versión del vídeo corto (pregunta, la regla
// por partes, ejemplos, truco y cierre con «Ortografía10.com») con
// MediaRecorder y la comparte con la Web Share API (o la descarga si el
// navegador no deja compartir archivos). Sin sonido, y siempre en papel blanco
// con tinta negra: quien lo recibe no tiene «modo».
export async function compartirVideo(f, c, o = {}) {
  const W = 720, H = 1280, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d");
  if (!cv.captureStream || !window.MediaRecorder) return false;
  try { await Promise.all([document.fonts.load('800 60px "P10"'), document.fonts.load('600 30px "P10"')]); } catch {}
  const off = o.v === 2 ? 6 : 0;
  const ps = f.pals.slice(off, off + 8).map(c.pal).filter((p) => p.alts[0]);
  const man = alternar(f);
  const esc = [];
  if (ps.length) esc.push({ k: "¿Cuál está bien escrita?", ops: [ps[0].alts[0], ps[0].w], ok: 1, dur: 4400 });
  else if (man[0] && man[0].mal) esc.push({ k: "¿Ves la falta?", t: man[0].q, pie: `Se escribe «${man[0].bien}».`, dur: lectura(man[0].q, 3200) });
  else if (man[0] && man[0].o.join("").length < 40) esc.push({ k: man[0].q.includes("___") ? "¿Cuál va en el hueco?" : man[0].q || "¿Cuál está bien escrita?", t: man[0].q.includes("___") ? man[0].q : "", ops: man[0].o, ok: man[0].a, dur: 5200 });
  else esc.push({ k: c.AREA[f.area].n, t: f.titulo, dur: 2800 });
  const frases = cortar(f.regla, finFrase).slice(0, o.v === 1 ? 1 : 4);
  frases.forEach((t, i) => esc.push({ k: frases.length > 1 ? `La regla, ${i + 1} de ${frases.length}` : "La regla", t, dur: lectura(t) }));
  if (ps.length > 1) esc.push({ k: "Así se escribe", lista: ps.slice(0, 4).map((p) => p.w), dur: 4200 });
  if (f.truco) esc.push({ k: "Truco", t: f.truco, dur: lectura(f.truco, 1800) });
  esc.push({ fin: true, k: "Aprende ortografía en", t: "Ortografía10.com", sub: f.titulo, dur: 3000 });
  const total = esc.reduce((s, y) => s + y.dur, 0);

  const envolver = (txt, ancho) => {
    const ws = String(txt).split(/\s+/), ls = []; let l = "";
    for (const w of ws) { const p = l ? l + " " + w : w; if (x.measureText(p).width > ancho && l) { ls.push(l); l = w; } else l = p; }
    if (l) ls.push(l); return ls;
  };
  const pinta = (t) => {
    let acc = 0, j = 0; while (j < esc.length - 1 && t >= acc + esc[j].dur) acc += esc[j++].dur;
    const s = esc[j], tl = t - acc;
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.fillStyle = "#000"; x.textBaseline = "alphabetic";
    // una sola barra de progreso
    x.globalAlpha = 0.2; x.fillRect(30, 40, W - 60, 5); x.globalAlpha = 1; x.fillRect(30, 40, (W - 60) * Math.min(1, t / total), 5);
    if (!s.fin) { x.font = '800 26px "P10", Arial'; x.fillText("Ortografía10.com", 60, H - 70); }
    x.font = '600 28px "P10", Arial'; x.fillText(s.k, 60, 400);
    let y = 500;
    if (s.t && !s.fin) {
      const fs = s.t.length > 170 ? 36 : s.t.length > 95 ? 42 : s.t.length > 45 ? 50 : 62;
      x.font = `800 ${fs}px "P10", Arial`;
      const ls = envolver(s.t, W - 120).slice(0, 14);
      ls.forEach((l, k) => x.fillText(l, 60, y + k * fs * 1.25));
      y += ls.length * fs * 1.25 + 50;
    }
    if (s.pie && tl > s.dur * 0.55) { x.font = '800 44px "P10", Arial'; envolver(s.pie, W - 120).forEach((l, k) => x.fillText(l, 60, y + 20 + k * 56)); }
    if (s.ops) {
      const fs = Math.max(...s.ops.map((w) => w.length)) > 13 ? 52 : 84, rev = tl > 2400;
      x.font = `800 ${fs}px "P10", Arial`;
      s.ops.forEach((w, k) => {
        const yy = y + fs + k * (fs * 1.7), an = x.measureText(w).width;
        if (rev && k === s.ok) { x.fillRect(46, yy - fs * 0.92, an + 28, fs * 1.24); x.fillStyle = "#fff"; x.fillText(w, 60, yy); x.fillStyle = "#000"; }
        else { x.fillText(w, 60, yy); if (rev) x.fillRect(50, yy - fs * 0.34, an + 20, 8); }
      });
    } else if (s.lista) {
      x.font = '800 70px "P10", Arial'; s.lista.forEach((w, k) => { if (tl > k * 700) x.fillText(w, 60, 540 + k * 110); });
    } else if (s.fin) {
      x.font = '800 72px "P10", Arial'; x.fillText(s.t, 60, 500);
      x.font = '600 32px "P10", Arial'; envolver(s.sub, W - 120).slice(0, 3).forEach((l, k) => x.fillText(l, 60, 580 + k * 44));
    }
  };
  const tipos = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  const mime = tipos.find((m) => MediaRecorder.isTypeSupported(m)) || "";
  const rec = new MediaRecorder(cv.captureStream(30), mime ? { mimeType: mime, videoBitsPerSecond: 2500000 } : {});
  const trozos = []; rec.ondataavailable = (ev) => ev.data.size && trozos.push(ev.data);
  const fin = new Promise((r) => rec.onstop = r);
  pinta(0); rec.start(250);
  const t0 = performance.now();
  await new Promise((r) => { const iv = setInterval(() => { const t = performance.now() - t0; pinta(Math.min(t, total - 1)); if (t >= total) { clearInterval(iv); r(); } }, 33); });
  rec.stop(); await fin;
  const tipo = (rec.mimeType || mime || "video/webm").split(";")[0], ext = tipo.includes("mp4") ? "mp4" : "webm";
  const file = new File([new Blob(trozos, { type: tipo })], `ortografia10-${f.id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${ext}`, { type: tipo });
  const texto = `${f.titulo}. Ortografía10.com`;
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Ortografía10.com", text: texto }); return; } catch (err) { if (err && err.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
}
