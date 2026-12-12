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
import { FRASES_CORTAS } from "./frases4.js";

// Juego famoso, año, versiones nuestras y nombre de la familia en la lista.
export const VIRALES5 = [
  ["Scramble y Gradius", "1981 y 1985", ["ruta1"], "La pluma viajera"],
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
  const { sonido, rnd, pick, clamp, escH } = K;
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

  return [
    {
      id: "ruta1", nuevo: 4, color: true, f: "2026-12-12t", h: "14:42", vidas: 3, alto: 440, n: "La pluma viajera", mec: "Vuelo lateral con disparo", tema: "b y v, g y j, ll e y: la palabra dentro de su frase",
      desc: "El clásico de la nave que avanza hacia la derecha. Tu pluma vuela sobre el cuaderno y las palabras vienen de frente, cada una con un hueco. Arrastra el dedo por cualquier parte del juego para subir o bajar la pluma, ponte a la altura de una palabra y pulsa abajo la letra que le falta: la pluma la dispara y la palabra queda completa. Aquí no se destruye nada: se escribe.",
      partes: [["La pluma", "Sube y baja cuando arrastras el dedo por cualquier parte del juego. No hace falta tocarla."], ["Los dos botones", "Cada uno dispara una letra hacia la derecha. Cambian con la pantalla: b y v, g y j, ll e y."], ["Las notas que vienen", "Palabras con un hueco. La que va más adelantada lleva un borde más grueso."], ["La franja de arriba", "La frase de la palabra más adelantada, con un hueco."], ["Los borrones", "Manchas de tinta que salen desde la segunda pantalla y van a por la pluma. Hay que esquivarlas."], ["Cuidado", "Pierdes una vida si disparas la letra equivocada, si una palabra se escapa por la izquierda sin su letra o si te da un borrón."]],
      ej: "Franja: «Me puse el ___.». Viene la nota «a_rigo»: te pones a su altura y pulsas la b. Queda «abrigo».",
      novedad: "Juego nuevo: vuelo lateral hacia la derecha, con disparo de la letra que falta.",
      run: rutaRun,
    },
  ];
}
