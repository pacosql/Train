// Ortografía10 — pestaña «Juegos», clásicos de arcade que faltaban (12 de diciembre).
// Archivo propio para no pisar juegos4.js, que se edita a la vez en otro hilo.
//  - ruta1: vuelo lateral con disparo (la nave que avanza hacia la derecha).
//  - peloteo1: dos palas y una pelota.
//  - aterriza1: posar la cápsula frenando la caída.
//  - grua1: la pinza que baja a coger un premio de la cinta.
// Como siempre, se toma la mecánica de los juegos famosos, nunca su nombre,
// sus personajes ni su aspecto. Y la acción tiene sentido ortográfico: se pone
// la letra que falta o se elige la forma bien escrita, no se destruye nada.
import { marcoJuego } from "./juegos4.js";
import { FRASES_CORTAS, FRASES_TILDE } from "./frases4.js";

// Juego famoso, año, versiones nuestras y nombre de la familia en la lista.
export const VIRALES5 = [
  ["Scramble, Defender y R-Type", "1981, 1981 y 1987", ["ruta6", "ruta5", "ruta4", "ruta3", "ruta2", "ruta1"], "La pluma viajera"],
  ["Pong", "1972", ["peloteo1"], "Peloteo"],
  ["Lunar Lander", "1979", ["aterriza1"], "Aterrizaje"],
  ["la grúa de feria", "años ochenta", ["grua1"], "La grúa"],
  ["Tapper", "1983", ["mostrador1"], "El mostrador"],
  ["Donkey Kong", "1981", ["escalera1"], "La escalera"],
  ["Centipede", "1980", ["ciempies1"], "El ciempiés"],
  ["Sokoban", "1982", ["empuja1"], "Empuja la letra"],
  ["Puzz Loop y Zuma", "1998 y 2003", ["cadena1"], "La cadena"],
];

const CSS = `
.j5pal { padding: 4px 9px; border: 2px solid #111; border-radius: 4px !important; font-weight: 800; font-size: 17px; white-space: nowrap; z-index: 2; box-shadow: 2px 3px 0 rgba(0,0,0,.18); }
.j5pal u { display: inline-block; width: 15px; height: 17px; margin: 0 1px -3px; border: 2px dashed #111; border-radius: 3px; background: #fff; text-decoration: none; }
.j5pal b { background: #ffe600; padding: 0 2px; }
.j5pal.j5obj { outline: 3px solid #111; outline-offset: 2px; }
.j5pal.j5ok { background: #7ed957 !important; }
.j5tiro { width: 24px; height: 24px; border: 2px solid #111; border-radius: 50% !important; display: grid; place-items: center; font-family: "P10", var(--sans); font-weight: 800; font-size: 14px; line-height: 1; z-index: 3; }
.j5mancha { width: 30px; height: 30px; background: #1b2a6b; border-radius: 46% 54% 40% 60% / 55% 42% 58% 45% !important; z-index: 2; box-shadow: 9px -7px 0 -9px #1b2a6b, -12px 10px 0 -10px #1b2a6b; }
.j5letras .btn { font-family: "P10", var(--sans); font-weight: 800; font-size: 28px !important; line-height: 1; padding: 12px 0 14px; border: 2px solid #111; color: #111; }
.j5letras .btn:nth-child(1) { background: #ffe600; } .j5letras .btn:nth-child(2) { background: #58c7ff; }
.j5pala { width: 86px; height: 14px; border: 2px solid #111; border-radius: 7px !important; z-index: 3; }
.j5yo { background: repeating-linear-gradient(90deg, #111 0 1px, transparent 1px 8px) top / 100% 6px no-repeat, #ffe600; }
.j5rival { background: linear-gradient(90deg, #ff9ecb 0 12%, #bbb 12% 17%, #ffb400 17% 84%, #f3d9a4 84% 95%, #111 95%); }
.j5bola { padding: 4px 11px; border: 2px solid #111; border-radius: 16px !important; background: #fff; font-weight: 800; font-size: 17px; white-space: nowrap; z-index: 2; box-shadow: 2px 3px 0 rgba(0,0,0,.18); }
.j5red { left: 0; right: 0; height: 0; border-top: 2px dashed #9bb; z-index: 1; }
.j5caps { width: 36px; height: 36px; border: 2px solid #111; border-radius: 18px 18px 6px 6px !important; background: #7ed957; display: grid; place-items: center; font-family: "P10", var(--sans); font-weight: 800; font-size: 19px; line-height: 1; z-index: 4; }
.j5caps.j5rapido { background: #ff8a8a; }
.j5caps i { position: absolute; left: 50%; top: 100%; width: 12px; height: 0; margin-left: -6px; background: #1b2a6b; border-radius: 0 0 6px 6px; transition: height .08s; }
.j5caps.j5fuego i { height: 20px; }
.j5suelo { left: 0; right: 0; height: 24px; background: repeating-linear-gradient(90deg, #111 0 1px, transparent 1px 10px) top / 100% 8px no-repeat, #ffd84d; border-top: 2px solid #111; z-index: 1; }
.j5tinta { width: 12px; height: 120px; border: 2px solid #111; background: #fff; z-index: 3; display: flex; align-items: flex-end; }
.j5tinta i { display: block; width: 100%; background: #1b2a6b; }
.j5rot { font-size: 11px; font-weight: 700; z-index: 3; }
.j5pinza { width: 46px; height: 28px; border: 4px solid #111; border-top-width: 9px; border-bottom: 0; border-radius: 5px 5px 0 0 !important; z-index: 4; }
.j5cable { width: 4px; background: #111; z-index: 3; }
.j5cinta { left: 0; right: 0; height: 16px; background: repeating-linear-gradient(90deg, #111 0 10px, #666 10px 20px); border-top: 2px solid #111; z-index: 1; }
.j5rail { left: 0; right: 0; height: 6px; background: #111; z-index: 3; }
.j5barra { left: 0; height: 12px; background: repeating-linear-gradient(90deg, #111 0 1px, transparent 1px 10px) top / 100% 5px no-repeat, #ffd84d; border: 2px solid #111; border-left: 0; z-index: 1; }
.j5jarra { width: 46px; height: 46px; border: 3px solid #111; border-radius: 8px !important; background: #ffe600; display: grid; place-items: center; font-family: "P10", var(--sans); font-weight: 800; font-size: 24px; line-height: 1; z-index: 3; transition: transform .12s; }
.j5jarra.j5vacia { background: #fff; border-style: dashed; }
.j5piso { left: 0; right: 0; height: 10px; background: #ffd84d; border: 2px solid #111; border-left: 0; border-right: 0; z-index: 1; }
.j5esc { width: 44px; border-left: 5px solid #111; border-right: 5px solid #111; background: repeating-linear-gradient(transparent 0 14px, #111 14px 19px); z-index: 1; }
.j5esc.j5rota { opacity: 0; transition: opacity .4s; }
.j5gota { width: 26px; height: 30px; background: #1b2a6b; border: 2px solid #111; border-radius: 50% 50% 46% 46% / 62% 62% 38% 38% !important; z-index: 4; }
.j5gota::after { content: ""; position: absolute; left: 6px; top: 9px; width: 10px; height: 5px; border-radius: 3px; background: #fff; box-shadow: 0 0 0 0 #fff; }
.j5mundo { position: absolute; inset: 0; }
.j5seg { width: 28px; height: 28px; border: 2px solid #111; border-radius: 8px !important; background: #c9f2c7; display: grid; place-items: center; font-weight: 800; font-size: 18px; line-height: 1; z-index: 2; }
.j5seg.j5ok { background: #7ed957; } .j5seg.j5cab { background: #ffd6e0; }
.j5tilde { width: 8px; height: 18px; background: #111; border-radius: 3px !important; transform-origin: 50% 50%; z-index: 3; }
.j5celda { border: 2px solid #111; display: grid; place-items: center; font-weight: 800; font-size: 20px; line-height: 1; background: #fff; z-index: 2; }
.j5muro { background: repeating-linear-gradient(135deg, #fff 0 6px, #bbb 6px 8px); border: 1px solid #999; z-index: 1; }
.j5hoyo { border: 3px dashed #111; background: #fff; z-index: 1; }
.j5caja { border: 2px solid #111; border-radius: 8px !important; display: grid; place-items: center; font-family: "P10", var(--sans); font-weight: 800; font-size: 22px; line-height: 1; z-index: 3; transition: transform .12s; box-shadow: 2px 3px 0 rgba(0,0,0,.2); }
.j5goma { border: 2px solid #111; border-radius: 8px !important; background: linear-gradient(90deg, #ff9ecb 0 50%, #58c7ff 50%); z-index: 4; transition: transform .12s; }
.j5via { background: #e8e8e8; border-radius: 10px !important; z-index: 0; }
.j5fin { width: 40px; height: 44px; border: 3px solid #111; border-top-width: 7px; border-radius: 3px 3px 10px 10px !important; background: repeating-linear-gradient(90deg, #fff 0 7px, #bbb 7px 9px); z-index: 1; }
.j5bolsa { padding: 9px 18px; border: 3px solid #111; border-radius: 24px !important; font-family: "P10", var(--sans); font-weight: 800; font-size: 19px; line-height: 1; z-index: 4; }
.j5ene { font-size: 15px; padding: 3px 7px; }
.j5amiga { border-color: #1a7f2e !important; box-shadow: 0 0 0 2px #7ed957; }
.j5bala { width: 14px; height: 5px; background: #1b2a6b; border-radius: 3px !important; z-index: 3; }
.j5bomba { width: 9px; height: 12px; background: #1b2a6b; border-radius: 50% 50% 50% 50% / 30% 30% 70% 70% !important; z-index: 3; }
.j5mala { width: 13px; height: 13px; background: #e02020; border: 2px solid #111; border-radius: 50% !important; z-index: 3; }
.j5premio { width: 28px; height: 28px; border: 2px solid #111; border-radius: 50% !important; background: #ffe600; display: grid; place-items: center; font-weight: 800; font-size: 18px; line-height: 1; z-index: 3; }
.j5jefe { font-size: 26px; padding: 14px 16px 20px; background: #ff8a8a !important; border-width: 3px; }
.j5jefe i { position: absolute; left: 8px; right: 8px; bottom: 6px; height: 7px; background: #111; transform-origin: 0 50%; }
.j5terr { width: 27px; background: repeating-linear-gradient(#ffd84d 0 16px, #111 16px 18px, #58c7ff 18px 34px, #111 34px 36px, #ff9ecb 36px 52px, #111 52px 54px); border-left: 1px solid #111; border-right: 1px solid #111; z-index: 1; }
.j5radar { left: 4px; right: 4px; height: 12px; border: 2px solid #111; background: #fff; z-index: 5; overflow: hidden; }
.j5radar i { position: absolute; top: 1px; width: 6px; height: 6px; border-radius: 50%; }
.j5estela { position: absolute; left: 0; width: 26px; height: 3px; background: #1b2a6b; opacity: .35; z-index: 1; }
`;

// Palabras con un hueco, sacadas de las frases cortas: [frase, bien, falta] → lo que hay antes y después de la letra dudosa.
const LETRAS = { BV: ["b", "v"], GJ: ["g", "j"], LLY: ["ll", "y"] };
const NOMBRES = { BV: "b y v", H: "la hache", GJ: "g y j", LLY: "ll e y" };
const HUECOS = {};
for (const fam of Object.keys(LETRAS)) {
  HUECOS[fam] = FRASES_CORTAS[fam].map(([q, b, m]) => {
    let p = 0; while (p < b.length && p < m.length && b[p] === m[p]) p++;
    let s = 0; while (s < b.length - p && s < m.length - p && b[b.length - 1 - s] === m[m.length - 1 - s]) s++;
    const l = b.slice(p, b.length - s), lm = m.slice(p, m.length - s);
    return LETRAS[fam].includes(l) && LETRAS[fam].includes(lm) && l !== lm ? { q, w: b, mal: m, pre: b.slice(0, p), post: b.slice(b.length - s), l } : null;
  }).filter(Boolean);
}
const mayus = (t) => t.replace(/^./, (ch) => ch.toUpperCase());

export function juegos5(K) {
  const { sonido, rnd, pick, clamp, escH, tp, xTipo, bm, regla } = K;
  if (typeof document !== "undefined" && !document.getElementById("j5css")) { const st = document.createElement("style"); st.id = "j5css"; st.textContent = CSS; document.head.appendChild(st); }
  const NOTAS = ["#bfe9ff", "#ffd6e0", "#c9f2c7", "#e3d0ff"], COL = ["#ffe600", "#58c7ff"];
  const frase = (q, r) => escH(q).replace("___", r ? `<b>${escH(r)}</b>` : `<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>`);
  const conHueco = (d) => `${escH(d.pre)}<u></u>${escH(d.post)}`;
  const resuelta = (d) => `${escH(d.pre)}<b>${escH(d.l)}</b>${escH(d.post)}`;
  // Saca palabras sin repetir las últimas.
  const saca = (lista, usadas, vale = () => true) => { let d = pick(lista); for (let q = 0; q < 40 && (usadas.has(d.w) || !vale(d)); q++) d = pick(lista); usadas.add(d.w); if (usadas.size > 10) usadas.clear(); return d; };

  // La pluma viajera: la pluma vuela hacia la derecha y las palabras vienen de frente con un hueco.
  // Se mueve arrastrando por cualquier parte del juego; los dos botones de abajo disparan cada letra.
  const rutaRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, PX = 46; z.classList.add("jcolor", "f-cuadricula");
    const FM = ["BV", "GJ", "LLY"];
    let pals = [], tiros = [], manchas = [], py = H / 2, ty = H / 2, dedo = null, pant = 0, hechos = 0, acc = 9, accM = 0, accE = 0, fondo = 0, base = "", vuelve = 0, objetivo = null, cnt = 0, fam = "BV", recarga = 0, inm = 0, btns = [];
    const usadas = new Set();
    const pluma = G.spr("", "m3arma a-pluma", PX - 16, py - 38); pluma.style.setProperty("--tinta", "#1b2a6b"); pluma.rot = 90;
    const franja = (html, cls, seg) => { mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; if (seg) objetivo = null; };
    const dispara = (i) => {
      if (G.acabado || recarga > 0) return; recarga = 0.2;
      const s = G.spr(LETRAS[fam][i], "j5tiro", PX + 36, py - 12); s.style.background = COL[i]; tiros.push({ s, l: LETRAS[fam][i] }); sonido(700, 0.03, "square");
    };
    const pantalla = () => {
      pant++; fam = FM[(pant - 1) % FM.length]; mk.ponPantalla(pant); base = `${mayus(NOMBRES[fam])}: dispara la letra que falta`; franja(base);
      btns = G.botones(LETRAS[fam], dispara, "j5letras");
      if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande");
    };
    const nueva = () => {
      const l = pick(LETRAS[fam]), d = saca(HUECOS[fam], usadas, (x) => x.l === l), s = G.spr(conHueco(d), "j5pal", 0, 0, true); s.style.background = NOTAS[cnt++ % NOTAS.length];
      let y = 0; for (let q = 0; q < 30; q++) { y = 8 + rnd(Math.max(1, H - s.h - 16)); if (!pals.some((o) => o.s.x > W - 150 && Math.abs(o.s.y - y) < s.h + 12)) break; }
      G.mueve(s, W + 4, y); pals.push({ s, d, v: (30 + pant * 5) * (0.9 + Math.random() * 0.25) });
    };
    z.style.touchAction = "none";
    z.addEventListener("pointerdown", (e) => { dedo = { y: G.xy(e).y, py: ty }; try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (dedo) ty = clamp(dedo.py + (G.xy(e).y - dedo.y) * 1.25, 22, H - 22); });
    z.addEventListener("pointerup", () => { dedo = null; }); z.addEventListener("pointercancel", () => { dedo = null; });
    const sube = () => (ty = clamp(ty - 44, 22, H - 22)), baja = () => (ty = clamp(ty + 44, 22, H - 22));
    G.teclas({ ArrowUp: sube, ArrowDown: baja, ArrowLeft: () => dispara(0), ArrowRight: () => dispara(1), 1: () => dispara(0), 2: () => dispara(1) });
    pantalla();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; objetivo = null; }
      fondo += (60 + pant * 8) * dt; z.style.backgroundPositionX = -fondo + "px";
      const dy = ty - py; py += Math.sign(dy) * Math.min(Math.abs(dy), 620 * dt); G.mueve(pluma, PX - 16, py - 38);
      if (recarga > 0) recarga -= dt; if (inm > 0) inm -= dt;
      // estela de tinta: da sensación de avance
      accE += dt; if (accE > 0.12) { accE = 0; const e = document.createElement("div"); e.className = "j5estela"; e.style.top = py - 1 + "px"; e.style.left = PX - 44 + "px"; z.appendChild(e); e.animate([{ transform: "translateX(0)", opacity: 0.35 }, { transform: "translateX(-50px)", opacity: 0 }], { duration: 380 }).onfinish = () => e.remove(); }
      acc += dt; if (acc > Math.max(2.1, 4.4 - pant * 0.3) && pals.length < 3) { acc = 0; nueva(); }
      if (!pals.length && acc > 1.2) { acc = 0; nueva(); }
      // borrones que hay que esquivar, desde la segunda pantalla
      if (pant > 1) { accM += dt; if (accM > Math.max(3.2, 7 - pant * 0.4)) { accM = 0; const s = G.spr("", "j5mancha", W + 4, clamp(py - 15 + rnd(41) - 20, 4, H - 34)); manchas.push(s); } }
      // la franja enseña la frase de la palabra que va más adelantada, que queda marcada
      const o1 = pals.slice().sort((a, b) => a.s.x - b.s.x)[0] || null;
      if (!vuelve && o1 !== objetivo) { objetivo = o1; mk.ponFrase(o1 ? frase(o1.d.q) : base); }
      pals.forEach((o) => o.s.classList.toggle("j5obj", o === o1));
      for (const o of pals.slice()) {
        G.mueve(o.s, o.s.x - o.v * dt, o.s.y);
        if (o.s.x > 2) continue;
        pals.splice(pals.indexOf(o), 1); G.quita(o.s, "jmalq");
        G.mal({ m: "", b: o.d.w, p: "Se escapó sin su letra." }, 8, clamp(o.s.y, 10, H - 40)); franja(`Se escapó: ${frase(o.d.q, o.d.w)}`, "v5mal", 2.4); if (G.acabado) return;
      }
      for (const t of tiros.slice()) {
        G.mueve(t.s, t.s.x + 470 * dt, t.s.y); const fuera = () => { tiros.splice(tiros.indexOf(t), 1); t.s.remove(); };
        const o = pals.find((q) => q.s.x < W - 44 && t.s.x + 24 > q.s.x && t.s.x < q.s.x + q.s.w && t.s.y + 20 > q.s.y && t.s.y + 4 < q.s.y + q.s.h);
        if (!o) { if (t.s.x > W) fuera(); continue; }
        fuera(); pals.splice(pals.indexOf(o), 1); o.s.classList.remove("j5obj");
        if (t.l === o.d.l) {
          o.s.innerHTML = resuelta(o.d); o.s.classList.add("j5ok"); const s = o.s; G.tras(520, () => G.quita(s)); setTimeout(() => s.isConnected && G.acabado && s.remove(), 900);
          G.bien(1, o.s.x, o.s.y - 24); franja(frase(o.d.q, o.d.w), "v5ok", 1.2); hechos++; if (hechos % 6 === 0) pantalla();
        } else {
          G.quita(o.s, "jmalq"); G.mal({ m: o.d.mal, b: o.d.w, p: "" }, o.s.x, o.s.y - 24); franja(`Era con ${escH(o.d.l)}: ${frase(o.d.q, o.d.w)}`, "v5mal", 2.6); if (G.acabado) return;
        }
      }
      for (const s of manchas.slice()) {
        G.mueve(s, s.x - (120 + pant * 8) * dt, s.y);
        if (s.x < -34) { manchas.splice(manchas.indexOf(s), 1); s.remove(); continue; }
        if (inm <= 0 && s.x < PX + 34 && s.x + 30 > PX - 30 && Math.abs(s.y + 15 - py) < 22) { manchas.splice(manchas.indexOf(s), 1); G.quita(s, "jpum"); inm = 1; G.golpe(PX, clamp(py - 40, 4, H - 40), "¡Borrón!"); pluma.classList.add("jtocado"); setTimeout(() => pluma.classList.remove("jtocado"), 500); if (G.acabado) return; }
      }
    });
  };

  // Frases cortas [frase, bien, falta] sin repetir las últimas.
  const sacaFrase = (fam, usadas) => { let e = pick(FRASES_CORTAS[fam]); for (let q = 0; q < 40 && usadas.has(e[1]); q++) e = pick(FRASES_CORTAS[fam]); usadas.add(e[1]); if (usadas.size > 12) usadas.clear(); return e; };
  const FM4 = ["BV", "H", "GJ", "LLY"];

  // Peloteo: dos palas y una pelota. La pelota lleva una palabra: se devuelve si está bien escrita y se deja pasar si es una falta.
  // Cada vez que el rival la devuelve, la palabra cambia.
  const peloteoRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, PW = 86, PYJ = H - 30, PYR = 12; z.classList.add("jcolor", "f-rayado"); G.ctl.innerHTML = ""; z.style.touchAction = "none";
    let pant = 0, hechos = 0, fam = "BV", px = W / 2, tx = W / 2, rx = W / 2, b = null, espera = 2.4, dedo = false; const usadas = new Set();
    G.spr("", "j5red", 0, H / 2);
    const yo = G.spr("", "j5pala j5yo", px - PW / 2, PYJ), rival = G.spr("", "j5pala j5rival", rx - PW / 2, PYR), pelota = G.spr("", "j5bola", 0, -80);
    const v0 = () => 128 + pant * 14;
    const pantalla = () => { pant++; fam = FM4[(pant - 1) % FM4.length]; mk.ponPantalla(pant); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const palabra = () => { const e = sacaFrase(fam, usadas); b.e = e; b.bien = Math.random() < 0.55; pelota.textContent = b.bien ? e[1] : e[2]; pelota.w = pelota.offsetWidth; pelota.h = pelota.offsetHeight; mk.ponFrase(frase(e[0])); };
    const para = (seg) => { b = null; G.mueve(pelota, 0, -80); espera = seg; };
    const acierto = (n, x, y) => { G.bien(n, x, y); hechos++; if (hechos % 6 === 0) { pantalla(); return true; } return false; };
    const aX = (e) => clamp(G.xy(e).x, PW / 2, W - PW / 2);
    z.addEventListener("pointerdown", (e) => { dedo = true; tx = aX(e); try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (dedo || e.pointerType === "mouse") tx = aX(e); });
    z.addEventListener("pointerup", () => { dedo = false; }); z.addEventListener("pointercancel", () => { dedo = false; });
    G.teclas({ ArrowLeft: () => (tx = clamp(tx - 46, PW / 2, W - PW / 2)), ArrowRight: () => (tx = clamp(tx + 46, PW / 2, W - PW / 2)) });
    pantalla(); mk.ponFrase("Devuelve las bien escritas y deja pasar las faltas");
    G.loop((dt) => {
      const dx = tx - px; px += Math.sign(dx) * Math.min(Math.abs(dx), 1100 * dt); G.mueve(yo, px - PW / 2, PYJ);
      if (!b) {
        rx += Math.sign(W / 2 - rx) * Math.min(Math.abs(W / 2 - rx), 120 * dt); G.mueve(rival, rx - PW / 2, PYR);
        espera -= dt; if (espera > 0) return;
        b = { x: rx, y: PYR + 34, vx: (Math.random() - 0.5) * 150, vy: v0(), pasa: false }; palabra(); sonido(440, 0.05);
      }
      b.x += b.vx * dt; b.y += b.vy * dt; const hw = pelota.w / 2, hh = pelota.h / 2;
      if (b.x - hw < 2) { b.x = 2 + hw; b.vx = Math.abs(b.vx); } if (b.x + hw > W - 2) { b.x = W - 2 - hw; b.vx = -Math.abs(b.vx); }
      // el rival persigue la pelota cuando sube, con velocidad limitada: a veces no llega
      const obj = b.vy < 0 ? b.x : W / 2, vr = b.vy < 0 ? 118 + pant * 10 : 80; rx += Math.sign(obj - rx) * Math.min(Math.abs(obj - rx), vr * dt); rx = clamp(rx, PW / 2, W - PW / 2); G.mueve(rival, rx - PW / 2, PYR);
      if (b.vy < 0 && !b.pasa && b.y - hh <= PYR + 14) {
        if (Math.abs(b.x - rx) < PW / 2 + hw - 8) { b.y = PYR + 14 + hh; b.vy = Math.min(Math.abs(b.vy), v0() * 1.5); b.vx = (Math.random() - 0.5) * 220; palabra(); sonido(440, 0.05); }
        else b.pasa = true;
      }
      if (b.vy < 0 && b.y + hh < 0) { G.puntos += 2; G.hud(); G.texto("¡Punto! +2", W / 2 - 50, 50, "jtgrande"); sonido(880, 0.2); mk.ponFrase("El rival no ha llegado", "v5ok"); return para(1.5); }
      if (b.vy > 0 && !b.pasa && b.y + hh >= PYJ) {
        if (Math.abs(b.x - px) < PW / 2 + hw - 4) {
          const e = b.e;
          if (b.bien) { b.y = PYJ - hh; b.vy = -Math.min(Math.abs(b.vy) * 1.06, v0() * 1.5); b.vx = clamp(((b.x - px) / (PW / 2 + hw)) * 230 + (Math.random() - 0.5) * 40, -230, 230); mk.ponFrase(frase(e[0], e[1]), "v5ok"); acierto(1, b.x - 10, PYJ - 50); }
          else { G.mal({ m: e[2], b: e[1], p: "" }, b.x - 20, PYJ - 50); mk.ponFrase(`<s>${escH(e[2])}</s> ${frase(e[0], e[1])}`, "v5mal"); if (G.acabado) return; return para(2.2); }
        } else b.pasa = true;
      }
      if (b.vy > 0 && b.y - hh > H) {
        const e = b.e;
        if (!b.bien) { mk.ponFrase(`Falta fuera: ${frase(e[0], e[1])}`, "v5ok"); acierto(1, clamp(b.x - 10, 4, W - 40), H - 70); return para(1.4); }
        G.mal({ m: "", b: e[1], p: "La dejaste pasar y estaba bien escrita." }, clamp(b.x - 20, 4, W - 60), H - 70); mk.ponFrase(`<b>${escH(e[1])}</b> estaba bien escrita`, "v5mal"); if (G.acabado) return; return para(2.2);
      }
      G.mueve(pelota, b.x - hw, b.y - hh);
    });
  };

  // Aterrizaje: la cápsula cae con una letra y hay que posarla despacio sobre la palabra a la que le falta.
  // Mientras tocas, gasta tinta para frenar y se va hacia donde está el dedo.
  const aterrizaRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, SUELO = H - 24, SEG = 82, FM = ["BV", "GJ", "LLY"]; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = ""; z.style.touchAction = "none";
    let pant = 0, hechos = 0, fam = "BV", bases = [], c = null, espera = 2.2, dedo = false, fx = W / 2, tinta = 100, cnt = 0, base = ""; const usadas = new Set();
    G.spr("", "j5suelo", 0, SUELO); G.spr("Tinta", "j5rot", 5, 6);
    const barra = G.spr("<i></i>", "j5tinta", 8, 22, true), nivel = barra.querySelector("i");
    const caps = G.spr("<span></span><i></i>", "j5caps", 0, -80, true);
    const pantalla = () => { pant++; fam = FM[(pant - 1) % FM.length]; mk.ponPantalla(pant); base = `${mayus(NOMBRES[fam])}: posa la letra en su palabra`; if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const ronda = () => {
      bases.forEach((o) => o.s.remove()); bases = [];
      const n = pant >= 3 && W >= 350 ? 3 : 2, l = pick(LETRAS[fam]), ds = [saca(HUECOS[fam], usadas, (d) => d.l === l && d.w.length <= 9)];
      while (ds.length < n) ds.push(saca(HUECOS[fam], usadas, (d) => d.l !== l && d.w.length <= 9 && !ds.includes(d)));
      const orden = ds.map((d, i) => [d, Math.random()]).sort((a, q) => a[1] - q[1]).map((x) => x[0]);
      orden.forEach((d, k) => { const s = G.spr(conHueco(d), "j5pal", 0, 0, true); s.style.background = NOTAS[cnt++ % NOTAS.length]; G.mueve(s, clamp(((k + 0.5) * (W - 30)) / n + 30 - s.w / 2, 26, W - s.w - 2), SUELO - s.h); bases.push({ s, d }); });
      tinta = 100; c = { x: 40 + rnd(Math.max(1, W - 80)), y: 2, vy: 18, l }; caps.querySelector("span").textContent = l; mk.ponFrase(base);
    };
    const fin = (seg) => { c = null; caps.classList.remove("j5fuego"); espera = seg; };
    z.addEventListener("pointerdown", (e) => { dedo = true; fx = G.xy(e).x; try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (dedo) fx = G.xy(e).x; });
    z.addEventListener("pointerup", () => { dedo = false; }); z.addEventListener("pointercancel", () => { dedo = false; });
    G.teclas({ ArrowUp: () => { if (c && tinta > 0) { c.vy -= 34; tinta -= 5; } }, ArrowLeft: () => { if (c) c.x = clamp(c.x - 22, 0, W - 36); }, ArrowRight: () => { if (c) c.x = clamp(c.x + 22, 0, W - 36); } });
    pantalla(); mk.ponFrase(base);
    G.loop((dt) => {
      if (!c) { espera -= dt; if (espera <= 0) ronda(); return; }
      const empuja = dedo && tinta > 0;
      if (empuja) { c.vy -= 185 * dt; tinta = Math.max(0, tinta - 21 * dt); const dx = fx - (c.x + 18); c.x = clamp(c.x + Math.sign(dx) * Math.min(Math.abs(dx), 170 * dt), 0, W - 36); }
      c.vy = Math.max(-80, c.vy + (60 + pant * 5) * dt); c.y += c.vy * dt; if (c.y < 0) { c.y = 0; c.vy = Math.max(0, c.vy); }
      caps.classList.toggle("j5fuego", empuja); caps.classList.toggle("j5rapido", c.vy > SEG); nivel.style.height = tinta + "%";
      const cx = c.x + 18, o = bases.find((q) => cx > q.s.x - 2 && cx < q.s.x + q.s.w + 2), tope = o ? o.s.y : SUELO;
      if (c.y + 36 < tope) return G.mueve(caps, c.x, c.y);
      G.mueve(caps, c.x, tope - 36);
      if (c.vy > SEG) { G.golpe(clamp(c.x - 20, 4, W - 90), tope - 80, "¡Muy rápido!"); mk.ponFrase("Demasiado rápido: frena antes de posarte", "v5mal"); if (G.acabado) return; return fin(1.6); }
      if (!o) { G.golpe(clamp(c.x - 10, 4, W - 60), tope - 80, "¡Fuera!"); mk.ponFrase("Ahí no hay ninguna palabra", "v5mal"); if (G.acabado) return; return fin(1.6); }
      if (o.d.l === c.l) { o.s.innerHTML = resuelta(o.d); o.s.classList.add("j5ok"); G.mueve(caps, 0, -80); mk.ponFrase(frase(o.d.q, o.d.w), "v5ok"); G.bien(1, o.s.x, o.s.y - 40); hechos++; if (hechos % 5 === 0) pantalla(); return fin(1.2); }
      G.mal({ m: o.d.mal, b: o.d.w, p: "" }, o.s.x, o.s.y - 40); mk.ponFrase(`Esa va con ${escH(o.d.l)}: ${frase(o.d.q, o.d.w)}`, "v5mal"); if (G.acabado) return; fin(2.2);
    });
  };

  // La grúa: la pinza cuelga de un raíl; por la cinta pasan las dos formas de la palabra y hay que bajar a por la bien escrita.
  const gruaRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, CY0 = 8, PWI = 46; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = ""; z.style.touchAction = "none";
    let pant = 0, hechos = 0, fam = "BV", cx = W / 2, tx = W / 2, cy = CY0, estado = "libre", soltar = false, carga = null, fichas = [], cola = [], e = null, espera = 2.4, dedo = false, cinta = 0, cnt = 0; const usadas = new Set();
    G.spr("", "j5rail", 0, 0); const cintaEl = G.spr("", "j5cinta", 0, H - 16), cable = G.spr("", "j5cable", 0, 0), pinza = G.spr("", "j5pinza", cx - PWI / 2, cy);
    const pantalla = () => { pant++; fam = FM4[(pant - 1) % FM4.length]; mk.ponPantalla(pant); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const ronda = () => { e = sacaFrase(fam, usadas); cola = [1, 1, 1, 0, 0, 0].map((x) => [x, Math.random()]).sort((a, q) => a[1] - q[1]).map((x) => x[0]); mk.ponFrase(frase(e[0])); };
    const limpia = (seg) => { fichas.forEach((f) => G.quita(f.s)); fichas = []; cola = []; e = null; espera = seg; };
    const aX = (ev) => clamp(G.xy(ev).x, PWI / 2 + 2, W - PWI / 2 - 2);
    z.addEventListener("pointerdown", (ev) => { dedo = true; if (estado === "libre") tx = aX(ev); try { z.setPointerCapture(ev.pointerId); } catch {} });
    z.addEventListener("pointermove", (ev) => { if (dedo && estado === "libre") tx = aX(ev); });
    z.addEventListener("pointerup", () => { if (dedo && estado === "libre" && e) soltar = true; dedo = false; }); z.addEventListener("pointercancel", () => { dedo = false; });
    G.teclas({ ArrowLeft: () => { if (estado === "libre") tx = clamp(tx - 40, PWI / 2 + 2, W - PWI / 2 - 2); }, ArrowRight: () => { if (estado === "libre") tx = clamp(tx + 40, PWI / 2 + 2, W - PWI / 2 - 2); }, ArrowDown: () => { if (estado === "libre" && e) soltar = true; }, " ": () => { if (estado === "libre" && e) soltar = true; } });
    pantalla(); mk.ponFrase("Baja la pinza a por la palabra bien escrita");
    G.loop((dt) => {
      const v = 52 + pant * 8; cinta += v * dt; cintaEl.style.backgroundPositionX = -cinta + "px";
      if (!e) { espera -= dt; if (espera <= 0) ronda(); }
      // fichas de la cinta
      const ult = fichas[fichas.length - 1];
      if (e && cola.length && (!ult || ult.s.x + ult.s.w + 30 < W)) { const bien = !!cola.shift(), s = G.spr(bien ? e[1] : e[2], "j5pal"); s.style.background = NOTAS[cnt++ % NOTAS.length]; G.mueve(s, W + 2, H - 18 - s.h); fichas.push({ s, bien }); }
      for (const f of fichas.slice()) { G.mueve(f.s, f.s.x - v * dt, f.s.y); if (f.s.x + f.s.w < 0) { fichas.splice(fichas.indexOf(f), 1); f.s.remove(); } }
      if (e && !cola.length && !fichas.length && !carga && estado === "libre") { const q = e; G.mal({ m: "", b: q[1], p: "Pasó la cinta entera sin coger la bien escrita." }, W / 2 - 20, H - 90); mk.ponFrase(`Se fue: ${frase(q[0], q[1])}`, "v5mal"); if (G.acabado) return; limpia(2.2); }
      // pinza
      if (estado === "libre") { const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 900 * dt); if (soltar && Math.abs(tx - cx) < 2) { soltar = false; if (e) { estado = "baja"; sonido(300, 0.05, "square"); } } }
      else if (estado === "baja") {
        cy += 560 * dt; const fondo = H - 18 - 34;
        if (cy + 28 >= fondo + 10) { const f = fichas.find((q) => cx > q.s.x - 6 && cx < q.s.x + q.s.w + 6); if (f) { fichas.splice(fichas.indexOf(f), 1); carga = f; f.dx = f.s.x - cx; sonido(520, 0.05); } estado = "sube"; }
      } else {
        cy -= 430 * dt; if (carga) G.mueve(carga.s, cx + carga.dx, cy + 22);
        if (cy <= CY0) {
          cy = CY0; estado = "libre"; tx = cx;
          if (carga) {
            const f = carga, q = e; carga = null;
            if (f.bien) { f.s.classList.add("j5ok"); G.tras(500, () => G.quita(f.s)); mk.ponFrase(frase(q[0], q[1]), "v5ok"); G.bien(1, clamp(cx - 10, 4, W - 40), 60); hechos++; if (hechos % 5 === 0) pantalla(); limpia(1.3); }
            else { G.quita(f.s, "jmalq"); G.mal({ m: q[2], b: q[1], p: "" }, clamp(cx - 20, 4, W - 60), 60); mk.ponFrase(`<s>${escH(q[2])}</s> ${frase(q[0], q[1])}`, "v5mal"); if (G.acabado) return; limpia(2.2); }
          }
        }
      }
      G.mueve(pinza, cx - PWI / 2, cy); cable.style.height = cy + "px"; G.mueve(cable, cx - 2, 0);
    });
  };

  // El mostrador: las palabras avanzan por cuatro carriles hacia el final. Tienes una letra: tocas el carril de la palabra a la que le falta.
  const mostradorRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, N = 4, AL = (H - 8) / N, X1 = W - 62, FM = ["BV", "GJ", "LLY"]; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = ""; z.style.touchAction = "none";
    let pant = 0, hechos = 0, fam = "BV", pals = [], envios = [], letra = null, fila = 1, acc = 9, cnt = 0, base = "", vuelve = 0; const usadas = new Set();
    for (let k = 0; k < N; k++) { const b = G.spr("", "j5barra", 0, (k + 1) * AL - 16); b.style.width = X1 + "px"; }
    const jarra = G.spr("", "j5jarra j5vacia", X1 + 8, fila * AL + AL - 16 - 50);
    const franja = (html, cls, seg) => { mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; };
    const elige = () => { const l = pals.filter((o) => !o.hecha && !envios.some((q) => q.o === o)); letra = l.length ? pick(l).d.l : null; jarra.textContent = letra || ""; jarra.classList.toggle("j5vacia", !letra); if (letra) jarra.style.background = COL[LETRAS[fam].indexOf(letra)]; else jarra.style.background = ""; };
    const pantalla = () => { pant++; const nueva = FM[(pant - 1) % FM.length]; if (nueva !== fam) { pals.forEach((o) => G.quita(o.s)); pals = []; letra = null; } fam = nueva; mk.ponPantalla(pant); base = `${mayus(NOMBRES[fam])}: toca el carril de su palabra`; franja(base); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); elige(); };
    const nueva = () => {
      const libres = [...Array(N).keys()].filter((k) => !pals.some((o) => o.k === k && o.s.x < 100)); if (!libres.length) return;
      const k = pick(libres), l = pick(LETRAS[fam]), d = saca(HUECOS[fam], usadas, (x) => x.l === l), s = G.spr(conHueco(d), "j5pal", 0, 0, true); s.style.background = NOTAS[cnt++ % NOTAS.length];
      G.mueve(s, -s.w - 2, (k + 1) * AL - 16 - s.h); pals.push({ s, d, k, v: (15 + pant * 2.6) * (0.85 + Math.random() * 0.3) }); if (!letra) elige();
    };
    z.addEventListener("pointerdown", (e) => {
      if (G.acabado || !letra) return; const k = clamp(Math.floor(G.xy(e).y / AL), 0, N - 1); fila = k; G.mueve(jarra, X1 + 8, k * AL + AL - 16 - 50);
      const o = pals.filter((q) => q.k === k && !q.hecha && !envios.some((x) => x.o === q)).sort((a, q) => q.s.x - a.s.x)[0] || null; if (!o) return;
      const s = G.spr(letra, "j5tiro", X1 - 20, (k + 1) * AL - 16 - 28); s.style.background = COL[LETRAS[fam].indexOf(letra)];
      envios.push({ s, k, l: letra, o }); sonido(600, 0.04, "square"); elige();
    });
    pantalla();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; mk.ponFrase(base); }
      acc += dt; if ((acc > Math.max(2, 3.8 - pant * 0.25) && pals.length < 6) || (!pals.length && acc > 0.8)) { acc = 0; nueva(); }
      if (letra && !pals.some((o) => !o.hecha && o.d.l === letra && !envios.some((q) => q.o === o))) elige(); if (!letra && pals.some((o) => !o.hecha && !envios.some((q) => q.o === o))) elige();
      for (const o of pals.slice()) {
        if (o.hecha) continue; G.mueve(o.s, o.s.x + o.v * dt, o.s.y);
        if (o.s.x + o.s.w < X1) continue;
        pals.splice(pals.indexOf(o), 1); envios.forEach((q) => q.o === o && (q.o = null)); G.quita(o.s, "jmalq");
        G.mal({ m: "", b: o.d.w, p: "Llegó al final del carril sin su letra." }, X1 - 80, o.s.y - 20); franja(`Llegó al final: ${frase(o.d.q, o.d.w)}`, "v5mal", 2.4); if (G.acabado) return;
      }
      for (const q of envios.slice()) {
        G.mueve(q.s, q.s.x - 520 * dt, q.s.y); const o = q.o, fuera = () => { envios.splice(envios.indexOf(q), 1); q.s.remove(); };
        if (!o) { fuera(); continue; }
        if (q.s.x > o.s.x + o.s.w - 6) continue;
        fuera();
        if (q.l === o.d.l) { o.hecha = true; o.s.innerHTML = resuelta(o.d); o.s.classList.add("j5ok"); G.tras(520, () => { pals.splice(pals.indexOf(o), 1); G.quita(o.s); }); G.bien(1, o.s.x, o.s.y - 24); franja(frase(o.d.q, o.d.w), "v5ok", 1.2); hechos++; if (hechos % 8 === 0) pantalla(); }
        else { pals.splice(pals.indexOf(o), 1); G.quita(o.s, "jmalq"); G.mal({ m: o.d.mal, b: o.d.w, p: "" }, o.s.x, o.s.y - 24); franja(`Esa va con ${escH(o.d.l)}: ${frase(o.d.q, o.d.w)}`, "v5mal", 2.6); if (G.acabado) return; }
      }
    });
  };

  // La escalera: en cada piso hay dos escaleras, cada una con una forma de la palabra. Se sube por la bien escrita; la otra se rompe.
  // Por el piso ruedan borrones que se saltan con el botón.
  const escaleraRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, P0 = H - 30, DP = 176; z.classList.add("jcolor", "f-cuadricula"); z.style.touchAction = "none";
    const mundo = document.createElement("div"); mundo.className = "j5mundo"; z.appendChild(mundo); const en = (s) => (mundo.appendChild(s), s);
    let pant = 0, hechos = 0, fam = "BV", e = null, escs = [], obj = null, cx = W / 2, tx = W / 2, alt = 0, tj = 0, estado = "suelo", blots = [], accB = 0, inm = 0, vuelve = 0, cnt = 0, pausa = 0; const usadas = new Set();
    [0, 1, 2].forEach((k) => en(G.spr("", "j5piso", 0, P0 - k * DP)));
    const gota = en(G.spr("", "j5gota", cx - 13, P0 - 30));
    const pantalla = () => { pant++; fam = FM4[(pant - 1) % FM4.length]; mk.ponPantalla(pant); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, 40, "jtgrande"); };
    const ronda = () => {
      escs.forEach((o) => { o.s.remove(); o.r.remove(); }); escs = []; blots.forEach((s) => s.remove()); blots = []; obj = null; alt = 0; estado = "suelo"; tx = cx; accB = 0;
      e = sacaFrase(fam, usadas); const izq = Math.random() < 0.5;
      [[W * 0.26, izq], [W * 0.74, !izq]].forEach(([x, bien]) => { const s = en(G.spr("", "j5esc", x - 27, P0 - DP + 10)); s.style.height = DP - 10 + "px"; const r = en(G.spr(bien ? e[1] : e[2], "j5pal")); r.style.background = NOTAS[cnt++ % NOTAS.length]; G.mueve(r, clamp(x - r.w / 2, 2, W - r.w - 2), P0 - DP / 2 - 30); escs.push({ s, r, x, bien }); });
      mk.ponFrase(frase(e[0]));
    };
    const salta = () => { if (estado === "suelo" && !tj) { tj = 0.001; sonido(500, 0.05); } };
    G.botones(["Saltar"], salta);
    z.addEventListener("pointerdown", (ev) => { if (G.acabado || estado !== "suelo") return; const p = G.xy(ev); tx = clamp(p.x, 14, W - 14); obj = escs.find((o) => !o.rota && Math.abs(p.x - o.x) < 46) || null; if (obj) tx = obj.x; });
    G.teclas({ ArrowLeft: () => { if (estado === "suelo") { tx = clamp(cx - 40, 14, W - 14); obj = null; } }, ArrowRight: () => { if (estado === "suelo") { tx = clamp(cx + 40, 14, W - 14); obj = null; } }, " ": salta, ArrowUp: () => { if (estado === "suelo") { obj = escs.find((o) => !o.rota && Math.abs(cx - o.x) < 50) || null; if (obj) tx = obj.x; } } });
    pantalla(); ronda(); mk.ponFrase("Sube por la escalera de la palabra bien escrita"); vuelve = 2.4;
    G.loop((dt) => {
      if (pausa > 0) { pausa -= dt; if (pausa <= 0) { mundo.style.transition = "none"; mundo.style.transform = ""; ronda(); } return; }
      if (vuelve && G.t > vuelve) { vuelve = 0; mk.ponFrase(frase(e[0])); }
      if (inm > 0) inm -= dt;
      if (estado === "suelo") {
        const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 125 * dt);
        if (tj) { tj += dt; alt = Math.sin(Math.min(1, tj / 0.62) * Math.PI) * 48; if (tj >= 0.62) { tj = 0; alt = 0; } }
        else if (obj && Math.abs(cx - obj.x) < 2) { estado = "sube"; sonido(440, 0.04); }
        accB += dt; if (accB > Math.max(1.9, 3.6 - pant * 0.25)) { accB = 0; const izq = Math.random() < 0.5, s = en(G.spr("", "j5mancha", izq ? -32 : W + 2, P0 - 30)); s.v = (izq ? 1 : -1) * (92 + pant * 8); blots.push(s); }
      } else if (estado === "sube") {
        alt += 150 * dt;
        if (!obj.bien && alt > DP * 0.42) { obj.rota = true; obj.s.classList.add("j5rota"); G.quita(obj.r, "jmalq"); G.mal({ m: e[2], b: e[1], p: "" }, clamp(cx - 20, 4, W - 60), P0 - alt - 60); mk.ponFrase(`<s>${escH(e[2])}</s> ${frase(e[0], e[1])}`, "v5mal"); vuelve = G.t + 2.4; if (G.acabado) return; obj = null; estado = "cae"; }
        else if (alt >= DP) { alt = DP; G.bien(1, clamp(cx - 10, 4, W - 40), P0 - DP - 60); mk.ponFrase(frase(e[0], e[1]), "v5ok"); vuelve = 0; hechos++; if (hechos % 5 === 0) pantalla(); mundo.style.transition = "transform .4s"; mundo.style.transform = `translateY(${DP}px)`; pausa = 0.75; G.mueve(gota, cx - 13, P0 - 30 - alt); return; }
      } else if (estado === "cae") { alt -= 320 * dt; if (alt <= 0) { alt = 0; estado = "suelo"; tx = cx; inm = 0.8; } }
      for (const s of blots.slice()) {
        G.mueve(s, s.x + s.v * dt, s.y); if (s.x < -40 || s.x > W + 10) { blots.splice(blots.indexOf(s), 1); s.remove(); continue; }
        if (estado === "suelo" && inm <= 0 && alt < 20 && Math.abs(s.x + 15 - cx) < 20) { blots.splice(blots.indexOf(s), 1); G.quita(s, "jpum"); inm = 1; G.golpe(clamp(cx - 20, 4, W - 80), P0 - 80, "¡Borrón!"); if (G.acabado) return; }
      }
      G.mueve(gota, cx - 13, P0 - 30 - alt);
    });
  };

  // El ciempiés: una palabra recorre el cuaderno letra a letra, renglón a renglón, sin su tilde. Hay que acertar con la tilde en su vocal.
  const SIN = { á: "a", é: "e", í: "i", ó: "o", ú: "u" }, CON = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };
  const TILDES = FRASES_TILDE.filter((x) => x[1].length <= 8 && [...x[1]].filter((ch) => SIN[ch]).length === 1);
  const ciempiesRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, PY = H - 84, PASO = 30, ALTO = 38, L = W + PASO; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = ""; z.style.touchAction = "none";
    let pant = 0, hechos = 0, e = null, segs = [], idx = 0, u = 0, cx = W / 2, tx = W / 2, dedo = false, tiro = null, espera = 2.2; const usadas = new Set();
    const pluma = G.spr("", "m3arma a-pluma", cx - 16, PY); pluma.style.setProperty("--tinta", "#1b2a6b");
    const filas = Math.floor((PY - 20) / ALTO);
    const pantalla = () => { pant++; mk.ponPantalla(pant); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const ronda = () => { segs.forEach((s) => s.remove()); let x = pick(TILDES); for (let q = 0; q < 40 && usadas.has(x[1]); q++) x = pick(TILDES); usadas.add(x[1]); if (usadas.size > 12) usadas.clear(); e = x; const ls = [...e[1]]; idx = ls.findIndex((ch) => SIN[ch]); segs = ls.map((ch, i) => G.spr(SIN[ch] || ch, "j5seg" + (i === ls.length - 1 ? " j5cab" : ""), -40, 0)); u = 0; mk.ponFrase(frase(e[0])); };
    const coloca = () => segs.forEach((s, i) => { const d = u - (segs.length - 1 - i) * PASO; if (d < 0) return G.mueve(s, -40, 8); const r = Math.floor(d / L); G.mueve(s, -PASO + (d % L), 8 + r * ALTO); });
    const fin = (seg) => { e = null; espera = seg; if (tiro) { tiro.remove(); tiro = null; } };
    const dispara = () => { if (G.acabado || tiro || !e) return; tiro = G.spr("", "j5tilde", cx - 4, PY - 16); tiro.rot = 30; G.mueve(tiro, cx - 4, PY - 16); sonido(700, 0.04, "square"); };
    const aX = (ev) => clamp(G.xy(ev).x, 16, W - 16);
    z.addEventListener("pointerdown", (ev) => { dedo = true; tx = aX(ev); try { z.setPointerCapture(ev.pointerId); } catch {} });
    z.addEventListener("pointermove", (ev) => { if (dedo) tx = aX(ev); });
    z.addEventListener("pointerup", () => { if (dedo) dispara(); dedo = false; }); z.addEventListener("pointercancel", () => { dedo = false; });
    G.teclas({ ArrowLeft: () => (tx = clamp(tx - 30, 16, W - 16)), ArrowRight: () => (tx = clamp(tx + 30, 16, W - 16)), " ": dispara, ArrowUp: dispara });
    pantalla(); mk.ponFrase("Apunta, suelta y pon la tilde en su vocal");
    G.loop((dt) => {
      const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 900 * dt); G.mueve(pluma, cx - 16, PY);
      if (!e) { espera -= dt; if (espera <= 0) ronda(); return; }
      u += (84 + pant * 12) * dt; coloca();
      if (Math.floor(u / L) >= filas) { const q = e; segs.forEach((s) => G.quita(s, "jmalq")); segs = []; G.mal({ m: "", b: q[1], p: "Llegó abajo sin su tilde." }, W / 2 - 20, PY - 60); mk.ponFrase(`Se escapó: ${frase(q[0], q[1])}`, "v5mal"); if (G.acabado) return; return fin(2.2); }
      if (!tiro) return;
      G.mueve(tiro, tiro.x, tiro.y - 760 * dt); if (tiro.y < -20) { tiro.remove(); tiro = null; return; }
      const i = segs.findIndex((s) => Math.abs(tiro.x + 4 - (s.x + 14)) < 15 && tiro.y < s.y + 28 && tiro.y + 18 > s.y); if (i < 0) return;
      tiro.remove(); tiro = null; const q = e, ls = [...q[1]];
      if (i === idx) { segs.forEach((s, k) => { s.classList.add("j5ok"); if (k === idx) s.textContent = ls[k]; }); const viejos = segs; segs = []; G.tras(700, () => viejos.forEach((s) => G.quita(s))); setTimeout(() => viejos.forEach((s) => s.remove()), 1200); mk.ponFrase(frase(q[0], q[1]), "v5ok"); G.bien(1, clamp(viejos[idx].x, 4, W - 40), viejos[idx].y - 30); hechos++; if (hechos % 5 === 0) pantalla(); return fin(1.2); }
      const vocal = CON[SIN[ls[i]] || ls[i]], mala = vocal ? ls.map((ch, k) => (k === i ? vocal : SIN[ch] || ch)).join("") : "";
      G.mal({ m: mala, b: q[1], p: "" }, clamp(segs[i].x, 4, W - 60), segs[i].y - 30); mk.ponFrase(`La tilde va en la ${escH(SIN[ls[idx]])}: ${frase(q[0], q[1])}`, "v5mal"); if (G.acabado) return; segs.forEach((s) => G.quita(s, "jmalq")); segs = []; fin(2.4);
    });
  };

  // Empuja la letra: tablero de casillas. La palabra está arriba con un hueco; se empuja hasta él la letra que le falta.
  const empujaRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, C = 8, R = 7, T = Math.min(Math.floor((W - 4) / C), Math.floor((H - 12) / R)), OX = (W - C * T) / 2, OY = (H - R * T) / 2, FM = ["BV", "GJ", "LLY"]; z.classList.add("jcolor", "f-cuadricula"); z.style.touchAction = "none";
    let pant = 0, hechos = 0, fam = "BV", d = null, cajas = [], fijo = [], hc = 0, jug = { c: 0, r: R - 1 }, ini = null, bloqueo = 0, p0 = null; const usadas = new Set();
    const px = (c) => OX + c * T + 2, py = (r) => OY + r * T + 2;
    const celda = (txt, cls, c, r) => { const s = G.spr(txt, cls, 0, 0); s.style.width = s.style.height = T - 4 + "px"; G.mueve(s, px(c), py(r)); return s; };
    const goma = celda("", "j5goma", 0, R - 1);
    const pantalla = () => { pant++; fam = FM[(pant - 1) % FM.length]; mk.ponPantalla(pant); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const coloca = () => { cajas.forEach((b, k) => { b.c = ini.cajas[k][0]; b.r = ini.cajas[k][1]; G.mueve(b.s, px(b.c), py(b.r)); }); jug = { c: ini.jug, r: R - 1 }; G.mueve(goma, px(jug.c), py(jug.r)); };
    const ronda = () => {
      fijo.forEach((s) => s.remove()); cajas.forEach((b) => b.s.remove()); fijo = []; cajas = [];
      d = saca(HUECOS[fam], usadas, (x) => x.pre.length + x.post.length <= C - 1); const n = d.pre.length + 1 + d.post.length, c0 = Math.floor((C - n) / 2); hc = c0 + d.pre.length;
      for (let c = 0; c < C; c++) { const k = c - c0; if (k < 0 || k >= n) fijo.push(celda("", "j5muro", c, 0)); else if (c === hc) fijo.push(celda("", "j5hoyo", c, 0)); else fijo.push(celda(k < d.pre.length ? d.pre[k] : d.post[k - d.pre.length - 1], "j5celda", c, 0)); }
      const cols = [1, 2, 3, 4, 5, 6].map((c) => [c, Math.random()]).sort((a, q) => a[1] - q[1]).map((x) => x[0]);
      ini = { cajas: LETRAS[fam].map((l, k) => [cols[k], 2 + rnd(3)]), jug: cols[2] };
      cajas = LETRAS[fam].map((l, k) => { const b = { l, s: celda(l, "j5caja", 0, 0) }; b.s.style.background = COL[k]; return b; });
      coloca(); mk.ponFrase(frase(d.q)); bloqueo = 0;
    };
    const mueve = (dc, dr) => {
      if (G.acabado || bloqueo || !d) return; const c = jug.c + dc, r = jug.r + dr; if (c < 0 || c >= C || r < 1 || r >= R) return;
      const b = cajas.find((q) => q.c === c && q.r === r);
      if (b) {
        const bc = c + dc, br = r + dr; if (bc < 0 || bc >= C || br >= R || cajas.some((q) => q.c === bc && q.r === br)) return; if (br < 1 && bc !== hc) return;
        b.c = bc; b.r = br; G.mueve(b.s, px(bc), py(br)); sonido(300, 0.03, "square");
        if (br === 0) {
          bloqueo = 1; const q = d;
          if (b.l === q.l) { fijo.forEach((s) => s.classList.contains("j5celda") && (s.style.background = "#7ed957")); b.s.style.background = "#7ed957"; mk.ponFrase(frase(q.q, q.w), "v5ok"); G.bien(1, px(hc), py(0) + T); hechos++; if (hechos % 4 === 0) pantalla(); G.tras(1200, ronda); }
          else { G.mal({ m: q.mal, b: q.w, p: "" }, px(hc), py(0) + T); mk.ponFrase(`Esa va con ${escH(q.l)}: ${frase(q.q, q.w)}`, "v5mal"); if (G.acabado) return; G.tras(2300, ronda); }
        }
      }
      jug = { c, r }; G.mueve(goma, px(c), py(r));
    };
    G.botones(["Recolocar las letras"], () => { if (!bloqueo && d) coloca(); });
    z.addEventListener("pointerdown", (ev) => { p0 = G.xy(ev); });
    z.addEventListener("pointerup", (ev) => {
      if (!p0) return; const p = G.xy(ev); let dx = p.x - p0.x, dy = p.y - p0.y; p0 = null;
      if (Math.hypot(dx, dy) < 22) { dx = p.x - (px(jug.c) + T / 2); dy = p.y - (py(jug.r) + T / 2); if (Math.hypot(dx, dy) < T / 2) return; }
      if (Math.abs(dx) > Math.abs(dy)) mueve(Math.sign(dx), 0); else mueve(0, Math.sign(dy));
    });
    G.teclas({ ArrowLeft: () => mueve(-1, 0), ArrowRight: () => mueve(1, 0), ArrowUp: () => mueve(0, -1), ArrowDown: () => mueve(0, 1) });
    pantalla(); ronda();
  };

  // La cadena: una fila de palabras avanza por un camino en zigzag hacia la papelera. Abajo sale una clase de palabra
  // (aguda, llana o esdrújula): se toca una palabra de esa clase y sale de la cadena.
  const cadenaRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, YS = [34, 142, 250], X0 = 52, X1 = W - 52, L = X1 - X0, DV = 108, TOT = 3 * L + 2 * DV, GAP = 100, TIPOS = ["aguda", "llana", "esdrújula"], COLT = { aguda: "#ffe600", llana: "#58c7ff", "esdrújula": "#ff9ecb" }; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = ""; z.style.touchAction = "none";
    let pant = 0, hechos = 0, items = [], tipo = null, cnt = 0, vuelve = 0, vol = null;
    YS.forEach((y) => { const v = G.spr("", "j5via", X0 - 20, y + 8); v.style.width = L + 40 + "px"; v.style.height = "20px"; });
    [[X1 + 10, YS[0]], [X0 - 30, YS[1]]].forEach(([x, y]) => { const v = G.spr("", "j5via", x, y + 8); v.style.width = "20px"; v.style.height = DV + 20 + "px"; });
    G.spr("", "j5fin", X1 + 4, YS[2] - 6);
    const bolsa = G.spr("", "j5bolsa", 0, H - 62);
    const pos = (u) => { u = clamp(u, 0, TOT); if (u < L) return [X0 + u, YS[0]]; u -= L; if (u < DV) return [X1, YS[0] + u]; u -= DV; if (u < L) return [X1 - u, YS[1]]; u -= L; if (u < DV) return [X0, YS[1] + u]; u -= DV; return [X0 + u, YS[2]]; };
    const elige = () => { tipo = items.length ? pick(items).d.tipo : null; bolsa.textContent = tipo || ""; bolsa.style.background = tipo ? COLT[tipo] : "#fff"; bolsa.style.visibility = tipo ? "" : "hidden"; bolsa.w = bolsa.offsetWidth; G.mueve(bolsa, W / 2 - bolsa.w / 2, H - 62); if (!vuelve) pinta(); };
    const pinta = () => mk.ponFrase(tipo ? `Toca una palabra <b>${tipo}</b>` : "Toca una palabra de la clase que sale abajo");
    const mete = (u) => { let d = tp(); for (let q = 0; q < 60 && (d.w.length > 8 || d.w.length < 3 || items.some((o) => o.d.w === d.w)); q++) d = tp(); const s = G.spr(d.w, "j5pal"); s.style.background = "#fff"; s.style.cursor = "pointer"; const o = { s, d, u }; s.addEventListener("pointerdown", (ev) => { ev.stopPropagation(); toca(o); }); items.push(o); };
    const pantalla = () => { pant++; mk.ponPantalla(pant); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H - 130, "jtgrande"); };
    const toca = (o) => {
      if (G.acabado || !tipo || vol || !items.includes(o)) return; const t = tipo, s = G.spr("", "j5tiro", W / 2 - 12, H - 60); s.style.background = COLT[t]; vol = { s, o, t, k: 0, x0: W / 2 - 12, y0: H - 60 }; sonido(600, 0.04, "square");
    };
    pantalla(); for (let k = 3; k >= 0; k--) mete(k * GAP + 20); elige();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; pinta(); }
      const v = 13 + pant * 2.2;
      // la última empuja; las de delante solo avanzan cuando las alcanza la de detrás
      const cola = items[items.length - 1]; if (cola) cola.u += v * dt; for (let i = items.length - 2; i >= 0; i--) items[i].u = Math.max(items[i].u, items[i + 1].u + GAP);
      if (!cola || cola.u >= GAP) mete(cola ? cola.u - GAP : 0);
      const cab = items[0];
      if (cab && cab.u >= TOT) { items.shift(); G.quita(cab.s, "jmalq"); if (vol && vol.o === cab) { vol.s.remove(); vol = null; } G.mal({ m: "", b: cab.d.w, p: `Llegó a la papelera. ${xTipo(cab.d)}` }, X1 - 80, YS[2] - 40); mk.ponFrase(`A la papelera: <b>${escH(cab.d.w)}</b> es ${cab.d.tipo}`, "v5mal"); vuelve = G.t + 2.2; if (G.acabado) return; }
      for (const o of items) { const [x, y] = pos(o.u); G.mueve(o.s, clamp(x - o.s.w / 2, 2, W - o.s.w - 2), y); }
      if (tipo && !items.some((o) => o.d.tipo === tipo)) elige(); if (!tipo && items.length) elige();
      if (vol) {
        vol.k = Math.min(1, vol.k + dt / 0.18); const o = vol.o; G.mueve(vol.s, vol.x0 + (o.s.x + o.s.w / 2 - 12 - vol.x0) * vol.k, vol.y0 + (o.s.y + 4 - vol.y0) * vol.k);
        if (vol.k >= 1) {
          const t = vol.t; vol.s.remove(); vol = null;
          if (o.d.tipo === t) { items.splice(items.indexOf(o), 1); o.s.classList.add("j5ok"); G.quita(o.s); G.bien(1, o.s.x, o.s.y - 24); hechos++; if (hechos % 8 === 0) pantalla(); tipo = null; elige(); }
          else { G.mal({ m: "", b: o.d.w, p: xTipo(o.d) }, o.s.x, o.s.y - 24); mk.ponFrase(`<b>${escH(o.d.w)}</b> es ${o.d.tipo}, no ${t}`, "v5mal"); vuelve = G.t + 2.4; if (G.acabado) return; }
        }
      }
    });
  };

  // La pluma viajera, versiones de acción: disparo continuo contra oleadas de faltas. Cada falta alcanzada queda corregida.
  // op.amigas: proporción de palabras bien escritas que no hay que tocar. op.jefe: una falta gigante cierra cada pantalla.
  // op.relieve: techo y suelo de libros que no se pueden rozar, faltas posadas en el suelo y gotas que caen solas.
  const FMS = [["BV", "b y v"], ["H", "la hache"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"]];
  const oleadasRun = (op = {}) => (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, CW = 26; z.classList.add("jcolor", "f-cuadricula"); G.ctl.innerHTML = ""; z.style.touchAction = "none";
    let px = 50, py = H / 2, tx = 50, ty = H / 2, dedo = null, enes = [], balas = [], malas = [], premios = [], bombas = [], pant = 0, bajas = 0, bajasP = 0, accT = 0, accO = 1.2, accB = 0, accJ = 0, fondo = 0, arma = 1, inm = 0, jefe = null, base = "", vuelve = 0, cnt = 0, fam = "BV", off = 0, meseta = 0;
    const NC = Math.ceil(W / CW) + 2, top = [], bot = [], eTop = [], eBot = [];
    if (op.relieve) for (let i = 0; i < NC; i++) { top.push(14); bot.push(20); eTop.push(G.spr("", "j5terr", 0, 0)); eBot.push(G.spr("", "j5terr", 0, 0)); }
    const pluma = G.spr("", "m3arma a-pluma", px - 16, py - 38); pluma.style.setProperty("--tinta", "#1b2a6b"); pluma.rot = 90;
    const franja = (html, cls, seg) => { mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; };
    const vel = () => 62 + pant * 7;
    const pantalla = () => { pant++; bajasP = 0; fam = FMS[(pant - 1) % FMS.length][0]; mk.ponPantalla(pant); base = `${mayus(FMS[(pant - 1) % FMS.length][1])}: ${op.amigas ? "dispara solo a las faltas" : "corrige a tinta todas las faltas"}`; franja(base); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const palabra = (bien, min = 0) => { let d = bm(fam); for (let q = 0; q < 80 && (d.bien !== bien || d.txt.length > 9 || d.txt.length < min || enes.some((o) => o.d.w === d.w)); q++) d = bm(fam); return d; };
    const pon = (bien, x, y, mov, fase = 0) => { const d = palabra(bien), s = G.spr(d.txt, "j5pal j5ene"); s.style.background = NOTAS[cnt++ % NOTAS.length]; const o = { s, d, y0: clamp(y, op.relieve ? 118 : 6, H - s.h - (op.relieve ? 130 : 6)), mov, fase, t: 0, hp: 1 }; G.mueve(s, x, o.y0); enes.push(o); return o; };
    const oleada = () => {
      const n = Math.min(6, 3 + Math.floor(pant / 2)), forma = pick(["fila", "uve", "onda", "picado"]), yc = 60 + rnd(Math.max(1, H - 150)), b = () => !!op.amigas && Math.random() < op.amigas;
      for (let i = 0; i < n; i++) {
        if (forma === "fila") pon(b(), W + 10 + i * 96, yc, "recto");
        else if (forma === "uve") pon(b(), W + 10 + Math.abs(i - (n - 1) / 2) * 56, H / 2 - 14 + (i - (n - 1) / 2) * (op.relieve ? 30 : 50), "recto");
        else if (forma === "onda") pon(b(), W + 10 + i * 92, H / 2 - 14, "onda", i * 0.7);
        else pon(b(), W + 10 + i * 70, 20 + rnd(Math.max(1, H - 70)), "picado");
      }
    };
    const corrige = (o, n = 1) => { o.s.textContent = o.d.w; o.s.classList.add("j5ok"); const s = o.s; G.tras(380, () => G.quita(s)); setTimeout(() => s.isConnected && G.acabado && s.remove(), 900); G.bien(n, clamp(s.x, 4, W - 40), clamp(s.y - 22, 4, H - 30)); bajas++; bajasP++; if (bajas % 9 === 0 && arma < 3) premios.push(G.spr("+", "j5premio", clamp(s.x, 60, W - 30), clamp(s.y, 10, H - 40))); };
    const baja = (o) => {
      enes.splice(enes.indexOf(o), 1);
      if (o.d.bien) { G.quita(o.s, "jmalq"); G.mal({ m: "", b: o.d.w, p: `Disparaste a una bien escrita. ${regla(o.d.c)}` }, clamp(o.s.x, 4, W - 60), o.s.y - 22); franja(`<b>${escH(o.d.w)}</b> estaba bien escrita`, "v5mal", 2); return; }
      corrige(o);
      if (op.jefe ? false : bajasP >= 18) pantalla();
    };
    const choque = (txt) => { inm = 1.6; if (arma > 1) arma--; G.golpe(clamp(px - 10, 4, W - 80), clamp(py - 46, 4, H - 40), txt); pluma.classList.add("jtocado"); setTimeout(() => pluma.classList.remove("jtocado"), 500); };
    const bala = (dy, vy) => { const s = G.spr("", "j5bala", px + 36, py - 2 + dy); s.vy = vy; balas.push(s); };
    z.addEventListener("pointerdown", (e) => { const p = G.xy(e); dedo = { x: p.x, y: p.y, tx, ty }; try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (!dedo) return; const p = G.xy(e); tx = clamp(dedo.tx + (p.x - dedo.x) * 1.2, 34, W * 0.62); ty = clamp(dedo.ty + (p.y - dedo.y) * 1.25, 16, H - 16); });
    z.addEventListener("pointerup", () => { dedo = null; }); z.addEventListener("pointercancel", () => { dedo = null; });
    G.teclas({ ArrowUp: () => (ty = clamp(ty - 40, 16, H - 16)), ArrowDown: () => (ty = clamp(ty + 40, 16, H - 16)), ArrowLeft: () => (tx = clamp(tx - 40, 34, W * 0.62)), ArrowRight: () => (tx = clamp(tx + 40, 34, W * 0.62)) });
    pantalla();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; mk.ponFrase(base); }
      const v = vel(); fondo += v * dt; z.style.backgroundPositionX = -fondo + "px"; if (inm > 0) inm -= dt;
      let d = tx - px; px += Math.sign(d) * Math.min(Math.abs(d), 700 * dt); d = ty - py; py += Math.sign(d) * Math.min(Math.abs(d), 700 * dt); G.mueve(pluma, px - 16, py - 38);
      // relieve: columnas de libros que pasan; a veces una meseta con una falta posada
      if (op.relieve) {
        off += v * dt;
        while (off >= CW) {
          off -= CW; top.shift(); bot.shift(); const ut = top[top.length - 1], ub = bot[bot.length - 1];
          if (meseta > 0) { meseta--; top.push(ut); bot.push(ub); }
          else { top.push(clamp(ut + (rnd(3) - 1) * 16, 8, 104)); bot.push(clamp(ub + (rnd(3) - 1) * 16, 14, 116)); if (Math.random() < 0.16) { meseta = 5; const o = pon(false, W + CW, 0, "suelo"); o.y0 = H - bot[bot.length - 1] - o.s.h; G.mueve(o.s, (NC - 1) * CW - off, o.y0); } }
        }
        for (let i = 0; i < NC; i++) { eTop[i].style.height = top[i] + "px"; G.mueve(eTop[i], i * CW - off, 0); eBot[i].style.height = bot[i] + "px"; G.mueve(eBot[i], i * CW - off, H - bot[i]); }
        const ci = clamp(Math.floor((px + off) / CW), 0, NC - 1);
        if (inm <= 0 && (py - 9 < top[ci] || py + 9 > H - bot[ci])) { choque("¡Rozaste!"); if (G.acabado) return; }
        if (py - 9 < top[ci] || py + 9 > H - bot[ci]) { py = ty = (top[ci] + H - bot[ci]) / 2; if (dedo) { dedo.ty = ty; } }
        accB += dt; if (accB > 0.7) { accB = 0; const s = G.spr("", "j5bomba", px, py + 8); s.vy = 20; bombas.push(s); }
      }
      // disparo continuo
      accT += dt; if (accT > 0.09) { accT = 0; if (arma === 2) { bala(-8, 0); bala(8, 0); } else { bala(0, 0); if (arma === 3) { bala(-6, -110); bala(6, 110); } } if (++cnt % 2) sonido(720, 0.012, "square"); }
      accO += dt; if (accO > Math.max(1.2, (op.relieve ? 3.4 : 2.4) - pant * 0.15) * (jefe ? 1.8 : 1) && enes.length < 16) { accO = 0; oleada(); }
      if (op.jefe && !jefe && bajasP >= 14) { const dj = palabra(false, 6), s = G.spr(`${escH(dj.txt)}<i></i>`, "j5pal j5jefe", W + 10, H / 2 - 30, true); jefe = { s, d: dj, hp: 26 + pant * 6, max: 26 + pant * 6, t: 0 }; franja("¡Falta gigante! Dispárale sin parar", "v5mal", 2.4); }
      for (const o of enes.slice()) {
        o.t += dt; const x = o.s.x - v * (o.mov === "suelo" ? 1 : 1.15) * dt; let y = o.s.y;
        if (o.mov === "onda") y = o.y0 + Math.sin(o.t * 2.3 + o.fase) * (op.relieve ? 40 : 78); else if (o.mov === "picado") y += Math.sign(py - 14 - y) * Math.min(Math.abs(py - 14 - y), 40 * dt);
        G.mueve(o.s, x, clamp(y, 2, H - o.s.h - 2));
        if (x + o.s.w < 0) { enes.splice(enes.indexOf(o), 1); o.s.remove(); if (!o.d.bien && G.combo) { G.combo = 0; G.hud(); } continue; }
        if (inm <= 0 && x < px + 36 && x + o.s.w > px - 30 && o.s.y < py + 10 && o.s.y + o.s.h > py - 10) { enes.splice(enes.indexOf(o), 1); G.quita(o.s, "jpum"); choque("¡Choque!"); if (G.acabado) return; continue; }
        if (!o.d.bien && pant > 1 && x < W - 20 && x > px + 90 && Math.random() < 0.1 * dt) { const s = G.spr("", "j5mala", x - 10, o.s.y + 8), L = Math.hypot(px - x, py - o.s.y) || 1; s.vx = ((px - x) / L) * 150; s.vy = ((py - o.s.y) / L) * 150; malas.push(s); }
      }
      if (jefe) {
        jefe.t += dt; G.mueve(jefe.s, Math.max(W - jefe.s.w - 8, jefe.s.x - 90 * dt), H / 2 - jefe.s.h / 2 + Math.sin(jefe.t * 1.3) * (H / 2 - 70));
        accJ += dt; if (accJ > Math.max(0.9, 1.7 - pant * 0.1) && jefe.s.x < W - 40) { accJ = 0; for (const a of [-0.3, 0, 0.3]) { const s = G.spr("", "j5mala", jefe.s.x - 8, jefe.s.y + jefe.s.h / 2); s.vx = -165 * Math.cos(a); s.vy = 165 * Math.sin(a) + (py - jefe.s.y - jefe.s.h / 2) * 0.35; malas.push(s); } }
        if (inm <= 0 && jefe.s.x < px + 36 && jefe.s.y < py + 10 && jefe.s.y + jefe.s.h > py - 10) { choque("¡Choque!"); if (G.acabado) return; }
      }
      for (const s of balas.slice()) {
        G.mueve(s, s.x + 600 * dt, s.y + s.vy * dt); const fuera = () => { balas.splice(balas.indexOf(s), 1); s.remove(); };
        if (s.x > W || s.y < -6 || s.y > H) { fuera(); continue; }
        if (op.relieve) { const ci = clamp(Math.floor((s.x + off) / CW), 0, NC - 1); if (s.y < top[ci] || s.y > H - bot[ci]) { fuera(); continue; } }
        if (jefe && s.x + 14 > jefe.s.x && s.y + 5 > jefe.s.y && s.y < jefe.s.y + jefe.s.h) {
          fuera(); jefe.hp--; jefe.s.querySelector("i").style.transform = `scaleX(${Math.max(0, jefe.hp / jefe.max)})`;
          if (jefe.hp <= 0) { const j = jefe; jefe = null; j.s.innerHTML = escH(j.d.w); j.s.classList.add("j5ok"); G.tras(900, () => G.quita(j.s)); G.bien(5, W / 2, H / 2 - 60); G.texto("¡Falta gigante corregida!", W / 2 - 110, H / 2 - 20, "jtgrande"); malas.forEach((m) => m.remove()); malas = []; pantalla(); }
          continue;
        }
        const o = enes.find((q) => q.s.x < W - 6 && s.x + 14 > q.s.x && s.x < q.s.x + q.s.w && s.y + 5 > q.s.y && s.y < q.s.y + q.s.h);
        if (o) { fuera(); baja(o); if (G.acabado) return; }
      }
      for (const s of bombas.slice()) {
        s.vy += 520 * dt; G.mueve(s, s.x + 40 * dt, s.y + s.vy * dt); const fuera = () => { bombas.splice(bombas.indexOf(s), 1); s.remove(); };
        const o = enes.find((q) => s.x + 9 > q.s.x && s.x < q.s.x + q.s.w && s.y + 12 > q.s.y && s.y < q.s.y + q.s.h);
        if (o) { fuera(); baja(o); if (G.acabado) return; continue; }
        const ci = clamp(Math.floor((s.x + off) / CW), 0, NC - 1); if (s.y + 12 > H - bot[ci]) fuera();
      }
      for (const s of malas.slice()) {
        G.mueve(s, s.x + s.vx * dt, s.y + s.vy * dt);
        if (s.x < -16 || s.y < -16 || s.y > H + 4) { malas.splice(malas.indexOf(s), 1); s.remove(); continue; }
        if (inm <= 0 && s.x < px + 32 && s.x + 13 > px - 28 && s.y < py + 9 && s.y + 13 > py - 9) { malas.splice(malas.indexOf(s), 1); s.remove(); choque("¡Borrón!"); if (G.acabado) return; }
      }
      for (const s of premios.slice()) {
        G.mueve(s, s.x - 70 * dt, s.y); if (s.x < -30) { premios.splice(premios.indexOf(s), 1); s.remove(); continue; }
        if (s.x < px + 38 && s.x + 28 > px - 30 && s.y < py + 16 && s.y + 28 > py - 16) { premios.splice(premios.indexOf(s), 1); s.remove(); arma = Math.min(3, arma + 1); G.texto(arma === 2 ? "¡Tinta doble!" : "¡Tinta triple!", clamp(px, 4, W - 130), clamp(py - 50, 4, H - 40), "jtgrande"); sonido(880, 0.15); }
      }
    });
  };

  // Ida y vuelta: el cuaderno da la vuelta (mundo de tres pantallas de ancho). Las faltas bajan a llevarse las palabras bien escritas
  // del renglón de abajo; hay que corregirlas a tiros antes de que salgan por arriba. La pluma vuela en los dos sentidos.
  const vueltaRun = (G) => {
    const mk = marcoJuego(G, 44), { W, H, z } = G, WW = W * 3, SUELO = H - 24; z.classList.add("jcolor", "f-cuadricula"); z.style.touchAction = "none";
    let wx = 0, py = H / 2, ty = H / 2, dir = 1, sxp = W * 0.32, dedo = null, amigas = [], enes = [], balas = [], pant = 0, bajas = 0, accT = 0, accE = 1.5, accR = 0, inm = 0, base = "", vuelve = 0, cnt = 0, fam = "BV", fondo = 0;
    G.spr("", "j5suelo", 0, SUELO); const radar = G.spr("", "j5radar", 0, 3);
    const pluma = G.spr("", "m3arma a-pluma", 0, 0); pluma.style.setProperty("--tinta", "#1b2a6b"); pluma.rot = 90;
    const rel = (x) => ((((x - wx) % WW) + WW * 1.5) % WW) - WW / 2, sx = (x) => sxp + rel(x);
    const franja = (html, cls, seg) => { mk.ponFrase(html, cls); vuelve = seg ? G.t + seg : 0; };
    const palabra = (bien) => { let d = bm(fam); for (let q = 0; q < 80 && (d.bien !== bien || d.txt.length > 9 || amigas.concat(enes).some((o) => o.d.w === d.w)); q++) d = bm(fam); return d; };
    const amiga = (x) => { const d = palabra(true), s = G.spr(d.txt, "j5pal j5ene j5amiga"); s.style.background = "#fff"; amigas.push({ s, d, x, y: SUELO - s.h, estado: "suelo" }); };
    const pantalla = () => { pant++; fam = FMS[(pant - 1) % FMS.length][0]; mk.ponPantalla(pant); base = `${mayus(FMS[(pant - 1) % FMS.length][1])}: que las faltas no se lleven nada`; franja(base); amigas.filter((a) => a.estado === "suelo").forEach((a) => a.s.remove()); amigas = amigas.filter((a) => a.estado !== "suelo"); for (let k = 0; k < 5; k++) amiga((k * WW) / 5 + 60 + rnd(60)); if (pant > 1) G.texto(`Pantalla ${pant}`, W / 2 - 60, H / 2 - 30, "jtgrande"); };
    const gira = () => { dir = -dir; sonido(400, 0.04); };
    const choque = () => { inm = 1.6; G.golpe(clamp(sxp - 10, 4, W - 80), clamp(py - 46, 4, H - 40), "¡Choque!"); pluma.classList.add("jtocado"); setTimeout(() => pluma.classList.remove("jtocado"), 500); };
    G.botones(["Dar la vuelta"], gira);
    z.addEventListener("pointerdown", (e) => { const p = G.xy(e); dedo = { x: p.x, y: p.y, ty }; try { z.setPointerCapture(e.pointerId); } catch {} });
    z.addEventListener("pointermove", (e) => { if (!dedo) return; const p = G.xy(e); ty = clamp(dedo.ty + (p.y - dedo.y) * 1.25, 30, SUELO - 14); const dx = p.x - dedo.x; if (dx > 34) { if (dir < 0) gira(); dedo.x = p.x - 34; } else if (dx < -34) { if (dir > 0) gira(); dedo.x = p.x + 34; } });
    z.addEventListener("pointerup", () => { dedo = null; }); z.addEventListener("pointercancel", () => { dedo = null; });
    G.teclas({ ArrowUp: () => (ty = clamp(ty - 40, 30, SUELO - 14)), ArrowDown: () => (ty = clamp(ty + 40, 30, SUELO - 14)), ArrowLeft: () => { if (dir > 0) gira(); }, ArrowRight: () => { if (dir < 0) gira(); }, " ": gira });
    pantalla();
    G.loop((dt) => {
      if (vuelve && G.t > vuelve) { vuelve = 0; mk.ponFrase(base); }
      if (inm > 0) inm -= dt; const v = 150 + pant * 8; wx = (wx + dir * v * dt + WW) % WW; fondo += dir * v * dt; z.style.backgroundPositionX = -fondo + "px";
      const obj = dir > 0 ? W * 0.32 : W * 0.68; sxp += Math.sign(obj - sxp) * Math.min(Math.abs(obj - sxp), 260 * dt);
      const d = ty - py; py += Math.sign(d) * Math.min(Math.abs(d), 700 * dt); pluma.rot = dir > 0 ? 90 : -90; G.mueve(pluma, sxp - 16, py - 38);
      accT += dt; if (accT > 0.09) { accT = 0; const s = G.spr("", "j5bala", 0, py - 2); s.wx = wx + dir * 36; s.dir = dir; s.vida = 0.55; balas.push(s); sonido(720, 0.012, "square"); }
      accE += dt; if (accE > Math.max(1, 2.5 - pant * 0.18) && enes.length < 4 + pant) {
        accE = 0; const dd = palabra(false), s = G.spr(dd.txt, "j5pal j5ene"); s.style.background = NOTAS[cnt++ % NOTAS.length];
        const libres = amigas.filter((a) => a.estado === "suelo" && !enes.some((o) => o.obj === a)), a = libres.length && Math.random() < 0.8 ? pick(libres) : null;
        enes.push({ s, d: dd, x: a ? a.x + rnd(80) - 40 : wx + (Math.random() < 0.5 ? -1 : 1) * (W * 0.7 + rnd(W)), y: 18, obj: a, estado: a ? "baja" : "caza" });
      }
      for (const o of enes.slice()) {
        if (o.estado === "baja") { if (o.obj.estado !== "suelo") { o.estado = "caza"; o.obj = null; } else { o.x += Math.sign(rel(o.obj.x) - rel(o.x)) * Math.min(Math.abs(rel(o.obj.x) - rel(o.x)), 40 * dt); o.y += (46 + pant * 4) * dt; if (o.y + o.s.h >= o.obj.y) { o.estado = "sube"; o.obj.estado = "llevada"; } } }
        else if (o.estado === "sube") {
          o.y -= (30 + pant * 3) * dt; o.obj.x = o.x; o.obj.y = o.y + o.s.h;
          if (o.y < -o.s.h - o.obj.s.h) { const a = o.obj; enes.splice(enes.indexOf(o), 1); o.s.remove(); amigas.splice(amigas.indexOf(a), 1); a.s.remove(); G.mal({ m: "", b: a.d.w, p: "Se la llevó una falta." }, W / 2 - 20, 40); franja(`Se han llevado <b>${escH(a.d.w)}</b>`, "v5mal", 2.2); if (G.acabado) return; amiga((wx + WW / 2 + rnd(W)) % WW); continue; }
        } else { const dxr = rel(wx) - rel(o.x); o.x = (o.x + Math.sign(dxr) * 46 * dt + WW) % WW; o.y += Math.sign(py - 14 - o.y) * Math.min(Math.abs(py - 14 - o.y), 40 * dt); }
        const x = sx(o.x) - o.s.w / 2; G.mueve(o.s, x, o.y); o.s.style.visibility = x > -o.s.w && x < W ? "" : "hidden";
        if (inm <= 0 && x < sxp + 34 && x + o.s.w > sxp - 34 && o.y < py + 10 && o.y + o.s.h > py - 10) { if (o.obj && o.obj.estado === "llevada") o.obj.estado = "cae"; enes.splice(enes.indexOf(o), 1); G.quita(o.s, "jpum"); choque(); if (G.acabado) return; }
      }
      for (const a of amigas) { if (a.estado === "cae") { a.y += 220 * dt; if (a.y >= SUELO - a.s.h) { a.y = SUELO - a.s.h; a.estado = "suelo"; } } const x = sx(a.x) - a.s.w / 2; G.mueve(a.s, x, a.y); a.s.style.visibility = x > -a.s.w && x < W ? "" : "hidden"; }
      for (const s of balas.slice()) {
        s.wx += s.dir * 620 * dt; s.vida -= dt; const x = sx(s.wx); G.mueve(s, x, s.y); const fuera = () => { balas.splice(balas.indexOf(s), 1); s.remove(); };
        if (s.vida <= 0 || x < -14 || x > W) { fuera(); continue; }
        const o = enes.find((q) => x + 14 > q.s.x && x < q.s.x + q.s.w && s.y + 5 > q.s.y && s.y < q.s.y + q.s.h);
        if (!o) continue; fuera(); enes.splice(enes.indexOf(o), 1); if (o.obj && o.obj.estado === "llevada") { o.obj.estado = "cae"; G.texto("¡Salvada!", clamp(o.s.x, 4, W - 80), clamp(o.y + 30, 4, H - 40)); }
        o.s.textContent = o.d.w; o.s.classList.add("j5ok"); const e = o.s; G.tras(380, () => G.quita(e)); G.bien(o.estado === "sube" ? 2 : 1, clamp(e.x, 4, W - 40), clamp(o.y - 22, 4, H - 30)); bajas++; if (bajas % 12 === 0) pantalla();
      }
      accR += dt; if (accR > 0.15) { accR = 0; const rw = radar.clientWidth, pt = (x, c) => `<i style="left:${(((x % WW) + WW) % WW) / WW * (rw - 6)}px;background:${c}"></i>`; radar.innerHTML = amigas.map((a) => pt(a.x, "#2ea043")).join("") + enes.map((o) => pt(o.x, "#e02020")).join("") + pt(wx, "#111"); }
    });
  };

  return [
    {
      id: "ruta6", nuevo: 4, color: true, f: "2026-12-12zg", h: "15:31", vidas: 3, alto: 440, n: "La pluma viajera: ida y vuelta", mec: "Vuelo lateral en los dos sentidos, defendiendo", tema: "b y v, la hache, las tildes, g y j, ll e y",
      dif: [["ruta2", "Aquí vuelas en los dos sentidos y defiendes palabras; allí solo avanzas y corriges todo lo que viene."], ["ruta5", "Aquí el peligro es que se lleven las palabras; allí, rozar el relieve."]],
      desc: "El clásico de defender a los tuyos volando a izquierda y derecha. En el renglón de abajo hay palabras bien escritas, con borde verde. Las faltas bajan del cielo, agarran una y se la llevan hacia arriba. La pluma dispara sola: corrige a la falta antes de que salga por arriba y la palabra cae de vuelta a su sitio. El cuaderno da la vuelta: si sigues en un sentido, vuelves al principio.",
      partes: [["La pluma", "Dispara sola hacia donde mira. Sube y baja al arrastrar el dedo; si lo arrastras hacia el otro lado, se da la vuelta."], ["El botón «Dar la vuelta»", "Cambia el sentido del vuelo. Hace lo mismo que arrastrar hacia el otro lado."], ["La barra de arriba", "El mapa de todo el cuaderno: puntos verdes para las palabras, rojos para las faltas y negro para ti."], ["Las palabras de borde verde", "Están bien escritas. Hay que evitar que se las lleven."], ["Cuidado", "Pierdes una vida si una falta se lleva una palabra por arriba o si chocas con una falta."]],
      ej: "En el mapa ves un punto rojo encima de uno verde, a tu izquierda: das la vuelta, llegas y corriges «ambre» mientras sube con «hielo». Queda «hambre» y «hielo» cae a su renglón.",
      novedad: "Vuelo en los dos sentidos con mapa: las faltas se llevan las palabras y hay que rescatarlas.",
      run: vueltaRun,
    },
    {
      id: "ruta5", nuevo: 4, color: true, f: "2026-12-12zf", h: "15:31", vidas: 3, alto: 440, n: "La pluma viajera: con relieve", mec: "Vuelo lateral con relieve y gotas que caen", tema: "b y v, la hache, las tildes, g y j, ll e y",
      dif: [["ruta2", "Aquí hay techo y suelo de libros que no puedes rozar, y faltas posadas en el suelo; allí el cuaderno está despejado."], ["ruta4", "Aquí el peligro es el relieve; allí, la falta gigante."]],
      desc: "El clásico de volar entre montañas. Arriba y abajo hay pilas de libros que suben y bajan: no se pueden rozar. La pluma dispara sola hacia delante y, además, suelta gotas de tinta que caen. Las faltas vienen por el aire y también están posadas en el suelo: a esas se llega con las gotas o volando bajo.",
      partes: [["La pluma", "Dispara sola, sin parar. Se mueve arriba, abajo, adelante y atrás cuando arrastras el dedo por cualquier parte del juego."], ["Las faltas", "Vienen en oleadas: en fila, en uve, en onda o a por ti. Al alcanzarlas quedan corregidas y se ve la palabra bien escrita."], ["El círculo amarillo «+»", "Sale cada nueve faltas corregidas. Cógelo para tener tinta doble y luego triple. Un golpe te quita un nivel."], ["Las bolas rojas", "Borrones que te lanzan las faltas desde la segunda pantalla."], ["Las pilas de libros", "El techo y el suelo. Si los rozas, pierdes una vida y la pluma vuelve al centro del hueco."], ["Las gotas", "Caen solas desde la pluma. Sirven para corregir las faltas posadas en el suelo."], ["Cuidado", "Pierdes una vida si rozas los libros, si chocas con una falta o si te da un borrón."]],
      ej: "Sobre una pila baja está posada «bentana»: pasas por encima, le cae una gota y queda «ventana».",
      novedad: "Con relieve: techo y suelo de libros, faltas posadas y gotas que caen.",
      run: oleadasRun({ relieve: true }),
    },
    {
      id: "ruta4", nuevo: 4, color: true, f: "2026-12-12ze", h: "15:31", vidas: 3, alto: 440, n: "La pluma viajera: con jefe", mec: "Vuelo lateral con oleadas y jefe final", tema: "b y v, la hache, las tildes, g y j, ll e y",
      dif: [["ruta2", "Aquí cada pantalla acaba con una falta gigante que aguanta muchos disparos; allí la pantalla cambia sola."], ["ruta3", "Aquí todo lo que viene son faltas; allí hay palabras bien escritas que no se tocan."]],
      desc: "Oleadas de faltas y, al final de cada pantalla, una falta gigante. Sube y baja por la derecha, lanza borrones de tres en tres y aguanta muchos disparos: la barra negra que lleva debajo dice cuánto le queda. Cuando cae, queda corregida y pasas de pantalla.",
      partes: [["La pluma", "Dispara sola, sin parar. Se mueve arriba, abajo, adelante y atrás cuando arrastras el dedo por cualquier parte del juego."], ["Las faltas", "Vienen en oleadas: en fila, en uve, en onda o a por ti. Al alcanzarlas quedan corregidas y se ve la palabra bien escrita."], ["El círculo amarillo «+»", "Sale cada nueve faltas corregidas. Cógelo para tener tinta doble y luego triple. Un golpe te quita un nivel."], ["Las bolas rojas", "Borrones que te lanzan las faltas desde la segunda pantalla."], ["La falta gigante", "Sale cuando has corregido catorce faltas de la pantalla. Vale cinco puntos."], ["Cuidado", "Pierdes una vida si chocas con una falta o si te da un borrón."]],
      ej: "Tras las oleadas entra «extrangero» en grande. Le disparas esquivando sus borrones hasta vaciar la barra: queda «extranjero».",
      novedad: "Con jefe: una falta gigante cierra cada pantalla.",
      run: oleadasRun({ jefe: true }),
    },
    {
      id: "ruta3", nuevo: 4, color: true, f: "2026-12-12zd", h: "15:31", vidas: 3, alto: 440, n: "La pluma viajera: faltas y palabras", mec: "Vuelo lateral con oleadas mezcladas", tema: "b y v, la hache, las tildes, g y j, ll e y",
      dif: [["ruta2", "Aquí una de cada cuatro palabras está bien escrita y no hay que tocarla; allí todas son faltas."], ["ruta4", "Aquí hay que leer antes de disparar; allí se dispara a todo y hay jefe."]],
      desc: "Las mismas oleadas, pero mezcladas: tres de cada cuatro palabras son faltas y una está bien escrita. Como la pluma dispara sola, a las bien escritas hay que apartarse para no darles. Obliga a leer en plena acción.",
      partes: [["La pluma", "Dispara sola, sin parar. Se mueve arriba, abajo, adelante y atrás cuando arrastras el dedo por cualquier parte del juego."], ["Las faltas", "Vienen en oleadas: en fila, en uve, en onda o a por ti. Al alcanzarlas quedan corregidas y se ve la palabra bien escrita."], ["El círculo amarillo «+»", "Sale cada nueve faltas corregidas. Cógelo para tener tinta doble y luego triple. Un golpe te quita un nivel."], ["Las bolas rojas", "Borrones que te lanzan las faltas desde la segunda pantalla."], ["Las palabras bien escritas", "Vienen mezcladas con las faltas y tienen el mismo aspecto. No hay que dispararles ni chocar con ellas."], ["Cuidado", "Pierdes una vida si disparas a una palabra bien escrita, si chocas o si te da un borrón."]],
      ej: "Viene una fila: «avrigo», «viento», «travajo». Corriges la primera, te apartas de «viento» y vuelves a por la tercera.",
      novedad: "Oleadas mezcladas: hay palabras bien escritas a las que no se dispara.",
      run: oleadasRun({ amigas: 0.25 }),
    },
    {
      id: "ruta2", nuevo: 4, color: true, f: "2026-12-12zc", h: "15:31", vidas: 3, alto: 440, n: "La pluma viajera: lluvia de faltas", mec: "Vuelo lateral con disparo continuo y oleadas", tema: "b y v, la hache, las tildes, g y j, ll e y",
      dif: [["ruta1", "Aquí la pluma dispara sola y sin parar contra oleadas de faltas; allí eliges la letra que falta y disparas una a una."], ["ruta3", "Aquí todo lo que viene son faltas; allí hay palabras bien escritas que no se tocan."]],
      desc: "Acción pura: la pluma avanza hacia la derecha disparando tinta sin parar y las faltas vienen en oleadas. Todo lo que viene está mal escrito: dale a todo. Cada falta alcanzada queda corregida y deja ver, un instante, la palabra bien escrita. Solo hay que no chocar y esquivar los borrones.",
      partes: [["La pluma", "Dispara sola, sin parar. Se mueve arriba, abajo, adelante y atrás cuando arrastras el dedo por cualquier parte del juego."], ["Las faltas", "Vienen en oleadas: en fila, en uve, en onda o a por ti. Al alcanzarlas quedan corregidas y se ve la palabra bien escrita."], ["El círculo amarillo «+»", "Sale cada nueve faltas corregidas. Cógelo para tener tinta doble y luego triple. Un golpe te quita un nivel."], ["Las bolas rojas", "Borrones que te lanzan las faltas desde la segunda pantalla."], ["Cuidado", "Pierdes una vida si chocas con una falta o si te da un borrón. Si una falta se escapa por la izquierda, pierdes la racha."]],
      ej: "Viene una uve de cinco faltas: «biaje», «avrazo», «livro»… Barres de arriba abajo y van quedando «viaje», «abrazo», «libro».",
      novedad: "Disparo continuo y oleadas: todo son faltas y todas se corrigen a tiros.",
      run: oleadasRun(),
    },
    {
      id: "ruta1", nuevo: 4, color: true, f: "2026-12-12t", h: "14:42", vidas: 3, alto: 440, n: "La pluma viajera", mec: "Vuelo lateral con disparo", tema: "b y v, g y j, ll e y: la palabra dentro de su frase",
      desc: "El clásico de la nave que avanza hacia la derecha. Tu pluma vuela sobre el cuaderno y las palabras vienen de frente, cada una con un hueco. Arrastra el dedo por cualquier parte del juego para subir o bajar la pluma, ponte a la altura de una palabra y pulsa abajo la letra que le falta: la pluma la dispara y la palabra queda completa. Aquí no se destruye nada: se escribe.",
      partes: [["La pluma", "Sube y baja cuando arrastras el dedo por cualquier parte del juego. No hace falta tocarla."], ["Los dos botones", "Cada uno dispara una letra hacia la derecha. Cambian con la pantalla: b y v, g y j, ll e y."], ["Las notas que vienen", "Palabras con un hueco. La que va más adelantada lleva un borde más grueso."], ["La franja de arriba", "La frase de la palabra más adelantada, con un hueco."], ["Los borrones", "Manchas de tinta que salen desde la segunda pantalla y van a por la pluma. Hay que esquivarlas."], ["Cuidado", "Pierdes una vida si disparas la letra equivocada, si una palabra se escapa por la izquierda sin su letra o si te da un borrón."]],
      ej: "Franja: «Me puse el ___.». Viene la nota «a_rigo»: te pones a su altura y pulsas la b. Queda «abrigo».",
      novedad: "Juego nuevo: vuelo lateral hacia la derecha, con disparo de la letra que falta.",
      dif: [["ruta2", "Aquí eliges la letra que falta y disparas una a una; allí la pluma dispara sola contra oleadas de faltas."]],
      run: rutaRun,
    },
    {
      id: "peloteo1", nuevo: 4, color: true, f: "2026-12-12u", h: "14:49", vidas: 3, alto: 440, n: "Peloteo", mec: "Dos palas y una pelota", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      desc: "El más antiguo de todos: dos palas y una pelota. Arriba juega la máquina con un lápiz; abajo juegas tú con una regla. La pelota lleva una palabra. Si está bien escrita, devuélvela. Si es una falta, aparta la regla y deja que se vaya fuera. Cada vez que el rival devuelve la pelota, la palabra cambia y todo va un poco más rápido.",
      partes: [["La regla", "Tu pala. Va a donde pongas el dedo, toques a la altura que toques."], ["El lápiz de arriba", "El rival. Persigue la pelota, pero no siempre llega: si se le escapa, son dos puntos."], ["La pelota", "Una palabra que puede estar bien o mal escrita. Cambia cada vez que el rival la devuelve."], ["La franja de arriba", "La frase de la palabra que viene, con un hueco."], ["Cuidado", "Pierdes una vida si devuelves una falta o si dejas pasar una palabra bien escrita."]],
      ej: "Franja: «Abre la ___, por favor.». Baja la pelota «bentana»: apartas la regla y se va fuera. Baja «ventana»: la devuelves.",
      novedad: "Juego nuevo: partido de dos palas contra la máquina.",
      run: peloteoRun,
    },
    {
      id: "aterriza1", nuevo: 4, color: true, f: "2026-12-12v", h: "14:49", vidas: 3, alto: 440, n: "Aterrizaje", mec: "Posarse frenando la caída", tema: "b y v, g y j, ll e y",
      desc: "El clásico de posar la nave sin estrellarla. Una cápsula cae con una letra dentro. Abajo esperan dos palabras con un hueco (tres desde la tercera pantalla): solo a una le falta esa letra. Mientras tocas la pantalla, la cápsula suelta tinta para frenar y se va hacia donde tengas el dedo. Hay que posarla despacio sobre su palabra.",
      partes: [["La cápsula", "Lleva la letra. Está verde cuando cae lo bastante despacio para posarse y roja cuando va demasiado rápido."], ["El dedo", "Mientras tocas, la cápsula frena y se mueve hacia el lado donde está el dedo. No hace falta tocarla."], ["La barra «Tinta»", "Lo que queda para frenar en este descenso. Si se acaba, la cápsula cae sin freno."], ["Las palabras de abajo", "Cada una tiene un hueco. Solo a una le falta la letra de la cápsula."], ["Cuidado", "Pierdes una vida si te posas en la palabra equivocada, si llegas demasiado rápido o si caes fuera de las palabras."]],
      ej: "La cápsula lleva la b. Abajo están «a_rigo» y «_iento»: frenas y te posas en la primera. Queda «abrigo».",
      novedad: "Juego nuevo: aterrizaje con gravedad, freno y tinta limitada.",
      run: aterrizaRun,
    },
    {
      id: "grua1", nuevo: 4, color: true, f: "2026-12-12w", h: "14:49", vidas: 3, alto: 440, n: "La grúa", mec: "Pinza que baja a coger de la cinta", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      desc: "La máquina de la pinza de las ferias. Arriba, la frase con un hueco. Por la cinta de abajo pasan seis notas: tres con la palabra bien escrita y tres con la falta, mezcladas. Lleva la pinza con el dedo y suelta: baja recta, coge lo que tenga debajo y sube. Como la cinta no para, hay que calcular el momento.",
      partes: [["La pinza", "Va a donde pongas el dedo, toques a la altura que toques. Al levantar el dedo, baja."], ["La cinta", "Mueve las notas hacia la izquierda, cada pantalla un poco más rápido."], ["La franja de arriba", "La frase con un hueco: hay que coger la palabra que lo completa, bien escrita."], ["Si la pinza baja en vacío", "No pasa nada: sube y puedes volver a intentarlo mientras queden notas."], ["Cuidado", "Pierdes una vida si coges la falta o si pasan las seis notas sin coger la buena."]],
      ej: "Franja: «Vamos a la ___.». Pasan «plalla», «playa», «plalla»: sueltas la pinza cuando «playa» va a pasar por debajo.",
      novedad: "Juego nuevo: la pinza de feria sobre una cinta en marcha.",
      run: gruaRun,
    },
    {
      id: "mostrador1", nuevo: 4, color: true, f: "2026-12-12x", h: "14:58", vidas: 3, alto: 440, n: "El mostrador", mec: "Servir por carriles", tema: "b y v, g y j, ll e y",
      desc: "El clásico de servir a los clientes que avanzan por las barras. Aquí son palabras con un hueco las que avanzan por cuatro carriles hacia la derecha. A la derecha tienes una letra: toca el carril de una palabra a la que le falte y la letra sale disparada hacia ella. Enseguida te llega otra letra. Ninguna palabra puede llegar al final sin la suya.",
      partes: [["La letra de la derecha", "La que tienes para servir. Siempre le hace falta a alguna de las palabras que hay en pantalla."], ["Los cuatro carriles", "Toca cualquier punto de un carril para mandar la letra por él. Va a la palabra más adelantada de ese carril."], ["Las notas", "Palabras con un hueco que avanzan despacio hacia la derecha."], ["La franja de arriba", "La frase de la última palabra que has completado o fallado."], ["Cuidado", "Pierdes una vida si mandas la letra a una palabra que lleva la otra o si una palabra llega al final sin su letra. Tocar un carril vacío no hace nada."]],
      ej: "Tienes la v. Por el segundo carril avanza «a_rigo» y por el cuarto «_iento»: tocas el cuarto. Queda «viento».",
      novedad: "Juego nuevo: servir la letra por carriles antes de que las palabras lleguen al final.",
      run: mostradorRun,
    },
    {
      id: "escalera1", nuevo: 4, color: true, f: "2026-12-12y", h: "14:58", vidas: 3, alto: 440, n: "La escalera", mec: "Subir pisos esquivando", tema: "b y v, la hache, g y j, ll e y: la palabra dentro de su frase",
      desc: "El clásico de subir pisos por las escaleras mientras ruedan obstáculos. Tu gota de tinta está en un piso con dos escaleras: una lleva la palabra bien escrita y la otra, la falta. Toca una escalera y la gota va hasta ella y sube. La de la falta se rompe a mitad de camino. Por el piso ruedan borrones: se saltan con el botón «Saltar».",
      partes: [["La gota de tinta", "Va a donde toques. Si tocas una escalera, camina hasta ella y sube sola."], ["Las dos escaleras", "Cada una lleva una forma de la palabra. Solo la bien escrita aguanta."], ["El botón «Saltar»", "Salta en el sitio para que el borrón pase por debajo."], ["La franja de arriba", "La frase del piso, con un hueco."], ["Cuidado", "Pierdes una vida si subes por la escalera de la falta o si te da un borrón. Mientras subes, los borrones no te alcanzan."]],
      ej: "Franja: «Tengo mucha ___.». Las escaleras dicen «hambre» y «ambre»: tocas la de «hambre», saltas el borrón que viene y subes.",
      novedad: "Juego nuevo: pisos, escaleras que se rompen y borrones que se saltan.",
      run: escaleraRun,
    },
    {
      id: "ciempies1", nuevo: 4, color: true, f: "2026-12-12z", h: "14:58", vidas: 3, alto: 440, n: "El ciempiés", mec: "Fila que baja renglón a renglón", tema: "las tildes: la palabra dentro de su frase",
      desc: "El clásico del ciempiés que baja en zigzag. Aquí el ciempiés es una palabra: sus letras recorren el cuaderno de izquierda a derecha, renglón a renglón, como cuando se escribe. Le falta la tilde. Arrastra para apuntar con la pluma y, al soltar, lanza la tilde: tiene que caer en la vocal que la lleva.",
      partes: [["La pluma", "Va a donde pongas el dedo, toques a la altura que toques. Al levantar el dedo, lanza una tilde."], ["El ciempiés", "Las letras de una palabra, sin su tilde. La última letra va en rosa, delante."], ["La franja de arriba", "La frase de la palabra, con un hueco."], ["Si la tilde no da en ninguna letra", "No pasa nada: puedes volver a lanzar."], ["Cuidado", "Pierdes una vida si la tilde cae en otra letra o si la palabra llega abajo sin tilde."]],
      ej: "Franja: «El ___ llegó tarde.». Pasan las letras c, a, m, i, o, n: sueltas cuando la o va a pasar por encima de la pluma. Queda «camión».",
      novedad: "Juego nuevo: una palabra que baja renglón a renglón y a la que hay que ponerle la tilde en marcha.",
      run: ciempiesRun,
    },
    {
      id: "empuja1", nuevo: 4, color: true, f: "2026-12-12za", h: "14:58", vidas: 3, alto: 440, n: "Empuja la letra", mec: "Empujar cajas por un tablero", tema: "b y v, g y j, ll e y: la palabra dentro de su frase",
      desc: "El clásico de empujar cajas hasta su sitio. Arriba está la palabra, con una casilla vacía. En el tablero hay dos cajas, cada una con una letra. Mueves la goma casilla a casilla y, al chocar con una caja, la empujas. Hay que meter en el hueco la letra que le falta a la palabra. Sin prisa: aquí se piensa.",
      partes: [["La goma", "Se mueve una casilla cada vez. Desliza el dedo en una dirección, o toca a un lado de la goma, por cualquier parte del tablero."], ["Las dos cajas", "Cada una lleva una letra. Solo se pueden empujar, no tirar de ellas."], ["La palabra de arriba", "Tiene una casilla de rayas: es el hueco. La caja entra empujándola desde abajo."], ["El botón «Recolocar las letras»", "Devuelve las cajas y la goma a su sitio si se han quedado atascadas."], ["Cuidado", "Pierdes una vida si metes en el hueco la letra equivocada."]],
      ej: "Arriba: «via_e». En el tablero, las cajas g y j: llevas la j debajo del hueco y la empujas hacia arriba. Queda «viaje».",
      novedad: "Juego nuevo: tablero de casillas con cajas que se empujan.",
      run: empujaRun,
    },
    {
      id: "cadena1", nuevo: 4, color: true, f: "2026-12-12zb", h: "14:58", vidas: 3, alto: 440, n: "La cadena", mec: "Cadena que avanza hacia el final", tema: "agudas, llanas y esdrújulas",
      desc: "El clásico de la cadena de bolas que avanza por un camino. Aquí la cadena es de palabras y va en zigzag hacia la papelera. Abajo sale una clase de palabra: aguda, llana o esdrújula. Toca en la cadena una palabra de esa clase y sale de ella; las de delante esperan a que las de detrás las alcancen. Ninguna puede llegar a la papelera.",
      partes: [["La etiqueta de abajo", "La clase de palabra que toca ahora. Siempre hay alguna así en la cadena."], ["La cadena", "Palabras bien escritas que avanzan por el camino gris. Toca directamente la que quieras sacar."], ["El hueco que dejas", "Las palabras de delante se paran hasta que las de detrás llegan a ellas: sacar palabras del final da tiempo."], ["La papelera", "El final del camino, abajo a la derecha."], ["Cuidado", "Pierdes una vida si tocas una palabra de otra clase o si una palabra llega a la papelera."]],
      ej: "Abajo pone «esdrújula». En la cadena van «camión», «música» y «mesa»: tocas «música».",
      novedad: "Juego nuevo: cadena de palabras en zigzag; se sacan las de la clase que se pide.",
      run: cadenaRun,
    },
  ];
}
