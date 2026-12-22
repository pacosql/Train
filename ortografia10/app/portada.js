// Ortografía10 — variantes de la portada de la App (el menú principal).
//
// Paco las compara en ortografia10/portada/ («Descartar», «Me gusta»,
// «Publicar»). La que publica se apunta en ortografia10_ab (prueba «portadas»,
// valor «publicada:<k>») y menu() de app/juego.js la pinta con pinta(k, p).
// La «a» es la portada de siempre y vive en juego.js; la 01 y la 02 son las
// antiguas C y D de la prueba A/B «portada» (abPortada en juego.js), por eso
// solo llevan `ab`.
//
// Para añadir una variante: una fila en VARIANTES y una función en PINTA.
// Solo blanco y negro, sin iconos; las clases empiezan por «pt-».
// Cada variante debe llevar un <nav class="mnu"> (así reconoce la App que está
// en la portada), botones con data-ir (reto, practicar, juegos, reels, fichas)
// y enlaces .sc-a con data-sc (progreso, compartir, jugar): juego.js les pone
// la acción.
//
// p = { sc: HTML del marcador elegido, r: reto de hoy ({aciertos, total}) o null,
//       d: { nota, dif, racha, fx, fm }, it: { reto, practicar, juegos, reels,
//       fichas } con { t, d }, cita: HTML, lema: HTML, fecha: «martes, 22 de
//       diciembre», hoyN: respuestas de hoy }

export const VARIANTES = [
  { k: "a", t: "La de hoy", d: "El marcador de cuatro casillas, la lista de secciones y la frase del día." },
  { k: "01", ab: "c", t: "La nota manda", d: "La nota arriba, a lo ancho y en grande, con su gráfica. Debajo, las otras tres cifras en una fila." },
  { k: "02", ab: "d", t: "Primero se juega", d: "El reto del día arriba, en negro. Debajo, las cifras en una fila y el resto del menú." },
  { k: "03", t: "Primera plana", d: "Como la portada de un periódico: la fecha, el reto como titular y, al lado de las secciones, tu marcador en una columna." },
  { k: "04", t: "Botones en rejilla", d: "Tres cifras arriba y las secciones como botones grandes: el reto a lo ancho y las otras cuatro de dos en dos." },
  { k: "05", t: "Solo lo esencial", d: "Lo mínimo: la nota enorme, un botón negro para el reto y las demás secciones en dos líneas." },
  { k: "06", t: "La frase primero", d: "La frase del día abre la portada en letra grande. Después, las secciones y, al final, el marcador." },
  { k: "07", t: "Índice numerado", d: "Las secciones numeradas, como el índice de un periódico, con las cifras en una fila arriba." },
  { k: "08", t: "Cabecera en negro", d: "Un bloque negro con la nota y el botón del reto. Debajo, las cifras y las demás secciones." },
  { k: "09", t: "Hoy toca", d: "El plan del día en tres pasos, con lo que ya has hecho hoy: el reto, entrenar y un vídeo corto." },
  // Tanda del 2026-12-22 por la tarde: a Paco le gustó la 04 (las tres cifras en una fila y los botones en rejilla).
  { k: "10", t: "Tres cifras y lista", d: "Las tres cifras de la 04 arriba y, debajo, las secciones en la lista de siempre." },
  { k: "11", t: "Rejilla sin texto", d: "Como la 04, con los botones más bajos y solo el nombre de cada sección. Cabe todo en una pantalla." },
  { k: "12", t: "Cifras en negro", d: "Como la 04, con las tres cifras en una franja negra." },
  { k: "13", t: "Cifras grandes", d: "Como la 04, con las cifras más grandes y sin el botón del reto en negro: los cinco botones iguales." },
  { k: "14", t: "Seis botones", d: "Las tres cifras y seis botones iguales, de dos en dos: las cinco secciones y «Tu progreso»." },
  { k: "15", t: "Botones a lo ancho", d: "Las tres cifras y, debajo, un botón por sección a todo lo ancho." },
  { k: "16", t: "Cuatro cifras", d: "Como la 04, con una cuarta cifra: los días seguidos." },
  { k: "17", t: "Cifras con remate", d: "Como la 04, con una frase bajo cada cifra: si sube la nota, si las faltas quitan puntos y qué dicen de ti los gazapos." },
  // Tanda del 2026-12-22 por la noche. Paco: le gusta el marcador de cuatro casillas de la publicada, pero no
  // la cabecera (la doble línea bajo «Ortografía10», el hueco y otra línea). `cab` cambia la cabecera (CSS
  // body[data-cab]); las que no tienen función en PINTA llevan el cuerpo de la A.
  { k: "18", t: "La de hoy con la frase arriba", d: "Exactamente la portada de hoy, con la frase del día arriba del todo." },
  { k: "19", cab: "una", t: "Una sola línea", d: "La de hoy sin la doble línea ni el hueco: el nombre y, justo debajo, la línea del marcador." },
  { k: "20", cab: "caja", t: "Marcador en caja", d: "La cabecera sin líneas y el marcador cerrado en un recuadro, como una ficha." },
  { k: "21", cab: "negra", t: "Franja negra", d: "El nombre y el saludo en una franja negra a todo lo ancho; el marcador sale de ella sin más líneas." },
  { k: "22", cab: "diario", t: "Cabecera de periódico", d: "El nombre grande y centrado; debajo, una línea con la fecha y el saludo, y el marcador pegado." },
  { k: "23", cab: "partido", t: "Logo partido", d: "El logo en tres líneas («Orto-», «grafía», «10») a la izquierda y una sola línea antes del marcador." },
  { k: "24", cab: "saludo", t: "Saludo grande", d: "El nombre de la App en pequeño y un «Hola, Paco» grande con la fecha antes del marcador." },
  { k: "25", cab: "fina", t: "Líneas finas", d: "Todas las líneas de un solo grosor, fino: cabecera, marcador y menú." },
  { k: "26", cab: "caja", t: "Caja y botones", d: "El marcador en caja de la 20 con los botones en rejilla de la 04." },
  { k: "27", cab: "una", t: "Frase, cifras y botones", d: "La frase del día arriba, las tres cifras y los botones en rejilla: lo que te gusta de la 04 y la 06." },
  { k: "28", cab: "diario", t: "Periódico con tres cifras", d: "La cabecera de periódico de la 22 con las tres cifras y los botones de la 04." },
  { k: "29", cab: "mneg", t: "Marcador en negro", d: "La de hoy con una sola línea y el marcador de cuatro casillas en negro, con las cifras en blanco." },
  { k: "30", cab: "partido", t: "Logo partido y frase arriba", d: "El logo en tres líneas, la frase del día arriba y, debajo, el marcador y el menú de hoy." },
];

const f2 = (x) => (x == null ? "—" : x.toFixed(2).replace(".", ","));
const n = (x) => (x == null ? "—" : String(x));
const mayus = (t) => t.replace(/^./, (c) => c.toUpperCase());
const tend = (d) => (d.dif == null ? (d.nota == null ? "Juega para tener nota." : "Tu primera semana.") : Math.abs(d.dif) < 0.05 ? "Igual que hace una semana." : `${d.dif > 0 ? "Sube" : "Baja"} ${Math.abs(d.dif).toFixed(1).replace(".", ",")} esta semana.`);
const mi = (ir, x, extra = "", cls = "mi") => `<button class="${cls}" data-ir="${ir}">${extra}<span class="pt-tx"><b>${x.t}</b><small>${x.d}</small></span></button>`;
const prog = (t = "Ver tu progreso") => `<a href="#" class="sc-a" data-sc="progreso">${t}</a>`;
const comp = (p) => (p.r ? `<a href="#" class="sc-a" data-sc="compartir">Compartir el reto de hoy</a>` : "");
// Con el reto de hoy hecho no se ofrece «Volver a jugar» en el menú (Paco, 2026-12-22): las listas
// quitan esa entrada y los botones grandes pasan a enseñar el resultado, que lleva a compartirlo.
const rb = (p) => (p.r ? { ir: "compartir", t: `Has sacado ${p.r.aciertos} de ${p.r.total} en el reto de hoy`, d: "Ver el resultado y compartirlo." } : { ir: "reto", ...p.it.reto });
const lista = (p) => (p.r ? resto : ["reto", ...resto]);
const pie = (p) => `${p.cita}${p.lema}`;
// Fila de cifras: la nota, las faltas en dos folios, los gazapos en diez mensajes y, si se pide, la racha.
// cls añade clases (pt-tneg: franja negra; pt-tgr: cifras grandes); rem pone una frase bajo cada cifra.
function tira(p, { nota = true, racha = false, cls = "", rem = false } = {}) {
  const d = p.d, c = [];
  if (nota) c.push(["Tu nota", f2(d.nota), tend(d)]);
  c.push([d.fx === 1 ? "Falta en dos folios de examen" : "Faltas en dos folios de examen", n(d.fx), d.fx == null ? "" : d.fx > 2 ? "Y eso quita puntos." : "Con dos o menos no restan."]);
  c.push([d.fm === 1 ? "Gazapo en diez mensajes" : "Gazapos en diez mensajes", n(d.fm), d.fm == null ? "" : d.fm > 0 ? "Y eso dice mucho de ti." : "Y eso habla bien de ti."]);
  if (racha) c.push([d.racha === 1 ? "Día seguido" : "Días seguidos", n(d.racha), d.racha ? "Sin fallar un día." : "Juega hoy para empezar."]);
  return `<section class="pt-tira ${cls}" style="--n:${c.length}">${c.map(([k, v, r]) => `<div><b>${v}</b><span>${k}</span>${rem && r ? `<small>${r}</small>` : ""}</div>`).join("")}</section>`;
}
// Botones en rejilla de la 04: el del reto a lo ancho (en negro, salvo que se pida igual que los demás) y los otros cuatro.
const rej = (p, { cls = "", neg = true } = {}) => `<nav class="mnu pt-rej ${cls}">
      ${mi(rb(p).ir, rb(p), "", "pt-bot pt-ancho" + (neg ? " pt-neg" : ""))}
      ${resto.map((k) => mi(k, p.it[k], "", "pt-bot")).join("")}
    </nav>`;
const enlaces = (p, c = true) => `<p class="pt-enl">${prog()}${c ? comp(p) : ""}</p>`;
const resto = ["practicar", "juegos", "reels", "fichas"];

// El cuerpo de la portada de hoy (A): el marcador elegido y la lista de secciones.
const base = (p) => `${p.sc}<nav class="mnu">${lista(p).map((k) => mi(k, p.it[k])).join("")}</nav>`;
const citaA = (p) => `<div class="pt-cita-a">${p.cita}</div>`;

const PINTA = {
  "18": (p) => `${citaA(p)}${base(p)}${p.lema}`,
  "24": (p) => `<button class="pt-hola" data-yo>Hola, <u>${p.nombre}</u></button><p class="pt-fecha2">${mayus(p.fecha)}</p>${base(p)}${pie(p)}`,
  "26": (p) => `${p.sc}${rej(p)}${pie(p)}`,
  "27": (p) => `${citaA(p)}${tira(p)}${enlaces(p, false)}${rej(p)}${p.lema}`,
  "28": (p) => `${tira(p)}${enlaces(p, false)}${rej(p)}${pie(p)}`,
  "30": (p) => `${citaA(p)}${base(p)}${p.lema}`,
  "03": (p) => `
    <p class="pt-fecha">${mayus(p.fecha)}</p>
    <nav class="mnu pt-plana">
      <button class="pt-lead" data-ir="${p.r ? "compartir" : "reto"}"><span class="pt-k">Reto del día</span><b>${p.r ? `Has sacado ${p.r.aciertos} de ${p.r.total}` : "Diez preguntas cronometradas"}</b><small>${p.r ? "Ver el resultado y compartirlo." : "El mismo para todos. Jugar ahora."}</small></button>
      <div class="pt-cols">
        <div class="pt-sec">${resto.map((k) => mi(k, p.it[k])).join("")}</div>
        <aside class="pt-lat">
          <span class="pt-k">Tu marcador</span>
          <div><b>${f2(p.d.nota)}</b><span>Tu nota a día de hoy</span></div>
          <div><b>${n(p.d.fx)}</b><span>${p.d.fx === 1 ? "Falta" : "Faltas"} en dos folios de examen</span></div>
          <div><b>${n(p.d.fm)}</b><span>${p.d.fm === 1 ? "Gazapo" : "Gazapos"} en diez mensajes</span></div>
          <div><b>${n(p.d.racha)}</b><span>${p.d.racha === 1 ? "Día seguido" : "Días seguidos"}</span></div>
          <p>${prog()}</p>
        </aside>
      </div>
    </nav>
    ${pie(p)}`,
  "04": (p) => `${tira(p)}${enlaces(p, false)}${rej(p)}${pie(p)}`,
  "10": (p) => `${tira(p)}${enlaces(p)}<nav class="mnu pt-l10">${lista(p).map((k) => mi(k, p.it[k])).join("")}</nav>${pie(p)}`,
  "11": (p) => `${tira(p)}${enlaces(p, false)}${rej(p, { cls: "pt-sin" })}${pie(p)}`,
  "12": (p) => `${tira(p, { cls: "pt-tneg" })}${enlaces(p, false)}${rej(p)}${pie(p)}`,
  "13": (p) => `${tira(p, { cls: "pt-tgr" })}${enlaces(p, false)}${rej(p, { neg: false })}${pie(p)}`,
  "14": (p) => `${tira(p)}
    <nav class="mnu pt-rej pt-seis">
      ${mi(rb(p).ir, rb(p), "", "pt-bot pt-neg")}
      ${resto.map((k) => mi(k, p.it[k], "", "pt-bot")).join("")}
      <a href="#" class="sc-a pt-bot" data-sc="progreso"><span class="pt-tx"><b>Tu progreso</b><small>Tu nota por áreas y cómo ha cambiado.</small></span></a>
    </nav>
    ${pie(p)}`,
  "15": (p) => `${tira(p)}${enlaces(p, false)}
    <nav class="mnu pt-col">
      ${mi(rb(p).ir, rb(p), "", "pt-bot pt-neg")}
      ${resto.map((k) => mi(k, p.it[k], "", "pt-bot")).join("")}
    </nav>
    ${pie(p)}`,
  "16": (p) => `${tira(p, { racha: true })}${enlaces(p, false)}${rej(p)}${pie(p)}`,
  "17": (p) => `${tira(p, { rem: true })}${enlaces(p, false)}${rej(p)}${pie(p)}`,
  "05": (p) => `
    <section class="pt-nota">
      <span class="pt-k">Tu nota a día de hoy</span>
      <b>${f2(p.d.nota)}<span> / 10</span></b>
      <small>${tend(p.d)} ${prog()}</small>
    </section>
    <nav class="mnu pt-min">
      ${mi(rb(p).ir, rb(p), "", "pt-bot pt-neg")}
      <div class="pt-otros">${resto.map((k) => `<button data-ir="${k}">${p.it[k].t}</button>`).join("")}</div>
    </nav>
    ${pie(p)}`,
  "06": (p) => `
    <div class="pt-cita-g">${p.cita}</div>
    <nav class="mnu">${lista(p).map((k) => mi(k, p.it[k])).join("")}</nav>
    ${p.sc}
    ${p.lema}`,
  "07": (p) => `
    ${tira(p)}${enlaces(p)}
    <nav class="mnu pt-num">${lista(p).map((k, i) => mi(k, p.it[k], `<i>${i + 1}</i>`)).join("")}</nav>
    ${pie(p)}`,
  "08": (p) => `
    <section class="pt-negro">
      <span class="pt-k">Tu nota a día de hoy</span>
      <b>${f2(p.d.nota)}<span> / 10</span></b>
      <small>${tend(p.d)}</small>
    </section>
    <nav class="mnu pt-tras">
      <button class="pt-bl" data-ir="${rb(p).ir}"><b>${rb(p).t}</b><small>${rb(p).d}</small></button>
      ${tira(p, { nota: false, racha: true })}${enlaces(p, false)}
      <div class="pt-lista">${resto.map((k) => mi(k, p.it[k])).join("")}</div>
    </nav>
    ${pie(p)}`,
  "09": (p) => {
    const paso = (i, ir, t, d, est) => `<button class="pt-paso" data-ir="${ir}"><i>${i}</i><span class="pt-tx"><b>${t}</b><small>${d}</small></span><em>${est}</em></button>`;
    return `
    <span class="pt-k">${mayus(p.fecha)}</span>
    <h2 class="pt-h">Hoy toca</h2>
    <nav class="mnu pt-plan">
      ${paso(1, p.r ? "compartir" : "reto", "Reto del día", p.r ? "Hecho. Ver el resultado y compartirlo." : "Diez preguntas cronometradas. El mismo para todos.", p.r ? `${p.r.aciertos} de ${p.r.total}` : "Pendiente")}
      ${paso(2, "practicar", "Entrenar", "Diez preguntas a tu nivel, con su explicación.", p.hoyN ? `${p.hoyN} ${p.hoyN === 1 ? "pregunta" : "preguntas"} hoy` : "Pendiente")}
      ${paso(3, "reels", "Un vídeo corto", "Para aprender sin esfuerzo, en un rato de descanso.", "Cuando quieras")}
      <span class="pt-k pt-ad">Además</span>
      <div class="pt-dos">${mi("juegos", p.it.juegos, "", "pt-bot")}${mi("fichas", p.it.fichas, "", "pt-bot")}</div>
    </nav>
    ${tira(p, { racha: true })}${enlaces(p, false)}
    ${pie(p)}`;
  },
};

export const tiene = (k) => !!PINTA[k];
export const pinta = (k, p) => PINTA[k](p);

export const CSS = `
.pt-k { display: block; font-size: 13px; font-weight: 600; }
.pt-tx { display: block; min-width: 0; }
.pt-enl { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 14px; margin: 8px 0 18px; }
.pt-enl a, .pt-lat a, .pt-nota a { color: #000; font-weight: 700; text-underline-offset: 3px; }
.pt-tira { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); border-top: 2px solid #000; border-bottom: 1px solid #000; margin: 14px 0 0; }
.pt-tira div { padding: 10px 8px; border-right: 1px solid #000; }
.pt-tira div:first-child { padding-left: 0; }
.pt-tira div:last-child { border-right: 0; padding-right: 0; }
.pt-tira b { display: block; font-family: var(--disp); font-weight: 800; font-size: 28px; line-height: 1.1; }
.pt-tira span { display: block; font-size: 13px; line-height: 1.25; margin-top: 2px; }
.pt-bot { display: block; width: 100%; text-align: left; background: #fff; color: #000; border: 2px solid #000; padding: 14px 12px; font: inherit; cursor: pointer; }
.pt-bot b { display: block; font-family: var(--disp); font-weight: 800; font-size: 20px; line-height: 1.15; }
.pt-bot small { display: block; font-size: 14px; line-height: 1.3; margin-top: 4px; color: #000; }
.pt-neg { background: #000; color: #fff; }
.pt-neg b { font-size: 24px; }
.pt-neg small { color: #fff !important; }
.mnu.pt-rej, .mnu.pt-min, .mnu.pt-plana, .mnu.pt-tras, .mnu.pt-plan { border-top: 0; }

.pt-fecha { font-size: 14px; font-weight: 600; margin: 12px 0 0; padding: 6px 0; border-top: 1px solid #000; border-bottom: 1px solid #000; }
.pt-lead { display: block; width: 100%; text-align: left; background: none; color: #000; border: 0; border-bottom: 4px double #000; padding: 16px 0 16px; font: inherit; cursor: pointer; }
.pt-lead b { display: block; font-family: var(--disp); font-weight: 800; font-size: 34px; line-height: 1.05; letter-spacing: -.02em; margin: 4px 0 8px; }
.pt-lead small { display: block; font-size: 15px; color: #000; text-decoration: underline; text-underline-offset: 3px; }
.pt-cols { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); }
.pt-sec { padding-right: 12px; border-right: 1px solid #000; }
.pt-sec .mi { border-bottom: 1px solid #000; }
.pt-sec .mi:last-child { border-bottom: 0; }
.pt-sec .mi b { font-size: 19px; }
.pt-lat { padding: 14px 0 0 12px; }
.pt-lat div { padding: 8px 0; border-bottom: 1px solid #000; }
.pt-lat div b { display: block; font-family: var(--disp); font-weight: 800; font-size: 26px; line-height: 1.1; }
.pt-lat div span { display: block; font-size: 13px; line-height: 1.25; }
.pt-lat p { font-size: 14px; margin: 8px 0 0; }

.pt-rej { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.pt-rej .pt-ancho { grid-column: 1 / -1; padding: 18px 14px; }
.pt-rej .pt-bot:not(.pt-ancho) { min-height: 118px; }
.pt-rej .pt-ancho:not(.pt-neg) b { font-size: 24px; }
.pt-sin .pt-bot small { display: none; }
.pt-sin .pt-bot:not(.pt-ancho) { min-height: 0; padding: 22px 12px; }
.pt-sin .pt-ancho small { display: block; }
.pt-seis .pt-neg { grid-column: auto; padding: 14px 12px; }
.pt-seis .pt-neg b { font-size: 20px; }
.pt-seis .pt-bot { min-height: 118px; text-decoration: none; }
.pt-seis { margin-top: 14px; }
.pt-col { display: grid; gap: 10px; }
.mnu.pt-col, .mnu.pt-l10 { border-top: 0; }
.pt-l10 { border-top: 1px solid #000 !important; }
.pt-tneg { background: #000; color: #fff; border: 0; }
.pt-tneg div { border-right-color: #fff; padding: 12px 10px; }
.pt-tneg div:first-child { padding-left: 12px; }
.pt-tneg div:last-child { padding-right: 12px; }
.pt-tgr b { font-size: 40px; letter-spacing: -.02em; }
.pt-tira small { display: block; font-size: 13px; line-height: 1.25; margin-top: 6px; font-weight: 700; color: inherit; }

.pt-nota { margin: 18px 0 20px; }
.pt-nota > b { display: block; font-family: var(--disp); font-weight: 800; font-size: 88px; line-height: 1; letter-spacing: -.03em; margin: 2px 0 6px; }
.pt-nota > b span { font-size: 24px; font-weight: 600; letter-spacing: 0; }
.pt-nota small { display: block; font-size: 15px; color: #000; }
.pt-min .pt-neg { padding: 20px 14px; }
.pt-min .pt-enl { margin: 10px 0 0; }
.pt-otros { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); margin-top: 18px; border-top: 1px solid #000; }
.pt-otros button { background: none; color: #000; border: 0; border-bottom: 1px solid #000; padding: 16px 0; text-align: left; font-family: var(--disp); font-weight: 800; font-size: 20px; cursor: pointer; }
.pt-otros button:nth-child(odd) { border-right: 1px solid #000; }
.pt-otros button:nth-child(even) { padding-left: 14px; }

.pt-cita-g .cita { border-top: 0; padding-top: 8px; margin-bottom: 22px; }
.pt-cita-g .cita blockquote { font-size: 30px; line-height: 1.25; margin: 10px 0 12px; }
.pt-cita-g .cita figcaption { font-size: 14px; }
.pt-cita-g + .mnu { border-top: 2px solid #000; margin-bottom: 0; }
.pt-cita-g + .mnu .mi:last-child { border-bottom: 0; }
.pt-cita-g ~ .score { margin-top: 0; }

.pt-num .mi { display: grid; grid-template-columns: 44px minmax(0, 1fr); align-items: center; }
.pt-num .mi i { font-family: var(--disp); font-style: normal; font-weight: 800; font-size: 40px; line-height: 1; }
.mnu.pt-num { border-top: 0; }

.pt-negro { background: #000; color: #fff; padding: 18px 16px 20px; margin: 14px 0 0; }
.pt-negro .pt-k { color: #fff; }
.pt-negro > b { display: block; font-family: var(--disp); font-weight: 800; font-size: 72px; line-height: 1; letter-spacing: -.03em; margin: 4px 0 6px; }
.pt-negro > b span { font-size: 22px; font-weight: 600; letter-spacing: 0; }
.pt-negro small { display: block; font-size: 15px; color: #fff !important; }
.pt-bl { display: block; width: 100%; text-align: left; background: #fff; color: #000; border: 2px solid #000; border-top: 0; padding: 16px 14px; font: inherit; cursor: pointer; }
.pt-bl b { display: block; font-family: var(--disp); font-weight: 800; font-size: 24px; line-height: 1.15; }
.pt-bl small { display: block; font-size: 14px; margin-top: 4px; color: #000; }
.pt-tras .pt-tira { border-top: 0; margin-top: 0; }
.pt-lista { border-top: 1px solid #000; }

.pt-h { font-size: 40px; margin: 0 0 10px; }
.pt-plan { border-top: 2px solid #000 !important; }
.pt-paso { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 0 8px; width: 100%; text-align: left; background: none; color: #000; border: 0; border-bottom: 1px solid #000; padding: 14px 0; font: inherit; cursor: pointer; }
.pt-paso i { font-family: var(--disp); font-style: normal; font-weight: 800; font-size: 40px; line-height: 1; }
.pt-paso b { display: block; font-family: var(--disp); font-weight: 800; font-size: 21px; line-height: 1.15; }
.pt-paso small { display: block; font-size: 14px; margin-top: 2px; color: #000; }
.pt-paso em { font-style: normal; font-size: 13px; font-weight: 700; border: 2px solid #000; padding: 4px 8px; max-width: 96px; text-align: center; line-height: 1.2; }
.pt-ad { margin: 16px 0 8px; }
.pt-dos { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.pt-plan ~ .pt-tira { margin-top: 22px; }
.pt-cita-a .cita { border-top: 0; padding-top: 0; }
.pt-cita-a + .score { margin-top: 16px; }
.pt-cita-a + .pt-tira { margin-top: 16px; }
.score + .mnu.pt-rej { margin-top: 10px; }
.pt-hola { display: block; background: none; border: 0; padding: 0; margin: 10px 0 0; text-align: left; color: #000; font-family: var(--disp); font-weight: 800; font-size: 44px; line-height: 1.05; letter-spacing: -.02em; cursor: pointer; }
.pt-hola u { text-decoration-thickness: 3px; text-underline-offset: 5px; }
.pt-fecha2 { font-size: 14px; margin: 6px 0 14px; }

/* Cabeceras (campo cab de la variante). Con el marcador arriba del todo, no hay hueco entre cabecera y marcador. */
body[data-cab] main:has(> .score:first-child) { padding-top: 0; }
body[data-cab] main > .score:first-child { margin-top: 0 !important; }
body[data-cab="una"] header, body[data-cab="caja"] header, body[data-cab="mneg"] header, body[data-cab="saludo"] header { border-bottom: 0 !important; }
body[data-cab="una"] main:not(:has(> .score:first-child)), body[data-cab="caja"] main:not(:has(> .score:first-child)), body[data-cab="mneg"] main:not(:has(> .score:first-child)), body[data-cab="saludo"] main:not(:has(> .pt-hola)) { border-top: 2px solid #000; }
body[data-cab="negra"] main > .score:first-child, body[data-cab="diario"] main > .score:first-child, body[data-cab="partido"] main > .score:first-child, body[data-cab="fina"] main > .score:first-child { border-top: 0 !important; }

body[data-cab="caja"] .score { border: 2px solid #000 !important; }
body[data-cab="caja"] main > .score:first-child { margin-top: 2px !important; }
body[data-cab="caja"] .score .sc:nth-child(odd) { padding-left: 12px; }
body[data-cab="caja"] .score .sc:nth-child(even) { padding-right: 12px; }

body[data-cab="mneg"] .score { filter: invert(1); background: #fff; border: 0 !important; padding: 2px 14px; }
body[data-cab="mneg"] main > .score:first-child { margin-top: 2px !important; }

body[data-cab="negra"] header { background: #000; color: #fff; border-bottom: 0 !important; margin: 0 -16px; padding: 12px 16px !important; }
body[data-cab="negra"] header .logo, body[data-cab="negra"] header .yo, body[data-cab="negra"] header .yo button { color: #fff !important; }
body[data-cab="negra"] { padding-top: 0; }

body[data-cab="diario"] header { display: grid !important; grid-template-columns: minmax(0, 1fr) auto; align-items: stretch !important; gap: 0 !important; padding: 8px 0 0 !important; border-bottom: 2px solid #000 !important; }
body[data-cab="diario"] header .logo { grid-column: 1 / -1; justify-self: center; font-size: 36px !important; padding-bottom: 10px; }
body[data-cab="diario"] header::before { content: attr(data-fecha); order: 1; font-size: 13px; border-top: 1px solid #000; padding: 6px 0; }
body[data-cab="diario"] header #yo { order: 2; border-top: 1px solid #000; padding: 6px 0; }
body[data-cab="diario"] header .yo { font-size: 13px !important; }
body[data-cab="diario"] main:has(> .pt-tira:first-child) { padding-top: 0; }
body[data-cab="diario"] main > .pt-tira:first-child { margin-top: 0; border-top: 0; }

body[data-cab="partido"] header { align-items: flex-end !important; border-bottom: 2px solid #000 !important; padding: 6px 0 10px !important; }
body[data-cab="partido"] header .logo { flex-direction: column !important; font-size: 32px !important; line-height: .98; }
body[data-cab="partido"] header .logo i { display: inline; }
body[data-cab="partido"] main:has(> .pt-cita-a:first-child) { padding-top: 14px; }

body[data-cab="saludo"] header .logo { font-size: 16px !important; }
body[data-cab="saludo"] header:has(+ main > .pt-hola) #yo { display: none; }
body[data-cab="saludo"] main:has(> .pt-hola) { padding-top: 0; }

body[data-cab="fina"] header { border-bottom: 1px solid #000 !important; }
body[data-cab="fina"] .score { border-bottom: 1px solid #000 !important; }
html.grande .pt-hola { font-size: 34px; }
html.grande body[data-cab="negra"] header { margin: 0 -12.8px; padding: 12px 12.8px !important; }
html.grande body[data-cab="diario"] header .logo { font-size: 28px !important; }
html.grande .pt-nota > b { font-size: 64px; }
html.grande .pt-negro > b { font-size: 54px; }
html.grande .pt-tira b { font-size: 22px; }
html.grande .pt-tira[style*="--n:4"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
html.grande .pt-tira[style*="--n:4"] div:nth-child(even) { border-right: 0; padding-right: 0; }
html.grande .pt-tira[style*="--n:4"] div:nth-child(odd) { padding-left: 0; }
html.grande .pt-tira[style*="--n:4"] div:nth-child(-n+2) { border-bottom: 1px solid #000; }
html.grande .pt-lead b { font-size: 28px; }
html.grande .pt-cols { grid-template-columns: 1fr; }
html.grande .pt-sec { padding-right: 0; border-right: 0; border-bottom: 1px solid #000; }
html.grande .pt-lat { padding-left: 0; }
html.grande .pt-rej, html.grande .pt-dos { grid-template-columns: 1fr; }
html.grande .pt-rej .pt-bot { min-height: 0; }
html.grande .pt-tgr b { font-size: 28px; }
html.grande .pt-paso { grid-template-columns: 36px minmax(0, 1fr); }
html.grande .pt-paso em { grid-column: 2; justify-self: start; margin-top: 6px; max-width: none; }
html.grande .pt-cita-g .cita blockquote { font-size: 24px; }
`;
