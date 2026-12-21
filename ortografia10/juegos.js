// Ortografía 10 — pestaña «Juegos»: 30 juegos arcade con palabras en
// movimiento (caen, suben, vuelan, nadan…), con vidas, combo y récord.
// Cada juego practica una regla: agudas, llanas y esdrújulas; tilde;
// b/v, g/j, ll/y, h; palabras bien o mal escritas; homófonos y
// diacríticas en frases.
//
// Todo se pinta con elementos HTML en un «campo» (div con posición
// relativa) y un bucle requestAnimationFrame. Sin canvas ni librerías.
// El voto de cada juego va a ortografia10_votos con tipo = "juego:<id>".
import { quitarTildes, silabear, analizar, marcarTonica, explicarTilde } from "./silabas.js";
import { juegos2 } from "./juegos2.js";
import { juegos3, VIRALES } from "./juegos3.js";
import { juegos4 } from "./juegos4.js";
import { juegos5, VIRALES5 } from "./juegos5.js";
export { VIRALES };

let D = null;
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dec = (x, n = 2) => x.toFixed(n).replace(".", ",");

// ------------------------------------------------------------ banco de palabras
const TIPOS3 = ["aguda", "llana", "esdrújula"];
const PLURAL = { aguda: "agudas", llana: "llanas", "esdrújula": "esdrújulas" };
const FAM = { "b|v": "BV", "g|j": "GJ", "ll|y": "LLY", "|h": "H", "c|z": "CZ", "s|z": "SZ", "x|s": "XS", "r|rr": "RR" };
const NOMBRE_FAM = { BV: "b o v", GJ: "g o j", LLY: "ll o y", H: "h o sin h", CZ: "c o z", SZ: "s o z", XS: "x o s", RR: "r o rr" };
let B = null;
function banco() {
  if (B) return B;
  B = { bm: [], tipo: { aguda: [], llana: [], "esdrújula": [] }, hueco: {}, frases: [] };
  const vistos = new Set();
  for (const p of D.P) {
    const [w, alts, rg, op, c, d] = p;
    if (!w || /[\s-]/.test(w) || w !== w.toLowerCase()) continue;
    if (alts && alts.length && d <= 3 && w.length <= 12) B.bm.push({ w, alts: alts.filter((a) => a && a !== w), c });
    if (rg && op && op.length === 2 && w.slice(rg[0], rg[1]) === op[0]) {
      const f = FAM[op.slice().sort().join("|")];
      if (f && w.length <= 12) (B.hueco[f] = B.hueco[f] || []).push({ w, pre: w.slice(0, rg[0]), post: w.slice(rg[1]), ok: op[0], ops: op.slice().sort(), c });
    }
    if (!vistos.has(w) && w.length >= 3 && w.length <= 11 && /^[a-zñáéíóúü]+$/.test(w)) {
      vistos.add(w);
      try {
        const a = analizar(w);
        if (a.coherente && !a.mente && B.tipo[a.tipo] && a.silabas.length > 1 && a.silabas.join("") === w) B.tipo[a.tipo].push({ w, tipo: a.tipo, a });
      } catch {}
    }
  }
  B.bm = B.bm.filter((x) => x.alts.length);
  for (const m of D.M) {
    if ((m.t === "hueco" || m.t === "elige") && m.q && m.q.includes("___") && m.o && m.o.length >= 2 && m.o.length <= 4 && m.q.length <= 90 && m.o[m.a] != null)
      B.frases.push({ q: m.q, o: m.o, a: m.a, x: m.x || "", c: m.c });
  }
  return B;
}
const regla = (c) => (D.C[c] ? D.C[c][0] : "");
// Palabra bien o mal escrita (mitad y mitad).
function bm(fam) {
  const lista = fam ? B.bm.filter((x) => x.c.startsWith(fam)) : B.bm;
  const p = pick(lista.length ? lista : B.bm); const bien = Math.random() < 0.5;
  return { txt: bien ? p.w : pick(p.alts), bien, w: p.w, c: p.c };
}
function par() { const p = pick(B.bm); return { w: p.w, alt: pick(p.alts), c: p.c }; }
function tp(tipo) {
  const t = tipo || pick(TIPOS3);
  return pick(B.tipo[t]);
}
function hu(fam) { return pick(B.hueco[fam]); }
function fr(prefijos) {
  const l = B.frases.filter((f) => prefijos.some((p) => f.c.startsWith(p)));
  return pick(l.length ? l : B.frases);
}
const llena = (f, i = f.a) => f.q.replace("___", f.o[i]);
const xTipo = (d) => `«${d.w}» es ${d.tipo}: ${marcarTonica(d.a)}.`;
const fBM = (d) => (d.bien ? { m: "", b: d.w, p: `Estaba bien escrita. ${regla(d.c)}` } : { m: d.txt, b: d.w, p: regla(d.c) });
const fHu = (d, letra) => ({ m: d.pre + (letra || "") + d.post + (letra === "" ? " (sin " + d.ok + ")" : ""), b: d.pre + d.ok + d.post, p: regla(d.c) });
const fFr = (f, i) => ({ m: i == null ? "" : llena(f, i), b: llena(f), p: f.x });
const huTxt = (d) => `${escH(d.pre)}<span class="jgap">_</span>${escH(d.post)}`;
const letraTxt = (l) => (l === "" ? "sin h" : l);
// Sílabas de una palabra con la tónica en mayúsculas y sin tildes (para preguntar si lleva tilde sin dar la respuesta).
const sinTildeMarcada = (d) => d.a.silabas.map((s, i) => (i === d.a.tonica ? quitarTildes(s).toUpperCase() : quitarTildes(s))).join("-");

// ------------------------------------------------------------ motor
// Crea el campo de juego y devuelve G con utilidades. jugar() resuelve con
// { puntos, fallos } cuando el juego llama a G.fin() o se sale de la pantalla.
function motor(el, j) {
  const conVidas = j.vidas !== 0;
  el.innerHTML = `<div class="jhud"><span class="jv"></span><span class="jp"></span><span class="jc"></span></div>
    <p class="jregla"></p><div class="jz" style="height:${j.alto || 440}px"></div><div class="jctl"></div>`;
  const z = el.querySelector(".jz");
  // Sin ampliación de la pantalla mientras se juega (iPhone y tabletas): ni la del doble toque ni la del pellizco.
  // El segundo toque rápido se anula; si era sobre un botón, se pulsa a mano para que no se pierda.
  if (!el._sinZoom) {
    el._sinZoom = true; el.style.touchAction = "manipulation"; let ultimo = 0;
    el.addEventListener("touchend", (e) => { const ahora = Date.now(), seguido = ahora - ultimo < 450; ultimo = ahora; if (!seguido || !e.cancelable || e.target.closest("a, input, textarea, select")) return; e.preventDefault(); const b = e.target.closest("button"); if (b && !b.disabled) b.click(); }, { passive: false });
    for (const t of ["gesturestart", "gesturechange", "dblclick"]) el.addEventListener(t, (e) => e.preventDefault(), { passive: false });
  }
  // En el campo de juego se anula además el toque desde su inicio: Safari de iOS no amplía nunca si el toque empieza anulado.
  // Los juegos usan eventos de puntero, que siguen llegando; los botones de dentro del campo se dejan como están.
  z.addEventListener("touchstart", (e) => { if (e.cancelable && !e.target.closest("button, a, input, textarea, select")) e.preventDefault(); }, { passive: false });
  const G = {
    el, z, ctl: el.querySelector(".jctl"), W: z.clientWidth, H: z.clientHeight,
    vidas: conVidas ? j.vidas || 3 : 0, conVidas, puntos: 0, aciertos: 0, combo: 0, nivel: 0, t: 0, acabado: false, fallos: [], limite: null,
  };
  const fns = [], ints = [], tos = [];
  let resolver; G.promesa = new Promise((r) => (resolver = r));
  G.vel = () => 1 + G.nivel * 0.12;
  G.hud = () => {
    el.querySelector(".jv").textContent = G.conVidas ? `Vidas: ${Math.max(0, G.vidas)}` : G.limite != null ? `${Math.max(0, Math.ceil(G.limite - G.t))} s` : "";
    el.querySelector(".jp").textContent = `${G.puntos} ${G.puntos === 1 ? (j.unidad || "puntos").replace(/s$/, "") : j.unidad || "puntos"}`;
    el.querySelector(".jc").textContent = G.combo >= 10 ? `Combo ${G.combo} (x3)` : G.combo >= 5 ? `Combo ${G.combo} (x2)` : G.combo >= 2 ? `Combo ${G.combo}` : "";
  };
  G.regla = (t) => { const r = el.querySelector(".jregla"); t = String(t).trim(); if (t && !/[.!?…]$/.test(t)) t += "."; r.textContent = t; r.classList.remove("jnueva"); void r.offsetWidth; r.classList.add("jnueva"); };
  G.texto = (t, x, y, cls = "") => { const d = document.createElement("div"); d.className = "jtxt " + cls; d.textContent = t; d.style.left = x + "px"; d.style.top = y + "px"; z.appendChild(d); setTimeout(() => d.remove(), 700); };
  G.bien = (n = 1, x = G.W / 2, y = G.H / 2) => {
    if (G.acabado) return;
    G.combo++; G.aciertos++;
    const mult = G.combo >= 10 ? 3 : G.combo >= 5 ? 2 : 1; G.puntos += n * mult;
    G.nivel = Math.floor(G.aciertos / 8);
    if (n) G.texto(`+${n * mult}`, x, y); G.hud(); sonido(660 + Math.min(G.combo, 12) * 40, 0.06);
  };
  const sacudir = () => { z.classList.remove("jfallo"); void z.offsetWidth; z.classList.add("jfallo"); sonido(150, 0.15, "square"); };
  // Fallo de ortografía: queda apuntado para repasarlo al final.
  G.mal = (f, x, y) => {
    if (G.acabado) return;
    if (f) G.fallos.push(f);
    G.combo = 0; sacudir();
    if (x != null) G.texto("fallo", x, y, "jtm");
    if (G.conVidas) { G.vidas--; if (G.vidas <= 0) { G.hud(); return G.fin(); } }
    else if (j.penal) j.penal(G);
    G.hud();
  };
  // Golpe sin regla detrás (chocar, caerse): solo quita una vida.
  G.golpe = (x, y, txt = "¡Ay!") => { G.mal(null); if (x != null) G.texto(txt, x, y, "jtm"); };
  G.spr = (contenido, cls = "", x = 0, y = 0, html = false) => {
    const s = document.createElement("div"); s.className = "jsp " + cls;
    if (html) s.innerHTML = contenido; else s.textContent = contenido;
    z.appendChild(s); s.w = s.offsetWidth; s.h = s.offsetHeight; G.mueve(s, x, y); return s;
  };
  G.mueve = (s, x, y) => { s.x = x; s.y = y; s.style.transform = `translate(${x}px,${y}px)${s.rot ? ` rotate(${s.rot}deg)` : ""}`; };
  G.quita = (s, cls = "jfuera") => { if (!s || s.quitado) return; s.quitado = true; s.classList.add(cls); s.style.pointerEvents = "none"; setTimeout(() => s.remove(), 260); };
  G.loop = (f) => fns.push(f);
  G.cada = (ms, f) => { const i = setInterval(() => { if (!G.acabado) f(); }, ms); ints.push(i); return i; };
  G.tras = (ms, f) => { const i = setTimeout(() => { if (!G.acabado) f(); }, ms); tos.push(i); return i; };
  G.tiempo = (s) => { G.limite = s; G.hud(); };
  G.masTiempo = (s) => { if (G.limite != null) G.limite += s; };
  G.xy = (e) => { const r = z.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  G.botones = (labels, f, cls = "") => {
    G.ctl.innerHTML = `<div class="jbtns ${cls}" style="grid-template-columns:repeat(${labels.length},1fr)">${labels.map((l, i) => `<button class="btn" data-jb="${i}">${escH(l)}</button>`).join("")}</div>`;
    const bs = [...G.ctl.querySelectorAll("[data-jb]")];
    bs.forEach((b) => b.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!G.acabado) f(+b.dataset.jb, b); }));
    return bs;
  };
  G.teclas = (map) => {
    const h = (e) => { if (G.acabado || !z.isConnected) return document.removeEventListener("keydown", h); const f = map[e.key]; if (f) { e.preventDefault(); f(); } };
    document.addEventListener("keydown", h);
  };
  G.fin = () => {
    if (G.acabado) return; G.acabado = true;
    ints.forEach(clearInterval); tos.forEach(clearTimeout); cancelAnimationFrame(raf);
    resolver({ puntos: G.puntos, fallos: G.fallos, aciertos: G.aciertos });
  };
  let last = performance.now(), raf = 0;
  const tick = (now) => {
    if (G.acabado) return;
    if (!z.isConnected) return G.fin();
    const dt = Math.min(0.05, (now - last) / 1000); last = now; G.t += dt;
    for (const f of fns) { f(dt); if (G.acabado) return; }
    if (G.limite != null) { if (G.t >= G.limite) { G.hud(); return G.fin(); } if (Math.ceil(G.limite - G.t) !== G._s) { G._s = Math.ceil(G.limite - G.t); G.hud(); } }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  G.hud();
  return G;
}

// Sonido corto con WebAudio (sin archivos). Se puede silenciar.
let AC = null;
export function sonidoActivo(v) { if (v != null) localStorage.setItem("o10.jsonido", v ? "1" : "0"); return localStorage.getItem("o10.jsonido") !== "0"; }
function sonido(f, d = 0.08, tipo = "sine") {
  if (!sonidoActivo()) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(); o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0.06, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d);
    o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  } catch {}
}

// Arrastre/swipe en el campo.
function swipe(G, f) {
  let p0 = null;
  G.z.addEventListener("pointerdown", (e) => { p0 = G.xy(e); });
  G.z.addEventListener("pointerup", (e) => {
    if (!p0) return; const p = G.xy(e), dx = p.x - p0.x, dy = p.y - p0.y; p0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return f(null, p);
    f(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "d" : "i") : (dy > 0 ? "b" : "a"), p);
  });
}

// ------------------------------------------------------------ los 30 juegos
export const JUEGOS = [
  // Marcianos (destacado)
  {
    id: "marcianos", n: "Marcianos", mec: "Oleadas de marcianos", tema: "Bien o mal escrita", destacado: true,
    desc: "Una flota de marcianos con palabras baja de lado a lado. Toca los mal escritos y tu cañón dispara. Ellos te lanzan bombas: toca el suelo para mover el cañón y esquivarlas. De vez en cuando cruza la nave nodriza: si su palabra está mal escrita, vale cinco puntos. Las bien escritas que sobrevivan a la oleada se salvan y suman. Cada oleada es más rápida. Tienes tres vidas y la nave las enseña: grande con tres, mediana con dos y pequeña con una.",
    ej: "Oleada 3: «haber», «aver», «bello», «exeso»… disparas a «aver» y a «exeso» y esquivas las bombas.",
    run(G) {
      const { W, H } = G, CY = H - 34; let ola = [], fx = 0, fy = 36, dir = 1, balas = [], bombas = [], n = 0, cx = W / 2, tx = W / 2, nodriza = null, accB = 0, accN = 0, pausa = 0;
      const canon = G.spr("", "jcanon jcanon-m", cx - 16, CY); const suelo = G.spr("", "jlinea-h", 0, H - 4); suelo.style.width = W + "px";
      G.ctl.innerHTML = "";
      const dispara = (obj, x0) => { const b = G.spr("", "jbala", x0 - 3, CY - 8); b.obj = obj; balas.push(b); sonido(480, 0.04, "square"); };
      const oleada = () => {
        ola.forEach((o) => o.s.remove()); ola = []; fx = 0; fy = 36; dir = 1; n++;
        const cols = 3, filas = Math.min(5, 2 + Math.floor((n - 1) / 2)), cw = W / cols;
        for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
          let d = bm(); for (let q = 0; q < 20 && d.txt.length > 9; q++) d = bm();
          const s = G.spr(d.txt, "jmarciano"); s.ox = c * cw + (cw - s.w) / 2; s.oy = f * 42;
          const o = { s, d }; ola.push(o);
          s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (o.tocada || G.acabado || pausa > 0) return; o.tocada = true; s.classList.add("japuntado"); tx = clamp(s.x + s.w / 2, 16, W - 16); dispara(o, cx); });
        }
        if (!ola.some((o) => !o.d.bien)) return oleada();
        // Que la formación quepa: si es más ancha que el campo, letra más pequeña; luego se centra.
        const ancho = () => Math.max(...ola.map((o) => o.s.ox + o.s.w)) - Math.min(...ola.map((o) => o.s.ox));
        if (ancho() > W - 30) { ola.forEach((o, i) => { o.s.style.fontSize = "13px"; o.s.style.padding = "5px 6px 7px"; o.s.w = o.s.offsetWidth; o.s.ox = (i % cols) * cw + (cw - o.s.w) / 2; }); }
        const izq = Math.min(...ola.map((o) => o.s.ox)); const margen = Math.max(4, (W - ancho()) / 2); ola.forEach((o) => (o.s.ox += margen - izq));
        fx = 0; pausa = 1.1; G.texto(`Oleada ${n}`, W / 2 - 40, H / 2 - 40, "jtgrande"); G.regla(`Oleada ${n}: dispara a los mal escritos`);
      };
      G.z.addEventListener("pointerdown", (e) => { tx = clamp(G.xy(e).x, 16, W - 16); });
      G.teclas({ ArrowLeft: () => (tx = clamp(cx - 50, 16, W - 16)), ArrowRight: () => (tx = clamp(cx + 50, 16, W - 16)) });
      oleada();
      G.loop((dt) => {
        // cañón
        const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 420 * dt); const cw = G.vidas >= 3 ? 48 : G.vidas === 2 ? 32 : 20; if (canon.cw !== cw) { canon.cw = cw; canon.style.width = cw + "px"; canon.style.height = Math.round(cw * 0.69) + "px"; } G.mueve(canon, cx - cw / 2, CY + 22 - Math.round(cw * 0.69));
        if (pausa > 0) { pausa -= dt; ola.forEach((o) => G.mueve(o.s, o.s.ox + fx, o.s.oy + fy - pausa * 60)); return; }
        const v = (30 + n * 7) * G.vel() * 0.8;
        fx += dir * v * dt;
        const min = Math.min(...ola.map((o) => o.s.ox + fx)), max = Math.max(...ola.map((o) => o.s.ox + fx + o.s.w));
        if ((min < 2 && dir < 0) || (max > W - 2 && dir > 0)) { dir = -dir; fy += 8 + n * 2; }
        ola.forEach((o, i) => { G.mueve(o.s, o.s.ox + fx, o.s.oy + fy); o.s.classList.toggle("jpaso", Math.floor(G.t * 2) % 2 === i % 2); });
        // bombas
        accB += dt;
        if (accB > Math.max(0.7, 2.4 - n * 0.2) && ola.length) { accB = 0; const o = pick(ola); const b = G.spr("", "jbomba-m", o.s.x + o.s.w / 2 - 3, o.s.y + o.s.h); bombas.push(b); }
        for (const b of bombas.slice()) {
          G.mueve(b, b.x, b.y + (150 + n * 12) * dt);
          if (b.y > CY - 6 && b.y < CY + 20 && Math.abs(b.x + 3 - cx) < (canon.cw || 32) / 2 + 4) { bombas.splice(bombas.indexOf(b), 1); b.remove(); G.golpe(cx - 20, CY - 30, "¡Tocado!"); canon.classList.add("jtocado"); setTimeout(() => canon.classList.remove("jtocado"), 500); }
          else if (b.y > H) { bombas.splice(bombas.indexOf(b), 1); b.remove(); }
        }
        // nave nodriza
        accN += dt;
        if (!nodriza && accN > 9) {
          accN = 0; const d = bm(); const s = G.spr(d.txt, "jnodriza"); const izq = Math.random() < 0.5; nodriza = { s, d, v: (izq ? 1 : -1) * 90 }; G.mueve(s, izq ? -s.w : W, 4);
          s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (!nodriza || nodriza.s !== s || nodriza.tocada) return; nodriza.tocada = true; dispara(nodriza, cx); });
        }
        if (nodriza) { const s = nodriza.s; G.mueve(s, s.x + nodriza.v * dt, 4); if (s.x > W + 20 || s.x < -s.w - 20) { s.remove(); nodriza = null; } }
        // balas (van en línea recta hacia su objetivo)
        for (const b of balas.slice()) {
          const o = b.obj, ox = o.s.x + o.s.w / 2, oy = o.s.y + o.s.h / 2, ddx = ox - b.x, ddy = oy - b.y, L = Math.hypot(ddx, ddy), paso = 820 * dt;
          if (L > paso && !o.s.quitado && o.s.isConnected) { G.mueve(b, b.x + (ddx / L) * paso, b.y + (ddy / L) * paso); continue; }
          b.remove(); balas.splice(balas.indexOf(b), 1); if (!o.s.isConnected || o.s.quitado) continue;
          if (nodriza && o === nodriza) {
            if (!o.d.bien) { G.bien(5, o.s.x, 20); G.texto("¡Nave nodriza!", o.s.x, 40); } else G.mal({ ...fBM(o.d), p: `La nave nodriza traía una palabra bien escrita. ${regla(o.d.c)}` }, o.s.x, 20);
            G.quita(o.s, o.d.bien ? "jmalq" : "jpum"); nodriza = null; continue;
          }
          ola.splice(ola.indexOf(o), 1);
          if (!o.d.bien) { G.bien(1, o.s.x, o.s.y); G.quita(o.s, "jpum"); } else { G.mal(fBM(o.d), o.s.x, o.s.y); G.quita(o.s, "jmalq"); }
        }
        if (!ola.some((o) => !o.d.bien)) { const salv = ola.length; if (salv) { G.bien(salv, W / 2, 80); G.texto(`${salv} ${salv === 1 ? "salvada" : "salvadas"}`, W / 2 - 40, 110); } G.nivel++; bombas.forEach((b) => b.remove()); bombas = []; oleada(); return; }
        if (Math.max(...ola.map((o) => o.s.y + o.s.h)) > CY - 10) { ola.filter((o) => !o.d.bien).slice(0, 2).forEach((o) => G.fallos.push(fBM(o.d))); G.golpe(W / 2 - 50, H / 2, "¡Invasión!"); n--; if (!G.acabado) oleada(); }
      });
    },
  },
  // Tirachinas de la tilde
  {
    id: "tildesling", n: "Tirachinas de la tilde", mec: "Tirachinas", tema: "Dónde va la tilde", vidas: 5, destacado: true,
    desc: "Arriba hay una palabra sin tilde, con la sílaba fuerte subrayada. Tu munición es la tilde: tensa la goma con el dedo, apunta y suéltala para que caiga justo sobre la vocal que la lleva. Si la palabra no necesita tilde, pulsa «No lleva». Desde el nivel tres, la palabra se mueve.",
    ej: "«arbol» (subrayado «ar»): apuntas a la a y aciertas: árbol.",
    run(G) {
      const { W, H } = G, ox = W / 2, oy = H - 150, g = 900, K = 9, WY = 70;
      G.spr("", "jposte", ox - 34, oy); G.spr("", "jposte", ox + 30, oy);
      const goma = G.spr("", "jgoma", 0, 0); const pal = G.spr("", "jpalabra-t", 0, WY);
      let d, ti, proj, vuela = false, vx = 0, vy = 0, p0 = null, puntos = [], wx = 0, wv = 50;
      const carga = () => { if (proj) proj.remove(); proj = G.spr("´", "jtilde", ox - 14, oy - 20); vuela = false; };
      const ronda = () => {
        d = Math.random() < 0.82 ? (() => { for (let k = 0; k < 50; k++) { const x = tp(); if (x.a.conTilde) return x; } return tp("esdrújula"); })() : (() => { for (let k = 0; k < 50; k++) { const x = tp(pick(["llana", "aguda"])); if (!x.a.conTilde) return x; } return tp(); })();
        ti = [...d.w].findIndex((c) => "áéíóú".includes(c));
        let pos = 0; const ton = new Set(); d.a.silabas.forEach((sil, i) => { for (const _ of sil) { if (i === d.a.tonica) ton.add(pos); pos++; } });
        pal.innerHTML = [...d.w].map((c, i) => `<span data-i="${i}" class="${ton.has(i) ? "jton" : ""}">${escH(quitarTildes(c))}</span>`).join(""); pal.w = pal.offsetWidth; wx = W / 2 - pal.w / 2; G.mueve(pal, wx, WY);
        carga();
      };
      const dibujaGoma = (x, y) => { goma.style.width = Math.hypot(x - ox, y - oy) + "px"; goma.rot = (Math.atan2(y - oy, x - ox) * 180) / Math.PI; G.mueve(goma, ox, oy); };
      const borra = () => { puntos.forEach((p) => p.remove()); puntos = []; };
      G.z.addEventListener("pointerdown", (e) => { if (vuela || G.acabado || !proj) return; p0 = G.xy(e); try { G.z.setPointerCapture(e.pointerId); } catch {} });
      G.z.addEventListener("pointermove", (e) => {
        if (!p0 || !proj) return; const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
        G.mueve(proj, ox + dx - 14, oy + dy - 20); dibujaGoma(ox + dx, oy + dy); borra();
        for (let k = 1; k <= 8; k++) { const t = k * 0.06; puntos.push(G.spr("", "jpunto", ox - dx * K * t, oy - dy * K * t + (g * t * t) / 2)); }
      });
      G.z.addEventListener("pointerup", (e) => {
        if (!p0 || !proj) return (p0 = null); const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); p0 = null; borra(); goma.style.width = "0px";
        if (L < 18) { G.mueve(proj, ox - 14, oy - 20); return; } if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
        vx = -dx * K; vy = -dy * K; vuela = true; sonido(300, 0.08);
      });
      const juzga = (k) => {
        const spans = pal.querySelectorAll("span"); if (k >= 0) spans[k].classList.add("jsel");
        if (k === ti && k >= 0) { G.bien(2, wx + spans[k].offsetLeft, WY - 10); pal.innerHTML = escH(d.w); pal.classList.add("jok"); setTimeout(() => pal.classList.remove("jok"), 300); }
        else G.mal({ m: k >= 0 ? quitarTildes(d.w).slice(0, k) + ({ a: "á", e: "é", i: "í", o: "ó", u: "ú" }[quitarTildes(d.w)[k]] || quitarTildes(d.w)[k]) + quitarTildes(d.w).slice(k + 1) : "", b: d.w, p: k === -2 ? `El tiro no cayó sobre ninguna letra. ${explicarTilde(d.w)}` : explicarTilde(d.w) }, wx, WY + 20);
        if (proj) G.quita(proj); proj = null; vuela = false; if (!G.acabado) G.tras(650, ronda);
      };
      G.botones(["No lleva tilde"], () => { if (vuela || G.acabado || !proj) return; if (ti < 0) { G.bien(1, W / 2, WY); pal.classList.add("jok"); setTimeout(() => pal.classList.remove("jok"), 300); if (proj) G.quita(proj); proj = null; G.tras(500, ronda); } else juzga(-1); });
      G.regla("Tensa la goma y lanza la tilde a su vocal"); ronda();
      G.loop((dt) => {
        if (G.nivel >= 2 && !vuela) { wx += wv * G.vel() * dt; if (wx < 0 || wx > W - pal.w) { wv = -wv; wx = clamp(wx, 0, W - pal.w); } G.mueve(pal, wx, WY); }
        if (!vuela || !proj) return;
        const py = proj.y + 20; vy += g * dt; G.mueve(proj, proj.x + vx * dt, proj.y + vy * dt); const ny = proj.y + 20, cx = proj.x + 14;
        const banda = WY + pal.offsetHeight / 2;
        if ((py > banda && ny <= banda) || (vy > 0 && py < banda && ny >= banda)) {
          const spans = [...pal.querySelectorAll("span")]; const k = spans.findIndex((s) => cx >= wx + s.offsetLeft - 2 && cx <= wx + s.offsetLeft + s.offsetWidth + 2);
          if (k >= 0 || ny <= banda) return juzga(k >= 0 ? k : -2);
        }
        if (ny > H + 40 || cx < -60 || cx > W + 60) juzga(-2);
      });
    },
  },
  // El intruso (tipo test GIA)
  {
    id: "intruso", n: "El intruso", mec: "Test de rapidez (tipo GIA)", tema: "Bien escrita, tipo de palabra y letras",
    desc: "Como en los test psicotécnicos: salen tres palabras y tienes muy poco tiempo para tocar la que no encaja. A veces sobra la mal escrita; otras, la que es de otro tipo (dos llanas y una aguda) o la que se escribe con otra letra (dos con b y una con v).",
    ej: "«césped», «lápiz», «canción» → la intrusa es «canción» (aguda entre llanas).",
    run(G) {
      const { W, H } = G; let t0 = 0, T = 5, item, els = [];
      const barra = G.spr("", "jbarra", 0, H - 6); const pista = G.spr("", "jinfo", 10, 14);
      const generar = () => {
        const modo = rnd(3);
        if (modo === 0) { const ps = shuffle(B.bm).slice(0, 3); const k = rnd(3); return { pista: "Una está mal escrita", ws: ps.map((p, i) => (i === k ? pick(p.alts) : p.w)), k, f: { m: pick(ps[k].alts), b: ps[k].w, p: regla(ps[k].c) } }; }
        if (modo === 1) { const [a, b] = shuffle(TIPOS3); const x = tp(a), y = tp(a), z = tp(b); const k = rnd(3); const ws = [x, y]; ws.splice(k, 0, z); if (x.w === y.w) return generar(); return { pista: "Una es de otro tipo (aguda, llana o esdrújula)", ws: ws.map((q) => q.w), k, f: { m: "", b: z.w, p: `${xTipo(z)} Las otras dos eran ${PLURAL[a]}.` } }; }
        const fam = pick(["BV", "GJ", "LLY"].filter((f) => B.hueco[f])); const l = B.hueco[fam]; const ops = l[0].ops; const [la, lb] = shuffle(ops);
        const de = (letra) => shuffle(l.filter((x) => x.ok === letra)); const dos = de(la).slice(0, 2), una = de(lb)[0]; if (dos.length < 2 || !una) return generar();
        const k = rnd(3); const ws = dos.map((x) => x.w); ws.splice(k, 0, una.w);
        return { pista: `Una se escribe con otra letra (${NOMBRE_FAM[fam]})`, ws, k, f: { m: "", b: una.w, p: `«${una.w}» va con ${una.ok}; las otras, con ${la}.` } };
      };
      const nueva = () => {
        els.forEach((s) => s.remove()); els = []; item = generar(); pista.textContent = item.pista; t0 = G.t; T = Math.max(1.8, 5 / G.vel());
        item.ws.forEach((w, i) => {
          const s = G.spr(w, "jintruso"); s.style.width = W - 40 + "px"; G.mueve(s, 20 + (i % 2 ? 14 : -14), 70 + i * 100); s.ix = s.x; els.push(s);
          s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (G.acabado || t0 == null) return; t0 = null; if (i === item.k) { G.bien(1, s.x, s.y); s.classList.add("jok"); } else { s.classList.add("jsel"); G.mal(item.f, s.x, s.y); els[item.k].classList.add("jok"); } G.tras(i === item.k ? 250 : 900, nueva); });
        });
      };
      G.regla("Toca la que no encaja"); G.ctl.innerHTML = ""; nueva();
      G.loop(() => {
        els.forEach((s, i) => G.mueve(s, s.ix + Math.sin(G.t * 2 + i) * 10, s.y));
        if (t0 == null) return; const r = 1 - (G.t - t0) / T; barra.style.width = Math.max(0, r) * W + "px";
        if (r <= 0) { t0 = null; G.mal(item.f, W / 2, H / 2); els[item.k].classList.add("jok"); G.tras(900, nueva); }
      });
    },
  },
  // Espejo (tipo test GIA)
  {
    id: "espejo", n: "Espejo", mec: "Letras giradas (tipo GIA)", tema: "Bien o mal escrita", vidas: 0,
    desc: "Como la prueba de las letras giradas de los test psicotécnicos: la palabra aparece girada o reflejada en un espejo y tienes que decir, sin girar el móvil, si está bien o mal escrita. Minuto a contrarreloj: cada acierto suma un segundo y cada fallo resta tres.",
    ej: "Ves «exibir» reflejada en el espejo: mal escrita (es «exhibir»).",
    penal: (G) => G.masTiempo(-3),
    run(G) {
      const { W, H } = G; let d; const giros = ["rotate(180deg)", "scaleX(-1)", "scaleY(-1)", "rotate(90deg)", "rotate(-90deg)", "none"];
      const pal = G.spr("", "jgrande jespejo", 0, H / 2 - 30);
      const nueva = () => { d = bm(); pal.innerHTML = `<span class="jg">${escH(d.txt)}</span>`; pal.w = pal.offsetWidth; G.mueve(pal, W / 2 - pal.w / 2, H / 2 - 30); pal.style.setProperty("--giro", G.nivel ? pick(giros) : pick(giros.slice(0, 3))); pal.classList.remove("jgira"); void pal.offsetWidth; pal.classList.add("jgira"); };
      G.botones(["Bien", "Mal"], (i) => { if ((i === 0) === d.bien) { G.bien(1, W / 2, H / 2 - 80); G.masTiempo(1); } else G.mal(fBM(d), W / 2, H / 2 - 80); nueva(); }, "jgrandes");
      G.teclas({ ArrowLeft: () => G.ctl.querySelectorAll(".btn")[0].dispatchEvent(new Event("pointerdown")), ArrowRight: () => G.ctl.querySelectorAll(".btn")[1].dispatchEvent(new Event("pointerdown")) });
      G.regla("¿Bien o mal escrita? No gires el móvil"); G.tiempo(60); nueva();
    },
  },
  // 1
  {
    id: "tirachinas", n: "Tirachinas", mec: "Tirachinas con munición", tema: "Agudas, llanas y esdrújulas", vidas: 5,
    desc: "Arriba se mueve un agujero que solo admite un tipo de palabra. Elige tu munición entre tres palabras, tensa la goma arrastrando hacia atrás y suelta. Solo puntúa si la palabra es del tipo pedido y además entra.",
    ej: "Agujero «Esdrújulas»: cargas «teléfono», apuntas y disparas.",
    run(G) {
      const { W, H } = G, HW = Math.min(140, W * 0.34), BY = 34, ox = W / 2, oy = H - 150, g = 900, K = 9;
      const hoyo = G.spr("", "jhoyo", W / 2 - HW / 2, BY - 30); hoyo.style.width = HW + "px";
      G.spr("", "jposte", ox - 34, oy); G.spr("", "jposte", ox + 30, oy);
      const goma = G.spr("", "jgoma", 0, 0);
      let hv = 70, objetivo, carg = null, proj = null, vuela = false, vx = 0, vy = 0, p0 = null, puntos = [];
      const ronda = () => {
        objetivo = pick(TIPOS3); hoyo.textContent = PLURAL[objetivo]; G.regla(`Agujero de ${PLURAL[objetivo]}: carga una y dispara`);
        const ws = shuffle([tp(objetivo), ...shuffle(TIPOS3.filter((t) => t !== objetivo)).map((t) => tp(t))]);
        G.botones(ws.map((d) => d.w), (i, b) => {
          if (vuela) return; carg = ws[i]; G.ctl.querySelectorAll(".btn").forEach((x) => x.classList.toggle("neg", x === b));
          if (proj) proj.remove(); proj = G.spr(carg.w, "jbala-p"); G.mueve(proj, ox - proj.w / 2, oy - proj.h / 2);
        }, "jmuni");
        carg = null; if (proj) { proj.remove(); proj = null; }
      };
      const dibujaGoma = (x, y) => { goma.style.width = Math.hypot(x - ox, y - oy) + "px"; goma.rot = (Math.atan2(y - oy, x - ox) * 180) / Math.PI; G.mueve(goma, ox, oy); };
      const borraPuntos = () => { puntos.forEach((p) => p.remove()); puntos = []; };
      G.z.addEventListener("pointerdown", (e) => { if (!carg || !proj || vuela || G.acabado) return; p0 = G.xy(e); try { G.z.setPointerCapture(e.pointerId); } catch {} });
      G.z.addEventListener("pointermove", (e) => {
        if (!p0 || !proj) return; const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
        G.mueve(proj, ox + dx - proj.w / 2, oy + dy - proj.h / 2); dibujaGoma(ox + dx, oy + dy);
        borraPuntos(); const v0x = -dx * K, v0y = -dy * K;
        for (let k = 1; k <= 7; k++) { const t = k * 0.07; const d = G.spr("", "jpunto", ox + v0x * t, oy + v0y * t + (g * t * t) / 2); puntos.push(d); }
      });
      G.z.addEventListener("pointerup", (e) => {
        if (!p0 || !proj) return (p0 = null); const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); p0 = null; borraPuntos(); goma.style.width = "0px";
        if (L < 18) { G.mueve(proj, ox - proj.w / 2, oy - proj.h / 2); return; }
        if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
        vx = -dx * K; vy = -dy * K; vuela = true; sonido(300, 0.08);
      });
      const juzga = (dentro) => {
        const cx = proj.x + proj.w / 2;
        if (!dentro) G.mal({ m: "", b: carg.w, p: `El tiro no entró en el agujero. ${carg.tipo === objetivo ? "La munición era buena." : xTipo(carg)}` }, cx, 40);
        else if (carg.tipo === objetivo) { G.bien(2, cx, 40); hoyo.classList.add("jok"); setTimeout(() => hoyo.classList.remove("jok"), 250); }
        else G.mal({ m: "", b: carg.w, p: `${xTipo(carg)} El agujero pedía ${PLURAL[objetivo]}.` }, cx, 40);
        G.quita(proj); proj = null; vuela = false; if (!G.acabado) G.tras(350, ronda);
      };
      G.loop((dt) => {
        hoyo.x += hv * G.vel() * dt; if (hoyo.x < 0 || hoyo.x > W - HW) { hv = -hv; hoyo.x = clamp(hoyo.x, 0, W - HW); } G.mueve(hoyo, hoyo.x, hoyo.y);
        if (!vuela || !proj) return;
        const py = proj.y + proj.h / 2; vy += g * dt; G.mueve(proj, proj.x + vx * dt, proj.y + vy * dt);
        const ny = proj.y + proj.h / 2, cx = proj.x + proj.w / 2;
        if (py > BY && ny <= BY) return juzga(cx > hoyo.x && cx < hoyo.x + HW);
        if (ny > H + 40 || cx < -80 || cx > W + 80) juzga(false);
      });
      ronda();
    },
  },
  // 2
  {
    id: "cestas", n: "Tres cestas", mec: "Caída con cestas", tema: "Agudas, llanas y esdrújulas",
    desc: "Las palabras caen. Toca la cesta de su tipo (aguda, llana o esdrújula) antes de que lleguen al suelo. Cada vez caen más rápido y, al subir de nivel, caen de dos en dos.",
    ej: "Cae «lápiz» → cesta «Llana».",
    run(G) {
      const { W, H } = G; const cae = []; let acc = 9;
      G.regla("Toca la cesta de la palabra que va más abajo");
      const nueva = () => { const d = tp(); const s = G.spr(d.w, "jcae"); G.mueve(s, rnd(Math.max(1, W - s.w)), -s.h); cae.push({ s, d }); };
      G.botones(["Aguda", "Llana", "Esdrújula"], (i) => {
        if (!cae.length) return; cae.sort((a, b) => b.s.y - a.s.y); const c = cae.shift();
        if (c.d.tipo === TIPOS3[i]) { G.bien(1, c.s.x, c.s.y); G.quita(c.s, "jok"); } else { G.mal({ m: "", b: c.d.w, p: xTipo(c.d) }, c.s.x, c.s.y); G.quita(c.s, "jmalq"); }
      });
      G.teclas({ "1": () => G.ctl.querySelectorAll(".btn")[0].dispatchEvent(new Event("pointerdown")), "2": () => G.ctl.querySelectorAll(".btn")[1].dispatchEvent(new Event("pointerdown")), "3": () => G.ctl.querySelectorAll(".btn")[2].dispatchEvent(new Event("pointerdown")) });
      G.loop((dt) => {
        acc += dt; const max = G.nivel >= 2 ? 2 : 1;
        if ((cae.length < max && acc > Math.max(0.7, 2.2 / G.vel())) || !cae.length) { acc = 0; nueva(); }
        const v = H / Math.max(2.3, 6 / G.vel());
        for (const c of cae.slice()) {
          G.mueve(c.s, c.s.x, c.s.y + v * dt);
          if (c.s.y > H - c.s.h) { cae.splice(cae.indexOf(c), 1); G.quita(c.s, "jmalq"); G.mal({ m: "", b: c.d.w, p: `Llegó al suelo. ${xTipo(c.d)}` }, c.s.x, H - 30); }
        }
      });
    },
  },
  // 3
  {
    id: "artillero", n: "Artillero de letras", mec: "Cañón con munición", tema: "b/v, g/j, ll/y y h",
    desc: "Caen palabras con un hueco. Elige la munición (b o v, g o j…) y toca la palabra para disparársela. Cada doce aciertos cambia el tipo de munición.",
    ej: "Cae «ca_allo»: eliges B, disparas y la palabra se completa: caballo.",
    run(G) {
      const { W, H } = G; const orden = ["BV", "GJ", "LLY", "H"].filter((f) => B.hueco[f] && B.hueco[f].length > 10);
      let fi = 0, ammo = 0, cae = [], acc = 9, balas = [], hechos = 0;
      const canon = G.spr("", "jcanon", W / 2 - 9, H - 36);
      const fam = () => orden[fi % orden.length];
      const letras = () => B.hueco[fam()][0].ops;
      const pon = () => {
        G.regla(`Munición: ${NOMBRE_FAM[fam()]}. Elige la letra y toca la palabra`); ammo = 0;
        const bs = G.botones(letras().map(letraTxt), (i) => { ammo = i; bs.forEach((b, k) => b.classList.toggle("neg", k === i)); });
        bs[0].classList.add("neg");
        cae.forEach((c) => G.quita(c.s)); cae = [];
      };
      const nueva = () => {
        const d = hu(fam()); const s = G.spr(huTxt(d), "jcae", 0, 0, true); G.mueve(s, rnd(Math.max(1, W - s.w)), -s.h); const c = { s, d }; cae.push(c);
        s.addEventListener("pointerdown", (e) => {
          e.stopPropagation(); if (c.tocada || G.acabado) return; c.tocada = true;
          const b = G.spr("", "jbala", W / 2 - 3, H - 40); b.obj = c; b.letra = letras()[ammo]; balas.push(b);
          canon.rot = (Math.atan2(c.s.x + c.s.w / 2 - W / 2, H - c.s.y) * 180) / Math.PI; G.mueve(canon, canon.x, canon.y); sonido(420, 0.05);
        });
      };
      pon();
      G.loop((dt) => {
        acc += dt;
        if (acc > Math.max(0.9, 2.4 / G.vel()) || !cae.length) { acc = 0; if (cae.length < 4) nueva(); }
        const v = H / Math.max(3.2, 7.5 / G.vel());
        for (const c of cae.slice()) {
          if (!c.tocada) G.mueve(c.s, c.s.x, c.s.y + v * dt);
          if (c.s.y > H - 40 - c.s.h && !c.tocada) { cae.splice(cae.indexOf(c), 1); G.quita(c.s, "jmalq"); G.mal({ m: "", b: c.d.w, p: `Llegó al suelo sin completar. ${regla(c.d.c)}` }, c.s.x, H - 60); }
        }
        for (const b of balas.slice()) {
          const c = b.obj, tx = c.s.x + c.s.w / 2, ty = c.s.y + c.s.h / 2, dx = tx - b.x, dy = ty - b.y, L = Math.hypot(dx, dy), paso = 900 * dt;
          if (L <= paso) {
            balas.splice(balas.indexOf(b), 1); b.remove(); cae.splice(cae.indexOf(c), 1);
            c.s.innerHTML = escH(c.d.pre) + `<b>${escH(b.letra)}</b>` + escH(c.d.post);
            if (b.letra === c.d.ok) { G.bien(1, c.s.x, c.s.y); G.quita(c.s, "jok"); hechos++; if (hechos % 12 === 0) { fi++; pon(); } }
            else { G.mal(fHu(c.d, b.letra), c.s.x, c.s.y); G.quita(c.s, "jmalq"); }
          } else G.mueve(b, b.x + (dx / L) * paso, b.y + (dy / L) * paso);
        }
      });
    },
  },
  // 4
  {
    id: "serpiente", n: "Serpiente", mec: "Serpiente que crece", tema: "Bien o mal escrita",
    desc: "Guía la serpiente con el dedo (desliza) o con los botones. En el tablero hay dos versiones de una palabra: come la bien escrita y crecerás. Si comes la mala o te chocas, pierdes una vida.",
    ej: "En el tablero: «hechar» y «echar». Vas a por «echar».",
    run(G) {
      const { W, H } = G, C = 9, cel = Math.floor(W / C), F = Math.floor(H / cel);
      let cuerpo, dir, sig, acc = 0, comida = [], segs = [];
      const reset = () => { cuerpo = [{ x: 3, y: F - 2 }, { x: 2, y: F - 2 }, { x: 1, y: F - 2 }]; dir = sig = "d"; };
      const ocupada = (x, y) => cuerpo.some((s) => s.x === x && s.y === y);
      const ponComida = () => {
        comida.forEach((c) => c.s.remove()); comida = [];
        const p = par(); const filas = shuffle([...Array(F).keys()].filter((y) => y > 0 && y < F - 1));
        for (const [txt, bien] of shuffle([[p.w, true], [p.alt, false]])) {
          let x, y, k = 0;
          do { y = filas[rnd(filas.length)]; x = rnd(C - 2); k++; } while (k < 60 && ([0, 1, 2].some((i) => ocupada(x + i, y)) || comida.some((c) => Math.abs(c.y - y) < 2)));
          const s = G.spr(txt, "jcomida"); s.style.width = cel * 3 - 4 + "px"; s.style.height = cel - 4 + "px"; s.style.fontSize = Math.min(15, ((cel * 3 - 8) / Math.max(4, txt.length)) * 1.7) + "px";
          G.mueve(s, x * cel + 2, y * cel + 2); comida.push({ x, y, s, bien, txt, p });
        }
      };
      const pinta = () => {
        while (segs.length < cuerpo.length) { const s = G.spr("", "jseg"); s.style.width = s.style.height = cel - 2 + "px"; segs.push(s); }
        while (segs.length > cuerpo.length) segs.pop().remove();
        cuerpo.forEach((c, i) => { G.mueve(segs[i], c.x * cel + 1, c.y * cel + 1); segs[i].classList.toggle("jcab", i === 0); });
      };
      const opuesto = { a: "b", b: "a", i: "d", d: "i" };
      const gira = (d) => { if (d && d !== opuesto[dir]) sig = d; };
      swipe(G, (d) => gira(d));
      G.botones(["Izquierda", "Arriba", "Abajo", "Derecha"], (i) => gira(["i", "a", "b", "d"][i]));
      G.teclas({ ArrowLeft: () => gira("i"), ArrowRight: () => gira("d"), ArrowUp: () => gira("a"), ArrowDown: () => gira("b") });
      G.regla("Come la palabra bien escrita");
      reset(); ponComida(); pinta();
      G.loop((dt) => {
        acc += dt; if (acc < Math.max(0.11, 0.3 / G.vel())) return; acc = 0; dir = sig;
        const h = cuerpo[0], n = { x: h.x + (dir === "d") - (dir === "i"), y: h.y + (dir === "b") - (dir === "a") };
        if (n.x < 0 || n.y < 0 || n.x >= C || n.y >= F || ocupada(n.x, n.y)) { G.golpe(h.x * cel, h.y * cel, "¡Choque!"); reset(); pinta(); return; }
        cuerpo.unshift(n);
        const c = comida.find((c) => c.y === n.y && n.x >= c.x && n.x < c.x + 3);
        if (c) {
          if (c.bien) G.bien(1, n.x * cel, n.y * cel); else { cuerpo.pop(); G.mal({ m: c.txt, b: c.p.w, p: regla(c.p.c) }, n.x * cel, n.y * cel); }
          ponComida();
        } else cuerpo.pop();
        pinta();
      });
    },
  },
  // 5
  {
    id: "vuelo", n: "Vuelo", mec: "Pájaro entre columnas", tema: "Bien o mal escrita",
    desc: "Toca la pantalla para aletear. Cada columna tiene dos huecos con dos versiones de una palabra: pasa por el de la bien escrita. Chocar con la columna, el suelo o el techo también cuesta una vida.",
    ej: "Hueco de arriba «hierba», hueco de abajo «ierba» → pasas por el de arriba.",
    run(G) {
      const { W, H } = G, GH = 96, CW = 70, bx = W * 0.2;
      const ave = G.spr("", "jave", bx, H / 2); let vy = 0, empezado = false, cols = [], dist = 0;
      const aleta = () => { if (G.acabado) return; empezado = true; vy = -330; sonido(520, 0.04); };
      G.z.addEventListener("pointerdown", aleta); G.teclas({ " ": aleta, ArrowUp: aleta });
      G.regla("Toca para volar y pasa por la palabra bien escrita"); G.ctl.innerHTML = "";
      const columna = () => {
        const p = par(); const y1 = 20 + rnd(Math.max(1, H / 2 - GH - 30)), y2 = H / 2 + 10 + rnd(Math.max(1, H / 2 - GH - 30));
        const huecos = shuffle([[p.w, true], [p.alt, false]]).map(([t, b], k) => ({ y: k ? y2 : y1, t, b }));
        const x = W + 10; const els = [];
        const solido = (y, h) => { const s = G.spr("", "jcol", x, y); s.style.width = CW + "px"; s.style.height = Math.max(0, h) + "px"; els.push(s); };
        solido(0, y1); solido(y1 + GH, y2 - y1 - GH); solido(y2 + GH, H - y2 - GH);
        huecos.forEach((hq) => { const s = G.spr(hq.t, "jhueco"); s.dx = CW / 2 - s.w / 2; s.dy = GH / 2 - s.h / 2; G.mueve(s, x + s.dx, hq.y + s.dy); s.hy = hq.y; els.push(s); });
        cols.push({ x, huecos, els, p, hecha: false });
      };
      G.loop((dt) => {
        if (!empezado) return;
        vy += 1050 * dt; let y = ave.y + vy * dt;
        if (y < 0 || y > H - 22) { G.golpe(bx, clamp(y, 0, H - 40)); y = H / 2; vy = -200; }
        G.mueve(ave, bx, y);
        const vx = 125 * G.vel(); dist += vx * dt; if (dist > 250) { dist = 0; columna(); }
        if (!cols.length) columna();
        for (const c of cols.slice()) {
          c.x -= vx * dt; c.els.forEach((s) => G.mueve(s, c.x + (s.dx || 0), s.hy != null ? s.hy + s.dy : s.y));
          const dentro = bx + 22 > c.x && bx < c.x + CW;
          if (dentro && !c.hecha) {
            const hq = c.huecos.find((q) => y > q.y && y + 22 < q.y + GH);
            if (!hq) { c.hecha = true; G.golpe(bx, y); c.els.forEach((s) => s.classList.add("jtenue")); }
            else c.ultimo = hq;
          }
          if (!c.hecha && c.x + CW < bx && c.ultimo) { c.hecha = true; if (c.ultimo.b) G.bien(1, bx, y); else G.mal({ m: c.p.alt, b: c.p.w, p: regla(c.p.c) }, bx, y); }
          if (c.x < -CW - 80) { c.els.forEach((s) => s.remove()); cols.splice(cols.indexOf(c), 1); }
        }
      });
    },
  },
  // 6
  {
    id: "carriles", n: "Tres carriles", mec: "Carrera por carriles", tema: "Bien o mal escrita",
    desc: "Vas por una carretera de tres carriles y te vienen filas con una palabra bien escrita, otra mal y un muro. Cambia de carril (desliza, toca un lado o usa los botones) para pasar por la buena.",
    ej: "Fila: «exhibir» | muro | «exibir» → te pones en el carril de «exhibir».",
    run(G) {
      const { W, H } = G, LW = W / 3, PY = H - 56; let lane = 1, filas = [], dist = 999;
      const yo = G.spr("", "jyo"); const pon = () => G.mueve(yo, lane * LW + LW / 2 - yo.w / 2, PY);
      for (let i = 1; i < 3; i++) { const l = G.spr("", "jlinea", i * LW - 1, 0); l.style.height = H + "px"; }
      const mueve = (d) => { lane = clamp(lane + d, 0, 2); pon(); };
      G.botones(["Izquierda", "Derecha"], (i) => mueve(i ? 1 : -1));
      swipe(G, (d, p) => mueve(d === "i" ? -1 : d === "d" ? 1 : p.x < W / 2 ? -1 : 1));
      G.teclas({ ArrowLeft: () => mueve(-1), ArrowRight: () => mueve(1) });
      G.regla("Ponte en el carril de la palabra bien escrita"); pon();
      G.loop((dt) => {
        const v = 120 * G.vel(); dist += v * dt;
        if (dist > 190) {
          dist = 0; const p = par(); const orden = shuffle([{ t: p.w, b: true }, { t: p.alt, b: false }, { muro: true }]);
          const els = orden.map((c, i) => { const s = c.muro ? G.spr("", "jmuro") : G.spr(c.t, "jcae"); if (c.muro) s.style.width = LW - 20 + "px"; s.w = s.offsetWidth; s.lx = i * LW + LW / 2 - s.w / 2; G.mueve(s, s.lx, -40); return s; });
          filas.push({ y: -40, orden, els, p });
        }
        for (const f of filas.slice()) {
          f.y += v * dt; f.els.forEach((s) => G.mueve(s, s.lx, f.y));
          if (!f.hecha && f.y + 30 >= PY) {
            f.hecha = true; const c = f.orden[lane];
            if (c.muro) G.golpe(lane * LW + 10, PY - 20, "¡Muro!"); else if (c.b) G.bien(1, lane * LW + 10, PY - 20); else G.mal({ m: f.p.alt, b: f.p.w, p: regla(f.p.c) }, lane * LW + 10, PY - 20);
            f.els.forEach((s, i) => { if (i === lane) G.quita(s, c.b ? "jok" : "jmalq"); });
          }
          if (f.y > H + 10) { f.els.forEach((s) => s.remove()); filas.splice(filas.indexOf(f), 1); }
        }
      });
    },
  },
  // 8
  {
    id: "globos", n: "Globos", mec: "Globos que suben", tema: "Agudas, llanas y esdrújulas",
    desc: "Suben globos con palabras. Revienta solo los del tipo que pide la regla (por ejemplo, esdrújulas) y no dejes escapar ninguno. La regla cambia cada ocho aciertos.",
    ej: "Regla «Revienta las llanas»: tocas «árbol» y «casa»; dejas subir «canción».",
    run(G) {
      const { W, H } = G; let obj = pick(TIPOS3), globos = [], acc = 9, hechos = 0;
      const regla = () => G.regla(`Revienta solo las ${PLURAL[obj]}`); regla(); G.ctl.innerHTML = "";
      G.loop((dt) => {
        acc += dt;
        if (acc > Math.max(0.55, 1.3 / G.vel())) {
          acc = 0; const d = Math.random() < 0.45 ? tp(obj) : tp(); const s = G.spr(d.w, "jglobo"); const o = { s, d, f: Math.random() * 6, x0: rnd(Math.max(1, W - s.w)) }; G.mueve(s, o.x0, H); globos.push(o);
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; globos.splice(globos.indexOf(o), 1);
            if (d.tipo === obj) { G.bien(1, s.x, s.y); G.quita(s, "jpum"); hechos++; if (hechos % 8 === 0) { obj = pick(TIPOS3.filter((t) => t !== obj)); regla(); } }
            else { G.mal({ m: "", b: d.w, p: `${xTipo(d)} Tocaba reventar ${PLURAL[obj]}.` }, s.x, s.y); G.quita(s, "jmalq"); }
          });
        }
        const v = 70 * G.vel();
        for (const o of globos.slice()) {
          o.f += dt * 2; G.mueve(o.s, clamp(o.x0 + Math.sin(o.f) * 14, 0, W - o.s.w), o.s.y - v * dt);
          if (o.s.y < -o.s.h - 20) { globos.splice(globos.indexOf(o), 1); o.s.remove(); if (o.d.tipo === obj) G.mal({ m: "", b: o.d.w, p: `Se te escapó. ${xTipo(o.d)}` }, o.s.x, 10); }
        }
      });
    },
  },
  // 9
  {
    id: "topos", n: "Topos", mec: "Machaca topos", tema: "Bien o mal escrita",
    desc: "De nueve agujeros asoman palabras durante un instante. Machaca las mal escritas antes de que se escondan y deja en paz las bien escritas.",
    ej: "Asoma «absorver»: ¡zas! Asoma «absorber»: no la toques.",
    run(G) {
      const { W, H } = G, cw = W / 3, ch = H / 3; const hoyos = [];
      for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) { const s = G.spr("", "jagujero", c * cw + 8, f * ch + ch - 22); s.style.width = cw - 16 + "px"; hoyos.push({ x: c * cw, y: f * ch, topo: null }); }
      let acc = 9; G.regla("Machaca solo las mal escritas"); G.ctl.innerHTML = "";
      G.loop((dt) => {
        acc += dt;
        if (acc > Math.max(0.42, 1.05 / G.vel())) {
          acc = 0; const libres = hoyos.filter((h) => !h.topo); if (!libres.length) return; const h = pick(libres);
          const d = bm(); const s = G.spr(d.txt, "jtopo"); G.mueve(s, h.x + cw / 2 - s.w / 2, h.y + ch - 26 - s.h); const t = { s, d, vida: Math.max(0.75, 1.9 / G.vel()) }; h.topo = t;
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (t.hecho || G.acabado) return; t.hecho = true; h.topo = null;
            if (!d.bien) { G.bien(1, s.x, s.y); G.quita(s, "jpum"); } else { G.mal(fBM(d), s.x, s.y); G.quita(s, "jmalq"); }
          });
        }
        for (const h of hoyos) { const t = h.topo; if (!t) continue; t.vida -= dt; if (t.vida <= 0) { h.topo = null; G.quita(t.s, "jbaja"); if (!t.d.bien) G.mal({ ...fBM(t.d), p: `Se escondió sin machacar. ${regla(t.d.c)}` }, t.s.x, t.s.y); } }
      });
    },
  },
  // 10
  {
    id: "katana", n: "Katana", mec: "Cortar al vuelo", tema: "Bien o mal escrita",
    desc: "Las palabras saltan desde abajo. Pasa el dedo por encima de las mal escritas para cortarlas antes de que vuelvan a caer. Cortar una bien escrita cuesta una vida.",
    ej: "Saltan «hierba» y «yerva»: cortas «yerva» de un tajo.",
    run(G) {
      const { W, H } = G; let vol = [], acc = 9, baja = false;
      G.regla("Desliza el dedo para cortar las mal escritas"); G.ctl.innerHTML = "";
      const corta = (p) => {
        const tr = G.spr("", "jrastro", p.x - 4, p.y - 4); setTimeout(() => tr.remove(), 220);
        for (const o of vol.slice()) if (!o.hecho && p.x > o.s.x && p.x < o.s.x + o.s.w && p.y > o.s.y && p.y < o.s.y + o.s.h) {
          o.hecho = true; vol.splice(vol.indexOf(o), 1);
          if (!o.d.bien) { G.bien(1, o.s.x, o.s.y); G.quita(o.s, "jcorte"); sonido(900, 0.05); } else { G.mal(fBM(o.d), o.s.x, o.s.y); G.quita(o.s, "jmalq"); }
        }
      };
      G.z.addEventListener("pointerdown", (e) => { baja = true; try { G.z.setPointerCapture(e.pointerId); } catch {} corta(G.xy(e)); });
      G.z.addEventListener("pointermove", (e) => { if (baja) corta(G.xy(e)); });
      G.z.addEventListener("pointerup", () => (baja = false));
      G.loop((dt) => {
        acc += dt;
        if (acc > Math.max(0.9, 1.8 / G.vel())) {
          acc = 0; const n = 1 + rnd(Math.min(3, 1 + G.nivel));
          for (let k = 0; k < n; k++) { const d = bm(); const s = G.spr(d.txt, "jcae"); const x = 20 + rnd(Math.max(1, W - s.w - 40)); G.mueve(s, x, H); vol.push({ s, d, vx: (W / 2 - x) * 0.35 + (Math.random() - 0.5) * 60, vy: -(Math.sqrt(2 * 640 * H * (0.62 + Math.random() * 0.28))) }); }
        }
        for (const o of vol.slice()) {
          o.vy += 640 * dt; G.mueve(o.s, clamp(o.s.x + o.vx * dt, 0, W - o.s.w), o.s.y + o.vy * dt);
          if (o.vy > 0 && o.s.y > H + 5) { vol.splice(vol.indexOf(o), 1); o.s.remove(); if (!o.d.bien) G.mal({ ...fBM(o.d), p: `Se te escapó sin cortar. ${regla(o.d.c)}` }, o.s.x, H - 40); }
        }
      });
    },
  },
  // 11
  {
    id: "muro", n: "El muro", mec: "Muro que baja", tema: "Bien o mal escrita",
    desc: "Un muro de ladrillos con palabras baja fila a fila. Rompe los ladrillos mal escritos antes de que lleguen al suelo; los bien escritos que lleguen abajo suman puntos.",
    ej: "Fila: «vello» | «huevo» | «guevo» → rompes «guevo».",
    run(G) {
      const { W, H } = G, RH = 48, cw = W / 3; let filas = [], acc = 0;
      G.regla("Rompe los ladrillos mal escritos"); G.ctl.innerHTML = "";
      const fila = () => {
        const f = { y: -RH, ls: [] };
        for (let c = 0; c < 3; c++) {
          const d = bm(); const s = G.spr(d.txt, "jladrillo"); s.style.width = cw - 6 + "px"; G.mueve(s, c * cw + 3, -RH); const l = { s, d }; f.ls.push(l);
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (l.hecho || G.acabado) return; l.hecho = true;
            if (!d.bien) { G.bien(1, s.x, s.y); G.quita(s, "jpum"); } else { G.mal(fBM(d), s.x, s.y); G.quita(s, "jmalq"); }
          });
        }
        filas.push(f);
      };
      fila();
      G.loop((dt) => {
        acc += dt; const paso = Math.max(0.85, 2.3 / G.vel());
        if (acc > paso) {
          acc = 0; filas.forEach((f) => { f.y += RH; f.ls.forEach((l) => { l.s.style.transition = "transform .18s"; G.mueve(l.s, l.s.x, f.y); }); }); fila();
          for (const f of filas.slice()) if (f.y + RH > H) {
            filas.splice(filas.indexOf(f), 1);
            f.ls.filter((l) => !l.hecho).forEach((l) => { l.hecho = true; if (l.d.bien) { G.bien(1, l.s.x, H - 40); G.quita(l.s, "jok"); } else { G.mal({ ...fBM(l.d), p: `Llegó al suelo sin romper. ${regla(l.d.c)}` }, l.s.x, H - 40); G.quita(l.s, "jmalq"); } });
          }
        }
      });
    },
  },
  // 12
  {
    id: "apilar", n: "Apilar", mec: "Bloques que se apilan", tema: "¿Lleva tilde?", vidas: 6,
    desc: "Cae un bloque con una palabra sin tildes y con la sílaba fuerte en mayúsculas. Mándalo a «Lleva tilde» o a «No lleva». Si aciertas, desaparece; si fallas, se queda apilado. Seis bloques mal puestos y se acaba.",
    ej: "Cae «ca-MION» → «Lleva tilde» (camión).",
    run(G) {
      const { W, H } = G, BH = 34; const alto = [0, 0]; let cae = null;
      const etq = ["Lleva tilde", "No lleva"].map((t, i) => { const s = G.spr(t, "jetq"); G.mueve(s, i ? W - s.w - 6 : 6, 6); return s; });
      const sep = G.spr("", "jlinea", W / 2 - 1, 0); sep.style.height = H + "px";
      const nueva = () => { const d = Math.random() < 0.5 ? tp() : tp(pick(["llana", "aguda"])); const s = G.spr(sinTildeMarcada(d), "jbloque"); G.mueve(s, W / 2 - s.w / 2, 30); cae = { s, d }; };
      const manda = (i) => {
        if (!cae) return; const c = cae; cae = null; const lleva = c.d.a.conTilde, ok = (i === 0) === lleva;
        const x = i ? W * 0.75 - c.s.w / 2 : W * 0.25 - c.s.w / 2;
        if (ok) { G.bien(1, x, c.s.y); G.mueve(c.s, x, c.s.y); G.quita(c.s, "jok"); }
        else { alto[i]++; c.s.style.transition = "transform .2s"; G.mueve(c.s, x, H - alto[i] * BH); c.s.classList.add("japilado"); G.mal({ m: "", b: c.d.w, p: explicarTilde(c.d.w) }, x, H - alto[i] * BH - 20); }
        if (!G.acabado) G.tras(250, nueva);
      };
      G.botones(["Lleva tilde", "No lleva"], manda);
      G.z.addEventListener("pointerdown", (e) => manda(G.xy(e).x < W / 2 ? 0 : 1));
      G.teclas({ ArrowLeft: () => manda(0), ArrowRight: () => manda(1) });
      G.regla("Lleva tilde (izquierda) o no lleva (derecha)"); nueva();
      G.loop((dt) => {
        if (!cae) return; G.mueve(cae.s, cae.s.x, cae.s.y + (H / Math.max(2.6, 6.5 / G.vel())) * dt);
        if (cae.s.y > H - Math.max(...alto) * BH - BH) { const c = cae; cae = null; G.quita(c.s, "jmalq"); G.mal({ m: "", b: c.d.w, p: `Llegó al suelo. ${explicarTilde(c.d.w)}` }, c.s.x, H - 40); if (!G.acabado) G.tras(250, nueva); }
      });
    },
  },
  // 13
  {
    id: "fabrica", n: "La fábrica", mec: "Cinta transportadora", tema: "Dónde va la tilde",
    desc: "Por la cinta pasan palabras sin tilde con la sílaba fuerte subrayada. Toca la vocal que lleva la tilde, o «Sin tilde» si no la necesita, antes de que salgan de la cinta.",
    ej: "Pasa «arbol» (subrayado «ar») → tocas la a: árbol.",
    run(G) {
      const { W, H } = G, Y = H / 2 - 20; let cinta = [], acc = 9;
      const banda = G.spr("", "jcinta", 0, Y + 46); banda.style.width = W + "px";
      G.regla("Toca la vocal que lleva tilde o «Sin tilde»");
      const juzga = (c, k) => {
        if (c.hecho) return; c.hecho = true; cinta.splice(cinta.indexOf(c), 1);
        const ti = [...c.d.w].findIndex((ch) => "áéíóú".includes(ch));
        if (k === ti) { G.bien(1, c.s.x, c.s.y); c.s.innerHTML = escH(c.d.w); G.quita(c.s, "jok"); }
        else { G.mal({ m: k >= 0 ? c.d.w.slice(0, k).replace(/[áéíóú]/g, quitarTildes) + ({ a: "á", e: "é", i: "í", o: "ó", u: "ú" }[quitarTildes(c.d.w[k])] || c.d.w[k]) + quitarTildes(c.d.w.slice(k + 1)) : quitarTildes(c.d.w), b: c.d.w, p: explicarTilde(c.d.w) }, c.s.x, c.s.y); G.quita(c.s, "jmalq"); }
      };
      G.botones(["Sin tilde"], () => { const c = cinta.slice().sort((a, b) => a.s.x - b.s.x)[0]; if (c) juzga(c, -1); });
      G.loop((dt) => {
        acc += dt;
        if (acc > Math.max(1.4, 3.4 / G.vel()) || !cinta.length) {
          acc = 0; const d = Math.random() < 0.65 ? tp(pick(["aguda", "llana", "esdrújula"])) : tp("llana");
          let pos = 0; const html = d.a.silabas.map((sil, i) => { const h = [...sil].map((ch) => `<span data-k="${pos++}">${escH(quitarTildes(ch))}</span>`).join(""); return i === d.a.tonica ? `<u>${h}</u>` : h; }).join("");
          const s = G.spr(html, "jletras", W + 10, Y, true); const c = { s, d }; cinta.push(c);
          s.querySelectorAll("[data-k]").forEach((sp) => sp.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (!G.acabado) { const k = +sp.dataset.k; juzga(c, "aeiou".includes(quitarTildes(d.w[k])) ? k : -2); } }));
        }
        const v = (W / Math.max(3.2, 8 / G.vel()));
        for (const c of cinta.slice()) { G.mueve(c.s, c.s.x - v * dt, Y); if (c.s.x < -c.s.w) { c.hecho = true; cinta.splice(cinta.indexOf(c), 1); c.s.remove(); G.mal({ m: "", b: c.d.w, p: `Salió de la cinta. ${explicarTilde(c.d.w)}` }, 10, Y); } }
      });
    },
  },
  // 14
  {
    id: "diana", n: "Diana tónica", mec: "Tiro al blanco móvil", tema: "Sílaba tónica",
    desc: "Las palabras cruzan la pantalla partidas en sílabas. Dispara (toca) a la sílaba que suena más fuerte antes de que salgan.",
    ej: "Cruza «te-lé-fo-no» → tocas «lé».",
    run(G) {
      const { W, H } = G; let vol = [], acc = 9;
      G.regla("Toca la sílaba que suena más fuerte"); G.ctl.innerHTML = "";
      G.loop((dt) => {
        acc += dt;
        if ((acc > Math.max(1.1, 2.6 / G.vel()) && vol.length < 1 + Math.floor(G.nivel / 2)) || !vol.length) {
          acc = 0; const d = tp(); const der = Math.random() < 0.5;
          const s = G.spr(d.a.silabas.map((x, i) => `<button data-s="${i}">${escH(x)}</button>`).join(""), "jsilabas", 0, 0, true);
          const o = { s, d, v: (der ? 1 : -1) * (W / Math.max(3, 7 / G.vel())) }; G.mueve(s, der ? -s.w : W, 40 + rnd(Math.max(1, H - 120))); vol.push(o);
          s.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; vol.splice(vol.indexOf(o), 1); b.classList.add("jsel");
            if (+b.dataset.s === d.a.tonica) { G.bien(1, s.x, s.y); G.quita(s, "jok"); } else { G.mal({ m: "", b: marcarTonica(d.a), p: `La fuerte de «${d.w}» es «${d.a.silabas[d.a.tonica]}»: ${d.tipo}.` }, s.x, s.y); G.quita(s, "jmalq"); }
          }));
        }
        for (const o of vol.slice()) { G.mueve(o.s, o.s.x + o.v * dt, o.s.y); if (o.s.x > W + 10 || o.s.x < -o.s.w - 10) { vol.splice(vol.indexOf(o), 1); o.s.remove(); G.mal({ m: "", b: marcarTonica(o.d.a), p: `Se fue sin tocar. ${xTipo(o.d)}` }, W / 2, o.s.y); } }
      });
    },
  },
  // 15
  {
    id: "pesca", n: "Pesca", mec: "Pesca contra reloj", tema: "Agudas, llanas y esdrújulas", vidas: 0,
    desc: "Nadan peces con palabras. Pesca solo los del tipo que pide la regla tocándolos. Cada acierto suma dos segundos; cada pez equivocado te quita cuatro. Empiezas con 45 segundos.",
    ej: "Regla «Pesca agudas»: tocas «sofá» y «reloj».",
    penal: (G) => G.masTiempo(-4),
    run(G) {
      const { W, H } = G; let obj = pick(TIPOS3), peces = [], acc = 9, hechos = 0;
      const sedal = G.spr("", "jsedal", 0, 0);
      const regla = () => G.regla(`Pesca solo ${PLURAL[obj]}`); regla(); G.tiempo(45); G.ctl.innerHTML = "";
      G.loop((dt) => {
        acc += dt;
        if (peces.length < 6 && acc > 0.7) {
          acc = 0; const d = Math.random() < 0.4 ? tp(obj) : tp(); const der = Math.random() < 0.5; const s = G.spr(d.w, "jpez" + (der ? " jder" : ""));
          const o = { s, d, v: (der ? 1 : -1) * (40 + rnd(50)) * G.vel() }; G.mueve(s, der ? -s.w : W, 70 + rnd(Math.max(1, H - 110))); peces.push(o);
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; peces.splice(peces.indexOf(o), 1);
            sedal.style.height = s.y + s.h / 2 + "px"; G.mueve(sedal, s.x + s.w / 2, 0); setTimeout(() => (sedal.style.height = "0px"), 300);
            if (d.tipo === obj) { G.bien(1, s.x, s.y); G.masTiempo(2); G.quita(s, "jpescado"); hechos++; if (hechos % 6 === 0) { obj = pick(TIPOS3.filter((t) => t !== obj)); regla(); } }
            else { G.mal({ m: "", b: d.w, p: `${xTipo(d)} Tocaba pescar ${PLURAL[obj]}.` }, s.x, s.y); G.quita(s, "jmalq"); }
          });
        }
        for (const o of peces.slice()) { G.mueve(o.s, o.s.x + o.v * dt, o.s.y); if (o.s.x > W + 20 || o.s.x < -o.s.w - 20) { peces.splice(peces.indexOf(o), 1); o.s.remove(); } }
      });
    },
  },
  // 16
  {
    id: "rana", n: "La rana", mec: "Cruzar el río", tema: "Bien o mal escrita",
    desc: "Lleva la rana al otro lado del río saltando de tronco en tronco. Toca un tronco de la fila de arriba para saltar a él: los mal escritos se hunden. Si la corriente te saca de la pantalla, también caes. Llegar a la otra orilla da tres puntos.",
    ej: "Fila de arriba: «huella» y «uella» → saltas a «huella».",
    run(G) {
      const { W, H } = G, R = 5, top = 44, LH = (H - top - 50) / R; const filas = [];
      const orilla = G.spr("Otra orilla", "jorilla", 0, 0); orilla.style.width = W + "px";
      const rana = G.spr("", "jrana"); let fila = -1, tronco = null, off = 0;
      const casa = () => { fila = -1; tronco = null; G.mueve(rana, W / 2 - 13, H - 38); };
      const nuevoTxt = (t) => { t.d = bm(); t.s.textContent = t.d.txt; t.s.w = t.s.offsetWidth; t.s.classList.remove("jhundido"); };
      for (let r = 0; r < R; r++) {
        const y = H - 50 - (r + 1) * LH + 6, v = (r % 2 ? -1 : 1) * (30 + r * 7); const f = { y, v, ts: [] };
        for (let k = 0; k < 3; k++) {
          const s = G.spr("", "jtronco"); const t = { s, x: k * (W / 2.2) + rnd(30), f };
          nuevoTxt(t); G.mueve(s, t.x, y); f.ts.push(t);
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (G.acabado || filas.indexOf(f) !== fila + 1) return;
            fila++; tronco = t; off = clamp(rana.x - t.x, 0, Math.max(0, t.s.w - 26));
            if (t.d.bien) { G.bien(1, t.x, y); sonido(600, 0.05); }
            else { t.s.classList.add("jhundido"); G.mal(fBM(t.d), t.x, y); setTimeout(() => nuevoTxt(t), 600); casa(); }
          });
        }
        filas.push(f);
      }
      orilla.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (fila === R - 1) { G.bien(3, W / 2, 10); casa(); G.nivel++; } });
      G.regla("Salta solo a troncos bien escritos"); G.ctl.innerHTML = ""; casa();
      G.loop((dt) => {
        for (const f of filas) for (const t of f.ts) {
          t.x += f.v * G.vel() * dt;
          if (f.v > 0 && t.x > W + 10) { t.x = -t.s.w - 20; if (tronco !== t) nuevoTxt(t); }
          if (f.v < 0 && t.x < -t.s.w - 10) { t.x = W + 20; if (tronco !== t) nuevoTxt(t); }
          G.mueve(t.s, t.x, f.y);
        }
        if (tronco) {
          const x = tronco.x + off; G.mueve(rana, x, tronco.f.y + 4);
          if (x < -10 || x > W - 16) { G.golpe(clamp(x, 0, W - 40), tronco.f.y, "¡Al agua!"); casa(); }
        }
      });
    },
  },
  // 17
  {
    id: "carrera", n: "Carrera", mec: "Carrera contra un rival", tema: "Bien o mal escrita",
    desc: "Cada respuesta correcta acelera tu coche; el rival va solo y cada carrera es más rápido. Fallar te frena. Si el rival llega antes a la meta, pierdes una vida.",
    ej: "«obscuro» → Bien (también vale «oscuro») y tu coche avanza.",
    run(G) {
      const { W, H } = G, META = W - 60; let yo = 0, rival = 0, n = 1, d, frenado = 0;
      const pista = (y, t) => { const l = G.spr("", "jpista", 0, y + 36); l.style.width = W + "px"; return G.spr(t, "jcoche", 6, y); };
      const cy = pista(30, "Tú"), cr = pista(110, "Rival"); const meta = G.spr("", "jmeta", META + 40, 20); meta.style.height = "150px";
      const pal = G.spr("", "jgrande", 0, 230); const info = G.spr("", "jinfo", 8, 196);
      const nueva = () => { d = bm(); pal.textContent = d.txt; pal.w = pal.offsetWidth; G.mueve(pal, W / 2 - pal.w / 2, 240); };
      const salida = () => { yo = rival = 0; info.textContent = `Carrera ${n}`; nueva(); };
      G.botones(["Bien", "Mal"], (i) => {
        if ((i === 0) === d.bien) { yo += META / 14; G.bien(1, W / 2, 230); } else { frenado = 1; G.mal(fBM(d), W / 2, 230); }
        nueva();
      }, "jgrandes");
      G.teclas({ ArrowLeft: () => G.ctl.querySelectorAll(".btn")[0].dispatchEvent(new Event("pointerdown")), ArrowRight: () => G.ctl.querySelectorAll(".btn")[1].dispatchEvent(new Event("pointerdown")) });
      G.regla("¿Bien o mal escrita? Cada acierto te acelera"); salida();
      G.loop((dt) => {
        rival += (META / Math.max(10, 32 - 3 * n)) * dt; if (frenado > 0) { frenado -= dt; yo = Math.max(0, yo - 30 * dt); }
        G.mueve(cy, 6 + Math.min(yo, META), 30); G.mueve(cr, 6 + Math.min(rival, META), 110);
        if (yo >= META) { G.bien(5, W / 2, 60); G.texto("¡Ganas la carrera!", W / 2 - 60, 80); n++; G.nivel++; salida(); }
        else if (rival >= META) { G.golpe(W / 2 - 40, 80, "Gana el rival"); if (!G.acabado) salida(); }
      });
    },
  },
  // 18
  {
    id: "bomba", n: "La bomba", mec: "Mecha que se acaba", tema: "b/v, g/j, ll/y, h",
    desc: "La mecha de la bomba se consume. Completa la palabra con la letra correcta para apagarla; cada vez la mecha es más corta. Si te equivocas o se acaba, ¡bum!",
    ej: "«_ielo» con mecha corta → H: hielo.",
    run(G) {
      const { W, H } = G; const fams = Object.keys(B.hueco).filter((f) => B.hueco[f].length > 10); let d, T = 6, t0 = 0;
      const bomba = G.spr("", "jbomba", W / 2 - 50, H / 2 - 10); const mecha = G.spr("", "jmecha", W / 2, H / 2 - 40);
      const pal = G.spr("", "jgrande", 0, 60);
      const nueva = () => {
        d = hu(pick(fams)); pal.innerHTML = huTxt(d); pal.w = pal.offsetWidth; G.mueve(pal, W / 2 - pal.w / 2, 70); t0 = G.t;
        G.botones(d.ops.map(letraTxt), (i) => { const l = d.ops[i]; if (l === d.ok) { G.bien(1, W / 2, 120); T = Math.max(2, T * 0.93); } else { G.mal(fHu(d, l), W / 2, 120); bomba.classList.add("jbum"); setTimeout(() => bomba.classList.remove("jbum"), 300); } if (!G.acabado) nueva(); }, "jgrandes");
      };
      G.regla("Completa la palabra antes de que se acabe la mecha"); nueva();
      G.loop(() => {
        const r = 1 - (G.t - t0) / T; mecha.style.width = Math.max(0, r) * (W / 2 - 30) + "px";
        if (r <= 0) { G.mal({ ...fHu(d, null), m: "", p: `Se acabó la mecha. ${regla(d.c)}` }, W / 2, H / 2); bomba.classList.add("jbum"); setTimeout(() => bomba.classList.remove("jbum"), 300); if (!G.acabado) nueva(); }
      });
    },
  },
  // 19
  {
    id: "platos", n: "Tiro al plato", mec: "Platos que cruzan", tema: "Bien o mal escrita",
    desc: "Salen dos platos a la vez desde los lados: uno con la palabra bien escrita y otro con la mal escrita. Dispara solo al malo antes de que caiga.",
    ej: "Cruzan «ahí» y «ahi» → disparas a «ahi».",
    run(G) {
      const { W, H } = G; let platos = [], esperando = 0;
      G.regla("Dispara al plato mal escrito"); G.ctl.innerHTML = "";
      const tanda = () => {
        const p = par();
        shuffle([[p.w, true], [p.alt, false]]).forEach(([t, bien], k) => {
          const s = G.spr(t, "jplato"); const izq = k === 0; const o = { s, bien, p, vx: (izq ? 1 : -1) * (W * (0.42 + Math.random() * 0.2)) * Math.min(1.8, G.vel()), vy: -(320 + rnd(140)) * Math.min(1.5, Math.sqrt(G.vel())) };
          G.mueve(s, izq ? -s.w : W, H - 40 - rnd(80)); platos.push(o);
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; platos.splice(platos.indexOf(o), 1); sonido(200, 0.06, "sawtooth");
            if (!bien) { G.bien(1, s.x, s.y); G.quita(s, "jpum"); } else { G.mal({ m: "", b: p.w, p: `Estaba bien escrita; la mala era «${p.alt}». ${regla(p.c)}` }, s.x, s.y); G.quita(s, "jmalq"); }
          });
        });
      };
      G.loop((dt) => {
        if (!platos.length) { esperando += dt; if (esperando > 0.6) { esperando = 0; tanda(); } }
        for (const o of platos.slice()) {
          o.vy += 260 * dt; G.mueve(o.s, o.s.x + o.vx * dt, o.s.y + o.vy * dt);
          if (o.s.y > H + 10 || o.s.x < -o.s.w - 30 || o.s.x > W + 30) { platos.splice(platos.indexOf(o), 1); o.s.remove(); if (!o.bien) G.mal({ m: o.p.alt, b: o.p.w, p: `Se te escapó. ${regla(o.p.c)}` }, W / 2, H - 40); }
        }
      });
    },
  },
  // 20
  {
    id: "torre", n: "La torre", mec: "Apilar con precisión", tema: "Bien o mal escrita",
    desc: "Un bloque va de lado a lado sobre la torre. Si su palabra está bien escrita, suéltalo justo encima; lo que sobresalga se corta. Si está mal escrita, descártalo. ¿Hasta dónde llegas?",
    ej: "Bloque «vienvenido» → Descartar. Bloque «bienvenido» → Soltar en el centro.",
    run(G) {
      const { W, H } = G, BH = 34; const torre = document.createElement("div"); torre.className = "jtorre"; G.z.appendChild(torre);
      let tope = { x: W / 2 - 90, w: 180 }, piso = 0, mov, d, vx = 120, cam = 0;
      const bloque = (x, w, y, txt, cls) => { const s = document.createElement("div"); s.className = "jsp jpieza " + cls; s.textContent = txt; s.style.width = w + "px"; torre.appendChild(s); s.style.transform = `translate(${x}px,${y}px)`; return s; };
      bloque(tope.x, tope.w, H - BH, "", "jbase");
      const yDe = (p) => H - BH * (p + 2);
      const nueva = () => { d = bm(); mov = bloque(0, tope.w, yDe(piso) - 20, d.txt, ""); mov.x = Math.random() < 0.5 ? 0 : W - tope.w; mov.w = tope.w; };
      const soltar = () => {
        if (!mov || G.acabado) return; const m = mov; mov = null;
        if (!d.bien) { G.mal(fBM(d), m.x, yDe(piso) + cam); m.classList.add("jcae-fuera"); setTimeout(() => m.remove(), 400); return G.tras(300, nueva); }
        const a = Math.max(m.x, tope.x), b = Math.min(m.x + m.w, tope.x + tope.w);
        if (b - a <= 4) { G.golpe(m.x, yDe(piso) + cam, "¡Fuera!"); m.classList.add("jcae-fuera"); setTimeout(() => m.remove(), 400); return G.tras(300, nueva); }
        const exacto = Math.abs(m.x - tope.x) < 6; let w = exacto ? tope.w : b - a, x = exacto ? tope.x : a;
        m.style.width = w + "px"; m.style.transform = `translate(${x}px,${yDe(piso)}px)`; G.bien(exacto ? 2 : 1, x, yDe(piso) + cam);
        if (exacto) G.texto("¡Exacto!", x, yDe(piso) + cam - 20);
        if (w < 40) { w = 160; x = W / 2 - 80; G.texto("Bloque nuevo", W / 2 - 40, 40); }
        tope = { x, w }; piso++;
        const objetivo = Math.max(0, BH * (piso + 3) - H * 0.6); if (objetivo > cam) { cam = objetivo; torre.style.transform = `translateY(${cam}px)`; }
        G.tras(150, nueva);
      };
      const descartar = () => {
        if (!mov || G.acabado) return; const m = mov; mov = null; m.classList.add("jcae-fuera"); setTimeout(() => m.remove(), 400);
        if (!d.bien) G.bien(1, m.x, yDe(piso) + cam); else G.mal(fBM(d), m.x, yDe(piso) + cam);
        G.tras(250, nueva);
      };
      G.botones(["Soltar", "Descartar"], (i) => (i ? descartar() : soltar()), "jgrandes");
      G.teclas({ " ": soltar, ArrowDown: soltar, Backspace: descartar, ArrowUp: descartar });
      G.regla("Bien escrita: suéltala encima. Mal escrita: descártala"); nueva();
      G.loop((dt) => {
        if (!mov) return; const v = vx * G.vel(); mov.x += v * dt;
        if (mov.x < 0 || mov.x > W - mov.w) { vx = -vx; mov.x = clamp(mov.x, 0, W - mov.w); }
        mov.style.transform = `translate(${mov.x}px,${yDe(piso) - 20}px)`;
      });
    },
  },
  // 21
  {
    id: "cesta", n: "Atrapa la letra", mec: "Cesta que recoge", tema: "b/v, g/j, ll/y, c/z…",
    desc: "Abajo, en tu cesta, hay una palabra con un hueco. Llueven letras: mueve la cesta con el dedo y atrapa la que falta. Si atrapas otra o se acaba el tiempo de la palabra, pierdes una vida.",
    ej: "Cesta «a_uelo»: caen b y v → atrapas la b.",
    run(G) {
      const { W, H } = G; const fams = Object.keys(B.hueco).filter((f) => f !== "H" && B.hueco[f].length > 10); let d, letras = [], acc = 0, t0 = 0;
      const cesta = G.spr("", "jcesta", W / 2 - 60, H - 46); const barra = G.spr("", "jbarra", 0, H - 6);
      const nueva = () => { d = hu(pick(fams)); cesta.innerHTML = huTxt(d); cesta.w = Math.max(120, cesta.offsetWidth); cesta.style.minWidth = "120px"; t0 = G.t; };
      const mover = (x) => G.mueve(cesta, clamp(x - cesta.w / 2, 0, W - cesta.w), H - 46);
      G.z.addEventListener("pointerdown", (e) => { try { G.z.setPointerCapture(e.pointerId); } catch {} mover(G.xy(e).x); });
      G.z.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") mover(G.xy(e).x); });
      G.teclas({ ArrowLeft: () => mover(cesta.x + cesta.w / 2 - 40), ArrowRight: () => mover(cesta.x + cesta.w / 2 + 40) });
      G.regla("Mueve la cesta y atrapa la letra que falta"); G.ctl.innerHTML = ""; nueva();
      G.loop((dt) => {
        acc += dt; const Tp = Math.max(4, 9 / G.vel());
        barra.style.width = Math.max(0, 1 - (G.t - t0) / Tp) * W + "px";
        if (G.t - t0 > Tp) { G.mal({ ...fHu(d, null), m: "", p: `Se acabó el tiempo. ${regla(d.c)}` }, cesta.x, H - 70); nueva(); }
        if (acc > Math.max(0.45, 0.9 / G.vel())) { acc = 0; const l = Math.random() < 0.45 ? d.ok : pick(d.ops); const s = G.spr(l, "jletra"); G.mueve(s, 10 + rnd(Math.max(1, W - 50)), -30); letras.push({ s, l }); }
        const v = 150 * Math.min(2, G.vel());
        for (const o of letras.slice()) {
          G.mueve(o.s, o.s.x, o.s.y + v * dt);
          if (o.s.y + o.s.h > H - 46 && o.s.y < H - 20 && o.s.x + o.s.w > cesta.x && o.s.x < cesta.x + cesta.w) {
            letras.splice(letras.indexOf(o), 1); G.quita(o.s, "jok");
            if (o.l === d.ok) { G.bien(1, cesta.x, H - 70); nueva(); } else { G.mal(fHu(d, o.l), cesta.x, H - 70); }
          } else if (o.s.y > H) { letras.splice(letras.indexOf(o), 1); o.s.remove(); }
        }
      });
    },
  },
  // 22
  {
    id: "duelo", n: "Duelo", mec: "Duelo del Oeste", tema: "Bien o mal escrita",
    desc: "Espera la señal. Cuando aparezca la palabra, di si está bien o mal escrita más rápido que el rival. Si disparas antes de tiempo, pierdes. El rival es más rápido en cada duelo.",
    ej: "«¡Ya!»: «exuberante» → Bien en 0,61 s. El rival tardó 0,80 s.",
    run(G) {
      const { W, H } = G; let estado = "espera", d, t0 = 0, rival = 1.7, ganados = 0;
      G.spr("Tú", "jvaquero", 20, H - 120); G.spr("Rival", "jvaquero", W - 90, H - 120);
      const pal = G.spr("", "jgrande", 0, 120); const info = G.spr("", "jinfo", 0, 60);
      const centra = (s, y) => { s.w = s.offsetWidth; G.mueve(s, W / 2 - s.w / 2, y); };
      const ronda = () => { estado = "espera"; pal.textContent = "Preparados…"; centra(pal, 130); info.textContent = `Duelo ${ganados + 1}. El rival tarda ${dec(rival)} s`; centra(info, 70); G.tras(900 + rnd(1800), () => { estado = "ya"; d = bm(); pal.textContent = d.txt; centra(pal, 130); t0 = G.t; sonido(1000, 0.05); }); };
      G.botones(["Bien", "Mal"], (i) => {
        if (estado === "espera") { estado = "fin"; G.golpe(W / 2 - 60, 200, "¡Te has adelantado!"); return G.tras(900, ronda); }
        if (estado !== "ya") return; estado = "fin"; const t = G.t - t0;
        if ((i === 0) !== d.bien) G.mal(fBM(d), W / 2, 200);
        else if (t < rival) { G.bien(t < 0.7 ? 2 : 1, W / 2, 200); G.texto(`${dec(t)} s`, W / 2 - 20, 230); ganados++; rival = Math.max(0.55, rival - 0.08); G.nivel = ganados; }
        else G.golpe(W / 2 - 60, 200, `Lento: ${dec(t)} s`);
        G.tras(900, ronda);
      }, "jgrandes");
      G.teclas({ ArrowLeft: () => G.ctl.querySelectorAll(".btn")[0].dispatchEvent(new Event("pointerdown")), ArrowRight: () => G.ctl.querySelectorAll(".btn")[1].dispatchEvent(new Event("pointerdown")) });
      G.regla("Espera la palabra y responde antes que el rival"); ronda();
      G.loop(() => { if (estado === "ya" && G.t - t0 > rival) { estado = "fin"; G.mal({ ...fBM(d), p: `El rival disparó primero. ${fBM(d).p}` }, W / 2, 200); G.tras(900, ronda); } });
    },
  },
  // 23
  {
    id: "ritmo", n: "Ritmo", mec: "Notas al compás", tema: "Bien o mal escrita",
    desc: "Bajan parejas de palabras al ritmo de un metrónomo: una bien escrita y otra mal. Toca el lado de la buena justo cuando llegue a la línea. Si lo clavas, «¡Perfecto!» y doble puntuación.",
    ej: "Bajan «hojear» | «ojear» (hojear un libro) → tocas el lado correcto en la línea.",
    run(G) {
      const { W, H } = G, HY = H - 70, VEL = 230; let notas = [], prox = 1.2, beat = 1.1;
      const linea = G.spr("", "jlinea-h", 0, HY); linea.style.width = W + "px";
      const sep = G.spr("", "jlinea", W / 2 - 1, 0); sep.style.height = H + "px";
      const toca = (lado) => {
        const n = notas.filter((x) => !x.hecha).sort((a, b) => Math.abs(a.th - G.t) - Math.abs(b.th - G.t))[0];
        if (!n || Math.abs(n.th - G.t) > 0.35) return;
        n.hecha = true; const err = Math.abs(n.th - G.t);
        if (lado === n.lado) { G.bien(err < 0.09 ? 2 : 1, lado ? W * 0.6 : W * 0.1, HY - 40); if (err < 0.09) G.texto("¡Perfecto!", W / 2 - 40, HY - 70); n.els.forEach((s) => G.quita(s, "jok")); }
        else { G.mal({ m: n.p.alt, b: n.p.w, p: regla(n.p.c) }, W / 2, HY - 40); n.els.forEach((s) => G.quita(s, "jmalq")); }
      };
      G.botones(["Izquierda", "Derecha"], (i) => toca(i), "jgrandes");
      G.z.addEventListener("pointerdown", (e) => toca(G.xy(e).x < W / 2 ? 0 : 1));
      G.teclas({ ArrowLeft: () => toca(0), ArrowRight: () => toca(1) });
      G.regla("Toca el lado de la palabra bien escrita cuando cruce la línea");
      G.loop(() => {
        const viaje = (HY + 40) / VEL;
        if (G.t + viaje >= prox) {
          const p = par(), lado = rnd(2); const th = prox; beat = Math.max(0.5, 1.1 / G.vel()); prox += beat;
          const els = [0, 1].map((k) => { const s = G.spr(k === lado ? p.w : p.alt, "jnota"); s.lx = k ? W * 0.75 - s.w / 2 : W * 0.25 - s.w / 2; return s; });
          notas.push({ th, lado, p, els, bip: false });
        }
        for (const n of notas.slice()) {
          const y = HY - (n.th - G.t) * VEL - 15; n.els.forEach((s) => G.mueve(s, s.lx, y));
          if (!n.bip && G.t >= n.th) { n.bip = true; sonido(880, 0.03, "triangle"); }
          if (!n.hecha && G.t > n.th + 0.35) { n.hecha = true; G.mal({ m: "", b: n.p.w, p: `No la tocaste a tiempo. ${regla(n.p.c)}` }, W / 2, HY - 40); n.els.forEach((s) => G.quita(s, "jmalq")); }
          if (y > H + 20) { n.els.forEach((s) => s.remove()); notas.splice(notas.indexOf(n), 1); }
        }
      });
    },
  },
  // 24
  {
    id: "burbujas", n: "Burbujas", mec: "Burbujas que rebotan", tema: "Homófonos y palabras que se confunden",
    desc: "Arriba, una frase con un hueco. Por la pantalla rebotan burbujas con las opciones. Revienta la que completa bien la frase antes de que se acabe la barra.",
    ej: "«Voy ___ comprar pan»: rebotan «a», «ha» y «ah» → revientas «a».",
    run(G) {
      const { W, H } = G; let f, bs = [], t0 = 0, T = 9;
      const frase = G.spr("", "jfrase", 8, 8); frase.style.width = W - 16 + "px"; const barra = G.spr("", "jbarra", 0, H - 6);
      const nueva = () => {
        bs.forEach((b) => b.s.remove()); bs = []; f = fr(["HOM.", "JS.", "ACE.DIAC", "ACE.AUN", "ACE.INTERROG"]); frase.textContent = f.q.replace("___", "____"); t0 = G.t; T = Math.max(4, 9 / G.vel());
        f.o.forEach((o, i) => {
          const s = G.spr(o, "jburbuja"); const b = { s, i, vx: (Math.random() < 0.5 ? -1 : 1) * (50 + rnd(60)) * Math.min(1.8, G.vel()), vy: (Math.random() < 0.5 ? -1 : 1) * (40 + rnd(60)) * Math.min(1.8, G.vel()) };
          G.mueve(s, rnd(Math.max(1, W - s.w)), 110 + rnd(Math.max(1, H - 180))); bs.push(b);
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (G.acabado) return; const ok = i === f.a; G.quita(s, ok ? "jpum" : "jmalq");
            if (ok) G.bien(1, s.x, s.y); else G.mal(fFr(f, i), s.x, s.y);
            if (!G.acabado) G.tras(250, nueva);
          });
        });
      };
      G.regla("Revienta la burbuja que completa la frase"); G.ctl.innerHTML = ""; nueva();
      G.loop((dt) => {
        barra.style.width = Math.max(0, 1 - (G.t - t0) / T) * W + "px";
        if (G.t - t0 > T) { G.mal(fFr(f, null), W / 2, H / 2); nueva(); return; }
        const top = frase.offsetHeight + 16;
        for (const b of bs) {
          let x = b.s.x + b.vx * dt, y = b.s.y + b.vy * dt;
          if (x < 0 || x > W - b.s.w) { b.vx = -b.vx; x = clamp(x, 0, W - b.s.w); }
          if (y < top || y > H - b.s.h - 8) { b.vy = -b.vy; y = clamp(y, top, H - b.s.h - 8); }
          G.mueve(b.s, x, y);
        }
      });
    },
  },
  // 25
  {
    id: "portero", n: "El portero", mec: "Parar penaltis", tema: "Porque, por qué, a ver, haber, sino…",
    desc: "Te tiran un penalti con una frase. La portería está dividida en las opciones posibles: tírate (toca) a la que completa bien la frase antes de que llegue el balón.",
    ej: "«No sé ___ llora»: portería «porque | por qué | porqué» → paras en «por qué».",
    run(G) {
      const { W, H } = G, GH = 110; let f, secs = [], balon, t0, T, destino;
      const porteria = G.spr("", "jporteria", 6, 8); porteria.style.width = W - 12 + "px"; porteria.style.height = GH + "px";
      const frase = G.spr("", "jfrase", 8, GH + 30); frase.style.width = W - 16 + "px";
      balon = G.spr("", "jbalon", W / 2 - 14, H - 50);
      const nueva = () => {
        secs.forEach((s) => s.remove()); secs = [];
        f = fr(["JS.", "HOM.HAY", "HOM.ECHO", "HOM.VAYA"]); frase.textContent = f.q.replace("___", "____"); t0 = G.t; T = Math.max(1.6, 4.5 / G.vel());
        const n = f.o.length, sw = (W - 12) / n;
        f.o.forEach((o, i) => {
          const s = G.spr(o, "jseccion"); s.style.width = sw + "px"; s.style.height = GH + "px"; G.mueve(s, 6 + i * sw, 8); secs.push(s);
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (G.acabado || t0 == null) return; t0 = null; s.classList.add("jsel");
            if (i === f.a) { G.bien(1, s.x, 40); G.texto("¡Parada!", W / 2 - 30, GH + 10); } else { G.mal(fFr(f, i), s.x, 40); G.texto("¡Gol!", W / 2 - 20, GH + 10); }
            G.tras(500, nueva);
          });
        });
        destino = 6 + rnd(n) * sw + sw / 2 - 14; G.mueve(balon, W / 2 - 14, H - 50);
      };
      G.regla("Tírate a la opción correcta antes de que llegue el balón"); G.ctl.innerHTML = ""; nueva();
      G.loop(() => {
        if (t0 == null) return; const r = clamp((G.t - t0) / T, 0, 1);
        G.mueve(balon, W / 2 - 14 + (destino - W / 2 + 14) * r, H - 50 - (H - 50 - GH / 2) * r);
        if (r >= 1) { t0 = null; G.mal(fFr(f, null), W / 2, 40); G.texto("¡Gol!", W / 2 - 20, GH + 10); G.tras(500, nueva); }
      });
    },
  },
  // 26
  {
    id: "cohete", n: "Cohete", mec: "Combustible y altura", tema: "Tilde diacrítica (tú/tu, más/mas, aún/aun…)", vidas: 0, unidad: "metros",
    desc: "Tu cohete sube mientras tenga combustible, y se gasta solo. Cada acierto recarga y da un acelerón; cada fallo vacía parte del depósito. ¿Hasta qué altura llegas?",
    ej: "«¿Has visto a ___ hermano?» → tu (sin tilde): +combustible.",
    penal: () => {},
    run(G) {
      const { W, H } = G; let fuel = 1, alt = 0, impulso = 0, f; const estrellas = [];
      for (let i = 0; i < 18; i++) { const s = G.spr("", "jestrella", rnd(W), rnd(H)); estrellas.push(s); }
      const cohete = G.spr("", "jcohete", W / 2 - 16, H - 150); const deposito = G.spr("", "jdeposito", 10, 40); const nivel = G.spr("", "jfuel", 12, 42);
      const frase = G.spr("", "jfrase jfrase-b", 50, 10); frase.style.width = W - 60 + "px";
      const nueva = () => {
        f = fr(["ACE.DIAC", "ACE.AUN", "ACE.INTERROG", "ACE.SOLO"]); frase.textContent = f.q.replace("___", "____");
        G.botones(f.o, (i) => {
          if (i === f.a) { fuel = Math.min(1, fuel + 0.22); impulso = 1; G.bien(0); G.texto("Recarga", W / 2 - 30, H - 180); } else { fuel = Math.max(0, fuel - 0.18); G.mal(fFr(f, i), W / 2, H - 170); }
          nueva();
        });
      };
      G.regla("Elige bien para no quedarte sin combustible"); nueva();
      G.loop((dt) => {
        fuel -= dt * 0.075 * Math.min(2.2, G.vel()); impulso = Math.max(0, impulso - dt);
        const v = fuel > 0 ? 30 + 40 * impulso + G.nivel * 6 : 0; alt += v * dt; G.puntos = Math.floor(alt); if (Math.floor(G.t * 4) !== G._h) { G._h = Math.floor(G.t * 4); G.hud(); }
        nivel.style.height = Math.max(0, fuel) * 156 + "px"; G.mueve(nivel, 12, 42 + (1 - Math.max(0, fuel)) * 156);
        estrellas.forEach((s) => { let y = s.y + v * 3 * dt; if (y > H) y = -4; G.mueve(s, s.x, y); });
        G.mueve(cohete, W / 2 - 16 + Math.sin(G.t * 20) * (impulso ? 2 : 0.6), H - 150);
        if (fuel <= 0) { G.texto("Sin combustible", W / 2 - 60, H / 2); G.fin(); }
      });
    },
  },
  // 27
  {
    id: "puente", n: "El puente", mec: "Arreglar el camino", tema: "Bien o mal escrita",
    desc: "Tu personaje camina sin parar por un puente de tablas con palabras. Toca las tablas podridas (mal escritas) para arreglarlas antes de que las pise. Si tocas una tabla buena, la rompes tú.",
    ej: "Delante: «ayer» | «hechar» | «hoja» → tocas «hechar» y se convierte en «echar».",
    run(G) {
      const { W, H } = G, Y = H / 2 + 10, PW = 112, px = W * 0.18; let off = 0, tablas = [], sig = 0;
      const agua = G.spr("", "jagua", 0, Y + 60); agua.style.width = W + "px"; agua.style.height = H - Y - 60 + "px";
      const yo = G.spr("", "jcaminante", px, Y - 46);
      const tabla = () => {
        const d = Math.random() < 0.4 ? bm() : (() => { const p = pick(B.bm); return { txt: p.w, bien: true, w: p.w, c: p.c }; })();
        const s = G.spr(d.txt, "jtabla"); s.style.width = PW - 6 + "px"; const t = { s, d, x: sig }; sig += PW; tablas.push(t);
        s.addEventListener("pointerdown", (e) => {
          e.stopPropagation(); if (t.hecha || G.acabado) return; t.hecha = true;
          if (!d.bien) { s.textContent = d.w; s.classList.add("jarreglada"); G.bien(1, s.x, Y - 20); } else { s.classList.add("jrota"); G.mal({ m: "", b: d.w, p: `Estaba bien escrita. ${regla(d.c)}` }, s.x, Y - 20); }
        });
      };
      while (sig < W + PW * 2) tabla();
      G.regla("Arregla las tablas mal escritas antes de pisarlas"); G.ctl.innerHTML = "";
      G.loop((dt) => {
        off += 70 * G.vel() * dt; while (sig - off < W + PW) tabla();
        for (const t of tablas.slice()) {
          const x = t.x - off; G.mueve(t.s, x, Y);
          if (!t.pisada && x < px + 10) {
            t.pisada = true;
            if (!t.d.bien && !t.hecha) { t.s.classList.add("jrota"); yo.classList.add("jcaida"); setTimeout(() => yo.classList.remove("jcaida"), 400); G.mal({ ...fBM(t.d), p: `La pisaste sin arreglar. ${regla(t.d.c)}` }, px, Y - 30); }
            else if (t.s.classList.contains("jrota")) { yo.classList.add("jcaida"); setTimeout(() => yo.classList.remove("jcaida"), 400); }
          }
          if (x < -PW) { t.s.remove(); tablas.splice(tablas.indexOf(t), 1); }
        }
        G.mueve(yo, px, Y - 46 + Math.abs(Math.sin(G.t * 8)) * -4);
      });
    },
  },
  // 28
  {
    id: "paracaidas", n: "Paracaidistas", mec: "Rescate en barca", tema: "Bien o mal escrita",
    desc: "Bajan paracaidistas con palabras. Mueve la barca con el dedo para recoger los bien escritos; esquiva los mal escritos. Si un bien escrito cae al agua, pierdes una vida.",
    ej: "Bajan «huérfano» y «uérfano»: recoges el primero y esquivas el segundo.",
    run(G) {
      const { W, H } = G; let ps = [], acc = 9;
      const barca = G.spr("Barca", "jbarca", W / 2 - 50, H - 34); const agua = G.spr("", "jagua", 0, H - 14); agua.style.width = W + "px"; agua.style.height = "14px";
      const mover = (x) => G.mueve(barca, clamp(x - 50, 0, W - 100), H - 34);
      G.z.addEventListener("pointerdown", (e) => { try { G.z.setPointerCapture(e.pointerId); } catch {} mover(G.xy(e).x); });
      G.z.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") mover(G.xy(e).x); });
      G.teclas({ ArrowLeft: () => mover(barca.x + 10), ArrowRight: () => mover(barca.x + 90) });
      G.regla("Recoge los bien escritos con la barca"); G.ctl.innerHTML = "";
      G.loop((dt) => {
        acc += dt;
        if (acc > Math.max(0.8, 1.9 / G.vel())) { acc = 0; const d = bm(); const s = G.spr(`<i class="jcupula"></i>${escH(d.txt)}`, "jparac", 0, 0, true); const o = { s, d, x0: rnd(Math.max(1, W - s.w)), f: Math.random() * 6 }; G.mueve(s, o.x0, -s.h); ps.push(o); }
        const v = 55 * Math.min(2.2, G.vel());
        for (const o of ps.slice()) {
          o.f += dt * 1.6; G.mueve(o.s, clamp(o.x0 + Math.sin(o.f) * 18, 0, W - o.s.w), o.s.y + v * dt);
          const cx = o.s.x + o.s.w / 2;
          if (o.s.y + o.s.h >= H - 34 && cx > barca.x - 6 && cx < barca.x + 106) {
            ps.splice(ps.indexOf(o), 1); G.quita(o.s, o.d.bien ? "jok" : "jmalq");
            if (o.d.bien) G.bien(1, barca.x, H - 60); else G.mal({ ...fBM(o.d), p: `Recogiste una mal escrita. ${regla(o.d.c)}` }, barca.x, H - 60);
          } else if (o.s.y > H - 20) { ps.splice(ps.indexOf(o), 1); G.quita(o.s, "jbaja"); if (o.d.bien) G.mal({ m: "", b: o.d.w, p: `Cayó al agua y estaba bien escrita. ${regla(o.d.c)}` }, o.s.x, H - 50); }
        }
      });
    },
  },
  // 29
  {
    id: "meteoritos", n: "Meteoritos", mec: "Defensa con explosiones", tema: "Bien o mal escrita",
    desc: "Caen meteoritos con palabras sobre tus tres ciudades. Toca el cielo para provocar una explosión que destruye todo lo que pille: acaba con los mal escritos y deja aterrizar los bien escritos, que traen puntos.",
    ej: "Caen «exhausto» y «exausto» juntos: apunta bien para no llevarte el bueno.",
    run(G) {
      const { W, H } = G; let mets = [], acc = 9; const ciudades = [0, 1, 2].map((i) => { const s = G.spr("", "jciudad", (i + 0.5) * (W / 3) - 34, H - 30); return s; });
      const quitaCiudad = () => { const c = ciudades.find((c) => !c.classList.contains("jruina")); if (c) c.classList.add("jruina"); };
      const malo = G.mal; G.mal = (f, x, y) => { malo(f, x, y); quitaCiudad(); };
      G.z.addEventListener("pointerdown", (e) => {
        if (G.acabado) return; const p = G.xy(e); const ex = G.spr("", "jexplosion", p.x - 60, p.y - 60);
        setTimeout(() => {
          ex.classList.add("jexpande"); sonido(120, 0.2, "sawtooth");
          for (const m of mets.slice()) { const cx = m.s.x + m.s.w / 2, cy = m.s.y + m.s.h / 2; if (Math.hypot(cx - p.x, cy - p.y) < 66) { mets.splice(mets.indexOf(m), 1); G.quita(m.s, m.d.bien ? "jmalq" : "jpum"); if (m.d.bien) G.mal({ m: "", b: m.d.w, p: `Destruiste uno bien escrito. ${regla(m.d.c)}` }, cx, cy); else G.bien(1, cx, cy); } }
          setTimeout(() => ex.remove(), 300);
        }, 180);
      });
      G.regla("Destruye los mal escritos antes de que caigan"); G.ctl.innerHTML = "";
      G.loop((dt) => {
        acc += dt;
        if (acc > Math.max(0.7, 1.7 / G.vel())) { acc = 0; const d = bm(); const s = G.spr(d.txt, "jmeteoro"); const x = rnd(Math.max(1, W - s.w)), tx = rnd(Math.max(1, W - s.w)), T = Math.max(3, 7 / G.vel()); mets.push({ s, d, vx: (tx - x) / T, vy: (H - 30) / T }); G.mueve(s, x, -s.h); }
        for (const m of mets.slice()) {
          G.mueve(m.s, m.s.x + m.vx * dt, m.s.y + m.vy * dt);
          if (m.s.y + m.s.h >= H - 26) { mets.splice(mets.indexOf(m), 1); G.quita(m.s, "jbaja"); if (m.d.bien) G.bien(1, m.s.x, H - 60); else G.mal({ ...fBM(m.d), p: `Cayó sobre tu ciudad. ${regla(m.d.c)}` }, m.s.x, H - 60); }
        }
      });
    },
  },
  // 30
  {
    id: "jefes", n: "Jefes finales", mec: "Combate por turnos rápido", tema: "Todas las reglas", vidas: 5,
    desc: "Combate contra jefes, cada uno con su regla: la Hache Muda, el Barón de la Uve, la Condesa Esdrújula, el Señor de los Porqués… Cada acierto le quita vida; si su ataque se carga antes de que respondas, te golpea.",
    ej: "La Condesa Esdrújula: «murciélago» → Esdrújula: le quitas un corazón.",
    run(G) {
      const { W, H } = G;
      const JEFES = [
        ["La Hache Muda", () => { const d = hu("H"); return { q: huTxt(d), html: true, o: d.ops.map(letraTxt), a: d.ops.indexOf(d.ok), f: (i) => fHu(d, i == null ? null : d.ops[i]) }; }],
        ["El Barón de la Uve", () => { const d = hu("BV"); return { q: huTxt(d), html: true, o: d.ops, a: d.ops.indexOf(d.ok), f: (i) => fHu(d, i == null ? null : d.ops[i]) }; }],
        ["La Condesa Esdrújula", () => { const d = tp(); return { q: d.w, o: ["Aguda", "Llana", "Esdrújula"], a: TIPOS3.indexOf(d.tipo), f: () => ({ m: "", b: d.w, p: xTipo(d) }) }; }],
        ["El Señor de los Porqués", () => { const f = fr(["JS.PORQUE", "JS.SINO", "JS.HABER"]); return { q: f.q.replace("___", "____"), o: f.o, a: f.a, f: (i) => fFr(f, i) }; }],
        ["La Jota Traicionera", () => { const d = hu("GJ"); return { q: huTxt(d), html: true, o: d.ops, a: d.ops.indexOf(d.ok), f: (i) => fHu(d, i == null ? null : d.ops[i]) }; }],
        ["El Conde Tilde", () => { const f = fr(["ACE.DIAC", "ACE.AUN", "ACE.INTERROG"]); return { q: f.q.replace("___", "____"), o: f.o, a: f.a, f: (i) => fFr(f, i) }; }],
        ["La Bruja de la Elle", () => { const d = hu("LLY"); return { q: huTxt(d), html: true, o: d.ops, a: d.ops.indexOf(d.ok), f: (i) => fHu(d, i == null ? null : d.ops[i]) }; }],
      ].filter(([, g]) => { try { g(); return true; } catch { return false; } });
      let k = 0, vida, max, q, t0, T;
      const nombre = G.spr("", "jjefe", 0, 16); const vidaB = G.spr("", "jvida-jefe", 20, 70); const vidaI = G.spr("", "jvida-i", 22, 72);
      const ataque = G.spr("", "jataque", 20, 100); const ataqueI = G.spr("", "jataque-i", 22, 102);
      const pq = G.spr("", "jgrande jpregunta", 0, 170);
      vidaB.style.width = ataque.style.width = W - 40 + "px";
      const jefe = () => { max = vida = 5 + 2 * k; nombre.textContent = JEFES[k % JEFES.length][0]; nombre.w = nombre.offsetWidth; G.mueve(nombre, W / 2 - nombre.w / 2, 16); T = Math.max(2.4, 6 - 0.4 * k); pregunta(); };
      const pregunta = () => {
        q = JEFES[k % JEFES.length][1](); if (q.html) pq.innerHTML = q.q; else pq.textContent = q.q; pq.style.width = W - 20 + "px"; G.mueve(pq, 10, 180); t0 = G.t;
        G.botones(q.o, (i) => {
          if (i === q.a) { vida--; G.bien(1, W / 2, 130); nombre.classList.add("jgolpe"); setTimeout(() => nombre.classList.remove("jgolpe"), 200); if (vida <= 0) { G.bien(5, W / 2, 40); G.texto("¡Derrotado!", W / 2 - 40, 60); k++; G.nivel++; return G.tras(700, jefe); } }
          else G.mal(q.f(i), W / 2, 130);
          pregunta();
        });
      };
      G.regla("Responde antes de que se cargue el ataque del jefe"); jefe();
      G.loop(() => {
        vidaI.style.width = Math.max(0, vida / max) * (W - 44) + "px";
        const r = clamp((G.t - t0) / T, 0, 1); ataqueI.style.width = r * (W - 44) + "px";
        if (r >= 1) { G.mal(q.f(null), W / 2, 130); G.texto("¡Te golpea!", W / 2 - 40, 150); if (!G.acabado) pregunta(); }
      });
    },
  },
];

// Tanda del 9 de diciembre (juegos2.js): versiones 2 de los juegos con «Sí» y juegos nuevos.
JUEGOS.push(...juegos2({ banco: () => banco(), reglaLarga: (c) => (D.C[c] ? D.C[c][1] : ""), bm, par, tp, hu, fr, regla, llena, xTipo, fBM, fFr, sinTildeMarcada, sonido, swipe, rnd, pick, shuffle, clamp, escH, TIPOS3, PLURAL }));

// ------------------------------------------------------------ API
// Tanda del 10 de diciembre (en color): el Marcianos nuevo va el primero.
{ const j3 = juegos3({ bm, par, tp, hu, regla, xTipo, fBM, sonido, swipe, rnd, pick, shuffle, clamp, escH }); JUEGOS.unshift(j3[0]); JUEGOS.push(...j3.slice(1)); }
// Tanda del 12 de diciembre (juegos4.js): versiones nuevas para iterar juego a juego.
// Frase de prensa con una palabra para acentuar dentro (en minúsculas, de dos a maxSil sílabas, con tilde o sin ella).
function frasePalabra(quiereTilde, maxSil) {
  for (let q = 0; q < 500; q++) {
    const s = pick(D.F)[0]; if (!s || s.length > 76) continue;
    const toks = [...s.matchAll(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g)].filter((m) => m[0] === m[0].toLowerCase() && m[0].length >= 4 && m[0].length <= 10);
    const cands = [];
    for (const m of toks) { try { const a = analizar(m[0]); if (a.coherente && !a.mente && a.conTilde === quiereTilde && a.silabas.length >= 2 && a.silabas.length <= maxSil && a.silabas.join("") === m[0] && a.silabas.every((x) => x.length <= 5) && toks.filter((t) => t[0] === m[0]).length === 1) cands.push({ s, w: m[0], a, i: m.index }); } catch {} }
    if (cands.length) return pick(cands);
  }
  return null;
}
// Frases cortas con hueco y dos opciones, agrupadas por competencia (para que las formas se confundan entre sí).
function frasesCortas(max) {
  const g = {}; for (const f of B.frases) if (f.o.length === 2 && f.q.length <= max && f.o.every((o) => o && o.length <= 9)) (g[f.c] = g[f.c] || []).push(f);
  return Object.values(g).filter((l) => l.length >= 5);
}
JUEGOS.push(...juegos4({ frasesCortas, frasePalabra, fr, fFr, existe: (w) => (B.todas || (B.todas = new Set(D.P.map((x) => x[0])))).has(w), parDe: (fam) => { const l = B.bm.filter((x) => x.c.startsWith(fam)); const q = pick(l.length ? l : B.bm); return { w: q.w, alt: pick(q.alts), c: q.c }; }, bm, par, tp, hu, regla, xTipo, fBM, sonido, swipe, rnd, pick, shuffle, clamp, escH }));

// Clásicos de arcade que faltaban (juegos5.js).
JUEGOS.push(...juegos5({ sonido, rnd, pick, shuffle, clamp, escH, tp, xTipo, bm, regla }));

// Familias: cada juego con todas sus versiones. Salen de VIRALES (misma
// mecánica famosa) y de los enlaces v2; el resto son familias de un juego.
// La fecha de una versión es su campo f o la de su tanda.
export const fechaJuego = (j) => j.f || (j.nuevo === 3 ? "2026-12-10" : j.nuevo === 2 ? "2026-12-09" : "2026-12-08");
export const FAMILIAS = (() => {
  const de = (id) => JUEGOS.find((x) => x.id === id), usados = new Set(), fams = [];
  const NOM = { "Angry Birds": "Tirachinas", "Space Invaders": "Marcianos", "Tetris": "Letras que caen", "Flappy Bird": "Vuelo", "Pang": "Gotas de tinta", "Galaxian y Galaga": "La pluma que avanza" };
  const monta = (ids, famoso, anio) => {
    const vers = ids.map(de).filter((j) => j && !usados.has(j.id)); if (!vers.length) return;
    vers.forEach((j) => usados.add(j.id));
    const orden = vers.map((j, i) => [j, i]).sort((a, b) => fechaJuego(b[0]).localeCompare(fechaJuego(a[0])) || a[1] - b[1]).map((x) => x[0]);
    const primero = orden[orden.length - 1];
    fams.push({ id: primero.id, n: NOM[famoso] || (famoso ? de(ids.find((i) => de(i) && !de(i).f)) || primero : primero).n, de: famoso || "", anio: anio || "", vers: orden, f: fechaJuego(orden[0]), h: orden.filter((j) => fechaJuego(j).slice(0, 10) === fechaJuego(orden[0]).slice(0, 10)).map((j) => j.h || "").sort().pop() || "" });
  };
  for (const [t, a, ids] of VIRALES) monta(ids, t, a);
  for (const [t, a, ids, nom] of VIRALES5) { NOM[t] = nom; monta(ids, t, a); }
  for (const j of JUEGOS) if (!usados.has(j.id)) { const raiz = j.v2 && de(j.v2) && !usados.has(j.v2) ? j.v2 : j.id; monta([...JUEGOS.filter((x) => x.v2 === raiz).map((x) => x.id).reverse(), raiz]); }
  // Orden de la lista: día y hora de la última revisión (campo h de cada versión, hora de España).
  fams.forEach((f) => (f.clave = `${f.f.slice(0, 10)} ${f.h || "00:00"}`));
  return fams.map((f, i) => [f, i]).sort((a, b) => b[0].clave.localeCompare(a[0].clave) || b[0].f.localeCompare(a[0].f) || a[1] - b[1]).map((x) => x[0]);
})();
export const familiaDe = (id) => FAMILIAS.find((f) => f.vers.some((j) => j.id === id));
export function prepararJuegos(datos) { D = datos; banco(); }
export function jugar(el, j) {
  banco(); const G = motor(el, j);
  try { j.run(G); } catch (e) { console.error(e); G.fin(); }
  return G.promesa;
}
export const huecoTexto = (f) => f;
