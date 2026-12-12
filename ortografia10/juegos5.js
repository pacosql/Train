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
  ["Pong", "1972", ["peloteo1"], "Peloteo"],
  ["Lunar Lander", "1979", ["aterriza1"], "Aterrizaje"],
  ["la grúa de feria", "años ochenta", ["grua1"], "La grúa"],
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

  return [
    {
      id: "ruta1", nuevo: 4, color: true, f: "2026-12-12t", h: "14:42", vidas: 3, alto: 440, n: "La pluma viajera", mec: "Vuelo lateral con disparo", tema: "b y v, g y j, ll e y: la palabra dentro de su frase",
      desc: "El clásico de la nave que avanza hacia la derecha. Tu pluma vuela sobre el cuaderno y las palabras vienen de frente, cada una con un hueco. Arrastra el dedo por cualquier parte del juego para subir o bajar la pluma, ponte a la altura de una palabra y pulsa abajo la letra que le falta: la pluma la dispara y la palabra queda completa. Aquí no se destruye nada: se escribe.",
      partes: [["La pluma", "Sube y baja cuando arrastras el dedo por cualquier parte del juego. No hace falta tocarla."], ["Los dos botones", "Cada uno dispara una letra hacia la derecha. Cambian con la pantalla: b y v, g y j, ll e y."], ["Las notas que vienen", "Palabras con un hueco. La que va más adelantada lleva un borde más grueso."], ["La franja de arriba", "La frase de la palabra más adelantada, con un hueco."], ["Los borrones", "Manchas de tinta que salen desde la segunda pantalla y van a por la pluma. Hay que esquivarlas."], ["Cuidado", "Pierdes una vida si disparas la letra equivocada, si una palabra se escapa por la izquierda sin su letra o si te da un borrón."]],
      ej: "Franja: «Me puse el ___.». Viene la nota «a_rigo»: te pones a su altura y pulsas la b. Queda «abrigo».",
      novedad: "Juego nuevo: vuelo lateral hacia la derecha, con disparo de la letra que falta.",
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
  ];
}
