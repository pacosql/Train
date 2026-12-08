// Ortografía 10 · Reels: «vídeos» verticales (9:16) hechos con HTML, CSS y
// JS, uno por ficha, generados con su material:
//   gancho (¿cuál está bien?) → la regla palabra a palabra → la letra que
//   cambia (flip) o la palabra sílaba a sílaba → más ejemplos → ojo con las
//   excepciones → truco → tu turno (pregunta) → practicar esta ficha.
// La versión corta (al fallar en Practicar) empieza con tu fallo y va directa
// a regla, ejemplo y truco (~15 s). Con voz del navegador (es-ES) si se deja
// el ; cada escena dura lo que tarda en leerse.
//
// Controles: deslizar hacia arriba = siguiente vídeo (como Instagram), hacia
// abajo = anterior (la pantalla sigue al dedo); tocar = pausa; una sola barra
// de progreso continua; Esc = cerrar. Compartir graba el vídeo.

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
const etq = (txt, d) => `<span class="et" style="animation-delay:${d}s">${txt}</span>`;
const palabras = (t, e, d0 = 0.25, paso = 0.08) => t.split(/\s+/).filter(Boolean).map((x, i) => `<span class="w" style="animation-delay:${(d0 + i * paso).toFixed(2)}s">${e(x)}</span>`).join("");
const durLectura = (t, base = 1400) => base + String(t).split(/\s+/).length * 330;

export function ganchoHTML(f, c) {
  const e = c.esc;
  if (HAB[f.id]) return e(HAB[f.id].gancho);
  if (f.pals.length) { const p = c.pal(f.pals[0]); return `<s>${e(p.alts[0])}</s><br>${e(p.w)}`; }
  const m = (f.man.hueco || [])[0];
  if (m && m.o.join("").length < 22) return e(m.o.join(" / ")) + "?";
  const k = (f.man.caza || []).find((x) => x.mal);
  if (k) return `<s>${e(k.mal)}</s><br>${e(k.bien)}`;
  const t = f.titulo.split(/[(:]/)[0].trim();
  return e(t.length > 34 ? t.slice(0, 32) + "…" : t);
}

// ------------------------------------------------------------ escenas
// Vídeos de cada regla: 0 = completo, 1 = en 15 segundos, 2 = más ejemplos (si hay material).
export function videosDe(f) {
  const vs = [{ v: 0, nombre: "La regla completa", dur: "1 min" }, { v: 1, nombre: "En 15 segundos", dur: "15 s" }];
  if (f.pals.length >= 12) vs.push({ v: 2, nombre: "Más ejemplos", dur: "40 s" });
  return vs;
}
function azar(str) {
  let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function escenas(f, c, o) {
  const rnd = azar(f.id + ":" + (o.v || 0));
  const e = c.esc, S = c.S, A = c.AREA[f.area];
  if (o.v === 1) o = { ...o, corto: true };
  const off = o.v === 2 ? 6 : 0;
  const ps = f.pals.slice(off, off + 14).map(c.pal).filter((p) => p.alts[0]);
  const out = [];

  // 1 · Gancho
  if (o.fallo && o.fallo.bien) {
    const corto = (s) => String(s || "").length <= 26;
    const cl = corto(o.fallo.bien) && corto(o.fallo.mal) ? "t" : "m";
    out.push({
      html: `<div class="k">Antes has fallado esta</div><div class="vs">${o.fallo.mal ? `<div class="fila-vs"><div class="${cl} tacha" style="--d:.9s">${e(o.fallo.mal)}</div>${etq("Mal", 1.1)}</div>` : ""}<div class="fila-vs"><div class="${cl} buena" style="--d:1.4s">${e(o.fallo.bien)}</div>${etq("Bien", 1.6)}</div></div><div class="s pop" style="animation-delay:2s">Vamos a ver por qué.</div>`,
      voz: "Has fallado esta. Vamos a ver por qué.", dur: 4200,
    });
  } else if (HAB[f.id]) {
    out.push({ html: `<div class="k">${e(A.n)}</div><div class="t pop">${e(HAB[f.id].gancho)}</div><div class="s pop" style="animation-delay:.8s">${e(f.titulo)}</div>`, voz: HAB[f.id].gancho.includes("-") ? "¿Cómo se separa en sílabas?" : HAB[f.id].gancho, dur: 3000 });
  } else if (ps.length) {
    const p6 = ps.slice(0, 6), p = p6[Math.floor(rnd() * p6.length)], alt = p.alts[0], arriba = rnd() < 0.5;
    const mal = `<div class="fila-vs"><div class="t tacha" style="--d:2.4s">${e(alt)}</div>${etq("Mal", 2.6)}</div>`, bien = `<div class="fila-vs"><div class="t buena" style="--d:2.6s">${e(p.w)}</div>${etq("Bien", 2.8)}</div>`;
    out.push({ html: `<div class="k">¿Cuál de las dos está bien escrita?</div><div class="vs">${arriba ? mal + bien : bien + mal}</div>`, voz: `¿Cuál de las dos está bien escrita? … La buena es ${p.w}.`, dur: 4600 });
  } else {
    const m = (f.man.hueco || [])[0] || (f.man.eligeM || [])[0] || (f.man.frase || [])[0];
    const k = (f.man.caza || []).find((x) => x.mal);
    if (m && m.o) {
      const ops = m.o.map((x, i) => `<div class="fila-vs"><div class="${m.o.join("").length < 30 ? "t" : "m"} ${i === m.a ? "buena" : "tacha"}" style="--d:${i === m.a ? 2.8 : 2.5}s">${e(x)}</div>${etq(i === m.a ? "Bien" : "Mal", i === m.a ? 3 : 2.7)}</div>`).join("");
      out.push({ html: `<div class="k">¿Cuál va en el hueco?</div><div class="m">${palabras(m.q || "", e)}</div><div class="vs">${ops}</div>`, voz: (m.q || "").replace("___", "…") + ` ¿Cuál va? … Va ${m.o[m.a]}.`, dur: 5200 });
    } else if (k) {
      out.push({ html: `<div class="k">¿Ves la falta?</div><div class="m">${palabras(k.q, e)}</div><div class="vs"><div class="fila-vs"><div class="t tacha" style="--d:2.4s">${e(k.mal)}</div>${etq("Mal", 2.6)}</div><div class="fila-vs"><div class="t buena" style="--d:2.8s">${e(k.bien)}</div>${etq("Bien", 3)}</div></div>`, voz: `¿Ves la falta? … Se escribe ${k.bien}.`, dur: 4800 });
    } else {
      out.push({ html: `<div class="t pop" style="animation-delay:.3s">${e(f.titulo)}</div>`, voz: f.titulo, dur: 3000 });
    }
  }

  // 2 · La regla
  out.push({ html: `<div class="k">La regla</div><div class="m" style="${f.regla.length > 150 ? "font-size:20px" : ""}">${palabras(f.regla, e, 0.2, 0.09)}</div>`, voz: f.regla, dur: durLectura(f.regla) });

  // 3 · Demostración
  if (HAB[f.id] || (!o.corto && /^ACE\.(AGUDA|LLANA|ESDRU)/.test(f.id) && ps.length)) {
    const ws = HAB[f.id] ? HAB[f.id].palabras : [ps[0].w];
    for (const w of o.corto ? ws.slice(0, 1) : ws) out.push(escSilabas(w, f, S, e));
  } else if (ps.length) {
    const tres = ps.slice(0, 3);
    out.push({
      html: `<div class="k">Así se escribe</div><div class="lista-e">${tres.map((p, i) => {
        const d = diff(p.w, p.alts[0]), del = 0.5 + i * 1.1;
        return `<div style="animation-delay:${(0.2 + i * 1.1).toFixed(2)}s">${e(d.pre)}<span class="flip" style="--d:${del + 0.5}s"><span class="a">${e(d.as || "·")}</span><span class="b">${e(d.ws || "·")}</span></span>${e(d.suf)}</div>`;
      }).join("")}</div>`,
      voz: tres.map((p) => p.w).join(". ") + ".", dur: 1600 + tres.length * 1200,
    });
    if (!o.corto && ps.length > 4) {
      const mas = ps.slice(3, 8);
      out.push({
        claro: true,
        html: `<div class="k">Más ejemplos</div><div class="lista-e">${mas.map((p, i) => { const d = diff(p.w, p.alts[0]); return `<div style="animation-delay:${(0.2 + i * 0.5).toFixed(2)}s">${e(d.pre)}<mark>${e(d.ws || "")}</mark>${e(d.suf)}</div>`; }).join("")}</div>`,
        voz: mas.map((p) => p.w).join(", ") + ".", dur: 1400 + mas.length * 650,
      });
    }
  } else {
    const fr = [...(f.man.hueco || []).slice(0, 3).map((m) => [m.q.split("___")[0], m.o[m.a], m.q.split("___")[1] || ""]), ...(f.man.caza || []).filter((m) => m.mal).slice(0, 2).map((m) => { const i = m.q.indexOf(m.mal); return [m.q.slice(0, i), m.bien, m.q.slice(i + m.mal.length)]; })].slice(0, o.corto ? 1 : 2);
    if (fr.length) out.push({
      claro: true,
      html: `<div class="k">En frases</div>${fr.map(([a, b, z], i) => `<div class="m pop" style="animation-delay:${0.2 + i * 1.6}s">${e(a)}<mark style="background:#000;color:#fff;padding:0 4px;border-radius:6px">${e(b)}</mark>${e(z)}</div>`).join("")}`,
      voz: fr.map((x) => x.join("")).join(" "), dur: 1500 + fr.reduce((s, x) => s + x.join("").split(/\s+/).length * 330, 0),
    });
  }

  // 4 · Ojo
  if (!o.corto && f.exc.length) {
    const t = f.exc.slice(0, 2).join(" ");
    out.push({ html: `<div class="k">Ojo</div><div class="m">${palabras(t, e)}</div>`, voz: "Ojo. " + t, dur: durLectura(t) });
  }

  // 5 · Truco
  if (f.truco) out.push({ claro: true, html: `<div class="k">Truco</div><div class="${f.truco.length > 70 ? "m" : "t"} pop">${e(f.truco)}</div>`, voz: "Truco: " + f.truco, dur: durLectura(f.truco, 1800) });

  // 6 · Tu turno: quitado (2026-12-08). Los vídeos se ven sin tocar; para ejercicios, «Practicar».
  if (false) {
    const prefer = ["clase", "elige", "hueco", "bienmal", "eligeM", "diptongo", "separa"];
    let q = null;
    for (const fmt of prefer) if (!q && f.formatos.includes(fmt)) { q = c.generar(f.id, { formato: fmt }); if (q && (q.k !== "op" || q.ops.join(" ").length > 90)) q = null; }
    if (q) out.push(escQuiz(q, e));
  }

  // 7 · Fin
  out.push({ fin: true, html: `<div class="k">${e(A.n)}</div><div class="m">${e(f.titulo)}</div>`, voz: "", dur: 2200 });
  return out;
}

function escSilabas(w, f, S, e) {
  const a = S.analizar(w), sil = a.silabas, n = sil.length;
  const g = f.id === "ACE.DIPTONGO" ? S.gruposVocalicos(w)[0] : null;
  const desde = sil.map((_, i) => n - i);
  const tipo = n === 1 ? "monosílaba" : a.tipo;
  const regla = f.id === "ACE.SILABAS" ? `${n} sílabas` : g ? `«${g.grupo}»: ${g.clase}` : tipo === "aguda" ? (a.pide ? "termina en vocal, n o s: lleva tilde" : "no termina en vocal, n ni s: sin tilde")
    : tipo === "llana" ? (a.pide || a.conTilde ? "no termina en vocal, n ni s: lleva tilde" : "termina en vocal, n o s: sin tilde") : tipo === "monosílaba" ? "sin tilde" : "siempre con tilde";
  const dT = 0.3 + n * 0.35;
  const verTon = f.id !== "ACE.SILABAS" && !g;
  return {
    html: `<div class="k">Sílaba a sílaba</div><div class="t pop">${e(w)}</div>
      <div class="silsr">${sil.map((s, i) => `<span class="${verTon && i === a.tonica ? "ton" : ""}" style="animation-delay:${(0.3 + i * 0.35).toFixed(2)}s">${e(s)}</span>`).join("")}</div>
      ${verTon ? `<div class="cuenta">${desde.map((d, i) => `<span style="animation-delay:${(dT + 0.3 + (n - 1 - i) * 0.3).toFixed(2)}s">${d}.ª</span>`).join("")}</div>` : ""}
      <div class="tipo-r" style="animation-delay:${(dT + 1.4).toFixed(2)}s">${g ? e(g.clase[0].toUpperCase() + g.clase.slice(1)) : f.id === "ACE.SILABAS" ? `${n} sílabas` : e(tipo[0].toUpperCase() + tipo.slice(1))}</div>
      <div class="s pop" style="animation-delay:${(dT + 1.9).toFixed(2)}s">${e(regla)}</div>`,
    voz: g ? `${w}. ${sil.join(", ")}. ${g.grupo}: ${g.clase}.` : f.id === "ACE.SILABAS" ? `${w}: ${sil.join(", ")}. ${n} sílabas.` : `${w}. ${sil.join(", ")}. Suena fuerte ${sil[a.tonica]}: es ${tipo}, ${regla.replace(":", ",")}.`,
    dur: 2600 + n * 600,
  };
}

function escQuiz(q, e) {
  return {
    interactivo: true,
    html: `<div class="k">Tu turno</div><div class="m">${e(q.enun)}</div>${q.palabra ? `<div class="t">${q.palabra}</div>` : ""}${q.frase ? `<div class="s">${q.frase}</div>` : ""}
      <div class="rq" style="${q.ops.length === 3 && q.ops.join("").length < 30 ? "grid-template-columns:1fr 1fr 1fr" : ""}">${q.ops.map((x, i) => `<button data-i="${i}" style="${q.ops.length === 3 && q.ops.join("").length < 30 ? "font-size:17px;padding:14px 4px" : ""}">${e(x)}</button>`).join("")}</div><div class="s" id="rq-s"></div>`,
    voz: q.enun, dur: 999999,
    montar(el, api) {
      el.querySelectorAll(".rq button").forEach((b) => b.onclick = (ev) => {
        ev.stopPropagation();
        const ok = +b.dataset.i === q.ok;
        el.querySelectorAll(".rq button").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add("ok"); });
        if (!ok) b.classList.add("mal");
        el.querySelector("#rq-s").textContent = ok ? "¡Bien! " : `Era: ${q.bien}`;
        api.hablar(ok ? "¡Bien!" : `No. Era: ${q.bien}`);
        setTimeout(() => api.seguir(), ok ? 1300 : 2600);
      });
    },
  };
}

// ------------------------------------------------------------ voz grabada
// Los MP3 están en app/voz/<clave>.mp3 (generados una vez con Google TTS,
// voz es-ES-Chirp3-HD-Leda, por ortografia10/tools/voz.py). La clave sale del
// texto ya limpio, así que si cambia el guion, falta el MP3 y suena la voz del
// dispositivo hasta que se regenere.
export const limpiaVoz = (t) => String(t || "").replace(/[«»]/g, "").replace(/→/g, ",").replace(/\s+/g, " ").trim();
export function claveVoz(t) { let h = 2166136261; for (const ch of t) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0; return h.toString(16).padStart(8, "0") + t.length.toString(36); }
const BASE_VOZ = new URL("./voz/", import.meta.url).href;
let indiceVoz = null;
const cargaIndice = fetch(BASE_VOZ + "indice.json").then((r) => (r.ok ? r.json() : [])).then((l) => { indiceVoz = new Set(l); }).catch(() => { indiceVoz = new Set(); });
const urlVoz = (t) => { const k = claveVoz(limpiaVoz(t)); return indiceVoz && indiceVoz.has(k) ? BASE_VOZ + k + ".mp3" : null; };

// ------------------------------------------------------------ reproductor
let vozES = null;
function voz() {
  if (vozES || !("speechSynthesis" in window)) return vozES;
  const vs = speechSynthesis.getVoices();
  vozES = vs.find((v) => v.lang === "es-ES" && /google|natural|premium|enhanced/i.test(v.name)) || vs.find((v) => v.lang === "es-ES") || vs.find((v) => v.lang && v.lang.startsWith("es")) || null;
  return vozES;
}
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => { vozES = null; voz(); };

export function abrirReel(f, c, o = {}) {
  if (actual) actual.cerrar(true);
  const e = c.esc, A = c.AREA[f.area];
  const sc = escenas(f, c, o);
  const sig = o.lista && o.idx != null && o.idx + 1 < o.lista.length ? o.lista[o.idx + 1] : null;
  const ant = o.lista && o.idx > 0 ? o.lista[o.idx - 1] : null;
  const otro = (d) => o.onOtro(null, { lista: o.lista, idx: o.idx + d, voz: vozOn, dir: d });
  const root = document.createElement("div");
  root.className = "rp";
  root.innerHTML = `<div class="rp-st">
    <div class="rp-bars"><span><i></i></span></div>
    <div class="rp-top"><span class="marca">Orto-<br>grafía<br>10</span><span><button data-b="comp" aria-label="Compartir">Compartir</button><button data-b="voz" aria-label="Voz">${o.voz !== false ? "Voz" : "Sin voz"}</button><button data-b="x" aria-label="Cerrar">Cerrar</button></span></div>
    <div class="rp-esc"></div>
    <div class="rp-tap"></div><div class="pausa" hidden>Pausa</div>
    <div class="rp-pie"><span><b>${e(f.titulo)}</b>${e(A.n)}</span><span class="acc">${f.formatos.length ? `<button data-b="prac" aria-label="Practicar">Practicar</button>` : ""}<button data-b="sig" aria-label="Siguiente">Siguiente</button></span></div>
  </div>`;
  document.body.appendChild(root);
  document.body.style.overflow = "hidden";
  if (o.dir) root.querySelector(".rp-st").classList.add(o.dir > 0 ? "sube" : "baja");
  const st = root.querySelector(".rp-st"), cont = root.querySelector(".rp-esc"), tap = root.querySelector(".rp-tap");
  const barra = root.querySelector(".rp-bars i"), $pausa = root.querySelector(".pausa");
  const TOTAL = sc.reduce((a, x) => a + x.dur, 0), antes = sc.map((_, k) => sc.slice(0, k).reduce((a, x) => a + x.dur, 0));
  let i = -1, t = 0, pausa = false, hablado = true, vozOn = o.voz !== false, raf = 0, ult = 0, cerrado = false;

  let audio = null;
  const paraAudio = () => { if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; } };
  const hablar = (txt) => {
    hablado = true;
    paraAudio();
    if (!vozOn || !txt) return;
    const url = urlVoz(txt);
    if (url) {
      try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch {}
      const a = new Audio(url); audio = a; hablado = false;
      a.onended = () => { if (audio === a) hablado = true; };
      a.onerror = () => { if (audio === a) { audio = null; hablaDispositivo(txt); } };
      a.play().catch(() => { if (audio === a) { audio = null; hablaDispositivo(txt); } });
      return;
    }
    hablaDispositivo(txt);
  };
  const hablaDispositivo = (txt) => {
    hablado = true;
    if (!vozOn || !txt || !("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(limpiaVoz(txt));
      u.lang = "es-ES"; u.rate = 1.05; const v = voz(); if (v) u.voice = v;
      hablado = false;
      u.onend = u.onerror = () => { hablado = true; };
      speechSynthesis.speak(u);
    } catch { hablado = true; }
  };
  const ir = (k) => {
    if (k >= sc.length) { if (sig) return otro(1); i = sc.length - 1; t = sc[i].dur; return; }
    k = Math.max(0, k);
    i = k; t = 0;
    const s = sc[i];
    barra.style.width = (100 * antes[i]) / TOTAL + "%";
    cont.innerHTML = `<div class="esc ${s.claro ? "blanca" : ""}">${s.html}${s.fin && !sig ? finBotones() : ""}</div>`;
    st.classList.toggle("claro", !!s.claro);
    tap.style.display = s.fin && !sig ? "none" : "";
    const el = cont.firstElementChild;
    if (s.montar) s.montar(el, { seguir: () => ir(i + 1), hablar });
    if (s.fin && !sig) montarFin(el);
    hablar(s.voz);
  };
  const finBotones = () => `<div class="fin-b" style="margin-top:10px">
      ${f.formatos.length ? `<button data-b="prac">Entrenar esta regla</button>` : ""}
      ${sig ? `<button data-b="sig" class="sec">Siguiente vídeo</button>` : ""}
      <button data-b="otra" class="sec">Verlo otra vez</button>
      <button data-b="ficha" class="sec">Leer la regla</button>
    </div>`;
  const montarFin = (el) => el.querySelectorAll("[data-b]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); boton(b.dataset.b); });
  function boton(b) {
    if (b === "x") return cerrar();
    if (b === "voz") { vozOn = !vozOn; root.querySelector('[data-b="voz"]').textContent = vozOn ? "Voz" : "Sin voz"; if (!vozOn) { paraAudio(); if ("speechSynthesis" in window) speechSynthesis.cancel(); } hablado = true; if (o.onVoz) o.onVoz(vozOn); return; }
    if (b === "prac") { cerrar(); return o.onPracticar && o.onPracticar(f.id); }
    if (b === "ficha") { cerrar(); return o.onFicha && o.onFicha(f.id); }
    if (b === "otra") return ir(0);
    if (b === "sig") { if (sig) return otro(1); if (i < sc.length - 1) return ir(i + 1); return cerrar(); }
    if (b === "comp") {
      pausa = true; if ("speechSynthesis" in window) speechSynthesis.cancel();
      const btn = root.querySelector('[data-b="comp"]'); btn.textContent = "Preparando…"; btn.disabled = true;
      Promise.resolve(o.onCompartir && o.onCompartir(f, o.v || 0)).catch(() => false).then((r) => {
        if (cerrado) return;
        pausa = false; btn.disabled = false; btn.textContent = r === false ? "No disponible" : "Compartir";
        if (r === false) setTimeout(() => { if (!cerrado) btn.textContent = "Compartir"; }, 2500);
      });
      return;
    }
  }
  root.querySelectorAll(".rp-top [data-b], .rp-pie [data-b]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); boton(b.dataset.b); });

  // Tocar: izquierda = atrás, derecha = adelante; mantener = pausa.
  let hold = null, porHold = false, y0 = 0;
  const desliza = (d) => { if (d > 0 && sig) return otro(1); if (d < 0 && ant) return otro(-1); if (d > 0) return ir(sc.length - 1); };
  const ponPausa = (v) => { pausa = v; $pausa.hidden = !v; if (audio) { if (v) audio.pause(); else audio.play().catch(() => {}); } if ("speechSynthesis" in window) { if (v) speechSynthesis.pause(); else speechSynthesis.resume(); } };
  let arrastre = false;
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
  tap.addEventListener("pointercancel", () => { clearTimeout(hold); if (porHold) { pausa = false; if ("speechSynthesis" in window) speechSynthesis.resume(); } });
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
  const vis = () => { if (document.hidden) { pausa = true; if (audio) audio.pause(); if ("speechSynthesis" in window) speechSynthesis.cancel(); } else pausa = false; };
  document.addEventListener("visibilitychange", vis);

  const bucle = (ts) => {
    if (cerrado) return;
    const dt = ult ? Math.min(100, ts - ult) : 0; ult = ts;
    const s = sc[i];
    if (s && !pausa && !(s.fin && !sig)) {
      t += dt;
      barra.style.width = Math.min(100, (100 * (antes[i] + Math.min(t, s.dur))) / TOTAL) + "%";
      if ((t >= s.dur && hablado) || t >= s.dur * 3) ir(i + 1);
    } else if (s && s.fin && !sig) barra.style.width = "100%";
    raf = requestAnimationFrame(bucle);
  };
  function cerrar(silencio = false) {
    if (cerrado) return; cerrado = true;
    cancelAnimationFrame(raf); clearTimeout(hold); paraAudio();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    document.removeEventListener("keydown", tecla);
    document.removeEventListener("visibilitychange", vis);
    root.remove(); if (!silencio) document.body.style.overflow = "";
    if (actual && actual.root === root) actual = null;
    if (!silencio && o.onCerrar) o.onCerrar();
  }
  actual = { root, cerrar };
  if (indiceVoz) ir(0); else { cargaIndice.then(() => { if (!cerrado) ir(0); }); }
  raf = requestAnimationFrame(bucle);
  return actual;
}

// ------------------------------------------------------------ compartir el vídeo
// Graba en un lienzo 720×1280 una versión del reel (gancho, regla, ejemplos,
// truco y cierre con «Ortografía10.com») con MediaRecorder y la comparte con
// la Web Share API (o la descarga si el navegador no deja compartir archivos).
// La voz del navegador no se puede grabar: el vídeo va sin sonido, con texto.
export async function compartirVideo(f, c, o = {}) {
  const W = 720, H = 1280, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d");
  if (!cv.captureStream || !window.MediaRecorder) return false;
  try { await Promise.all([document.fonts.load('800 60px "P10"'), document.fonts.load('600 30px "P10"')]); } catch {}
  const off = o.v === 2 ? 6 : 0;
  const ps = f.pals.slice(off, off + 8).map(c.pal).filter((p) => p.alts[0]);
  const esc = [];
  if (ps.length) esc.push({ k: "¿Cuál está bien?", mal: ps[0].alts[0], bien: ps[0].w, dur: 3200 });
  else esc.push({ k: c.AREA[f.area].n, t: f.titulo, dur: 2600 });
  esc.push({ k: "La regla", t: f.regla, dur: 1800 + f.regla.split(/\s+/).length * 260, peq: true });
  if (ps.length > 1) esc.push({ k: "Así se escribe", lista: ps.slice(0, 4).map((p) => p.w), dur: 3600, claro: true });
  if (f.truco && o.v !== 1) esc.push({ k: "Truco", t: f.truco, dur: 1800 + f.truco.split(/\s+/).length * 260 });
  esc.push({ fin: true, k: "Aprende ortografía en", t: "Ortografía10.com", sub: f.titulo, dur: 3000, claro: true });
  const total = esc.reduce((s, e) => s + e.dur, 0);

  const envolver = (txt, ancho) => {
    const ws = String(txt).split(/\s+/), ls = []; let l = "";
    for (const w of ws) { const p = l ? l + " " + w : w; if (x.measureText(p).width > ancho && l) { ls.push(l); l = w; } else l = p; }
    if (l) ls.push(l); return ls;
  };
  const pinta = (t) => {
    let acc = 0, j = 0; while (j < esc.length - 1 && t >= acc + esc[j].dur) acc += esc[j++].dur;
    const e = esc[j], fondo = e.claro ? "#fff" : "#000", tinta = e.claro ? "#000" : "#fff";
    x.fillStyle = fondo; x.fillRect(0, 0, W, H); x.fillStyle = tinta; x.textBaseline = "alphabetic";
    // barras
    let a2 = 0; esc.forEach((s, k) => { const bw = (W - 60 - (esc.length - 1) * 6) / esc.length, bx = 30 + k * (bw + 6); x.globalAlpha = .35; x.fillRect(bx, 40, bw, 5); x.globalAlpha = 1; x.fillRect(bx, 40, bw * Math.max(0, Math.min(1, (t - a2) / s.dur)), 5); a2 += s.dur; });
    x.font = '800 30px "P10", Arial'; x.fillText("Ortografía10.com", 30, 100);
    x.font = '600 26px "P10", Arial'; x.fillText(e.k, 60, 420);
    if (e.mal) {
      const p = Math.min(1, Math.max(0, (t - acc - 1200) / 500));
      x.font = '800 92px "P10", Arial'; x.fillText(e.mal, 60, 560); x.fillText(e.bien, 60, 720);
      if (p > 0) { x.fillRect(50, 528, (x.measureText(e.mal).width + 20) * p, 10); x.fillRect(50, 735, (x.measureText(e.bien).width + 20) * p, 8); }
    } else if (e.lista) {
      x.font = '800 70px "P10", Arial'; e.lista.forEach((w, k) => { if (t - acc > k * 600) x.fillText(w, 60, 540 + k * 110); });
    } else if (e.fin) {
      x.font = '800 72px "P10", Arial'; x.fillText(e.t, 60, 560);
      x.font = '600 32px "P10", Arial'; envolver(e.sub, W - 120).slice(0, 3).forEach((l, k) => x.fillText(l, 60, 640 + k * 44));
    } else {
      const fs = e.peq ? (e.t.length > 160 ? 36 : 44) : (e.t.length > 70 ? 48 : 64);
      x.font = `800 ${fs}px "P10", Arial`; envolver(e.t, W - 120).slice(0, 12).forEach((l, k) => x.fillText(l, 60, 500 + k * fs * 1.25));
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
