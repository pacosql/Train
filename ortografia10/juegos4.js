// Ortografía10 — pestaña «Juegos», tanda del 12 de diciembre: versiones
// nuevas para iterar juego a juego (cada juego tiene su panel de versiones).
//  - tirasilabas, tirapizarra: tirachinas de izquierda a derecha con física
//    de verdad (Matter.js, en vendor/): estructuras que se derrumban, tiros
//    contados y rastro del tiro anterior. Se lanza una tilde; el material es
//    de escritorio (lápices, libros, reglas, gomas, tizas).
// Como en la tanda anterior, se toma la mecánica de los juegos famosos, nunca
// su nombre, sus personajes ni su aspecto.
import { explicarTilde, quitarTildes } from "./silabas.js";

const CSS = `
.jz.t4 canvas { position: absolute; left: 0; top: 0; pointer-events: none; }
.f-pizarra4 { background: radial-gradient(ellipse at 30% 20%, #2f5c4d, #1f4035) !important; }
.f-cuaderno4 { background: linear-gradient(90deg, transparent 0 30px, #f3a3a3 30px 32px, transparent 32px), linear-gradient(#cfe6f7 1px, transparent 1px) 0 0 / 20px 20px, linear-gradient(90deg, #cfe6f7 1px, transparent 1px) 0 0 / 20px 20px, #fffef8 !important; }
`;

let MP = null;
const cargaMatter = () => (MP = MP || new Promise((ok, ko) => {
  if (window.Matter) return ok(window.Matter);
  const s = document.createElement("script"); s.src = new URL("./vendor/matter.min.js", import.meta.url).href;
  s.onload = () => ok(window.Matter); s.onerror = ko; document.head.appendChild(s);
}));

const LIBROS = ["#e4572e", "#17bebb", "#76b041", "#8f5bd6", "#ff8fab"];
const TIZAS = ["#ffd6e0", "#bfe9ff", "#fff3b0", "#c9f2c7", "#e3d0ff"];
const TIL = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };

// Motor común de los tirachinas. cfg: { tema, ronda(api), toca(api, cuerpo), sinDiana(api), paso(api) }.
function tirachinas(G, M, K, cfg) {
  const { Engine, Bodies, Body, Composite, Events } = M, { sonido, clamp } = K;
  const { W, H } = G, SUE = H - 26, sx = Math.max(52, Math.round(W * 0.15)), sy = SUE - 92, R = 11, MAXP = 78, KV = 0.2, DT = 1000 / 120;
  const piz = cfg.tema === "pizarra";
  G.z.classList.add("jcolor", "t4", piz ? "f-pizarra4" : "f-cuaderno4"); G.ctl.innerHTML = ""; G.el.querySelector(".jregla").style.minHeight = "68px";
  const cv = document.createElement("canvas"), dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; G.z.appendChild(cv);
  const c = cv.getContext("2d");
  const eng = Engine.create(); eng.gravity.y = 1; eng.positionIterations = 10; eng.velocityIterations = 8;
  const fijos = [Bodies.rectangle(W / 2, SUE + 40, W * 4, 80, { isStatic: true, friction: 1 }), Bodies.rectangle(W + 40, H / 2 - 200, 80, H * 4, { isStatic: true }), Bodies.rectangle(-140, H / 2 - 200, 80, H * 4, { isStatic: true })];
  Composite.add(eng.world, fijos);
  let cuerpos = [], tiro = null, cargada = false, tildes = 0, pull = null, p0 = null, previa = [], rastro = [], rastroNuevo = [], chispas = [], colas = [], bloqueo = false, acc = 0;
  const api = { W, H, SUE, sx, sy, R, c, eng, get cuerpos() { return cuerpos; }, get tildes() { return tildes; }, cartel: null };
  // Cuerpo rectangular con su dibujo. tipo: libro, regla, goma, lapiz, tiza, madera, nota.
  api.caja = (x, y, w, h, tipo, o = {}) => {
    const b = Bodies.rectangle(x, y, w, h, { friction: 0.9, frictionStatic: 1.2, restitution: tipo === "goma" ? 0.35 : 0.05, density: tipo === "nota" ? 0.0012 : tipo === "regla" ? 0.0008 : 0.0016, isStatic: !!o.fijo, slop: 0.02 });
    b.o10 = { tipo, w, h, color: o.color, ...o }; Composite.add(eng.world, b); cuerpos.push(b); return b;
  };
  api.limpia = () => { cuerpos.forEach((b) => Composite.remove(eng.world, b)); cuerpos = []; if (tiro) Composite.remove(eng.world, tiro.b); tiro = null; rastro = []; rastroNuevo = []; previa = []; };
  api.carga = (n) => { tildes = n; cargada = n > 0; bloqueo = false; };
  api.bloquea = () => { bloqueo = true; };
  api.salpica = (x, y, color, n = 14) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 160; chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0.6 + Math.random() * 0.3, color }); } };
  api.empuja = (f = 0.02) => cuerpos.forEach((b) => { if (!b.isStatic) Body.applyForce(b, b.position, { x: (Math.random() - 0.3) * f * b.mass, y: -f * 1.6 * b.mass }); });
  const tiroOpc = { density: 0.005, restitution: 0.3, friction: 0.5, frictionAir: 0 };
  // Trayectoria prevista: se simula el mismo cuerpo en un motor vacío, así coincide con el tiro real.
  const simula = (x, y, vx, vy, largo) => {
    const e = Engine.create(); e.gravity.y = 1; const b = Bodies.circle(x, y, R, tiroOpc); Composite.add(e.world, b); Body.setVelocity(b, { x: vx, y: vy });
    const pts = []; let d = 0, ux = x, uy = y, sig = 16;
    for (let i = 0; i < 400 && d < largo; i++) { Engine.update(e, DT); d += Math.hypot(b.position.x - ux, b.position.y - uy); ux = b.position.x; uy = b.position.y; if (d >= sig) { pts.push([ux, uy]); sig += 16; } }
    return pts;
  };
  const recorta = (dx, dy) => { const L = Math.hypot(dx, dy); if (L > MAXP) { dx *= MAXP / L; dy *= MAXP / L; } return [dx, dy, Math.min(L, MAXP)]; };
  G.z.addEventListener("pointerdown", (e) => { if (!cargada || tiro || bloqueo || G.acabado) return; p0 = G.xy(e); pull = [0, 0]; try { G.z.setPointerCapture(e.pointerId); } catch {} });
  G.z.addEventListener("pointermove", (e) => {
    if (!p0) return; const p = G.xy(e); const [dx, dy, L] = recorta(p.x - p0.x, p.y - p0.y); pull = [dx, dy];
    previa = L < 14 ? [] : simula(sx + dx, sy + dy, -dx * KV, -dy * KV, 150);
  });
  const suelta = () => {
    if (!p0) return; p0 = null; const [dx, dy] = pull, L = Math.hypot(dx, dy); pull = null; previa = [];
    if (L < 14 || G.acabado) return;
    const b = Bodies.circle(sx + dx, sy + dy, R, tiroOpc); b.o10 = { tipo: "tilde" }; Composite.add(eng.world, b); Body.setVelocity(b, { x: -dx * KV, y: -dy * KV });
    tiro = { b, t: 0, quieto: 0, activo: true }; cargada = false; tildes--; rastroNuevo = []; sonido(300, 0.08);
  };
  G.z.addEventListener("pointerup", suelta); G.z.addEventListener("pointercancel", () => { p0 = null; pull = null; previa = []; });
  Events.on(eng, "collisionStart", (ev) => {
    for (const p of ev.pairs) {
      if (!tiro) return; const o = p.bodyA === tiro.b ? p.bodyB : p.bodyB === tiro.b ? p.bodyA : null; if (!o) continue;
      if (tiro.activo && o.o10 && o.o10.diana) colas.push(o); else if (tiro.b.speed > 3) sonido(180, 0.03, "square");
    }
  });
  const retira = () => { const t = tiro; tiro = null; if (!t) return; Composite.remove(eng.world, t.b); rastro = rastroNuevo; if (t.activo && !bloqueo) cfg.sinDiana(api); if (!bloqueo && tildes > 0) cargada = true; };
  api.finTiro = () => { if (tiro) tiro.activo = false; };

  // ---- dibujo
  const TINTA = piz ? "#ffffff" : "#1b2a6b", RAYA = piz ? "#23463b" : "#ffffff", BORDE = "#111";
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const tildeDib = (x, y, r, a = 1) => {
    c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fillStyle = TINTA; c.fill(); c.lineWidth = 2; c.strokeStyle = BORDE; c.stroke();
    c.beginPath(); c.moveTo(x - r * 0.3, y + r * 0.45); c.lineTo(x + r * 0.35, y - r * 0.5); c.lineWidth = r * 0.42; c.lineCap = "round"; c.strokeStyle = RAYA; c.stroke(); c.lineCap = "butt"; c.globalAlpha = 1;
  };
  api.tildeDib = tildeDib;
  const lapizLinea = (x1, y1, x2, y2) => { c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = 11; c.strokeStyle = BORDE; c.stroke(); c.lineWidth = 7; c.strokeStyle = "#ffc914"; c.stroke(); c.lineCap = "butt"; };
  const texto = (t, x, y, tam, color, fam = `"P10", system-ui, sans-serif`, peso = 800) => { c.font = `${peso} ${tam}px ${fam}`; c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y); };
  api.texto = texto;
  api.ancho = (t, tam, peso = 800) => { c.font = `${peso} ${tam}px "P10", system-ui, sans-serif`; return c.measureText(t).width; };
  const dibCuerpo = (b) => {
    const o = b.o10, w = o.w, h = o.h; c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); c.lineWidth = 2; c.strokeStyle = BORDE;
    if (o.tipo === "libro") { rr(-w / 2, -h / 2, w, h, 3); c.fillStyle = o.color; c.fill(); c.stroke(); c.fillStyle = "#fff"; c.fillRect(-w / 2 + 5, h / 2 - 7, w - 7, 5); c.strokeRect(-w / 2 + 5, h / 2 - 7, w - 7, 5); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-w / 2 + 6, -h / 2 + 4, w * 0.4, 3); }
    else if (o.tipo === "regla") { c.fillStyle = "#ffd84d"; c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 1; const largo = Math.max(w, h), hor = w >= h; for (let k = 6; k < largo - 2; k += 6) { c.beginPath(); if (hor) { c.moveTo(-w / 2 + k, -h / 2); c.lineTo(-w / 2 + k, -h / 2 + (k % 30 === 0 ? h * 0.7 : h * 0.4)); } else { c.moveTo(-w / 2, -h / 2 + k); c.lineTo(-w / 2 + (k % 30 === 0 ? w * 0.7 : w * 0.4), -h / 2 + k); } c.stroke(); } }
    else if (o.tipo === "goma") { rr(-w / 2, -h / 2, w, h, 4); c.fillStyle = "#58c7ff"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff9ecb"; c.fillRect(-w / 2, -h / 2, w / 2, h); c.restore(); rr(-w / 2, -h / 2, w, h, 4); c.stroke(); }
    else if (o.tipo === "lapiz") { c.fillStyle = "#ffc914"; c.fillRect(-w / 2, -h / 2 + 10, w, h - 18); c.strokeRect(-w / 2, -h / 2 + 10, w, h - 18); c.fillStyle = "#ff9ecb"; c.fillRect(-w / 2, h / 2 - 8, w, 8); c.strokeRect(-w / 2, h / 2 - 8, w, 8); c.beginPath(); c.moveTo(-w / 2, -h / 2 + 10); c.lineTo(0, -h / 2); c.lineTo(w / 2, -h / 2 + 10); c.closePath(); c.fillStyle = "#f0d2a8"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-2, -h / 2 + 4); c.lineTo(0, -h / 2); c.lineTo(2, -h / 2 + 4); c.fillStyle = BORDE; c.fill(); }
    else if (o.tipo === "tiza") { rr(-w / 2, -h / 2, w, h, 5); c.fillStyle = o.color; c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(-w / 2 + 5, -h / 2 + 4, w - 10, 3); }
    else if (o.tipo === "madera") { c.fillStyle = "#c99a5f"; c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 1; c.strokeStyle = "#8a5a2b"; const hor = w >= h; for (let k = 1; k < 3; k++) { c.beginPath(); if (hor) { c.moveTo(-w / 2 + 4, -h / 2 + (h * k) / 3); c.lineTo(w / 2 - 4, -h / 2 + (h * k) / 3); } else { c.moveTo(-w / 2 + (w * k) / 3, -h / 2 + 4); c.lineTo(-w / 2 + (w * k) / 3, h / 2 - 4); } c.stroke(); } }
    else if (o.tipo === "nota") {
      c.shadowColor = "rgba(0,0,0,.3)"; c.shadowOffsetY = 2; c.shadowBlur = 0; c.fillStyle = o.estado === "ok" ? "#7ed957" : o.estado === "mal" ? "#ff8a8a" : o.color || "#ffe600"; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = "transparent"; c.strokeRect(-w / 2, -h / 2, w, h);
      const tam = o.tam || 15; c.font = `800 ${tam}px "P10", system-ui, sans-serif`; const tw = c.measureText(o.txt).width, e = Math.min(1, (w - 8) / tw); c.save(); c.scale(e, 1);
      c.fillStyle = BORDE; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(o.txt, -tw / 2, 1);
      if (o.sub && !o.estado) { const a = c.measureText(o.txt.slice(0, o.sub[0])).width, l = c.measureText(o.txt.slice(o.sub[0], o.sub[1])).width; c.fillRect(-tw / 2 + a, tam * 0.55, l, 2.5); }
      if (o.estado === "mal") c.fillRect(-tw / 2 - 2, 0, tw + 4, 2);
      c.restore();
    }
    c.restore();
  };
  const dibuja = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    // mesa o repisa de la pizarra
    c.fillStyle = piz ? "#8a5a2b" : "#d9a066"; c.fillRect(0, SUE, W, H - SUE); c.fillStyle = BORDE; c.fillRect(0, SUE, W, 2); c.fillStyle = piz ? "#6e4520" : "#c58a4e"; c.fillRect(0, SUE + 9, W, 2);
    if (cfg.fondo) cfg.fondo(api);
    for (const [x, y] of rastro) { c.beginPath(); c.arc(x, y, 2, 0, 6.3); c.fillStyle = piz ? "rgba(255,255,255,.35)" : "rgba(27,42,107,.28)"; c.fill(); }
    for (const [x, y] of rastroNuevo) { c.beginPath(); c.arc(x, y, 2, 0, 6.3); c.fillStyle = piz ? "rgba(255,255,255,.6)" : "rgba(27,42,107,.5)"; c.fill(); }
    // tildes en espera
    for (let i = 0; i < tildes - (cargada ? 1 : 0); i++) tildeDib(sx - 26 - i * 19, SUE - 8, 7, 0.9);
    const px = pull ? sx + pull[0] : sx, py = pull ? sy + pull[1] : sy;
    // tirachinas: dos lápices en uve sobre un tercero
    lapizLinea(sx, SUE - 2, sx, sy + 34); lapizLinea(sx, sy + 34, sx + 13, sy - 4);
    const goma = (x) => { c.beginPath(); c.moveTo(x, sy - 2); c.lineTo(px, py); c.lineWidth = 3.5; c.strokeStyle = "#b3261e"; c.stroke(); };
    if (cargada) goma(sx + 13);
    if (cargada) tildeDib(px, py, R);
    lapizLinea(sx, sy + 34, sx - 13, sy - 4); if (cargada) goma(sx - 13);
    for (const x of [sx - 13, sx + 13]) { c.beginPath(); c.arc(x, sy - 5, 5, 0, 6.3); c.fillStyle = "#ff9ecb"; c.fill(); c.lineWidth = 2; c.strokeStyle = BORDE; c.stroke(); }
    previa.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, Math.max(1.6, 4 - i * 0.28), 0, 6.3); c.fillStyle = piz ? "#fff" : "#1b2a6b"; c.fill(); });
    cuerpos.forEach(dibCuerpo);
    if (tiro) { c.save(); c.translate(tiro.b.position.x, tiro.b.position.y); c.rotate(tiro.b.angle); tildeDib(0, 0, R); c.restore(); }
    for (const p of chispas) { c.globalAlpha = Math.min(1, p.t * 2); c.fillStyle = p.color; c.fillRect(p.x - 3, p.y - 3, 6, 6); } c.globalAlpha = 1;
    if (cfg.encima) cfg.encima(api);
  };
  G.loop((dt) => {
    acc += dt * 1000; let n = 0;
    while (acc >= DT && n < 8) {
      Engine.update(eng, DT); acc -= DT; n++;
      if (tiro) {
        const b = tiro.b; tiro.t += DT / 1000; if (rastroNuevo.length < 160 && Math.round(tiro.t * 120) % 5 === 0 && tiro.activo) rastroNuevo.push([b.position.x, b.position.y]);
        if (cfg.paso && tiro.activo && !bloqueo) cfg.paso(api, b);
        while (colas.length) { const o = colas.shift(); if (tiro && tiro.activo && !bloqueo) cfg.toca(api, o, b); }
        if (tiro) { tiro.quieto = b.speed < 0.25 ? tiro.quieto + DT / 1000 : 0; if (tiro.t > 5 || tiro.quieto > 0.5 || b.position.y > H + 60 || b.position.x < -60) retira(); }
      } else colas.length = 0;
    }
    if (acc > DT * 8) acc = 0;
    for (const p of chispas) { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; } chispas = chispas.filter((p) => p.t > 0);
    dibuja();
  });
  cfg.ronda(api);
  return api;
}

export function juegos4(K) {
  const { tp, hu, regla, sonido, rnd, pick, shuffle, clamp, escH } = K;
  if (typeof document !== "undefined" && !document.getElementById("j4css")) { const st = document.createElement("style"); st.id = "j4css"; st.textContent = CSS; document.head.appendChild(st); }
  const conFisica = (G, f) => { G.regla("Cargando…"); cargaMatter().then((M) => { if (!G.acabado && G.z.isConnected) f(M); }).catch(() => { G.regla("No se ha podido cargar el juego. Comprueba la conexión."); }); };
  // Palabra con tilde o sin ella, con límites de tamaño.
  const palabra = (conTilde, maxSil, maxLet, maxSilLet = 9) => {
    for (let q = 0; q < 600; q++) { const d = tp(); if (d.a.conTilde !== conTilde || d.a.silabas.length > maxSil || d.w.length > maxLet || d.a.hiato && !conTilde || d.a.silabas.some((s) => s.length > maxSilLet)) continue; return d; }
    return tp();
  };
  const rangoTonica = (d) => { const a = d.a.silabas.slice(0, d.a.tonica).join("").length; return [a, a + d.a.silabas[d.a.tonica].length]; };
  const acentua = (sil) => { const i = [...sil].findIndex((ch) => "aeo".includes(ch)); const k = i >= 0 ? i : [...sil].map((ch) => "iu".includes(ch)).lastIndexOf(true); return k < 0 ? sil : sil.slice(0, k) + TIL[sil[k]] + sil.slice(k + 1); };

  // Letras que caen (familia de «Encaja la letra»), con formas de recuperarse de un fallo.
  // modo "limpia": cada acierto en una columna quita un bloque de esa columna.
  // modo "lineas": las tres palabras completadas hacen línea y la línea quita un bloque de cada columna.
  const encajaRun = (modoV) => (G) => {
    const { W, H } = G, N = 3, cw = W / N, YB = H - 40, BL = 40, TOPE = 4, lineas = modoV === "lineas";
    const SIN = { á: "a", é: "e", í: "i", ó: "o", ú: "u" };
    const MODOS = ["TIL", "BV", "H", "GJ", "TIL", "LLY"]; let mi = -1, modo = "", vocal = "o", cols = [], pieza = null, enModo = 0, espera = 0, nLineas = 0;
    for (let c = 1; c < N; c++) { const l = G.spr("", "c-col", c * cw, 0); l.style.height = H + "px"; }
    const tope = G.spr("", "c-tope", 0, YB - TOPE * BL - 4); tope.style.width = W + "px";
    G.z.classList.add("jcolor", lineas ? "f-rayado" : "f-milimetrado");
    const apunta = (f, x, y) => { G.fallos.push(f); G.combo = 0; G.hud(); sonido(150, 0.15, "square"); G.z.classList.remove("jfallo"); void G.z.offsetWidth; G.z.classList.add("jfallo"); G.texto("fallo", x, y, "jtm"); };
    const conVocal = () => {
      for (let q = 0; q < 400; q++) {
        const d = tp(), w = d.w; if (w.length > 8) continue;
        let k = [...w].findIndex((ch) => SIN[ch]);
        if (k < 0) { const sl = d.a.silabas[d.a.tonica], vs = [...sl].map((ch, i) => (/[aeiou]/.test(ch) ? i : -1)).filter((i) => i >= 0); if (vs.length !== 1) continue; k = d.a.silabas.slice(0, d.a.tonica).join("").length + vs[0]; }
        const ok = w[k], base = SIN[ok] || ok; if (base !== vocal) continue;
        return { w, pre: w.slice(0, k), post: w.slice(k + 1), ok, ops: [base, TIL[base]], p: explicarTilde(w) };
      }
      return null;
    };
    const nueva = () => {
      if (modo === "TIL") return conVocal();
      let d = hu(modo); for (let q = 0; q < 60 && d.w.length > 8; q++) d = hu(modo);
      return { w: d.w, pre: d.pre, post: d.post, ok: d.ok, ops: d.ops, p: regla(d.c) };
    };
    const pinta = (c) => { const o = cols[c]; o.hecha = false; o.s.innerHTML = `${escH(o.d.pre)}<span class="jgap">_</span>${escH(o.d.post)}`; o.s.classList.remove("c-hecha"); };
    const pon = (c) => { let d = nueva(); for (let q = 0; q < 12 && d && cols.some((o, i) => i !== c && o.d && o.d.w === d.w); q++) d = nueva(); cols[c].d = d; pinta(c); };
    const NOM = { BV: "b y v", H: "la hache", GJ: "g y j", LLY: "ll e y" };
    const ronda = () => {
      mi++; modo = MODOS[mi % MODOS.length]; enModo = 0;
      if (modo === "TIL") { vocal = pick(["a", "e", "i", "o"]); if (!conVocal()) vocal = "o"; }
      for (let c = 0; c < N; c++) { if (!cols[c]) { const s = G.spr("", "c-ficha", c * cw + 4, YB); s.style.width = cw - 8 + "px"; cols[c] = { s, pila: [] }; } pon(c); }
      for (let q = 0; q < 10 && new Set(cols.map((o) => o.d.ok)).size < 2; q++) pon(rnd(N));
      const fin = lineas ? "Completa las tres para hacer línea" : "Cada acierto quita un bloque de su columna";
      G.regla(modo === "TIL" ? `Ronda de la «${vocal}», con tilde o sin ella. ${fin}` : `Ronda de ${NOM[modo]}. ${fin}`);
    };
    const libres = () => cols.map((o, i) => i).filter((i) => !cols[i].hecha);
    const suelta = () => {
      const lib = libres(); if (!lib.length) return;
      const d = cols[pick(lib)].d, letra = Math.random() < 0.7 ? d.ok : pick(d.ops);
      const usable = lib.some((i) => cols[i].d.ok === letra) ? letra : d.ok;
      const s = G.spr(usable === "" ? "sin h" : usable, "c-pieza" + (usable === "" ? " c-peq" : "") + (rnd(2) ? " c-azul" : ""));
      pieza = { s, letra: usable, c: pick(lib), y: -44, rapida: false }; s.w = 44; G.mueve(s, pieza.c * cw + cw / 2 - 22, -44);
    };
    const recoloca = (o, c) => o.pila.forEach((b, i) => G.mueve(b, c * cw + 4, YB - (i + 1) * BL));
    const quitaDe = (c, abajo) => { const o = cols[c]; if (!o.pila.length) return false; G.quita(abajo ? o.pila.shift() : o.pila.pop(), "jpum"); recoloca(o, c); return true; };
    const aterriza = () => {
      const p = pieza, c = p.c, o = cols[c], d = o.d; pieza = null; espera = 0.35;
      if (p.letra === d.ok) {
        p.s.remove(); o.s.textContent = d.w; o.s.classList.add("c-hecha"); o.hecha = true; G.bien(1, c * cw + cw / 2 - 10, YB - 30);
        if (!lineas) {
          if (quitaDe(c)) G.texto("Bloque fuera", c * cw + 6, YB - 70);
          enModo++; G.tras(420, () => { if (enModo >= 7) ronda(); else pon(c); });
        } else if (!libres().length) {
          nLineas++; espera = 1; G.puntos += 3; G.hud(); G.texto("¡Línea! +3", W / 2 - 50, YB - 80, "jtgrande"); sonido(880, 0.2);
          let quitados = 0; for (let i = 0; i < N; i++) if (quitaDe(i, true)) quitados++;
          if (quitados) G.texto(quitados === 1 ? "Un bloque menos" : `${quitados} bloques menos`, W / 2 - 60, 60);
          G.tras(700, () => { if (nLineas % 2 === 0) ronda(); else { for (let i = 0; i < N; i++) pon(i); for (let q = 0; q < 10 && new Set(cols.map((x) => x.d.ok)).size < 2; q++) pon(rnd(N)); } });
        }
      } else {
        const mal = d.pre + p.letra + d.post;
        apunta({ m: mal + (p.letra === "" ? " (sin h)" : ""), b: d.w, p: d.p }, c * cw + cw / 2 - 20, YB - 40 - o.pila.length * BL);
        p.s.className = "jsp c-bloque"; p.s.textContent = mal; p.s.style.width = cw - 8 + "px"; o.pila.push(p.s); recoloca(o, c);
        if (o.pila.length >= TOPE) return G.tras(500, () => G.fin());
      }
    };
    const mover = (c) => { c = clamp(c, 0, N - 1); if (pieza && !cols[c].hecha) { pieza.c = c; return true; } return false; };
    G.z.addEventListener("pointerdown", (e) => { if (!pieza) return; if (mover(Math.floor(G.xy(e).x / cw))) pieza.rapida = true; });
    G.teclas({ ArrowLeft: () => pieza && mover(pieza.c - 1), ArrowRight: () => pieza && mover(pieza.c + 1), ArrowDown: () => pieza && (pieza.rapida = true), " ": () => pieza && (pieza.rapida = true) });
    G.ctl.innerHTML = ""; ronda();
    G.loop((dt) => {
      if (!pieza) { espera -= dt; if (espera <= 0 && !G.acabado) suelta(); return; }
      const p = pieza, fin = YB - cols[p.c].pila.length * BL - 46;
      p.y += (p.rapida ? 950 : 42 + G.nivel * 8) * dt;
      const tx = p.c * cw + cw / 2 - 22, x = p.s.x == null ? tx : p.s.x + clamp(tx - p.s.x, -900 * dt, 900 * dt);
      if (p.y >= fin) { G.mueve(p.s, tx, fin); aterriza(); } else G.mueve(p.s, x, p.y);
    });
  };

  return [
    {
      id: "tirasilabas", nuevo: 4, color: true, f: "2026-12-12", vidas: 5, alto: 460, n: "Tirachinas de sílabas", mec: "Tirachinas de izquierda a derecha, con física", tema: "Si la palabra lleva tilde y en qué sílaba",
      desc: "El tirachinas está a la izquierda, hecho con lápices, y lanza tildes de tinta. A la derecha, la palabra aparece partida en sílabas, cada una sobre su pila de libros. Arriba ves la palabra con la sílaba fuerte subrayada. Si lleva tilde, dale a esa sílaba; si no lleva, encesta la tilde en la papelera. Tienes tres tildes por palabra y cuantas menos gastes, más puntos. Todo se cae de verdad: los libros se derrumban y los lápices estorban. La línea de puntos solo enseña el principio del tiro y queda dibujado el rastro del anterior para corregir la puntería.",
      ej: "Arriba, «camion» con «mion» subrayada. Es aguda y termina en n: lanzas la tilde a la sílaba «mion» y queda «mión».",
      novedad: "Rehecho de izquierda a derecha con física real: las pilas se derrumban, hay tres tildes por palabra, papelera para las que no llevan tilde y rastro del tiro anterior.",
      run(G) {
        conFisica(G, (M) => {
          let d, sil = [], hecha = false, n = 0, bx = 0, tiros = 3, arriba = null;
          const juzga = (api, k, x, y) => {
            if (hecha) return; hecha = true; api.finTiro(); api.bloquea();
            const lleva = d.a.conTilde, ok = lleva ? k === d.a.tonica : k === -1;
            if (ok) {
              const pts = api.tildes + 1; if (k >= 0) { sil[k].o10.txt = d.a.silabas[k]; sil[k].o10.estado = "ok"; }
              arriba = { txt: d.w, color: "#1e8e3e" }; api.salpica(x, y, k >= 0 ? "#1b2a6b" : "#58c7ff"); G.bien(pts, clamp(x - 10, 10, G.W - 50), y - 30);
              G.regla(lleva ? `¡Bien! ${explicarTilde(d.w)}` : `¡Bien! No lleva tilde. ${explicarTilde(d.w)}`); api.empuja(0.012);
              G.tras(1500, () => ronda(api));
            } else {
              if (k >= 0) sil[k].o10.estado = "mal";
              if (lleva) { sil[d.a.tonica].o10.txt = d.a.silabas[d.a.tonica]; sil[d.a.tonica].o10.estado = "ok"; }
              arriba = { txt: d.w, color: "#c62828" };
              const m = k === -2 ? "" : k === -1 ? quitarTildes(d.w) : d.a.silabas.map((s, i) => (i === k ? acentua(quitarTildes(s)) : quitarTildes(s))).join("");
              G.mal({ m: m === d.w ? "" : m, b: d.w, p: (k === -2 ? "Se acabaron las tildes. " : "") + explicarTilde(d.w) }, clamp(x - 10, 10, G.W - 50), y - 30);
              G.regla(explicarTilde(d.w));
              if (!G.acabado) G.tras(2600, () => ronda(api));
            }
          };
          const ronda = (api) => {
            api.limpia(); hecha = false; n++; const { W, SUE, sx } = api;
            const maxSil = W < 430 ? 3 : 4;
            d = Math.random() < 0.62 ? palabra(true, maxSil, 10, 5) : palabra(false, maxSil, 10, 5);
            const N = d.a.silabas.length, xa = Math.max(sx + 122, W * 0.44), col = (W - 10 - xa) / N; bx = sx + 66;
            // papelera para «no lleva tilde»
            api.caja(bx - 21, SUE - 17, 5, 34, "papelera", { fijo: true }); api.caja(bx + 21, SUE - 17, 5, 34, "papelera", { fijo: true });
            // estorbo: un lápiz de pie, cada vez más alto, y luego con una goma encima
            if (n >= 3) { const h = Math.min(110, 46 + n * 6); api.caja(xa - 16, SUE - h / 2, 10, h, "lapiz"); if (n >= 7) api.caja(xa - 16, SUE - h - 8, 26, 14, "goma"); }
            const alturas = n < 2 ? [1, 1, 1, 1] : shuffle([0, 1, 2, 3]).slice(0, N).map((a) => (n < 4 ? Math.min(a, 2) : a));
            sil = d.a.silabas.map((s, i) => {
              const cx = xa + col * (i + 0.5), bw = Math.min(col - 8, 46); let y = SUE;
              for (let k = 0; k < alturas[i]; k++) { api.caja(cx + (k % 2 ? 2 : -2), y - 11, bw, 22, "libro", { color: LIBROS[(i * 2 + k + n) % LIBROS.length] }); y -= 22; }
              const t = quitarTildes(s), w = clamp(api.ancho(t, 17) + 16, 34, col - 4);
              return api.caja(cx, y - 15, w, 30, "nota", { txt: t, tam: 17, diana: true, k: i });
            });
            arriba = null; tiros = 3; api.carga(3);
            G.regla(n === 1 ? "Arrastra hacia atrás y suelta. ¿Lleva tilde? A su sílaba. ¿No lleva? A la papelera" : "¿Lleva tilde? A su sílaba. ¿No lleva? A la papelera");
          };
          tirachinas(G, M, K, {
            tema: "cuaderno", ronda,
            toca: (api, o, b) => juzga(api, o.o10.k, b.position.x, b.position.y),
            paso: (api, b) => { if (Math.abs(b.position.x - bx) < 15 && b.position.y > api.SUE - 26) juzga(api, -1, bx, api.SUE - 30); },
            sinDiana: (api) => { if (hecha) return; if (api.tildes <= 0) juzga(api, -2, api.W / 2, 120); else G.texto("Sin tocar nada", api.W / 2 - 50, 120, "jtm"); },
            fondo: (api) => {
              const { c, SUE } = api;
              // papelera
              c.lineWidth = 2; c.strokeStyle = "#111"; c.fillStyle = "#58c7ff"; c.beginPath(); c.moveTo(bx - 24, SUE - 34); c.lineTo(bx + 24, SUE - 34); c.lineTo(bx + 19, SUE); c.lineTo(bx - 19, SUE); c.closePath(); c.fill(); c.stroke();
              c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(bx + k * 8, SUE - 34); c.lineTo(bx + k * 6.4, SUE); c.stroke(); }
              api.texto("sin tilde", bx, SUE + 14, 11, "#111", "system-ui, sans-serif", 700);
            },
            encima: (api) => {
              if (!d) return; const { c, W } = api, t = arriba ? arriba.txt : quitarTildes(d.w), tam = 28;
              c.font = `800 ${tam}px "P10", system-ui, sans-serif`; const tw = c.measureText(t).width, x0 = W / 2 - tw / 2;
              c.fillStyle = "rgba(255,255,255,.85)"; c.fillRect(x0 - 10, 8, tw + 20, 44);
              c.fillStyle = arriba ? arriba.color : "#111"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(t, x0, 28);
              if (!arriba) { const [a, z] = rangoTonica(d), ax = c.measureText(t.slice(0, a)).width, l = c.measureText(t.slice(a, z)).width; c.fillStyle = "#ffe600"; c.globalAlpha = 0.55; c.fillRect(x0 + ax - 2, 14, l + 4, 30); c.globalAlpha = 1; c.fillStyle = "#111"; c.fillText(t, x0, 28); c.fillRect(x0 + ax, 44, l, 3); }
            },
          });
        });
      },
    },
    {
      id: "tirapizarra", nuevo: 4, color: true, f: "2026-12-12", vidas: 4, alto: 460, n: "Tildes a la pizarra", mec: "Tirachinas de izquierda a derecha, con física", tema: "Qué palabras llevan tilde y cuáles no",
      desc: "El mismo tirachinas de lápices, ahora delante de una pizarra y con tildes de tiza. A la derecha hay una construcción de tizas, tablas y reglas con varias palabras apuntadas en notas; la sílaba fuerte va subrayada. A algunas les falta la tilde y otras están bien como están. Dale con la tilde solo a las que la necesitan: la palabra se corrige y se pone verde. Si le das a una que estaba bien, pierdes una vida. Las tildes están contadas y cada una que te sobre al terminar es un punto extra. Puedes derribar la construcción para abrirte camino: que una nota se caiga no cuenta, solo cuenta dónde pega la tilde.",
      ej: "En las notas, «arbol», «examen» y «camion». Lanzas una tilde a «arbol» y otra a «camion»; «examen» se queda como está.",
      novedad: "Otra forma de jugar con la misma física: varias palabras a la vez dentro de una construcción, y hay que decidir a cuáles les falta la tilde.",
      run(G) {
        conFisica(G, (M) => {
          let notas = [], n = 0, cerrada = false, total = 0;
          const pendientes = () => notas.filter((b) => b.o10.falta && !b.o10.hecha);
          const cierra = (api) => {
            if (cerrada) return; const pen = pendientes();
            if (!pen.length) { cerrada = true; api.bloquea(); const s = api.tildes; if (s > 0) { G.puntos += s; G.hud(); G.texto(`+${s} por ${s === 1 ? "tilde sin usar" : "tildes sin usar"}`, api.W / 2 - 80, 150); } G.nivel++; api.empuja(0.012); G.tras(1700, () => ronda(api)); }
            else if (api.tildes <= 0) {
              cerrada = true; api.bloquea(); pen.forEach((b) => { b.o10.txt = b.o10.d.w; b.o10.estado = "ok"; b.o10.hecha = true; }); const d = pen[0].o10.d;
              G.mal({ m: quitarTildes(d.w), b: d.w, p: "Te quedaste sin tildes. " + explicarTilde(d.w) }, api.W / 2 - 30, 150); G.regla(`Faltaba la tilde de «${d.w}». ${explicarTilde(d.w)}`);
              if (!G.acabado) G.tras(2800, () => ronda(api));
            }
          };
          const ronda = (api) => {
            api.limpia(); n++; cerrada = false; const { W, SUE, sx } = api;
            const N = W >= 430 ? 4 : 3, faltan = n < 3 ? 1 : 1 + rnd(Math.min(2, N - 1));
            const ds = []; const usadas = new Set();
            const saca = (f) => { for (let q = 0; q < 40; q++) { const d = f(); if (!usadas.has(d.w)) { usadas.add(d.w); return d; } } return f(); };
            for (let i = 0; i < N; i++) { const falta = i < faltan; const d = falta ? saca(() => palabra(true, 4, 8)) : saca(() => palabra(Math.random() < 0.3, 4, 8)); ds.push({ d, falta }); }
            const orden = shuffle(ds), xa = sx + 92, ancho = W - 8 - xa, plant = n < 2 ? 0 : (n + rnd(2)) % 3;
            const nota = (o, cx, base) => { const t = o.falta ? quitarTildes(o.d.w) : o.d.w, w = clamp(api.ancho(t, 14) + 16, 54, 82); return api.caja(cx, base - 13, w, 26, "nota", { txt: t, tam: 14, color: "#fff", diana: true, d: o.d, falta: o.falta, sub: rangoTonica(o.d) }); };
            const torre = (cx, k, w = 50) => { let y = SUE; for (let i = 0; i < k; i++) { api.caja(cx, y - 12, w - (i % 2) * 6, 24, i % 2 ? "madera" : "tiza", { color: TIZAS[(i + n + Math.round(cx)) % TIZAS.length] }); y -= 24; } return y; };
            notas = [];
            if (plant === 1 && N === 3) {
              // casa: dos lápices, una regla de tejado, una nota dentro y otra encima; al lado, una torre
              const x1 = xa + 10, x2 = x1 + 96, alto = 62;
              api.caja(x1, SUE - alto / 2, 10, alto, "lapiz"); api.caja(x2, SUE - alto / 2, 10, alto, "lapiz"); api.caja((x1 + x2) / 2, SUE - alto - 6, 122, 12, "regla");
              notas.push(nota(orden[0], (x1 + x2) / 2, SUE), nota(orden[1], (x1 + x2) / 2, SUE - alto - 12));
              const cx = Math.min(W - 48, x2 + 62); notas.push(nota(orden[2], cx, torre(cx, 2 + rnd(2), 56)));
            } else {
              const col = ancho / N, alt = plant === 2 ? [1, 2, 3, 4].slice(0, N) : shuffle([0, 1, 2, 3]).slice(0, N);
              orden.forEach((o, i) => { const cx = xa + col * (i + 0.5); notas.push(nota(o, cx, torre(cx, alt[i], Math.min(56, col - 10)))); });
              if (n >= 5) { const h = Math.min(96, 40 + n * 5); api.caja(xa - 4, SUE - h / 2, 10, h, "regla"); }
            }
            total = faltan + 2; api.carga(total);
            G.regla(n === 1 ? "Arrastra hacia atrás y suelta. Dale solo a la palabra a la que le falta la tilde" : "Dale solo a las palabras a las que les falta la tilde");
          };
          tirachinas(G, M, K, {
            tema: "pizarra", ronda,
            toca: (api, o, b) => {
              if (cerrada || o.o10.hecha) return; api.finTiro(); o.o10.hecha = true; const d = o.o10.d, x = clamp(b.position.x - 10, 10, G.W - 50), y = b.position.y - 30;
              if (o.o10.falta) { o.o10.txt = d.w; o.o10.estado = "ok"; api.salpica(b.position.x, b.position.y, "#fff"); G.bien(2, x, y); G.regla(`¡Bien! ${explicarTilde(d.w)}`); }
              else { o.o10.estado = "mal"; G.mal({ m: "", b: d.w, p: `«${d.w}» estaba bien escrita y le diste. ${explicarTilde(d.w)}` }, x, y); G.regla(`«${d.w}» estaba bien. ${explicarTilde(d.w)}`); }
              if (!G.acabado) G.tras(500, () => cierra(api));
            },
            sinDiana: (api) => cierra(api),
            encima: (api) => { api.texto(`Faltan ${pendientes().length}`, api.W - 44, 18, 13, "#fff", "system-ui, sans-serif", 700); },
          });
        });
      },
    },
    {
      id: "encaja3", nuevo: 4, color: true, f: "2026-12-12", vidas: 0, n: "Encaja la letra: líneas", mec: "Letras que caen y líneas que limpian", tema: "Tilde en la vocal fuerte, b y v, g y j, ll e y, la hache",
      desc: "Cae una letra y abajo hay tres palabras con un hueco. Toca la columna de la palabra donde encaja. Las palabras completadas se quedan en amarillo y, cuando están las tres, haces línea: tres puntos extra y desaparece un bloque de cada columna. Un fallo deja un bloque, pero con cada línea recuperas terreno, así que siempre puedes remontar. Pierdes si una pila llega a la línea roja.",
      ej: "Has completado «camión» y «carro»; cae una «o» y la llevas a «t_ro»: línea, tres puntos y un bloque menos en cada columna.",
      novedad: "Ahora un fallo se puede recuperar: al completar las tres palabras se hace línea y la línea quita un bloque de cada columna.",
      run: encajaRun("lineas"),
    },
    {
      id: "encaja2", nuevo: 4, color: true, f: "2026-12-12", vidas: 0, n: "Encaja la letra: cada acierto limpia", mec: "Letras que caen y aciertos que limpian", tema: "Tilde en la vocal fuerte, b y v, g y j, ll e y, la hache",
      desc: "Cae una letra y abajo hay tres palabras con un hueco. Toca la columna de la palabra donde encaja. Si fallas, la letra se queda como bloque en esa columna; pero cada acierto en una columna con bloques quita el de arriba. Para remontar hay que acertar justo donde fallaste. Pierdes si una pila llega a la línea roja.",
      ej: "Tienes dos bloques en la columna de «cami_n». Cae «ó», la llevas ahí: la palabra se completa y desaparece un bloque.",
      novedad: "Ahora un fallo se puede recuperar: cada acierto quita un bloque de su columna (antes hacían falta cinco aciertos seguidos).",
      run: encajaRun("limpia"),
    },
  ];
}
