// Variantes de cómo se corrige la palabra mal escrita al responder (pedidas por
// Paco el 2026-12-22: «ponme un menú de variantes de cómo hacer esa transición
// de cuando algo se tacha o está mal»).
//
// Lo usan dos sitios:
//   - la página de diseño tacha/, que las enseña con «Descartar», «Me gusta» y
//     «Publicar»;
//   - la App (pintarPregunta en app/juego.js), que aplica la publicada: la
//     última fila «publicada:K» de la tabla ortografia10_ab con prueba «tacha»;
//     si no hay ninguna, la A (como estaba el 2026-12-22).
// NO borres ni cambies la clave k de una variante: puede ser la publicada.
//
// corrige(el, mal, bien, k, o) cambia el contenido de el (la casilla de la
// opción o la palabra tocada en la frase) por la corrección animada.
//   o.linea   true si el va dentro de una frase o un cartel (no en una casilla)
//   o.fallo   elemento que el jugador ha tocado por error; o.fk, cómo se marca (FALLOS)
//   o.tras    elemento tras el que se escribe «Se escribe…» (variante L)
export const VARIANTES = [
  { k: "A", t: "Como está ahora", d: "La palabra queda tachada y la forma correcta aparece debajo, todo de golpe, sin movimiento." },
  { k: "B", t: "La raya se dibuja", d: "Una raya cruza la palabra de izquierda a derecha, como al tachar a mano, y después sube la forma correcta." },
  { k: "C", t: "Se sustituye", d: "La palabra se tacha, se desvanece y en su sitio queda solo la forma correcta. La casilla no cambia de tamaño." },
  { k: "D", t: "Solo la letra, corregida encima", hueca: true, letra: true, d: "Como corrige un profesor: se tacha en rojo solo la letra que falla y la buena aparece encima, en verde. La casilla queda blanca con el borde verde." },
  { k: "E", t: "La letra cambia sola", letra: true, d: "Sin tachar nada: la letra equivocada encoge y desaparece, y la buena ocupa su sitio, subrayada. Al final se lee la palabra bien escrita." },
  { k: "F", t: "Rotulador rojo", hueca: true, d: "Casilla blanca. Un trazo rojo irregular, de rotulador, tacha la palabra, y la forma correcta aparece debajo en verde." },
  { k: "G", t: "Se borra y se escribe", d: "La palabra se borra letra a letra desde el final y la forma correcta se escribe en su lugar, también letra a letra." },
  { k: "H", t: "Redondel en la falta", hueca: true, letra: true, d: "No se tacha: un redondel rojo rodea la letra que falla y debajo aparece la forma correcta en verde." },
  { k: "I", t: "Subrayador verde", hueca: true, d: "La palabra mal escrita queda pequeña y tachada, y un subrayador verde pasa por la forma correcta, que es la que destaca." },
  { k: "J", t: "Pequeña arriba, grande abajo", d: "La palabra mal escrita encoge y se tacha arriba; la forma correcta entra debajo, más grande. Se ve cuál importa." },
  { k: "K", t: "La casilla se da la vuelta", d: "La casilla gira como una ficha: por delante la palabra mal escrita, por detrás la forma correcta." },
  { k: "L", t: "La corrección, fuera de la casilla", d: "En la casilla solo se dibuja la raya sobre la palabra. La forma correcta se escribe debajo de las opciones, en una línea: «Se escribe…»." },
];

// Cómo se marca la casilla (o la palabra) que el jugador ha tocado por error cuando esa palabra está BIEN escrita.
// Paco, 2026-12-22: «da a entender que "generación" está mal porque la has puesto en rojo». La publicada es la
// última fila «fallo:K» de la misma prueba; sin ninguna, la S. La R es como estaba (casilla roja).
export const FALLOS = [
  { k: "S", t: "Dice «Bien escrita»", d: "La casilla tocada tiembla, se queda en blanco y debajo de la palabra pone «Bien escrita» (en otras preguntas, «No era esta»). Lo único rojo es el «Mal»." },
  { k: "T", t: "Solo tiembla", d: "La casilla tocada tiembla y queda con el borde más grueso, sin color. Lo único rojo es el «Mal»." },
  { k: "U", t: "Las demás se apagan", d: "La casilla tocada tiembla y después las tres bien escritas se atenúan: solo destaca la que tenía la falta." },
  { k: "V", t: "Etiqueta «Tu respuesta»", d: "La palabra se queda como estaba y en la esquina de la casilla aparece una etiqueta roja pequeña: «Tu respuesta»." },
  { k: "R", t: "Casilla roja (como estaba)", d: "La casilla tocada se pinta entera de rojo. Es lo que da a entender que esa palabra está mal escrita." },
];
export const falloDe = (filas) => filas.reduce((k, f) => (/^fallo:/.test(f.elegida) && FALLOS.some((v) => v.k === f.elegida.slice(6)) ? f.elegida.slice(6) : k), "S");

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Parte las dos formas en lo que comparten y lo que cambia:
// «munizipal» y «municipal» dan { pre: "muni", x: "z", y: "c", suf: "ipal" }.
// Si no comparten casi nada, o cambia más de una palabra, se trata la palabra entera.
export function partes(mal, bien) {
  const a = [...mal], b = [...bien];
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const x = a.slice(i, a.length - j).join(""), y = b.slice(i, b.length - j).join("");
  if (i + j < 2 || /\s/.test(x + y) || !x || !y || x.length > 3 || y.length > 3) return { pre: "", x: mal, y: bien, suf: "", entera: true };
  return { pre: a.slice(0, i).join(""), x, y, suf: a.slice(a.length - j).join("") };
}

const TRAZO = `<svg class="tc-r" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M1 12 C 14 5, 24 17, 38 10 S 60 5, 72 12 S 90 13, 99 8" pathLength="1"/></svg>`;

export function corrige(el, mal, bien, k = "A", o = {}) {
  const v = VARIANTES.find((z) => z.k === k) || VARIANTES[0];
  const p = v.letra ? partes(mal, bien) : { pre: "", x: mal, y: bien, suf: "", entera: true };
  const n = Math.max([...mal].length, [...bien].length);
  el.classList.remove("tc-hueca", "tc-gira");
  if (v.hueca && !o.linea) el.classList.add("tc-hueca");
  if (v.k === "K" && !o.linea) el.classList.add("tc-gira");
  el.setAttribute("aria-label", `${mal}, mal escrita. Se escribe ${bien}`);
  el.innerHTML = `<span class="tc tc-${v.k}${o.linea ? " tc-linea" : " tc-caja"}${v.hueca || o.linea || o.color ? " tc-color" : ""}${p.entera ? " tc-entera" : ""}" style="--n:${n}">`
    + `<span class="tc-m">${esc(p.pre)}<span class="tc-x"><span class="tc-z">${esc(p.x)}</span><span class="tc-y">${esc(p.y)}</span></span>${esc(p.suf)}${TRAZO}</span>`
    + `<span class="tc-b">${esc(p.pre)}<span class="tc-n">${esc(p.y)}</span>${esc(p.suf)}</span></span>`;
  if (v.k === "L" && o.tras) {
    o.tras.parentNode.querySelectorAll(".tc-fuera").forEach((z) => z.remove());
    o.tras.insertAdjacentHTML("afterend", `<p class="tc-fuera">Se escribe «<b>${esc(bien)}</b>».</p>`);
  }
  el.classList.add("tc-on");
  if (o.fallo && o.fallo !== el) marcaFallo(o.fallo, o.fk, { linea: o.linea, texto: "Bien escrita" });
}

// Marca lo que el jugador ha tocado por error cuando NO es algo mal escrito (una palabra correcta, «Bien», «Aguda»…):
// no se pinta de rojo, para que no parezca que la falta está ahí. texto: lo que dice la variante S debajo.
export function marcaFallo(f, fk, o = {}) {
  if (!FALLOS.some((z) => z.k === fk)) fk = "S";
  if (fk === "R") return f.classList.add("mal");
  f.classList.remove("mal"); f.classList.add("tf", "tf-" + fk, "tc-tiembla");
  if (fk === "U") f.closest(".ops, .sils, .frase, .cartel")?.classList.add("tf-apaga");
  if (o.linea) return f.classList.add("tf-linea");
  if (fk === "S") f.insertAdjacentHTML("beforeend", `<small class="tf-nota">${esc(o.texto || "No era esta")}</small>`);
  if (fk === "V") f.insertAdjacentHTML("beforeend", `<small class="tf-eti">Tu respuesta</small>`);
}

export const publicadaDe = (filas) => filas.reduce((k, f) => (/^publicada:/.test(f.elegida) && VARIANTES.some((v) => v.k === f.elegida.slice(10)) ? f.elegida.slice(10) : k), "A");

// Colores: fuera del reto del día todo va en blanco y negro (--m y --b valen el
// color del texto). En el reto (.q-reto), las casillas blancas y las frases
// usan el rojo y el verde de la App.
export const CSS = `
.tc { --m: currentColor; --b: currentColor; --s: var(--bg, #fff); display: inline-grid; justify-items: center; align-items: center; vertical-align: baseline; max-width: 100%; }
.q-reto .tc.tc-color { --m: var(--rojo, #c81e1e); --b: var(--verde, #15803d); --s: var(--sobre, #fff); }
.cartel .tc { --s: #000; }
.q-reto .cartel .tc { --m: #ff8a8a; --b: #6fe39a; --s: #000; }
html.oscuro .q-reto .cartel .tc { --m: #007575; --b: #901c65; }
.tc-caja { display: grid; }
.tc-linea { grid-auto-flow: column; column-gap: .3em; }
.tc-m, .tc-b { position: relative; white-space: nowrap; }
.tc-y, .tc-r { display: none; }
.tc-x { position: relative; }
.op.tc-hueca.tc-hueca.tc-hueca.tc-hueca { background: var(--bg, #fff) !important; color: var(--ink, #000) !important; }
.tc-linea .tc-b { background: var(--b); color: var(--s); padding: 0 6px; }
.frase + .tc-fuera, .cartel + .tc-fuera { margin: -6px 0 14px; }
.tc-fuera { margin: 14px 0 0; font-size: 19px; animation: tc-sube .3s .45s ease both; }
.tc-tiembla { animation: tc-tiembla .4s ease; }
@keyframes tc-tiembla { 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(4px); } }
@keyframes tc-raya { from { transform: scaleX(0); } }
@keyframes tc-sube { from { opacity: 0; transform: translateY(8px); } }
@keyframes tc-entra { from { opacity: 0; } }
@keyframes tc-sale { to { opacity: 0; } }
@keyframes tc-salta { from { opacity: 0; transform: scale(.5); } 70% { transform: scale(1.12); } }

/* El fallo: la casilla o la palabra tocada por error, que está bien escrita, no se pinta de rojo */
.tf { position: relative; }
.tf-nota { display: block; font: 600 .68em/1.2 var(--sans, sans-serif); margin-top: 2px; animation: tc-entra .3s .35s both; }
.tf-T:not(.tf-linea) { box-shadow: inset 0 0 0 3px currentColor; }
.tf-eti { position: absolute; top: -10px; left: 8px; background: var(--rojo, #c81e1e); color: var(--sobre, #fff); font: 700 11px/1 var(--sans, sans-serif); padding: 3px 6px; animation: tc-entra .25s .2s both; }
.tf-apaga button:not(.tc-on):not(.ok) { opacity: .3; transition: opacity .4s .5s; }
.tf-linea { outline: 2px solid currentColor; }
.tf-linea.tf-U { outline: 0; }
.tf-linea.tf-V { outline: 2px solid var(--rojo, #c81e1e); }

.palabra .tc-b { color: var(--b); }

/* A: como está ahora */
.tc-A .tc-m { text-decoration: line-through; text-decoration-thickness: 3px; }
.tc-A.tc-linea .tc-m { opacity: .6; }

/* Raya dibujada (B, C, J, L) */
.tc-B .tc-m::after, .tc-C .tc-m::after, .tc-J .tc-m::after, .tc-L .tc-m::after, .tc-I .tc-m::after { content: ""; position: absolute; left: -4%; right: -4%; top: 54%; height: 3px; background: var(--m); transform-origin: left; animation: tc-raya .35s .15s ease-out both; }
.tc-B .tc-m { color: var(--m); }
.tc-B .tc-b { animation: tc-sube .3s .55s ease both; }

/* C, G y K: la buena ocupa el sitio de la mala */
.tc-C > *, .tc-G > *, .tc-K > * { grid-area: 1 / 1; }
.tc-C .tc-m { color: var(--m); animation: tc-sale .3s .75s ease both; }
.tc-C .tc-b { animation: tc-entra .35s .95s ease both; }

/* D: solo la letra, con la buena encima */
.tc-D .tc-b { display: none; }
.tc-D { padding-top: .75em; }
.tc-D.tc-linea { padding-top: 0; }
.tc-D.tc-entera .tc-y { bottom: 100%; }
.tc-D .tc-x { color: var(--m); }
.tc-D .tc-x::after { content: ""; position: absolute; left: -12%; right: -12%; top: 56%; height: 3px; background: var(--m); transform: rotate(-18deg); animation: tc-entra .2s .15s both; }
.tc-D.tc-entera .tc-x::after { transform: none; left: -3%; right: -3%; }
.tc-D .tc-y { display: block; position: absolute; left: 50%; bottom: 82%; translate: -50% 0; color: var(--b); font-size: .78em; line-height: 1; white-space: nowrap; animation: tc-salta .35s .45s ease both; }

/* E: la letra cambia sola */
.tc-E .tc-b { display: none; }
.tc-E .tc-z { display: inline-block; animation: tc-encoge .35s .35s ease both; }
.tc-E .tc-y { display: inline-block; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 4px; animation: tc-crece .35s .7s ease both; }
@keyframes tc-encoge { to { font-size: 0; opacity: 0; } }
@keyframes tc-crece { from { font-size: 0; opacity: 0; } }
.tc-E.tc-linea .tc-m { background: var(--b); color: var(--s); padding: 0 6px; }

/* F: rotulador rojo */
.tc-F .tc-r { display: block; position: absolute; left: -6%; top: 0; width: 112%; height: 100%; overflow: visible; }
.tc-F .tc-r path { fill: none; stroke: var(--m); stroke-width: 4; stroke-linecap: round; vector-effect: non-scaling-stroke; stroke-dasharray: 1; animation: tc-trazo .45s .15s ease-out both; }
@keyframes tc-trazo { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.tc-F .tc-b { animation: tc-sube .3s .65s ease both; }
.tc-F.tc-caja .tc-b { color: var(--b); }

/* G: se borra y se escribe */
.tc-G .tc-m { animation: tc-borra .5s .3s steps(var(--n)) both; }
.tc-G .tc-b { animation: tc-escribe .55s .9s steps(var(--n)) both; }
@keyframes tc-borra { from { clip-path: inset(0 0 0 0); } to { clip-path: inset(0 0 0 100%); } }
@keyframes tc-escribe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 -8px 0 -8px); } }
.tc-G .tc-m { clip-path: inset(0 0 0 100%); }

/* H: redondel en la falta */
.tc-H .tc-x::after { content: ""; position: absolute; inset: -.12em -.28em; border: 3px solid var(--m); border-radius: 50%; animation: tc-salta .35s .15s ease both; }
.tc-H.tc-entera .tc-x::after { inset: -.05em -.4em; border-radius: 999px; }
.tc-H .tc-b { animation: tc-sube .3s .55s ease both; }
.tc-H.tc-caja .tc-b { color: var(--b); }
.tc-H.tc-caja { row-gap: .18em; }
.tc-H.tc-linea { column-gap: .55em; }

/* I: subrayador verde */
.tc-I .tc-m { font-size: .8em; }
.tc-I .tc-m::after { height: 2px; }
.tc-I .tc-b, .tc-I.tc-linea .tc-b { color: inherit; padding: 0 6px; background: linear-gradient(color-mix(in srgb, var(--b) 38%, transparent), color-mix(in srgb, var(--b) 38%, transparent)) no-repeat 0 60% / 100% 62%; animation: tc-pinta .45s .5s ease-out both; }
@keyframes tc-pinta { from { background-size: 0 62%; } }

/* J: pequeña arriba, grande abajo */
.tc-J .tc-m { animation: tc-achica .3s .1s ease both; opacity: .8; }
@keyframes tc-achica { from { font-size: 1em; } to { font-size: .72em; } }
.tc-J .tc-m { font-size: .72em; }
.tc-J .tc-b { font-size: 1.15em; animation: tc-salta .35s .45s ease both; }
.tc-J.tc-linea .tc-b { font-size: 1em; }

/* K: la casilla se da la vuelta */
.tc-gira { animation: tc-gira .7s .1s ease-in-out both; }
@keyframes tc-gira { 50% { transform: perspective(600px) rotateX(90deg); } }
.tc-K .tc-m { animation: tc-fuera .01s .45s both; }
.tc-K .tc-b { animation: tc-dentro .01s .45s both; }
.tc-K.tc-linea .tc-m { animation: tc-sale .25s .35s ease both; }
.tc-K.tc-linea .tc-b { animation: tc-salta .3s .6s ease both; }
@keyframes tc-fuera { to { visibility: hidden; } }
@keyframes tc-dentro { from { visibility: hidden; } }

/* L: la corrección, fuera de la casilla */
.tc-L .tc-b { display: none; }
`;

export function poneCSS(doc = document) {
  if (doc.getElementById("tc-css")) return;
  const s = doc.createElement("style"); s.id = "tc-css"; s.textContent = CSS; doc.head.appendChild(s);
}
