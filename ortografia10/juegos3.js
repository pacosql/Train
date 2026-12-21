// Ortografía10 — pestaña «Juegos», tanda del 10 de diciembre («virales»).
// Los juegos de esta tanda van en color (excepción decidida por Paco: el
// resto de la app sigue en blanco y negro) y con material de escritura:
// pluma, subrayador, lápiz, goma, tinta, cuaderno, pizarra.
//  - marcianos3: Marcianos rehecho, con 25 versiones que se cambian en marcha.
//  - encaja, rompemuros, salto, lenador, mancha: juegos propios que toman la
//    mecánica (no el nombre ni el aspecto) de grandes juegos adictivos.
// VIRALES es la lista que la pestaña enseña arriba: juego famoso → el nuestro.
import { explicarTilde } from "./silabas.js";

const CSS = `
.jz.jcolor { border-width: 2px; }
.f-rayado { background: linear-gradient(90deg, transparent 0 27px, #f3a3a3 27px 29px, transparent 29px), repeating-linear-gradient(#fff 0 23px, #a9d4f5 23px 24px) !important; }
.f-cuadricula { background: linear-gradient(#bfe0f7 1px, transparent 1px) 0 0 / 18px 18px, linear-gradient(90deg, #bfe0f7 1px, transparent 1px) 0 0 / 18px 18px, #fff !important; }
.f-milimetrado { background: linear-gradient(#f6c9a0 1px, transparent 1px) 0 0 / 12px 12px, linear-gradient(90deg, #f6c9a0 1px, transparent 1px) 0 0 / 12px 12px, #fffaf3 !important; }
.f-folio { background: #fffdf3 !important; }
.f-cielo { background: #e6f5ff !important; }
.f-kraft { background: #dcbf93 !important; }
.f-corcho { background: radial-gradient(#a8763e 1px, transparent 1.5px) 0 0 / 9px 9px, #c99a5f !important; }
.f-pizarra { background: #23463b !important; box-shadow: inset 0 0 0 6px #8a5a2b; }
.f-noche { background: radial-gradient(#fff 0.6px, transparent 1px) 0 0 / 46px 46px, #101a3a !important; }
.m3b { border: 2px solid #111; padding: 5px 9px 6px; font-weight: 700; font-size: 15px; cursor: pointer; color: var(--ct, #111); position: absolute; }
.m3b.jdor { box-shadow: 0 0 0 3px #f5b400; }
.m3b.japuntado { outline: 2px dashed var(--cl, #111); outline-offset: 3px; }
.b-posit { border: 0; box-shadow: 1px 2px 0 rgba(0,0,0,.35); padding: 7px 9px; }
.b-posit.jdor { box-shadow: 0 0 0 3px #f5b400, 1px 2px 0 rgba(0,0,0,.35); }
.b-burbuja { border-radius: 16px !important; }
.b-mancha { border: 0; border-radius: 48% 52% 55% 45% / 55% 45% 58% 42% !important; padding: 9px 13px; }
.b-bicho { border-radius: 14px 14px 6px 6px !important; padding-bottom: 8px; }
.b-bicho::before, .b-bicho::after { content: ""; position: absolute; bottom: -7px; width: 5px; height: 7px; background: #111; border-radius: 0 0 3px 3px; }
.b-bicho::before { left: 8px; } .b-bicho::after { right: 8px; }
.b-bicho.jpaso::before { left: 14px; } .b-bicho.jpaso::after { right: 14px; }
.b-fantasma { border-radius: 16px 16px 0 0 !important; border-bottom: 0; padding-bottom: 10px; }
.b-fantasma::after { content: ""; position: absolute; left: -2px; right: -2px; bottom: -6px; height: 7px; background: radial-gradient(circle at 6px 0, currentColor 0 5px, transparent 5.5px) 0 0 / 12px 7px repeat-x; opacity: .9; }
.b-tipo { border-radius: 2px !important; box-shadow: 3px 3px 0 rgba(0,0,0,.4); letter-spacing: .04em; }
.b-tiza { background: transparent !important; border: 2px dashed #fff; }
.b-etiqueta { border-radius: 4px 12px 12px 4px !important; padding-left: 16px; }
.b-etiqueta::before { content: ""; position: absolute; left: 5px; top: 50%; width: 5px; height: 5px; margin-top: -3px; border-radius: 50% !important; background: var(--cl, #111); }
.m3arma { width: 32px; height: 76px; z-index: 3; filter: drop-shadow(0 0 1px #000) drop-shadow(0 2px 0 rgba(0,0,0,.25)); }
.m3arma.jtocado { animation: jparp .5s steps(4); }
.a-pluma { background: linear-gradient(#111 0 4%, #e2b100 4% 34%, #b8860b 34% 38%, var(--tinta) 38% 100%); clip-path: polygon(50% 0, 88% 26%, 72% 38%, 72% 100%, 28% 100%, 28% 38%, 12% 26%); }
.a-subrayador { background: linear-gradient(var(--tinta) 0 17%, #1d1d1d 17% 32%, var(--tinta) 32% 100%); clip-path: polygon(28% 0, 72% 7%, 72% 17%, 100% 28%, 100% 100%, 0 100%, 0 28%, 28% 17%); }
.a-lapiz { background: linear-gradient(#333 0 8%, #e9c9a0 8% 24%, #f5c400 24% 84%, #c9c9c9 84% 91%, #ee8fa0 91% 100%); clip-path: polygon(50% 0, 82% 24%, 82% 100%, 18% 100%, 18% 24%); }
.a-rotulador { background: linear-gradient(var(--tinta) 0 14%, #f1f1f1 14% 26%, var(--tinta) 26% 100%); clip-path: polygon(42% 0, 58% 0, 66% 14%, 92% 24%, 92% 100%, 8% 100%, 8% 24%, 34% 14%); }
.a-goma { background: linear-gradient(#e23b3b 0 46%, #fff 46% 54%, #2a5bd7 54% 100%); clip-path: polygon(14% 4%, 86% 0, 100% 100%, 0 100%); height: 54px; }
.a-corrector { background: linear-gradient(#1e9e7a 0 26%, #fff 26% 100%); clip-path: polygon(36% 0, 64% 0, 64% 26%, 100% 34%, 100% 100%, 0 100%, 0 34%, 36% 26%); }
.a-tiza { background: var(--tinta); clip-path: polygon(30% 0, 70% 2%, 72% 100%, 28% 100%); }
.a-boli { background: linear-gradient(#b8860b 0 10%, #e8f3ff 10% 78%, var(--tinta) 78% 100%); clip-path: polygon(50% 0, 66% 12%, 66% 100%, 34% 100%, 34% 12%); }
.m3tiro { width: 8px; height: 13px; background: var(--tinta); border: 1px solid var(--cl, #111); border-radius: 50% 50% 50% 50% / 30% 30% 70% 70% !important; z-index: 4; }
.m3bomba { width: 10px; height: 13px; background: var(--cl, #111); border-radius: 50% 50% 50% 50% / 70% 70% 30% 30% !important; }
.m3regla { width: 72px; height: 12px; background: repeating-linear-gradient(90deg, #7a5a14 0 1px, transparent 1px 6px) 0 0 / 100% 6px no-repeat, #ffd84d; border: 1px solid #7a5a14; }
.m3regla.jhp2 { opacity: .7; } .m3regla.jhp1 { opacity: .4; }
.m3estrella { border: 2px solid #111; background: #f5b400; color: #111; padding: 4px 16px; font-weight: 800; font-size: 14px; cursor: pointer; border-radius: 14px !important; }
.m3suelo { height: 3px; background: var(--cl, #111); }
.x-tacha { text-decoration: line-through; text-decoration-color: #e02020; text-decoration-thickness: 3px; opacity: 0; transition: opacity .3s .2s; }
.x-subraya { background-image: linear-gradient(var(--tinta), var(--tinta)) !important; background-repeat: no-repeat !important; animation: m3sub .45s ease forwards; }
@keyframes m3sub { 0% { background-size: 0 100%; } 60% { background-size: 100% 100%; opacity: 1; } 100% { background-size: 100% 100%; opacity: 0; } }
.x-borra { opacity: 0; filter: blur(3px); transition: opacity .4s, filter .4s; }
.x-mancha { animation: m3man .4s ease forwards; }
@keyframes m3man { 40% { border-radius: 50% !important; background: var(--tinta); color: transparent; scale: 1.15; } 100% { border-radius: 50% !important; background: var(--tinta); color: transparent; scale: .1; opacity: 0; } }
.osc { --cl: #fff; }
.m3ctl { display: grid; grid-template-columns: auto 1fr auto; gap: 8px; align-items: center; margin-top: 10px; }
.m3ctl span { text-align: center; font-size: 14px; font-weight: 700; line-height: 1.25; }
.m3ctl .btn, .m3fav { min-height: 44px; padding: 6px 12px; }
.m3fav { width: 100%; margin-top: 8px; } .m3fav.on { background: #000; color: #fff; }
/* juegos nuevos */
.c-ficha { border: 2px solid #111; background: #fff; font-weight: 700; font-size: 15px; padding: 5px 8px; text-align: center; }
.c-pieza { width: 44px; height: 44px; display: grid; place-items: center; background: #ffe600; border: 2px solid #111; font-family: "P10", var(--sans); font-weight: 800; font-size: 24px; z-index: 3; box-shadow: 2px 3px 0 rgba(0,0,0,.25); }
.c-pieza.c-azul { background: #58c7ff; } .c-pieza.c-peq { font-size: 13px; }
.c-bloque { height: 40px; display: grid; place-items: center; background: #ff8a8a; border: 2px solid #111; font-weight: 800; font-size: 18px; text-decoration: line-through; }
.c-hecha { background: #ffe600 !important; }
.c-tope { height: 0; border-top: 2px dashed #e02020; }
.c-col { width: 1px; background: repeating-linear-gradient(#9bbcd6 0 8px, transparent 8px 16px); }
.c-ladrillo { height: 30px; display: grid; place-items: center; border: 2px solid #111; font-weight: 700; font-size: 14px; box-shadow: inset 0 -4px 0 rgba(0,0,0,.12); }
.c-pala { height: 14px; background: repeating-linear-gradient(90deg, #7a5a14 0 1px, transparent 1px 7px) 0 0 / 100% 7px no-repeat, #ffd84d; border: 2px solid #111; z-index: 3; }
.c-bola { width: 14px; height: 14px; border-radius: 50% !important; background: #1b2a6b; border: 2px solid #111; z-index: 4; }
.c-capsula { border: 2px solid #111; border-radius: 14px !important; padding: 4px 10px; font-weight: 700; font-size: 15px; background: #fff; z-index: 2; }
.c-plat { border: 2px solid #111; border-radius: 6px !important; padding: 4px 8px; font-weight: 700; font-size: 15px; background: #ffe600; min-width: 70px; text-align: center; box-shadow: 0 4px 0 rgba(0,0,0,.18); }
.c-plat.c-b { background: #58c7ff; }
.c-plat.c-rota { animation: c-rompe .35s ease forwards; } @keyframes c-rompe { to { transform-origin: 50% 0; opacity: 0; letter-spacing: .5em; background: #ff8a8a; } }
.c-salta { width: 26px; height: 30px; background: #1b2a6b; border: 2px solid #111; border-radius: 50% 50% 46% 46% / 62% 62% 38% 38% !important; z-index: 4; }
.c-salta::before, .c-salta::after { content: ""; position: absolute; top: 12px; width: 5px; height: 5px; border-radius: 50% !important; background: #fff; }
.c-salta::before { left: 5px; } .c-salta::after { right: 5px; }
.c-tronco { background: repeating-linear-gradient(90deg, #f5c400 0 12px, #e0b000 12px 24px, #f5c400 24px 36px); border-left: 2px solid #111; border-right: 2px solid #111; }
.c-punta { background: linear-gradient(#e9c9a0 0 62%, #333 62%); clip-path: polygon(0 0, 100% 0, 62% 100%, 38% 100%); }
.c-rama { border: 2px solid #111; padding: 9px 6px; font-weight: 700; font-size: 16px; text-align: center; background: #fff; cursor: pointer; }
.c-rama.c-act { background: #ffe600; } .c-rama.c-act.c-der { background: #58c7ff; }
.c-barra { height: 12px; border: 2px solid #111; background: #fff; } .c-barra i { display: block; height: 100%; background: #e02020; }
.c-gota { border-radius: 47% 53% 52% 48% / 53% 47% 53% 47% !important; background: #1b2a6b; z-index: 3; display: grid; place-items: center; }
.c-gota::before { content: ""; width: 28%; height: 28%; border-radius: 50% !important; background: rgba(255,255,255,.55); transform: translate(-60%, -60%); }
.c-borron { border-radius: 50% 44% 52% 46% / 46% 54% 44% 56% !important; background: #e02020; border: 2px solid #111; z-index: 2; animation: c-late 1s ease-in-out infinite; }
@keyframes c-late { 50% { border-radius: 44% 52% 46% 54% / 54% 46% 56% 44% !important; } }
.c-flota { border: 2px solid #111; border-radius: 14px !important; padding: 4px 10px; font-weight: 700; font-size: 15px; background: #fff; }
.c-flota.c-y { background: #ffe600; } .c-flota.c-b { background: #58c7ff; } .c-flota.c-g { background: #9dff6a; } .c-flota.c-r { background: #ffb3de; }
.c-pilar { background: repeating-linear-gradient(45deg, #ffd84d 0 8px, #f5c400 8px 16px); border: 2px solid #111; }
.c-come { border: 2px solid #111; } .c-mini { font-size: 13px; padding: 3px 6px; }
.c-burb { font-size: 16px; padding: 8px 12px; border-radius: 20px !important; }
.c-bolaL { width: 34px; height: 34px; font-size: 18px; border-radius: 50% !important; }
.c-celda { background: rgba(0,0,0,.06); border: 1px dashed #999; }
.c-fus { display: grid; place-items: center; border: 2px solid #111; background: #fff; font-weight: 700; font-size: 14px; z-index: 2; box-shadow: 2px 3px 0 rgba(0,0,0,.2); overflow: hidden; }
.c-fus.c-let { background: #ffe600; font-family: "P10", var(--sans); font-weight: 800; font-size: 26px; } .c-fus.c-let.c-b { background: #58c7ff; }
.c-fus.c-malo { background: #ff8a8a; text-decoration: line-through; }
.c-disco { border-radius: 50% !important; border: 3px solid #111; transform-origin: 50% 50%; z-index: 2; }
.c-disco b { position: absolute; left: 0; right: 0; top: 50%; margin-top: -9px; text-align: center; font-size: 14px; }
.c-disco i { position: absolute; left: 50%; top: 50%; width: 6px; height: 30px; margin: -15px 0 0 -3px; background: #1b2a6b; border: 1px solid #111; }
.c-cartel { font-size: 22px; padding: 6px 14px; background: #fff; }
.jviral { border: 2px solid #000; padding: 10px 12px; margin: 0 0 14px; }
.jviral summary { font-family: "P10", var(--sans); font-weight: 800; font-size: 17px; cursor: pointer; }
.jviral p { margin: 8px 0; font-size: 14px; }
.jviral ul { list-style: none; margin: 8px 0 0; padding: 0; }
.jviral li { display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: baseline; padding: 7px 0; border-top: 1px solid #000; font-size: 15px; }
.jviral li small { font-size: 12px; } .jviral li span { flex: 1 1 150px; }
.jviral li button { border: 1px solid #000; background: #fff; font: inherit; font-size: 14px; font-weight: 700; padding: 4px 9px; cursor: pointer; color: #000; }
.jviral li button.jv-n { background: #ffe600; }
`;

// Juego famoso (título en cursiva en la lista), año y los juegos nuestros que usan su mecánica.
export const VIRALES = [
  ["Tetris", "1984", ["encaja8", "encaja7", "encaja6", "encaja5", "encaja4", "encaja3", "encaja2", "encaja", "coma"]],
  ["Space Invaders", "1978", ["marcianos8", "marcianos7", "marcianos6", "marcianos5", "marcianos4", "marcianos3", "marcianos2", "marcianos"]],
  ["Angry Birds", "2009", ["tirasilabas16", "tirasilabas15", "tirasilabas14", "tirasilabas13", "tirasilabas12", "tirasilabas11", "tirasilabas10", "tirasilabas9", "tirasilabas8", "tirasilabas7", "tirasilabas6", "tirasilabas5", "tirasilabas4", "tirasilabas3", "tirasilabas2", "tirasilabas", "tirapizarra", "pluma", "tildesling2", "tirachinas", "tildesling"]],
  ["Flappy Bird", "2013", ["vuelo15", "vuelo14", "vuelo13", "vuelo12", "vuelo11", "vuelo10", "vuelo9", "vuelo8", "vuelo7", "vuelo6", "vuelo5", "vuelo4", "vuelo3", "vuelo2", "vuelo"]],
  ["Breakout", "1976", ["rompemuros14", "rompemuros13", "rompemuros12", "rompemuros11", "rompemuros10", "rompemuros9", "rompemuros8", "rompemuros7", "rompemuros6", "rompemuros5", "rompemuros4", "rompemuros3", "rompemuros2", "rompemuros"]],
  ["Doodle Jump", "2009", ["salto", "escalada"]],
  ["Timberman", "2014", ["lenador"]],
  ["Agar.io y Slither.io", "2015 y 2016", ["mancha"]],
  ["Snake", "1997", ["serpiente", "serpiente2"]],
  ["Temple Run y Subway Surfers", "2011 y 2012", ["carriles", "carriles2"]],
  ["Dinosaurio de Chrome y Geometry Dash", "2014 y 2013", ["corredor"]],
  ["Frogger y Crossy Road", "1981 y 2014", ["rana"]],
  ["Whac-A-Mole", "1976", ["topos", "topos2"]],
  ["Guitar Hero y Piano Tiles", "2005 y 2014", ["ritmo"]],
  ["Stack", "2016", ["torre", "apilar", "apilar2"]],
  ["Fruit Ninja", "2010", ["katana"]],
  ["Asteroids y Missile Command", "1979 y 1980", ["meteoritos3", "meteoritos2", "meteoritos"]],
  ["Duck Hunt", "1984", ["platos"]],
  ["Among Us", "2018", ["intruso"]],
  ["Pac-Man", "1980", ["comefaltas"]],
  ["Puzzle Bobble y Bubble Shooter", "1994", ["burbujas3"]],
  ["2048 y Suika Game", "2014 y 2021", ["fusion"]],
  ["Pang", "1989", ["gotas7", "gotas6", "gotas5", "gotas4", "gotas3", "gotas2", "gotas1"]],
  ["Galaxian y Galaga", "1979 y 1981", ["avanza10", "avanza9", "avanza8", "avanza7", "avanza6", "avanza5", "avanza4", "avanza3", "avanza2", "avanza1"]],
  ["Knife Hit", "2018", ["disco6", "disco5", "disco4", "disco3", "disco2", "disco", "diana", "diana2"]],
];

// 25 versiones de Marcianos: [nombre, fondo, arma, enemigo, efecto al acertar, movimiento, colores de enemigo, color del texto, tinta]
// movimiento: 0 formación clásica, 1 filas que se cruzan, 2 formación en onda.
const VERS = [
  ["Subrayador, amarillo y azul", "cielo", "subrayador", "posit", "subraya", 0, ["#ffe600", "#58c7ff"], "#111", "#ffe600"],
  ["Pluma estilográfica", "rayado", "pluma", "etiqueta", "tacha", 0, ["#fff"], "#111", "#1b2a6b"],
  ["Subrayador azul", "cuadricula", "subrayador", "burbuja", "subraya", 1, ["#fff"], "#111", "#58c7ff"],
  ["Lápiz y cuaderno", "cuadricula", "lapiz", "bicho", "tacha", 0, ["#ffd84d"], "#111", "#555"],
  ["Rotulador rojo del profesor", "rayado", "rotulador", "etiqueta", "tacha", 1, ["#fff"], "#111", "#e02020"],
  ["Goma de borrar", "folio", "goma", "burbuja", "borra", 0, ["#dcdcdc"], "#111", "#2a5bd7"],
  ["Pizarra y tiza", "pizarra", "tiza", "tiza", "borra", 0, ["transparent"], "#fff", "#fff"],
  ["Notas adhesivas", "corcho", "rotulador", "posit", "tacha", 2, ["#ffe66d", "#ffb3de", "#9dff6a", "#8fd3ff"], "#111", "#e02020"],
  ["Manchas de tinta", "folio", "pluma", "mancha", "mancha", 2, ["#1b2a6b"], "#fff", "#1b2a6b"],
  ["Corrector blanco", "kraft", "corrector", "etiqueta", "borra", 0, ["#fff"], "#111", "#fff"],
  ["Bolígrafo azul", "rayado", "boli", "bicho", "tacha", 1, ["#bfe0ff"], "#111", "#1546b0"],
  ["Fantasmas de la falta", "noche", "subrayador", "fantasma", "subraya", 2, ["#fff"], "#111", "#ffe600"],
  ["Tipos de imprenta", "kraft", "pluma", "tipo", "mancha", 0, ["#222"], "#fff", "#111"],
  ["Subrayador rosa", "folio", "subrayador", "posit", "subraya", 1, ["#fff", "#ffe3f3"], "#111", "#ff7ac8"],
  ["Subrayador verde", "milimetrado", "subrayador", "burbuja", "subraya", 2, ["#fff"], "#111", "#9dff6a"],
  ["Tinta de noche", "noche", "pluma", "burbuja", "tacha", 0, ["#18306b"], "#fff", "#6fe3ff"],
  ["Bichos del cuaderno", "rayado", "lapiz", "bicho", "tacha", 2, ["#b9f18a", "#ffd84d"], "#111", "#555"],
  ["Examen corregido", "milimetrado", "rotulador", "tipo", "tacha", 0, ["#fff"], "#111", "#e02020"],
  ["Pizarra de colores", "pizarra", "tiza", "burbuja", "borra", 1, ["#ffe66d", "#ffb3de", "#8fd3ff"], "#111", "#ffe66d"],
  ["Carta antigua", "kraft", "pluma", "etiqueta", "mancha", 2, ["#f4e3c1"], "#3d2208", "#5a3210"],
  ["Fantasmas en la pizarra", "pizarra", "tiza", "fantasma", "borra", 2, ["#fff"], "#111", "#fff"],
  ["Fiesta de subrayadores", "folio", "subrayador", "posit", "subraya", 1, ["#ffe600", "#58c7ff", "#9dff6a", "#ff9bd6", "#ffb14a"], "#111", "#ff9bd6"],
  ["Tinta azul sobre cielo", "cielo", "boli", "mancha", "mancha", 0, ["#1546b0", "#58a6ff"], "#fff", "#1546b0"],
  ["Lápiz sobre papel de estraza", "kraft", "lapiz", "burbuja", "borra", 1, ["#fff7e6"], "#111", "#555"],
  ["Blanco y negro, como antes", "folio", "pluma", "tipo", "tacha", 0, ["#fff"], "#111", "#111"],
];
const OSCUROS = ["pizarra", "noche"];
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem("o10." + k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem("o10." + k, JSON.stringify(v)); } catch {} };

export function juegos3(K) {
  const { bm, par, tp, hu, regla, fBM, sonido, swipe, rnd, pick, shuffle, clamp, escH } = K;
  if (typeof document !== "undefined" && !document.getElementById("j3css")) { const st = document.createElement("style"); st.id = "j3css"; st.textContent = CSS; document.head.appendChild(st); }
  const corta = (fam, max = 9) => { let d = bm(fam); for (let q = 0; q < 20 && d.txt.length > max; q++) d = bm(fam); return d; };
  const parCorto = (max = 9) => { let p = par(); for (let q = 0; q < 30 && Math.max(p.w.length, p.alt.length) > max; q++) p = par(); return p; };
  const fPar = (p) => ({ m: p.alt, b: p.w, p: regla(p.c) });
  // Fallo que no quita vida (para juegos con su propio castigo).
  const apunta = (G, f, x, y) => { if (f) G.fallos.push(f); G.combo = 0; G.hud(); sonido(150, 0.15, "square"); G.z.classList.remove("jfallo"); void G.z.offsetWidth; G.z.classList.add("jfallo"); if (x != null) G.texto("fallo", x, y, "jtm"); };

  return [
    // ====================================================================== MARCIANOS, 25 VERSIONES
    {
      id: "marcianos3", v3: "marcianos", nuevo: 3, color: true, destacado: true, n: "Marcianos en color", mec: "Oleadas por reglas, con 25 versiones para elegir", tema: "Bien o mal escrita, regla a regla",
      desc: "El juego de los marcianos, rehecho en color con material de escritura: pluma, subrayador, lápiz, rotulador, goma, corrector, tiza y bolígrafo sobre cuaderno, pizarra, corcho o papel de estraza. Hay 25 versiones: cámbialas con «Anterior» y «Siguiente» sin dejar de jugar y marca las que te gusten. Se juega igual en todas: toca las palabras mal escritas para disparar, toca el suelo para moverte y esquivar los borrones, y refúgiate tras las dos reglas. Cada oleada es de una regla de ortografía, la palabra con borde dorado vale triple y de vez en cuando cruza una palabra estrella que vale cinco.",
      ej: "Versión 1, «Subrayador, amarillo y azul»: bajan notas con «aver», «haber», «exeso»… y subrayas las que están mal.",
      run(G) {
        const { W, H, z } = G, CY = H - 84; let ola = [], fx = 0, fy = 40, dir = 1, balas = [], bombas = [], n = 0, cx = W / 2, tx = W / 2, accB = 0, accN = 0, pausa = 0, f0 = 0, v0 = 0, estrella = null;
        let vi = clamp(lsGet("m3v", 0), 0, VERS.length - 1), V = VERS[vi];
        const FAMS = [["H", "la hache"], ["BV", "b y v"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"], ["LET", "c, z, s y x"]];
        const canon = G.spr("", "m3arma", cx - 13, CY); const suelo = G.spr("", "m3suelo", 0, H - 5); suelo.style.width = W + "px";
        const reglas = [W * 0.22, W * 0.78].map((x) => { const s = G.spr("", "m3regla", x - 36, CY - 26); s.hp = 3; return s; });
        const viste = (o, i) => { const s = o.s; s.className = `jsp m3b b-${V[3]}${o.oro ? " jdor" : ""}${o.tocada ? " japuntado" : ""}`; s.style.background = V[6][i % V[6].length]; s.rot = V[3] === "posit" ? (i % 2 ? 3 : -3) : 0; };
        const medir = () => { const cols = 3, cw = W / cols; ola.forEach((o) => { o.s.style.fontSize = ""; o.s.style.padding = ""; o.s.w = o.s.offsetWidth; o.s.h = o.s.offsetHeight; }); const ancho = () => Math.max(...ola.map((o) => o.c * cw + (cw + o.s.w) / 2)) - Math.min(...ola.map((o) => o.c * cw + (cw - o.s.w) / 2));
          if (ola.length && ancho() > W - 34) ola.forEach((o) => { o.s.style.fontSize = "12.5px"; o.s.w = o.s.offsetWidth; });
          ola.forEach((o) => (o.s.ox = o.c * cw + (cw - o.s.w) / 2)); if (!ola.length) return; const izq = Math.min(...ola.map((o) => o.s.ox)), m = Math.max(4, (W - ancho()) / 2); ola.forEach((o) => (o.s.ox += m - izq)); };
        const piel = () => {
          V = VERS[vi]; lsSet("m3v", vi);
          z.className = `jz jcolor f-${V[1]}${OSCUROS.includes(V[1]) ? " osc" : ""}`; z.style.setProperty("--tinta", V[8]); z.style.setProperty("--ct", V[7]);
          canon.className = `jsp m3arma a-${V[2]}`; canon.w = 32; canon.h = V[2] === "goma" ? 54 : 76;
          ola.forEach((o) => viste(o, o.i)); medir();
          const favs = lsGet("m3fav", []);
          G.ctl.innerHTML = `<div class="m3ctl"><button class="btn" data-m3="-1">Anterior</button><span>Versión ${vi + 1} de ${VERS.length}<br>${escH(V[0])}</span><button class="btn" data-m3="1">Siguiente</button></div><button class="btn m3fav ${favs.includes(vi + 1) ? "on" : ""}" data-m3="f">${favs.includes(vi + 1) ? "Te gusta esta versión (tocar para quitar)" : "Me gusta esta versión"}</button>`;
          G.ctl.querySelectorAll("[data-m3]").forEach((b) => b.addEventListener("pointerdown", (e) => {
            e.preventDefault(); const a = b.dataset.m3;
            if (a === "f") { const l = lsGet("m3fav", []); const k = l.indexOf(vi + 1); if (k >= 0) l.splice(k, 1); else l.push(vi + 1); lsSet("m3fav", l); try { window.dispatchEvent(new CustomEvent("o10-voto", { detail: { tipo: "juego:marcianos3-v" + (vi + 1), accion: k >= 0 ? "0" : "3" } })); } catch {} }
            else vi = (vi + +a + VERS.length) % VERS.length;
            piel();
          }));
        };
        const dispara = (obj) => { const b = G.spr("", "m3tiro", cx - 4, CY - 10); b.obj = obj; balas.push(b); sonido(480, 0.04, "square"); };
        const oleada = () => {
          ola.forEach((o) => o.s.remove()); ola = []; fx = 0; fy = 40; dir = 1; n++;
          const [fam, nom] = FAMS[(n - 1) % FAMS.length];
          const cols = 3, filas = Math.min(5, 2 + Math.floor((n - 1) / 2));
          for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
            const d = corta(fam); const s = G.spr(d.txt, "m3b"); const o = { s, d, f, c, i: f * cols + c }; s.oy = f * 44; ola.push(o);
            s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (o.tocada || G.acabado || pausa > 0) return; o.tocada = true; s.classList.add("japuntado"); tx = clamp(s.x + s.w / 2, 16, W - 16); dispara(o); });
          }
          const malas = ola.filter((o) => !o.d.bien); if (!malas.length) { n--; return oleada(); }
          pick(malas).oro = true; ola.forEach((o) => viste(o, o.i)); medir();
          if (n > 1 && (n - 1) % 3 === 0 && G.vidas < 3) { G.vidas++; G.hud(); G.texto("Vida extra", W / 2 - 44, H / 2); }
          f0 = G.fallos.length; v0 = G.vidas;
          pausa = 1.3; G.texto(`Oleada ${n}`, W / 2 - 40, H / 2 - 40, "jtgrande"); G.regla(`Oleada ${n}, ${nom}: dispara a las mal escritas`);
        };
        z.addEventListener("pointerdown", (e) => { tx = clamp(G.xy(e).x, 16, W - 16); });
        G.teclas({ ArrowLeft: () => (tx = clamp(cx - 50, 16, W - 16)), ArrowRight: () => (tx = clamp(cx + 50, 16, W - 16)) });
        piel(); oleada();
        const pos = (o) => { const mov = V[5]; let x = o.s.ox + fx; if (mov === 1 && o.f % 2) x = W - x - o.s.w; return [x, o.s.oy + fy + (mov === 2 ? Math.sin(G.t * 3 + o.c * 1.3 + o.f) * 7 : 0)]; };
        G.loop((dt) => {
          const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 420 * dt); G.mueve(canon, cx - 16, H - 6 - canon.h);
          if (pausa > 0) { pausa -= dt; ola.forEach((o) => { const [x, y] = pos(o); G.mueve(o.s, x, y - pausa * 60); }); return; }
          const v = (30 + n * 6) * G.vel() * 0.8; fx += dir * v * dt;
          const min = Math.min(...ola.map((o) => o.s.ox + fx)), max = Math.max(...ola.map((o) => o.s.ox + fx + o.s.w));
          if ((min < 2 && dir < 0) || (max > W - 2 && dir > 0)) { dir = -dir; fy += 8 + n * 2; }
          ola.forEach((o, i) => { const [x, y] = pos(o); G.mueve(o.s, x, y); o.s.classList.toggle("jpaso", Math.floor(G.t * 2) % 2 === i % 2); });
          // borrones que caen
          accB += dt;
          if (accB > Math.max(0.7, 2.4 - n * 0.2) && ola.length) { accB = 0; const o = pick(ola); bombas.push(G.spr("", "m3bomba", o.s.x + o.s.w / 2 - 5, o.s.y + o.s.h)); }
          for (const b of bombas.slice()) {
            G.mueve(b, b.x, b.y + (150 + n * 12) * dt); const fuera = () => { bombas.splice(bombas.indexOf(b), 1); b.remove(); };
            const r = reglas.find((s) => s.hp > 0 && b.y + 13 > s.y && b.y < s.y + 12 && b.x + 5 > s.x && b.x + 5 < s.x + 72);
            if (r) { r.hp--; r.classList.remove("jhp2", "jhp1"); if (r.hp <= 0) r.remove(); else r.classList.add("jhp" + r.hp); fuera(); sonido(220, 0.05, "square"); }
            else if (b.y > H - canon.h - 10 && b.y < H - 8 && Math.abs(b.x + 5 - cx) < 20) { fuera(); G.golpe(cx - 20, CY - 30, "¡Borrón!"); canon.classList.add("jtocado"); setTimeout(() => canon.classList.remove("jtocado"), 500); }
            else if (b.y > H) fuera();
          }
          // palabra estrella
          accN += dt;
          if (!estrella && accN > 9) {
            accN = 0; const d = corta(null, 10); const s = G.spr(d.txt, "m3estrella"); const izq = Math.random() < 0.5; estrella = { s, d, v: (izq ? 1 : -1) * 90 }; G.mueve(s, izq ? -s.w : W, 4);
            s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (!estrella || estrella.s !== s || estrella.tocada) return; estrella.tocada = true; dispara(estrella); });
          }
          if (estrella) { const s = estrella.s; G.mueve(s, s.x + estrella.v * dt, 4); if (s.x > W + 20 || s.x < -s.w - 20) { s.remove(); estrella = null; } }
          // disparos (van rectos hacia su objetivo)
          for (const b of balas.slice()) {
            const o = b.obj, ox = o.s.x + o.s.w / 2, oy = o.s.y + o.s.h / 2, ddx = ox - b.x, ddy = oy - b.y, L = Math.hypot(ddx, ddy), paso = 820 * dt;
            if (L > paso && !o.s.quitado && o.s.isConnected) { G.mueve(b, b.x + (ddx / L) * paso, b.y + (ddy / L) * paso); continue; }
            b.remove(); balas.splice(balas.indexOf(b), 1); if (!o.s.isConnected || o.s.quitado) continue;
            if (estrella && o === estrella) {
              if (!o.d.bien) { G.bien(5, o.s.x, 24); G.texto("¡Palabra estrella!", clamp(o.s.x, 4, W - 150), 46); } else G.mal({ ...fBM(o.d), p: `La palabra estrella estaba bien escrita. ${regla(o.d.c)}` }, o.s.x, 24);
              G.quita(o.s, o.d.bien ? "jmalq" : "x-" + V[4]); estrella = null; continue;
            }
            ola.splice(ola.indexOf(o), 1);
            if (!o.d.bien) { G.bien(o.oro ? 3 : 1, o.s.x, o.s.y); G.quita(o.s, "x-" + V[4]); } else { G.mal(fBM(o.d), o.s.x, o.s.y); G.quita(o.s, "jmalq"); }
          }
          if (G.acabado) return;
          if (!ola.some((o) => !o.d.bien)) {
            const salv = ola.length; if (salv) { G.bien(salv, W / 2, 80); G.texto(`${salv} ${salv === 1 ? "salvada" : "salvadas"}`, W / 2 - 40, 110); }
            if (G.fallos.length === f0 && G.vidas === v0) { G.puntos += 3; G.hud(); G.texto("Oleada perfecta: +3", W / 2 - 80, 140); }
            G.nivel++; bombas.forEach((b) => b.remove()); bombas = []; oleada(); return;
          }
          if (Math.max(...ola.map((o) => o.s.y + o.s.h)) > CY - 30) { ola.filter((o) => !o.d.bien).slice(0, 2).forEach((o) => G.fallos.push(fBM(o.d))); G.golpe(W / 2 - 50, H / 2, "¡Invasión!"); n--; if (!G.acabado) oleada(); }
        });
      },
    },

    // ====================================================================== ENCAJA LA LETRA (letras que caen)
    {
      id: "encaja", nuevo: 3, color: true, vidas: 0, n: "Encaja la letra", mec: "Letras que caen y hay que encajar", tema: "Tilde en la vocal fuerte, b y v, g y j, ll e y, la hache",
      desc: "Cae una letra y abajo hay tres palabras con un hueco. Toca la columna de la palabra donde encaja y la letra baja hasta ella. Si aciertas, la palabra se completa y entra otra; si fallas, la letra se queda como bloque y la pila de esa columna sube. Cada cinco aciertos seguidos se quita un bloque. Pierdes cuando una pila llega a la línea roja. Cada ronda es de una regla: en la de la tilde, el hueco es siempre la vocal que suena fuerte y cae la vocal con tilde o sin ella.",
      ej: "Cae «ó»: abajo están «cami_n», «c_rro» y «t_ro». Solo encaja en «camión».",
      run(G) {
        const { W, H } = G, N = 3, cw = W / N, YB = H - 40, BL = 40, TOPE = 4;
        const TIL = { a: "á", e: "é", i: "í", o: "ó", u: "ú" }, SIN = { á: "a", é: "e", í: "i", ó: "o", ú: "u" };
        const MODOS = ["TIL", "BV", "H", "GJ", "TIL", "LLY"]; let mi = -1, modo = "", vocal = "o", cols = [], pieza = null, enModo = 0, espera = 0;
        for (let c = 1; c < N; c++) { const l = G.spr("", "c-col", c * cw, 0); l.style.height = H + "px"; }
        const tope = G.spr("", "c-tope", 0, YB - TOPE * BL - 4); tope.style.width = W + "px";
        G.z.classList.add("jcolor", "f-cuadricula");
        // Palabra con hueco en la vocal tónica (lleve tilde o no).
        const conVocal = () => {
          for (let q = 0; q < 400; q++) {
            const d = tp(), w = d.w; if (w.length > 8) continue;
            let k = [...w].findIndex((ch) => SIN[ch]);
            if (k < 0) { const sil = d.a.silabas[d.a.tonica], vs = [...sil].map((ch, i) => (/[aeiou]/.test(ch) ? i : -1)).filter((i) => i >= 0); if (vs.length !== 1) continue; k = d.a.silabas.slice(0, d.a.tonica).join("").length + vs[0]; }
            const ok = w[k], base = SIN[ok] || ok; if (base !== vocal) continue;
            return { w, pre: w.slice(0, k), post: w.slice(k + 1), ok, ops: [base, TIL[base]], p: explicarTilde(w) };
          }
          return null;
        };
        const nueva = () => {
          if (modo === "TIL") return conVocal();
          for (let q = 0; q < 60; q++) { const d = hu(modo); if (d.w.length <= 8) return { w: d.w, pre: d.pre, post: d.post, ok: d.ok, ops: d.ops, p: regla(d.c) }; }
          const d = hu(modo); return { w: d.w, pre: d.pre, post: d.post, ok: d.ok, ops: d.ops, p: regla(d.c) };
        };
        const pinta = (c) => { const o = cols[c]; o.s.innerHTML = `${escH(o.d.pre)}<span class="jgap">_</span>${escH(o.d.post)}`; o.s.classList.remove("c-hecha"); };
        const pon = (c) => { let d = nueva(); for (let q = 0; q < 12 && d && cols.some((o, i) => i !== c && o.d && o.d.w === d.w); q++) d = nueva(); cols[c].d = d; pinta(c); };
        const ronda = () => {
          mi++; modo = MODOS[mi % MODOS.length]; enModo = 0;
          if (modo === "TIL") { vocal = pick(["a", "e", "i", "o"]); if (!conVocal()) vocal = "o"; }
          for (let c = 0; c < N; c++) { if (!cols[c]) { const s = G.spr("", "c-ficha", c * cw + 4, YB); s.style.width = cw - 8 + "px"; cols[c] = { s, pila: [] }; } pon(c); }
          // que no pidan todas la misma letra
          for (let q = 0; q < 10 && new Set(cols.map((o) => o.d.ok)).size < 2; q++) pon(rnd(N));
          G.regla(modo === "TIL" ? `Ronda de la «${vocal}»: ¿con tilde o sin tilde? El hueco es la vocal fuerte` : `Ronda de ${{ BV: "b y v", H: "la hache", GJ: "g y j", LLY: "ll e y" }[modo]}: lleva la letra a su palabra`);
        };
        const suelta = () => {
          const d = pick(cols).d, letra = Math.random() < 0.7 ? d.ok : pick(d.ops);
          const usable = cols.some((o) => o.d.ok === letra) ? letra : d.ok;
          const s = G.spr(usable === "" ? "sin h" : usable, "c-pieza" + (usable === "" ? " c-peq" : "") + (rnd(2) ? " c-azul" : ""));
          pieza = { s, letra: usable, c: rnd(N), y: -44, rapida: false }; s.w = 44; G.mueve(s, pieza.c * cw + cw / 2 - 22, -44);
        };
        const quitaBloque = () => { const o = cols.slice().sort((a, b) => b.pila.length - a.pila.length)[0]; if (o.pila.length) { G.quita(o.pila.pop(), "jpum"); G.texto("Un bloque menos", W / 2 - 60, 60); } };
        const aterriza = () => {
          const p = pieza, o = cols[p.c], d = o.d; pieza = null; espera = 0.35;
          if (p.letra === d.ok) {
            p.s.remove(); o.s.textContent = d.w; o.s.classList.add("c-hecha"); G.bien(1, p.c * cw + cw / 2 - 10, YB - 30);
            if (G.combo % 5 === 0) quitaBloque();
            enModo++; const c = p.c; G.tras(420, () => { if (enModo >= 7) ronda(); else pon(c); });
          } else {
            const mal = d.pre + p.letra + d.post;
            apunta(G, { m: mal + (p.letra === "" ? " (sin h)" : ""), b: d.w, p: d.p }, p.c * cw + cw / 2 - 20, YB - 40 - o.pila.length * BL);
            p.s.className = "jsp c-bloque"; p.s.textContent = mal; p.s.style.width = cw - 8 + "px"; G.mueve(p.s, p.c * cw + 4, YB - (o.pila.length + 1) * BL); o.pila.push(p.s);
            if (o.pila.length >= TOPE) return G.tras(500, () => G.fin());
          }
        };
        const mover = (c) => { if (pieza) pieza.c = clamp(c, 0, N - 1); };
        G.z.addEventListener("pointerdown", (e) => { if (!pieza) return; mover(Math.floor(G.xy(e).x / cw)); pieza.rapida = true; });
        G.teclas({ ArrowLeft: () => pieza && mover(pieza.c - 1), ArrowRight: () => pieza && mover(pieza.c + 1), ArrowDown: () => pieza && (pieza.rapida = true), " ": () => pieza && (pieza.rapida = true) });
        G.ctl.innerHTML = ""; ronda();
        G.loop((dt) => {
          if (!pieza) { espera -= dt; if (espera <= 0 && !G.acabado) suelta(); return; }
          const p = pieza, fin = YB - cols[p.c].pila.length * BL - 46;
          p.y += (p.rapida ? 950 : 42 + G.nivel * 9) * dt;
          const tx = p.c * cw + cw / 2 - 22, x = p.s.x == null ? tx : p.s.x + clamp(tx - p.s.x, -900 * dt, 900 * dt);
          if (p.y >= fin) { G.mueve(p.s, tx, fin); aterriza(); } else G.mueve(p.s, x, p.y);
        });
      },
    },

    // ====================================================================== ROMPEMUROS (pala, bola y ladrillos)
    {
      id: "rompemuros", nuevo: 3, color: true, n: "Rompemuros", mec: "Pala, bola y muro de ladrillos", tema: "b y v, g y j, ll e y, la hache: elegir la palabra bien escrita",
      desc: "Mueve la regla con el dedo para que la bola de tinta rebote y rompa los ladrillos. Cada ladrillo es una palabra con un hueco: al romperse caen dos cápsulas con la palabra escrita de dos formas. Recoge con la regla la que está bien escrita y deja caer la otra. Si recoges la mala o se te escapa la bola, pierdes una vida. Cuando rompes el muro entero llega otro y la bola va más rápida.",
      ej: "Rompes el ladrillo «_aca» y caen «vaca» y «baca»: recoges «vaca».",
      run(G) {
        const { W, H } = G, PY = H - 26, PW = 84; let px = W / 2, bola, vx = 0, vy = 0, ladrillos = [], caps = [], muro = 0, pegada = 1;
        G.z.classList.add("jcolor", "f-folio");
        const pala = G.spr("", "c-pala", px - PW / 2, PY); pala.style.width = PW + "px";
        bola = G.spr("", "c-bola", px - 7, PY - 16);
        const COL = ["#ffe600", "#58c7ff", "#9dff6a", "#ffb3de"], FAMS = ["BV", "H", "GJ", "LLY"];
        const levanta = () => {
          muro++; const cols = 3, filas = Math.min(5, 2 + muro), bw = (W - 16) / cols, fam = FAMS[(muro - 1) % FAMS.length];
          for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
            let d = hu(fam); for (let q = 0; q < 40 && (d.w.length > 8 || ladrillos.some((l) => l.d.w === d.w)); q++) d = hu(fam);
            const s = G.spr(`<span>${escH(d.pre)}<span class="jgap">_</span>${escH(d.post)}</span>`, "c-ladrillo", 8 + c * bw + 2, 10 + f * 34, true); s.style.width = bw - 4 + "px"; s.style.background = COL[(f + c) % COL.length]; s.w = bw - 4; s.h = 30;
            ladrillos.push({ s, d });
          }
          G.regla(`Muro ${muro}, ${{ BV: "b y v", H: "la hache", GJ: "g y j", LLY: "ll e y" }[fam]}: recoge la palabra bien escrita`);
        };
        const saca = () => { pegada = 0.7; vx = 0; vy = 0; };
        const mueve = (e) => { px = clamp(G.xy(e).x, PW / 2, W - PW / 2); };
        G.z.addEventListener("pointerdown", mueve); G.z.addEventListener("pointermove", mueve);
        G.teclas({ ArrowLeft: () => (px = clamp(px - 36, PW / 2, W - PW / 2)), ArrowRight: () => (px = clamp(px + 36, PW / 2, W - PW / 2)) });
        G.ctl.innerHTML = ""; levanta();
        G.loop((dt) => {
          G.mueve(pala, px - PW / 2, PY);
          if (pegada > 0) { pegada -= dt; G.mueve(bola, px - 7, PY - 16); if (pegada <= 0) { const v = 210 + muro * 18; vx = (Math.random() < 0.5 ? -1 : 1) * v * 0.55; vy = -v * 0.84; } }
          else {
            let x = bola.x + vx * dt, y = bola.y + vy * dt;
            if (x < 0) { x = 0; vx = Math.abs(vx); } if (x > W - 14) { x = W - 14; vx = -Math.abs(vx); } if (y < 0) { y = 0; vy = Math.abs(vy); }
            if (vy > 0 && y + 14 >= PY && y + 14 <= PY + 16 && x + 7 > px - PW / 2 - 6 && x + 7 < px + PW / 2 + 6) { const v = Math.hypot(vx, vy), r = clamp((x + 7 - px) / (PW / 2), -1, 1) * 1.05; vx = v * Math.sin(r); vy = -v * Math.cos(r); y = PY - 14; sonido(330, 0.04); }
            for (const l of ladrillos) {
              const s = l.s; if (x + 14 < s.x || x > s.x + s.w || y + 14 < s.y || y > s.y + s.h) continue;
              const ox = Math.min(x + 14 - s.x, s.x + s.w - x), oy = Math.min(y + 14 - s.y, s.y + s.h - y); if (ox < oy) vx = -vx; else vy = -vy;
              ladrillos.splice(ladrillos.indexOf(l), 1); G.quita(s, "jpum"); sonido(520, 0.05, "square");
              if (caps.length < 4) {
                const d = l.d, mala = d.pre + d.ops.find((o) => o !== d.ok) + d.post, cxm = clamp(s.x + s.w / 2, 70, W - 70), izq = Math.random() < 0.5;
                [[d.w, true], [mala, false]].forEach(([t, bien], i) => { const c = G.spr(t, "c-capsula"); c.bien = bien; c.d = d; c.mala = mala; c.style.background = bien === izq ? "#ffe600" : "#58c7ff"; G.mueve(c, clamp(cxm + ((i === 0) === izq ? -1 : 1) * 64 - c.w / 2, 2, W - c.w - 2), s.y + 20); caps.push(c); });
              }
              break;
            }
            G.mueve(bola, x, y);
            if (y > H) { G.golpe(W / 2 - 30, H - 80, "¡Se escapó!"); if (G.acabado) return; saca(); }
          }
          for (const c of caps.slice()) {
            G.mueve(c, c.x, c.y + (70 + muro * 6) * dt);
            if (c.y + c.h >= PY && c.y < PY + 12 && c.x + c.w > px - PW / 2 && c.x < px + PW / 2) {
              caps.splice(caps.indexOf(c), 1);
              if (c.bien) { G.bien(1, c.x, PY - 30); G.quita(c, "jok"); } else { G.mal({ m: c.mala, b: c.d.w, p: regla(c.d.c) }, c.x, PY - 30); G.quita(c, "jmalq"); if (G.acabado) return; }
            } else if (c.y > H) { caps.splice(caps.indexOf(c), 1); c.remove(); }
          }
          if (!ladrillos.length && pegada <= 0) { G.puntos += 3; G.hud(); G.texto("Muro roto: +3", W / 2 - 60, 80); G.nivel++; levanta(); }
        });
      },
    },

    // ====================================================================== SALTO (rebote continuo hacia arriba)
    {
      id: "salto", nuevo: 3, color: true, unidad: "saltos", n: "Salto", mec: "Rebote sin fin hacia arriba", tema: "Elegir la palabra bien escrita entre dos",
      desc: "La gota de tinta rebota sola; tú solo la llevas a izquierda o derecha con el dedo. En cada piso hay dos palabras: la bien escrita aguanta y te impulsa; la mal escrita se rompe al pisarla. Si caes al vacío pierdes una vida y vuelves a la última palabra buena. Cada piso nuevo que alcanzas es un punto, y cada vez están más altos.",
      ej: "Piso de arriba: «llave» a la izquierda y «yave» a la derecha. Saltas a «llave».",
      run(G) {
        const { W, H } = G, GR = 980, V0 = 460; let cam = 0, x = W / 2, y = 60, vy = V0, tx = W / 2, plats = [], alto = 0, mejor = -1, ultima = null, fila = 0;
        G.z.classList.add("jcolor", "f-rayado");
        const yo = G.spr("", "c-salta", x - 13, 0);
        const pantY = (wy) => H - (wy - cam);
        const pon = (wy, base) => {
          const p = parCorto(8), izq = Math.random() < 0.5, k = fila++;
          [[p.w, true], [p.alt, false]].forEach(([t, bien], i) => {
            if (base && !bien) return;
            const s = G.spr(t, "c-plat" + (k % 2 ? " c-b" : "")); const lado = base ? 0.5 : (i === 0) === izq ? 0.25 : 0.75;
            const o = { s, bien, p, wy, k, x: clamp(W * lado - s.w / 2 + (base ? 0 : rnd(30) - 15), 4, W - s.w - 4) }; plats.push(o);
          });
        };
        const sep = () => 74 + Math.min(22, G.nivel * 4);
        pon(20, true); alto = 20; while (alto < H + 100) { alto += sep(); pon(alto); }
        const lleva = (e) => { tx = clamp(G.xy(e).x, 13, W - 13); };
        G.z.addEventListener("pointerdown", lleva); G.z.addEventListener("pointermove", lleva);
        G.teclas({ ArrowLeft: () => (tx = clamp(x - 60, 13, W - 13)), ArrowRight: () => (tx = clamp(x + 60, 13, W - 13)) });
        G.ctl.innerHTML = ""; G.regla("Lleva la gota a la palabra bien escrita");
        G.loop((dt) => {
          x += clamp(tx - x, -520 * dt, 520 * dt); const y0 = y; vy -= GR * dt; y += vy * dt;
          if (vy < 0) for (const o of plats) {
            if (o.rota || y0 < o.wy || y > o.wy || x + 9 < o.x || x - 9 > o.x + o.s.w) continue;
            if (o.bien) { y = o.wy; vy = V0; ultima = o; sonido(520, 0.04); if (o.k > mejor) { mejor = o.k; if (o.k > 0) G.bien(1, x - 10, pantY(o.wy) - 40); } }
            else { o.rota = true; o.s.classList.add("c-rota"); apunta(G, fPar(o.p), o.x, pantY(o.wy) - 30); }
            break;
          }
          if (y - cam > H * 0.55) cam = y - H * 0.55;
          while (alto < cam + H + 100) { alto += sep(); pon(alto); }
          for (const o of plats.slice()) { if (o.wy < cam - 30) { o.s.remove(); plats.splice(plats.indexOf(o), 1); } else G.mueve(o.s, o.x, pantY(o.wy)); }
          if (y < cam - 40) {
            G.golpe(W / 2 - 30, H - 90, "¡Al vacío!"); if (G.acabado) return;
            let o = ultima && plats.includes(ultima) ? ultima : plats.filter((q) => q.bien && !q.rota).sort((a, b) => a.wy - b.wy)[0];
            if (!o) return G.fin(); if (o.wy < cam + 20) cam = Math.max(0, o.wy - 20); x = tx = o.x + o.s.w / 2; y = o.wy; vy = V0;
          }
          G.mueve(yo, x - 13, pantY(y) - 30);
        });
      },
    },

    // ====================================================================== EL LEÑADOR (izquierda o derecha a toda velocidad)
    {
      id: "lenador", nuevo: 3, color: true, n: "El leñador", mec: "Izquierda o derecha contra una barra de tiempo", tema: "Elegir la palabra bien escrita entre dos",
      desc: "Un lápiz gigante hace de tronco. En cada tramo hay dos palabras, una a cada lado: toca el lado de la que está bien escrita para cortar el tramo. Cada acierto rellena un poco la barra roja de tiempo, que se vacía cada vez más deprisa. Si se vacía, se acaba; cada fallo quita una vida. Es el juego más rápido de la lista: partidas de menos de un minuto.",
      ej: "Abajo: «vurro» a la izquierda y «burro» a la derecha. Tocas la derecha.",
      run(G) {
        const { W, H } = G, FH = 62, TW = 54, N = 6, Y0 = H - 16; let filas = [], bar = 5, baja = 0;
        G.z.classList.add("jcolor", "f-cielo");
        const tronco = G.spr("", "c-tronco", W / 2 - TW / 2, 34); tronco.style.width = TW + "px"; tronco.style.height = H + "px";
        const barra = G.spr("<i></i>", "c-barra", 10, 8, true); barra.style.width = W - 20 + "px";
        const lw = W / 2 - TW / 2 - 10;
        const nuevaFila = () => { const p = parCorto(9), izq = Math.random() < 0.5; const mk = (t, der) => { const s = G.spr(t, "c-rama" + (der ? " c-der" : "")); s.style.width = lw + "px"; s.w = lw; return s; }; return { p, okIzq: izq, a: mk(izq ? p.w : p.alt, false), b: mk(izq ? p.alt : p.w, true) }; };
        for (let i = 0; i < N; i++) filas.push(nuevaFila());
        const coloca = () => filas.forEach((f, i) => { const y = Y0 - (i + 1) * FH + 10 - baja; G.mueve(f.a, 5, y); G.mueve(f.b, W - lw - 5, y); f.a.classList.toggle("c-act", i === 0); f.b.classList.toggle("c-act", i === 0); f.a.style.opacity = f.b.style.opacity = i === 0 ? 1 : 0.55; });
        const corta = (izq) => {
          if (G.acabado) return; const f = filas.shift(); filas.push(nuevaFila()); baja = -FH;
          if (izq === f.okIzq) { G.bien(1, izq ? 30 : W - 70, Y0 - FH - 20); bar = Math.min(6, bar + 0.85); G.quita(izq ? f.a : f.b, "jok"); G.quita(izq ? f.b : f.a, "jfuera"); }
          else { G.mal(fPar(f.p), izq ? 30 : W - 90, Y0 - FH - 20); G.quita(izq ? f.a : f.b, "jmalq"); G.quita(izq ? f.b : f.a, "jfuera"); }
        };
        G.z.addEventListener("pointerdown", (e) => corta(G.xy(e).x < W / 2));
        G.botones(["Izquierda", "Derecha"], (i) => corta(i === 0), "jgrandes");
        G.teclas({ ArrowLeft: () => corta(true), ArrowRight: () => corta(false) });
        G.regla("Toca el lado de la palabra bien escrita"); coloca();
        G.loop((dt) => {
          bar -= dt * (0.8 + G.nivel * 0.14); barra.firstChild.style.width = clamp(bar / 6, 0, 1) * 100 + "%";
          if (baja < 0) baja = Math.min(0, baja + 620 * dt); coloca();
          if (bar <= 0) { G.texto("¡Tiempo!", W / 2 - 40, H / 2, "jtgrande"); G.fin(); }
        });
      },
    },

    // ====================================================================== MANCHA DE TINTA (crecer comiendo)
    {
      id: "mancha", nuevo: 3, color: true, n: "Mancha de tinta", mec: "Crecer comiendo y huir de los grandes", tema: "Bien o mal escrita",
      desc: "Eres una gota de tinta azul que sigue a tu dedo. Flotan palabras por el papel: cómete las bien escritas para crecer y sumar; si te comes una mal escrita, pierdes una vida y encoges. Los borrones rojos te persiguen: si te alcanzan, pierdes una vida. Cuanto más grande eres, más lento vas y más cuesta esquivar.",
      ej: "Flotan «había», «abía» y «hacer»: vas a por «había» y «hacer» y rodeas «abía».",
      run(G) {
        const { W, H } = G; let x = W / 2, y = H / 2, tx = x, ty = y, r = 16, pal = [], bor = [], acc = 0, inm = 0;
        G.z.classList.add("jcolor", "f-cuadricula");
        const yo = G.spr("", "c-gota"); const COL = ["c-y", "c-b", "c-g", "c-r"];
        const talla = () => { yo.style.width = yo.style.height = r * 2 + "px"; };
        const sigue = (e) => { const p = G.xy(e); tx = clamp(p.x, 0, W); ty = clamp(p.y, 0, H); };
        G.z.addEventListener("pointerdown", sigue); G.z.addEventListener("pointermove", sigue);
        G.teclas({ ArrowLeft: () => (tx = clamp(x - 70, 0, W)), ArrowRight: () => (tx = clamp(x + 70, 0, W)), ArrowUp: () => (ty = clamp(y - 70, 0, H)), ArrowDown: () => (ty = clamp(y + 70, 0, H)) });
        const suelta = () => {
          const d = corta(null, 9), s = G.spr(d.txt, "c-flota " + pick(COL)); const lado = rnd(4), v = 22 + rnd(22) + G.nivel * 3;
          const px = lado === 0 ? -s.w : lado === 1 ? W : rnd(W - s.w), py = lado === 2 ? -s.h : lado === 3 ? H : rnd(H - s.h);
          const ang = Math.atan2(H / 2 + rnd(160) - 80 - py, W / 2 + rnd(160) - 80 - px); G.mueve(s, px, py); pal.push({ s, d, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: 0 });
        };
        const borron = () => { const s = G.spr("", "c-borron"); const t = 34 + rnd(14); s.style.width = s.style.height = t + "px"; s.r = t / 2; const ar = Math.random() < 0.5; G.mueve(s, ar ? rnd(W) : (x < W / 2 ? W + 10 : -50), ar ? (y < H / 2 ? H + 10 : -50) : rnd(H)); bor.push(s); };
        const toca = (s) => { const cx = clamp(x, s.x, s.x + s.w), cy = clamp(y, s.y, s.y + s.h); return Math.hypot(x - cx, y - cy) < r - 2; };
        G.ctl.innerHTML = ""; G.regla("Cómete las bien escritas y huye de los borrones rojos"); talla(); for (let i = 0; i < 4; i++) suelta();
        G.loop((dt) => {
          const v = Math.max(120, 260 - r * 3), dx = tx - x, dy = ty - y, L = Math.hypot(dx, dy); if (L > 2) { x += (dx / L) * Math.min(L, v * dt); y += (dy / L) * Math.min(L, v * dt); }
          G.mueve(yo, x - r, y - r); inm -= dt; yo.style.opacity = inm > 0 ? 0.45 : 1;
          acc += dt; if (acc > Math.max(0.6, 1.2 - G.nivel * 0.06) && pal.length < 8) { acc = 0; suelta(); }
          if (bor.length < Math.min(3, 1 + Math.floor(G.nivel / 2)) && G.t > 5) borron();
          for (const o of pal.slice()) {
            const s = o.s; o.t += dt; G.mueve(s, s.x + o.vx * dt, s.y + o.vy * dt);
            const fuera = s.x < -s.w - 30 || s.x > W + 30 || s.y < -s.h - 30 || s.y > H + 30;
            if (fuera && o.t > 2) { s.remove(); pal.splice(pal.indexOf(o), 1); continue; }
            if (o.t > 0.5 && toca(s)) {
              pal.splice(pal.indexOf(o), 1);
              if (o.d.bien) { G.bien(1, s.x, s.y); G.quita(s, "jok"); r = Math.min(42, r + 2); talla(); }
              else { G.mal(fBM(o.d), s.x, s.y); G.quita(s, "jmalq"); r = Math.max(14, r - 6); talla(); if (G.acabado) return; }
            }
          }
          for (const b of bor) {
            const bx = b.x + b.r, by = b.y + b.r, d = Math.hypot(x - bx, y - by), vb = 46 + G.nivel * 7; G.mueve(b, b.x + ((x - bx) / (d || 1)) * vb * dt, b.y + ((y - by) / (d || 1)) * vb * dt);
            if (inm <= 0 && d < r + b.r - 6) { inm = 1.5; G.golpe(x - 20, y - 40, "¡Borrón!"); if (G.acabado) return; r = Math.max(14, r - 4); talla(); G.mueve(b, x < W / 2 ? W + 20 : -60, y < H / 2 ? H + 20 : -60); }
          }
        });
      },
    },

    // ====================================================================== COMEFALTAS (laberinto con persecución)
    {
      id: "comefaltas", nuevo: 3, color: true, n: "Comefaltas", mec: "Laberinto con persecución", tema: "Bien o mal escrita",
      desc: "Recorres un cuaderno con pasillos comiéndote las palabras bien escritas. La gota azul avanza sola: desliza el dedo (o usa los botones) para girar. Dos borrones rojos te persiguen: si te alcanzan, pierdes una vida. Si te comes una palabra mal escrita, también. Cuando no quedan palabras buenas, entra otra tanda y los borrones corren más.",
      ej: "En el pasillo de arriba está «hacer» y en el de abajo «aser»: subes a por «hacer».",
      run(G) {
        const { W, H } = G, C = 5, F = 7, cw = W / C, ch = H / F, libre = (c, f) => c >= 0 && f >= 0 && c < C && f < F && !(c % 2 && f % 2);
        G.z.classList.add("jcolor", "f-cuadricula");
        for (let f = 1; f < F; f += 2) for (let c = 1; c < C; c += 2) { const m = G.spr("", "c-pilar", c * cw + 6, f * ch + 6); m.style.width = cw - 12 + "px"; m.style.height = ch - 12 + "px"; }
        const DIR = { d: [1, 0], i: [-1, 0], a: [0, -1], b: [0, 1] }; let pal = [], inm = 0;
        const mk = (cls, c, f, v) => { const s = G.spr("", cls); s.w = s.h = 30; return { s, c, f, x: c, y: f, dir: null, v }; };
        const yo = mk("c-gota c-come", 2, 6, 3.1); yo.s.style.width = yo.s.style.height = "30px"; let quiero = null;
        const malos = [mk("c-borron", 0, 0, 1.5), mk("c-borron", 4, 0, 1.5)]; malos.forEach((m) => (m.s.style.width = m.s.style.height = "30px"));
        const tanda = () => {
          pal.forEach((o) => o.s.remove()); pal = [];
          const celdas = shuffle([...Array(C * F).keys()].map((k) => [k % C, Math.floor(k / C)]).filter(([c, f]) => libre(c, f) && Math.abs(c - yo.c) + Math.abs(f - yo.f) > 1)).slice(0, 6);
          celdas.forEach(([c, f], i) => { let d = corta(null, 7); for (let q = 0; q < 30 && d.bien !== i < 4; q++) d = corta(null, 7); const s = G.spr(d.txt, "c-flota c-mini " + ["c-y", "c-b", "c-g", "c-r"][i % 4]); G.mueve(s, c * cw + (cw - s.w) / 2, f * ch + (ch - s.h) / 2); pal.push({ s, d, c, f }); });
        };
        const paso = (o, dt, elige) => {
          let resto = o.v * dt;
          while (resto > 0) {
            if (!o.dir || (o.x === o.c && o.y === o.f)) { const d = elige(o); if (!d) return; o.dir = d; o.c += d[0]; o.f += d[1]; }
            const dx = o.c - o.x, dy = o.f - o.y, L = Math.abs(dx) + Math.abs(dy), m = Math.min(L, resto); o.x += Math.sign(dx) * m; o.y += Math.sign(dy) * m; resto -= m; if (L > resto + m) break;
          }
        };
        const eligeYo = (o) => { const q = quiero && DIR[quiero]; if (q && libre(o.c + q[0], o.f + q[1])) return q; if (o.dir && libre(o.c + o.dir[0], o.f + o.dir[1])) return o.dir; return null; };
        const eligeMalo = (o) => { let ops = Object.values(DIR).filter((d) => libre(o.c + d[0], o.f + d[1])); const sinVolver = ops.filter((d) => !o.dir || d[0] !== -o.dir[0] || d[1] !== -o.dir[1]); if (sinVolver.length) ops = sinVolver; if (Math.random() < 0.25) return pick(ops); return ops.sort((a, b) => Math.hypot(o.c + a[0] - yo.x, o.f + a[1] - yo.y) - Math.hypot(o.c + b[0] - yo.x, o.f + b[1] - yo.y))[0]; };
        const pinta = (o) => G.mueve(o.s, o.x * cw + cw / 2 - 15, o.y * ch + ch / 2 - 15);
        swipe(G, (d) => { if (d) quiero = d; });
        G.botones(["Izquierda", "Arriba", "Abajo", "Derecha"], (i) => (quiero = "iabd"[i]), "jmuni");
        G.teclas({ ArrowLeft: () => (quiero = "i"), ArrowRight: () => (quiero = "d"), ArrowUp: () => (quiero = "a"), ArrowDown: () => (quiero = "b") });
        G.regla("Cómete las bien escritas y esquiva los borrones"); tanda();
        G.loop((dt) => {
          paso(yo, dt, eligeYo); pinta(yo); inm -= dt; yo.s.style.opacity = inm > 0 ? 0.45 : 1;
          for (const m of malos) {
            m.v = 1.5 + G.nivel * 0.14; if (G.t > 1.5) paso(m, dt, eligeMalo); pinta(m);
            if (inm <= 0 && Math.hypot(m.x - yo.x, m.y - yo.y) < 0.55) { inm = 1.6; G.golpe(yo.x * cw, yo.y * ch, "¡Borrón!"); if (G.acabado) return; malos.forEach((q, k) => { q.c = q.x = k ? 4 : 0; q.f = q.y = yo.f > 3 ? 0 : 6; q.dir = null; }); }
          }
          for (const o of pal.slice()) if (Math.hypot(o.c - yo.x, o.f - yo.y) < 0.4) {
            pal.splice(pal.indexOf(o), 1);
            if (o.d.bien) { G.bien(1, o.s.x, o.s.y); G.quita(o.s, "jok"); } else { G.mal(fBM(o.d), o.s.x, o.s.y); G.quita(o.s, "jmalq"); if (G.acabado) return; }
          }
          if (!pal.some((o) => o.d.bien)) { G.puntos += 2; G.hud(); G.texto("Tanda limpia: +2", W / 2 - 70, H / 2); G.nivel++; tanda(); }
        });
      },
    },

    // ====================================================================== BURBUJAS DE LETRAS (apuntar y lanzar)
    {
      id: "burbujas3", nuevo: 3, color: true, n: "Burbujas de letras", mec: "Apuntar, lanzar y rebotar en las paredes", tema: "b y v, g y j, ll e y, la hache",
      desc: "Bajan burbujas con palabras a las que les falta una letra. Abajo tienes la letra que toca lanzar: arrastra el dedo para apuntar (la línea de puntos enseña el tiro, que rebota en las paredes) y suelta. Si la letra encaja en la burbuja que tocas, explota; si no, es un fallo y la burbuja sigue bajando. Si una burbuja llega a la línea de abajo, pierdes una vida.",
      ej: "Tienes la «v» y bajan «_aca» y «ca_allo»: apuntas a «_aca».",
      run(G) {
        const { W, H } = G, OX = W / 2, OY = H - 30; let burb = [], tiro = null, ang = -Math.PI / 2, acc = 9, fam = "BV", hechos = 0, carga = null, apuntando = false;
        G.z.classList.add("jcolor", "f-cielo");
        const FAMS = ["BV", "GJ", "H", "LLY"], NOM = { BV: "b y v", GJ: "g y j", H: "la hache", LLY: "ll e y" };
        const linea = G.spr("", "c-tope", 0, OY - 34); linea.style.width = W + "px";
        const guia = [...Array(9)].map(() => G.spr("", "jpunto"));
        const base = G.spr("", "c-pieza", OX - 22, OY - 22);
        const recarga = () => { if (!burb.length) return (carga = null, base.textContent = ""); const d = pick(burb).d; carga = Math.random() < 0.75 ? d.ok : pick(d.ops); if (!burb.some((b) => b.d.ok === carga)) carga = d.ok; base.textContent = carga === "" ? "sin h" : carga; base.classList.toggle("c-peq", carga === ""); };
        const nueva = () => { let d = hu(fam); for (let q = 0; q < 40 && (d.w.length > 8 || burb.some((b) => b.d.w === d.w)); q++) d = hu(fam); const s = G.spr(`${escH(d.pre)}<span class="jgap">_</span>${escH(d.post)}`, "c-flota c-burb " + pick(["c-y", "c-b", "c-g", "c-r"]), 0, 0, true); let x = 0; for (let q = 0; q < 20; q++) { x = 6 + rnd(Math.max(1, W - s.w - 12)); if (!burb.some((b) => b.s.y < 50 && x < b.s.x + b.s.w + 6 && x + s.w + 6 > b.s.x)) break; } G.mueve(s, x, -s.h); burb.push({ s, d }); if (carga == null) recarga(); };
        const apunta2 = (e) => { const p = G.xy(e); ang = clamp(Math.atan2(Math.min(p.y, OY - 20) - OY, p.x - OX), -Math.PI + 0.25, -0.25); };
        G.z.addEventListener("pointerdown", (e) => { apuntando = true; apunta2(e); }); G.z.addEventListener("pointermove", (e) => { if (apuntando) apunta2(e); });
        G.z.addEventListener("pointerup", () => { if (!apuntando) return; apuntando = false; if (tiro || carga == null || G.acabado) return; const s = G.spr(carga === "" ? "sin h" : carga, "c-pieza c-bolaL" + (carga === "" ? " c-peq" : ""), OX - 17, OY - 17); tiro = { s, letra: carga, vx: Math.cos(ang) * 640, vy: Math.sin(ang) * 640 }; base.textContent = ""; sonido(480, 0.04, "square"); });
        G.ctl.innerHTML = ""; G.regla(`Ronda de ${NOM[fam]}: lanza la letra a la palabra donde encaja`);
        G.loop((dt) => {
          acc += dt; if (acc > Math.max(1.5, 3.2 - G.nivel * 0.2) && burb.length < 6) { acc = 0; nueva(); }
          guia.forEach((g, i) => { let x = OX + Math.cos(ang) * (30 + i * 26), y = OY + Math.sin(ang) * (30 + i * 26); if (x < 0) x = -x; if (x > W) x = 2 * W - x; g.style.opacity = tiro ? 0 : 1; G.mueve(g, x - 2, y - 2); });
          for (const b of burb.slice()) {
            G.mueve(b.s, b.s.x, b.s.y + (11 + G.nivel * 2.2) * dt);
            if (b.s.y + b.s.h > OY - 34) { burb.splice(burb.indexOf(b), 1); G.fallos.push({ m: "", b: b.d.w, p: K.regla(b.d.c) }); G.quita(b.s, "jmalq"); G.golpe(b.s.x, OY - 70, "¡Llegó abajo!"); if (G.acabado) return; if (!tiro) recarga(); }
          }
          if (tiro) {
            const s = tiro.s; let x = s.x + tiro.vx * dt, y = s.y + tiro.vy * dt; if (x < 0) { x = 0; tiro.vx = Math.abs(tiro.vx); } if (x > W - 34) { x = W - 34; tiro.vx = -Math.abs(tiro.vx); } G.mueve(s, x, y);
            const b = burb.find((b) => x + 28 > b.s.x && x + 6 < b.s.x + b.s.w && y + 28 > b.s.y && y + 6 < b.s.y + b.s.h);
            if (b) {
              if (tiro.letra === b.d.ok) { burb.splice(burb.indexOf(b), 1); b.s.textContent = b.d.w; G.bien(1, b.s.x, b.s.y); G.quita(b.s, "jok"); hechos++; if (hechos % 6 === 0) { fam = FAMS[(hechos / 6) % FAMS.length]; burb.forEach((q) => q.s.remove()); burb = []; acc = 9; G.regla(`Ronda de ${NOM[fam]}: lanza la letra a la palabra donde encaja`); } }
              else G.mal({ m: b.d.pre + tiro.letra + b.d.post + (tiro.letra === "" ? " (sin h)" : ""), b: b.d.w, p: K.regla(b.d.c) }, b.s.x, b.s.y);
              s.remove(); tiro = null; if (G.acabado) return; recarga();
            } else if (y < -40) { s.remove(); tiro = null; recarga(); }
          }
        });
      },
    },

    // ====================================================================== FUSIÓN (deslizar y fundir fichas)
    {
      id: "fusion", nuevo: 3, color: true, vidas: 0, n: "Fusión", mec: "Deslizar el tablero para fundir fichas", tema: "b y v, g y j o ll e y, según la partida",
      desc: "Un tablero de cuatro por cuatro con dos clases de fichas: palabras con un hueco (blancas) y letras sueltas (de color). Desliza el dedo y todas las fichas resbalan hacia ese lado. Si una letra choca con una palabra donde encaja, se funden, la palabra se completa y desaparece. Si choca con una palabra donde no encaja, se convierte en un borrón rojo que estorba para siempre. Dos letras iguales se funden en una. Tras cada movimiento entra una ficha nueva: la partida acaba cuando el tablero se llena.",
      ej: "Tienes «_aca» a la izquierda y una «v» en la misma fila: deslizas a la izquierda y se funden en «vaca».",
      run(G) {
        const N = 4, { W, H } = G, T = Math.min(W, H - 20) / N, X0 = (W - T * N) / 2, Y0 = (H - T * N) / 2, fam = pick(["BV", "GJ", "LLY"]), LET = { BV: ["b", "v"], GJ: ["g", "j"], LLY: ["ll", "y"] }[fam];
        G.z.classList.add("jcolor", "f-folio"); let g = [...Array(N)].map(() => Array(N).fill(null)), bloqueo = false;
        for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) { const s = G.spr("", "c-celda", X0 + c * T + 3, Y0 + f * T + 3); s.style.width = s.style.height = T - 6 + "px"; }
        const pon = (t, c, f) => { G.mueve(t.s, X0 + c * T + 5, Y0 + f * T + 5); };
        const crea = (tipo, c, f) => {
          let t;
          if (tipo === "p") { let d = hu(fam); for (let q = 0; q < 60 && (d.w.length > 7 || !LET.includes(d.ok) || g.flat().some((x) => x && x.d && x.d.w === d.w)); q++) d = hu(fam); t = { tipo, d, s: G.spr(`<span>${escH(d.pre)}<span class="jgap">_</span>${escH(d.post)}</span>`, "c-fus", 0, 0, true) }; }
          else { const pals = g.flat().filter((x) => x && x.tipo === "p"); const l = pals.length && Math.random() < 0.7 ? pick(pals).d.ok : pick(LET); t = { tipo, l, s: G.spr(l, "c-fus c-let" + (l === LET[0] ? "" : " c-b")) }; }
          t.s.style.width = t.s.style.height = T - 10 + "px"; t.s.style.transition = "transform .11s linear"; g[f][c] = t; pon(t, c, f); return t;
        };
        const entra = () => { const lib = []; g.forEach((r, f) => r.forEach((x, c) => !x && lib.push([c, f]))); if (!lib.length) return; const np = g.flat().filter((x) => x && x.tipo === "p").length, nl = g.flat().filter((x) => x && x.tipo === "l").length; const [c, f] = pick(lib); crea(np <= nl ? "p" : "l", c, f); };
        const hayJugada = () => { for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) { const a = g[f][c]; if (!a) return true; for (const [dc, df] of [[1, 0], [0, 1]]) { const b = g[f + df] && g[f + df][c + dc]; if (b && a.tipo !== "x" && b.tipo !== "x" && (a.tipo !== b.tipo || (a.tipo === "l" && a.l === b.l))) return true; } } return false; };
        const mover = (dir) => {
          if (bloqueo || G.acabado || !dir) return; const [dc, df] = { d: [1, 0], i: [-1, 0], a: [0, -1], b: [0, 1] }[dir]; let movido = false; const fuera = [];
          const orden = [...Array(N).keys()]; const cs = dc > 0 ? orden.slice().reverse() : orden, fs = df > 0 ? orden.slice().reverse() : orden;
          for (const f of fs) for (const c of cs) {
            const t = g[f][c]; if (!t || t.tipo === "x") continue; let c2 = c, f2 = f;
            while (g[f2 + df] && c2 + dc >= 0 && c2 + dc < N && !g[f2 + df][c2 + dc]) { c2 += dc; f2 += df; }
            const o = g[f2 + df] && c2 + dc >= 0 && c2 + dc < N ? g[f2 + df][c2 + dc] : null;
            if (o && !o.fundida && o.tipo !== "x" && (o.tipo !== t.tipo || (t.tipo === "l" && o.l === t.l))) {
              g[f][c] = null; pon(t, c2 + dc, f2 + df); movido = true;
              if (t.tipo === "l" && o.tipo === "l") { fuera.push(t.s); o.fundida = true; }
              else {
                const p = t.tipo === "p" ? t : o, l = t.tipo === "l" ? t : o, x = X0 + (c2 + dc) * T, y = Y0 + (f2 + df) * T;
                if (l.l === p.d.ok) { g[f2 + df][c2 + dc] = null; p.s.textContent = p.d.w; p.s.classList.add("c-hecha"); fuera.push(t.s, o.s); G.bien(1, x, y); }
                else { apunta(G, { m: p.d.pre + l.l + p.d.post, b: p.d.w, p: regla(p.d.c) }, x, y); fuera.push(l.s); p.tipo = "x"; p.fundida = true; p.s.textContent = p.d.pre + l.l + p.d.post; p.s.classList.add("c-malo"); g[f2 + df][c2 + dc] = p; if (p === t) pon(p, c2 + dc, f2 + df); }
              }
            } else if (c2 !== c || f2 !== f) { g[f][c] = null; g[f2][c2] = t; pon(t, c2, f2); movido = true; }
          }
          g.flat().forEach((x) => x && x.tipo !== "x" && delete x.fundida);
          if (!movido) return; bloqueo = true; sonido(300, 0.03);
          G.tras(150, () => { fuera.forEach((s) => G.quita(s, "jpum")); if (G.combo && G.combo % 5 === 0) { const x = g.flat().find((q) => q && q.tipo === "x" && !q.limpia); if (x) { x.limpia = true; g.forEach((r) => r.forEach((q, c) => q === x && (r[c] = null))); G.quita(x.s, "jpum"); G.texto("Un borrón menos", W / 2 - 60, 30); } } entra(); bloqueo = false; if (!hayJugada()) G.tras(500, () => G.fin()); });
        };
        swipe(G, mover);
        G.botones(["Izquierda", "Arriba", "Abajo", "Derecha"], (i) => mover("iabd"[i]), "jmuni");
        G.teclas({ ArrowLeft: () => mover("i"), ArrowRight: () => mover("d"), ArrowUp: () => mover("a"), ArrowDown: () => mover("b") });
        G.regla(`Partida de ${{ BV: "b y v", GJ: "g y j", LLY: "ll e y" }[fam]}: funde cada letra con su palabra`);
        crea("p", 0, 0); crea("p", 2, 1); crea("l", 3, 3); crea("l", 1, 2);
      },
    },

    // ====================================================================== EL DISCO (lanzar al blanco que gira)
    {
      id: "disco", nuevo: 3, color: true, n: "El disco", mec: "Lanzar al blanco que gira", tema: "Agudas, llanas y esdrújulas",
      desc: "Un disco de tres colores gira arriba: aguda, llana y esdrújula. Abajo sale una palabra con su pluma. Toca para lanzar la pluma justo cuando el color correcto pasa por abajo del disco. Las plumas se quedan clavadas: si lanzas contra una pluma ya clavada, pierdes una vida. Cada seis aciertos el disco se limpia, cambia de sentido y gira más rápido.",
      ej: "Sale «cámara»: esperas a que el sector «esdrújula» quede abajo y lanzas.",
      run(G) {
        const { W, H } = G, R = Math.min(120, W * 0.32), CXD = W / 2, CYD = R + 30, YP = H - 96; let rot = 0, sent = 1, d = null, vuelo = null, clavadas = [], n = 0;
        G.z.classList.add("jcolor", "f-rayado");
        const TIP = ["aguda", "llana", "esdrújula"], COL = ["#ffe600", "#58c7ff", "#9dff6a"];
        const disco = G.spr(TIP.map((t, i) => `<b style="transform:rotate(${i * 120 + 60}deg) translateY(-${R * 0.62}px)">${t}</b>`).join(""), "c-disco", CXD - R, CYD - R, true);
        disco.style.width = disco.style.height = R * 2 + "px"; disco.style.background = `conic-gradient(${COL.map((c, i) => `${c} ${i * 120}deg ${(i + 1) * 120}deg`).join(",")})`;
        const cartel = G.spr("", "c-ficha c-cartel", 0, YP + 34); const pluma = G.spr("", "m3arma a-pluma", CXD - 16, YP - 50); pluma.style.setProperty("--tinta", "#1b2a6b");
        const otra = () => { d = tp(); for (let q = 0; q < 30 && d.w.length > 10; q++) d = tp(); cartel.textContent = d.w; cartel.w = cartel.offsetWidth; G.mueve(cartel, CXD - cartel.w / 2, YP + 34); G.mueve(pluma, CXD - 16, YP - 50); pluma.style.opacity = 1; };
        const lanza = () => { if (vuelo || G.acabado) return; vuelo = { y: YP - 50 }; sonido(480, 0.04, "square"); };
        G.z.addEventListener("pointerdown", lanza); G.botones(["Lanzar"], lanza, "jgrandes"); G.teclas({ " ": lanza, ArrowUp: lanza });
        G.regla("Lanza cuando el color correcto pase por abajo"); otra();
        G.loop((dt) => {
          rot = (rot + sent * (70 + G.nivel * 16) * dt + 360) % 360; disco.style.transform = `translate(${CXD - R}px,${CYD - R}px) rotate(${rot}deg)`;
          if (!vuelo) return; vuelo.y -= 900 * dt; G.mueve(pluma, CXD - 16, vuelo.y);
          if (vuelo.y > CYD + R - 14) return; vuelo = null;
          const local = (180 - rot + 720) % 360, sec = Math.floor(local / 120), choca = clavadas.some((a) => Math.min(Math.abs(a - local), 360 - Math.abs(a - local)) < 9);
          if (choca) { G.golpe(CXD - 40, CYD + R + 10, "¡Pluma contra pluma!"); }
          else if (TIP[sec] === d.tipo) { G.bien(1, CXD - 10, CYD + R + 6); clavadas.push(local); const c = document.createElement("i"); c.style.transform = `rotate(${local}deg) translateY(-${R + 12}px)`; disco.appendChild(c); n++; if (n % 6 === 0) { clavadas = []; disco.querySelectorAll("i").forEach((x) => x.remove()); sent = -sent; G.texto("Disco limpio", CXD - 50, CYD + R + 40); } }
          else G.mal({ m: "", b: d.w, p: K.xTipo(d) }, CXD - 20, CYD + R + 6);
          if (!G.acabado) otra();
        });
      },
    },
  ];
}
