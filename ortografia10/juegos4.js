// Ortografía10 — pestaña «Juegos», tanda del 12 de diciembre: versiones
// nuevas para iterar juego a juego (cada juego tiene su panel de versiones).
//  - tirasilabas, tirapizarra: tirachinas de izquierda a derecha con física
//    de verdad (Matter.js, en vendor/): estructuras que se derrumban, tiros
//    contados y rastro del tiro anterior. Se lanza una tilde; el material es
//    de escritorio (lápices, libros, reglas, gomas, tizas).
// Como en la tanda anterior, se toma la mecánica de los juegos famosos, nunca
// su nombre, sus personajes ni su aspecto.
import { explicarTilde, quitarTildes, analizar, silabear } from "./silabas.js";
import { FRASES_CORTAS, FRASES_TILDE, TERCERA, TILDE_MAL } from "./frases4.js";

const CSS = `
.jz.t4 canvas { position: absolute; left: 0; top: 0; pointer-events: none; }
.f-pizarra4 { background: radial-gradient(ellipse at 30% 20%, #2f5c4d, #1f4035) !important; }
.v5cab { border: 2px solid #000; border-bottom: 0; background: #fff; }
.v5top { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 6px 10px; background: #111; color: #fff; font-family: "P10", var(--sans); font-weight: 800; font-size: 16px; }
.v5top > span { display: inline-flex; align-items: center; gap: 5px; transform-origin: 50% 50%; }
.v5vid small { font: inherit; margin-right: 2px; }
.v5pts { opacity: .8; }
.v5vid i { width: 15px; height: 15px; background: #3ddc84; border: 2px solid #fff; border-radius: 50% !important; display: inline-block; }
.v5vid i.v5no { background: transparent; border-style: dashed; opacity: .6; }
.v5vid i.v5pierde { animation: v5pierde .7s ease; }
@keyframes v5pierde { 0% { background: #3ddc84; transform: scale(2.2); } 30% { transform: scale(1.4) translateX(-4px); } 50% { transform: scale(1.4) translateX(4px); } 100% { transform: none; } }
.v5pop { animation: v5pop .6s ease; }
@keyframes v5pop { 0% { transform: scale(1); } 30% { transform: scale(1.45); color: #ffe600; } 100% { transform: scale(1); } }
.v5frase { min-height: 62px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px 12px; font-size: 18px; font-weight: 700; line-height: 1.25; border-top: 2px solid #000; border-bottom: 2px solid #000; }
.v5frase div, .v5frase { text-wrap: balance; }
.v5frase small { display: block; font-size: inherit; font-weight: 700; }
.v5frase mark { background: #ffe600; color: #000; padding: 0 4px; font-family: "P10", var(--sans); font-weight: 800; }
.v5frase.v5ok mark { background: #fff; } .v5frase.v5mal mark { background: #fff; }
.v5frase .v5exp { font-size: 13px; font-weight: 600; line-height: 1.25; }
.v5frase u { text-decoration: none; border-bottom: 3px solid #000; }
.v5frase.v5ok { background: #7ed957; } .v5frase.v5mal { background: #ff8a8a; }
.v5frase.v5pop { animation: v5fr .5s ease; }
@keyframes v5fr { 0% { transform: scale(1); } 35% { transform: scale(1.04); } 100% { transform: scale(1); } }
.f5fila { position: absolute; left: 6px; height: 36px; line-height: 32px; text-align: center; border: 2px solid #111; font-weight: 700; font-size: 17px; cursor: pointer; transition: transform .22s ease; box-shadow: 0 2px 0 rgba(0,0,0,.25); white-space: nowrap; overflow: hidden; }
.f5fila.f5fr { font-size: 14px; }
.f5fila.f5blo { height: 34px; line-height: 30px; font-size: 16px; overflow: hidden; } .f5fila.f5blo.f5fr { font-size: 12.5px; }
.f5fila.f5ok { background: #7ed957 !important; } .f5fila.f5mal { animation: f5mal .5s ease; }
@keyframes f5mal { 0%, 100% { background: #ff8a8a; } 25% { margin-left: -6px; } 75% { margin-left: 6px; } }
.f5pieza { position: absolute; min-width: 46px; height: 46px; padding: 0 10px; display: grid; place-items: center; background: #ffe600; border: 2px solid #111; font-family: "P10", var(--sans); font-weight: 800; font-size: 24px; z-index: 4; box-shadow: 2px 3px 0 rgba(0,0,0,.25); pointer-events: none; white-space: nowrap; }
.f5pieza.f5larga { font-size: 17px; }
.f5tope { position: absolute; left: 0; right: 0; height: 0; border-top: 2px dashed #e02020; }
.r6lad { position: absolute; height: 24px; border: 2px solid #111; font-weight: 700; font-size: 13px; line-height: 20px; text-align: center; white-space: nowrap; overflow: hidden; box-shadow: inset 0 -4px 0 rgba(0,0,0,.14); }
.r6lad.r6duro { background-image: repeating-linear-gradient(45deg, rgba(0,0,0,.18) 0 4px, transparent 4px 8px) !important; }
.r6lad.r6abc { font-family: "P10", var(--sans); font-weight: 800; letter-spacing: .12em; background-image: repeating-linear-gradient(transparent 0 5px, rgba(0,0,0,.1) 5px 6px) !important; }
.r6lad.r6vel { background: #111 !important; color: #fff; font-size: 12px; }
.r6zona { height: 104px; border: 2px dashed #111; border-top: 0; display: grid; place-items: center; font-size: 14px; font-weight: 700; color: #111; background: repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 12px, transparent 12px 24px); touch-action: none; user-select: none; -webkit-user-select: none; }
.r6pala { position: absolute; height: 14px; background: #3ddc84; border: 2px solid #111; border-radius: 7px !important; z-index: 3; transition: background .15s, width .2s; }
.r6pala.r6mal { background: #ff5a5f; } .r6pala.r6bien { background: #b6ff3d; }
.r6cap { position: absolute; padding: 4px 9px; border: 2px solid #111; background: #fff; font-weight: 800; font-size: 15px; z-index: 3; border-radius: 12px !important; white-space: nowrap; box-shadow: 1px 2px 0 rgba(0,0,0,.3); }
.r6cap.r6pot { background: #111; color: #fff; font-size: 12px; }
.r14velo { position: absolute; inset: 0; z-index: 9; background: rgba(255,255,255,.72); backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px); display: flex; align-items: flex-start; justify-content: center; padding: 9% 18px 18px; }
.r14cartel { width: 100%; max-width: 320px; background: #fff; border: 3px solid #111; border-radius: 14px !important; box-shadow: 5px 5px 0 #111; padding: 18px 18px 16px; text-align: center; font-size: 19px; line-height: 1.3; font-weight: 700; }
.r14cartel p { margin: 0 0 10px; } .r14cartel small { display: block; font-size: 14px; font-weight: 800; margin-bottom: 10px; }
.r14cartel .r14ok { background: #b6ff3d; padding: 0 1px; } .r14cartel .r14no { background: #ffb3b5; padding: 0 1px; }
.r14cartel s { text-decoration-thickness: 2px; } .r14cartel .r14pal { font-size: 26px; font-weight: 800; } .r14cartel .r14fr { font-size: 16px; font-weight: 500; } .r14cartel .r14fr b { background: #b6ff3d; padding: 0 3px; }
.r14barra { height: 12px; border: 2px solid #111; border-radius: 7px !important; overflow: hidden; margin-top: 6px; background: #fff; } .r14barra i { display: block; height: 100%; width: 100%; background: #3ddc84; transform-origin: 0 50%; animation: r14vacia linear forwards; } @keyframes r14vacia { to { transform: scaleX(0); } } .r14mal .r14barra i { background: #ff5a5f; }
.mt-met { position: absolute; padding: 6px 11px; border: 2px solid #111; border-radius: 16px 16px 16px 4px !important; font-weight: 800; font-size: 16px; white-space: nowrap; z-index: 3; box-shadow: 2px 3px 0 rgba(0,0,0,.25); }
.mt-met::before { content: ""; position: absolute; left: 8px; bottom: 100%; width: 3px; height: 26px; background: linear-gradient(transparent, rgba(27,42,107,.55)); }
.mt-lib { position: absolute; width: 74px; height: 30px; border: 2px solid #111; border-radius: 3px 3px 0 0 !important; background: repeating-linear-gradient(90deg, #111 0 2px, transparent 2px 9px) 0 0 / 100% 7px no-repeat, var(--c, #58c7ff); z-index: 2; }
.mt-lib.mt-rota { background: #bbb; opacity: .55; rotate: 4deg; }
.mt-lib.mt-rota::after { content: ""; position: absolute; left: 18px; top: 6px; width: 34px; height: 18px; border-radius: 50% !important; background: #111; }
.mt-exp { position: absolute; width: 124px; height: 124px; border-radius: 50% !important; pointer-events: none; z-index: 4; background: radial-gradient(circle, #fff 0 18%, #ff9ecb 19% 46%, rgba(255,158,203,.35) 47% 100%); border: 3px dashed #e0559a; animation: mtexp .5s ease-out forwards; }
@keyframes mtexp { 0% { transform: scale(.15); opacity: 1; } 55% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.05); opacity: 0; } }
.mt-suelo { position: absolute; left: 0; right: 0; bottom: 0; height: 8px; background: #c99a5f; border-top: 2px solid #111; }
.pg-bola { position: absolute; display: grid; place-items: center; border: 2px solid #111; font-weight: 800; white-space: nowrap; z-index: 3; box-shadow: inset -6px -8px 0 rgba(0,0,0,.12); }
.pg-bola.pg-g { border-radius: 50% !important; font-size: 15px; }
.pg-bola.pg-p { border-radius: 20px !important; font-size: 15px; padding: 0 10px; height: 36px; }
.pg-bola.pg-ok { background: #9dff6a !important; opacity: .8; }
.pg-arp { position: absolute; width: 4px; background: repeating-linear-gradient(#1b2a6b 0 8px, #58c7ff 8px 12px); z-index: 2; }
.pg-arp::before { content: ""; position: absolute; left: -5px; top: -8px; border: 7px solid transparent; border-bottom-color: #1b2a6b; border-top: 0; }
.nv-pal { position: absolute; padding: 6px 10px; border: 2px solid #111; font-weight: 800; font-size: 16px; white-space: nowrap; z-index: 3; border-radius: 6px !important; box-shadow: 2px 3px 0 rgba(0,0,0,.25); }
.nv-pal.nv-toc { filter: brightness(.7); }
.nv-pal.nv-nueva { opacity: .5; border-style: dashed; }
.nv-cola { width: 100%; } .nv-cola .nv-f1 { font-size: 18px; } .nv-cola .nv-f2 { font-size: 13px; font-weight: 600; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .nv-cola .nv-f2 + .nv-f2 { opacity: .6; }
.nv-pal i { position: absolute; left: 4px; right: 4px; bottom: 2px; height: 3px; background: #111; transform-origin: 0 50%; }
.m3arma svg { width: 32px; height: 76px; display: block; }
.nv-armas { display: flex; flex-wrap: wrap; gap: 6px; align-items: flex-end; justify-content: center; padding: 8px 2px 2px; font-size: 13px; font-weight: 700; }
.nv-armas span { flex: 0 0 100%; text-align: center; }
.nv-armas button { background: #fff; color: #000; border: 2px solid #000; padding: 4px 5px; display: flex; flex-direction: column; align-items: center; gap: 2px; font: inherit; font-size: 11px; cursor: pointer; min-width: 62px; }
.nv-armas button.on { background: #ffe600; }
.nv-armas svg { width: 24px; height: 57px; display: block; }
.nv-letras { display: flex; gap: 12px; justify-content: center; padding: 8px 0 0; min-height: 58px; }
.nv-letras button { min-width: 96px; font-family: "P10", var(--sans); font-weight: 800; font-size: 22px; border: 2px solid #000; background: #fff; color: #000; padding: 8px 14px; cursor: pointer; }
.nv-letras button.on { background: #ffe600; }
.nv-pal.nv-g { font-size: 20px; } .nv-pal u { text-decoration: none; border-bottom: 3px solid #111; }
.nv-pal.nv-ok { background: #7ed957 !important; } .nv-pal.nv-mal { background: #ff8a8a !important; }
.nv-cel span { display: inline-block; width: 22px; text-align: center; }
.nv-ltiro { position: absolute; font-family: "P10", var(--sans); font-weight: 800; font-size: 17px; line-height: 1; color: #1b2a6b; z-index: 2; }
.nv-guia { position: absolute; width: 0; border-left: 2px dashed rgba(0,0,0,.35); z-index: 1; }
.m6aviso { animation: m6av .18s linear infinite; outline: 3px solid #e02020; z-index: 5; } @keyframes m6av { 0% { margin-left: -2px; } 50% { margin-left: 2px; } 100% { margin-left: -2px; } }
.m6baja { outline: 3px solid #e02020; z-index: 5; }
.nv-tiro { position: absolute; width: 4px; height: 12px; background: #1b2a6b; border-radius: 2px !important; z-index: 2; }
.t4no { position: absolute; right: 8px; top: 8px; z-index: 5; font: 800 15px "P10", system-ui, sans-serif; background: #fff; color: #111; border: 2px solid #111; padding: 8px 12px; box-shadow: 2px 3px 0 rgba(0,0,0,.3); cursor: pointer; }
.t4no:disabled { opacity: .45; }
.m6pic { outline: 3px solid #111; outline-offset: 2px; rotate: -6deg; z-index: 4; }
.m4halo { width: 60px; height: 92px; border: 3px dashed #58c7ff; border-radius: 30px !important; z-index: 2; pointer-events: none; }
.m4goma { width: 28px; height: 18px; border: 2px solid #111; border-radius: 4px !important; background: linear-gradient(90deg, #ff9ecb 0 50%, #58c7ff 50%); z-index: 3; box-shadow: 0 0 0 3px rgba(255,255,255,.8); }
.f-cuaderno4 { background: linear-gradient(90deg, transparent 0 30px, #f3a3a3 30px 32px, transparent 32px), linear-gradient(#cfe6f7 1px, transparent 1px) 0 0 / 20px 20px, linear-gradient(90deg, #cfe6f7 1px, transparent 1px) 0 0 / 20px 20px, #fffef8 !important; }
`;

// Marco de juego: pantalla, puntos y vidas en una cabecera pegada al campo, y debajo una franja para la frase.
// Sustituye al marcador y a la línea de regla de siempre. Lo que cambia se mueve para que se note.
// Todo texto de la franja es una oración: se cierra siempre con punto (también la línea pequeña de arriba), salvo que ya acabe en . ! ? o …
const conPunto = (h) => { h = h.replace(/([^\s.!?…:>])(\s*<\/small>)/g, "$1.$2"); const t = h.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim(); return t && !/[.!?…]$/.test(t) ? h + "." : h; };
export function marcoJuego(G, alto) {
  const pop = (el) => { el.classList.remove("v5pop"); void el.offsetWidth; el.classList.add("v5pop"); };
  G.el.querySelector(".jhud").style.display = "none"; G.el.querySelector(".jregla").style.display = "none";
  const cab = document.createElement("div"); cab.className = "v5cab"; cab.innerHTML = `<div class="v5top"><span class="v5pant">Pantalla 1</span><span class="v5pts">0 puntos</span><span class="v5vid"><small>Vidas</small><i></i><i></i><i></i></span></div><div class="v5frase"></div>`;
  G.el.insertBefore(cab, G.z); G.z.style.borderTop = "0";
  if (alto) { const f = cab.querySelector(".v5frase"); f.style.height = alto + "px"; f.style.overflow = "hidden"; }
  if (!G.conVidas) cab.querySelector(".v5vid").style.visibility = "hidden";
  let vidasAntes = G.vidas, ptsAntes = 0; const hud0 = G.hud;
  G.hud = () => {
    hud0(); const pts = cab.querySelector(".v5pts"); pts.textContent = `${G.puntos} ${G.puntos === 1 ? "punto" : "puntos"}`; if (G.puntos !== ptsAntes) { ptsAntes = G.puntos; pop(pts); }
    const is = [...cab.querySelectorAll(".v5vid i")]; is.forEach((e, k) => e.classList.toggle("v5no", k >= G.vidas));
    if (G.vidas < vidasAntes) { const e = is[G.vidas]; if (e) { e.classList.remove("v5pierde"); void e.offsetWidth; e.classList.add("v5pierde"); } pop(cab.querySelector(".v5vid")); } vidasAntes = G.vidas;
  };
  G.hud();
  return {
    cab, pop,
    ponFrase: (html, cls = "") => { const f = cab.querySelector(".v5frase"); f.innerHTML = `<div>${conPunto(html)}</div>`; f.className = "v5frase " + cls; if (cls) pop(f); },
    ponPantalla: (n, txt) => { const e = cab.querySelector(".v5pant"); e.textContent = txt || `Pantalla ${n}`; if (n > 1) pop(e); },
  };
}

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
  const { W, H } = G, SUE = H - 26, sx = Math.max(52, Math.round(W * 0.15)), sy = SUE - 92, R = 11, MAXP = 78, KV = cfg.kv || 0.2, DT = 1000 / 120;
  const piz = cfg.tema === "pizarra";
  G.z.classList.add("jcolor", "t4", piz ? "f-pizarra4" : "f-cuaderno4"); G.ctl.innerHTML = ""; G.el.querySelector(".jregla").style.minHeight = "68px"; if (cfg.antes) cfg.antes();
  const cv = document.createElement("canvas"), dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; G.z.appendChild(cv);
  const c = cv.getContext("2d");
  const eng = Engine.create(); eng.gravity.y = 1; eng.positionIterations = 10; eng.velocityIterations = 8;
  const fijos = [Bodies.rectangle(W / 2, SUE + 40, W * 4, 80, { isStatic: true, friction: 1 }), Bodies.rectangle(W + 40, H / 2 - 200, 80, H * 4, { isStatic: true }), Bodies.rectangle(-140, H / 2 - 200, 80, H * 4, { isStatic: true })];
  Composite.add(eng.world, cfg.sinPared ? [fijos[0], fijos[2]] : fijos);
  let cuerpos = [], tiro = null, cargada = false, tildes = 0, pull = null, p0 = null, previa = [], rastro = [], rastroNuevo = [], chispas = [], colas = [], bloqueo = false, acc = 0;
  const api = { W, H, SUE, sx, sy, R, c, eng, get cuerpos() { return cuerpos; }, get tildes() { return tildes; }, get cargada() { return cargada; }, cartel: null };
  // Cuerpo rectangular con su dibujo. tipo: libro, regla, goma, lapiz, tiza, madera, nota.
  api.caja = (x, y, w, h, tipo, o = {}) => {
    const b = Bodies.rectangle(x, y, w, h, { friction: 0.9, frictionStatic: 1.2, restitution: tipo === "goma" ? 0.35 : 0.05, density: tipo === "nota" ? 0.0012 : tipo === "regla" ? 0.0008 : 0.0016, isStatic: !!o.fijo, slop: 0.02 });
    b.o10 = { tipo, w, h, color: o.color, ...o }; Composite.add(eng.world, b); cuerpos.push(b); return b;
  };
  api.limpia = () => { cuerpos.forEach((b) => Composite.remove(eng.world, b)); cuerpos = []; if (tiro) Composite.remove(eng.world, tiro.b); tiro = null; rastro = []; rastroNuevo = []; previa = []; };
  api.carga = (n) => { tildes = n; cargada = n > 0; bloqueo = false; };
  api.bloquea = () => { bloqueo = true; };
  api.viento = (v) => { eng.gravity.x = v; };
  api.gasta = () => { if (tildes > 0) tildes--; cargada = false; };
  api.salpica = (x, y, color, n = 14) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 160; chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0.6 + Math.random() * 0.3, color }); } };
  api.empuja = (f = 0.02) => cuerpos.forEach((b) => { if (!b.isStatic) Body.applyForce(b, b.position, { x: (Math.random() - 0.3) * f * b.mass, y: -f * 1.6 * b.mass }); });
  const tiroOpc = { density: 0.005, restitution: 0.3, friction: 0.5, frictionAir: 0 };
  // Trayectoria prevista: se simula el mismo cuerpo en un motor vacío, así coincide con el tiro real.
  const simula = (x, y, vx, vy, largo) => {
    const e = Engine.create(); e.gravity.y = 1; e.gravity.x = eng.gravity.x; const b = Bodies.circle(x, y, R, tiroOpc); Composite.add(e.world, b); Body.setVelocity(b, { x: vx, y: vy });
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
    if (o.tipo === "libro") {
      // Libro tumbado visto de canto: tapa de color, lomo curvo con dos nervios a la izquierda y el corte blanco de las hojas a la derecha.
      rr(-w / 2, -h / 2, w, h, 3); c.fillStyle = o.color; c.fill(); c.stroke();
      const hx = -w / 2 + 9, hw = w - 9; c.fillStyle = "#fff"; c.fillRect(hx, -h / 2 + 4, hw, h - 8); c.lineWidth = 1; c.strokeStyle = "#111";
      for (let k = 1; k < 4; k++) { const yy = -h / 2 + 4 + ((h - 8) * k) / 4; c.beginPath(); c.moveTo(hx + 2, yy); c.lineTo(w / 2 - 1, yy); c.stroke(); }
      c.lineWidth = 2; c.strokeStyle = BORDE; c.strokeRect(hx, -h / 2 + 4, hw, h - 8);
      c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(-w / 2 + 3, -h / 2 + 1, 2, h - 2); c.fillRect(-w / 2 + 6, -h / 2 + 1, 1.5, h - 2);
    }
    else if (o.tipo === "libro2") {
      // Libro tumbado visto por el lomo: tela de color con sombra de volumen, las tapas asomando arriba y abajo, nervios dorados y el título en dorado.
      const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.3, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.35)");
      rr(-w / 2, -h / 2, w, h, 4); c.fillStyle = o.color; c.fill(); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "#111"; c.stroke();
      c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(-w / 2 + 1, -h / 2 + 2.5, w - 2, 0.8); c.fillRect(-w / 2 + 1, h / 2 - 3.3, w - 2, 0.8);
      c.fillStyle = "#e8c15a"; for (const x of [-w / 2 + 7, -w / 2 + 10.5, w / 2 - 12, w / 2 - 8.5]) c.fillRect(x, -h / 2 + 1, 1.5, h - 2);
      const tw = w - 38; if (tw > 8) { c.fillRect(-tw / 2, -2.6, tw, 1.8); c.fillRect(-tw / 2 + tw * 0.15, 1.2, tw * 0.7, 1.3); }
    }
    else if (o.tipo === "regla") { c.fillStyle = "#ffd84d"; c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 1; const largo = Math.max(w, h), hor = w >= h; for (let k = 6; k < largo - 2; k += 6) { c.beginPath(); if (hor) { c.moveTo(-w / 2 + k, -h / 2); c.lineTo(-w / 2 + k, -h / 2 + (k % 30 === 0 ? h * 0.7 : h * 0.4)); } else { c.moveTo(-w / 2, -h / 2 + k); c.lineTo(-w / 2 + (k % 30 === 0 ? w * 0.7 : w * 0.4), -h / 2 + k); } c.stroke(); } }
    else if (o.tipo === "goma") {
      // Goma de borrar de las de siempre: cuerpo rosa, faja de cartón azul en el centro con la palabra «goma» y una esquina gastada.
      rr(-w / 2, -h / 2, w, h, 5); c.fillStyle = "#ff9ecb"; c.fill(); c.stroke();
      c.fillStyle = "#fff"; c.beginPath(); c.moveTo(w / 2 - 9, -h / 2 + 1); c.lineTo(w / 2 - 1, -h / 2 + 1); c.lineTo(w / 2 - 1, -h / 2 + 9); c.closePath(); c.fill();
      c.fillStyle = "#1f4fd8"; c.fillRect(-w / 2 + 5, -h / 2, w - 16, h); c.strokeRect(-w / 2 + 5, -h / 2, w - 16, h);
      c.fillStyle = "#fff"; c.font = "800 10px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("goma", -3, 0.5);
    }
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
    if (!cfg.sinCola) for (let i = 0; i < tildes - (cargada ? 1 : 0); i++) tildeDib(sx - 26 - i * 19, SUE - 8, 7, 0.9);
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
  const { tp, hu, bm, parDe, fr, fFr, frasesCortas, frasePalabra, existe, fBM, regla, sonido, rnd, pick, shuffle, clamp, escH } = K;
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

  // Marcianos con lápiz (familia de «Marcianos»). El lápiz es amarillo y las palabras nunca lo son.
  // punteria = false: tocas la palabra y el lápiz dispara desde donde está, sin moverse.
  // punteria = true: arrastras para mover el lápiz y al soltar dispara recto hacia arriba.
  const NOTAS = ["#bfe9ff", "#ffd6e0", "#c9f2c7", "#e3d0ff"];
  const FAMS = [["H", "la hache"], ["BV", "b y v"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"], ["LET", "c, z, s y x"]];
  // op.marco: pantalla, puntos y vidas dentro del juego; el toque dispara justo donde tocas; tres disparos a la vez; premio por rapidez.
  // op.picado: de vez en cuando una palabra se lanza en picado hacia el lápiz: si está mal escrita, dispárale; si está bien, apártate.
  const marcianosRun = (punteria, op = {}) => (G) => {
    const mk = op.marco ? marcoJuego(G, 44) : null; let pend = false, t0 = 0, m0 = 0, base = "", vuelve = 0, accP = 0;
    const franja = (html, cls, seg) => { if (!mk) return; mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; };
    const { W, H, z } = G, CY = H - 84; let ola = [], fx = 0, fy = 40, dir = 1, balas = [], bombas = [], n = 0, cx = W / 2, tx = W / 2, accB = 0, accN = 0, accG = 0, pausa = 0, f0 = 0, v0 = 0, estrella = null, goma = null, escudo = 0, dedo = false;
    z.className = "jz jcolor f-cuadricula"; z.style.setProperty("--tinta", "#555"); z.style.setProperty("--ct", "#111");
    const canon = G.spr("", "m3arma a-lapiz", cx - 16, CY); canon.h = 76; const suelo = G.spr("", "m3suelo", 0, H - 5); suelo.style.width = W + "px";
    const halo = G.spr("", "m4halo", 0, 0); halo.style.display = "none";
    let reglas = [];
    const ponReglas = () => { if (punteria) return; reglas.forEach((s) => s.remove()); reglas = [W * 0.22, W * 0.78].map((x) => { const s = G.spr("", "m3regla", x - 36, CY - 26); s.hp = 3; return s; }); };
    const corta = (fam, max) => { let d = bm(fam); for (let q = 0; q < 30 && d.txt.length > max; q++) d = bm(fam); return d; };
    const viste = (o) => { const s = o.s; s.className = `jsp m3b b-posit${o.oro ? " jdor" : ""}${o.tocada ? " japuntado" : ""}`; s.style.background = NOTAS[(o.f + o.c) % NOTAS.length]; if (punteria) s.style.cursor = "default"; };
    const medir = () => { const cols = 3, cw = W / cols; ola.forEach((o) => { o.s.style.fontSize = ""; o.s.w = o.s.offsetWidth; o.s.h = o.s.offsetHeight; }); const ancho = () => Math.max(...ola.map((o) => o.c * cw + (cw + o.s.w) / 2)) - Math.min(...ola.map((o) => o.c * cw + (cw - o.s.w) / 2));
      if (ola.length && ancho() > W - 34) ola.forEach((o) => { o.s.style.fontSize = "12.5px"; o.s.w = o.s.offsetWidth; });
      ola.forEach((o) => (o.s.ox = o.c * cw + (cw - o.s.w) / 2)); if (!ola.length) return; const izq = Math.min(...ola.map((o) => o.s.ox)), m = Math.max(4, (W - ancho()) / 2); ola.forEach((o) => (o.s.ox += m - izq)); };
    const dispara = (obj) => { if (punteria && balas.length >= (mk ? 3 : 2)) return; const b = G.spr("", "m3tiro", cx - 4, H - 6 - canon.h - 12); b.obj = obj; balas.push(b); sonido(480, 0.04, "square"); };
    const oleada = () => {
      ola.forEach((o) => o.s.remove()); ola = []; fx = 0; fy = 40; dir = 1; n++;
      const [fam, nom] = FAMS[(n - 1) % FAMS.length];
      // se complica por las palabras (más largas y más filas) y por la habilidad (más rápido, más borrones)
      const cols = 3, filas = Math.min(5, 2 + Math.floor((n - 1) / 2)), largo = Math.min(10, 6 + Math.floor(n / 2));
      for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
        const d = corta(fam, largo); const s = G.spr(d.txt, "m3b"); const o = { s, d, f, c }; s.oy = f * 44; ola.push(o);
        if (!punteria) s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (o.tocada || G.acabado || pausa > 0) return; o.tocada = true; s.classList.add("japuntado"); dispara(o); });
      }
      const malas = ola.filter((o) => !o.d.bien); if (!malas.length) { n--; return oleada(); }
      pick(malas).oro = true; ola.forEach(viste); medir();
      if (n > 1 && (n - 1) % 3 === 0) { ponReglas(); if (G.vidas < 3) { G.vidas++; G.hud(); G.texto("Vida extra", W / 2 - 44, H / 2); } }
      f0 = G.fallos.length; v0 = G.vidas;
      pausa = 1.3; t0 = 0; m0 = malas.length; accP = 0;
      if (mk) { mk.ponPantalla(n); base = `${nom.replace(/^./, (ch) => ch.toUpperCase())}: dispara a las mal escritas`; franja(base); }
      G.texto(`${mk ? "Pantalla" : "Oleada"} ${n}`, W / 2 - 40, H / 2 - (mk ? -10 : 40), "jtgrande"); G.regla(`Oleada ${n}, ${nom}: ${punteria ? "ponte debajo de las mal escritas y suelta" : "toca las mal escritas"}`);
    };
    const aX = (e) => clamp(G.xy(e).x, 16, W - 16);
    z.addEventListener("pointerdown", (e) => { dedo = true; tx = aX(e); try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (dedo) tx = aX(e); });
    z.addEventListener("pointerup", () => { if (dedo && punteria && !G.acabado && pausa <= 0) { if (mk) pend = true; else dispara(null); } dedo = false; });
    z.addEventListener("pointercancel", () => { dedo = false; });
    G.teclas({ ArrowLeft: () => (tx = clamp(cx - 50, 16, W - 16)), ArrowRight: () => (tx = clamp(cx + 50, 16, W - 16)), " ": () => punteria && dispara(null), ArrowUp: () => punteria && dispara(null) });
    G.ctl.innerHTML = ""; ponReglas(); oleada();
    const resuelve = (o) => {
      if (estrella && o === estrella) {
        if (!o.d.bien) { G.bien(5, o.s.x, 24); G.texto("¡Palabra estrella!", clamp(o.s.x, 4, W - 150), 46); } else G.mal({ ...fBM(o.d), p: `La palabra estrella estaba bien escrita. ${regla(o.d.c)}` }, o.s.x, 24);
        G.quita(o.s, o.d.bien ? "jmalq" : "x-tacha"); estrella = null; return;
      }
      ola.splice(ola.indexOf(o), 1);
      if (!o.d.bien) { G.bien(o.oro ? 3 : o.pic ? 2 : 1, o.s.x, o.s.y); G.quita(o.s, "x-tacha"); if (G.combo >= 5) franja(`Racha de ${G.combo}: los puntos valen ${G.combo >= 10 ? "el triple" : "el doble"}`, "v5ok", 1.6); }
      else { const f = fBM(o.d); G.mal(f, o.s.x, o.s.y); G.quita(o.s, "jmalq"); franja(`<b>${escH(f.b)}</b> estaba bien escrita`, "v5mal", 2.4); }
    };
    // En puntería, las filas impares van al revés: así los huecos se cruzan y se puede llegar a las de arriba.
    const px = (o) => (punteria && o.f % 2 ? W - (o.s.ox + fx) - o.s.w : o.s.ox + fx);
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) franja(base);
      const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), (mk ? 1100 : 520) * dt);
      if (pend && Math.abs(tx - cx) < 3) { pend = false; if (pausa <= 0) dispara(null); } G.mueve(canon, cx - 16, H - 6 - canon.h);
      if (escudo > 0) { escudo -= dt; halo.style.display = ""; G.mueve(halo, cx - 30, H - 6 - canon.h - 8); if (escudo <= 0) halo.style.display = "none"; }
      if (pausa > 0) { pausa -= dt; ola.forEach((o) => G.mueve(o.s, px(o), o.s.oy + fy - pausa * 60)); return; }
      const v = (26 + n * 6) * G.vel() * 0.8; fx += dir * v * dt;
      const min = Math.min(...ola.map((o) => o.s.ox + fx)), max = Math.max(...ola.map((o) => o.s.ox + fx + o.s.w));
      if ((min < 2 && dir < 0) || (max > W - 2 && dir > 0)) { dir = -dir; fy += 8 + n * 2; }
      if (!t0) t0 = G.t;
      // en picado: una palabra deja la formación y va hacia donde estaba el lápiz
      if (op.picado) {
        accP += dt; const libres = ola.filter((o) => !o.pic);
        if (accP > Math.max(2.4, 5.2 - n * 0.3) && libres.length > 1 && !ola.some((o) => o.pic)) { accP = 0; const o = pick(libres), vy = 150 + n * 9, T = Math.max(0.6, (H - 60 - o.s.y) / vy); const claro = op.picado === "claro"; o.pic = claro ? { vx: 0, vy: 105 + n * 6, av: 0.9 } : { vx: clamp((cx - (o.s.x + o.s.w / 2)) / T, -110, 110), vy }; o.s.classList.add(claro ? "m6aviso" : "m6pic"); if (claro) franja("Baja una palabra: dispara solo si está mal escrita", "", 2.6); sonido(300, 0.08, "sawtooth"); }
      }
      ola.forEach((o) => {
        if (!o.pic) return G.mueve(o.s, px(o), o.s.oy + fy);
        if (o.pic.av > 0) { o.pic.av -= dt; if (o.pic.av <= 0) { o.s.classList.remove("m6aviso"); o.s.classList.add("m6baja"); } return; } // aviso: tiembla en su sitio antes de bajar
        G.mueve(o.s, clamp(o.s.x + o.pic.vx * dt, 0, W - o.s.w), o.s.y + o.pic.vy * dt);
        if (op.picado === "claro") {
          // lógica única: bajan rectas y no chocan. La mal escrita que llega abajo cuesta una vida; la bien escrita, un punto.
          if (o.s.y < H - 30) return; ola.splice(ola.indexOf(o), 1); o.s.remove();
          if (o.d.bien) { G.bien(1, clamp(o.s.x, 4, W - 60), H - 70); franja(`Bien: <b>${escH(o.d.txt)}</b> está bien escrita`, "v5ok", 1.8); }
          else { const f = fBM(o.d); G.mal(f, clamp(o.s.x, 4, W - 60), H - 70); franja(`Se coló <s>${escH(o.d.txt)}</s>: se escribe <b>${escH(f.b)}</b>`, "v5mal", 2.4); }
          return;
        }
        const choca = escudo <= 0 && o.s.y + o.s.h > H - canon.h - 4 && o.s.y < H - 10 && cx > o.s.x - 12 && cx < o.s.x + o.s.w + 12, pasa = o.s.y > H;
        if (!choca && !pasa) return;
        if (choca) { G.golpe(cx - 20, CY - 30, "¡Choque!"); canon.classList.add("jtocado"); setTimeout(() => canon.classList.remove("jtocado"), 500); }
        if (o.d.bien) { ola.splice(ola.indexOf(o), 1); o.s.remove(); if (pasa) { G.bien(1, clamp(o.s.x, 4, W - 60), H - 70); franja(`Bien esquivada: <b>${escH(o.d.txt)}</b> está bien escrita`, "v5ok", 1.8); } }
        else { o.pic = null; o.s.classList.remove("m6pic"); if (pasa) franja(`Se te escapó una mal escrita: vuelve arriba`, "", 1.8); }
      });
      if (G.acabado) return;
      // borrones: desde la oleada 4, uno de cada tres va dirigido al lápiz
      accB += dt;
      if (accB > Math.max(0.65, 2.6 - n * 0.2) * (op.picado ? 1.7 : 1) && ola.length) { accB = 0; const o = pick(ola); const b = G.spr("", "m3bomba", o.s.x + o.s.w / 2 - 5, o.s.y + o.s.h); b.vx = n >= 4 && rnd(3) === 0 ? clamp((cx - b.x) * 0.5, -90, 90) : 0; bombas.push(b); }
      for (const b of bombas.slice()) {
        G.mueve(b, b.x + b.vx * dt, b.y + (140 + n * 11) * dt); const fuera = () => { bombas.splice(bombas.indexOf(b), 1); b.remove(); };
        const r = reglas.find((s) => s.hp > 0 && b.y + 13 > s.y && b.y < s.y + 12 && b.x + 5 > s.x && b.x + 5 < s.x + 72);
        if (r) { r.hp--; r.classList.remove("jhp2", "jhp1"); if (r.hp <= 0) r.remove(); else r.classList.add("jhp" + r.hp); fuera(); sonido(220, 0.05, "square"); }
        else if (b.y > H - canon.h - 10 && b.y < H - 8 && Math.abs(b.x + 5 - cx) < 18) { fuera(); if (escudo > 0) { G.texto("Protegido", cx - 36, CY - 30); sonido(520, 0.05); } else { G.golpe(cx - 20, CY - 30, "¡Borrón!"); canon.classList.add("jtocado"); setTimeout(() => canon.classList.remove("jtocado"), 500); } }
        else if (b.y > H) fuera();
      }
      // goma de borrar que cae: cógela con el lápiz y borra todos los borrones, con unos segundos de protección
      accG += dt;
      if (!goma && accG > 14) { accG = 0; goma = G.spr("", "m4goma", 20 + rnd(W - 60), -20); }
      if (goma) { G.mueve(goma, goma.x, goma.y + 110 * dt); if (goma.y > H - canon.h - 20 && goma.y < H - 8 && Math.abs(goma.x + 14 - cx) < 28) { goma.remove(); goma = null; bombas.forEach((b) => b.remove()); bombas = []; escudo = 5; G.puntos += 2; G.hud(); G.texto("¡Goma! Borrones fuera", clamp(cx - 80, 4, W - 170), CY - 40); sonido(880, 0.15); } else if (goma.y > H) { goma.remove(); goma = null; } }
      // palabra estrella
      accN += dt;
      if (!estrella && accN > 9) {
        accN = 0; const d = corta(null, 10); const s = G.spr(d.txt, "m3estrella"); const izq = Math.random() < 0.5; estrella = { s, d, v: (izq ? 1 : -1) * 90 }; G.mueve(s, izq ? -s.w : W, 4);
        if (!punteria) s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (!estrella || estrella.s !== s || estrella.tocada) return; estrella.tocada = true; dispara(estrella); });
      }
      if (estrella) { const s = estrella.s; G.mueve(s, s.x + estrella.v * dt, 4); if (s.x > W + 20 || s.x < -s.w - 20) { s.remove(); estrella = null; } }
      // disparos
      for (const b of balas.slice()) {
        const saca = () => { b.remove(); balas.splice(balas.indexOf(b), 1); };
        if (punteria) {
          G.mueve(b, b.x, b.y - 720 * dt); const bx = b.x + 4;
          const o = ola.concat(estrella ? [estrella] : []).filter((t) => !t.s.quitado && bx > t.s.x - 2 && bx < t.s.x + t.s.w + 2 && b.y < t.s.y + t.s.h && b.y > t.s.y - 10).sort((p, q) => q.s.y - p.s.y)[0];
          if (o) { saca(); resuelve(o); } else if (b.y < -20) saca();
          continue;
        }
        const o = b.obj, ox = o.s.x + o.s.w / 2, oy = o.s.y + o.s.h / 2, ddx = ox - b.x, ddy = oy - b.y, L = Math.hypot(ddx, ddy), paso = 820 * dt;
        if (L > paso && !o.s.quitado && o.s.isConnected) { G.mueve(b, b.x + (ddx / L) * paso, b.y + (ddy / L) * paso); continue; }
        saca(); if (!o.s.isConnected || o.s.quitado) continue; resuelve(o);
      }
      if (G.acabado) return;
      if (!ola.some((o) => !o.d.bien)) {
        const salv = ola.length; if (salv) { G.bien(salv, W / 2, 80); G.texto(`${salv} ${salv === 1 ? "salvada" : "salvadas"}`, W / 2 - 40, 110); }
        if (G.fallos.length === f0 && G.vidas === v0) { G.puntos += 3; G.hud(); G.texto(mk ? "Pantalla perfecta: +3" : "Oleada perfecta: +3", W / 2 - 80, 140); }
        if (mk) { const sobra = m0 * 5 - (G.t - t0), extra = Math.min(5, Math.ceil(sobra / 3)); if (extra > 0) { G.puntos += extra; G.hud(); G.texto(`Rapidez: +${extra}`, W / 2 - 50, 170); } }
        G.nivel++; bombas.forEach((b) => b.remove()); bombas = []; balas.forEach((b) => b.remove()); balas = []; oleada(); return;
      }
      if (Math.max(...ola.filter((o) => !o.pic).map((o) => o.s.y + o.s.h), 0) > CY - 30) { ola.filter((o) => !o.d.bien).slice(0, 2).forEach((o) => G.fallos.push(fBM(o.d))); G.golpe(W / 2 - 50, H / 2, "¡Invasión!"); n--; if (!G.acabado) oleada(); }
    });
  };

  // Vuelo por pantallas (familia de «Vuelo»). Cada pantalla son cuatro columnas de una regla y empieza con un cartel.
  // Cartel sobre un cristal que tapa el juego (Rompemuros 14, Tirachinas 16, Vuelo 15, La pluma que avanza 10): lleva una barra de tiempo que se vacía en `seg` segundos
  // y entonces se quita solo y llama a `fin`. No hace falta tocar nada; mientras está, los toques no llegan al juego.
  const cartelJuego = (G, html, cls, seg, fin) => {
    const v = document.createElement("div"); v.className = "r14velo"; v.innerHTML = `<div class="r14cartel ${cls}">${html}<div class="r14barra"><i style="animation-duration:${seg}s"></i></div></div>`;
    // Si se toca el cartel, se cierra en el momento y el juego sigue (pasado un instante, para que no lo cierre un toque que venía del juego).
    let hecho = false; const t0 = performance.now(), cierra = () => { if (hecho || G.acabado) return; hecho = true; clearTimeout(id); v.remove(); if (fin) fin(); };
    for (const t of ["pointerdown", "pointermove", "pointerup"]) v.addEventListener(t, (e) => { e.stopPropagation(); if (t === "pointerdown" && performance.now() - t0 > 400) cierra(); });
    G.z.appendChild(v); const id = G.tras(seg * 1000, cierra); return v;
  };

  // modo "avion": un toque, un aleteo. modo "pluma": mantener pulsado para subir y soltar para bajar.
  const COLS4 = ["#ffc914", "#58c7ff", "#ff9ecb", "#76b041", "#8f5bd6"];
  // Con opciones (objeto): ctrl "aleteo" o "pulsado"; datos "palabras" o "frases"; tema "dia", "tarde" o "noche";
  // jugador "avion", "pluma" o "pajarita"; marco: la frase, la pantalla y las vidas van dentro del marco del juego.
  const vueloRun = (modoV) => (G) => {
    const O = typeof modoV === "string" ? { ctrl: modoV === "pluma" ? "pulsado" : "aleteo", jugador: modoV === "pluma" ? "pluma" : "avion", tema: modoV === "pluma" ? "papel" : "dia", datos: "palabras", gotas: modoV === "pluma" } : modoV;
    const ctx = O.datos === "contexto", frases = O.datos === "frases" || ctx, noche = O.tema === "noche";
    const { W, H } = G, pluma = O.ctrl === "pulsado", SUE = H - (O.suelo ? 30 : 22), bx = Math.round(W * 0.22), CW = 86, SEP = ctx ? 310 : frases ? 380 : 290, POR = 4;
    G.z.classList.add("jcolor"); G.z.style.background = { papel: "#fff4d6", dia: "#dff3ff", tarde: "#ffe3cc", noche: "#1d2a55" }[O.tema]; G.ctl.innerHTML = ""; G.el.querySelector(".jregla").style.minHeight = "46px";
    // Marco: cabecera propia (pantalla, puntos, vidas) y sección de la frase, pegadas al campo.
    let cab = null, fraseHasta = 0; const mk = O.marco ? marcoJuego(G) : null; if (mk) cab = mk.cab;
    const pop = mk ? mk.pop : () => {};
    const ponFrase = (html, cls = "", seg = 0) => { if (!cab) return G.regla(html.replace(/<[^>]+>/g, "")); mk.ponFrase(html, cls); fraseHasta = seg ? G.t + seg : 0; };
    const ponPantalla = (n) => { if (mk) mk.ponPantalla(n); };
    const frase2 = () => { let f = null; for (let k = 0; k < 300; k++) { f = fr([""]); if (f.o.length === 2 && f.q.length <= (k < 220 ? 40 : 62) && f.o[0] && f.o[1] && f.o.every((o) => o.length <= 10)) return f; } return f; };
    const fraseHTML = (f, i) => escH(f.q).replace("___", i == null ? `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>` : `<b>${escH(f.o[i])}</b>`);
    const pregunta = (o) => { if (!o) return; if (frases) ponFrase(fraseHTML(o.f)); else ponFrase(`${O.conRegla ? `<small>${escH(famDe(Math.floor(o.nk / POR - 0.01) + 1)[1].replace(/^./, (ch) => ch.toUpperCase()))}</small>` : ""}¿Cuál está bien escrita?`); };
    const objetivo = () => cosas.find((o) => o.t === "col" && !o.hecha);
    const cv = document.createElement("canvas"), dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`; G.z.appendChild(cv);
    const c = cv.getContext("2d");
    let y = H * 0.42, vy = 0, empezado = false, pulsado = false, inmune = 0, cosas = [], sig = W + 60, hechas = 0, pantalla = 0, scroll = 0, gotas = [], estela = [];
    const fPar = (p) => ({ m: p.alt, b: p.w, p: regla(p.c) });
    const LF = O.tres ? [["H", "la hache"], ["BV", "b y v"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"]] : FAMS, famDe = (k) => LF[(k - 1) % LF.length];
    // O.ancho: huecos mucho más altos (que decida la ortografía, no la habilidad); con tres huecos se reparte todo el alto.
    const gh = () => (O.ancho ? Math.max(150, 176 - pantalla * 4) : Math.max(104, 128 - pantalla * 3)), vel = () => (O.rapido ? Math.min(176, 108 + pantalla * 9) : Math.min(150, (frases && !ctx ? 84 : 92) + pantalla * 6));
    // O.cartel: cartel al empezar (el vuelo arranca solo) y cartel «Perdiste» al pasar por una palabra mal escrita; mientras hay cartel, todo está parado.
    let quieto = false;
    const aleta = () => { if (G.acabado || quieto) return; if (!empezado) { empezado = true; if (cab) pregunta(objetivo()); else G.regla(`Pantalla 1, ${famDe(1)[1]}: pasa por la palabra bien escrita`); } vy = -285; sonido(520, 0.04); };
    G.z.addEventListener("pointerdown", () => { pulsado = true; aleta(); }); G.z.addEventListener("pointerup", () => (pulsado = false)); G.z.addEventListener("pointercancel", () => (pulsado = false));
    G.teclas({ " ": aleta, ArrowUp: aleta });
    if (O.cartel) { quieto = true; ponFrase("Cada toque es un aleteo"); cartelJuego(G, `<p>Pasa por el hueco de la palabra <span class="r14ok">bien escrita</span>.</p><p>Cada toque es un aleteo.</p>`, "", 4, () => { quieto = false; aleta(); }); }
    else ponFrase(pluma ? "Cada toque es un aleteo; si mantienes pulsado, sigue subiendo. Toca para empezar" : "Cada toque es un aleteo. Toca para empezar");
    const nuevaCol = (x) => {
      const nPant = Math.floor(nCols / POR) + 1; nCols++;
      let p = null, f = null;
      const repe = (w) => cosas.some((o) => o.f && o.f.o[0] === w);
      if (ctx && O.tres && famDe(nPant)[0] === "ACE") { let e = pick(FRASES_TILDE); for (let q = 0; q < 40 && (repe(e[1]) || !TILDE_MAL[e[1]] || e[1].length > 9); q++) e = pick(FRASES_TILDE); f = { q: e[0], o: [e[1], ...(TILDE_MAL[e[1]] || [quitarTildes(e[1])])], a: 0, x: "" }; }
      else if (ctx) { const l = FRASES_CORTAS[famDe(nPant)[0]] || FRASES_CORTAS.BV, con3 = O.tres && nCols > 2 && rnd(2) === 0; let e = pick(l); for (let q = 0; q < 60 && (repe(e[1]) || (con3 && !TERCERA[e[1]])); q++) e = pick(l); const t3 = O.tres && nCols > 2 ? (TERCERA[e[1]] || []).find((x) => x !== e[2]) : null; f = { q: e[0], o: t3 ? [e[1], e[2], t3] : [e[1], e[2]], a: 0, x: "" }; }
      else if (frases) f = frase2(); else { p = parDe(famDe(nPant)[0]); for (let q = 0; q < 40 && Math.max(p.w.length, p.alt.length) > 9; q++) p = parDe(famDe(nPant)[0]); }
      if (f && f.o.length === 3) {
        // Tres huecos: uno bueno y dos faltas, en orden al azar y con la holgura repartida.
        const g = O.ancho ? Math.floor((SUE - 16 - 52) / 3) - 2 : Math.min(gh(), 98), hol = Math.max(0, SUE - 16 - 3 * g - 2 * 26), r1 = Math.random(), r2 = Math.random() * (1 - r1), r3 = Math.random() * (1 - r1 - r2), ord = [0, 1, 2].sort(() => Math.random() - 0.5);
        const y1 = 10 + r1 * hol, y2 = y1 + g + 26 + r2 * hol, y3 = y2 + g + 26 + r3 * hol;
        cosas.push({ t: "col", x, p, f, g, hs: [y1, y2, y3].map((yy, i) => ({ y: yy, txt: f.o[ord[i]], ok: ord[i] === 0, oi: ord[i] })), color: COLS4[nCols % COLS4.length], nk: nCols, hecha: false });
        return;
      }
      const t1 = frases ? f.o[f.a] : p.w, t2 = frases ? f.o[1 - f.a] : p.alt;
      const g = gh(), libre = SUE - 2 * g - 44, a = 14 + rnd(Math.max(1, libre * 0.45)), b = a + g + 30 + rnd(Math.max(1, libre - a - 14));
      const arriba = rnd(2) === 0;
      cosas.push({ t: "col", x, p, f, g, hs: [{ y: a, txt: arriba ? t1 : t2, ok: arriba }, { y: Math.min(b, SUE - g - 4), txt: arriba ? t2 : t1, ok: !arriba }], color: COLS4[nCols % COLS4.length], nk: nCols, hecha: false });
      if (O.gotas && rnd(2)) gotas.push({ x: x + SEP / 2 + 30, y: 60 + rnd(SUE - 140) });
    };
    let nCols = 0;
    const genera = () => {
      while (sig < W + 400) {
        if (nCols % POR === 0) { cosas.push({ t: "cartel", x: sig, n: nCols / POR + 1 }); sig += 250; }
        nuevaCol(sig); sig += SEP;
      }
    };
    genera();
    const golpe = (txt) => { if (inmune > 0) return; G.golpe(bx, clamp(y - 30, 10, H - 60), txt); inmune = 1.6; if (O.muerte) muerto = true; };
    // O.muerte: sin vidas. Un choque o una palabra mal escrita y el vuelo vuelve a empezar desde la pantalla 1, solo; se guarda la mejor marca.
    let muerto = false, mejor = 0;
    const reinicia = () => {
      muerto = false; mejor = Math.max(mejor, G.puntos); cosas = []; gotas = []; estela = []; sig = W + 60; nCols = 0; hechas = 0; pantalla = 0; scroll = 0;
      G.puntos = 0; G.combo = 0; G.aciertos = 0; G.nivel = 0; G.hud(); ponPantalla(1); y = H * 0.42; vy = -285; inmune = 0.6; genera();
      ponFrase(mejor ? `Otra vez desde el principio. Tu mejor marca: ${mejor} ${mejor === 1 ? "punto" : "puntos"}` : "Otra vez desde el principio", "", 2);
    };
    // ---- dibujo
    const B = "#111";
    const lapiz = (x, y0, y1, color, puntaAbajo) => {
      if (y1 - y0 < 4) return; c.lineWidth = 2; c.strokeStyle = B; const pt = Math.min(26, (y1 - y0) * 0.5);
      const cy0 = puntaAbajo ? y0 : y0 + pt, cy1 = puntaAbajo ? y1 - pt : y1;
      c.fillStyle = color; c.fillRect(x + 8, cy0, CW - 16, cy1 - cy0); c.strokeRect(x + 8, cy0, CW - 16, cy1 - cy0);
      c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x + 8 + (CW - 16) / 3, cy0 + 1, (CW - 16) / 3, cy1 - cy0 - 2);
      const ty = puntaAbajo ? y1 : y0, by = puntaAbajo ? cy1 : cy0;
      c.beginPath(); c.moveTo(x + 8, by); c.lineTo(x + CW / 2, ty); c.lineTo(x + CW - 8, by); c.closePath(); c.fillStyle = "#f0d2a8"; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x + CW / 2 - 7, ty + (puntaAbajo ? -1 : 1) * pt * 0.3); c.lineTo(x + CW / 2, ty); c.lineTo(x + CW / 2 + 7, ty + (puntaAbajo ? -1 : 1) * pt * 0.3); c.closePath(); c.fillStyle = color; c.fill(); c.stroke();
    };
    const libros = (x, y0, y1, k) => { c.lineWidth = 2; c.strokeStyle = B; let yy = y0, i = k; while (yy < y1 - 1) { const h = Math.min(24, y1 - yy); c.fillStyle = LIBROS[i % LIBROS.length]; c.fillRect(x + 4 + (i % 2) * 4, yy, CW - 12, h); c.strokeRect(x + 4 + (i % 2) * 4, yy, CW - 12, h); if (h > 12) { c.fillStyle = "#fff"; c.fillRect(x + 10 + (i % 2) * 4, yy + h - 8, CW - 20, 5); } yy += h; i++; } };
    const solido = (o, y0, y1, pos) => { if (O.jugador === "pluma") return libros(o.x, y0, y1, o.nk); if (pos === 0) lapiz(o.x, y0, y1, o.color, true); else if (pos === 2) lapiz(o.x, y0, y1, o.color, false); else { c.lineWidth = 2; c.strokeStyle = B; c.fillStyle = "#ff9ecb"; c.fillRect(o.x + 6, y0, CW - 12, y1 - y0); c.strokeRect(o.x + 6, y0, CW - 12, y1 - y0); c.fillStyle = "#58c7ff"; c.fillRect(o.x + 6, y0, CW - 12, (y1 - y0) / 2); c.strokeRect(o.x + 6, y0, CW - 12, (y1 - y0) / 2); } };
    const nota = (o, h) => {
      const cx = o.x + CW / 2, cy = h.y + o.g / 2; c.font = `800 15px "P10", system-ui, sans-serif`; const tw = c.measureText(h.txt).width, w = Math.max(CW + 6, tw + 16);
      c.fillStyle = h.estado === "ok" ? "#7ed957" : h.estado === "mal" ? "#ff8a8a" : "#fff"; c.strokeStyle = B; c.lineWidth = 2; c.fillRect(cx - w / 2, cy - 15, w, 30); c.strokeRect(cx - w / 2, cy - 15, w, 30);
      c.fillStyle = B; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(h.txt, cx, cy + 1); if (h.estado === "mal") c.fillRect(cx - tw / 2 - 2, cy, tw + 4, 2);
    };
    const ABC = "abcdefghijklmnñopqrstuvwxyz", QW = "qwertyuiopasdfghjklñzxcvbnm";
    const suelo = () => {
      const h = H - SUE, tira = (paso, pinta) => { const k0 = Math.floor(scroll / paso); for (let k = k0; (k - k0) * paso - (scroll % paso) < W; k++) pinta((k - k0) * paso - (scroll % paso), k); };
      c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 2; c.strokeStyle = B;
      if (O.suelo === "tipos") { c.fillStyle = "#6b4a2b"; c.fillRect(0, SUE, W, h); tira(26, (x, k) => { c.fillStyle = k % 2 ? "#d9dce1" : "#c3c7ce"; c.fillRect(x + 1, SUE + 3, 24, h - 3); c.strokeRect(x + 1, SUE + 3, 24, h - 3); c.fillStyle = B; c.font = `700 17px Georgia, "Times New Roman", serif`; c.fillText(ABC[k % 27], x + 13, SUE + 3 + (h - 3) / 2 + 1); }); }
      else if (O.suelo === "pauta") { c.fillStyle = "#fff"; c.fillRect(0, SUE, W, h); c.fillStyle = "#58a6ff"; c.fillRect(0, SUE + 8, W, 1); c.fillRect(0, SUE + 22, W, 1); tira(24, (x, k) => { c.fillStyle = "#1b2a6b"; c.font = `italic 600 19px "Snell Roundhand", "Segoe Script", "Brush Script MT", cursive`; c.fillText(ABC[k % 27], x + 12, SUE + 14); }); }
      else if (O.suelo === "lomos") { const LC = ["#7a1f2b", "#1b2a6b", "#1f5a3a"]; tira(34, (x, k) => { c.fillStyle = LC[k % 3]; c.fillRect(x, SUE, 34, h); c.strokeRect(x, SUE, 34, h); c.fillStyle = "#ffd84d"; c.fillRect(x + 4, SUE + 5, 26, 2); c.fillRect(x + 4, SUE + h - 6, 26, 2); c.font = `700 14px Georgia, "Times New Roman", serif`; c.fillText(ABC[k % 27].toUpperCase(), x + 17, SUE + h / 2 + 1); }); }
      else if (O.suelo === "teclas") { c.fillStyle = "#3a3d44"; c.fillRect(0, SUE, W, h); tira(30, (x, k) => { c.beginPath(); c.arc(x + 15, SUE + h / 2 + 1, 12, 0, 6.3); c.fillStyle = "#111"; c.fill(); c.strokeStyle = "#e8e2d0"; c.stroke(); c.fillStyle = "#fff"; c.font = `700 13px "P10", system-ui, sans-serif`; c.fillText(QW[k % 27].toUpperCase(), x + 15, SUE + h / 2 + 2); }); c.strokeStyle = B; }
      else { c.fillStyle = "#ffd84d"; c.fillRect(0, SUE, W, h); c.fillStyle = B; for (let x = -(scroll % 10); x < W; x += 10) c.fillRect(x, SUE, 1, Math.round((x + scroll) / 10) % 5 === 0 ? 12 : 6); }
      c.fillStyle = B; c.fillRect(0, SUE, W, 2);
    };
    const dibuja = () => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      // fondo: nubes de papel o renglones
      if (O.tema === "papel") { c.strokeStyle = "#ecd9a8"; c.lineWidth = 1; for (let yy = 30; yy < SUE; yy += 26) { c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); } }
      else if (noche) { c.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { const nx = ((i * 97 - scroll * 0.15) % W + W) % W, ny = (i * 53) % (SUE - 20); c.fillRect(nx, ny, i % 3 ? 2 : 3, i % 3 ? 2 : 3); } c.beginPath(); c.arc(W - 50, 46, 20, 0, 6.3); c.fillStyle = "#ffe600"; c.fill(); }
      else for (let i = 0; i < 5; i++) { const nx = ((i * 170 - scroll * 0.3) % (W + 200) + W + 200) % (W + 200) - 100, ny = 40 + (i * 83) % (SUE - 140); c.fillStyle = O.tema === "tarde" ? "#fff3e6" : "#fff"; c.beginPath(); c.roundRect(nx, ny, 86, 26, 13); c.fill(); c.beginPath(); c.roundRect(nx + 18, ny - 14, 44, 26, 13); c.fill(); }
      for (const o of cosas) {
        if (o.t === "cartel") {
          c.fillStyle = "#8a5a2b"; c.fillRect(o.x + 52, SUE - 40, 8, 40); c.strokeStyle = B; c.lineWidth = 2; c.strokeRect(o.x + 52, SUE - 40, 8, 40);
          c.fillStyle = "#ffe600"; c.fillRect(o.x + 4, SUE - 84, 104, 46); c.strokeRect(o.x + 4, SUE - 84, 104, 46);
          c.fillStyle = B; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 15px "P10", system-ui, sans-serif`; c.fillText(`Pantalla ${o.n}`, o.x + 56, SUE - 68); c.font = `700 11px system-ui, sans-serif`; c.fillText(frases && !ctx ? "frases" : famDe(o.n)[1], o.x + 56, SUE - 50);
        } else {
          let y0 = -4; o.hs.forEach((h, i) => { solido(o, y0, h.y, i ? 1 : 0); y0 = h.y + o.g; }); solido(o, y0, SUE, 2); o.hs.forEach((h) => nota(o, h));
        }
      }
      for (const g of gotas) { c.beginPath(); c.moveTo(g.x, g.y - 11); c.bezierCurveTo(g.x + 12, g.y + 2, g.x + 6, g.y + 11, g.x, g.y + 11); c.bezierCurveTo(g.x - 6, g.y + 11, g.x - 12, g.y + 2, g.x, g.y - 11); c.fillStyle = "#1b2a6b"; c.fill(); c.strokeStyle = B; c.lineWidth = 1.5; c.stroke(); }
      // suelo: una regla que corre o, con O.suelo, algo más de lengua (tipos de imprenta, pauta, lomos de diccionario, teclas)
      suelo();
      // jugador
      for (const e of estela) { c.globalAlpha = e.t; c.fillStyle = O.jugador === "pluma" && !noche ? "#1b2a6b" : O.tema === "tarde" ? "#ff7a00" : "#fff"; c.beginPath(); c.arc(e.x, e.y, 2.5, 0, 6.3); c.fill(); } c.globalAlpha = 1;
      if (inmune > 0 && Math.floor(G.t * 12) % 2) return;
      c.save(); c.translate(bx, y); c.rotate(clamp(vy / 600, -0.5, 0.7)); c.lineWidth = 2; c.strokeStyle = B; c.lineJoin = "round";
      if (O.jugador === "pajarita") { c.fillStyle = "#ffe600"; c.beginPath(); c.moveTo(-18, 6); c.lineTo(6, 6); c.lineTo(22, -10); c.lineTo(12, 6); c.lineTo(0, 14); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-18, 6); c.lineTo(-26, -6); c.lineTo(-8, 6); c.closePath(); c.fill(); c.stroke(); const al = Math.sin(G.t * 14) * 7; c.beginPath(); c.moveTo(-8, 6); c.lineTo(-2, -16 + al); c.lineTo(8, 6); c.closePath(); c.fillStyle = "#ffb300"; c.fill(); c.stroke(); }
      else if (O.jugador === "pluma") { c.beginPath(); c.moveTo(-22, 8); c.quadraticCurveTo(-4, -18, 22, -8); c.quadraticCurveTo(6, 10, -22, 8); c.fillStyle = "#58c7ff"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-26, 10); c.lineTo(20, -7); c.stroke(); c.beginPath(); c.moveTo(-26, 10); c.lineTo(-30, 12); c.lineWidth = 3; c.stroke(); }
      else { c.beginPath(); c.moveTo(22, 0); c.lineTo(-20, -13); c.lineTo(-11, 0); c.lineTo(-20, 11); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(22, 0); c.lineTo(-11, 0); c.lineTo(-14, 9); c.stroke(); }
      c.restore();
    };
    G.loop((dt) => {
      if (!empezado) { y = H * 0.42 + Math.sin(G.t * 3) * 6; return dibuja(); }
      if (quieto) return dibuja();
      if (pluma && pulsado) vy = Math.max(-285, vy - 620 * dt); else vy += 820 * dt;
      y += vy * dt; if (inmune > 0) inmune -= dt;
      if (y < 12) { y = 12; vy = Math.max(0, vy); }
      if (y > SUE - 12) { golpe("¡Al suelo!"); y = SUE - 14; vy = -260; }
      const dx = vel() * dt; scroll += dx; sig -= dx; genera();
      estela.push({ x: bx - 18, y, t: 0.7 }); for (const e of estela) { e.x -= dx; e.t -= dt * 1.6; } estela = estela.filter((e) => e.t > 0);
      for (const g of gotas) { g.x -= dx; if (Math.hypot(g.x - bx, g.y - y) < 24) { g.x = -99; G.puntos += 1; G.hud(); G.texto("+1 tinta", bx, y - 30); sonido(900, 0.05); } } gotas = gotas.filter((g) => g.x > -30);
      for (const o of cosas) {
        if (muerto) break;
        o.x -= dx;
        if (o.t === "cartel") { if (!o.hecha && o.x + 56 < bx) { o.hecha = true; if (o.n > 1) { pantalla = o.n - 1; G.puntos += 2; G.hud(); G.texto(`Pantalla ${o.n}: +2`, W / 2 - 60, H / 2 - 60, "jtgrande"); sonido(780, 0.15); if (cab) ponPantalla(o.n); else G.regla(`Pantalla ${o.n}, ${famDe(o.n)[1]}: pasa por la palabra bien escrita`); } } continue; }
        const dentro = bx + 14 > o.x + 8 && bx - 14 < o.x + CW - 8;
        const h = o.hs.find((q) => y > q.y + 6 && y < q.y + o.g - 6);
        if (dentro && !h && !o.chocada && inmune <= 0) { o.chocada = true; golpe("¡Choque!"); }
        if (!o.hecha && o.x + CW / 2 < bx) {
          o.hecha = true; hechas++; const hh = h || o.hs.slice().sort((p, q) => Math.abs(p.y + o.g / 2 - y) - Math.abs(q.y + o.g / 2 - y))[0];
          const fallo = () => (frases ? fFr(o.f, hh.oi > 0 ? hh.oi : 1 - o.f.a) : fPar(o.p));
          if (hh.ok) { hh.estado = "ok"; G.bien(1, bx + 20, y - 20); } else { hh.estado = "mal"; o.hs.find((q) => q.ok).estado = "ok"; if (o.chocada) G.fallos.push(fallo()); else if (O.cartel) {
            // el vuelo se para, el cartel enseña el fallo y, al vaciarse la barra, sigue solo con un pequeño impulso. Con la última vida, la partida acaba después del cartel.
            const ff = fallo(), ult = !O.muerte && G.vidas <= 1, bien = o.hs.find((q) => q.ok).txt; if (!ult) G.mal(ff, bx + 20, y - 20); else sonido(150, 0.15, "square"); quieto = true;
            cartelJuego(G, `<small>${ult || O.muerte ? "Perdiste" : "Perdiste una vida"}</small><p class="r14pal"><s>${escH(hh.txt)}</s></p><p>Se escribe <span class="r14ok">${escH(bien)}</span>.</p>${frases ? `<p class="r14fr">${fraseHTML(o.f, o.f.a)}</p>` : ""}`, "r14mal", 3, () => { quieto = false; if (ult) return G.mal(ff); if (O.muerte) return reinicia(); y = clamp(y, 60, SUE - 90); vy = -240; inmune = 1.2; });
          } else { G.mal(fallo(), bx + 20, y - 20); inmune = 0.8; } }
          if (cab && !G.acabado) { const bien = o.hs.find((q) => q.ok).txt; if (frases) ponFrase(fraseHTML(o.f, o.f.a), hh.ok ? "v5ok" : "v5mal", 1.5); else ponFrase(hh.ok ? `Bien: <b>${escH(bien)}</b>` : `No: se escribe <b>${escH(bien)}</b>. ${escH(regla(o.p.c))}`, hh.ok ? "v5ok" : "v5mal", hh.ok ? 1 : 2.4); }
        }
      }
      if (muerto) reinicia();
      cosas = cosas.filter((o) => o.x > -140);
      if (cab && fraseHasta && G.t > fraseHasta) pregunta(objetivo());
      dibuja();
    });
  };

  // Tirachinas de sílabas con la palabra dentro de una frase y con marco (pantalla, puntos, vidas).
  // fuera: cómo se dice «sin tilde». "goma": darle a la goma de la repisa. "margen": lanzar la tilde fuera, por la derecha.
  const LIBROS2 = ["#7b1e2b", "#1f3a68", "#2f5d3a", "#b8862b", "#5a2a6b", "#1f6f78", "#8c3b1e"];
  const silabasFrase = (fuera, op = {}) => (G) => {
    conFisica(G, (M) => {
      let mk = null, d, sil = [], hecha = false, n = 0, intentos = 0, gx = 0, gy = 0, quedan = 3, boton = null, viento = 0, disp = "", bx = 0;
      const pap = fuera === "papelera" || fuera === "papelera2";
      // Explicación de una línea para la franja baja: tipo de palabra, en qué acaba y si lleva tilde.
      const corta = () => { const t = d.a.tipo, fin = d.w.slice(-1), vns = /[aeiouáéíóúns]/.test(fin), acaba = /[ns]/.test(fin) ? `«${fin}»` : "vocal"; return `«${escH(d.w)}» es ${t}${t === "esdrújula" ? ": las esdrújulas siempre llevan tilde." : t === "aguda" ? (vns ? ` y acaba en ${acaba}: lleva tilde.` : " y no acaba en vocal, n ni s: no lleva tilde.") : vns ? ` y acaba en ${acaba}: no lleva tilde.` : " y no acaba en vocal, n ni s: lleva tilde."}`; };
      const expl = () => (op.baja ? corta() : escH(explicarTilde(d.w)));
      const conExp = (frase, texto) => (op.baja ? `<div class="v5exp">${texto}</div>` : `${frase}<div class="v5exp">${texto}</div>`); const hechas = new Set();
      // La palabra va en hueco: solo se ve, en sílabas, en el campo. Cuando se acierta, la frase se completa.
      const marcada = (txt) => escH(d.s).replace("___", txt ? `<mark>${escH(txt)}</mark>` : `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`);
      // Gastadas las tres tildes: la palabra siguiente llega sola. op.cartel: antes, un cartel enseña dónde iba la tilde (o que no la lleva).
      const solucion = (api, fin) => {
        if (!op.cartel) return G.tras(3600, () => ronda(api, false));
        const lleva = d.a.conTilde, pal = d.a.silabas.map((t, i) => (lleva && i === d.a.tonica ? `<span class="r14ok">${escH(t)}</span>` : escH(t))).join("-");
        G.tras(900, () => cartelJuego(G, `<small>Te has quedado sin tildes</small><p class="r14pal">${pal}</p><p>${lleva ? `La tilde va en «${escH(d.a.silabas[d.a.tonica])}».` : "No lleva tilde."}</p><p class="r14fr">${corta()}</p>`, "r14mal", 4, () => (fin ? fin() : ronda(api, false))));
      };
      // Palabra perdida (tres tildes gastadas): quita la vida y enseña la solución. Con la última vida, la partida acaba después del cartel.
      const pierde = (api, f, x, y) => { const ult = op.cartel && G.conVidas && G.vidas <= 1; if (ult) sonido(150, 0.15, "square"); else G.mal(f, x, y); if (!G.acabado) solucion(api, ult ? () => G.mal(f) : null); };
      const juzga = (api, k, x, y) => {
        if (hecha) return; hecha = true; api.finTiro(); api.bloquea();
        const lleva = d.a.conTilde, ok = lleva ? k === d.a.tonica : k === -1;
        if (ok) {
          const pts = op.municion ? api.tildes + 1 : Math.max(1, 3 - intentos); if (k >= 0) { sil[k].o10.txt = d.a.silabas[k]; sil[k].o10.estado = "ok"; }
          api.salpica(x, y, k >= 0 ? "#1b2a6b" : "#ff9ecb"); G.bien(pts, clamp(x - 10, 10, G.W - 50), y - 30);
          mk.ponFrase(conExp(marcada(d.w), `${lleva || op.baja ? "" : "No lleva tilde. "}${expl()}`), "v5ok"); api.empuja(0.012);
          G.tras(2200, () => ronda(api, false));
        } else {
          intentos++; if (k >= 0) sil[k].o10.estado = "mal";
          const m = k === -1 ? "" : d.a.silabas.map((s, i) => (i === k ? acentua(quitarTildes(s)) : quitarTildes(s))).join("");
          if (op.municion && api.tildes > 0) { sonido(150, 0.15, "square"); G.combo = 0; mk.ponFrase(`<div class="v5exp">No. ${expl()} ${api.tildes === 1 ? "Te queda una tilde" : "Te quedan dos tildes"}.</div>`, "v5mal"); G.tras(3200, () => ronda(api, true)); return; }
          if (op.municion) { mk.ponFrase(conExp(marcada(d.w), `Sin tildes. ${expl()}`), "v5mal"); pierde(api, { m: m === d.w ? "" : m, b: d.w, p: explicarTilde(d.w) }, clamp(x - 10, 10, G.W - 50), y - 30); return; }
          G.mal({ m: m === d.w ? "" : m, b: d.w, p: explicarTilde(d.w) }, clamp(x - 10, 10, G.W - 50), y - 30);
          mk.ponFrase(`<div class="v5exp">No. ${expl()} Repítela.</div>`, "v5mal");
          if (!G.acabado) G.tras(3400, () => ronda(api, true));
        }
      };
      const ronda = (api, misma) => {
        api.limpia(); hecha = false; const { W, SUE, sx } = api;
        const maxSil = W < 430 ? 3 : 4;
        if (!misma) {
          if (op.total && n >= op.total) return G.fin();
          n++; intentos = 0; let e = pick(FRASES_TILDE); for (let q = 0; q < 30 && (hechas.has(e[1]) || analizar(e[1]).silabas.length > maxSil); q++) e = pick(FRASES_TILDE);
          hechas.add(e[1]); if (hechas.size > 30) hechas.clear(); d = { w: e[1], a: analizar(e[1]), s: e[0] };
          mk.ponPantalla(n, op.total ? `Palabra ${n} de ${op.total}` : ""); quedan = 3;
          if (op.cartel && n === 1) cartelJuego(G, `<p>Lanza la tilde a la sílaba que la lleva.</p><p>Si la palabra no lleva tilde, ${pap ? "encéstala en la papelera" : fuera === "nota" ? "lánzala a la nota «sin tilde»" : fuera === "goma" ? "dale a la goma" : fuera === "margen" ? "lánzala fuera, por la derecha" : "pulsa «No lleva tilde»"}.</p>`, "", 4.5);
          if (op.din === "mixto") disp = ["fila", "torre", "escalera"][(n - 1) % 3];
          if (op.din === "viento") { viento = n < 2 ? 0 : (n % 2 ? 1 : -1) * Math.min(0.42, 0.12 + n * 0.035); api.viento(viento); }
        } else quedan = api.tildes;
        mk.ponFrase(marcada(""));
        const N = d.a.silabas.length, xa = fuera === "papelera" ? Math.max(sx + 118, W * 0.43) : Math.max(sx + 74, W * (fuera === "nota" || fuera === "papelera2" ? 0.33 : 0.36)), ancho = (fuera === "margen" ? W - 34 : W - 10) - xa, col = fuera === "papelera2" ? (ancho - 66) / N : ancho / (fuera === "nota" ? N + 1 : N);
        // papelera «Sin tilde»: dos paredes fijas; la tilde cuenta cuando cae dentro. Cerca del tirachinas (papelera) o al final de la fila (papelera2).
        if (pap) { bx = fuera === "papelera" ? sx + 62 : W - 38; api.caja(bx - 27, SUE - 23, 5, 46, "papelera", { fijo: true }); api.caja(bx + 27, SUE - 23, 5, 46, "papelera", { fijo: true }); }
        if (fuera === "goma") { gx = W - 40; gy = 150; api.caja(gx, gy + 6, 70, 10, "regla", { fijo: true }); api.caja(gx, gy - 16, 40, 30, "goma", { diana: true, k: -1 }); }
        if (n >= 4 && !op.din) { const h = Math.min(100, 40 + n * 5); api.caja(xa - 16, SUE - h / 2, 10, h, "lapiz"); }
        // dinámicas de la versión: lápiz clavado delante (obliga a tirar por encima) o regla de techo (obliga a tirar tenso)
        if (op.din === "lapiz") { const h = Math.min(165, 78 + n * 10); api.caja(xa - 20, SUE - h / 2, 12, h, "lapiz", { fijo: true }); }
        if (op.din === "techo" || (op.techoEsc && disp === "escalera")) api.caja((xa + W - 6) / 2, SUE - 158, W - 6 - xa, 10, "regla", { fijo: true });
        if (op.din === "torre" || disp === "torre") {
          // una sola pila: de abajo arriba, «sin tilde» y las sílabas de la última a la primera (se lee de arriba abajo)
          const cx = xa + ancho * (fuera === "papelera2" ? 0.32 : 0.55), pisos = (pap ? [] : [{ t: "sin tilde", k: -1 }]).concat(d.a.silabas.map((s, i) => ({ t: quitarTildes(s), k: i })).reverse()); let y = SUE; sil = [];
          pisos.forEach((p, q) => { const hh = 18; api.caja(cx + (q % 2 ? 3 : -3), y - hh / 2, 82 - (q % 2) * 8, hh, "libro2", { color: p.k < 0 ? "#3a3a3a" : LIBROS2[(q * 2 + n) % LIBROS2.length] }); y -= hh; const b = api.caja(cx, y - 14, p.k < 0 ? 68 : clamp(api.ancho(p.t, 17) + 18, 52, 74), 28, "nota", { txt: p.t, tam: p.k < 0 ? 13 : 17, diana: true, k: p.k, color: p.k < 0 ? "#fff" : undefined }); y -= 28; if (p.k >= 0) sil[p.k] = b; });
          api.carga(op.municion ? quedan : 99); return;
        }
        const escal = op.din === "techo" || disp === "escalera"; const alturas = escal ? [0, 1, 2, 3] : n < 2 ? [1, 1, 1, 1] : shuffle([0, 1, 2, 3]).slice(0, N).map((a) => (n < 4 ? Math.min(a, 2) : a));
        sil = d.a.silabas.map((s, i) => {
          const cx = xa + col * (i + 0.5), bw = Math.min(col - 8, 46); let y = SUE;
          for (let k = 0; k < alturas[i]; k++) { if (op.real) { const hh = [22, 18, 26, 20][(i + k * 3 + n) % 4], ww = Math.min(col - 6, 72) - [0, 10, 4, 14][(i * 3 + k + n) % 4]; api.caja(cx + (k % 2 ? 3 : -3), y - hh / 2, ww, hh, "libro2", { color: LIBROS2[(i * 2 + k * 3 + n) % LIBROS2.length] }); y -= hh; continue; } api.caja(cx + (k % 2 ? 2 : -2), y - 11, bw, 22, "libro", { color: LIBROS[(i * 2 + k + n) % LIBROS.length] }); y -= 22; }
          const t = quitarTildes(s), w = clamp(api.ancho(t, 17) + 16, 34, col - 4);
          return api.caja(cx, y - 15, w, 30, "nota", { txt: t, tam: 17, diana: true, k: i });
        });
        if (fuera === "nota") { const cx = xa + col * (N + 0.5), hh = 24; let y0 = SUE - hh; api.caja(cx, SUE - hh / 2, Math.min(col - 6, 64), hh, "libro2", { color: "#3a3a3a" }); if (escal) for (let k = 1; k <= Math.min(N, 3); k++) { api.caja(cx + (k % 2 ? 3 : -3), y0 - 10, Math.min(col - 6, 64) - (k % 2) * 8, 20, "libro2", { color: "#3a3a3a" }); y0 -= 20; } api.caja(cx, y0 - 15, Math.min(col - 2, 66), 30, "nota", { txt: "sin tilde", tam: 13, diana: true, k: -1, color: "#fff" }); }
        if (boton) { boton.disabled = false; boton.onclick = () => { if (hecha || G.acabado) return; boton.disabled = true; api.gasta(); juzga(api, -1, W - 90, 70); }; }
        api.carga(op.municion ? quedan : 99);
      };
      const agotada = (api) => { hecha = true; api.bloquea(); mk.ponFrase(conExp(marcada(d.w), `Sin tildes. ${expl()}`), "v5mal"); pierde(api, { m: "", b: d.w, p: explicarTilde(d.w) }, G.W / 2 - 20, 120); };
      tirachinas(G, M, K, {
        tema: "cuaderno", kv: 0.215, sinCola: true, sinPared: fuera === "margen", antes: () => { mk = marcoJuego(G, op.baja ? 62 : 92); if (fuera === "boton") { boton = document.createElement("button"); boton.className = "t4no"; boton.textContent = "No lleva tilde"; boton.addEventListener("pointerdown", (e) => e.stopPropagation()); G.z.appendChild(boton); } },
        ronda: (api) => ronda(api, false),
        toca: (api, o, b) => juzga(api, o.o10.k, b.position.x, b.position.y),
        paso: (api, b) => { if (pap && Math.abs(b.position.x - bx) < 21 && b.position.y > api.SUE - 34) return juzga(api, -1, bx, api.SUE - 50); if (fuera === "margen" && b.position.x > api.W + 12 && b.position.y < api.SUE - 10) juzga(api, -1, api.W - 30, clamp(b.position.y, 40, api.SUE - 40)); },
        sinDiana: (api) => { if (hecha) return; if (op.municion && api.tildes === 0) return agotada(api); G.texto(op.municion ? (api.tildes === 1 ? "Sin tocar nada: te queda una" : "Sin tocar nada: te quedan dos") : "Sin tocar nada: otra vez", G.W / 2 - 100, 120); },
        fondo: (api) => {
          const { c, W, SUE } = api;
          if (op.din === "viento" && viento) { const f = Math.abs(viento) > 0.3 ? "fuerte" : Math.abs(viento) > 0.2 ? "medio" : "flojo"; api.texto(`Viento ${viento > 0 ? "a favor" : "en contra"}, ${f}`, W / 2, 16, 13, "#111", "system-ui, sans-serif", 800); c.lineWidth = 2; c.strokeStyle = "rgba(27,42,107,.45)"; const t = (performance.now() / 1000) * viento * 260; for (let i = 0; i < 6; i++) { const x = (((i * 71 + t) % W) + W) % W, y = 40 + ((i * 53) % 150); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y); c.stroke(); } }
          if (pap) {
            // papelera: de rejilla (cerca del tirachinas) o cubo azul (al final de la fila), siempre con su rótulo «Sin tilde»
            const a = 30, b2 = 23, h = 46, y0 = SUE - h; c.lineWidth = 2; c.strokeStyle = "#111";
            c.beginPath(); c.moveTo(bx - a, y0); c.lineTo(bx + a, y0); c.lineTo(bx + b2, SUE); c.lineTo(bx - b2, SUE); c.closePath();
            if (fuera === "papelera") { c.fillStyle = "#e9eef2"; c.fill(); c.save(); c.clip(); c.lineWidth = 1; c.strokeStyle = "rgba(17,17,17,.55)"; for (let k = -8; k <= 8; k++) { c.beginPath(); c.moveTo(bx + k * 9 - 20, y0); c.lineTo(bx + k * 9 + 20, SUE); c.stroke(); c.beginPath(); c.moveTo(bx + k * 9 + 20, y0); c.lineTo(bx + k * 9 - 20, SUE); c.stroke(); } c.restore(); c.lineWidth = 2; c.strokeStyle = "#111"; c.beginPath(); c.moveTo(bx - a, y0); c.lineTo(bx + a, y0); c.lineTo(bx + b2, SUE); c.lineTo(bx - b2, SUE); c.closePath(); c.stroke(); }
            else { c.fillStyle = "#3b82c4"; c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(bx - a + 8, y0 + 4, 6, h - 8); }
            c.fillStyle = "#111"; c.beginPath(); c.roundRect(bx - a - 3, y0 - 5, a * 2 + 6, 7, 3); c.fill();
            c.fillStyle = "#ffe600"; c.fillRect(bx - 27, y0 + 14, 54, 19); c.lineWidth = 2; c.strokeStyle = "#111"; c.strokeRect(bx - 27, y0 + 14, 54, 19); api.texto("Sin tilde", bx, y0 + 24, 11.5, "#111", "system-ui, sans-serif", 800);
          }
          // las tildes que quedan por lanzar esperan en el suelo, a la izquierda; las gastadas dejan su hueco
          if (op.municion) { const esp = api.tildes - (api.cargada ? 1 : 0); for (let i = 0; i < 2; i++) { const x = 15 + i * 22, y = SUE - 11; if (i < esp) api.tildeDib(x, y, 9); else { c.setLineDash([3, 3]); c.lineWidth = 1.5; c.strokeStyle = "#111"; c.beginPath(); c.arc(x, y, 9, 0, 6.3); c.stroke(); c.setLineDash([]); } } }
          if (fuera === "goma") { c.fillStyle = "#ffe600"; c.fillRect(gx - 36, gy - 66, 72, 24); c.lineWidth = 2; c.strokeStyle = "#111"; c.strokeRect(gx - 36, gy - 66, 72, 24); api.texto("sin tilde", gx, gy - 53, 13, "#111", "system-ui, sans-serif", 800); }
          else if (fuera === "margen") { c.fillStyle = "rgba(255,158,203,.35)"; c.fillRect(W - 26, 0, 26, SUE); c.setLineDash([7, 6]); c.lineWidth = 3; c.strokeStyle = "#e02020"; c.beginPath(); c.moveTo(W - 26, 0); c.lineTo(W - 26, SUE); c.stroke(); c.setLineDash([]); c.save(); c.translate(W - 12, SUE / 2); c.rotate(-Math.PI / 2); api.texto("Sin tilde: lánzala fuera, por aquí", 0, 0, 13, "#111", "system-ui, sans-serif", 800); c.restore(); }
        },
      });
    });
  };

  // Letras que caen, al modo del Tetris de verdad: el campo es una pila de filas (palabras con hueco) que sube sola.
  // Cae una letra: tocas la fila donde encaja; la fila se borra y todo lo de arriba baja. Un fallo no deja nada roto:
  // cuesta una fila más. Se remonta como en el Tetris, borrando filas. datos: "palabras" o "frases".
  const filasRun = (datos) => (G) => {
    const { W, H, z } = G, RH = 42, MAX = Math.floor((H - 96) / RH), frs = datos === "frases", mk = marcoJuego(G, 66);
    z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = "";
    const tope = document.createElement("div"); tope.className = "f5tope"; tope.style.top = H - 4 - MAX * RH - 4 + "px"; z.appendChild(tope);
    const SIN = { á: "a", é: "e", í: "i", ó: "o", ú: "u" }, MODOS = ["BV", "TIL", "H", "GJ", "TIL", "LLY"], NOM = { BV: "b y v", H: "la hache", GJ: "g y j", LLY: "ll e y", TIL: "con tilde o sin ella" };
    const grupos = frs ? shuffle(frasesCortas(40)) : null;
    let filas = [], pieza = null, pant = 0, modo = "", vocal = "o", borradas = 0, sube = 0, espera = 0.6, hold = 0, cnt = 0;
    const conVocal = () => {
      for (let q = 0; q < 400; q++) {
        const d = tp(), w = d.w; if (w.length > 9) continue;
        let k = [...w].findIndex((ch) => SIN[ch]);
        if (k < 0) { const sl = d.a.silabas[d.a.tonica], vs = [...sl].map((ch, i) => (/[aeiou]/.test(ch) ? i : -1)).filter((i) => i >= 0); if (vs.length !== 1) continue; k = d.a.silabas.slice(0, d.a.tonica).join("").length + vs[0]; }
        const ok = w[k], base = SIN[ok] || ok; if (base !== vocal) continue;
        return { w, pre: w.slice(0, k), post: w.slice(k + 1), ok, p: explicarTilde(w) };
      }
      return null;
    };
    const dato = () => {
      if (frs) { const f = pick(grupos[(pant - 1) % grupos.length]), [pre, post] = f.q.split("___"); return { w: f.q.replace("___", f.o[f.a]), pre, post, ok: f.o[f.a], mal: f.o[1 - f.a], p: f.x || "" }; }
      if (modo === "TIL") { const d = conVocal(); if (d) return d; }
      const fam = modo === "TIL" ? "BV" : modo; let d = hu(fam); for (let q = 0; q < 60 && d.w.length > 9; q++) d = hu(fam);
      return { w: d.w, pre: d.pre, post: d.post, ok: d.ok, p: regla(d.c) };
    };
    const coloca = () => filas.forEach((f, i) => { f.s.style.transform = `translate(0px,${H - 4 - (i + 1) * RH}px)`; f.y = H - 4 - (i + 1) * RH; });
    const pantalla = () => { pant++; modo = MODOS[(pant - 1) % MODOS.length]; if (modo === "TIL") { vocal = pick(["a", "e", "i", "o"]); if (!conVocal()) vocal = "o"; } mk.ponPantalla(pant); pregunta(); };
    const pregunta = () => { mk.ponFrase(frs ? "Toca la frase donde encaja la palabra que cae" : `<small>${modo === "TIL" ? `La «${vocal}», ${NOM.TIL}` : NOM[modo].replace(/^./, (ch) => ch.toUpperCase())}</small>Toca la palabra donde encaja la letra que cae`); hold = 0; };
    const empuja = () => {
      let d = dato(); for (let q = 0; q < 15 && filas.some((f) => f.d.w === d.w); q++) d = dato();
      const s = document.createElement("div"); s.className = "f5fila" + (frs ? " f5fr" : ""); s.style.width = W - 16 + "px"; s.style.background = NOTAS[cnt++ % NOTAS.length];
      s.innerHTML = `${escH(d.pre)}<span class="jgap">${frs ? "____" : "_"}</span>${escH(d.post)}`; s.style.transform = `translate(0px,${H}px)`; z.appendChild(s);
      const f = { s, d }; filas.unshift(f);
      s.addEventListener("pointerdown", (e) => { e.preventDefault(); if (pieza && !pieza.va && !f.fuera && !G.acabado) { pieza.va = f; sonido(480, 0.04, "square"); } });
      void s.offsetWidth; coloca();
      if (filas.length > MAX) G.tras(450, () => G.fin());
    };
    const suelta = () => {
      const vivas = filas.filter((f) => !f.fuera); if (!vivas.length) return;
      const letra = pick(vivas).d.ok, s = document.createElement("div"); s.className = "f5pieza" + (letra.length > 2 || letra === "" ? " f5larga" : ""); s.textContent = letra === "" ? "sin h" : letra; z.appendChild(s);
      pieza = { s, letra, x: W / 2 - s.offsetWidth / 2, y: -50, va: null }; s.style.transform = `translate(${pieza.x}px,-50px)`;
    };
    const borra = (f) => {
      f.fuera = true; f.s.innerHTML = escH(f.d.pre) + `<b>${escH(f.d.ok)}</b>` + escH(f.d.post); f.s.classList.add("f5ok"); borradas++;
      G.bien(1, W / 2 - 10, f.y - 6); mk.ponFrase(`Bien: <b>${escH(f.d.w)}</b>`, "v5ok"); hold = G.t + 1;
      G.tras(260, () => { f.s.remove(); filas.splice(filas.indexOf(f), 1); coloca(); while (filas.length < 3) empuja(); if (borradas % 8 === 0) pantalla(); });
    };
    const falla = (f) => {
      const mal = f.d.pre + pieza.letra + f.d.post; G.fallos.push({ m: frs ? mal : mal + (pieza.letra === "" ? " (sin h)" : ""), b: f.d.w, p: f.d.p }); G.combo = 0; G.hud(); sonido(150, 0.15, "square");
      f.s.classList.remove("f5mal"); void f.s.offsetWidth; f.s.classList.add("f5mal");
      mk.ponFrase(`<div class="v5exp">No encaja ahí: <s>${escH(mal.replace(/[.!?…]+$/, ""))}</s>. ${escH(f.d.p).slice(0, 150)} Sube una fila.</div>`, "v5mal"); hold = G.t + 3;
      empuja();
    };
    pantalla(); empuja(); empuja(); empuja();
    G.loop((dt) => {
      if (hold && G.t > hold) pregunta();
      sube += dt; const cada = Math.max(4.5, 10 - pant * 0.8); if (sube > cada) { sube = 0; empuja(); }
      if (!pieza) { espera -= dt; if (espera <= 0 && !G.acabado) suelta(); return; }
      const p = pieza;
      if (p.va) {
        const f = p.va, tx = W / 2 - p.s.offsetWidth / 2, ty = f.y - 6, dx = tx - p.x, dy = ty - p.y, L = Math.hypot(dx, dy), paso = 1100 * dt;
        if (L > paso && !f.fuera) { p.x += (dx / L) * paso; p.y += (dy / L) * paso; p.s.style.transform = `translate(${p.x}px,${p.y}px)`; return; }
        p.s.remove(); pieza = null; espera = 0.45; if (f.fuera) return;
        if (p.letra === f.d.ok) borra(f); else { pieza = p; falla(f); pieza = null; }
        return;
      }
      const cima = H - 4 - filas.length * RH - 50; p.y += (30 + pant * 4) * dt; p.s.style.transform = `translate(${p.x}px,${p.y}px)`;
      if (p.y >= cima) { p.s.remove(); pieza = null; espera = 0.45; G.combo = 0; G.hud(); mk.ponFrase("Se te pasó la letra: sube una fila", "v5mal"); hold = G.t + 1.6; sonido(150, 0.15, "square"); empuja(); }
    });
  };

  // Rompemuros con muro de verdad: ladrillos de distintos tamaños (los anchos llevan palabra, los pequeños son de relleno),
  // ladrillos duros, potenciadores y base verde que se pone roja al fallar.
  // modo "dos": del ladrillo caen las dos formas y hay que coger la buena. modo "una": cae una sola palabra, bien o mal escrita:
  // se coge si está bien y se esquiva si está mal.
  const rompeRun = (modo, op = {}) => (G) => {
    const { W, H, z } = G, PY = H - 24, mk = marcoJuego(G, 58), COL = ["#ffe600", "#58c7ff", "#ff9ecb", "#9dff6a", "#ffb14a", "#c9a7ff"], FAMR = [["BV", "b y v"], ["H", "la hache"], ["GJ", "g y j"], ["LLY", "ll e y"]];
    z.classList.add("jcolor", "f-folio"); G.ctl.innerHTML = "";
    const PW0 = op.ancha ? 128 : 84;
    let PW = PW0, px = W / 2, vx = 0, vy = 0, bx = 0, by = 0, lads = [], caps = [], muro = 0, pegada = 1, largo = 0, lento = 0, rapido = 0, hold = 0, objetivo = null, usadas = new Set();
    const conFrase = modo === "frase" || modo === "racha", conVel = modo === "frase";
    // modo "racha": sin fichas de ayuda. La ayuda se gana acertando: cada decisión buena alarga la base un tramo; coger una mal escrita la devuelve a su tamaño.
    let racha = 0; const crece = (x) => { if (modo !== "racha" || op.fija) return; racha++; const n = Math.min(PW0 + 48, PW0 + racha * 12); if (n > PW) { PW = n; G.texto("Base más larga", clamp(x - 60, 4, W - 150), PY - 64); } };
    const fraseDe = (c, resuelta) => escH(c.q).replace("___", resuelta ? `<b>${escH(c.f.b)}</b>` : `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`);
    const el = (cls, txt = "") => { const s = document.createElement("div"); s.className = cls; s.textContent = txt; z.appendChild(s); return s; };
    const pon = (s, x, y) => { s.x = x; s.y = y; s.style.transform = `translate(${x}px,${y}px)`; };
    const pala = el("r6pala"), bola = el("jsp c-bola");
    const luz = (cls) => { pala.classList.remove("r6mal", "r6bien"); void pala.offsetWidth; pala.classList.add(cls); setTimeout(() => pala.classList.remove(cls), 450); };
    const pregunta = () => { hold = 0; if (conFrase) { objetivo = null; return mk.ponFrase(`<small>Muro ${muro}: ${FAMR[(muro - 1) % FAMR.length][1]}</small>Rompe un ladrillo con letras`); } mk.ponFrase(`<small>Muro ${muro}: ${FAMR[(muro - 1) % FAMR.length][1]}</small>${modo === "dos" ? "Rompe y coge la palabra bien escrita" : "Coge la que está bien y esquiva la que está mal"}`); };
    const levanta = () => {
      muro++; mk.ponPantalla(muro); const fam = FAMR[(muro - 1) % FAMR.length][0], U = (W - 12) / 6, filas = Math.min(7, 4 + Math.floor(muro / 2)); let k = 0;
      for (let f = 0; f < filas; f++) {
        // cada fila reparte seis unidades entre un ladrillo de palabra (tres o cuatro) y ladrillos pequeños (una o dos)
        const ancho = f % 2 ? 4 : 3, resto = 6 - ancho, partes = resto === 3 ? pick([[1, 2], [2, 1], [1, 1, 1]]) : pick([[1, 1], [2]]), pos = rnd(partes.length + 1);
        const orden = partes.slice(0, pos).concat([-ancho], partes.slice(pos)); let x = 6;
        for (const u of orden) {
          const w = Math.abs(u) * U - 4, s = el("r6lad"); s.style.width = w + "px"; s.style.background = COL[k++ % COL.length]; s.w = w; s.h = 24; pon(s, x + 2, 8 + f * 28);
          const l = { s, hp: 1 };
          if (u < 0 || (op.masAbc && conFrase && (u === 2 || rnd(3) === 0))) { if (modo === "dos") { let d = hu(fam); for (let q = 0; q < 40 && (d.w.length > 9 || lads.some((o) => o.d && o.d.w === d.w)); q++) d = hu(fam); l.d = d; s.innerHTML = `${escH(d.pre)}<span class="jgap">_</span>${escH(d.post)}`; } else if (conFrase) { let e = pick(FRASES_CORTAS[fam]); for (let q = 0; q < 40 && usadas.has(e[1]); q++) e = pick(FRASES_CORTAS[fam]); usadas.add(e[1]); if (usadas.size > 14) usadas.clear(); l.fr = e; s.textContent = "abc"; s.classList.add("r6abc"); } else { let d = bm(fam); for (let q = 0; q < 40 && d.txt.length > 9; q++) d = bm(fam); l.b = d; s.textContent = "?"; } }
          else if (conVel && u === 2 && !lads.some((o) => o.vel === "rapida")) { l.vel = "rapida"; s.textContent = "Rápido"; s.classList.add("r6vel"); }
          else if (conVel && u === 2 && !lads.some((o) => o.vel === "lenta")) { l.vel = "lenta"; s.textContent = "Lento"; s.classList.add("r6vel"); }
          else if (muro >= 2 && rnd(4) === 0) { l.hp = 2; s.classList.add("r6duro"); }
          lads.push(l); x += Math.abs(u) * U;
        }
      }
      // que en cada muro haya siempre un «Rápido» y un «Lento»
      if (conVel) for (const [v, t] of [["rapida", "Rápido"], ["lenta", "Lento"]]) if (!lads.some((o) => o.vel === v)) { const o = pick(lads.filter((q) => !q.fr && !q.vel && q.hp === 1)); if (o) { o.vel = v; o.s.textContent = t; o.s.classList.add("r6vel"); } }
      pregunta();
    };
    const mueve = (e) => { px = clamp(G.xy(e).x, PW / 2, W - PW / 2); };
    if (op.libre) {
      // Sin puntería: se arrastra desde cualquier punto del juego o de la zona de debajo, y la base se mueve lo que se mueva el dedo (un poco más).
      const zona = document.createElement("div"); zona.className = "r6zona"; zona.textContent = "Arrastra el dedo por aquí o por el juego."; G.el.appendChild(zona);
      let x0 = null, p0 = 0;
      for (const t of [z, zona]) {
        t.addEventListener("pointerdown", (e) => { x0 = e.clientX; p0 = px; try { t.setPointerCapture(e.pointerId); } catch {} });
        t.addEventListener("pointermove", (e) => { if (x0 != null) px = clamp(p0 + (e.clientX - x0) * 1.3, PW / 2, W - PW / 2); });
        t.addEventListener("pointerup", () => { x0 = null; }); t.addEventListener("pointercancel", () => { x0 = null; });
      }
    } else { z.addEventListener("pointerdown", mueve); z.addEventListener("pointermove", mueve); }
    G.teclas({ ArrowLeft: () => (px = clamp(px - 36, PW / 2, W - PW / 2)), ArrowRight: () => (px = clamp(px + 36, PW / 2, W - PW / 2)) });
    const suelta = (l) => {
      const s = l.s, cxm = clamp(s.x + s.w / 2, 70, W - 70);
      if (l.d && caps.length < 4) { const d = l.d, mala = d.pre + d.ops.find((o) => o !== d.ok) + d.post, izq = Math.random() < 0.5; [[d.w, true], [mala, false]].forEach(([t, bien], i) => { const c = el("r6cap", t); c.bien = bien; c.f = { m: mala, b: d.w, p: regla(d.c) }; c.w = c.offsetWidth; pon(c, clamp(cxm + ((i === 0) === izq ? -1 : 1) * 62 - c.w / 2, 2, W - c.w - 2), s.y + 20); caps.push(c); }); }
      else if (l.b) { const d = l.b, c = el("r6cap", d.txt); c.bien = d.bien; c.sola = true; c.f = fBM(d); c.w = c.offsetWidth; pon(c, clamp(cxm - c.w / 2, 2, W - c.w - 2), s.y + 20); caps.push(c); }
      else if (l.fr) { const [q, ok, mal] = l.fr, bien = Math.random() < 0.5, c = el("r6cap", bien ? ok : mal); c.bien = bien; c.sola = true; c.q = q; c.f = { m: mal, b: ok, p: "" }; c.w = c.offsetWidth; pon(c, clamp(cxm - c.w / 2, 2, W - c.w - 2), s.y + 20); caps.push(c); }
      else if (l.vel) { const c = el("r6cap r6pot", l.vel === "rapida" ? "Rápido" : "Lento"); c.pot = l.vel; c.w = c.offsetWidth; pon(c, clamp(cxm - c.w / 2, 2, W - c.w - 2), s.y + 20); caps.push(c); }
      else if (!l.d && !conFrase && rnd(7) === 0 && !caps.some((c) => c.pot)) { const tipo = pick(["larga", "lenta"]), c = el("r6cap r6pot", tipo === "larga" ? "Base larga" : "Bola lenta"); c.pot = tipo; c.w = c.offsetWidth; pon(c, clamp(cxm - c.w / 2, 2, W - c.w - 2), s.y + 20); caps.push(c); }
    };
    levanta();
    // op.cartel: cartel al empezar y al tocar una mal escrita; mientras está, el juego se para (solo se mueve la base) y después sigue solo.
    // op.acelera: a partir de cuatro aciertos la bola va un 10 % más rápida, y un 5 % más cada tres aciertos, hasta un 40 %.
    let quieto = false; const ritmo = () => (op.acelera === "suave" ? 1 + Math.min(0.45, G.aciertos * 0.03) : op.acelera && G.aciertos >= 4 ? Math.min(1.4, 1.1 + Math.floor((G.aciertos - 4) / 3) * 0.05) : 1);
    // op.muerte: sin vidas. Tocar una mal escrita o perder la bola y la partida vuelve a empezar desde el muro 1, sola; se guarda la mejor marca.
    let mejor = 0;
    const reinicia = () => {
      mejor = Math.max(mejor, G.puntos); lads.forEach((l) => l.s.remove()); lads = []; caps.forEach((c) => c.remove()); caps = []; muro = 0; racha = 0; PW = PW0; largo = lento = rapido = 0; usadas.clear();
      G.puntos = 0; G.combo = 0; G.aciertos = 0; G.nivel = 0; G.hud(); levanta(); pegada = 1.2;
      mk.ponFrase(mejor ? `Otra vez desde el principio. Tu mejor marca: ${mejor} ${mejor === 1 ? "punto" : "puntos"}` : "Otra vez desde el principio"); hold = G.t + 2.2; objetivo = null;
    };
    const cartel = (html, cls, fin, seg = 3) => { quieto = true; cartelJuego(G, html, cls, seg, () => { quieto = false; if (hold) hold = G.t; if (fin) fin(); }); };
    if (op.cartel) cartel(`<p>Toca con la barra las palabras <span class="r14ok">bien escritas</span>.</p><p>Deja pasar las <span class="r14no">mal escritas</span>.</p>`, "", null, 4);
    G.loop((dt) => {
      if (quieto) { pala.style.width = PW + "px"; px = clamp(px, PW / 2, W - PW / 2); pon(pala, px - PW / 2, PY); return; }
      if (hold && G.t > hold) pregunta();
      if (largo > 0) { largo -= dt; if (largo <= 0) PW = PW0; } if (lento > 0) lento -= dt; if (rapido > 0) rapido -= dt;
      // La franja enseña la frase de la palabra que está más cerca de la base.
      if (conFrase && !hold) { const o = caps.filter((c) => c.q).sort((a, b) => b.y - a.y)[0] || null; if (o !== objetivo) { objetivo = o; if (o) mk.ponFrase(fraseDe(o)); else pregunta(); } }
      pala.style.width = PW + "px"; px = clamp(px, PW / 2, W - PW / 2); pon(pala, px - PW / 2, PY);
      if (pegada > 0) { pegada -= dt; bx = px - 7; by = PY - 16; pon(bola, bx, by); if (pegada <= 0) { const v = 205 + muro * 16; vx = (Math.random() < 0.5 ? -1 : 1) * v * 0.55; vy = -v * 0.84; } }
      else {
        const fr = (lento > 0 ? 0.6 : rapido > 0 ? 1.4 : 1) * ritmo(); let x = bx + vx * dt * fr, y = by + vy * dt * fr;
        if (x < 0) { x = 0; vx = Math.abs(vx); } if (x > W - 14) { x = W - 14; vx = -Math.abs(vx); } if (y < 0) { y = 0; vy = Math.abs(vy); }
        if (vy > 0 && y + 14 >= PY && y + 14 <= PY + 18 && x + 7 > px - PW / 2 - 6 && x + 7 < px + PW / 2 + 6) { const v = Math.hypot(vx, vy), r = clamp((x + 7 - px) / (PW / 2), -1, 1) * 1.05; vx = v * Math.sin(r); vy = -v * Math.cos(r); y = PY - 14; sonido(330, 0.04); }
        for (const l of lads) {
          const s = l.s; if (x + 14 < s.x || x > s.x + s.w || y + 14 < s.y || y > s.y + s.h) continue;
          const ox = Math.min(x + 14 - s.x, s.x + s.w - x), oy = Math.min(y + 14 - s.y, s.y + s.h - y); if (ox < oy) vx = -vx; else vy = -vy;
          if (--l.hp > 0) { s.classList.remove("r6duro"); sonido(260, 0.05, "square"); break; }
          lads.splice(lads.indexOf(l), 1); s.classList.add("jpum"); setTimeout(() => s.remove(), 220); sonido(520, 0.05, "square"); suelta(l); break;
        }
        bx = x; by = y; pon(bola, x, y);
        if (y > H + 10) { caps.forEach((c) => c.remove()); caps = []; G.golpe(px - 30, PY - 40, "¡Se escapó!"); luz("r6mal"); if (G.acabado) return; if (op.muerte) return reinicia(); pegada = 0.8; }
      }
      for (const c of caps.slice()) {
        pon(c, c.x, c.y + (c.pot ? 110 : 82 + muro * 4) * dt); const fuera = () => { caps.splice(caps.indexOf(c), 1); c.remove(); };
        const coge = c.y + 26 >= PY && c.y < PY + 14 && c.x + c.w > px - PW / 2 && c.x < px + PW / 2;
        if (coge) {
          fuera();
          if (c.pot) { if (c.pot === "larga") { PW = 130; largo = 12; } else if (c.pot === "rapida") { rapido = 12; lento = 0; } else { lento = 12; rapido = 0; } G.texto({ larga: "Base larga", lenta: conFrase ? "Lento, 12 segundos" : "Bola lenta", rapida: "Rápido: puntos dobles" }[c.pot], clamp(px - 70, 4, W - 170), PY - 40); sonido(880, 0.12); luz("r6bien"); continue; }
          if (c.bien) { G.bien(rapido > 0 ? 4 : 2, px - 10, PY - 40); luz("r6bien"); crece(px); mk.ponFrase(c.q ? fraseDe(c, true) : `Bien: <b>${escH(c.f.b)}</b>`, "v5ok"); hold = G.t + 1.2; if (!c.sola) { const o = caps.find((q) => q.f === undefined ? false : q.f.b === c.f.b && !q.bien); if (o) { caps.splice(caps.indexOf(o), 1); o.remove(); } } }
          else if (op.cartel) {
            luz("r6mal"); if (modo === "racha") { racha = 0; PW = PW0; } const ultima = G.vidas <= 1; if (!ultima) G.mal(c.f, px - 10, PY - 40); else sonido(150, 0.15, "square");
            mk.ponFrase(c.q ? `<small>Tocaste <s>${escH(c.f.m)}</s></small>${fraseDe(c, true)}` : `Tocaste <s>${escH(c.f.m)}</s>: se escribe <b>${escH(c.f.b)}</b>`, "v5mal"); hold = G.t + 0.01;
            cartel(`<small>Has tocado una palabra mal escrita</small><p class="r14pal"><s>${escH(c.f.m)}</s></p><p>Se escribe <span class="r14ok">${escH(c.f.b)}</span>.</p>${c.q ? `<p class="r14fr">${fraseDe(c, true)}</p>` : ""}`, "r14mal", op.muerte ? () => { G.mal(c.f); reinicia(); } : ultima ? () => G.mal(c.f) : null);
            return;
          }
          else { luz("r6mal"); if (modo === "racha") { racha = 0; PW = PW0; } G.mal(c.f, px - 10, PY - 40); mk.ponFrase(c.q ? `<small>Cogiste <s>${escH(c.f.m)}</s></small>${fraseDe(c, true)}` : `<div class="v5exp">Cogiste <s>${escH(c.f.m)}</s>: se escribe <b>${escH(c.f.b)}</b>. ${escH(c.f.p).slice(0, 110).replace(/^./, (ch) => ch.toUpperCase())}</div>`, "v5mal"); hold = G.t + 3; if (G.acabado) return; }
        } else if (c.y > H) { fuera(); if (c.sola && !c.bien) { G.bien(rapido > 0 ? 2 : 1, c.x, H - 60); crece(px); mk.ponFrase(c.q ? `<small>Bien esquivada</small>${fraseDe(c, true)}` : `Bien esquivada: se escribe <b>${escH(c.f.b)}</b>`, "v5ok"); hold = G.t + 1.4; } }
      }
      if (!lads.length && !G.acabado) { G.puntos += 5; G.hud(); G.texto("¡Muro roto! +5", W / 2 - 70, H / 2, "jtgrande"); G.nivel++; levanta(); pegada = 0.9; }
    });
  };

  // Letras que caen, con bloques de varios tamaños: cada palabra con hueco es un bloque tan ancho como ella, y los bloques
  // se van acumulando con el tiempo, unos sobre otros. Cae una letra: tocas el bloque donde encaja, el bloque se borra y lo
  // de encima baja. op.frases: bloques de frase corta y cae la palabra. op.linea: cuatro aciertos seguidos borran la fila de abajo.
  const bloquesRun = (op = {}) => (G) => {
    const { W, H, z } = G, NC = 6, U = (W - 8) / NC, RH = 40, MAXR = Math.floor((H - 100) / RH), mk = marcoJuego(G, 62);
    z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = "";
    const tope = document.createElement("div"); tope.className = "f5tope"; tope.style.top = H - 4 - MAXR * RH - 2 + "px"; z.appendChild(tope);
    const FM = [["BV", "b y v"], ["H", "la hache"], ["GJ", "g y j"], ["LLY", "ll e y"]];
    let bl = [], pieza = null, pant = 0, hechos = 0, sube = 0, espera = 0.8, hold = 0, cnt = 0, racha = 0, base = "";
    const dato = () => {
      const fam = FM[(pant - 1) % FM.length][0];
      if (op.frases) { const e = pick(FRASES_CORTAS[fam]), [pre, post] = e[0].split("___"); return { w: e[1], todo: e[0].replace("___", e[1]), pre, post, ok: e[1], u: e[0].length > 24 ? 4 : e[0].length > 15 ? 3 : 2, p: "" }; }
      let d = hu(fam); for (let q = 0; q < 60 && d.w.length > 10; q++) d = hu(fam);
      return { w: d.w, todo: d.w, pre: d.pre, post: d.post, ok: d.ok, u: d.w.length > 6 ? 3 : 2, p: regla(d.c) };
    };
    const alto = (c, w, menos) => { let h = 0; for (const b of bl) if (b !== menos && !b.fuera && b.c < c + w && b.c + b.u > c) h = Math.max(h, b.r + 1); return h; };
    const pinta = (b) => { b.y = H - 4 - (b.r + 1) * RH; b.s.style.transform = `translate(${4 + b.c * U}px,${b.y}px)`; };
    // gravedad: de abajo arriba, cada bloque baja hasta apoyarse
    const asienta = () => { for (const b of bl.slice().sort((a, c) => a.r - c.r)) { if (b.fuera) continue; let r = 0; for (const o of bl) if (o !== b && !o.fuera && o.r < b.r && o.c < b.c + b.u && o.c + o.u > b.c) r = Math.max(r, o.r + 1); if (r !== b.r) { b.r = r; pinta(b); } } };
    const pregunta = () => { mk.ponFrase(base); hold = 0; };
    const pantalla = () => { pant++; mk.ponPantalla(pant); base = op.frases ? "Toca la frase donde encaja la palabra que cae" : `${FM[(pant - 1) % FM.length][1].replace(/^./, (ch) => ch.toUpperCase())}: toca la palabra donde encaja la letra`; pregunta(); };
    const cae = () => {
      let d = dato(); for (let q = 0; q < 20 && bl.some((b) => b.d.w === d.w); q++) d = dato();
      // columna: la más baja de entre unas cuantas al azar, para que la pila crezca repartida
      let c = rnd(NC - d.u + 1); for (let q = 0; q < 3; q++) { const c2 = rnd(NC - d.u + 1); if (alto(c2, d.u) < alto(c, d.u)) c = c2; }
      const s = document.createElement("div"); s.className = "f5fila f5blo" + (op.frases ? " f5fr" : ""); s.style.left = "0"; s.style.width = d.u * U - 4 + "px"; s.style.background = NOTAS[cnt++ % NOTAS.length];
      s.innerHTML = `${escH(d.pre)}<span class="jgap">${op.frases ? "___" : "_"}</span>${escH(d.post)}`; z.appendChild(s);
      const b = { s, d, c, u: d.u, r: alto(c, d.u) }; s.style.transition = "none"; s.style.transform = `translate(${4 + c * U}px,-${RH}px)`; void s.offsetWidth; s.style.transition = ""; bl.push(b); pinta(b);
      s.addEventListener("pointerdown", (e) => { e.preventDefault(); if (pieza && !pieza.va && !b.fuera && !G.acabado) { pieza.va = b; sonido(480, 0.04, "square"); } });
      if (b.r >= MAXR) G.tras(500, () => G.fin());
    };
    const suelta = () => {
      const vivas = bl.filter((b) => !b.fuera); if (!vivas.length) return;
      const letra = pick(vivas).d.ok, s = document.createElement("div"); s.className = "f5pieza" + (letra.length > 2 || letra === "" ? " f5larga" : ""); s.textContent = letra === "" ? "sin h" : letra; z.appendChild(s);
      pieza = { s, letra, x: W / 2 - s.offsetWidth / 2, y: -50, va: null }; s.style.transform = `translate(${pieza.x}px,-50px)`;
    };
    const quita = (b) => { b.fuera = true; b.s.innerHTML = escH(b.d.pre) + `<b>${escH(b.d.ok)}</b>` + escH(b.d.post); b.s.classList.add("f5ok"); G.tras(260, () => { b.s.remove(); bl.splice(bl.indexOf(b), 1); asienta(); }); };
    const borra = (b) => {
      quita(b); hechos++; racha++; G.bien(1, 4 + b.c * U + 20, b.y - 6); mk.ponFrase(`Bien: <b>${escH(b.d.todo)}</b>`, "v5ok"); hold = G.t + 1;
      if (op.linea && racha % 4 === 0) { const abajo = bl.filter((o) => !o.fuera && o.r === 0); if (abajo.length) { abajo.forEach(quita); G.puntos += 2; G.hud(); G.texto("¡Línea! +2", W / 2 - 50, H - 90, "jtgrande"); sonido(880, 0.12); } }
      G.tras(300, () => { if (!bl.some((o) => !o.fuera)) { G.puntos += 3; G.hud(); G.texto("Todo limpio: +3", W / 2 - 70, H / 2); } while (bl.filter((o) => !o.fuera).length < 3) cae(); if (hechos % 8 === 0) pantalla(); });
    };
    const falla = (b, letra) => {
      const mal = b.d.pre + letra + b.d.post; G.fallos.push({ m: op.frases ? "" : mal + (letra === "" ? " (sin h)" : ""), b: b.d.todo, p: b.d.p }); G.combo = 0; racha = 0; G.hud(); sonido(150, 0.15, "square");
      b.s.classList.remove("f5mal"); void b.s.offsetWidth; b.s.classList.add("f5mal");
      mk.ponFrase(`No encaja ahí: se escribe <b>${escH(b.d.todo.replace(/[.!?…]+$/, ""))}</b>. Cae otro bloque`, "v5mal"); hold = G.t + 2.6; cae();
    };
    pantalla(); for (let k = 0; k < 5; k++) cae();
    G.loop((dt) => {
      if (hold && G.t > hold) pregunta();
      sube += dt; const cada = Math.max(3.2, 6.5 - pant * 0.5); if (sube > cada) { sube = 0; cae(); }
      if (!pieza) { espera -= dt; if (espera <= 0 && !G.acabado) suelta(); return; }
      const p = pieza;
      if (p.va) {
        const b = p.va, tx = 4 + b.c * U + (b.u * U) / 2 - p.s.offsetWidth / 2, ty = b.y - 6, dx = tx - p.x, dy = ty - p.y, L = Math.hypot(dx, dy), paso = 1100 * dt;
        if (L > paso && !b.fuera) { p.x += (dx / L) * paso; p.y += (dy / L) * paso; p.s.style.transform = `translate(${p.x}px,${p.y}px)`; return; }
        p.s.remove(); pieza = null; espera = 0.45; if (b.fuera) return;
        if (p.letra === b.d.ok) borra(b); else falla(b, p.letra);
        return;
      }
      // la letra baja despacio; si llega a la pila sin que la mandes a ningún sitio, cae un bloque más
      p.y += (26 + pant * 3) * dt; p.s.style.transform = `translate(${p.x}px,${p.y}px)`;
      const cima = H - 4 - Math.max(1, ...bl.filter((b) => !b.fuera && b.c < 4 && b.c + b.u > 2).map((b) => b.r + 1)) * RH;
      if (p.y + 46 >= cima) { p.s.remove(); pieza = null; espera = 0.5; racha = 0; mk.ponFrase("Se te pasó la letra. Cae otro bloque", "v5mal"); hold = G.t + 1.8; sonido(150, 0.12, "square"); cae(); }
    });
  };

  // El disco, con el problema cambiando: cada cinco aciertos el disco se limpia y pasa a otra duda
  // (tipo de palabra, b o v, bien o mal escrita, g o j, con hache o sin ella, ll o y). Los sectores cambian con la duda.
  // op.orden: qué dudas salen y en qué orden (claves de PROB); op.cada: aciertos para cambiar de duda; op.azar: orden al azar.
  const DIPT = ["aire", "causa", "peine", "reina", "boina", "ciudad", "cuidado", "viaje", "piano", "cielo", "tierra", "radio", "agua", "puerta", "fuego", "antiguo", "cuota", "nieve", "huevo", "pausa", "deuda", "viuda", "ruido", "lengua", "baile"];
  const HIAT = ["poeta", "teatro", "caos", "aéreo", "héroe", "océano", "toalla", "leer", "creer", "país", "maíz", "raíz", "baúl", "día", "río", "frío", "tío", "oído", "búho", "grúa", "púa", "lío", "poesía", "canoa", "museo", "león", "peor", "caer", "reír"];
  const DIAC = [["Quiero un ___ caliente.", "té", "te"], ["Ya ___ lo dije.", "te", "té"], ["Fue ___ quien llamó.", "él", "el"], ["Abre ___ libro.", "el", "él"], ["Eso es para ___.", "mí", "mi"], ["Es ___ casa.", "mi", "mí"], ["Ven ___ puedes.", "si", "sí"], ["Dijo que ___ venía.", "sí", "si"], ["Quiero ___ pan.", "más", "mas"], ["No ___ nada.", "sé", "se"], ["Ya ___ fue.", "se", "sé"], ["Hoy vienes ___.", "tú", "tu"], ["Trae ___ abrigo.", "tu", "tú"], ["Quiero que me ___ uno.", "dé", "de"], ["Vengo ___ casa.", "de", "dé"]];
  const discoRunOp = (op = {}) => (G) => {
    const mk = marcoJuego(G, 44), { W, H } = G, R = Math.min(112, W * 0.3), CXD = W / 2, CYD = R + 24, YP = H - 96; let rot = 0, sent = 1, d = null, vuelo = null, clavadas = [], n = 0, ronda = 0, P = null, vuelve = 0;
    G.z.classList.add("jcolor", "f-rayado");
    const COL = ["#ffe600", "#58c7ff", "#9dff6a"];
    const hueco = (fam, nom) => () => { let h = hu(fam); for (let q = 0; q < 30 && h.w.length > 10; q++) h = hu(fam); const otra = h.ops.find((o) => o !== h.ok); return { html: `${escH(h.pre)}<span class="jgap">_</span>${escH(h.post)}`, ok: nom(h.ok), f: { m: h.pre + otra + h.post, b: h.w, p: regla(h.c) } }; };
    const igual = (x) => x, hache = (x) => (x === "" ? "sin h" : "con h");
    const TODAS = [
      { k: "tipo", q: "¿Aguda, llana o esdrújula?", sec: ["aguda", "llana", "esdrújula"], gen: () => { let t = tp(); for (let q = 0; q < 30 && t.w.length > 10; q++) t = tp(); return { html: escH(t.w), ok: t.tipo, f: { m: "", b: t.w, p: K.xTipo(t) } }; } },
      { k: "bv", q: "¿Con b o con v?", sec: ["b", "v"], gen: hueco("BV", igual) },
      { k: "bm", q: "¿Está bien o mal escrita?", sec: ["bien", "mal"], gen: () => { let t = bm(); for (let q = 0; q < 30 && t.txt.length > 10; q++) t = bm(); return { html: escH(t.txt), ok: t.bien ? "bien" : "mal", f: fBM(t) }; } },
      { k: "gj", q: "¿Con g o con j?", sec: ["g", "j"], gen: hueco("GJ", igual) },
      { k: "h", q: "¿Con hache o sin hache?", sec: ["con h", "sin h"], gen: hueco("H", hache) },
      { k: "lly", q: "¿Con ll o con y?", sec: ["ll", "y"], gen: hueco("LLY", igual) },
      { k: "hd", q: "¿Hiato o diptongo?", sec: ["hiato", "diptongo"], gen: () => { const h = Math.random() < 0.5, w = pick(h ? HIAT : DIPT), sl = silabear(w).join("-"); return { html: escH(w), ok: h ? "hiato" : "diptongo", f: { m: "", b: w, p: h ? `Hiato: las dos vocales van en sílabas distintas (${sl}).` : `Diptongo: las dos vocales van en la misma sílaba (${sl}).` }, fin: sl }; } },
      { k: "sil", q: "¿Cuántas sílabas tiene?", sec: ["2", "3", "4"], gen: () => { let t = tp(), n = 0; for (let q = 0; q < 200; q++) { t = tp(); n = silabear(t.w).length; if (n >= 2 && n <= 4 && t.w.length <= 10 && !t.a.hiato) break; } return { html: escH(t.w), ok: String(n), f: { m: "", b: t.w, p: `Tiene ${n} sílabas: ${silabear(t.w).join("-")}.` }, fin: silabear(t.w).join("-") }; } },
      { k: "dia", q: "¿Con tilde o sin tilde?", sec: ["con tilde", "sin tilde"], gen: () => { const e = pick(DIAC), con = /[áéíóú]/.test(e[1]); return { html: `${escH(con ? e[1] : e[2])} <small>o</small> ${escH(con ? e[2] : e[1])}`, ok: con ? "con tilde" : "sin tilde", f: { m: "", b: e[0].replace("___", e[1]), p: "" }, q: escH(e[0]).replace("___", `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`), fin: e[0].replace("___", e[1]).replace(/\.$/, "") }; } },
    ];
    let PROB = (op.orden || ["tipo", "bv", "bm", "gj", "h", "lly"]).map((k) => TODAS.find((x) => x.k === k)); if (op.azar) PROB = PROB.sort(() => Math.random() - 0.5); const CADA = op.cada || 5;
    const disco = G.spr("", "c-disco", CXD - R, CYD - R, true); disco.style.width = disco.style.height = R * 2 + "px";
    const cartel = G.spr("", "c-ficha c-cartel", 0, YP + 34); const pluma = G.spr("", "m3arma a-pluma", CXD - 16, YP - 50); pluma.style.setProperty("--tinta", "#1b2a6b");
    const monta = () => {
      ronda++; P = PROB[(ronda - 1) % PROB.length]; const N = P.sec.length, A = 360 / N; clavadas = [];
      disco.innerHTML = P.sec.map((t, i) => `<b style="transform:rotate(${i * A + A / 2}deg) translateY(-${R * 0.6}px);font-size:${N === 2 && t.length < 6 ? 20 : 14}px;margin-top:-${N === 2 && t.length < 6 ? 13 : 9}px">${t}</b>`).join("");
      disco.style.background = `conic-gradient(${P.sec.map((c, i) => `${COL[i]} ${i * A}deg ${(i + 1) * A}deg`).join(",")})`;
      mk.ponPantalla(ronda); mk.ponFrase(P.q); vuelve = 0;
    };
    const otra = () => { d = P.gen(); cartel.innerHTML = d.html; cartel.w = cartel.offsetWidth; G.mueve(cartel, CXD - cartel.w / 2, YP + 34); G.mueve(pluma, CXD - 16, YP - 50); if (d.q && !vuelve) mk.ponFrase(d.q); };
    const lanza = () => { if (vuelo || G.acabado) return; vuelo = { y: YP - 50 }; sonido(480, 0.04, "square"); };
    G.z.addEventListener("pointerdown", lanza); G.ctl.innerHTML = ""; G.teclas({ " ": lanza, ArrowUp: lanza });
    monta(); otra();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; mk.ponFrase(d && d.q ? d.q : P.q); }
      rot = (rot + sent * (62 + Math.min(ronda, 9) * 9) * dt + 360) % 360; disco.style.transform = `translate(${CXD - R}px,${CYD - R}px) rotate(${rot}deg)`;
      if (!vuelo) return; vuelo.y -= 900 * dt; G.mueve(pluma, CXD - 16, vuelo.y);
      if (vuelo.y > CYD + R - 14) return; vuelo = null;
      const A = 360 / P.sec.length, local = (180 - rot + 720) % 360, sec = Math.floor(local / A), choca = clavadas.some((a) => Math.min(Math.abs(a - local), 360 - Math.abs(a - local)) < 9);
      if (choca) { G.golpe(CXD - 40, CYD + R + 10, "¡Pluma contra pluma!"); }
      else if (P.sec[sec] === d.ok) {
        G.bien(1, CXD - 10, CYD + R + 6); clavadas.push(local); const c = document.createElement("i"); c.style.transform = `rotate(${local}deg) translateY(-${R + 12}px)`; disco.appendChild(c); n++;
        mk.ponFrase(`Bien: <b>${escH(d.fin || d.f.b)}</b>`, "v5ok"); vuelve = G.t + 1.1;
        if (n % CADA === 0) { sent = -sent; monta(); G.texto("Disco nuevo", CXD - 50, CYD + R + 40); }
      } else { G.mal(d.f, CXD - 20, CYD + R + 6); mk.ponFrase(d.fin ? `<b>${escH(d.fin)}</b>: ${escH(d.ok)}` : `Se escribe <b>${escH(d.f.b)}</b>${P.sec.length === 3 ? `: es ${escH(d.ok)}` : ""}`, "v5mal"); vuelve = G.t + 2.4; }
      if (!G.acabado) otra();
    });
  };
  const discoRun = discoRunOp();

  // Rompemuros, versiones 9 en adelante: siempre con frase, base ancha que crece y control sin puntería
  // (la base va a la x del dedo, se toque a la altura que se toque, y queda sitio libre debajo para el dedo).
  // La palabra que cae espera un momento si la bola está bajando, para no pedir estar en dos sitios a la vez.
  // op.cinco: el muro se supera con cinco aciertos. op.baja: el muro baja una fila cada pocos segundos.
  // op.multi: cuando quedan pocos ladrillos, la bola se divide en tres.
  const rompe2Run = (op = {}) => (G) => {
    const { W, H, z } = G, PY = H - 32, mk = marcoJuego(G, 44), COL = ["#ffe600", "#58c7ff", "#ff9ecb", "#9dff6a", "#ffb14a", "#c9a7ff"], FAMR = [["BV", "b y v"], ["H", "la hache"], ["GJ", "g y j"], ["LLY", "ll e y"]];
    z.classList.add("jcolor", "f-folio"); G.ctl.innerHTML = "";
    const PW0 = 112; let PW = PW0, px = W / 2, bolas = [], lads = [], caps = [], muro = 0, pegada = 1, hold = 0, objetivo = null, racha = 0, hechos = 0, tBaja = 0, partida = false, pausa = 0; const usadas = new Set();
    const fraseDe = (c, r) => escH(c.q).replace("___", r ? `<b>${escH(c.f.b)}</b>` : `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`);
    const el = (cls, txt = "") => { const s = document.createElement("div"); s.className = cls; s.textContent = txt; z.appendChild(s); return s; };
    const pon = (s, x, y) => { s.x = x; s.y = y; s.style.transform = `translate(${x}px,${y}px)`; };
    const pala = el("r6pala"); pala.style.width = PW + "px";
    const luz = (cls) => { pala.classList.remove("r6mal", "r6bien"); void pala.offsetWidth; pala.classList.add(cls); setTimeout(() => pala.classList.remove(cls), 450); };
    const nueva = (x, y, vx, vy) => { const b = { s: el("jsp c-bola"), x, y, vx, vy }; pon(b.s, x, y); bolas.push(b); return b; };
    const unaBola = () => { bolas.forEach((b) => b.s.remove()); bolas = []; nueva(px - 7, PY - 16, 0, 0); };
    const titulo = () => `Muro ${muro}: ${FAMR[(muro - 1) % FAMR.length][1]}${op.cinco ? `. Aciertos: ${hechos} de 5` : ""}`;
    const pregunta = () => { hold = 0; objetivo = null; mk.ponFrase(titulo()); };
    const levanta = () => {
      muro++; hechos = 0; partida = false; tBaja = 0; mk.ponPantalla(muro); const fam = FAMR[(muro - 1) % FAMR.length][0], U = (W - 12) / 6, filas = Math.min(6, 4 + Math.floor(muro / 2)); let k = 0;
      for (let f = 0; f < filas; f++) {
        const ancho = f % 2 ? 4 : 3, resto = 6 - ancho, partes = resto === 3 ? pick([[1, 2], [2, 1], [1, 1, 1]]) : pick([[1, 1], [2]]), pos = rnd(partes.length + 1), orden = partes.slice(0, pos).concat([-ancho], partes.slice(pos)); let x = 6;
        for (const u of orden) {
          const w = Math.abs(u) * U - 4, s = el("r6lad"); s.style.width = w + "px"; s.style.background = COL[k++ % COL.length]; s.w = w; s.h = 24; pon(s, x + 2, 8 + f * 28); const l = { s, hp: 1 };
          if (u < 0) { let e = pick(FRASES_CORTAS[fam]); for (let q = 0; q < 40 && usadas.has(e[1]); q++) e = pick(FRASES_CORTAS[fam]); usadas.add(e[1]); if (usadas.size > 14) usadas.clear(); l.fr = e; s.textContent = "abc"; s.classList.add("r6abc"); }
          else if (muro >= 2 && rnd(4) === 0) { l.hp = 2; s.classList.add("r6duro"); }
          lads.push(l); x += Math.abs(u) * U;
        }
      }
      unaBola(); pegada = 0.9; pregunta();
    };
    // la base va a la x del dedo o del ratón, esté donde esté en la pantalla
    const sigue = (e) => { if (!z.isConnected || G.acabado) { document.removeEventListener("pointerdown", sigue); document.removeEventListener("pointermove", sigue); return; } px = clamp(e.clientX - z.getBoundingClientRect().left, PW / 2, W - PW / 2); };
    document.addEventListener("pointerdown", sigue); document.addEventListener("pointermove", sigue);
    G.teclas({ ArrowLeft: () => (px = clamp(px - 40, PW / 2, W - PW / 2)), ArrowRight: () => (px = clamp(px + 40, PW / 2, W - PW / 2)) });
    const derrumba = () => {
      lads.forEach((l, i) => { const s = l.s; s.style.transition = "transform .6s ease-in, opacity .6s"; setTimeout(() => { pon(s, s.x, H + 40); s.style.opacity = 0; }, i * 18); setTimeout(() => s.remove(), 900); }); lads = [];
      caps.forEach((c) => c.remove()); caps = []; G.puntos += 5; G.hud(); G.texto("¡Muro superado! +5", W / 2 - 90, H / 2 - 40, "jtgrande"); G.nivel++; pausa = 1; unaBola(); pegada = 1.9;
    };
    const acierto = () => { racha++; hechos++; const n = Math.min(PW0 + 30, PW0 + racha * 10); if (n > PW) { PW = n; pala.style.width = PW + "px"; } if (op.cinco && hechos >= 5 && lads.length) derrumba(); };
    // op.acelera: a partir de cuatro aciertos la bola va un 10 % más rápida, y un 5 % más cada tres aciertos, hasta un 40 %.
    const ritmo = () => (op.acelera && G.aciertos >= 4 ? Math.min(1.4, 1.1 + Math.floor((G.aciertos - 4) / 3) * 0.05) : 1);
    // op.cartel: mientras hay cartel, el juego está parado (solo se mueve la base); al quitarse, sigue solo.
    let quieto = false;
    const cartel = (html, cls, fin, seg = 3) => { quieto = true; cartelJuego(G, html, cls, seg, () => { quieto = false; if (hold) hold = G.t; if (fin) fin(); }); };
    levanta();
    if (op.cartel) cartel(`<p>Toca con la barra las palabras <span class="r14ok">bien escritas</span>.</p><p>Deja pasar las <span class="r14no">mal escritas</span>.</p>`, "", null, 4);
    G.loop((dt) => {
      if (quieto) { px = clamp(px, PW / 2, W - PW / 2); pon(pala, px - PW / 2, PY); return; }
      if (hold && G.t > hold) pregunta();
      if (!hold) { const o = caps.slice().sort((a, b) => b.y - a.y)[0] || null; if (o !== objetivo) { objetivo = o; if (o) mk.ponFrase(fraseDe(o)); else pregunta(); } }
      px = clamp(px, PW / 2, W - PW / 2); pon(pala, px - PW / 2, PY);
      if (pausa > 0) { pausa -= dt; if (pausa <= 0) levanta(); return; }
      if (op.baja && pegada <= 0 && lads.length) {
        tBaja += dt;
        if (tBaja > Math.max(7, 13 - muro)) {
          tBaja = 0; lads.forEach((l) => pon(l.s, l.s.x, l.s.y + 28)); sonido(200, 0.06, "square");
          if (Math.max(...lads.map((l) => l.s.y + l.s.h)) > PY - 74) { G.golpe(W / 2 - 80, PY - 120, "¡El muro te alcanzó!"); if (G.acabado) return; lads.forEach((l) => pon(l.s, l.s.x, l.s.y - 84)); }
        }
      }
      if (pegada > 0) { pegada -= dt; const b = bolas[0]; b.x = px - 7; b.y = PY - 16; pon(b.s, b.x, b.y); if (pegada <= 0) { const v = 205 + muro * 16; b.vx = (Math.random() < 0.5 ? -1 : 1) * v * 0.55; b.vy = -v * 0.84; } }
      else {
        for (const b of bolas.slice()) {
          const fv = (lads.length <= 3 ? 1.3 : lads.length <= 7 ? 1.15 : 1) * ritmo(); let x = b.x + b.vx * dt * fv, y = b.y + b.vy * dt * fv; // con pocos ladrillos, la bola va un poco más rápida
          if (x < 0) { x = 0; b.vx = Math.abs(b.vx); } if (x > W - 14) { x = W - 14; b.vx = -Math.abs(b.vx); } if (y < 0) { y = 0; b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && y + 14 >= PY && y + 14 <= PY + 18 && x + 7 > px - PW / 2 - 6 && x + 7 < px + PW / 2 + 6) { const v = Math.hypot(b.vx, b.vy), r = clamp((x + 7 - px) / (PW / 2), -1, 1) * 1.05; b.vx = v * Math.sin(r); b.vy = -v * Math.cos(r); y = PY - 14; sonido(330, 0.04); }
          for (const l of lads) {
            const s = l.s; if (x + 14 < s.x || x > s.x + s.w || y + 14 < s.y || y > s.y + s.h) continue;
            const ox = Math.min(x + 14 - s.x, s.x + s.w - x), oy = Math.min(y + 14 - s.y, s.y + s.h - y); if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy;
            if (--l.hp > 0) { s.classList.remove("r6duro"); sonido(260, 0.05, "square"); break; }
            lads.splice(lads.indexOf(l), 1); s.classList.add("jpum"); setTimeout(() => s.remove(), 220); sonido(520, 0.05, "square");
            if (l.fr && caps.length < 3) { const [q, ok, mal] = l.fr, bien = Math.random() < 0.5, c = el("r6cap", bien ? ok : mal); c.bien = bien; c.q = q; c.f = { m: mal, b: ok, p: "" }; c.w = c.offsetWidth; c.esp = 0; pon(c, clamp(s.x + s.w / 2 - c.w / 2, 2, W - c.w - 2), s.y + 20); caps.push(c); }
            break;
          }
          b.x = x; b.y = y; pon(b.s, x, y);
          if (y > H + 10) { b.s.remove(); bolas.splice(bolas.indexOf(b), 1); }
        }
        if (!bolas.length) { caps.forEach((c) => c.remove()); caps = []; G.golpe(px - 30, PY - 40, "¡Se escapó!"); luz("r6mal"); if (G.acabado) return; unaBola(); pegada = 0.8; }
        if (op.multi && !partida && lads.length && lads.length <= 5 && bolas.length === 1) { partida = true; const b = bolas[0], v = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx); for (const d of [-0.6, 0.6]) nueva(b.x, b.y, v * Math.cos(a + d), v * Math.sin(a + d)); G.texto("¡Tres bolas!", W / 2 - 60, H / 2 - 30, "jtgrande"); sonido(880, 0.12); }
      }
      // una bola bajando cerca del suelo hace esperar a la palabra (un máximo de 2,2 segundos por palabra)
      const bajando = bolas.some((b) => b.vy > 0 && b.y > H * 0.42);
      for (const c of caps.slice()) {
        if (bajando && c.esp < 2.2 && c.y > PY - 170 && c.y < PY - 70) { c.esp += dt; continue; }
        pon(c, c.x, c.y + (60 + muro * 3) * dt); const fuera = () => { caps.splice(caps.indexOf(c), 1); c.remove(); };
        const coge = c.y + 26 >= PY && c.y < PY + 14 && c.x + c.w > px - PW / 2 && c.x < px + PW / 2;
        if (coge) {
          fuera();
          if (c.bien) { G.bien(2, px - 10, PY - 40); luz("r6bien"); mk.ponFrase(fraseDe(c, true), "v5ok"); hold = G.t + 1.2; acierto(); }
          else if (op.cartel) {
            // el juego se para, el cartel enseña el fallo y, cuando la barra se vacía, sigue solo. Con la última vida, la partida acaba después del cartel.
            luz("r6mal"); racha = 0; PW = PW0; pala.style.width = PW + "px"; const ultima = G.vidas <= 1; if (!ultima) G.mal(c.f, px - 10, PY - 40); else sonido(150, 0.15, "square");
            mk.ponFrase(`Cogiste <s>${escH(c.f.m)}</s>. ${fraseDe(c, true)}`, "v5mal"); hold = G.t + 0.01;
            cartel(`<small>Has tocado una palabra mal escrita</small><p class="r14pal"><s>${escH(c.f.m)}</s></p><p>Se escribe <span class="r14ok">${escH(c.f.b)}</span>.</p><p class="r14fr">${fraseDe(c, true)}</p>`, "r14mal", ultima ? () => G.mal(c.f) : null);
            return;
          }
          else { luz("r6mal"); racha = 0; PW = PW0; pala.style.width = PW + "px"; G.mal(c.f, px - 10, PY - 40); mk.ponFrase(`Cogiste <s>${escH(c.f.m)}</s>. ${fraseDe(c, true)}`, "v5mal"); hold = G.t + 2.6; if (G.acabado) return; }
        } else if (c.y > PY + 30) { fuera(); if (!c.bien) { G.bien(1, c.x, PY - 30); mk.ponFrase(fraseDe(c, true), "v5ok"); hold = G.t + 1.3; acierto(); } }
      }
      if (!lads.length && pausa <= 0 && !G.acabado) { caps.forEach((c) => c.remove()); caps = []; G.puntos += 5; G.hud(); G.texto("¡Muro roto! +5", W / 2 - 70, H / 2, "jtgrande"); G.nivel++; levanta(); }
    });
  };

  // Meteoritos en color: caen palabras sobre tres cuadernos. Tocas y la goma borra todo lo que pille el círculo.
  // Se borran las mal escritas y se dejan caer las bien escritas. op.frase: cada palabra trae su frase corta con hueco.
  const meteorRun = (op = {}) => (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = "";
    const FM = op.frase ? [["BV", "b y v"], ["H", "la hache"], ["GJ", "g y j"], ["LLY", "ll e y"]] : [["BV", "b y v"], ["H", "la hache"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"]];
    let mets = [], acc = 9, pant = 0, hechos = 0, base = "", vuelve = 0, objetivo = null, cnt = 0; const usadas = new Set();
    const suelo = document.createElement("div"); suelo.className = "mt-suelo"; z.appendChild(suelo);
    const libs = [0, 1, 2].map((i) => { const s = document.createElement("div"); s.className = "mt-lib"; s.style.setProperty("--c", ["#58c7ff", "#ffe600", "#9dff6a"][i]); s.style.left = (i + 0.5) * (W / 3) - 37 + "px"; s.style.top = H - 38 + "px"; z.appendChild(s); return s; });
    const franja = (html, cls, seg) => { mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; if (seg) objetivo = null; };
    const hueco = (m, resuelta) => escH(m.q).replace("___", resuelta ? `<b>${escH(m.f.b)}</b>` : `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`);
    const malo = G.mal; G.mal = (f, x, y) => { malo(f, x, y); const l = libs.find((q) => !q.classList.contains("mt-rota")); if (l) l.classList.add("mt-rota"); };
    const pantalla = () => { pant++; mk.ponPantalla(pant); base = `${FM[(pant - 1) % FM.length][1].replace(/^./, (ch) => ch.toUpperCase())}: borra las mal escritas`; franja(base); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const acierto = (n, x, y) => { G.bien(n, x, y); hechos++; if (hechos % 8 === 0) pantalla(); };
    const nuevo = () => {
      const fam = FM[(pant - 1) % FM.length][0]; let m;
      if (op.frase) { let e = pick(FRASES_CORTAS[fam]); for (let q = 0; q < 30 && usadas.has(e[1]); q++) e = pick(FRASES_CORTAS[fam]); usadas.add(e[1]); if (usadas.size > 12) usadas.clear(); const bien = Math.random() < 0.5; m = { txt: bien ? e[1] : e[2], bien, q: e[0], f: { m: e[2], b: e[1], p: "" } }; }
      else { let d = bm(fam); for (let q = 0; q < 30 && (d.txt.length > 10 || mets.some((o) => o.f.b === d.w)); q++) d = bm(fam); m = { txt: d.txt, bien: d.bien, f: { m: d.bien ? "" : d.txt, b: d.w, p: regla(d.c) } }; }
      const s = G.spr(m.txt, "mt-met"); s.style.background = NOTAS[cnt++ % NOTAS.length]; m.s = s;
      const x = rnd(Math.max(1, W - s.w - 8)) + 4, tx = rnd(Math.max(1, W - s.w - 8)) + 4, T = Math.max(3.4, (op.frase ? 7.5 : 6.5) - pant * 0.35); m.vx = (tx - x) / T; m.vy = (H - 30) / T; G.mueve(s, x, -s.h); mets.push(m);
    };
    z.addEventListener("pointerdown", (e) => {
      if (G.acabado) return; const p = G.xy(e), ex = document.createElement("div"); ex.className = "mt-exp"; ex.style.left = p.x - 62 + "px"; ex.style.top = p.y - 62 + "px"; z.appendChild(ex); setTimeout(() => ex.remove(), 520); sonido(120, 0.2, "sawtooth");
      G.tras(140, () => {
        let buenas = 0;
        for (const m of mets.slice()) {
          const cx = clamp(p.x, m.s.x, m.s.x + m.s.w), cy = clamp(p.y, m.s.y, m.s.y + m.s.h); if (Math.hypot(cx - p.x, cy - p.y) > 54) continue;
          mets.splice(mets.indexOf(m), 1); G.quita(m.s, m.bien ? "jmalq" : "jpum");
          if (m.bien) { G.mal({ m: "", b: m.f.b, p: `Borraste una bien escrita. ${m.f.p}` }, m.s.x, m.s.y); franja(m.q ? hueco(m, true) : `<b>${escH(m.f.b)}</b> estaba bien escrita`, "v5mal", 2.4); if (G.acabado) return; }
          else { buenas++; acierto(buenas > 1 ? 2 : 1, m.s.x, m.s.y); if (m.q) franja(hueco(m, true), "v5ok", 1.3); }
        }
        if (buenas > 1) G.texto("¡Doble!", clamp(p.x - 30, 4, W - 80), p.y - 70);
      });
    });
    pantalla();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; objetivo = null; mk.ponFrase(base); }
      acc += dt;
      if (acc > Math.max(0.85, (op.frase ? 2.9 : 1.9) - pant * 0.12) && mets.length < (op.frase ? 3 : 6)) { acc = 0; nuevo(); }
      // con frases, la franja enseña la de la palabra que va más baja
      if (op.frase && !vuelve) { const o = mets.slice().sort((a, b) => b.s.y - a.s.y)[0] || null; if (o !== objetivo) { objetivo = o; mk.ponFrase(o ? hueco(o) : base); } }
      for (const m of mets.slice()) {
        G.mueve(m.s, clamp(m.s.x + m.vx * dt, 2, W - m.s.w - 2), m.s.y + m.vy * dt);
        if (m.s.y + m.s.h < H - 34) continue;
        mets.splice(mets.indexOf(m), 1); G.quita(m.s, "jbaja");
        if (m.bien) { acierto(1, m.s.x, H - 70); if (m.q) franja(hueco(m, true), "v5ok", 1.3); }
        else { G.mal({ m: m.f.m, b: m.f.b, p: `Cayó sobre un cuaderno. ${m.f.p}` }, m.s.x, H - 70); franja(m.q ? `<s>${escH(m.f.m)}</s> ${hueco(m, true)}` : `Cayó <s>${escH(m.f.m)}</s>: se escribe <b>${escH(m.f.b)}</b>`, "v5mal", 2.6); if (G.acabado) return; }
      }
    });
  };

  // Gotas de tinta: bolas que rebotan y se parten en dos al darles con el trazo que sube desde el lápiz.
  // La gota grande lleva la palabra con un hueco; al partirse salen las dos formas: hay que reventar la mal escrita.
  // op.frase: la gota grande lleva «abc» y la franja enseña la frase de la pareja que acaba de salir.
  const pangRun = (op = {}) => (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, FY = H - 8, GR = 560; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = "";
    const FM = [["BV", "b y v"], ["H", "la hache"], ["GJ", "g y j"], ["LLY", "ll e y"]], COLG = ["#58c7ff", "#ffe600", "#ff9ecb", "#c9a7ff"];
    const META = op.meta === "buena" ? "b" : "m"; let bolas = [], arp = null, cx = W / 2, tx = W / 2, pend = false, dedo = false, pant = 0, base = "", vuelve = 0, inm = 0, cnt = 0, par = null, espera = 0; const usadas = new Set();
    const suelo = document.createElement("div"); suelo.className = "mt-suelo"; z.appendChild(suelo);
    const lapiz = G.spr("", "m3arma a-lapiz", cx - 16, FY - 70); lapiz.h = 70;
    const franja = (html, cls, seg) => { mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; };
    const fondoFr = () => { const o = par && bolas.includes(par.meta) ? par.meta : bolas.find((x) => x.tipo === META && x.q); return o ? escH(o.q).replace("___", `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`) : base; };
    const bola = (cls, html, x, y, vx, vy, color, tam) => { const s = G.spr(html, "pg-bola " + cls, x, y, true); s.style.background = color; if (tam) { s.style.width = s.style.height = tam + "px"; s.w = s.h = tam; } else { s.w = s.offsetWidth; s.h = 36; } const b = { s, vx, vy, alto: tam ? Math.min(250, H - 150) : 165 }; G.mueve(s, x, y); bolas.push(b); return b; };
    const grande = (k, n, o) => {
      const fam = FM[(pant - 1) % FM.length][0]; let d;
      if (op.frase) { let e = pick(FRASES_CORTAS[fam]); for (let q = 0; q < 30 && usadas.has(e[1]); q++) e = pick(FRASES_CORTAS[fam]); usadas.add(e[1]); if (usadas.size > 12) usadas.clear(); d = { html: "abc", ok: e[1], mal: e[2], q: e[0], p: "" }; }
      else { let h = hu(fam); for (let q = 0; q < 40 && (h.w.length > 8 || bolas.some((o) => o.d && o.d.ok === h.w)); q++) h = hu(fam); d = { html: `${escH(h.pre)}<span class="jgap">_</span>${escH(h.post)}`, ok: h.w, mal: h.pre + h.ops.find((o) => o !== h.ok) + h.post, p: regla(h.c) }; }
      const doble = op.pang && !o, tam = doble ? 92 : op.frase ? 64 : clamp(d.ok.length * 11 + 26, 70, 112), b = o ? bola("pg-g", d.html, clamp(o.x - tam / 2, 2, W - tam - 2), o.y, o.vx, -230, COLG[cnt++ % COLG.length], tam) : bola("pg-g", doble ? "" : d.html, ((k + 0.5) * W) / n - tam / 2, 30, (k % 2 ? -1 : 1) * (48 + pant * 5), 0, COLG[cnt++ % COLG.length], tam); b.tipo = "g"; b.d = d; b.doble = doble;
    };
    const pantalla = () => { pant++; mk.ponPantalla(pant); base = `${FM[(pant - 1) % FM.length][1].replace(/^./, (ch) => ch.toUpperCase())}: ${op.pang ? "vacía la pantalla" : `parte la gota y ${META === "b" ? "dale a la bien escrita" : "revienta la mal escrita"}`}`; par = null; franja(base); const n = op.pang ? Math.min(3, 1 + Math.floor(pant / 2)) : Math.min(3, 1 + Math.floor((pant - 1) / 2)); for (let k = 0; k < n; k++) grande(k, n); inm = 1.2; };
    const quita = (b, cls) => { bolas.splice(bolas.indexOf(b), 1); G.quita(b.s, cls); };
    const toca = (b) => {
      if (b.tipo === "g" && b.doble) {
        // como en el clásico: la gota grande se parte primero en dos medianas, cada una con su palabra
        const x = b.s.x + b.s.w / 2, y = b.s.y + b.s.h / 2, v = 56 + pant * 4; quita(b, "jpum"); G.bien(1, x, y); grande(0, 1, { x: x - 34, y: y - 30, vx: -v }); grande(0, 1, { x: x + 34, y: y - 30, vx: v });
      } else if (b.tipo === "g") {
        const d = b.d, x = b.s.x + b.s.w / 2, y = b.s.y + b.s.h / 2, izq = Math.random() < 0.5; quita(b, "jpum"); G.bien(1, x, y);
        const f = { m: d.mal, b: d.ok, p: d.p }, mk2 = (txt, bien, dir) => { const o = bola("pg-p", escH(txt), 0, y - 18, dir * (62 + pant * 4), -250, NOTAS[cnt++ % NOTAS.length]); G.mueve(o.s, clamp(x + dir * 30 - o.s.w / 2, 2, W - o.s.w - 2), y - 18); o.tipo = bien ? "b" : "m"; o.f = f; o.q = d.q; return o; };
        const buena = mk2(d.ok, true, izq ? -1 : 1), mala = mk2(d.mal, false, izq ? 1 : -1); buena.par = mala; mala.par = buena;
        if (d.q) { par = { q: d.q, meta: META === "b" ? buena : mala, f }; franja(fondoFr()); }
      } else if (b.tipo === META) {
        const o = b.par; G.bien(2, b.s.x, b.s.y);
        if (META === "m") { quita(b, "x-tacha"); if (op.pang && bolas.includes(o)) quita(o, "jpum"); else if (bolas.includes(o)) { o.tipo = "ok"; o.s.classList.add("pg-ok"); o.vx = 0; o.vy = -170; } }
        else { b.tipo = "ok"; b.s.classList.add("pg-ok"); b.vx = 0; b.vy = -170; if (bolas.includes(o)) quita(o, "x-tacha"); }
        franja(b.q ? escH(b.q).replace("___", `<b>${escH(b.f.b)}</b>`) : `Bien: se escribe <b>${escH(b.f.b)}</b>`, "v5ok", 1.4);
      } else if (b.tipo === "b") {
        quita(b, "jmalq"); G.mal({ m: "", b: b.f.b, p: `Reventaste la bien escrita. ${b.f.p}` }, b.s.x, b.s.y); franja(`<b>${escH(b.f.b)}</b> estaba bien escrita`, "v5mal", 2.2);
      } else if (b.tipo === "m") {
        quita(b, "jmalq"); G.mal(b.f, b.s.x, b.s.y); franja(`<s>${escH(b.f.m)}</s>: se escribe <b>${escH(b.f.b)}</b>`, "v5mal", 2.2);
      }
    };
    const aX = (e) => clamp(G.xy(e).x, 16, W - 16);
    z.addEventListener("pointerdown", (e) => { dedo = true; tx = aX(e); try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (dedo) tx = aX(e); });
    z.addEventListener("pointerup", () => { if (dedo && !G.acabado && !op.auto) pend = true; dedo = false; });
    z.addEventListener("pointercancel", () => { dedo = false; });
    const tiro = () => { if (arp || G.acabado) return; const s = document.createElement("div"); s.className = "pg-arp"; z.appendChild(s); arp = { s, x: cx, y: FY - 70 }; sonido(480, 0.05, "square"); };
    G.teclas({ ArrowLeft: () => (tx = clamp(cx - 46, 16, W - 16)), ArrowRight: () => (tx = clamp(cx + 46, 16, W - 16)), " ": tiro, ArrowUp: tiro });
    pantalla();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; mk.ponFrase(fondoFr()); }
      const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 900 * dt); G.mueve(lapiz, cx - 16, FY - 70);
      if (pend && Math.abs(tx - cx) < 3) { pend = false; tiro(); }
      if (op.auto && dedo && !arp) tiro(); // disparo continuo mientras el dedo está en la pantalla
      if (inm > 0) { inm -= dt; lapiz.style.opacity = Math.floor(inm * 10) % 2 ? 0.4 : 1; if (inm <= 0) lapiz.style.opacity = 1; }
      if (arp) { arp.y -= 620 * dt; arp.s.style.left = arp.x - 2 + "px"; arp.s.style.top = Math.max(0, arp.y) + "px"; arp.s.style.height = FY - Math.max(0, arp.y) + "px"; if (arp.y <= 0) { arp.s.remove(); arp = null; } }
      for (const b of bolas.slice()) {
        const s = b.s;
        if (b.tipo === "ok") { G.mueve(s, s.x, s.y + b.vy * dt); if (s.y < -50) { bolas.splice(bolas.indexOf(b), 1); s.remove(); } continue; }
        b.vy += GR * dt; let x = s.x + b.vx * dt, y = s.y + b.vy * dt;
        if (op.sale && (b.tipo === "b" || b.tipo === "m") && b.tipo !== META) { if (x < -s.w - 4 || x > W + 4) { bolas.splice(bolas.indexOf(b), 1); s.remove(); continue; } } // la que no hay que romper se marcha por el lateral
        else { if (x < 2) { x = 2; b.vx = Math.abs(b.vx); } if (x > W - s.w - 2) { x = W - s.w - 2; b.vx = -Math.abs(b.vx); } }
        if (y + s.h > FY) { y = FY - s.h; b.vy = -Math.sqrt(2 * GR * b.alto); }
        G.mueve(s, x, y);
        if (arp && arp.x > x - 2 && arp.x < x + s.w + 2 && y + s.h > arp.y) { arp.s.remove(); arp = null; toca(b); if (G.acabado) return; continue; }
        if (inm <= 0 && y + s.h > FY - 62 && cx > x - 8 && cx < x + s.w + 8) { inm = 1.6; G.golpe(cx - 30, FY - 110, "¡Te dio!"); if (G.acabado) return; }
      }
      if (!bolas.some((b) => b.tipo !== "ok")) { espera += dt; if (espera > 0.7) { espera = 0; G.puntos += 3; G.hud(); G.texto("Pantalla limpia: +3", W / 2 - 80, H / 2); pantalla(); } }
    });
  };

  // Con qué se escribe: dibujos a elegir para La pluma que avanza (se guarda en el dispositivo).
  const sv = (d) => `<svg viewBox="0 0 32 76" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round">${d}</svg>`;
  const ARMAS = [
    { id: "pluma", n: "Pluma", c: "#1b2a6b", w: 4, svg: sv(`<path d="M16 2 24 22 16 30 8 22Z" fill="#e2b100"/><path d="M16 8V20"/><rect x="10" y="28" width="12" height="10" fill="#111"/><rect x="9" y="38" width="14" height="36" rx="3" fill="#1b2a6b"/><rect x="9" y="44" width="14" height="3" fill="#e2b100" stroke-width="1"/>`) },
    { id: "lapiz", n: "Lápiz", c: "#555", w: 4, svg: sv(`<path d="M16 2 23 22H9Z" fill="#f0d2a8"/><path d="M16 2 18.5 9H13.5Z" fill="#333"/><rect x="9" y="22" width="14" height="40" fill="#ffc914"/><rect x="13.5" y="23" width="5" height="38" fill="#ffe27a" stroke="none"/><rect x="9" y="62" width="14" height="5" fill="#c9ccd1"/><rect x="9" y="67" width="14" height="8" rx="2" fill="#ff9ecb"/>`) },
    { id: "portaminas", n: "Portaminas", c: "#333", w: 2, minas: 8, svg: sv(`<path d="M16 1V8" stroke="#333"/><rect x="14.5" y="7" width="3" height="8" fill="#c9ccd1" stroke-width="1.5"/><path d="M11 24 14 14H18L21 24Z" fill="#c9ccd1"/><rect x="10" y="24" width="12" height="16" fill="#555"/><path d="M10 28H22M10 32H22M10 36H22" stroke-width="1"/><rect x="10" y="40" width="12" height="28" fill="#58a6ff"/><rect x="22" y="44" width="3" height="18" fill="#c9ccd1" stroke-width="1.5"/><rect x="12.5" y="68" width="7" height="7" fill="#c9ccd1"/>`) },
    { id: "boli", n: "Bolígrafo", c: "#1b4fd6", w: 3, svg: sv(`<path d="M16 3 19 14H13Z" fill="#c9ccd1"/><rect x="11" y="14" width="10" height="48" fill="#eaf6ff"/><rect x="14.5" y="16" width="3" height="40" fill="#1b4fd6" stroke="none"/><rect x="11" y="62" width="10" height="12" rx="2" fill="#1b4fd6"/>`) },
    { id: "rotulador", n: "Rotulador", c: "#e02020", w: 6, svg: sv(`<path d="M13 4H19L20 14H12Z" fill="#e02020"/><rect x="10" y="14" width="12" height="8" fill="#fff"/><rect x="7" y="22" width="18" height="46" rx="3" fill="#e02020"/><rect x="7" y="34" width="18" height="10" fill="#fff"/><rect x="9" y="68" width="14" height="6" fill="#111"/>`) },
  ];
  const eligeArma = (cont, spr) => {
    let a = ARMAS[0]; try { a = ARMAS.find((x) => x.id === localStorage.getItem("o10.jarma")) || a; } catch {}
    const pinta = () => { spr.innerHTML = a.svg; cont.innerHTML = `<div class="nv-armas"><span>Elige con qué escribes:</span>${ARMAS.map((x) => `<button data-arma="${x.id}" class="${x.id === a.id ? "on" : ""}">${x.svg}${x.n}</button>`).join("")}</div>`; cont.querySelectorAll("[data-arma]").forEach((b) => (b.onclick = () => { a = ARMAS.find((x) => x.id === b.dataset.arma); try { localStorage.setItem("o10.jarma", a.id); } catch {} pinta(); })); };
    pinta(); return () => a;
  };
  // Dispara un trazo del arma elegida; el portaminas gasta minas y se recarga.
  const trazo = (G, a, st, cx, y) => { const s = G.spr("", "nv-tiro", cx - a.w / 2, y); s.style.background = a.c; s.style.width = a.w + "px"; if (a.minas && ++st.minas >= a.minas) { st.minas = 0; st.recarga = 0.9; G.texto("Recarga", cx - 26, y - 18); sonido(300, 0.08, "square"); } return s; };

  // La pluma que avanza, dinámicas que construyen en lugar de destruir.
  // op.modo "letra": las palabras bajan con un hueco; eliges la letra abajo y la disparas al hueco.
  // op.modo "tilde": las palabras bajan sin tilde; apuntas a la vocal y sueltas para lanzarle la tilde. Algunas no la llevan: se dejan pasar.
  const nave2Run = (op = {}) => (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, PY = H - 84, LEER = 56, tilde = op.modo === "tilde"; z.classList.add("jcolor", "f-rayado");
    const FM = tilde ? [["T", "las tildes"]] : [["BV", "b y v"], ["GJ", "g y j"], ["LLY", "ll e y"]];
    G.ctl.innerHTML = `<div class="nv-letras"></div><div></div>`; const cLet = G.ctl.firstChild, st = { minas: 0, recarga: 0 };
    let pals = [], tiros = [], cx = W / 2, tx = W / 2, dedo = false, pant = 0, hechas = 0, vuelve = 0, base = "", accT = 0, fondo = 0, cnt = 0, ultY = 999, obj = null, letra = null; const usadas = new Set();
    const pluma = G.spr("", "m3arma", cx - 16, PY), arma = eligeArma(G.ctl.lastChild, pluma), guia = tilde ? G.spr("", "nv-guia", cx, 0) : null; if (guia) guia.style.height = PY + "px";
    const hueco = (q, r) => escH(q).replace("___", r ? `<b>${escH(r)}</b>` : `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`);
    const franja = (html, cls, seg) => { mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; if (seg) obj = null; };
    const pantalla = () => { pant++; mk.ponPantalla(pant); base = tilde ? "Apunta a la vocal y suelta la tilde" : `${FM[(pant - 1) % FM.length][1].replace(/^./, (ch) => ch.toUpperCase())}: elige la letra y dispara`; franja(base); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const botones = (o) => { if (tilde) return; letra = null; cLet.innerHTML = o ? o.ops.map((l) => `<button data-l="${escH(l)}">${escH(l)}</button>`).join("") : ""; cLet.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { letra = b.dataset.l; cLet.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); })); };
    const nueva = () => {
      let o;
      if (tilde) { let e = pick(FRASES_TILDE); for (let q = 0; q < 40 && (usadas.has(e[1]) || e[1].length > 9); q++) e = pick(FRASES_TILDE); usadas.add(e[1]); const sin = quitarTildes(e[1]), ia = [...e[1]].findIndex((ch, i) => ch !== sin[i]); o = { q: e[0], ok: e[1], ia, html: `<span class="nv-cel">${[...sin].map((ch) => `<span>${escH(ch)}</span>`).join("")}</span>` }; }
      else { const l = FRASES_CORTAS[FM[(pant - 1) % FM.length][0]]; let e = pick(l); for (let q = 0; q < 40 && usadas.has(e[1]); q++) e = pick(l); usadas.add(e[1]); const [, b, m] = e; let i = 0; while (i < b.length && b[i] === m[i]) i++; let k = 0; while (k < b.length - i && k < m.length - i && b[b.length - 1 - k] === m[m.length - 1 - k]) k++; const lb = b.slice(i, b.length - k), lm = m.slice(i, m.length - k); o = { q: e[0], ok: b, mal: m, lb, ops: Math.random() < 0.5 ? [lb, lm] : [lm, lb], html: `${escH(b.slice(0, i))}<u>&nbsp;&nbsp;&nbsp;</u>${escH(b.slice(b.length - k))}` }; }
      if (usadas.size > 14) usadas.clear();
      o.s = G.spr(o.html, "nv-pal nv-g nv-nueva", 0, 0, true); o.s.style.background = NOTAS[cnt++ % NOTAS.length]; o.nueva = true; o.v = 0.85 + Math.random() * 0.4;
      G.mueve(o.s, 4 + Math.random() * Math.max(0, W - o.s.w - 8), -o.s.h - 4); pals.push(o);
    };
    const cierra = () => { hechas++; if (hechas % 6 === 0) pantalla(); };
    const fuera = (o, cls) => { pals.splice(pals.indexOf(o), 1); o.s.classList.add(cls); setTimeout(() => G.quita(o.s, "jbaja"), 500); };
    const acierta = (o) => { o.s.innerHTML = escH(o.ok); G.bien(2, o.s.x, o.s.y); franja(hueco(o.q, o.ok), "v5ok", 1.3); fuera(o, "nv-ok"); cierra(); };
    const falla = (o, m, txt) => { o.s.innerHTML = escH(o.ok); G.mal({ m, b: o.ok, p: txt }, o.s.x, o.s.y); franja(hueco(o.q, o.ok), "v5mal", 2.2); fuera(o, "nv-mal"); if (!G.acabado) cierra(); };
    const aX = (e) => clamp(G.xy(e).x, 16, W - 16);
    const lanza = () => { const s = G.spr("´", "nv-ltiro", cx - 4, PY - 14); s.style.fontSize = "26px"; s.style.color = arma().c; tiros.push(s); sonido(700, 0.03, "square"); };
    z.addEventListener("pointerdown", (e) => { dedo = true; tx = aX(e); try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (dedo) tx = aX(e); });
    z.addEventListener("pointerup", () => { if (dedo && tilde) { cx = tx; lanza(); } dedo = false; }); z.addEventListener("pointercancel", () => { dedo = false; });
    G.teclas({ ArrowLeft: () => (tx = clamp(cx - 22, 16, W - 16)), ArrowRight: () => (tx = clamp(cx + 22, 16, W - 16)), " ": () => { if (tilde) lanza(); } });
    pantalla();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; obj = null; mk.ponFrase(base); }
      const vy = (tilde ? 30 : 34) + pant * 4; fondo += vy * 1.6 * dt; z.style.backgroundPositionY = fondo + "px";
      if (tilde) cx = tx; else { const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 900 * dt); } G.mueve(pluma, cx - 16, PY); if (guia) G.mueve(guia, cx - 1, 0);
      ultY += vy * dt; if (ultY > (tilde ? 150 : 135) || (!pals.length && ultY > 20)) { ultY = -40; nueva(); }
      const bajo = pals.filter((o) => !o.nueva).sort((a, b) => b.s.y - a.s.y)[0] || null;
      if (bajo !== obj && !vuelve) { obj = bajo; mk.ponFrase(bajo ? hueco(bajo.q) : base); botones(bajo); } else if (bajo !== obj && !tilde && bajo) { botones(bajo); obj = bajo; }
      if (!tilde) { if (st.recarga > 0) st.recarga -= dt; accT += dt; if (letra != null && st.recarga <= 0 && accT > 0.22) { accT = 0; const a = arma(), s = G.spr(escH(letra), "nv-ltiro", cx - 5, PY - 14); s.style.color = a.c; tiros.push(s); sonido(700, 0.015, "square"); if (a.minas && ++st.minas >= a.minas) { st.minas = 0; st.recarga = 0.9; G.texto("Recarga", cx - 26, PY - 30); } } }
      for (const o of pals.slice()) {
        G.mueve(o.s, o.s.x, o.s.y + vy * o.v * dt); if (o.nueva && o.s.y > LEER) { o.nueva = false; o.s.classList.remove("nv-nueva"); }
        if (o.s.y + o.s.h < PY + 6) continue;
        if (tilde && o.ia < 0) { G.bien(1, o.s.x, PY - 30); franja(`<b>${escH(o.ok)}</b> no lleva tilde`, "v5ok", 1.3); fuera(o, "nv-ok"); cierra(); }
        else { falla(o, tilde ? quitarTildes(o.ok) : "", "Se te escapó."); if (G.acabado) return; }
      }
      for (const t of tiros.slice()) {
        G.mueve(t, t.x, t.y - 560 * dt); const quita = () => { tiros.splice(tiros.indexOf(t), 1); t.remove(); }, mx = t.x + 5;
        const o = pals.find((q) => !q.nueva && (tilde || q === obj) && mx > q.s.x && mx < q.s.x + q.s.w && t.y < q.s.y + q.s.h && t.y > q.s.y - 12);
        if (!o) { if (t.y < -20) quita(); continue; }
        quita();
        if (tilde) { const i = clamp(Math.floor((mx - o.s.x - 12) / 22), 0, o.ok.length - 1), sin = quitarTildes(o.ok); if (i === o.ia) acierta(o); else if (o.ia < 0) { G.mal({ m: "", b: o.ok, p: "No lleva tilde." }, o.s.x, o.s.y); franja(`<b>${escH(o.ok)}</b> no lleva tilde`, "v5mal", 2.2); o.s.innerHTML = escH(o.ok); fuera(o, "nv-mal"); if (G.acabado) return; cierra(); } else { falla(o, "", `La tilde va en la ${sin[o.ia]}.`); if (G.acabado) return; } }
        else if (t.textContent === o.lb) acierta(o); else { falla(o, o.mal, ""); if (G.acabado) return; }
      }
    });
  };


  // La pluma que avanza: el cuaderno se desliza hacia abajo y la pluma dispara sola, sin parar. Tú solo la mueves.
  // Las palabras bajan en filas: ponte debajo de las mal escritas para tacharlas y apártate de las bien escritas.
  // op.frase: cada fila son las dos formas de la palabra que falta en la frase de la franja.
  const naveRun = (op = {}) => (G) => {
    const mk = marcoJuego(G, op.cola ? 100 : 44), { W, H, z } = G, PY = H - 84, LEER = 64; z.classList.add("jcolor", "f-rayado"); G.ctl.innerHTML = "";
    const FM = op.frase ? [["BV", "b y v"], ["H", "la hache"], ["GJ", "g y j"], ["LLY", "ll e y"]] : [["BV", "b y v"], ["H", "la hache"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"]];
    let pals = [], tiros = [], cx = W / 2, tx = W / 2, dedo = false, pant = 0, filas = 0, base = "", vuelve = 0, accT = 0, fondo = 0, cnt = 0, ultima = null, objetivo = null, nf = 0, ultY = 999, msg = null; const usadas = new Set();
    const pluma = G.spr("", op.elige ? "m3arma" : "m3arma a-pluma", cx - 16, PY); pluma.style.setProperty("--tinta", "#1b2a6b"); const arma = op.elige ? eligeArma(G.ctl, pluma) : null, st = { minas: 0, recarga: 0 };
    const franja = (html, cls, seg) => { vuelve = seg ? G.t + seg : 0; if (op.cola && pant) { msg = seg ? { html, cls } : null; objetivo = null; return; } mk.ponFrase(html, cls); if (seg) objetivo = null; };
    const qDe = (id) => (pals.find((o) => o.fila === id) || {}).q;
    const pintaCola = (ids) => { const l = ids.map((id) => hueco(qDe(id))), uno = msg ? msg.html : l.length ? l.shift() : base; mk.ponFrase(`<div class="nv-cola"><div class="nv-f1">${conPunto(uno)}</div>${l.slice(0, 2).map((h) => `<div class="nv-f2">${h}</div>`).join("")}</div>`, msg ? msg.cls : ""); };
    const hueco = (q, r) => escH(q).replace("___", r ? `<b>${escH(r)}</b>` : `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`);
    const pantalla = () => { pant++; mk.ponPantalla(pant); base = `${FM[(pant - 1) % FM.length][1].replace(/^./, (ch) => ch.toUpperCase())}: ${op.cartel ? "destruye" : "tacha"} las mal escritas`; franja(base); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const pon = (txt, bien, f, k, n, fila) => { const s = G.spr(escH(txt) + "<i></i>", "nv-pal", 0, 0, true); s.style.background = NOTAS[cnt++ % NOTAS.length]; const o = { s, bien, f, hp: 3, fila, v: 1 }; if (op.leer) { o.nueva = true; s.classList.add("nv-nueva"); } G.mueve(s, clamp(((k + 0.5) * W) / n - s.w / 2, 2, W - s.w - 2), -s.h - 4); pals.push(o); return o; };
    const fila = () => {
      const fam = FM[(pant - 1) % FM.length][0], id = ++nf;
      if (op.frase) { let e = pick(FRASES_CORTAS[fam]); for (let q = 0; q < 30 && usadas.has(e[1]); q++) e = pick(FRASES_CORTAS[fam]); usadas.add(e[1]); if (usadas.size > 12) usadas.clear(); const izq = Math.random() < 0.5, f = { m: e[2], b: e[1], p: "" }; const a = pon(izq ? e[1] : e[2], izq, f, 0, 2, id), c = pon(izq ? e[2] : e[1], !izq, f, 1, 2, id), sp = op.suelto ? 0.8 + Math.random() * 0.45 : 1; a.q = c.q = e[0]; a.v = c.v = sp; ultima = c;
        if (op.suelto) { const lib = Math.max(0, W - a.s.w - c.s.w - 18), x1 = 2 + Math.random() * lib, x2 = x1 + a.s.w + 14 + Math.random() * Math.max(0, lib - (x1 - 2)); G.mueve(a.s, x1, a.s.y - rnd(2) * 34); G.mueve(c.s, Math.min(x2, W - c.s.w - 2), c.s.y - rnd(2) * 34); (Math.random() < 0.5 ? a : c).v *= 1.18; }
        return; }
      const n = W < 360 ? 2 : 3, ds = []; for (let k = 0; k < n; k++) { let d = bm(fam); for (let q = 0; q < 30 && (d.txt.length > 9 || ds.some((o) => o.w === d.w)); q++) d = bm(fam); ds.push(d); }
      if (!ds.some((d) => !d.bien)) { const k = rnd(n); let d = bm(fam); for (let q = 0; q < 80 && (d.bien || d.txt.length > 9 || ds.some((o) => o.w === d.w)); q++) d = bm(fam); ds[k] = d; }
      ds.forEach((d, k) => { ultima = pon(d.txt, d.bien, { m: d.bien ? "" : d.txt, b: d.w, p: regla(d.c) }, k, n, id); });
    };
    const acierto = (n, x, y) => { G.bien(n, x, y); };
    // op.cartel: cartel al empezar y cartel con la explicación en cada fallo; mientras hay cartel, todo está parado y después sigue solo.
    let quieto = false;
    const falla = (f, x, y, html) => { const ult = G.vidas <= 1; if (!ult) G.mal(f, x, y); else sonido(150, 0.15, "square"); quieto = true; cartelJuego(G, html, "r14mal", 3, () => { quieto = false; if (ult) G.mal(f); }); };
    const cierra = (id) => { if (pals.some((o) => o.fila === id)) return; filas++; if (filas % 6 === 0) pantalla(); };
    const aX = (e) => clamp(G.xy(e).x, 16, W - 16);
    z.addEventListener("pointerdown", (e) => { dedo = true; tx = aX(e); try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (dedo) tx = aX(e); });
    z.addEventListener("pointerup", () => { dedo = false; }); z.addEventListener("pointercancel", () => { dedo = false; });
    G.teclas({ ArrowLeft: () => (tx = clamp(cx - 50, 16, W - 16)), ArrowRight: () => (tx = clamp(cx + 50, 16, W - 16)) });
    pantalla();
    if (op.cartel) { quieto = true; cartelJuego(G, `<p>Destruye las palabras <span class="r14no">mal escritas</span>.</p><p>Deja pasar las <span class="r14ok">bien escritas</span>.</p>`, "", 4, () => { quieto = false; }); }
    G.loop((dt) => {
      if (quieto) return;
      if (vuelve && G.t > vuelve) { vuelve = 0; objetivo = null; msg = null; if (!op.cola) mk.ponFrase(base); }
      const vy = op.rapido ? Math.min(108, 54 + pant * 8) : (op.frase ? 40 : 46) + pant * 6; fondo += vy * 1.6 * dt; z.style.backgroundPositionY = fondo + "px";
      const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 900 * dt); G.mueve(pluma, cx - 16, PY);
      if (st.recarga > 0) st.recarga -= dt; accT += dt; if (accT > (op.cadencia || 0.17) && st.recarga <= 0) { accT = 0; const s = arma ? trazo(G, arma(), st, cx, PY - 10) : G.spr("", "nv-tiro", cx - 2, PY - 10); tiros.push(s); sonido(700, 0.015, "square"); }
      ultY += vy * dt; if (ultY > (op.cola ? 112 : op.par ? 150 : Math.max(120, 200 - pant * 8)) || (op.par && !pals.length && ultY > 20)) { ultY = -40; fila(); }
      if (op.cola) { const ids = [...new Set(pals.slice().sort((a, b) => b.s.y - a.s.y).map((o) => o.fila))].slice(0, 3), k = ids.join() + (msg ? "m" : ""); if (k !== objetivo) { objetivo = k; pintaCola(ids); } }
      else if (op.frase && !vuelve) { const o = pals.slice().sort((a, b) => b.s.y - a.s.y)[0] || null; if ((o && o.fila) !== objetivo) { objetivo = o && o.fila; mk.ponFrase(o ? hueco(o.q) : base); } }
      for (const o of pals.slice()) {
        let ny = o.s.y + vy * o.v * dt; if (op.suelto) for (const q of pals) if (q !== o && q.s.y > o.s.y && q.s.x < o.s.x + o.s.w + 4 && q.s.x + q.s.w + 4 > o.s.x) ny = Math.min(ny, q.s.y - o.s.h - 6);
        G.mueve(o.s, o.s.x, ny); if (o.nueva && ny > LEER) { o.nueva = false; o.s.classList.remove("nv-nueva"); }
        if (o.s.y + o.s.h < PY + 6) continue;
        pals.splice(pals.indexOf(o), 1); G.quita(o.s, "jbaja");
        if (o.bien) { acierto(1, o.s.x, PY - 30); }
        else if (op.cartel) { franja(o.q ? `<s>${escH(o.f.m)}</s> ${hueco(o.q, o.f.b)}` : `Se coló <s>${escH(o.f.m)}</s>: se escribe <b>${escH(o.f.b)}</b>`, "v5mal", 2.4); falla({ m: o.f.m, b: o.f.b, p: `Se coló sin tachar. ${o.f.p}` }, o.s.x, PY - 30, `<small>Se te ha colado una palabra mal escrita</small><p class="r14pal"><s>${escH(o.f.m)}</s></p><p>Tenías que destruirla: se escribe <span class="r14ok">${escH(o.f.b)}</span>.</p>${o.q ? `<p class="r14fr">${hueco(o.q, o.f.b)}</p>` : ""}`); cierra(o.fila); return; }
        else { G.mal({ m: o.f.m, b: o.f.b, p: `Se coló sin tachar. ${o.f.p}` }, o.s.x, PY - 30); franja(o.q ? `<s>${escH(o.f.m)}</s> ${hueco(o.q, o.f.b)}` : `Se coló <s>${escH(o.f.m)}</s>: se escribe <b>${escH(o.f.b)}</b>`, "v5mal", 2.4); if (G.acabado) return; }
        cierra(o.fila);
      }
      for (const t of tiros.slice()) {
        G.mueve(t, t.x, t.y - 640 * dt); const fuera = () => { tiros.splice(tiros.indexOf(t), 1); t.remove(); };
        const o = pals.find((q) => !q.nueva && t.x + 2 > q.s.x && t.x + 2 < q.s.x + q.s.w && t.y < q.s.y + q.s.h && t.y > q.s.y - 12);
        if (!o) { if (t.y < -14) fuera(); continue; }
        fuera(); o.hp--; o.s.querySelector("i").style.transform = `scaleX(${o.hp / 3})`; o.s.classList.add("nv-toc"); setTimeout(() => o.s.classList.remove("nv-toc"), 70);
        if (o.hp > 0) continue;
        pals.splice(pals.indexOf(o), 1);
        if (op.par) for (const q of pals.filter((x) => x.fila === o.fila)) { pals.splice(pals.indexOf(q), 1); G.quita(q.s, "jbaja"); }
        if (!o.bien) { G.quita(o.s, "x-tacha"); acierto(op.frase ? 2 : 1, o.s.x, o.s.y); if (o.q) franja(hueco(o.q, o.f.b), "v5ok", 1.3); }
        else if (op.cartel) { G.quita(o.s, "jmalq"); franja(`<b>${escH(o.f.b)}</b> estaba bien escrita`, "v5mal", 2.2); falla({ m: "", b: o.f.b, p: `Tachaste una bien escrita. ${o.f.p}` }, o.s.x, o.s.y, `<small>Has destruido una palabra bien escrita</small><p class="r14pal"><span class="r14ok">${escH(o.f.b)}</span></p><p>Tenías que dejarla pasar.</p>${o.q ? `<p class="r14fr">${hueco(o.q, o.f.b)}</p>` : ""}`); cierra(o.fila); return; }
        else { G.quita(o.s, "jmalq"); G.mal({ m: "", b: o.f.b, p: `Tachaste una bien escrita. ${o.f.p}` }, o.s.x, o.s.y); franja(`<b>${escH(o.f.b)}</b> estaba bien escrita`, "v5mal", 2.2); if (G.acabado) return; }
        cierra(o.fila);
      }
    });
  };

  return [
    {
      id: "avanza9", nuevo: 4, color: true, f: "2026-12-12s", h: "14:30", vidas: 3, alto: 440, n: "La pluma que avanza: pon la tilde", mec: "Avanzar apuntando", tema: "las tildes: la palabra dentro de su frase",
      dif: [["avanza7", "Aquí lanzas la tilde a su vocal; allí tachas la palabra mal escrita."], ["avanza8", "Aquí pones tildes; allí, la letra que falta."]],
      desc: "Otra dinámica: aquí no se destruye nada, se arregla. Las palabras bajan sin tilde, con las letras separadas. Arrastras para apuntar a una vocal y, al soltar, lanzas la tilde. Si cae en su vocal, la palabra queda bien escrita. Algunas palabras no llevan tilde: esas se dejan pasar.",
      partes: [["Lo que llevas", "Lanza una tilde cada vez que sueltas el dedo. La línea de rayas marca a qué letra apuntas."], ["Las notas que bajan", "Palabras sin su tilde, letra a letra. Las de borde de rayas acaban de salir y aún no cuentan."], ["La franja de arriba", "La frase de la palabra que va más baja, con un hueco."], ["Con qué escribes", "Debajo del juego eliges el dibujo: pluma, lápiz, portaminas, bolígrafo o rotulador. El portaminas gasta ocho minas y tarda un momento en recargar."], ["Cuidado", "Pierdes una vida si la tilde cae en otra letra, si se la pones a una palabra que no la lleva o si llega abajo sin tilde una que sí la lleva."]],
      ej: "Franja: «El ___ llegó tarde.». Baja «c a m i o n»: apuntas a la o y sueltas. Queda «camión».",
      novedad: "Dinámica nueva: en lugar de tachar la falta, pones la tilde en su vocal, como en Tirachinas.",
      run: nave2Run({ modo: "tilde" }),
    },
    {
      id: "avanza8", nuevo: 4, color: true, f: "2026-12-12r", h: "14:30", vidas: 3, alto: 440, n: "La pluma que avanza: la letra que falta", mec: "Avanzar disparando sin parar", tema: "b y v, g y j, ll e y: la palabra dentro de su frase",
      dif: [["avanza7", "Aquí disparas la letra que falta al hueco; allí tachas la palabra mal escrita."], ["avanza9", "Aquí pones la letra que falta; allí, tildes."]],
      desc: "Otra dinámica: aquí no se destruye nada, se completa. Las palabras bajan con un hueco. Debajo del juego eliges la letra y la pluma la dispara sin parar: ponte debajo de la palabra para rellenar el hueco. Los botones son siempre los de la palabra que va más baja.",
      partes: [["Lo que llevas", "Dispara la letra que hayas elegido. Si no eliges, no dispara."], ["Los dos botones", "Las dos letras posibles para la palabra que va más baja. Cambian con cada palabra."], ["Las notas que bajan", "Palabras con un hueco. Las de borde de rayas acaban de salir y aún no cuentan."], ["La franja de arriba", "La frase de la palabra que va más baja, con un hueco."], ["Con qué escribes", "Debajo del juego eliges el dibujo: pluma, lápiz, portaminas, bolígrafo o rotulador. El portaminas gasta ocho minas y tarda un momento en recargar."], ["Cuidado", "Pierdes una vida si rellenas con la letra que no es o si la palabra llega abajo sin completar."]],
      ej: "Franja: «Leí un ___ entero.». Baja «li_ro» y los botones son «b» y «v»: eliges «b» y te pones debajo.",
      novedad: "Dinámica nueva: en lugar de tachar la falta, disparas la letra que falta al hueco.",
      run: nave2Run({ modo: "letra" }),
    },
    {
      id: "avanza7", nuevo: 4, color: true, f: "2026-12-12q", h: "14:30", vidas: 3, alto: 440, n: "La pluma que avanza: elige con qué escribes", mec: "Avanzar disparando sin parar", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["avanza6", "Aquí la franja enseña una sola frase y puedes elegir el dibujo; allí hay tres frases."]],
      desc: "La pluma que avanza 6 con una sola frase en la franja, la de la pareja que va más baja. Debajo del juego puedes elegir el dibujo: pluma, lápiz, portaminas, bolígrafo o rotulador. Se cambia en cualquier momento y se queda guardado.",
      partes: [["Con qué escribes", "Debajo del juego eliges el dibujo: pluma, lápiz, portaminas, bolígrafo o rotulador. El portaminas gasta ocho minas y tarda un momento en recargar."], ["Las notas que bajan", "Las dos formas de una palabra. Tacha la mal escrita con tres disparos y la otra desaparece con ella."], ["Las notas con borde de rayas", "Acaban de salir y todavía no cuentan."], ["La franja de arriba", "Una sola frase: la de la pareja que va más baja, con un hueco."], ["Cuidado", "Si tachas la bien escrita o se te cuela abajo la mal escrita, pierdes una vida."]],
      ej: "Eliges «Portaminas»: dispara ocho minas, recarga y sigue.",
      novedad: "Sale de La pluma que avanza 6: una sola frase en la franja y cinco dibujos a elegir, con un portaminas que se recarga.",
      run: naveRun({ frase: true, par: true, leer: true, suelto: true, elige: true }),
    },
    {
      id: "avanza10", nuevo: 4, color: true, f: "2026-12-21e", h: "16:17", vidas: 3, alto: 440, n: "La pluma que avanza: cartel al empezar, explicación al fallar y más velocidad", mec: "Avanzar disparando sin parar", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["avanza6", "Es la versión publicada en la app con cinco cambios: cartel al empezar, pausa con la explicación en cada fallo, palabras más rápidas, una sola frase en la franja, que es más baja, y disparos algo más espaciados. Nada pide un toque para seguir."]],
      desc: "Es La pluma que avanza 6, la versión publicada en la app, con cinco cambios. La pluma dispara un poco más despacio. La franja de arriba es más baja y enseña una sola frase, la de la pareja que va más baja. Al empezar, un cartel dice qué hay que hacer; su barra de tiempo se vacía en tres segundos y el juego arranca solo. En cada fallo el juego se para y un cartel explica qué tenías que haber hecho: destruir la mal escrita o dejar pasar la bien escrita. Tres segundos después sigue solo. Las palabras bajan más rápido desde el principio y aceleran en cada pantalla, hasta un tope.",
      partes: [["El cartel", "Sale al empezar y en cada fallo. Mientras está, el juego espera. Su barra de tiempo se vacía y el juego sigue solo, sin tocar nada."], ["La pluma", "Eres tú. Dispara sola, sin parar. Tú solo la mueves arrastrando el dedo."], ["Las notas que bajan", "Las dos formas de una palabra. Destruye la mal escrita con tres disparos y la otra desaparece con ella."], ["Las notas con borde de rayas", "Acaban de salir y todavía no cuentan: los disparos las atraviesan hasta que bajan un poco y da tiempo a leerlas."], ["La franja de arriba", "Una sola frase: la de la pareja que va más baja, con un hueco."], ["Cuidado", "Si destruyes la bien escrita o se te cuela abajo la mal escrita, pierdes una vida."]],
      ej: "Franja: «Sale ___ de la chimenea.». Bajan «humo» y «umo»: te pones debajo de «umo» y, al destruirla, «humo» se va con ella.",
      novedad: "Sale de La pluma que avanza 6, la publicada en la app: cartel con barra de tiempo al empezar y en cada fallo, sin tocar nada, y palabras que bajan más rápido.",
      run: naveRun({ frase: true, par: true, leer: true, suelto: true, cartel: true, rapido: true, cadencia: 0.24 }),
    },
    {
      id: "avanza6", nuevo: 4, color: true, f: "2026-12-12p", h: "13:58", vidas: 3, alto: 440, n: "La pluma que avanza: todo junto", mec: "Avanzar disparando sin parar", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["avanza4", "Aquí las palabras salen sueltas y a distinta velocidad; allí bajan en columnas."], ["avanza5", "Aquí la franja enseña tres frases; allí, una."]],
      desc: "Junta las tres novedades: la pareja desaparece entera al tachar la mal escrita, las palabras recién salidas no reciben disparos hasta que bajan un poco, la franja enseña tres frases y las palabras salen en sitios distintos y a velocidades distintas.",
      partes: [["La pluma", "Eres tú. Dispara sola, sin parar. Tú solo la mueves arrastrando el dedo."], ["Las notas que bajan", "Las dos formas de una palabra. Tacha la mal escrita con tres disparos y la otra desaparece con ella."], ["Las notas con borde de rayas", "Acaban de salir y todavía no cuentan: los disparos las atraviesan hasta que bajan un poco y da tiempo a leerlas."], ["La franja de arriba", "Tres frases: en grande, la de la pareja que va más baja; debajo y en pequeño, las dos siguientes. Suben según se resuelven."], ["Cuidado", "Si tachas la bien escrita o se te cuela abajo la mal escrita, pierdes una vida."]],
      ej: "Franja: «Sale ___ de la chimenea.». Bajan «humo» y «umo»: te pones debajo de «umo» y, al tacharla, «humo» se va con ella.",
      novedad: "Sale de La pluma que avanza 3: tres frases en la franja y palabras sueltas, a distinta velocidad.",
      run: naveRun({ frase: true, par: true, leer: true, cola: true, suelto: true }),
    },
    {
      id: "avanza5", nuevo: 4, color: true, f: "2026-12-12o", h: "13:58", vidas: 3, alto: 440, n: "La pluma que avanza: palabras sueltas", mec: "Avanzar disparando sin parar", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["avanza3", "Aquí las palabras salen sueltas y a distinta velocidad; allí bajan en columnas."]],
      desc: "Como La pluma que avanza 3, pero las palabras ya no bajan en columnas: cada una sale en un sitio distinto, unas más arriba que otras, y cada pareja baja a su velocidad.",
      partes: [["La pluma", "Eres tú. Dispara sola, sin parar. Tú solo la mueves arrastrando el dedo."], ["Las notas que bajan", "Las dos formas de una palabra. Tacha la mal escrita con tres disparos y la otra desaparece con ella."], ["Las notas con borde de rayas", "Acaban de salir y todavía no cuentan: los disparos las atraviesan hasta que bajan un poco y da tiempo a leerlas."], ["La franja de arriba", "La frase de la pareja que va más baja, con un hueco."], ["Cuidado", "Si tachas la bien escrita o se te cuela abajo la mal escrita, pierdes una vida."]],
      ej: "Franja: «Sale ___ de la chimenea.». Bajan «humo» y «umo»: te pones debajo de «umo» y, al tacharla, «humo» se va con ella.",
      novedad: "Sale de La pluma que avanza 3: las palabras salen a izquierda o derecha, sin columnas, y a velocidades distintas.",
      run: naveRun({ frase: true, par: true, leer: true, suelto: true }),
    },
    {
      id: "avanza4", nuevo: 4, color: true, f: "2026-12-12n", h: "13:58", vidas: 3, alto: 440, n: "La pluma que avanza: tres frases", mec: "Avanzar disparando sin parar", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["avanza3", "Aquí la franja enseña tres frases; allí, una."]],
      desc: "Como La pluma que avanza 3, con una franja de tres frases: la de la pareja que toca, en grande, y las dos que vienen detrás, en pequeño. Cuando resuelves una pareja, las frases suben un puesto.",
      partes: [["La pluma", "Eres tú. Dispara sola, sin parar. Tú solo la mueves arrastrando el dedo."], ["Las notas que bajan", "Las dos formas de una palabra. Tacha la mal escrita con tres disparos y la otra desaparece con ella."], ["Las notas con borde de rayas", "Acaban de salir y todavía no cuentan: los disparos las atraviesan hasta que bajan un poco y da tiempo a leerlas."], ["La franja de arriba", "Tres frases: en grande, la de la pareja que va más baja; debajo y en pequeño, las dos siguientes. Suben según se resuelven."], ["Cuidado", "Si tachas la bien escrita o se te cuela abajo la mal escrita, pierdes una vida."]],
      ej: "Franja: «Sale ___ de la chimenea.». Bajan «humo» y «umo»: te pones debajo de «umo» y, al tacharla, «humo» se va con ella.",
      novedad: "Sale de La pluma que avanza 3: la franja enseña tres frases, la primera en grande.",
      run: naveRun({ frase: true, par: true, leer: true, cola: true }),
    },
    {
      id: "avanza3", nuevo: 4, color: true, f: "2026-12-12m", h: "13:58", vidas: 3, alto: 440, n: "La pluma que avanza: la pareja se va junta", mec: "Avanzar disparando sin parar", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["avanza2", "Aquí, al tachar la mal escrita, la otra desaparece, y las recién salidas no cuentan todavía."]],
      desc: "Como La pluma que avanza 2, con dos arreglos. Al tachar la mal escrita, la bien escrita desaparece también. Y las palabras recién salidas no cuentan hasta que bajan un poco: los disparos las atraviesan mientras tienen el borde de rayas.",
      partes: [["La pluma", "Eres tú. Dispara sola, sin parar. Tú solo la mueves arrastrando el dedo."], ["Las notas que bajan", "Las dos formas de una palabra. Tacha la mal escrita con tres disparos y la otra desaparece con ella."], ["Las notas con borde de rayas", "Acaban de salir y todavía no cuentan: los disparos las atraviesan hasta que bajan un poco y da tiempo a leerlas."], ["La franja de arriba", "La frase de la pareja que va más baja, con un hueco."], ["Cuidado", "Si tachas la bien escrita o se te cuela abajo la mal escrita, pierdes una vida."]],
      ej: "Franja: «Sale ___ de la chimenea.». Bajan «humo» y «umo»: te pones debajo de «umo» y, al tacharla, «humo» se va con ella.",
      novedad: "Sale de La pluma que avanza 2: la pareja desaparece entera y las palabras nuevas no reciben disparos hasta que se pueden leer.",
      run: naveRun({ frase: true, par: true, leer: true }),
    },
    {
      id: "avanza2", nuevo: 4, color: true, f: "2026-12-12k", h: "11:07", vidas: 3, alto: 440, n: "La pluma que avanza: con frase", mec: "Avanzar disparando sin parar", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      desc: "Como La pluma que avanza 1, con contexto. Cada fila trae las dos formas de una palabra, y la franja enseña su frase con un hueco. La pluma dispara sola: ponte debajo de la mal escrita y aguanta hasta tacharla, sin tocar la bien escrita. Tachar la mal escrita vale dos puntos, y la bien escrita que llega abajo, uno.",
      partes: [["La pluma", "Eres tú. Dispara sola, sin parar. Tú solo la mueves arrastrando el dedo."], ["Las notas que bajan", "Palabras, en filas. Ponte debajo de las mal escritas: con tres disparos quedan tachadas."], ["La franja de arriba", "La frase de la fila que va más baja, con un hueco. En la fila están las dos formas de la palabra que falta."], ["La rayita negra de cada nota", "Lo que le queda: se acorta con cada disparo."], ["Cuidado", "Si tachas una bien escrita o se te cuela abajo una mal escrita, pierdes una vida. Cada bien escrita que llega abajo es un punto."]],
      ej: "Franja: «Sale ___ de la chimenea.». Bajan «humo» a la izquierda y «umo» a la derecha: te pones a la derecha.",
      novedad: "Sale de La pluma que avanza 1: filas de dos formas de la misma palabra, con su frase corta.",
      run: naveRun({ frase: true }),
    },
    {
      id: "avanza1", nuevo: 4, color: true, f: "2026-12-12j", h: "11:07", vidas: 3, alto: 440, n: "La pluma que avanza", mec: "Avanzar disparando sin parar", tema: "Bien o mal escrita, regla a regla",
      desc: "Juego nuevo, de los de avanzar disparando sin parar. El cuaderno se desliza y tu pluma dispara sola: tú solo la mueves con el dedo. Las palabras bajan en filas de tres. Ponte debajo de las mal escritas y aguanta tres disparos para tacharlas; apártate de las bien escritas. Pierdes una vida si tachas una bien escrita o si una mal escrita se cuela por abajo. Cada seis filas cambia la pantalla y la regla, y todo baja un poco más rápido.",
      partes: [["La pluma", "Eres tú. Dispara sola, sin parar. Tú solo la mueves arrastrando el dedo."], ["Las notas que bajan", "Palabras, en filas. Ponte debajo de las mal escritas: con tres disparos quedan tachadas."], ["La rayita negra de cada nota", "Lo que le queda: se acorta con cada disparo."], ["Cuidado", "Si tachas una bien escrita o se te cuela abajo una mal escrita, pierdes una vida. Cada bien escrita que llega abajo es un punto."]],
      ej: "Baja la fila «había», «haver», «tubo»: te pones debajo de «haver» hasta tacharla y dejas pasar las otras dos.",
      novedad: "Juego nuevo: la primera prueba de nave con disparo continuo.",
      run: naveRun(),
    },
    {
      id: "gotas7", nuevo: 4, color: true, f: "2026-12-12q", h: "14:41", vidas: 3, alto: 440, n: "Gotas de tinta: vaciar la pantalla", mec: "Bolas que rebotan y se parten en dos", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["gotas3", "Aquí la gota grande se parte primero en dos medianas y, al reventar la mal escrita, la bien escrita desaparece al momento."], ["gotas5", "Mismo control: el lápiz dispara solo mientras tocas."]],
      desc: "La más parecida al clásico de las bolas que se parten: el objetivo es vaciar la pantalla. La gota grande se parte en dos medianas «abc». Cada mediana se parte en las dos formas de una palabra. Al reventar la mal escrita, su pareja bien escrita desaparece con ella. El lápiz sigue al dedo y dispara solo mientras tocas.",
      partes: [["El lápiz", "Sigue a tu dedo y lanza trazos sin parar mientras lo tienes en la pantalla."], ["La gota grande", "Al darle se parte en dos gotas medianas «abc»."], ["Las gotas «abc»", "Cada una lleva una palabra. Al darle se parte en sus dos formas y la franja enseña la frase."], ["Las dos gotas pequeñas", "Revienta la mal escrita y la bien escrita desaparece con ella."], ["Cuidado", "Pierdes una vida si revientas la bien escrita o si una gota te toca."]],
      ej: "Partes la grande, luego una mediana, y rebotan «viaje» y «biaje»: le das a «biaje» y se van las dos.",
      novedad: "Sale de Gotas de tinta 5: la gota grande se parte dos veces y la pareja desaparece entera, para vaciar la pantalla.",
      run: pangRun({ frase: true, auto: true, pang: true }),
    },
    {
      id: "gotas6", nuevo: 4, color: true, f: "2026-12-12p", h: "14:36", vidas: 3, alto: 440, n: "Gotas de tinta: dale a la buena, disparo continuo", mec: "Bolas que rebotan y se parten en dos", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["gotas4", "Aquí el lápiz dispara solo mientras tocas; allí dispara al soltar el dedo."], ["gotas5", "Aquí se le da a la bien escrita; allí, a la mal escrita."]],
      desc: "Como Gotas de tinta 4, con otro control: el lápiz sigue al dedo y dispara solo mientras tocas la pantalla.",
      partes: [["El lápiz", "Sigue a tu dedo y lanza trazos sin parar mientras lo tienes en la pantalla. Levanta el dedo para dejar de disparar."], ["La gota «abc»", "Rebota por la pantalla y lleva una palabra dentro. Al darle se parte en dos y la franja enseña su frase."], ["Las dos gotas pequeñas", "Las dos formas de la palabra. Hay que darle a la bien escrita. La mal escrita no rebota en las paredes: se marcha por el lateral."], ["Cuidado", "Pierdes una vida si le das a la que no es o si una gota te toca."]],
      ej: "La franja dice «Hicimos un ___ a Barcelona.». Rebotan «viaje» y «biaje»: le das a «viaje» y la frase queda completa.",
      novedad: "Sale de Gotas de tinta 4: disparo continuo mientras arrastras.",
      run: pangRun({ frase: true, meta: "buena", sale: true, auto: true }),
    },
    {
      id: "gotas5", nuevo: 4, color: true, f: "2026-12-12o", h: "14:36", vidas: 3, alto: 440, n: "Gotas de tinta: revienta la mala, disparo continuo", mec: "Bolas que rebotan y se parten en dos", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["gotas3", "Aquí el lápiz dispara solo mientras tocas; allí dispara al soltar el dedo."], ["gotas6", "Aquí se revienta la mal escrita; allí se le da a la bien escrita."]],
      desc: "Como Gotas de tinta 3, con otro control: el lápiz sigue al dedo y dispara solo mientras tocas la pantalla.",
      partes: [["El lápiz", "Sigue a tu dedo y lanza trazos sin parar mientras lo tienes en la pantalla. Levanta el dedo para dejar de disparar."], ["La gota «abc»", "Rebota por la pantalla y lleva una palabra dentro. Al darle se parte en dos y la franja enseña su frase."], ["Las dos gotas pequeñas", "Las dos formas de la palabra. Hay que reventar la mal escrita. La bien escrita no rebota en las paredes: se marcha por el lateral."], ["Cuidado", "Pierdes una vida si le das a la que no es o si una gota te toca."]],
      ej: "La franja dice «Hicimos un ___ a Barcelona.». Rebotan «viaje» y «biaje»: le das a «biaje», y «viaje» se marcha sola.",
      novedad: "Sale de Gotas de tinta 3: disparo continuo mientras arrastras.",
      run: pangRun({ frase: true, sale: true, auto: true }),
    },
    {
      id: "gotas4", nuevo: 4, color: true, f: "2026-12-12n", h: "14:36", vidas: 3, alto: 440, n: "Gotas de tinta: dale a la buena", mec: "Bolas que rebotan y se parten en dos", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["gotas3", "Aquí se le da a la bien escrita; allí, a la mal escrita."]],
      desc: "La lógica contraria a Gotas de tinta 3: aquí se acierta dándole a la bien escrita, que completa la frase. La mal escrita se marcha por un lateral si la dejas. Solo siguen rebotando las bien escritas y las gotas sin partir.",
      partes: [["El lápiz", "Va donde pongas el dedo y, al soltar, lanza un trazo de tinta hacia arriba. Solo hay un trazo a la vez."], ["La gota «abc»", "Rebota por la pantalla y lleva una palabra dentro. Al darle se parte en dos y la franja enseña su frase."], ["Las dos gotas pequeñas", "Las dos formas de la palabra. Hay que darle a la bien escrita. La mal escrita no rebota en las paredes: se marcha por el lateral."], ["Cuidado", "Pierdes una vida si le das a la que no es o si una gota te toca."]],
      ej: "La franja dice «Hicimos un ___ a Barcelona.». Rebotan «viaje» y «biaje»: le das a «viaje» y la frase queda completa.",
      novedad: "Sale de Gotas de tinta 2: se le da a la bien escrita y la mal escrita se marcha por el lateral.",
      run: pangRun({ frase: true, meta: "buena", sale: true }),
    },
    {
      id: "gotas3", nuevo: 4, color: true, f: "2026-12-12m", h: "14:36", vidas: 3, alto: 440, n: "Gotas de tinta: revienta la mala", mec: "Bolas que rebotan y se parten en dos", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["gotas2", "Aquí la bien escrita se marcha por un lateral; allí se queda rebotando."], ["gotas4", "Aquí se revienta la mal escrita; allí se le da a la bien escrita."]],
      desc: "Como Gotas de tinta 2, pero la bien escrita ya no se queda rebotando: se marcha por un lateral. Solo siguen rebotando las mal escritas y las gotas sin partir.",
      partes: [["El lápiz", "Va donde pongas el dedo y, al soltar, lanza un trazo de tinta hacia arriba. Solo hay un trazo a la vez."], ["La gota «abc»", "Rebota por la pantalla y lleva una palabra dentro. Al darle se parte en dos y la franja enseña su frase."], ["Las dos gotas pequeñas", "Las dos formas de la palabra. Hay que reventar la mal escrita. La bien escrita no rebota en las paredes: se marcha por el lateral."], ["Cuidado", "Pierdes una vida si le das a la que no es o si una gota te toca."]],
      ej: "La franja dice «Hicimos un ___ a Barcelona.». Rebotan «viaje» y «biaje»: le das a «biaje», y «viaje» se marcha sola.",
      novedad: "Sale de Gotas de tinta 2: la bien escrita se marcha por el lateral.",
      run: pangRun({ frase: true, sale: true }),
    },
    {
      id: "gotas2", nuevo: 4, color: true, f: "2026-12-12j", h: "11:07", vidas: 3, alto: 440, n: "Gotas de tinta: con frase", mec: "Bolas que rebotan y se parten en dos", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      desc: "Como Gotas de tinta 1, con contexto. La gota grande lleva «abc». Al darle se parte en las dos formas de una palabra, y la franja enseña la frase donde va, con un hueco. Revienta la mal escrita: dos puntos. Si revientas la bien escrita o una gota te toca, pierdes una vida.",
      partes: [["El lápiz", "Eres tú. Toca un punto del suelo y el lápiz va ahí y lanza un trazo de tinta hacia arriba. Solo hay un trazo a la vez."], ["La gota «abc»", "Rebota por la pantalla y lleva una palabra dentro. Al darle se parte en dos y la franja enseña su frase."], ["Las dos gotas pequeñas", "Las dos formas de esa palabra: una bien escrita y otra mal. Revienta la mal escrita. La bien escrita se pone verde y se va sola."], ["La franja de arriba", "La frase con un hueco donde va la palabra de las dos gotas pequeñas."], ["Cuidado", "Si una gota te toca, pierdes una vida. También si revientas la bien escrita."]],
      ej: "Partes una gota y la franja dice «Hicimos un ___ a Barcelona.». Rebotan «viaje» y «biaje»: le das a «biaje».",
      novedad: "Sale de Gotas de tinta 1: la pareja de palabras va con su frase corta.",
      run: pangRun({ frase: true }),
    },
    {
      id: "gotas1", nuevo: 4, color: true, f: "2026-12-12i", h: "11:07", vidas: 3, alto: 440, n: "Gotas de tinta", mec: "Bolas que rebotan y se parten en dos", tema: "b y v, la hache, g y j, ll e y",
      desc: "Juego nuevo, de los de bolas que rebotan y se parten. Una gota grande rebota por la pantalla con una palabra a la que le falta una letra. Toca un punto del suelo: el lápiz va ahí y lanza un trazo hacia arriba. Si el trazo le da, la gota se parte en dos pequeñas, con las dos formas de la palabra. Revienta la mal escrita: dos puntos, y la bien escrita se va sola. Si revientas la bien escrita o una gota te toca, pierdes una vida. Cada pantalla es de una regla, y desde la tercera hay más gotas.",
      partes: [["El lápiz", "Eres tú. Toca un punto del suelo y el lápiz va ahí y lanza un trazo de tinta hacia arriba. Solo hay un trazo a la vez."], ["La gota grande", "Rebota por la pantalla y lleva una palabra a la que le falta una letra. Al darle se parte en dos."], ["Las dos gotas pequeñas", "Las dos formas de esa palabra: una bien escrita y otra mal. Revienta la mal escrita. La bien escrita se pone verde y se va sola."], ["Cuidado", "Si una gota te toca, pierdes una vida. También si revientas la bien escrita."]],
      ej: "Rebota «_iaje». Le das y salen «viaje» y «biaje», cada una por su lado: esquivas «viaje» y le das a «biaje».",
      novedad: "Juego nuevo: la primera prueba de bolas que rebotan y se parten.",
      run: pangRun(),
    },
    {
      id: "meteoritos3", nuevo: 4, color: true, f: "2026-12-12i", h: "11:02", vidas: 3, alto: 440, n: "Meteoritos: con frase", mec: "Defensa con explosiones", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      desc: "Como Meteoritos 2, pero cada palabra trae su frase. Caen menos palabras y más despacio, y la franja enseña la frase de la que va más baja, con un hueco. Si la palabra que cae está mal escrita, tócala para borrarla. Si está bien escrita, déjala caer en el cuaderno. Pierdes una vida si cae una mal escrita o si borras una bien escrita.",
      partes: [["Las notas que caen", "Palabras. Unas están bien escritas y otras mal."], ["La goma", "Toca la pantalla y sale un círculo rosa: borra todas las palabras que pille. Si pilla dos mal escritas a la vez, puntos dobles."], ["Los tres cuadernos", "Lo que defiendes, y también tus tres vidas. Se estropea uno cuando cae una palabra mal escrita o cuando borras una bien escrita."], ["La franja de arriba", "La frase de la palabra que va más baja, con un hueco donde va. Te ayuda a decidir si la borras o la dejas caer."]],
      ej: "Cae «umo» y la franja dice «Sale ___ de la chimenea.»: la tocas y la borras. Si cae «humo», la dejas llegar.",
      novedad: "Sale de Meteoritos 2: cada palabra va con una frase muy corta que le da contexto.",
      run: meteorRun({ frase: true }),
    },
    {
      id: "meteoritos2", nuevo: 4, color: true, f: "2026-12-12h", h: "11:02", vidas: 3, alto: 440, n: "Meteoritos: goma y cuadernos", mec: "Defensa con explosiones", tema: "Bien o mal escrita, regla a regla",
      desc: "Meteoritos en color y con marco. Caen palabras sobre tus tres cuadernos. Toca la pantalla y la goma borra todo lo que pille el círculo: borra las mal escritas y deja caer las bien escritas, que dan un punto al llegar. Si pillas dos mal escritas de un toque, puntos dobles. Pierdes una vida, y un cuaderno, si cae una mal escrita o si borras una bien escrita. Cada ocho aciertos cambia la pantalla y la regla: b y v, la hache, las tildes, g y j, ll e y. Cada pantalla cae un poco más rápido.",
      partes: [["Las notas que caen", "Palabras. Unas están bien escritas y otras mal."], ["La goma", "Toca la pantalla y sale un círculo rosa: borra todas las palabras que pille. Si pilla dos mal escritas a la vez, puntos dobles."], ["Los tres cuadernos", "Lo que defiendes, y también tus tres vidas. Se estropea uno cuando cae una palabra mal escrita o cuando borras una bien escrita."], ["La franja de arriba", "La regla de la pantalla, y lo que ha pasado cuando fallas."]],
      ej: "Caen «había» y «haver» muy juntas: tocas en el lado de «haver» para que el círculo no pille «había».",
      novedad: "Sale de Meteoritos: en color, con pantalla, puntos y vidas dentro del juego, una regla por pantalla y puntos dobles por borrar dos de un toque.",
      run: meteorRun(),
    },
    {
      id: "disco6", nuevo: 4, color: true, f: "2026-12-12s", h: "18:56", vidas: 3, alto: 430, n: "El disco: reglas de entender", mec: "Lanzar al blanco que gira", tema: "Aguda, llana o esdrújula; hiato o diptongo; tilde diacrítica; número de sílabas",
      dif: [["disco5", "Aquí solo hay preguntas que piden entender la regla; allí están mezcladas con las de letras, que son de memoria."], ["disco3", "Aquí se añade «¿Aguda, llana o esdrújula?» y el orden es fijo."]],
      desc: "Como el disco pide poca habilidad de manos, aquí la dificultad está en pensar. Solo salen preguntas que no se resuelven de memoria: «¿Aguda, llana o esdrújula?», «¿Hiato o diptongo?», «¿Con tilde o sin tilde?» (té o te, dentro de una frase) y «¿Cuántas sílabas tiene?». No hay preguntas de b o v ni de g o j. Cambia de pregunta cada cinco aciertos.",
      partes: [["El disco", "Gira arriba y está partido en colores. Cada color es una respuesta."], ["La pluma", "Toca la pantalla para lanzarla. Tiene que clavarse en el color de la respuesta buena, sin chocar con otra pluma."], ["La franja de arriba", "La pregunta del disco."], ["La palabra de abajo", "La que tienes que resolver."]],
      ej: "La franja dice «¿Hiato o diptongo?» y abajo sale «toalla»: lanzas a «hiato».",
      novedad: "Sale de El disco 5: solo preguntas que exigen entender la regla, no recordarla.",
      run: discoRunOp({ orden: ["tipo", "hd", "dia", "sil"] }),
    },
    {
      id: "disco5", nuevo: 4, color: true, f: "2026-12-12r", h: "14:41", vidas: 3, alto: 430, n: "El disco: de todo, al azar", mec: "Lanzar al blanco que gira", tema: "Tipo de palabra, letras, sílabas, hiatos y tildes",
      dif: [["disco2", "Aquí hay nueve preguntas, salen al azar y cambian cada tres aciertos; allí son seis, en orden y cada cinco."]],
      desc: "Las nueve preguntas juntas y en orden al azar. El disco cambia de pregunta cada tres aciertos, así que hay que leer la franja cada poco.",
      partes: [["El disco", "Gira arriba y está partido en colores. Cada color es una respuesta."], ["La pluma", "Toca la pantalla para lanzarla. Tiene que clavarse en el color de la respuesta buena, sin chocar con otra pluma."], ["La franja de arriba", "La pregunta del disco."], ["La palabra de abajo", "La que tienes que resolver."]],
      ej: "La franja dice «¿Cuántas sílabas tiene?» y abajo sale «ventana»: lanzas al 3.",
      novedad: "Sale de El disco 4: las nueve preguntas, en orden al azar y con cambio cada tres aciertos.",
      run: discoRunOp({ orden: ["tipo", "bv", "bm", "gj", "h", "lly", "hd", "sil", "dia"], azar: true, cada: 3 }),
    },
    {
      id: "disco4", nuevo: 4, color: true, f: "2026-12-12q", h: "14:41", vidas: 3, alto: 430, n: "El disco: solo palabras", mec: "Lanzar al blanco que gira", tema: "Bien o mal escrita, b y v, g y j, la hache, ll e y",
      dif: [["disco2", "Aquí no se pregunta si la palabra es aguda, llana o esdrújula: solo letras."]],
      desc: "Sin agudas, llanas ni esdrújulas: todo son dudas de letras. Empieza por «¿Está bien o mal escrita?» y sigue con b o v, g o j, con hache o sin ella y ll o y. Cambia cada cinco aciertos.",
      partes: [["El disco", "Gira arriba y está partido en colores. Cada color es una respuesta."], ["La pluma", "Toca la pantalla para lanzarla. Tiene que clavarse en el color de la respuesta buena, sin chocar con otra pluma."], ["La franja de arriba", "La pregunta del disco."], ["La palabra de abajo", "La que tienes que resolver."]],
      ej: "La franja dice «¿Con g o con j?» y abajo sale «_irafa»: lanzas a la j.",
      novedad: "Sale de El disco 4: solo preguntas de letras.",
      run: discoRunOp({ orden: ["bm", "bv", "gj", "h", "lly"] }),
    },
    {
      id: "disco3", nuevo: 4, color: true, f: "2026-12-12p", h: "14:41", vidas: 3, alto: 430, n: "El disco: hiatos, sílabas y tildes", mec: "Lanzar al blanco que gira", tema: "Hiato o diptongo, número de sílabas y tilde diacrítica",
      dif: [["disco2", "Aquí las preguntas son de hiatos, sílabas y tildes; allí, de tipo de palabra y de letras."]],
      desc: "Tres preguntas nuevas. «¿Hiato o diptongo?», con palabras como «poeta» o «cielo». «¿Cuántas sílabas tiene?», con disco de tres partes (2, 3 y 4). Y «¿Con tilde o sin tilde?»: la franja enseña una frase con un hueco y abajo salen las dos formas, como «té o te». Cambia cada cinco aciertos.",
      partes: [["El disco", "Gira arriba y está partido en colores. Cada color es una respuesta."], ["La pluma", "Toca la pantalla para lanzarla. Tiene que clavarse en el color de la respuesta buena, sin chocar con otra pluma."], ["La franja de arriba", "La pregunta del disco."], ["La palabra de abajo", "La que tienes que resolver."]],
      ej: "La franja dice «Quiero un ___ caliente.» y abajo sale «té o te»: lanzas a «con tilde».",
      novedad: "Sale de El disco 4: preguntas de hiato o diptongo, número de sílabas y tilde diacrítica.",
      run: discoRunOp({ orden: ["hd", "sil", "dia"] }),
    },
    {
      id: "disco2", nuevo: 4, color: true, f: "2026-12-12g", h: "11:01", vidas: 3, alto: 430, n: "El disco: la pregunta cambia", mec: "Lanzar al blanco que gira", tema: "Tipo de palabra, b y v, g y j, la hache, ll e y, bien o mal escrita",
      desc: "El disco de siempre, pero ya no pregunta solo si la palabra es aguda, llana o esdrújula. Cada cinco aciertos el disco se limpia y cambia de pregunta: con b o con v, si está bien o mal escrita, con g o con j, con hache o sin ella, con ll o con y. Los colores del disco son las respuestas de esa pregunta. Abajo sale la palabra: toca para lanzar la pluma cuando la respuesta correcta pase por abajo del disco. Si lanzas contra una pluma ya clavada, pierdes una vida. Cada pantalla gira un poco más rápido.",
      partes: [["El disco", "Gira arriba y está partido en colores. Cada color es una respuesta."], ["La palabra de abajo", "La que tienes que resolver. A veces le falta una letra y a veces hay que decir de qué tipo es o si está bien escrita."], ["La pluma", "Toca la pantalla para lanzarla. Tiene que clavarse en el color de la respuesta correcta, que es el que en ese momento queda abajo del disco."], ["Las plumas clavadas", "Se quedan en el disco y estorban: si lanzas contra una, pierdes una vida."], ["La franja de arriba", "La pregunta de esta pantalla. Cada cinco aciertos cambia."]],
      ej: "Pantalla 2, «¿Con b o con v?»: sale «_iaje». Esperas a que la mitad «v» quede abajo y lanzas.",
      novedad: "Sale de El disco: la pregunta cambia cada cinco aciertos, y lleva pantalla, puntos y vidas dentro del juego.",
      run: discoRun,
    },
    {
      id: "tirasilabas15", nuevo: 4, color: true, f: "2026-12-12w", h: "13:45", vidas: 0, alto: 400, n: "Sílabas en una frase: papelera, colocación que cambia y regla", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      dif: [["tirasilabas14", "Aquí la papelera está junto al tirachinas y es de rejilla; allí es azul y está al fondo."], ["tirasilabas13", "Aquí los libros cambian de forma en cada palabra (fila, torre o escalera) y a veces hay una regla de techo; allí siempre están en fila."]],
      desc: "Junta lo que te ha gustado: la papelera «Sin tilde» junto al tirachinas, la colocación que cambia en cada palabra (fila, torre o escalera) y la regla de techo, que solo sale con la escalera y obliga a tirar tenso. Sin viento. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. No hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La papelera «Sin tilde»", "Si la palabra no lleva tilde, encesta la tilde dentro. Cuenta cuando cae dentro, no si rebota en el borde."], ["Fila, torre y escalera", "La colocación cambia en cada palabra: en fila, en torre (la primera sílaba arriba) o en escalera."], ["La regla de arriba", "Solo sale cuando las sílabas van en escalera. Hace de techo: ahí hay que tirar tenso, casi recto."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Palabra 1, en fila. Palabra 2, en torre. Palabra 3, en escalera bajo la regla. Si la palabra no lleva tilde, a la papelera.",
      novedad: "Sale de Tirachinas 11 y de la papelera de Tirachinas 6: junta papelera, colocación que alterna y regla de techo; sin viento.",
      run: silabasFrase("papelera", { municion: true, real: true, baja: true, total: 10, din: "mixto", techoEsc: true }),
    },
    {
      id: "tirasilabas14", nuevo: 4, color: true, f: "2026-12-12v", h: "13:45", vidas: 0, alto: 400, n: "Sílabas en una frase: la papelera al fondo", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      dif: [["tirasilabas15", "Aquí los libros siempre están en fila; allí cambian de forma y a veces hay techo."], ["tirasilabas13", "Aquí la papelera es azul y está al fondo, a la derecha; allí es de rejilla y está junto al tirachinas."]],
      desc: "La papelera «Sin tilde» es un cubo azul al final de la fila, detrás de la última sílaba. Para encestar hay que pasar la tilde por encima de toda la palabra. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. No hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La papelera «Sin tilde»", "Si la palabra no lleva tilde, encesta la tilde dentro. Cuenta cuando cae dentro, no si rebota en el borde."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Aprobó el ___.». Notas «e», «xa» y «men», y al fondo la papelera: tiras alto y largo para encestar.",
      novedad: "Sale de Tirachinas 11 y de la papelera de Tirachinas 6: «sin tilde» es una papelera azul al final de la fila.",
      run: silabasFrase("papelera2", { municion: true, real: true, baja: true, total: 10 }),
    },
    {
      id: "tirasilabas13", nuevo: 4, color: true, f: "2026-12-12u", h: "13:45", vidas: 0, alto: 400, n: "Sílabas en una frase: la papelera de rejilla", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      dif: [["tirasilabas15", "Aquí los libros siempre están en fila; allí cambian de forma y a veces hay techo."], ["tirasilabas14", "Aquí la papelera es de rejilla y está junto al tirachinas; allí es azul y está al fondo."]],
      desc: "La papelera «Sin tilde» es de rejilla y está junto al tirachinas, antes de la palabra, como en Tirachinas 6. Para encestar hay que tirar corto y con poca fuerza; para las sílabas, más largo. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. No hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La papelera «Sin tilde»", "Si la palabra no lleva tilde, encesta la tilde dentro. Cuenta cuando cae dentro, no si rebota en el borde."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Aprobó el ___.». Notas «e», «xa» y «men»: es llana y acaba en n, así que encestas la tilde en la papelera con un tiro corto.",
      novedad: "Sale de Tirachinas 11 y de la papelera de Tirachinas 6: «sin tilde» es una papelera de rejilla junto al tirachinas, con su rótulo.",
      run: silabasFrase("papelera", { municion: true, real: true, baja: true, total: 10 }),
    },
    {
      id: "tirasilabas12", nuevo: 4, color: true, f: "2026-12-12t", h: "13:36", vidas: 0, alto: 400, n: "Sílabas en una frase: fila, torre y escalera", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      dif: [["tirasilabas11", "Aquí los libros cambian de forma en cada palabra (fila, torre o escalera); allí siempre hay torre."], ["tirasilabas6", "Aquí no hay vidas y son diez palabras; allí hay tres vidas."]],
      desc: "Sale de Tirachinas 16. Las sílabas ya no van siempre en torre: la colocación cambia en cada palabra. Una vez van en fila, otra en torre y otra en escalera, así que cada tiro pide una puntería distinta. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba; si no lleva, a la nota blanca «sin tilde». Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. Aquí no hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La nota blanca «sin tilde»", "Dale cuando la palabra no lleva tilde."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["Fila, torre y escalera", "La colocación cambia en cada palabra. En fila, las sílabas van una al lado de otra. En torre, una encima de otra, con la primera arriba y «sin tilde» abajo. En escalera, cada pila es más alta que la anterior."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Palabra 1, en fila: «a», «zu», «car» y «sin tilde». Palabra 2, en torre: «re» arriba, «loj» debajo y «sin tilde» abajo del todo.",
      novedad: "Sale de Tirachinas 16: alterna fila, torre y escalera de una palabra a otra.",
      run: silabasFrase("nota", { municion: true, real: true, baja: true, total: 10, din: "mixto" }),
    },
    {
      id: "tirasilabas11", nuevo: 4, color: true, f: "2026-12-12s", h: "11:57", vidas: 0, alto: 400, n: "Sílabas en una frase: la torre", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Sale de Tirachinas 11. Las sílabas ya no van en fila: forman una torre, la primera arriba y la nota «sin tilde» abajo del todo. Hay que acertar la altura exacta, y un mal golpe lo tira todo. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba; si no lleva, a la nota blanca «sin tilde». Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno. Si gastas las tres, ves la solución y pasas a la siguiente.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. Aquí no hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La nota blanca «sin tilde»", "Dale cuando la palabra no lleva tilde."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["La torre", "Las sílabas van una encima de otra, la primera arriba, y debajo del todo la nota «sin tilde». Hay que acertar la altura. Solo cuenta la primera nota que toque la tilde."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Echa ___ al café.». Notas: «a», «zu», «car» y «sin tilde». Le das a «zu» con la segunda tilde: dos puntos.",
      novedad: "Sale de Tirachinas 11: las sílabas van en torre y hay que acertar la altura. Ya no hay vidas, solo tres tildes por palabra y diez palabras por partida.",
      run: silabasFrase("nota", { municion: true, real: true, baja: true, total: 10, din: "torre" }),
    },
    {
      id: "tirasilabas10", nuevo: 4, color: true, f: "2026-12-12r", h: "11:57", vidas: 0, alto: 400, n: "Sílabas en una frase: con viento", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Sale de Tirachinas 11. Sopla viento, a favor o en contra, y cambia en cada palabra. La línea de puntos ya lo tiene en cuenta al principio del tiro, pero el resto lo calculas tú. Cada palabra sopla un poco más fuerte. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba; si no lleva, a la nota blanca «sin tilde». Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno. Si gastas las tres, ves la solución y pasas a la siguiente.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. Aquí no hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La nota blanca «sin tilde»", "Dale cuando la palabra no lleva tilde."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["El viento", "Las rayas que cruzan y el letrero de arriba dicen hacia dónde sopla y con qué fuerza. A favor, la tilde llega más lejos; en contra, se queda corta. Cambia en cada palabra."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Echa ___ al café.». Notas: «a», «zu», «car» y «sin tilde». Le das a «zu» con la segunda tilde: dos puntos.",
      novedad: "Sale de Tirachinas 11: viento a favor o en contra, distinto en cada palabra. Ya no hay vidas, solo tres tildes por palabra y diez palabras por partida.",
      run: silabasFrase("nota", { municion: true, real: true, baja: true, total: 10, din: "viento" }),
    },
    {
      id: "tirasilabas9", nuevo: 4, color: true, f: "2026-12-12q", h: "11:57", vidas: 0, alto: 400, n: "Sílabas en una frase: bajo techo", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Sale de Tirachinas 11. Encima de la palabra hay una regla que hace de techo. No se puede tirar por arriba: hay que tensar y tirar casi recto. Las pilas van en escalera, de la más baja a la más alta. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba; si no lleva, a la nota blanca «sin tilde». Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno. Si gastas las tres, ves la solución y pasas a la siguiente.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. Aquí no hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La nota blanca «sin tilde»", "Dale cuando la palabra no lleva tilde."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["La regla de arriba", "Hace de techo y no se mueve. Aquí no vale tirar por arriba: hay que tirar tenso, casi recto. Las pilas van en escalera para que todas se vean desde el tirachinas."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Echa ___ al café.». Notas: «a», «zu», «car» y «sin tilde». Le das a «zu» con la segunda tilde: dos puntos.",
      novedad: "Sale de Tirachinas 11: una regla de techo obliga a tirar tenso y recto. Ya no hay vidas, solo tres tildes por palabra y diez palabras por partida.",
      run: silabasFrase("nota", { municion: true, real: true, baja: true, total: 10, din: "techo" }),
    },
    {
      id: "tirasilabas8", nuevo: 4, color: true, f: "2026-12-12p", h: "11:57", vidas: 0, alto: 400, n: "Sílabas en una frase: el lápiz en medio", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Sale de Tirachinas 11. Delante de la palabra hay un lápiz clavado que no se cae, cada vez más alto. No se puede tirar recto: la tilde tiene que pasar por encima y caer sobre la sílaba. Sin vidas: la partida son diez palabras y en cada una tienes tres tildes. Si la palabra lleva tilde, dale a su sílaba; si no lleva, a la nota blanca «sin tilde». Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno. Si gastas las tres, ves la solución y pasas a la siguiente.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una. Aquí no hay vidas: si gastas las tres, ves la solución y pasas a la palabra siguiente sin puntos."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, dale a la sílaba que la lleva."], ["La nota blanca «sin tilde»", "Dale cuando la palabra no lleva tilde."], ["Los libros", "Las pilas de debajo de las notas. Solo sirven de pedestal."], ["El lápiz de pie", "Está clavado delante de la palabra y no se cae. Hay que lanzar la tilde por encima, con parábola. Cada palabra es un poco más alto."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Palabra 3 de 10", "La partida son diez palabras. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Echa ___ al café.». Notas: «a», «zu», «car» y «sin tilde». Le das a «zu» con la segunda tilde: dos puntos.",
      novedad: "Sale de Tirachinas 11: un lápiz clavado delante obliga a tirar con parábola. Ya no hay vidas, solo tres tildes por palabra y diez palabras por partida.",
      run: silabasFrase("nota", { municion: true, real: true, baja: true, total: 10, din: "lapiz" }),
    },
    {
      id: "tirasilabas7", nuevo: 4, color: true, f: "2026-12-12o", h: "11:31", vidas: 3, alto: 400, n: "Sílabas en una frase: botón «No lleva tilde»", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Tirachinas 10 sin la goma. Si la palabra lleva tilde, lánzala a su sílaba. Si no lleva, no hay que lanzar nada: toca el botón «No lleva tilde», arriba a la derecha. Equivocarse con el botón gasta una de las tres tildes, igual que un mal tiro. La franja de la frase es más baja.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo, a la izquierda. Si gastas las tres sin acertar, pierdes una vida y pasas a otra palabra."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, hay que darle a la sílaba que la lleva."], ["Los libros", "Las pilas de debajo de cada sílaba, vistas por el lomo. Solo sirven de pedestal."], ["El botón «No lleva tilde»", "Arriba a la derecha. Si la palabra no lleva tilde, no lances nada: tócalo. Si te equivocas, gasta una de las tres tildes."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Pantalla, puntos y vidas", "Cada palabra es una pantalla. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Aprobó el ___.». Abajo, «e», «xa» y «men». Es llana y acaba en n: tocas «No lleva tilde».",
      novedad: "Sale de Tirachinas 10: «sin tilde» se dice con un botón, sin goma ni regla, y la franja de la frase ocupa menos.",
      run: silabasFrase("boton", { municion: true, real: true, baja: true }),
    },
    {
      id: "tirasilabas16", nuevo: 4, color: true, f: "2026-12-21f", h: "16:21", vidas: 3, alto: 400, n: "Sílabas en una frase: cartel al empezar y solución al fallar", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      dif: [["tirasilabas6", "Es la versión publicada en la app con dos cambios: cartel al empezar y cartel con la solución al gastar las tres tildes. Nada pide un toque para seguir."]],
      desc: "Es Tirachinas 6, la versión publicada en la app, con dos cambios. Al empezar, un cartel dice qué hay que hacer; su barra de tiempo se vacía en unos cuatro segundos y el juego arranca solo. Si gastas las tres tildes de una palabra, otro cartel enseña la solución (en qué sílaba iba la tilde, o que no la lleva) y la palabra siguiente llega sola. Lo demás no cambia: si la palabra lleva tilde, dale a su sílaba; si no la lleva, dale a la nota blanca «sin tilde».",
      partes: [["El cartel", "Sale al empezar y cuando gastas las tres tildes de una palabra. Mientras está, el juego espera. Su barra de tiempo se vacía y el juego sigue solo, sin tocar nada."], ["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo, a la izquierda. Si gastas las tres sin acertar, pierdes una vida y pasas a otra palabra."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, hay que darle a la sílaba que la lleva."], ["Los libros", "Las pilas de debajo de cada sílaba, vistas por el lomo. Solo sirven de pedestal."], ["La nota blanca «sin tilde»", "Va al final de la fila, sobre un libro gris, como una sílaba más. Dale cuando la palabra no lleva tilde."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Pantalla, puntos y vidas", "Cada palabra es una pantalla. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Aprobó el ___.». Abajo, «e», «xa», «men» y la nota blanca «sin tilde». Es llana y acaba en n: le das a la nota blanca.",
      novedad: "Sale de Tirachinas 6, la publicada en la app: cartel con barra de tiempo al empezar y cartel con la solución al gastar las tres tildes.",
      run: silabasFrase("nota", { municion: true, real: true, baja: true, cartel: true }),
    },
    {
      id: "tirasilabas6", nuevo: 4, color: true, f: "2026-12-12n", h: "11:31", vidas: 3, alto: 400, n: "Sílabas en una frase: la nota «sin tilde»", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Tirachinas 10 sin la goma. Al final de la fila de sílabas hay una nota blanca más, que dice «sin tilde», sobre su libro. Si la palabra lleva tilde, dale a su sílaba. Si no lleva, dale a la nota blanca. Todo se resuelve igual, con el tirachinas. La franja de la frase es más baja.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo, a la izquierda. Si gastas las tres sin acertar, pierdes una vida y pasas a otra palabra."], ["Las notas amarillas", "Las sílabas de la palabra. Si la palabra lleva tilde, hay que darle a la sílaba que la lleva."], ["Los libros", "Las pilas de debajo de cada sílaba, vistas por el lomo. Solo sirven de pedestal."], ["La nota blanca «sin tilde»", "Va al final de la fila, sobre un libro gris, como una sílaba más. Dale cuando la palabra no lleva tilde."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar o fallar explica la regla."], ["Pantalla, puntos y vidas", "Cada palabra es una pantalla. Acertar a la primera vale tres puntos; a la segunda, dos; a la tercera, uno."]],
      ej: "Frase: «Aprobó el ___.». Abajo, «e», «xa», «men» y la nota blanca «sin tilde». Es llana y acaba en n: le das a la nota blanca.",
      novedad: "Sale de Tirachinas 10: «sin tilde» es una nota más de la fila, sin goma ni regla, y la franja de la frase ocupa menos.",
      run: silabasFrase("nota", { municion: true, real: true, baja: true }),
    },
    {
      id: "tirasilabas5", nuevo: 4, color: true, f: "2026-12-12m", h: "11:17", vidas: 3, alto: 400, n: "Sílabas en una frase: tres tildes", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Tirachinas 8 con dos cambios. Los libros están dibujados por el lomo, con sus nervios dorados y su título, y son de distintos gruesos. Y en cada palabra tienes tres tildes a la vista: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una, aciertes, falles o no toques nada. Si la palabra lleva tilde, dale a su sílaba; si no lleva, dale a la goma de borrar. Si gastas las tres sin acertar, pierdes una vida, ves la solución y pasas a otra palabra.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["Las tres tildes", "Tienes tres por palabra: una en el tirachinas y dos esperando en el suelo, a la izquierda. Cada lanzamiento gasta una. Si gastas las tres sin acertar, pierdes una vida y pasas a otra palabra."], ["Las notas con letras", "Las sílabas de la palabra. Si la palabra lleva tilde, hay que darle a la sílaba que la lleva."], ["Los libros", "Las pilas de debajo de cada sílaba, vistas por el lomo. Solo sirven de pedestal. Darles no cuenta, pero gasta la tilde."], ["La goma de borrar", "El bloque rosa con la faja azul de arriba a la derecha, bajo el cartel «sin tilde». Dale cuando la palabra no lleva tilde."], ["La regla", "La pieza amarilla con rayitas de debajo de la goma hace de repisa. No se mueve y darle no cuenta."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar se completa; al fallar explica la regla."], ["Pantalla, puntos y vidas", "Cada palabra es una pantalla. Acertar con la primera tilde vale tres puntos; con la segunda, dos; con la tercera, uno."]],
      ej: "Frase: «Echa ___ al café.». Abajo, «a», «zu» y «car». Fallas la primera tilde y te quedan dos: con la segunda le das a «zu» y ganas dos puntos.",
      novedad: "Sale de Tirachinas 8: libros más realistas y tres tildes visibles por palabra, que se van gastando.",
      run: silabasFrase("goma", { municion: true, real: true, baja: true }),
    },
    {
      id: "tirasilabas4", nuevo: 4, color: true, f: "2026-12-12d", h: "09:47", vidas: 3, alto: 400, n: "Sílabas en una frase: fuera del cuaderno", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Como Tirachinas 7, con contexto: la franja de dentro del juego enseña una frase muy corta con un hueco, y la palabra que falta está abajo, partida en sílabas. Encima van la pantalla, los puntos y las tres vidas. Si la palabra lleva tilde, dale a su sílaba. Si no lleva, aquí no hay canasta: lanza la tilde fuera del cuaderno, por el margen derecho, por encima de los libros. Si fallas pierdes una vida, lees por qué y repites la misma palabra.",
      ej: "Frase: «Fueron los cuatro ___.». Abajo, «u», «ni» y «cos»: lanzas la tilde a «u» y la frase se completa con «únicos». Con «examen», la tilde va fuera por la derecha.",
      novedad: "Sale de Tirachinas 7: frase dentro del juego, marco con pantalla, puntos y vidas, y «sin tilde» se dice lanzando la tilde fuera por el margen derecho.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["La tilde", "La raya de tinta azul que lanzas. Es lo único que disparas."], ["Las notas con letras", "Las sílabas de la palabra. Si la palabra lleva tilde, hay que darle a la sílaba que la lleva."], ["Los libros", "Los bloques de colores de debajo de cada sílaba son libros apilados. Solo sirven de pedestal, para que cada sílaba quede a una altura distinta. Darles no cuenta ni quita nada."], ["La raya roja de la derecha", "Es el margen del cuaderno. Cuando la palabra no lleva tilde, lanza la tilde por encima de todo para que salga por ahí."], ["El lápiz de pie", "Desde la pantalla 4 hay un lápiz delante de la palabra que estorba el tiro. Se puede derribar."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar se completa; al fallar explica la regla."], ["Pantalla, puntos y vidas", "Cada palabra acertada es una pantalla. Los círculos verdes son las vidas: pierdes una cuando das a la sílaba equivocada."]],
      run: silabasFrase("margen"),
    },
    {
      id: "tirasilabas3", nuevo: 4, color: true, f: "2026-12-12c", h: "09:47", vidas: 3, alto: 400, n: "Sílabas en una frase: la goma", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar una palabra dentro de su frase",
      desc: "Como Tirachinas 7, con contexto: la franja de dentro del juego enseña una frase muy corta con un hueco, y la palabra que falta está abajo, partida en sílabas. Encima van la pantalla, los puntos y las tres vidas. Si la palabra lleva tilde, dale a su sílaba. Si no lleva, aquí no hay canasta: derriba la goma de borrar que hay en la repisa de arriba a la derecha, con el cartel «sin tilde». Si fallas pierdes una vida, lees por qué y repites la misma palabra.",
      ej: "Frase: «Fueron los cuatro ___.». Abajo, «u», «ni» y «cos»: lanzas la tilde a «u» y la frase se completa con «únicos». Con «examen», le das a la goma.",
      novedad: "Sale de Tirachinas 7: frase dentro del juego, marco con pantalla, puntos y vidas, y «sin tilde» se dice dándole a una goma de borrar.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["La tilde", "La raya de tinta azul que lanzas. Es lo único que disparas."], ["Las notas con letras", "Las sílabas de la palabra. Si la palabra lleva tilde, hay que darle a la sílaba que la lleva."], ["Los libros", "Los bloques de colores de debajo de cada sílaba son libros apilados. Solo sirven de pedestal, para que cada sílaba quede a una altura distinta. Darles no cuenta ni quita nada."], ["La goma de borrar", "El bloque rosa con la faja azul de arriba a la derecha, bajo el cartel «sin tilde». Dale cuando la palabra no lleva tilde."], ["La regla", "La pieza amarilla con rayitas que hay debajo de la goma es una regla que hace de repisa. No se mueve y darle no cuenta."], ["El lápiz de pie", "Desde la pantalla 4 hay un lápiz delante de la palabra que estorba el tiro. Se puede derribar."], ["La franja de arriba", "La frase que da contexto, con un hueco donde va la palabra. Al acertar se completa; al fallar explica la regla."], ["Pantalla, puntos y vidas", "Cada palabra acertada es una pantalla. Los círculos verdes son las vidas: pierdes una cuando das a la sílaba equivocada."]],
      run: silabasFrase("goma"),
    },
    {
      id: "tirasilabas2", nuevo: 4, color: true, f: "2026-12-12b", h: "09:26", vidas: 3, alto: 440, n: "Tirachinas de sílabas 2: la canasta", mec: "Tirachinas de izquierda a derecha, con física", tema: "Acentuar: si la palabra lleva tilde y en qué sílaba",
      desc: "El tirachinas de lápices lanza tildes de tinta contra la palabra, partida en sílabas sobre pilas de libros. Arriba se lee la palabra sin tilde y sin ninguna pista: tú decides cuál es la sílaba fuerte y si lleva tilde. Si la lleva, dale a esa sílaba; si no, encesta la tilde en la canasta «sin tilde», arriba a la derecha. Tienes tres vidas. Si te equivocas pierdes una, lees la explicación y repites la misma palabra: no se pasa a la siguiente hasta acertarla. Los tiros que no tocan nada no cuestan vida. Acertar a la primera vale tres puntos; a la segunda, dos; después, uno.",
      partes: [["El tirachinas", "La horquilla amarilla de la izquierda, hecha con lápices. Arrastra la tilde hacia atrás y suelta para lanzarla."], ["La tilde", "La raya de tinta azul que lanzas. Es lo único que disparas."], ["Las notas con letras", "Las sílabas de la palabra. Si la palabra lleva tilde, hay que darle a la sílaba que la lleva."], ["Los libros", "Los bloques de colores de debajo de cada sílaba son libros apilados. Solo sirven de pedestal, para que cada sílaba quede a una altura distinta. Darles no cuenta ni quita nada."], ["La canasta", "El aro de arriba a la derecha con el cartel «sin tilde». Encesta la tilde ahí cuando la palabra no lleva."], ["La palabra de arriba", "La palabra entera, para leerla y decidir cuál es su sílaba fuerte."], ["Las vidas", "Pierdes una cuando das a la sílaba equivocada o encestas sin que toque."]],
      ej: "Arriba, «creditos». Es esdrújula: lanzas la tilde a la sílaba «cre» y queda «cré». Con «examen», la tilde va a la canasta.",
      novedad: "La papelera pasa a ser una canasta «sin tilde» arriba a la derecha, la palabra ya no lleva marcada la sílaba fuerte, hay tres vidas y la palabra se repite hasta acertarla.",
      run(G) {
        conFisica(G, (M) => {
          const DUDOSAS = new Set(["público", "pública", "práctica", "práctico", "término", "crítica", "crítico", "número", "título", "fábrica", "género", "ánimo", "cálculo", "diálogo", "depósito", "hábito", "límite", "médico", "tránsito", "título", "capítulo", "círculo", "vínculo", "estímulo", "válido", "líquido", "ejército", "íntimo", "último", "próximo"]);
          // Sin sílaba marcada, la palabra tiene que leerse de una sola manera: fuera las que sin tilde son otra palabra.
          const clara = (d) => !d.a.conTilde || (!DUDOSAS.has(d.w) && !existe(quitarTildes(d.w)) && !(d.a.tipo === "aguda" && /[áéíóú]$/.test(d.w) && d.w.length > 4));
          let d, sil = [], hecha = false, n = 0, intentos = 0, arriba = null, cx0 = 0, cy0 = 0;
          const juzga = (api, k, x, y) => {
            if (hecha) return; hecha = true; api.finTiro(); api.bloquea();
            const lleva = d.a.conTilde, ok = lleva ? k === d.a.tonica : k === -1;
            if (ok) {
              const pts = Math.max(1, 3 - intentos); if (k >= 0) { sil[k].o10.txt = d.a.silabas[k]; sil[k].o10.estado = "ok"; }
              arriba = { txt: d.w, color: "#1e8e3e" }; api.salpica(x, y, k >= 0 ? "#1b2a6b" : "#ff7a00"); G.bien(pts, clamp(x - 10, 10, G.W - 50), y - 30);
              G.regla(lleva ? `¡Bien! ${explicarTilde(d.w)}` : `¡Bien! No lleva tilde. ${explicarTilde(d.w)}`); api.empuja(0.012);
              G.tras(1600, () => ronda(api, false));
            } else {
              intentos++; if (k >= 0) sil[k].o10.estado = "mal";
              const m = k === -1 ? "" : d.a.silabas.map((s, i) => (i === k ? acentua(quitarTildes(s)) : quitarTildes(s))).join("");
              G.mal({ m: m === d.w ? "" : m, b: d.w, p: explicarTilde(d.w) }, clamp(x - 10, 10, G.W - 50), y - 30);
              G.regla(`No. ${explicarTilde(d.w)} Repítela.`);
              if (!G.acabado) G.tras(3200, () => ronda(api, true));
            }
          };
          const ronda = (api, misma) => {
            api.limpia(); hecha = false; const { W, SUE, sx } = api;
            const maxSil = W < 430 ? 3 : 4;
            if (!misma) { n++; intentos = 0; for (let q = 0; q < 80; q++) { d = Math.random() < 0.65 ? palabra(true, maxSil, 10, 5) : palabra(false, maxSil, 10, 5); if (clara(d)) break; } }
            const N = d.a.silabas.length, xa = Math.max(sx + 74, W * 0.36), col = (W - 10 - xa) / N; cx0 = W - 40; cy0 = 112;
            // canasta: tablero y dos puntas del aro
            api.caja(W - 8, cy0 - 26, 6, 70, "tablero", { fijo: true }); api.caja(cx0 - 24, cy0, 5, 5, "aro", { fijo: true });
            if (n >= 4) { const h = Math.min(100, 40 + n * 5); api.caja(xa - 16, SUE - h / 2, 10, h, "lapiz"); }
            const alturas = n < 2 ? [1, 1, 1, 1] : shuffle([0, 1, 2, 3]).slice(0, N).map((a) => (n < 4 ? Math.min(a, 2) : a));
            sil = d.a.silabas.map((s, i) => {
              const cx = xa + col * (i + 0.5), bw = Math.min(col - 8, 46); let y = SUE;
              for (let k = 0; k < alturas[i]; k++) { api.caja(cx + (k % 2 ? 2 : -2), y - 11, bw, 22, "libro", { color: LIBROS[(i * 2 + k + n) % LIBROS.length] }); y -= 22; }
              const t = quitarTildes(s), w = clamp(api.ancho(t, 17) + 16, 34, col - 4);
              return api.caja(cx, y - 15, w, 30, "nota", { txt: t, tam: 17, diana: true, k: i });
            });
            arriba = null; api.carga(99);
            if (!misma) G.regla(n === 1 ? "Arrastra hacia atrás y suelta. ¿Lleva tilde? A su sílaba. ¿No lleva? A la canasta" : "¿Lleva tilde? A su sílaba. ¿No lleva? A la canasta");
          };
          tirachinas(G, M, K, {
            tema: "cuaderno", kv: 0.215, sinCola: true, ronda: (api) => ronda(api, false),
            toca: (api, o, b) => juzga(api, o.o10.k, b.position.x, b.position.y),
            paso: (api, b) => { if (b.velocity.y > 0 && b.position.x > cx0 - 20 && b.position.x < cx0 + 28 && b.position.y > cy0 + 2 && b.position.y < cy0 + 18) juzga(api, -1, cx0, cy0); },
            sinDiana: () => { if (!hecha) G.texto("Sin tocar nada: otra vez", G.W / 2 - 80, 150); },
            fondo: (api) => {
              const { c, W } = api;
              // tablero, aro y red
              c.lineWidth = 2; c.strokeStyle = "#111"; c.fillStyle = "#fff"; c.fillRect(W - 12, cy0 - 62, 8, 72); c.strokeRect(W - 12, cy0 - 62, 8, 72);
              c.strokeStyle = "#111"; c.lineWidth = 1; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(cx0 - 24 + k * 11.5, cy0); c.lineTo(cx0 - 15 + k * 7, cy0 + 30); c.stroke(); } for (let k = 1; k <= 2; k++) { c.beginPath(); c.moveTo(cx0 - 24 + k * 3, cy0 + k * 10); c.lineTo(cx0 + 22 - k * 3, cy0 + k * 10); c.stroke(); }
              c.lineWidth = 5; c.strokeStyle = "#ff7a00"; c.beginPath(); c.moveTo(cx0 - 26, cy0); c.lineTo(W - 12, cy0); c.stroke();
              c.fillStyle = "#ffe600"; c.fillRect(cx0 - 38, cy0 - 94, 72, 24); c.lineWidth = 2; c.strokeStyle = "#111"; c.strokeRect(cx0 - 38, cy0 - 94, 72, 24); api.texto("sin tilde", cx0 - 2, cy0 - 81, 13, "#111", "system-ui, sans-serif", 800);
            },
            encima: (api) => {
              if (!d) return; const { c, W } = api, t = arriba ? arriba.txt : quitarTildes(d.w);
              c.font = `800 28px "P10", system-ui, sans-serif`; const tw = c.measureText(t).width, x0 = Math.min(W / 2 - tw / 2, W - 90 - tw);
              c.fillStyle = "rgba(255,255,255,.85)"; c.fillRect(Math.max(4, x0 - 10), 8, tw + 20, 44);
              c.fillStyle = arriba ? arriba.color : "#111"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(t, Math.max(14, x0), 30);
            },
          });
        });
      },
    },
    {
      id: "tirasilabas", nuevo: 4, color: true, f: "2026-12-12", h: "09:13", vidas: 5, alto: 460, n: "Tirachinas de sílabas", mec: "Tirachinas de izquierda a derecha, con física", tema: "Si la palabra lleva tilde y en qué sílaba",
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
      id: "tirapizarra", nuevo: 4, color: true, f: "2026-12-12", h: "09:13", vidas: 4, alto: 460, n: "Tildes a la pizarra", mec: "Tirachinas de izquierda a derecha, con física", tema: "Qué palabras llevan tilde y cuáles no",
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
      id: "rompemuros13", nuevo: 4, color: true, f: "2026-12-12o", h: "14:32", vidas: 3, alto: 470, n: "Coger o esquivar: cinco aciertos y muro que baja", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      dif: [["rompemuros10", "Aquí, además, el muro baja poco a poco."], ["rompemuros11", "Aquí, además, el muro se derrumba con cinco aciertos."]],
      desc: "Las dos ideas juntas: el muro baja una fila cada pocos segundos y se supera con cinco aciertos. Lleva el control de Rompemuros 9: la base sigue al dedo a cualquier altura y el titular es de una línea. Los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde. Va al punto donde pongas el dedo, lo pongas a la altura que lo pongas: no hace falta tocarla. Está pegada abajo y crece un poco con cada acierto, hasta un tope."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer. Si la bola está bajando, la palabra espera un momento en el aire para que te dé tiempo a las dos cosas."], ["La franja de arriba", "Una sola línea: el muro y su regla. Cuando cae una palabra, enseña su frase con un hueco."], ["La base que crece", "Cada acierto alarga la base un poco. Si coges una palabra mal escrita, vuelve a su tamaño."], ["Aciertos: 2 de 5", "Con cinco aciertos el muro se derrumba y pasas al siguiente."], ["El muro que baja", "Cada pocos segundos baja una fila. Si llega a tu altura, pierdes una vida y el muro retrocede."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: pones el dedo a un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: cinco aciertos para pasar y muro que baja.",
      run: rompe2Run({ cinco: true, baja: true }),
    },
    {
      id: "rompemuros12", nuevo: 4, color: true, f: "2026-12-12n", h: "14:32", vidas: 3, alto: 470, n: "Coger o esquivar: tres bolas al final", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      dif: [["rompemuros9", "Aquí la bola se parte en tres cuando quedan cinco ladrillos o menos."]],
      desc: "Para que el final del muro no se haga largo: cuando quedan cinco ladrillos o menos, la bola se divide en tres. Lleva el control de Rompemuros 9: la base sigue al dedo a cualquier altura y el titular es de una línea. Los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde. Va al punto donde pongas el dedo, lo pongas a la altura que lo pongas: no hace falta tocarla. Está pegada abajo y crece un poco con cada acierto, hasta un tope."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer. Si la bola está bajando, la palabra espera un momento en el aire para que te dé tiempo a las dos cosas."], ["La franja de arriba", "Una sola línea: el muro y su regla. Cuando cae una palabra, enseña su frase con un hueco."], ["La base que crece", "Cada acierto alarga la base un poco. Si coges una palabra mal escrita, vuelve a su tamaño."], ["Las tres bolas", "Cuando quedan cinco ladrillos o menos, la bola se divide en tres. Solo pierdes una vida si se escapan todas."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: pones el dedo a un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: la bola se divide en tres cuando quedan pocos ladrillos.",
      run: rompe2Run({ multi: true }),
    },
    {
      id: "rompemuros11", nuevo: 4, color: true, f: "2026-12-12m", h: "14:32", vidas: 3, alto: 470, n: "Coger o esquivar: el muro baja", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      dif: [["rompemuros9", "Aquí el muro baja una fila cada pocos segundos."], ["rompemuros10", "Aquí el muro baja; allí se derrumba con cinco aciertos."]],
      desc: "Para que no se haga largo: el muro baja una fila cada pocos segundos, así la bola tarda menos en volver. Si el muro llega a tu altura, pierdes una vida. Lleva el control de Rompemuros 9: la base sigue al dedo a cualquier altura y el titular es de una línea. Los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde. Va al punto donde pongas el dedo, lo pongas a la altura que lo pongas: no hace falta tocarla. Está pegada abajo y crece un poco con cada acierto, hasta un tope."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer. Si la bola está bajando, la palabra espera un momento en el aire para que te dé tiempo a las dos cosas."], ["La franja de arriba", "Una sola línea: el muro y su regla. Cuando cae una palabra, enseña su frase con un hueco."], ["La base que crece", "Cada acierto alarga la base un poco. Si coges una palabra mal escrita, vuelve a su tamaño."], ["El muro que baja", "Cada pocos segundos baja una fila. Si llega a tu altura, pierdes una vida y el muro retrocede."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: pones el dedo a un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: el muro baja una fila cada pocos segundos.",
      run: rompe2Run({ baja: true }),
    },
    {
      id: "rompemuros10", nuevo: 4, color: true, f: "2026-12-12l", h: "14:32", vidas: 3, alto: 470, n: "Coger o esquivar: cinco aciertos", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      dif: [["rompemuros9", "Aquí el muro se derrumba con cinco aciertos."], ["rompemuros11", "Aquí el muro se derrumba con cinco aciertos; allí baja poco a poco."]],
      desc: "Para que no se haga largo: ya no hay que romper todos los ladrillos. Con cinco aciertos de ortografía el muro se derrumba y pasas al siguiente. Lleva el control de Rompemuros 9: la base sigue al dedo a cualquier altura y el titular es de una línea. Los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde. Va al punto donde pongas el dedo, lo pongas a la altura que lo pongas: no hace falta tocarla. Está pegada abajo y crece un poco con cada acierto, hasta un tope."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer. Si la bola está bajando, la palabra espera un momento en el aire para que te dé tiempo a las dos cosas."], ["La franja de arriba", "Una sola línea: el muro y su regla. Cuando cae una palabra, enseña su frase con un hueco."], ["La base que crece", "Cada acierto alarga la base un poco. Si coges una palabra mal escrita, vuelve a su tamaño."], ["Aciertos: 2 de 5", "Con cinco aciertos el muro se da por superado: lo que queda se derrumba y pasas al siguiente."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: pones el dedo a un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: el muro se supera con cinco aciertos.",
      run: rompe2Run({ cinco: true }),
    },
    {
      id: "rompemuros9", nuevo: 4, color: true, f: "2026-12-12k", h: "14:32", vidas: 3, alto: 470, n: "Coger o esquivar: dedo libre de verdad", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      dif: [["rompemuros5", "Aquí la base va donde pongas el dedo, a cualquier altura; allí hay que arrastrar la base."]],
      desc: "La base va al punto donde pongas el dedo, a cualquier altura de la pantalla, sin zona rayada ni arrastre. La franja es un titular de una línea. Y la palabra que cae espera un momento si la bola está bajando, para evitar las situaciones imposibles. Los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde. Va al punto donde pongas el dedo, lo pongas a la altura que lo pongas: no hace falta tocarla. Está pegada abajo y crece un poco con cada acierto, hasta un tope."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer. Si la bola está bajando, la palabra espera un momento en el aire para que te dé tiempo a las dos cosas."], ["La franja de arriba", "Una sola línea: el muro y su regla. Cuando cae una palabra, enseña su frase con un hueco."], ["La base que crece", "Cada acierto alarga la base un poco. Si coges una palabra mal escrita, vuelve a su tamaño."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: pones el dedo a un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: la base sigue al dedo a cualquier altura, titular de una línea y menos situaciones imposibles.",
      run: rompe2Run({}),
    },
    {
      id: "rompemuros8", nuevo: 4, color: true, f: "2026-12-12j", h: "12:04", vidas: 3, alto: 440, n: "Coger o esquivar: base ancha y dedo libre", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      desc: "Rompemuros 5 con las dos ayudas a la vez: la base es la mitad más ancha y se arrastra desde cualquier punto, también desde la zona rayada de debajo del juego. Lo demás es igual: los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Cada acierto alarga un poco la base. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde de abajo. Se pone roja un momento cuando te equivocas."], ["La base ancha", "Mide la mitad más que en Rompemuros 5, para llegar a todo sin afinar."], ["La zona rayada de debajo", "Es para el dedo. Arrastra por ahí, o por cualquier punto del juego, hacia la izquierda o la derecha: la base se mueve lo mismo que tu dedo, aunque no la estés tocando. Así no la tapas con la mano."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer."], ["La franja de arriba", "La frase de la palabra que cae, con un hueco donde va."], ["La base que crece", "Cada acierto alarga la base un poco, hasta cuatro veces. Si coges una palabra mal escrita, vuelve a su tamaño."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: arrastras el dedo hacia un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: base más ancha y arrastre desde cualquier punto, sin tocarla.",
      run: rompeRun("racha", { ancha: true, libre: true }),
    },
    {
      id: "rompemuros7", nuevo: 4, color: true, f: "2026-12-12i", h: "12:04", vidas: 3, alto: 440, n: "Coger o esquivar: dedo libre", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      desc: "Rompemuros 5 sin puntería con el dedo. Ya no hay que poner el dedo encima de la base: arrastra hacia la izquierda o la derecha desde cualquier punto del juego, o desde la zona rayada de debajo, y la base se mueve lo mismo que tu dedo y un poco más. Lo demás es igual: los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Cada acierto alarga un poco la base. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde de abajo. Se pone roja un momento cuando te equivocas."], ["La zona rayada de debajo", "Es para el dedo. Arrastra por ahí, o por cualquier punto del juego, hacia la izquierda o la derecha: la base se mueve lo mismo que tu dedo, aunque no la estés tocando. Así no la tapas con la mano."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer."], ["La franja de arriba", "La frase de la palabra que cae, con un hueco donde va."], ["La base que crece", "Cada acierto alarga la base un poco, hasta cuatro veces. Si coges una palabra mal escrita, vuelve a su tamaño."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: arrastras el dedo hacia un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: la base se arrastra desde cualquier punto, también por debajo del juego.",
      run: rompeRun("racha", { libre: true }),
    },
    {
      id: "rompemuros6", nuevo: 4, color: true, f: "2026-12-12h", h: "12:04", vidas: 3, alto: 440, n: "Coger o esquivar: base ancha", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      desc: "Rompemuros 5 con la base la mitad más ancha, para no tener que afinar tanto. Se mueve como antes: va a donde pongas el dedo dentro del juego. Lo demás es igual: los ladrillos «abc» sueltan una palabra y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. Cada acierto alarga un poco la base. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde de abajo. Se pone roja un momento cuando te equivocas."], ["La base ancha", "Mide la mitad más que en Rompemuros 5, para llegar a todo sin afinar."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer."], ["La franja de arriba", "La frase de la palabra que cae, con un hueco donde va."], ["La base que crece", "Cada acierto alarga la base un poco, hasta cuatro veces. Si coges una palabra mal escrita, vuelve a su tamaño."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: arrastras el dedo hacia un lado y la base se aparta.",
      novedad: "Sale de Rompemuros 5: la base es la mitad más ancha.",
      run: rompeRun("racha", { ancha: true }),
    },
    {
      id: "rompemuros14", nuevo: 4, color: true, f: "2026-12-21f", h: "16:21", vidas: 0, alto: 440, n: "Coger o esquivar: cartel al empezar y al fallar", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      dif: [["rompemuros5", "Es la versión que estaba publicada en la app con seis cambios: cartel al empezar, cartel con la palabra correcta al fallar, muchos más ladrillos «abc», bola que acelera poco a poco y, si fallas, vuelves a empezar desde el principio. Además, la base ya no crece. Nada pide un toque para seguir."]],
      desc: "Sale de Rompemuros 5 con seis cambios. Al empezar, un cartel dice qué hay que hacer; su barra de tiempo se vacía en cuatro segundos y el juego arranca solo. Hay muchos más ladrillos «abc»: casi todos sueltan una palabra. La bola va un poco más rápida con cada acierto, hasta un tope. No hay vidas: si tocas una palabra mal escrita, el juego se para, un cartel enseña la palabra correcta y, tres segundos después, la partida vuelve a empezar desde el muro 1; si se te escapa la bola, vuelve a empezar al instante. La franja recuerda tu mejor marca. Lo demás no cambia: la franja enseña la frase de la palabra que cae, con un hueco. La base tiene siempre el mismo tamaño.",
      partes: [["Volver a empezar", "No hay vidas. Si tocas una palabra mal escrita o se te escapa la bola, la partida empieza otra vez desde el muro 1, sola. Los puntos vuelven a cero y se guarda tu mejor marca."], ["El cartel", "Sale al empezar y cada vez que tocas una palabra mal escrita. Mientras está, el juego espera. Su barra de tiempo se vacía y el juego sigue solo, sin tocar nada."], ["La base", "La barra verde de abajo. La mueves con el dedo. Se pone roja un momento cuando te equivocas."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, vuelves a empezar."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["Los ladrillos rayados", "Son duros: hacen falta dos golpes."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer."], ["La franja de arriba", "La frase de la palabra que cae, con un hueco donde va."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: te apartas, ganas un punto.",
      novedad: "Sale de Rompemuros 5: cartel al empezar y al fallar, más ladrillos «abc», bola que acelera poco a poco y, si fallas, vuelves a empezar desde el principio.",
      run: rompeRun("racha", { cartel: true, acelera: "suave", masAbc: true, muerte: true, fija: true }),
    },
    {
      id: "rompemuros5", nuevo: 4, color: true, f: "2026-12-12g", h: "10:54", vidas: 3, alto: 440, n: "Coger o esquivar: la base crece", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      desc: "Rompemuros 4 sin los ladrillos «Rápido» y «Lento». Aquí no cae nada más que palabras. Los ladrillos «abc» sueltan una palabra, bien o mal escrita, y la franja enseña su frase con un hueco. Si está bien escrita, cógela: dos puntos. Si está mal, esquívala: un punto. La ayuda te la ganas tú: cada acierto alarga un poco la base, y coger una palabra mal escrita la devuelve a su tamaño. Pierdes una vida si coges una mal escrita o si se te escapa la bola.",
      partes: [["La base", "La barra verde de abajo. La mueves con el dedo. Se pone roja un momento cuando te equivocas."], ["La bola", "Rebota y rompe los ladrillos. Si se te escapa por abajo, pierdes una vida."], ["Los ladrillos «abc»", "Llevan una palabra dentro. Al romperlos cae esa palabra, bien o mal escrita."], ["Los ladrillos rayados", "Son duros: hacen falta dos golpes."], ["La palabra que cae", "Si está bien escrita, cógela con la base. Si está mal, apártate y déjala caer."], ["La franja de arriba", "La frase de la palabra que cae, con un hueco donde va."], ["La base que crece", "Cada vez que aciertas, la base se alarga un poco, hasta cuatro veces. Si coges una palabra mal escrita, vuelve a su tamaño."]],
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: te apartas, ganas un punto y la base se alarga.",
      novedad: "Sale de Rompemuros 4: fuera «Rápido» y «Lento». La única ayuda es la base, que crece con cada acierto seguido.",
      run: rompeRun("racha"),
    },
    {
      id: "rompemuros4", nuevo: 4, color: true, f: "2026-12-12d", h: "10:40", vidas: 3, alto: 440, n: "Coger o esquivar, con frase", mec: "Base, bola y muro de ladrillos", tema: "b y v, la hache, g y j, ll e y: bien o mal escrita, con su frase",
      desc: "Rompemuros 3 mejorado. Los ladrillos que llevan palabra se reconocen por las letras «abc». Al romper uno cae una palabra, bien o mal escrita, y la franja de dentro del juego enseña una frase muy corta que le da contexto, con el hueco donde va. Si está bien escrita, cógela con la base: dos puntos. Si está mal, esquívala: un punto. Pierdes una vida si coges una palabra mal escrita o si se te escapa la bola; dejar caer una bien escrita no quita nada, pero no da puntos. En cada muro hay dos ladrillos negros, «Rápido» y «Lento»: al romperlos cae su ficha y tú decides si cogerla. «Rápido» acelera la bola doce segundos y dobla los puntos; «Lento» la frena doce segundos.",
      ej: "Cae «biaje» y la franja dice «Hicimos un ___ a Barcelona.»: te apartas. Si hubiera caído «viaje», la coges.",
      novedad: "Sale de Rompemuros 3: frase corta de contexto en la franja, «abc» en lugar del signo de interrogación, y ladrillos «Rápido» y «Lento» que tú decides coger.",
      run: rompeRun("frase"),
    },
    {
      id: "rompemuros3", nuevo: 4, color: true, f: "2026-12-12c", h: "09:54", vidas: 3, alto: 440, n: "Coger o esquivar", mec: "Base, bola y muro de ladrillos", tema: "b y v, g y j, ll e y, la hache: bien o mal escrita",
      desc: "El mismo muro de Rompemuros 2, con otra decisión: de cada ladrillo grande cae una sola palabra, que puede estar bien o mal escrita. Si está bien, cógela con la base: dos puntos. Si está mal, esquívala: un punto. Si coges una mal escrita, la base se pone roja y pierdes una vida. Si dejas caer una bien escrita, no pasa nada, pero no ganas puntos.",
      ej: "Rompes un ladrillo y cae «haver»: te apartas y la dejas caer. Luego cae «hierba»: la coges.",
      novedad: "Variante de Rompemuros 2: cae una sola palabra y decides si cogerla o esquivarla.",
      run: rompeRun("una"),
    },
    {
      id: "rompemuros2", nuevo: 4, color: true, f: "2026-12-12b", h: "09:54", vidas: 3, alto: 440, n: "Muro de verdad", mec: "Base, bola y muro de ladrillos", tema: "b y v, g y j, ll e y, la hache: elegir la palabra bien escrita",
      desc: "Más parecido al juego clásico: el muro tiene ladrillos de distintos tamaños. Los anchos llevan una palabra con hueco; los pequeños son de relleno y algunos, los rayados, necesitan dos golpes. Al romper un ladrillo con palabra caen sus dos formas: coge la bien escrita con la base y esquiva la otra. La base es verde; si coges la mala se pone roja y pierdes una vida. Si no coges ninguna, no pasa nada, pero no ganas puntos. De algunos ladrillos pequeños caen ayudas: «Base larga» y «Bola lenta». Romper el muro entero da cinco puntos y trae otro, de otra regla.",
      ej: "Rompes el ladrillo «_aca» y caen «vaca» y «baca»: coges «vaca» y la base parpadea en verde claro.",
      novedad: "Muro con ladrillos de distintos tamaños y ladrillos duros, ayudas que caen, base verde que se pone roja al fallar, y pantalla, puntos y vidas dentro del juego.",
      run: rompeRun("dos"),
    },
    {
      id: "encaja8", nuevo: 4, color: true, f: "2026-12-12g", h: "14:46", vidas: 0, alto: 460, n: "Bloques con frases", mec: "Bloques que se apilan; cada acierto borra uno", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      dif: [["encaja6", "Aquí los bloques son frases; allí, palabras sueltas."], ["encaja5", "Aquí las frases son bloques de distinto ancho que se apilan; allí son filas enteras."]],
      desc: "Como Letras que caen 7, pero cada bloque es una frase corta con un hueco y lo que cae es la palabra entera. Las frases cortas son bloques estrechos y las largas, anchos.",
      partes: [["Los bloques", "Cada uno es una frase corta con un hueco. Los hay de tres anchos. Caen cada pocos segundos y se apilan."], ["La ficha amarilla", "La palabra que cae. Toca el bloque donde encaja y va sola hasta él."], ["La línea roja de rayas", "El tope. Si un bloque queda por encima, se acaba la partida."]],
      ej: "Cae «humo». Tocas el bloque «Sale ___ de la chimenea.» y se borra.",
      novedad: "Sale de Letras que caen 7: los bloques son frases cortas y cae la palabra.",
      run: bloquesRun({ frases: true }),
    },
    {
      id: "encaja7", nuevo: 4, color: true, f: "2026-12-12f", h: "14:46", vidas: 0, alto: 460, n: "Bloques con premio de línea", mec: "Bloques que se apilan; cada acierto borra uno", tema: "b y v, la hache, g y j, ll e y",
      dif: [["encaja6", "Aquí cuatro aciertos seguidos borran la fila de abajo."]],
      desc: "Como Letras que caen 7, con un premio para remontar: cada cuatro aciertos seguidos se borra entera la fila de abajo y todo baja.",
      partes: [["Los bloques", "Cada uno es una palabra con un hueco, tan ancho como la palabra. Caen cada pocos segundos y se apilan."], ["La ficha amarilla", "La letra que cae. Toca el bloque donde encaja y va sola hasta él."], ["La línea roja de rayas", "El tope. Si un bloque queda por encima, se acaba la partida."]],
      ej: "Llevas tres aciertos seguidos. Aciertas otro: «¡Línea!», y desaparece toda la fila de abajo.",
      novedad: "Sale de Letras que caen 7: cuatro aciertos seguidos borran la fila de abajo.",
      run: bloquesRun({ linea: true }),
    },
    {
      id: "encaja6", nuevo: 4, color: true, f: "2026-12-12e", h: "14:46", vidas: 0, alto: 460, n: "Bloques de varios tamaños", mec: "Bloques que se apilan; cada acierto borra uno", tema: "b y v, la hache, g y j, ll e y",
      dif: [["encaja4", "Aquí cada palabra es un bloque de su tamaño y se apilan como ladrillos; allí son filas de todo el ancho."]],
      desc: "Sale de Letras que caen 5, pero las palabras ya no son filas que ocupan todo el ancho. Cada palabra es un bloque de su tamaño: las cortas, estrechas, y las largas, anchas. Los bloques caen cada pocos segundos y se apilan unos sobre otros, como ladrillos. Cae una letra: toca el bloque donde encaja, el bloque se borra y lo que tenía encima baja. Si fallas o se te pasa la letra, cae otro bloque.",
      partes: [["Los bloques", "Cada uno es una palabra con un hueco, tan ancho como la palabra. Caen cada pocos segundos y se apilan."], ["La ficha amarilla", "La letra que cae. Toca el bloque donde encaja y va sola hasta él."], ["La línea roja de rayas", "El tope. Si un bloque queda por encima, se acaba la partida."]],
      ej: "Cae «v». Hay bloques «_entana», «a_rigo» y «li_ro»: tocas «_entana» y se borra.",
      novedad: "Sale de Letras que caen 5: bloques de distinto ancho que se acumulan con el tiempo, en lugar de filas enteras.",
      run: bloquesRun({}),
    },
    {
      id: "encaja5", nuevo: 4, color: true, f: "2026-12-12c", h: "09:52", vidas: 0, alto: 440, n: "Filas que suben, con frases", mec: "Pila de filas que sube; cada acierto borra una fila", tema: "Tú o tu, a ver o haber, porque o por qué…",
      desc: "Lo mismo que Letras que caen 5, pero cada fila es una frase corta con un hueco y lo que cae es la palabra: «tú» o «tu», «haber» o «a ver»… Toca la frase donde encaja y la fila se borra. Las frases de cada pantalla son de la misma duda, así que hay que leerlas.",
      ej: "Cae «tú». Filas: «___ coche es rojo», «___ y yo vamos», «Es para ___ hermano». Tocas la segunda y se borra.",
      novedad: "La recuperación del clásico de las piezas que caen, con frases: un fallo ya no deja bloques; cuesta una fila y se remonta borrando filas.",
      run: filasRun("frases"),
    },
    {
      id: "encaja4", nuevo: 4, color: true, f: "2026-12-12b", h: "09:52", vidas: 0, alto: 440, n: "Filas que suben", mec: "Pila de filas que sube; cada acierto borra una fila", tema: "Tilde en la vocal fuerte, b y v, g y j, ll e y, la hache",
      desc: "Rehecho como el clásico de las piezas que caen. El campo es una pila de filas, y cada fila es una palabra con un hueco. La pila sube sola: cada pocos segundos entra una fila nueva por abajo. Arriba cae una letra: toca la fila donde encaja, la fila se borra y todo lo que tiene encima baja. Si la mandas a una fila donde no encaja, o se te pasa, no queda nada roto: sube una fila más. Se remonta igual que en el Tetris, borrando filas más deprisa de lo que entran. Siempre hay al menos tres filas. Pierdes cuando la pila llega a la línea roja.",
      ej: "Cae «b». Filas: «ha_er», «_olver», «llu_ia». Tocas «ha_er», la fila se borra y las de encima bajan.",
      novedad: "Otra forma de recuperarse, la del clásico de las piezas que caen: un fallo ya no deja bloques que no se quitan; cuesta una fila, y las filas se borran acertando.",
      run: filasRun("palabras"),
    },
    {
      id: "encaja3", nuevo: 4, color: true, f: "2026-12-12", h: "09:15", vidas: 0, n: "Encaja la letra: líneas", mec: "Letras que caen y líneas que limpian", tema: "Tilde en la vocal fuerte, b y v, g y j, ll e y, la hache",
      desc: "Cae una letra y abajo hay tres palabras con un hueco. Toca la columna de la palabra donde encaja. Las palabras completadas se quedan en amarillo y, cuando están las tres, haces línea: tres puntos extra y desaparece un bloque de cada columna. Un fallo deja un bloque, pero con cada línea recuperas terreno, así que siempre puedes remontar. Pierdes si una pila llega a la línea roja.",
      ej: "Has completado «camión» y «carro»; cae una «o» y la llevas a «t_ro»: línea, tres puntos y un bloque menos en cada columna.",
      novedad: "Ahora un fallo se puede recuperar: al completar las tres palabras se hace línea y la línea quita un bloque de cada columna.",
      run: encajaRun("lineas"),
    },
    {
      id: "encaja2", nuevo: 4, color: true, f: "2026-12-12", h: "09:15", vidas: 0, n: "Encaja la letra: cada acierto limpia", mec: "Letras que caen y aciertos que limpian", tema: "Tilde en la vocal fuerte, b y v, g y j, ll e y, la hache",
      desc: "Cae una letra y abajo hay tres palabras con un hueco. Toca la columna de la palabra donde encaja. Si fallas, la letra se queda como bloque en esa columna; pero cada acierto en una columna con bloques quita el de arriba. Para remontar hay que acertar justo donde fallaste. Pierdes si una pila llega a la línea roja.",
      ej: "Tienes dos bloques en la columna de «cami_n». Cae «ó», la llevas ahí: la palabra se completa y desaparece un bloque.",
      novedad: "Ahora un fallo se puede recuperar: cada acierto quita un bloque de su columna (antes hacían falta cinco aciertos seguidos).",
      run: encajaRun("limpia"),
    },
    {
      id: "marcianos8", nuevo: 4, color: true, f: "2026-12-12i", h: "14:46", vidas: 3, n: "Marcianos: la que baja", mec: "Pantallas con puntería: tocas y el lápiz dispara ahí", tema: "Bien o mal escrita, regla a regla",
      dif: [["marcianos7", "Aquí la palabra avisa antes de bajar, baja recta y no choca contigo: solo hay que decidir si se le dispara. Allí se lanza a por ti y hay que esquivarla."], ["marcianos6", "Aquí, cada pocos segundos, una palabra deja la fila y baja."]],
      desc: "Marcianos 7 con una regla más clara para la palabra que baja. Antes de bajar tiembla un momento con un borde rojo, y la franja avisa. Luego baja recta y despacio, sin ir a por ti y sin chocar. La regla es la de siempre: dispara solo si está mal escrita. Si una mal escrita llega abajo, pierdes una vida. Si llega abajo una bien escrita, ganas un punto.",
      partes: [["El lápiz amarillo", "Eres tú. Toca debajo de una palabra: el lápiz va ahí y dispara hacia arriba."], ["Las notas de colores", "Las palabras. Dispara solo a las que están mal escritas."], ["La nota con borde rojo", "Va a bajar. Tiembla un momento para avisar y luego baja recta. Si está mal escrita, dispárale antes de que llegue abajo. Si está bien escrita, déjala pasar."], ["Los borrones", "Las manchas negras que caen. Si te dan, pierdes una vida."]],
      ej: "«uevo» tiembla con borde rojo y empieza a bajar: tocas debajo y el lápiz la tacha. Luego baja «hielo»: la dejas pasar y ganas un punto.",
      novedad: "Sale de Marcianos 7: la palabra que baja avisa, baja recta y no choca; solo hay que decidir si se le dispara.",
      run: marcianosRun(true, { marco: true, picado: "claro" }),
    },
    {
      id: "marcianos7", nuevo: 4, color: true, f: "2026-12-12h", h: "10:57", vidas: 3, n: "Marcianos: en picado", mec: "Pantallas con puntería: tocas y el lápiz dispara ahí", tema: "Bien o mal escrita, regla a regla",
      desc: "Marcianos 6 con un peligro nuevo: cada pocos segundos una palabra deja la fila y se lanza en picado hacia el lápiz. Si está mal escrita, dispárale antes de que llegue: dos puntos. Si está bien escrita, apártate y déjala pasar: un punto. Si choca contigo, pierdes una vida. A cambio caen menos borrones. Lo demás, igual: tocas debajo de una palabra mal escrita y el lápiz va y dispara, a tu ritmo.",
      partes: [["El lápiz amarillo", "Eres tú. Toca debajo de una palabra: el lápiz va ahí y dispara hacia arriba. También puedes arrastrar y soltar."], ["Las notas de colores", "Las palabras. Dispara solo a las que están mal escritas. Si le das a una bien escrita, pierdes una vida."], ["La nota inclinada que baja", "Una palabra que se lanza a por ti. Si está mal escrita, dispárale: dos puntos. Si está bien, apártate y déjala pasar: un punto. Si choca contigo, pierdes una vida."], ["La nota con borde dorado", "Una mal escrita que vale triple."], ["Los borrones", "Las manchas negras que caen. Si te dan, pierdes una vida."], ["La goma que cae", "Cógela con el lápiz: borra todos los borrones y te protege cinco segundos."], ["La palabra que cruza por arriba", "La palabra estrella. Si está mal escrita y le das, cinco puntos."], ["Rapidez", "Si limpias la pantalla deprisa, te llevas hasta cinco puntos más. Con cinco aciertos seguidos los puntos valen el doble, y con diez, el triple."]],
      ej: "Pantalla 1, la hache: «uevo» se inclina y baja hacia ti. Tocas debajo, el lápiz dispara y la tacha. Luego baja «hielo»: te apartas y pasa de largo.",
      novedad: "Sale de Marcianos 6: palabras que se lanzan en picado, para disparar o esquivar, y menos borrones.",
      run: marcianosRun(true, { marco: true, picado: true }),
    },
    {
      id: "marcianos6", nuevo: 4, color: true, f: "2026-12-12g", h: "10:57", vidas: 3, n: "Marcianos: a tu ritmo", mec: "Pantallas con puntería: tocas y el lápiz dispara ahí", tema: "Bien o mal escrita, regla a regla",
      desc: "Marcianos 5 pulido para ir tan rápido como quieras. Tocas debajo de una palabra mal escrita y el lápiz va ahí y dispara justo donde has tocado; también puedes arrastrar y soltar. Puede haber tres disparos a la vez. Ir deprisa tiene premio: limpiar la pantalla rápido da hasta cinco puntos más, y los aciertos seguidos doblan y triplican los puntos. La pantalla, los puntos y las vidas van dentro del juego, y debajo una línea te dice la regla de la pantalla o por qué has fallado.",
      partes: [["El lápiz amarillo", "Eres tú. Toca debajo de una palabra: el lápiz va ahí y dispara hacia arriba. También puedes arrastrar y soltar."], ["Las notas de colores", "Las palabras. Dispara solo a las que están mal escritas. Si le das a una bien escrita, pierdes una vida."], ["La nota con borde dorado", "Una mal escrita que vale triple."], ["Los borrones", "Las manchas negras que caen. Si te dan, pierdes una vida."], ["La goma que cae", "Cógela con el lápiz: borra todos los borrones y te protege cinco segundos."], ["La palabra que cruza por arriba", "La palabra estrella. Si está mal escrita y le das, cinco puntos."], ["Rapidez", "Si limpias la pantalla deprisa, te llevas hasta cinco puntos más. Con cinco aciertos seguidos los puntos valen el doble, y con diez, el triple."]],
      ej: "Pantalla 2, b y v: «tubo», «havia», «valle»… Tocas debajo de «havia» y la tachas; tocas debajo de «bolber» y también. Pantalla limpia en ocho segundos: «Rapidez: +4».",
      novedad: "Sale de Marcianos 5: el toque dispara justo donde tocas, tres disparos a la vez, premio por rapidez y marco con pantalla, puntos y vidas.",
      run: marcianosRun(true, { marco: true }),
    },
    {
      id: "marcianos5", nuevo: 4, color: true, f: "2026-12-12", h: "09:17", vidas: 3, n: "Marcianos: puntería", mec: "Oleadas con puntería: arrastras y sueltas para disparar", tema: "Bien o mal escrita, regla a regla",
      desc: "El lápiz amarillo es tuyo y las palabras van en notas de otros colores. Aquí manda la habilidad: arrastra el dedo para mover el lápiz y esquivar los borrones, colócate debajo de una palabra mal escrita y suelta para disparar recto hacia arriba. Si la mina da en una palabra bien escrita, es un fallo. Las filas se cruzan, así que para llegar a las de arriba hay que esperar el hueco. Cada oleada es de una regla y se complica: más filas, palabras más largas, más velocidad y, desde la cuarta oleada, borrones que van a por ti. De vez en cuando cae una goma de borrar: cógela y limpia todos los borrones y te protege cinco segundos.",
      ej: "Oleada 2, b y v: «tubo», «havia», «valle»… Arrastras hasta ponerte debajo de «havia», sueltas y la tachas.",
      novedad: "El disparo ya no mueve el lápiz, el lápiz no comparte color con las palabras y el juego pide puntería: hay que colocarse debajo de la palabra.",
      run: marcianosRun(true),
    },
    {
      id: "marcianos4", nuevo: 4, color: true, f: "2026-12-12", h: "09:17", vidas: 3, n: "Marcianos: lápiz quieto", mec: "Oleadas: tocas la palabra y el lápiz dispara sin moverse", tema: "Bien o mal escrita, regla a regla",
      desc: "El lápiz amarillo es tuyo y las palabras van en notas azules, rosas, verdes y lilas, nunca amarillas. Toca una palabra mal escrita y el lápiz dispara desde donde está, sin moverse. Para esquivar los borrones, arrastra el dedo por el campo y el lápiz te sigue. Cada oleada es de una regla y se complica: más filas, palabras más largas, más velocidad y, desde la cuarta oleada, borrones que van a por ti. De vez en cuando cae una goma de borrar: cógela y limpia todos los borrones y te protege cinco segundos. La palabra con borde dorado vale triple.",
      ej: "Oleada 1, la hache: tocas «aver» y el lápiz dispara en diagonal sin moverse de su refugio tras la regla.",
      novedad: "El disparo ya no mueve el lápiz (antes se iba debajo de la palabra y te podían dar), el lápiz no comparte color con las palabras y hay una goma que cae para limpiar borrones.",
      run: marcianosRun(false),
    },
    {
      id: "vuelo14", nuevo: 4, color: true, f: "2026-12-12t", h: "14:21", vidas: 3, alto: 470, n: "Avión de papel: tres huecos y teclas", mec: "Vuelo entre columnas, por pantallas", tema: "la hache, b y v, las tildes, g y j, ll e y: la palabra dentro de su frase",
      dif: [["vuelo10", "Solo cambia el suelo: aquí son teclas de máquina de escribir; allí, una regla."]],
      desc: "Como Vuelo 10, con otro suelo: una fila de teclas de máquina de escribir.",
      partes: [["El avión de papel", "Eres tú. Cada toque es un aleteo."], ["Las columnas de lápices", "Tienen dos o tres huecos, cada uno con una forma de la palabra que falta en la frase. Solo una está bien escrita."], ["La franja de arriba", "La frase de la columna que viene, con un hueco."], ["El suelo", "Teclas de máquina de escribir. Si lo tocas, pierdes una vida."]],
      ej: "Franja: «El ___ llegó tarde.». En la columna, «camion», «camión» y «camíon»: pasas por «camión».",
      novedad: "Sale de Vuelo 10: el suelo es una fila de teclas de máquina de escribir.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "contexto", marco: true, tres: true, suelo: "teclas" }),
    },
    {
      id: "vuelo13", nuevo: 4, color: true, f: "2026-12-12s", h: "14:21", vidas: 3, alto: 470, n: "Avión de papel: tres huecos y diccionario", mec: "Vuelo entre columnas, por pantallas", tema: "la hache, b y v, las tildes, g y j, ll e y: la palabra dentro de su frase",
      dif: [["vuelo10", "Solo cambia el suelo: aquí son lomos de diccionario; allí, una regla."]],
      desc: "Como Vuelo 10, con otro suelo: los lomos de los tomos de un diccionario, de la A a la Z.",
      partes: [["El avión de papel", "Eres tú. Cada toque es un aleteo."], ["Las columnas de lápices", "Tienen dos o tres huecos, cada uno con una forma de la palabra que falta en la frase. Solo una está bien escrita."], ["La franja de arriba", "La frase de la columna que viene, con un hueco."], ["El suelo", "Los lomos de un diccionario por tomos, de la A a la Z. Si lo tocas, pierdes una vida."]],
      ej: "Franja: «El ___ llegó tarde.». En la columna, «camion», «camión» y «camíon»: pasas por «camión».",
      novedad: "Sale de Vuelo 10: el suelo son los lomos de un diccionario por tomos.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "contexto", marco: true, tres: true, suelo: "lomos" }),
    },
    {
      id: "vuelo12", nuevo: 4, color: true, f: "2026-12-12r", h: "14:21", vidas: 3, alto: 470, n: "Avión de papel: tres huecos y cuaderno", mec: "Vuelo entre columnas, por pantallas", tema: "la hache, b y v, las tildes, g y j, ll e y: la palabra dentro de su frase",
      dif: [["vuelo10", "Solo cambia el suelo: aquí es una pauta de cuaderno; allí, una regla."]],
      desc: "Como Vuelo 10, con otro suelo: una pauta de cuaderno con el abecedario escrito a mano.",
      partes: [["El avión de papel", "Eres tú. Cada toque es un aleteo."], ["Las columnas de lápices", "Tienen dos o tres huecos, cada uno con una forma de la palabra que falta en la frase. Solo una está bien escrita."], ["La franja de arriba", "La frase de la columna que viene, con un hueco."], ["El suelo", "Una pauta de cuaderno con el abecedario escrito a mano. Si lo tocas, pierdes una vida."]],
      ej: "Franja: «El ___ llegó tarde.». En la columna, «camion», «camión» y «camíon»: pasas por «camión».",
      novedad: "Sale de Vuelo 10: el suelo es una pauta de cuaderno con el abecedario.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "contexto", marco: true, tres: true, suelo: "pauta" }),
    },
    {
      id: "vuelo11", nuevo: 4, color: true, f: "2026-12-12q", h: "14:21", vidas: 3, alto: 470, n: "Avión de papel: tres huecos y tipos de imprenta", mec: "Vuelo entre columnas, por pantallas", tema: "la hache, b y v, las tildes, g y j, ll e y: la palabra dentro de su frase",
      dif: [["vuelo10", "Solo cambia el suelo: aquí son tipos de imprenta; allí, una regla."]],
      desc: "Como Vuelo 10, con otro suelo: una fila de tipos de imprenta, las piezas de metal con una letra cada una.",
      partes: [["El avión de papel", "Eres tú. Cada toque es un aleteo."], ["Las columnas de lápices", "Tienen dos o tres huecos, cada uno con una forma de la palabra que falta en la frase. Solo una está bien escrita."], ["La franja de arriba", "La frase de la columna que viene, con un hueco."], ["El suelo", "Tipos de imprenta: piezas de metal con una letra cada una. Si lo tocas, pierdes una vida."]],
      ej: "Franja: «El ___ llegó tarde.». En la columna, «camion», «camión» y «camíon»: pasas por «camión».",
      novedad: "Sale de Vuelo 10: el suelo es una fila de tipos de imprenta.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "contexto", marco: true, tres: true, suelo: "tipos" }),
    },
    {
      id: "vuelo10", nuevo: 4, color: true, f: "2026-12-12p", h: "14:21", vidas: 3, alto: 470, n: "Avión de papel: a veces tres huecos", mec: "Vuelo entre columnas, por pantallas", tema: "la hache, b y v, las tildes, g y j, ll e y: la palabra dentro de su frase",
      dif: [["vuelo9", "Aquí muchas columnas tienen tres huecos y hay pantalla de tildes; allí siempre hay dos huecos."]],
      desc: "Sale de Vuelo 9. Las columnas ya no tienen siempre dos huecos: muchas traen tres, con una forma bien escrita y dos faltas, así que hay que elegir camino entre tres. La pantalla de las tildes es casi toda de tres huecos.",
      partes: [["El avión de papel", "Eres tú. Cada toque es un aleteo."], ["Las columnas de lápices", "Tienen dos o tres huecos, cada uno con una forma de la palabra que falta en la frase. Solo una está bien escrita."], ["La franja de arriba", "La frase de la columna que viene, con un hueco."], ["El suelo", "La regla de siempre. Si lo tocas, pierdes una vida."]],
      ej: "Franja: «El ___ llegó tarde.». En la columna, «camion», «camión» y «camíon»: pasas por «camión».",
      novedad: "Sale de Vuelo 9: columnas de tres huecos (una forma buena y dos faltas) mezcladas con las de dos, y pantalla de tildes.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "contexto", marco: true, tres: true }),
    },
    {
      id: "vuelo15", nuevo: 4, color: true, f: "2026-12-21c", h: "16:05", vidas: 0, alto: 500, n: "Avión de papel: huecos amplios y, si te estrellas, vuelves a empezar", mec: "Vuelo entre columnas, por pantallas", tema: "la hache, b y v, las tildes, g y j, ll e y: la palabra dentro de su frase",
      dif: [["vuelo10", "Aquí los huecos son mucho más altos, el vuelo arranca solo tras un cartel, no hay vidas (un choque o una palabra mal escrita y vuelves a empezar desde el principio, sin tocar nada) y vuela más rápido."]],
      desc: "Sale de Vuelo 10: columnas de dos o tres huecos, cada uno con una forma de la palabra que falta en la frase. Los huecos son mucho más altos, sobre todo en las columnas de tres, para que decida la ortografía y no la habilidad. Al empezar, un cartel dice qué hay que hacer; su barra de tiempo se vacía en tres segundos y el avión echa a volar solo. No hay vidas: si te estrellas, el vuelo vuelve a empezar desde la pantalla 1 al instante, sin explicar nada. Si pasas por una palabra mal escrita, sale «Perdiste» con la palabra tachada, la correcta y su frase y, tres segundos después, vuelves a empezar desde el principio. Nunca hay que tocar nada para seguir, y la franja recuerda tu mejor marca. Vuela más rápido desde el principio y acelera un poco en cada pantalla, hasta un tope.",
      partes: [["El cartel", "Sale al empezar y cuando pasas por una palabra mal escrita. Mientras está, el juego espera. Su barra de tiempo se vacía y el juego sigue solo, sin tocar nada."], ["Volver a empezar", "No hay vidas. Un choque o una palabra mal escrita y el vuelo empieza otra vez desde la pantalla 1, solo. Los puntos vuelven a cero y se guarda tu mejor marca."]],
      ej: "Franja: «Sale ___ de la chimenea.». En la columna, «humo» y «umo»: pasas por «humo».",
      novedad: "Sale de Vuelo 10: huecos mucho más altos, cartel al empezar, sin vidas (al estrellarte vuelves a empezar solo desde el principio), cartel «Perdiste» con la palabra correcta y vuelo más rápido.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "contexto", marco: true, tres: true, cartel: true, rapido: true, muerte: true, ancho: true }),
    },
    {
      id: "vuelo9", nuevo: 4, color: true, f: "2026-12-12f", h: "10:40", vidas: 3, alto: 420, n: "Avión de papel, con frase de contexto", mec: "Vuelo entre columnas, por pantallas", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      desc: "Vuelo 8 con contexto: la franja ya no pregunta «¿Cuál está bien escrita?», sino que enseña una frase muy corta con un hueco, y en la columna están las dos formas de la palabra que falta. Las frases son de tres a cinco palabras para leerlas de un vistazo sin perder el ritmo. Al pasar, la frase se completa en verde o en rojo. Toda la franja va en un solo tamaño de letra.",
      ej: "Franja: «Sale ___ de la chimenea.». En la columna, «humo» y «umo»: pasas por «humo».",
      novedad: "Sale de Vuelo 8: frase corta de contexto en la franja en lugar de la pregunta, y un solo tamaño de letra.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "contexto", marco: true }),
    },
    {
      id: "vuelo8", nuevo: 4, color: true, f: "2026-12-12e", h: "09:39", vidas: 3, alto: 420, n: "Avión de papel, con franja", mec: "Vuelo entre columnas, por pantallas", tema: "Bien o mal escrita, regla a regla",
      desc: "Vuelo 3 tal cual (avión de papel, lápices de colores, cartel en cada pantalla), con la franja dentro del juego: dice la regla de la pantalla y, al pasar cada columna, si acertaste o cómo se escribe y por qué. Arriba, en la misma pieza, la pantalla, los puntos y las tres vidas, que se mueven cuando cambian.",
      ej: "Franja: «la hache. ¿Cuál está bien escrita?». Pasas por «hierba» y se pone verde: «Bien: hierba».",
      novedad: "Vuelo 3 con la franja de la frase dentro del marco del juego y con pantalla, puntos y vidas animados.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "dia", datos: "palabras", marco: true, conRegla: true }),
    },
    {
      id: "vuelo7", nuevo: 4, color: true, f: "2026-12-12d", h: "09:32", vidas: 3, alto: 420, n: "Frases de noche, manteniendo pulsado", mec: "Vuelo entre columnas, con frases", tema: "Tú o tu, a ver o haber, porque o por qué…",
      desc: "Como Vuelo 2, con frases, pero de noche y con una pluma: cada toque es un aleteo, igual que en Vuelo 3, y si además mantienes pulsado, sigue subiendo. La frase con el hueco está dentro del juego, en su propia franja, y al pasar la columna se completa en verde o en rojo. Arriba, la pantalla, los puntos y las tres vidas, que se mueven cuando cambian.",
      ej: "Frase: «No sé ___ ha venido». Pasos: «porque» y «por qué». Mantienes pulsado para subir al de «por qué».",
      novedad: "Sale de Vuelo 2: frases dentro del marco del juego, pantalla y vidas animadas, de noche y con control de mantener pulsado.",
      run: vueloRun({ ctrl: "pulsado", jugador: "pluma", tema: "noche", datos: "frases", marco: true, gotas: true }),
    },
    {
      id: "vuelo6", nuevo: 4, color: true, f: "2026-12-12c", h: "09:32", vidas: 3, alto: 420, n: "Frases al atardecer", mec: "Vuelo entre columnas, con frases", tema: "Tú o tu, a ver o haber, porque o por qué…",
      desc: "Vuelo 2 en color: un avión de papel al atardecer y, en cada columna, las dos formas que se confunden. La frase con el hueco ya no está fuera, junto a las vidas: tiene su propia franja dentro del juego, centrada, y al pasar la columna se completa en verde si acertaste o en rojo si no. Arriba, en la misma pieza, la pantalla, los puntos y las tres vidas; cuando cambian, se mueven para que se note.",
      ej: "Frase: «¿Has visto ___ móvil?». Paso de arriba «mí», paso de abajo «mi»: pasas por abajo y la frase se completa en verde.",
      novedad: "Sale de Vuelo 2: la frase va dentro del marco del juego, con pantalla y vidas animadas, en color y con tres vidas.",
      run: vueloRun({ ctrl: "aleteo", jugador: "avion", tema: "tarde", datos: "frases", marco: true }),
    },
    {
      id: "vuelo5", nuevo: 4, color: true, f: "2026-12-12b", h: "09:32", vidas: 3, alto: 420, n: "Pajarita de papel", mec: "Vuelo entre columnas, con palabras", tema: "Bien o mal escrita, regla a regla",
      desc: "Vuelo 1 en color: una pajarita de papel amarilla entre lápices. Cada columna tiene dos formas de una palabra y hay que pasar por la bien escrita. La franja de dentro del juego te dice al momento si acertaste y, si no, cómo se escribe y por qué. Arriba, en la misma pieza, la pantalla, los puntos y las tres vidas; cuando cambian, se mueven para que se note. Cada cuatro columnas hay cartel de pantalla nueva, con su regla.",
      ej: "Arriba «hierba», abajo «ierba». Pasas por arriba y la franja se pone verde: «Bien: hierba».",
      novedad: "Sale de Vuelo 1: la explicación va dentro del marco del juego, con pantalla y vidas animadas, en color y con tres vidas.",
      run: vueloRun({ ctrl: "aleteo", jugador: "pajarita", tema: "dia", datos: "palabras", marco: true }),
    },
    {
      id: "vuelo4", nuevo: 4, color: true, f: "2026-12-12", h: "09:21", vidas: 3, alto: 460, n: "Vuelo: la pluma", mec: "Vuelo entre columnas, manteniendo pulsado", tema: "Bien o mal escrita, regla a regla",
      desc: "Una pluma azul vuela sobre el cuaderno entre pilas de libros. Cada toque es un aleteo, igual que en Vuelo 3, y si además mantienes pulsado, la pluma sigue subiendo. Cada columna tiene dos pasos con dos formas de una palabra: pasa por la bien escrita. Cada cuatro columnas cambia la pantalla, con su cartel y su regla, y por el camino hay gotas de tinta que valen un punto. Empiezas con tres vidas; tras un golpe, la pluma parpadea un momento y no puede recibir otro.",
      ej: "Cartel «Pantalla 3, las tildes». En la columna, arriba «arbol» y abajo «árbol»: sueltas para bajar y pasas por abajo.",
      novedad: "En color, por pantallas con cartel, tres vidas y un control distinto: mantener pulsado para subir. Añade gotas de tinta para recoger.",
      run: vueloRun("pluma"),
    },
    {
      id: "vuelo3", nuevo: 4, color: true, f: "2026-12-12", h: "09:21", vidas: 3, alto: 460, n: "Vuelo: avión de papel", mec: "Vuelo entre columnas, por pantallas", tema: "Bien o mal escrita, regla a regla",
      desc: "Un avión de papel vuela entre lápices de colores. Cada toque es un aleteo. Cada columna tiene dos pasos con dos formas de una palabra: pasa por la bien escrita. Cada cuatro columnas cambia la pantalla: un cartel amarillo anuncia el número y la regla que toca, y pasarlo da dos puntos. Es más fácil que el original: el avión cae más despacio, los pasos son más anchos, el techo no hace daño y, tras un golpe, parpadea un momento sin poder recibir otro. Empiezas con tres vidas.",
      ej: "Cartel «Pantalla 2, b y v». En la columna, arriba «haver» y abajo «haber»: pasas por abajo.",
      novedad: "En color y con tema de escritorio, por pantallas con cartel, tres vidas y más fácil para llegar a la pantalla siete u ocho.",
      run: vueloRun("avion"),
    },
  ];
}
