// Ortografía10 — variantes de la pantalla «Tu progreso» de la App.
//
// Paco compara varias maquetaciones en ortografia10/progreso/ («Descartar»,
// «Me gusta», «Publicar»). La que publica se apunta en ortografia10_ab
// (prueba «progreso», valor «publicada:<k>») y app/juego.js la pinta con
// pinta(k, d). La «a» es la pantalla de siempre y vive en juego.js.
//
// Para añadir una variante: una fila en VARIANTES y una función en PINTA.
// Solo blanco y negro, sin iconos; las clases empiezan por «pg-».
//
// d = { nombre, global, dif7, ev[30], areas[{id, nom, nota, n, antes}],
//       dias[35]{iso, n, ok, reto}, racha, faltas, faltasAntes, globalAntes,
//       retos[{fecha, aciertos, total}], nRetos, total, semana{n, ok, dias} }

export const VARIANTES = [
  { k: "a", t: "La de hoy", d: "El marcador de la portada, la explicación de cada casilla, la nota por área y los últimos retos." },
  { k: "01", t: "La nota en grande", d: "Una sola cifra enorme, la gráfica de los últimos 30 días y, debajo, lo que mejor llevas y lo que debes repasar." },
  { k: "02", t: "Boletín de notas", d: "Como el boletín del colegio: cada área con su nota y su calificación, y la nota media al final." },
  { k: "03", t: "Calendario", d: "Las últimas cinco semanas, con los días jugados en negro, la racha y los retos." },
  { k: "04", t: "Escalera de niveles", d: "De Aprendiz a Matrícula: en qué nivel estás y cuánto te falta para el siguiente." },
  { k: "05", t: "Solo lo que toca", d: "Lo mínimo: el área que más te conviene entrenar hoy, un botón y tres cifras." },
  { k: "06", t: "Antes y ahora", d: "Tu nota de hace un mes frente a la de hoy, en total y área por área." },
  { k: "07", t: "Barras", d: "Todas las áreas de un vistazo, ordenadas de mejor a peor, con la marca del aprobado." },
  { k: "08", t: "El folio", d: "Las faltas que cometerías hoy en un examen, dibujadas sobre el folio, y las de hace un mes." },
  { k: "09", t: "La crónica", d: "Tu semana contada como una noticia de periódico, con titular y cifras." },
  { k: "10", t: "Nota y barras", d: "La cifra enorme y la gráfica de la 01 y, debajo, todas las áreas en barras como en la 07." },
  { k: "11", t: "Barras con el antes", d: "Una barra por área con tu nota de hoy y una marca donde estabas hace un mes." },
  { k: "12", t: "Dos folios", d: "El folio de hace un mes junto al de hoy, para ver de un vistazo las faltas que te has quitado." },
  { k: "13", t: "Diez de diez", d: "Cada área, con diez cuadros: los negros son las preguntas que aciertas de cada diez." },
  { k: "14", t: "El ritmo", d: "La gráfica con la línea del siguiente nivel y los días que tardarías en alcanzarlo al ritmo actual." },
  { k: "15", t: "Tres cifras", d: "Nota, faltas en un examen y gazapos en los mensajes: cada una, hace un mes y hoy." },
  { k: "16", t: "Lo que más has mejorado", d: "Las áreas ordenadas por lo que han subido o bajado en un mes, con barras a un lado y a otro." },
  { k: "17", t: "La nota en grande, con todas las áreas", d: "La 01 y, debajo de la gráfica, todas las áreas con su nota y su barra, como en la pantalla de hoy. Cada una lleva «Entrenar» subrayado." },
  { k: "18", t: "La nota en grande, mejor y peor con barras", d: "La 01, con «Lo que debes repasar» primero y un botón «Entrenar» en cada área, y las barras de la pantalla de hoy." },
  { k: "19", t: "La nota en grande, con el cambio del mes", d: "Como la 17, de mejor a peor, con lo que ha subido o bajado cada área en un mes y un botón «Entrenar» en cada una." },
  { k: "20", t: "La nota en grande, con tres cifras", d: "Como la 17, con una franja de faltas, gazapos y racha, y un recuadro «Hoy te conviene entrenar» con su botón." },
  { k: "21", t: "La nota y la gráfica, a la par", d: "La nota a la izquierda y la gráfica a la derecha. Cada área anima a entrenarla con una frase según su nota." },
  { k: "22", t: "La nota en grande, áreas en dos columnas", d: "Como la 17, con el recuadro «Hoy te conviene entrenar» y las áreas en dos columnas." },
  { k: "23", t: "La de hoy, limpia", d: "La 00 sin el bloque de explicaciones: las cuatro casillas, la nota por área y tus últimos retos." },
  { k: "24", t: "Limpia, con la gráfica", d: "La 23 con la gráfica de la nota entre las casillas y las áreas. Al tocarla se ve toda tu historia." },
  { k: "25", t: "Limpia, con la gráfica arriba", d: "Primero la gráfica, que se toca para ver toda la historia; después las casillas, las áreas y los retos." },
  { k: "26", t: "Limpia, con la gráfica y «Entrenar»", d: "La 24 con «Entrenar» subrayado en cada área, como en la 17." },
  { k: "27", t: "Limpia, con la gráfica y lo que debes repasar", d: "La 24, pero en vez de todas las áreas, las tres que debes repasar con su botón y las tres que mejor llevas, como en la 18." },
  { k: "28", t: "Limpia, con dos gráficas", d: "La 24 con los últimos retos dibujados en columnas en lugar de en lista." },
];

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const f2 = (x) => x.toFixed(2).replace(".", ",");
const nota = (x) => (x == null ? "—" : f2(x));
const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const NIVELES = [[0, "Aprendiz"], [3, "En marcha"], [5, "Aprobado"], [6.5, "Notable"], [8.5, "Sobresaliente"], [9.5, "Matrícula"]];
const calif = (x) => (x == null ? "Sin nota" : x < 5 ? "Insuficiente" : x < 6 ? "Suficiente" : x < 7 ? "Bien" : x < 9 ? "Notable" : "Sobresaliente");
const fechaCorta = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long" });
const fechaDia = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
const conNota = (d) => d.areas.filter((a) => a.nota != null);
const mejores = (d) => [...conNota(d)].sort((a, b) => b.nota - a.nota);
const peores = (d) => [...conNota(d)].sort((a, b) => a.nota - b.nota);
const tendencia = (dif) => (dif == null ? "Tu primera semana." : Math.abs(dif) < 0.05 ? "Igual que hace una semana." : `${dif > 0 ? "Sube" : "Baja"} ${f2(Math.abs(dif))} esta semana.`);
const filaArea = (a, extra = "") => `<button class="pg-fila" data-area="${a.id}"><span class="pg-n">${esc(a.nom)}</span><span class="pg-v">${nota(a.nota)}</span>${extra}</button>`;
const entrenar = (a) => (a ? `<button class="btn neg big pg-bt" data-area="${a.id}">Entrenar «${esc(a.nom)}»</button>` : `<button class="btn neg big pg-bt" data-pg="practicar">Entrenar</button>`);
const ultimosRetos = (d, n = 5) => (d.retos.length ? `<div class="pg-tabla">${d.retos.slice(0, n).map((x) => `<div class="pg-fila"><span class="pg-n">${esc(fechaDia(x.fecha))}</span><span class="pg-v">${x.aciertos} / ${x.total}</span></div>`).join("")}</div>` : `<p>Aún no has hecho ningún reto del día.</p>`);

// Gráfica de línea de la nota global (los días sin nota no se pintan).
// Con «toca», la gráfica es un botón: app/juego.js la cambia por la de toda la historia (historiaHTML).
function grafica(vals, pie, obj = null, toca = !obj) {
  const pts = vals.map((v, i) => [i, v]).filter(([, v]) => v != null);
  if (pts.length < 2) return "";
  const W = 340, H = 150, iz = 30, ab = 18, n = vals.length - 1;
  const lo = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1])) - 0.5)), hi = Math.min(10, Math.ceil(Math.max(obj ? obj[0] : 0, ...pts.map((p) => p[1])) + 0.5));
  const X = (i) => iz + (i / n) * (W - iz - 8), Y = (v) => 8 + (1 - (v - lo) / Math.max(1, hi - lo)) * (H - ab - 8);
  let ejes = "";
  for (let g = lo; g <= hi; g++) ejes += `<line x1="${iz}" x2="${W}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}" stroke="#000" stroke-width="${g === lo ? 1.5 : 0.5}" stroke-dasharray="${g === lo ? "" : "1 4"}"/><text x="${iz - 6}" y="${(Y(g) + 4).toFixed(1)}" text-anchor="end" font-size="11">${g}</text>`;
  const linea = pts.map(([i, v], k) => `${k ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const [li, lv] = pts[pts.length - 1];
  if (obj) ejes += `<line x1="${iz}" x2="${W}" y1="${Y(obj[0]).toFixed(1)}" y2="${Y(obj[0]).toFixed(1)}" stroke="#000" stroke-width="2" stroke-dasharray="7 4"/><text x="${iz + 4}" y="${(Y(obj[0]) - 5).toFixed(1)}" font-size="12" font-weight="700">${esc(obj[1])}</text>`;
  return `<figure class="pg-graf"${toca ? ' data-pg-hist="1" role="button" tabindex="0"' : ""}><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(pie)}">${ejes}<path d="${linea}" fill="none" stroke="#000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(li).toFixed(1)}" cy="${Y(lv).toFixed(1)}" r="4.5" fill="#000"/></svg><figcaption>${esc(pie)}${toca ? `. <u>Toca para ver toda tu historia</u>` : ""}</figcaption></figure>`;
}
// Toda la historia: hist = [{ iso, nota }], un punto por día desde la primera respuesta.
export function historiaHTML(hist) {
  const pts = hist.map((x, i) => [i, x.nota]).filter(([, v]) => v != null);
  if (pts.length < 2) return `<figure class="pg-graf pg-hist" data-pg-hist="0" role="button" tabindex="0"><figcaption>Aún no hay historia suficiente para dibujarla. <u>Toca para volver</u></figcaption></figure>`;
  const W = 340, H = 230, iz = 30, ab = 22, n = hist.length - 1, ini = pts[0], fin = pts[pts.length - 1];
  const max = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
  const X = (i) => iz + (i / n) * (W - iz - 8), Y = (v) => 8 + (1 - v / 10) * (H - ab - 8);
  let ejes = "";
  for (let g = 0; g <= 10; g += 2) ejes += `<line x1="${iz}" x2="${W}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}" stroke="#000" stroke-width="${g ? 0.5 : 1.5}" stroke-dasharray="${g ? "1 4" : ""}"/><text x="${iz - 6}" y="${(Y(g) + 4).toFixed(1)}" text-anchor="end" font-size="11">${g}</text>`;
  const linea = pts.map(([i, v], k) => `${k ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const fechas = `<text x="${iz}" y="${H - 5}" font-size="11">${fechaCorta(hist[0].iso)}</text><text x="${W}" y="${H - 5}" text-anchor="end" font-size="11">hoy</text>`;
  return `<figure class="pg-graf pg-hist" data-pg-hist="0" role="button" tabindex="0"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tu nota desde el primer día">${ejes}${fechas}<path d="${linea}" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(fin[0]).toFixed(1)}" cy="${Y(fin[1]).toFixed(1)}" r="4.5" fill="#000"/></svg>
    <figcaption>Tu nota desde el primer día, el ${fechaCorta(hist[0].iso)}: ${pl(hist.length, "día", "días")}. <u>Toca para volver a los últimos 30 días</u></figcaption>
    <div class="pg-tres"><div><b>${nota(ini[1])}</b><span>tu primera nota</span></div><div><b>${nota(max[1])}</b><span>tu mejor nota, el ${fechaCorta(hist[max[0]].iso)}</span></div><div><b>${nota(fin[1])}</b><span>hoy</span></div></div></figure>`;
}

const barras = (d, marca = "aprobado") => [...d.areas].sort((a, b) => (b.nota ?? -1) - (a.nota ?? -1)).map((a) => `<button class="pg-b" data-area="${a.id}"><span class="pg-n">${esc(a.nom)}</span><span class="pg-v">${marca === "antes" && a.antes != null && a.nota != null ? `<small>de ${nota(a.antes)} a </small>` : ""}${nota(a.nota)}</span><span class="pg-b-r"><i style="width:${(a.nota ?? 0) * 10}%"></i>${marca === "aprobado" ? "<u></u>" : a.antes != null ? `<u style="left:${a.antes * 10}%"></u>` : ""}</span></button>`).join("");
// El folio: 600 palabras dibujadas como rayas; las faltas, como bloques negros.
function folio(fx, peq = false) {
  let s = 20261222 + (fx ?? 0); const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const n = peq ? 120 : 150, pos = new Set(); while (pos.size < Math.min(fx ?? 0, n)) pos.add(Math.floor(r() * n));
  const e = peq ? 0.5 : 1;
  return `<div class="pg-folio${peq ? " peq" : ""}" role="img" aria-label="Un folio con ${pl(fx ?? 0, "falta marcada", "faltas marcadas")} en negro">${Array.from({ length: n }, (_, i) => `<i class="${pos.has(i) ? "f" : ""}" style="width:${Math.round((pos.has(i) ? 22 : 10 + Math.floor(r() * 22)) * e)}px"></i>`).join("")}</div>`;
}
const dosCifras = (antes, hoy) => `<div class="pg-dos"><div><span>Hace un mes</span><b>${antes}</b></div><div class="on"><span>Hoy</span><b>${hoy}</b></div></div>`;
const fraseMes = (d) => { const g = d.global != null && d.globalAntes != null ? d.global - d.globalAntes : null; return g == null ? "Hace un mes aún no tenías nota." : Math.abs(g) < 0.05 ? "Tu nota es la misma que hace un mes." : `Tu nota ${g > 0 ? "ha subido" : "ha bajado"} ${f2(Math.abs(g))} ${f2(Math.abs(g)) === "1,00" ? "punto" : "puntos"} en un mes.`; };

// Fila de área como en la pantalla de hoy: nombre, nota y una barra fina debajo.
// «inc» es cómo invita a entrenarla: "enlace" (la palabra subrayada), "boton"
// (un recuadro junto a la nota) o "frase" (una frase según la nota).
const fraseArea = (x) => (x == null ? "Aún sin nota: pruébala" : x < 5 ? "Es la que más te baja: entrénala" : x < 7 ? "Entrénala y sube tu nota" : x < 9 ? "Un repaso y la dejas en sobresaliente" : x < 10 ? "Casi perfecta: remátala" : "Perfecta: mantenla");
const filaBarra = (a, inc = "", extra = "") => `<button class="pg-fila pg-fb" data-area="${a.id}"><span class="pg-n">${esc(a.nom)}${extra}${inc === "enlace" ? `<small><u>Entrenar</u></small>` : inc === "frase" ? `<small><u>${fraseArea(a.nota)}</u></small>` : ""}</span><span class="pg-v">${nota(a.nota)}${inc === "boton" ? `<em>Entrenar</em>` : ""}</span><span class="pg-fb-b"><i style="width:${(a.nota ?? 0) * 10}%"></i></span></button>`;
const peorPrimero = (d) => [...d.areas].sort((a, b) => (b.n > 0) - (a.n > 0) || (a.nota ?? 0) - (b.nota ?? 0)); // el orden de la pantalla de hoy
const cabeza01 = (d) => `<p class="pg-k">Tu nota a día de hoy</p>
      <div class="pg-enorme">${nota(d.global)}<span> / 10</span></div>
      <p class="pg-lead">${tendencia(d.dif7)}</p>
      ${grafica(d.ev, "Tu nota en los últimos 30 días")}`;
const areasHoy = (lista, inc, extra) => `<h3>Nota por área</h3><div class="pg-tabla">${lista.map((a) => filaBarra(a, inc, extra ? extra(a) : "")).join("")}</div>`;
// Recuadro que propone el área que más conviene entrenar hoy.
const hoyToca = (d) => { const p = peores(d)[0]; return p ? `<div class="pg-toca-c"><span>Hoy te conviene entrenar</span><b>${esc(p.nom)}</b><span>Tu nota en esta área es ${nota(p.nota)}, la más baja.</span>${entrenar(p)}</div>` : entrenar(null); };

// Los últimos retos, en columnas (el más reciente, a la derecha).
const retosColumnas = (d) => { const l = d.retos.slice(0, 10).reverse(); return l.length ? `<div class="pg-cols" role="img" aria-label="Aciertos en tus últimos retos">${l.map((x) => `<div><b>${x.aciertos}</b><i style="height:${Math.max(2, (x.aciertos / x.total) * 90)}px"></i><span>${+x.fecha.slice(8)}/${+x.fecha.slice(5, 7)}</span></div>`).join("")}</div><p class="pg-p">Aciertos sobre ${l[0].total} en cada reto del día.</p>` : `<p>Aún no has hecho ningún reto del día.</p>`; };
const graf30 = (d) => grafica(d.ev, "Tu nota en los últimos 30 días");
const retosLista = (d) => `<h3>Tus últimos retos</h3>${ultimosRetos(d, 10)}`;
const areasLimpia = (d, inc = "") => `<h3>Nota por área</h3><div class="pg-tabla">${peorPrimero(d).map((a) => filaBarra(a, inc)).join("")}</div>`;

const PINTA = {
  "23": (d) => `${d.marcador}${areasLimpia(d)}${retosLista(d)}`,
  "24": (d) => `${d.marcador}${graf30(d)}${areasLimpia(d)}${retosLista(d)}`,
  "25": (d) => `${graf30(d)}${d.marcador}${areasLimpia(d)}${retosLista(d)}`,
  "26": (d) => `${d.marcador}${graf30(d)}${areasLimpia(d, "enlace")}${retosLista(d)}`,
  "27": (d) => {
    const m = mejores(d).slice(0, 3), p = peores(d).filter((a) => !m.includes(a)).slice(0, 3);
    return `${d.marcador}${graf30(d)}
      ${p.length ? `<h3>Lo que debes repasar</h3><div class="pg-tabla">${p.map((a) => filaBarra(a, "boton")).join("")}</div>` : ""}
      ${m.length ? `<h3>Lo que mejor llevas</h3><div class="pg-tabla">${m.map((a) => filaBarra(a)).join("")}</div>` : ""}
      ${retosLista(d)}`;
  },
  "28": (d) => `${d.marcador}${graf30(d)}<h3>Tus últimos retos</h3>${retosColumnas(d)}${areasLimpia(d)}`,
  "17": (d) => `${cabeza01(d)}${areasHoy(peorPrimero(d), "enlace")}${entrenar(peores(d)[0])}`,
  "18": (d) => {
    const m = mejores(d).slice(0, 3), p = peores(d).filter((a) => !m.includes(a)).slice(0, 3);
    return `${cabeza01(d)}
      ${p.length ? `<h3>Lo que debes repasar</h3><div class="pg-tabla">${p.map((a) => filaBarra(a, "boton")).join("")}</div>` : ""}
      ${m.length ? `<h3>Lo que mejor llevas</h3><div class="pg-tabla">${m.map((a) => filaBarra(a)).join("")}</div>` : ""}
      ${entrenar(p[0])}`;
  },
  "19": (d) => {
    const cambio = (a) => { const x = a.nota == null || a.antes == null ? null : a.nota - a.antes; return x == null ? "" : `<small>${Math.abs(x) < 0.05 ? "Igual que hace un mes" : `${x > 0 ? "Sube" : "Baja"} ${f2(Math.abs(x))} en un mes`}</small>`; };
    return `${cabeza01(d)}${areasHoy([...d.areas].sort((a, b) => (b.nota ?? -1) - (a.nota ?? -1)), "boton", cambio)}${entrenar(peores(d)[0])}`;
  },
  "20": (d) => `${cabeza01(d)}
      <div class="pg-tres"><div><b>${d.faltas ?? "—"}</b><span>${d.faltas === 1 ? "falta" : "faltas"} en un examen de dos folios</span></div><div><b>${d.gazapos ?? "—"}</b><span>${d.gazapos === 1 ? "gazapo" : "gazapos"} en diez mensajes de texto</span></div><div><b>${d.racha}</b><span>${d.racha === 1 ? "día seguido" : "días seguidos"}</span></div></div>
      ${hoyToca(d)}
      ${areasHoy(peorPrimero(d), "enlace")}`,
  "21": (d) => `<div class="pg-par"><div><p class="pg-k">Tu nota a día de hoy</p><div class="pg-enorme">${nota(d.global)}</div><p class="pg-p">${tendencia(d.dif7)}</p></div>${grafica(d.ev, "Últimos 30 días")}</div>
      ${areasHoy(peorPrimero(d), "frase")}${entrenar(peores(d)[0])}`,
  "22": (d) => `${cabeza01(d)}
      ${hoyToca(d)}
      <h3>Nota por área</h3><div class="pg-tabla pg-col2">${peorPrimero(d).map((a) => filaBarra(a, "enlace")).join("")}</div>`,
  "10": (d) => `<p class="pg-k">Tu nota a día de hoy</p>
      <div class="pg-enorme">${nota(d.global)}<span> / 10</span></div>
      <p class="pg-lead">${tendencia(d.dif7)}</p>
      ${grafica(d.ev, "Tu nota en los últimos 30 días")}
      <h3>Nota por área</h3>
      <div class="pg-barras">${barras(d)}</div>
      <p class="pg-p">La marca señala el 5, el aprobado. Toca un área para entrenarla.</p>`,
  "11": (d) => `${dosCifras(nota(d.globalAntes), nota(d.global))}
      <p class="pg-lead">${fraseMes(d)}</p>
      <h3>Área por área</h3>
      <div class="pg-barras">${barras(d, "antes")}</div>
      <p class="pg-p">La barra negra es tu nota de hoy; la marca, la de hace un mes. Toca un área para entrenarla.</p>`,
  "12": (d) => {
    const p = peores(d).slice(0, 3), a = d.faltasAntes, h = d.faltas, dif = a != null && h != null ? a - h : null;
    return `<p class="pg-k">En un examen de dos folios</p>
      <div class="pg-folios"><div><p><b>${a ?? "—"}</b> ${a === 1 ? "falta" : "faltas"}<br>hace un mes</p>${folio(a, true)}</div><div><p><b>${h ?? "—"}</b> ${h === 1 ? "falta" : "faltas"}<br>hoy</p>${folio(h, true)}</div></div>
      <p class="pg-lead">${h == null ? "Juega para calcularlo." : `${dif == null ? "" : dif === 0 ? "Cometes las mismas faltas que hace un mes. " : `Cometes ${pl(Math.abs(dif), "falta", "faltas")} ${dif > 0 ? "menos" : "más"} que hace un mes. `}${h > 2 ? "Las de hoy aún quitan puntos." : "Con dos o menos no restan."}`}</p>
      <p class="pg-p">Cada raya es una palabra del examen. Los bloques negros son las faltas.</p>
      ${p.length ? `<h3>Dónde se te escapan</h3><div class="pg-tabla">${p.map((x) => filaArea(x)).join("")}</div>` : ""}
      ${entrenar(p[0])}`;
  },
  "13": (d) => `<div class="pg-cab"><span class="pg-k">Tu nota a día de hoy</span><b>${nota(d.global)}<span> / 10</span></b></div>
      ${[...d.areas].sort((a, b) => (a.nota ?? 99) - (b.nota ?? 99)).map((a) => { const n = a.nota == null ? null : Math.round(a.nota); return `<button class="pg-diez" data-area="${a.id}"><span class="pg-n">${esc(a.nom)}</span><span class="pg-diez-t">${n == null ? "Sin nota" : `${n} de 10`}</span><span class="pg-diez-c">${Array.from({ length: 10 }, (_, i) => `<i class="${n != null && i < n ? "on" : ""}"></i>`).join("")}</span></button>`; }).join("")}
      <p class="pg-p">De cada diez preguntas de un área, los cuadros negros son las que aciertas. Arriba, las que más te cuestan. Toca un área para entrenarla.</p>`,
  "14": (d) => {
    const g = d.global ?? 0; let i = 0; NIVELES.forEach((x, k) => { if (g >= x[0]) i = k; });
    const sig = NIVELES[i + 1], peor = peores(d)[0], ini = d.ev[d.ev.length - 15];
    const ritmo = d.global != null && ini != null ? (d.global - ini) / 14 : null; // puntos al día en las dos últimas semanas
    const dias = sig && ritmo > 0.004 ? Math.ceil((sig[0] - g) / ritmo) : null;
    return `<p class="pg-k">Tu nota a día de hoy</p>
      <div class="pg-enorme">${nota(d.global)}<span> / 10</span></div>
      <p class="pg-lead">Estás en el nivel «${NIVELES[i][1]}». ${!sig ? "Es el más alto." : dias == null ? `En las dos últimas semanas tu nota no ha subido: entrena para llegar a «${sig[1]}».` : dias > 365 ? `A este ritmo, «${sig[1]}» queda lejos: entrena un poco más cada día.` : `A este ritmo, llegas a «${sig[1]}» en ${dias === 1 ? "un día" : `unos ${dias} días`}.`}</p>
      ${grafica(d.ev, sig ? "Tu nota en los últimos 30 días y la línea del siguiente nivel" : "Tu nota en los últimos 30 días", sig ? [sig[0], `${sig[1]}: ${String(sig[0]).replace(".", ",")}`] : null)}
      ${peor ? `<h3>Lo que más te sube la nota ahora</h3><div class="pg-tabla">${filaArea(peor)}</div>` : ""}
      ${entrenar(peor)}`;
  },
  "15": (d) => {
    const v = (x) => x ?? "—", fila = (t, a, h, pie) => `<p class="pg-k">${t}</p>${dosCifras(a, h)}<p class="pg-p pg-tres-p">${pie}</p>`;
    const cmp = (a, h, uno, varios) => (a == null || h == null ? "Aún no hay datos de hace un mes." : a === h ? "Igual que hace un mes." : `${pl(Math.abs(a - h), uno, varios)} ${h < a ? "menos" : "más"} que hace un mes.`);
    return `${fila("Tu nota, sobre 10", nota(d.globalAntes), nota(d.global), fraseMes(d))}
      ${fila("Faltas en un examen de dos folios", v(d.faltasAntes), v(d.faltas), cmp(d.faltasAntes, d.faltas, "falta", "faltas"))}
      ${fila("Gazapos en diez mensajes de texto", v(d.gazaposAntes), v(d.gazapos), cmp(d.gazaposAntes, d.gazapos, "gazapo", "gazapos"))}
      ${entrenar(peores(d)[0])}`;
  },
  "16": (d) => {
    const con = conNota(d).filter((a) => a.antes != null).map((a) => ({ ...a, dif: a.nota - a.antes })).sort((a, b) => b.dif - a.dif);
    const max = Math.max(0.5, ...con.map((a) => Math.abs(a.dif)));
    const txt = (x) => (Math.abs(x) < 0.05 ? "Igual" : `${x > 0 ? "Sube" : "Baja"} ${f2(Math.abs(x))}`);
    return `${dosCifras(nota(d.globalAntes), nota(d.global))}
      <p class="pg-lead">${fraseMes(d)}</p>
      <h3>Lo que más has mejorado</h3>
      ${con.length ? con.map((a) => `<button class="pg-mej" data-area="${a.id}"><span class="pg-n">${esc(a.nom)}</span><span class="pg-v">${txt(a.dif)}</span><span class="pg-mej-r"><i style="${a.dif >= 0 ? "left:50%" : "right:50%"};width:${(50 * Math.abs(a.dif)) / max}%"></i></span></button>`).join("") : `<p>Hace un mes aún no tenías nota en ninguna área.</p>`}
      <p class="pg-p">Las barras hacia la derecha son áreas que suben; hacia la izquierda, las que bajan. Toca un área para entrenarla.</p>`;
  },
  "01": (d) => {
    const m = mejores(d).slice(0, 3), p = peores(d).filter((a) => !m.includes(a)).slice(0, 3);
    return `<p class="pg-k">Tu nota a día de hoy</p>
      <div class="pg-enorme">${nota(d.global)}<span> / 10</span></div>
      <p class="pg-lead">${tendencia(d.dif7)}</p>
      ${grafica(d.ev, "Tu nota en los últimos 30 días")}
      ${m.length ? `<h3>Lo que mejor llevas</h3><div class="pg-tabla">${m.map((a) => filaArea(a)).join("")}</div>` : ""}
      ${p.length ? `<h3>Lo que debes repasar</h3><p class="pg-p">Toca un área para entrenarla.</p><div class="pg-tabla">${p.map((a) => filaArea(a)).join("")}</div>` : ""}
      ${entrenar(null)}`;
  },
  "02": (d) => `<div class="pg-boletin">
      <p class="pg-bol-t">Boletín de notas</p>
      <p class="pg-bol-s">Alumno: ${esc(d.nombre)}<br>${esc(fechaCorta(d.dias[d.dias.length - 1].iso))}</p>
      <div class="pg-bol-c"><span>Área</span><span>Nota</span><span>Calificación</span></div>
      ${d.areas.map((a) => `<button class="pg-bol-f" data-area="${a.id}"><span>${esc(a.nom)}</span><b>${nota(a.nota)}</b><span>${calif(a.nota)}</span></button>`).join("")}
      <div class="pg-bol-f pg-bol-m"><span>Nota media</span><b>${nota(d.global)}</b><span>${calif(d.global)}</span></div>
    </div>
    <p class="pg-p">Toca un área para entrenarla. Las áreas sin nota aún no cuentan en la media.</p>`,
  "03": (d) => {
    const jug = d.dias.filter((x) => x.n || x.reto).length, hoy = d.dias[d.dias.length - 1].iso;
    const hueco = (new Date(d.dias[0].iso + "T12:00:00").getDay() + 6) % 7; // la semana empieza en lunes
    return `<div class="pg-tres"><div><b>${d.racha}</b><span>${d.racha === 1 ? "día seguido" : "días seguidos"}</span></div><div><b>${jug}</b><span>días jugados de los últimos 35</span></div><div><b>${d.nRetos}</b><span>${d.nRetos === 1 ? "reto completado" : "retos completados"}</span></div></div>
      <h3>Tus últimas cinco semanas</h3>
      <div class="pg-cal">${["L", "M", "X", "J", "V", "S", "D"].map((x) => `<span class="pg-cal-c">${x}</span>`).join("")}${"<span></span>".repeat(hueco)}${d.dias.map((x) => `<span class="pg-dia${x.n || x.reto ? " on" : ""}${x.iso === hoy ? " hoy" : ""}">${+x.iso.slice(8)}</span>`).join("")}</div>
      <p class="pg-p">En negro, los días que has jugado. El recuadro grueso es hoy.</p>
      <h3>Tus últimos retos</h3>
      ${ultimosRetos(d)}`;
  },
  "04": (d) => {
    const g = d.global ?? 0; let i = 0; NIVELES.forEach((x, k) => { if (g >= x[0]) i = k; });
    const sig = NIVELES[i + 1], peor = peores(d)[0];
    const pc = sig ? Math.round((100 * (g - NIVELES[i][0])) / (sig[0] - NIVELES[i][0])) : 100;
    return `<p class="pg-k">Tu nota a día de hoy</p>
      <div class="pg-enorme">${nota(d.global)}<span> / 10</span></div>
      <p class="pg-lead">Estás en el nivel «${NIVELES[i][1]}». ${sig ? `Te ${sig[0] - g < 1.005 && f2(sig[0] - g) === "1,00" ? "falta" : "faltan"} ${f2(sig[0] - g)} ${f2(sig[0] - g) === "1,00" ? "punto" : "puntos"} para «${sig[1]}».` : "Es el más alto."}</p>
      ${sig ? `<div class="pg-barra"><i style="width:${pc}%"></i></div><div class="pg-barra-p"><span>${NIVELES[i][1]}</span><span>${sig[1]}</span></div>` : ""}
      <ol class="pg-esc">${[...NIVELES].reverse().map((x) => `<li class="${x === NIVELES[i] ? "on" : ""}"><span>${x[1]}</span><span>${x[0] ? `desde ${String(x[0]).replace(".", ",")}` : "al empezar"}</span></li>`).join("")}</ol>
      ${peor ? `<h3>Lo que más te sube la nota ahora</h3><div class="pg-tabla">${filaArea(peor)}</div>` : ""}
      ${entrenar(peor)}`;
  },
  "05": (d) => {
    const peor = peores(d)[0];
    return `<p class="pg-k">Hoy toca</p>
      <div class="pg-toca">${peor ? esc(peor.nom) : "Entrenar"}</div>
      <p class="pg-lead">${peor ? `Tu nota en esta área es ${nota(peor.nota)}. Es la más baja.` : "Juega una partida para saber qué te conviene repasar."}</p>
      ${entrenar(peor)}
      <div class="pg-tres pg-tres-b"><div><b>${nota(d.global)}</b><span>tu nota a día de hoy</span></div><div><b>${d.racha}</b><span>${d.racha === 1 ? "día seguido" : "días seguidos"}</span></div><div><b>${d.nRetos}</b><span>${d.nRetos === 1 ? "reto completado" : "retos completados"}</span></div></div>`;
  },
  "06": (d) => {
    const dif = (a) => (a.nota == null || a.antes == null ? null : a.nota - a.antes);
    const txt = (x) => (x == null ? "Nueva" : Math.abs(x) < 0.05 ? "Igual" : `${x > 0 ? "Sube" : "Baja"} ${f2(Math.abs(x))}`);
    const ord = [...conNota(d)].sort((a, b) => (dif(b) ?? -99) - (dif(a) ?? -99));
    const g = d.global != null && d.globalAntes != null ? d.global - d.globalAntes : null;
    return `<div class="pg-dos"><div><span>Hace un mes</span><b>${nota(d.globalAntes)}</b></div><div class="on"><span>Hoy</span><b>${nota(d.global)}</b></div></div>
      <p class="pg-lead">${g == null ? "Hace un mes aún no tenías nota." : Math.abs(g) < 0.05 ? "Tu nota es la misma que hace un mes." : `Tu nota ${g > 0 ? "ha subido" : "ha bajado"} ${f2(Math.abs(g))} ${f2(Math.abs(g)) === "1,00" ? "punto" : "puntos"} en un mes.`}</p>
      <h3>Área por área</h3>
      <div class="pg-ant pg-ant-c"><span>Área</span><span>Antes</span><span>Hoy</span><span>Cambio</span></div>
      ${ord.map((a) => `<button class="pg-ant" data-area="${a.id}"><span>${esc(a.nom)}</span><span>${nota(a.antes)}</span><b>${nota(a.nota)}</b><span>${txt(dif(a))}</span></button>`).join("")}
      <p class="pg-p">Toca un área para entrenarla.</p>`;
  },
  "07": (d) => `<div class="pg-cab"><span class="pg-k">Tu nota a día de hoy</span><b>${nota(d.global)}<span> / 10</span></b></div>
      <div class="pg-barras">${barras(d)}</div>
      <p class="pg-p">La marca señala el 5, el aprobado. Toca un área para entrenarla.</p>`,
  "08": (d) => {
    const p = peores(d).slice(0, 3);
    return `<p class="pg-k">En un examen de dos folios, hoy cometerías</p>
      <div class="pg-enorme">${d.faltas == null ? "—" : d.faltas}<span> ${d.faltas === 1 ? "falta" : "faltas"}</span></div>
      <p class="pg-lead">${d.faltas == null ? "Juega para calcularlo." : `${d.faltasAntes == null ? "" : d.faltasAntes === d.faltas ? "Las mismas que hace un mes. " : `Hace un mes cometías ${d.faltasAntes}. `}${d.faltas > 2 ? "Y eso quita puntos." : "Con dos o menos no restan."}`}</p>
      ${folio(d.faltas)}
      <p class="pg-p">Cada raya es una palabra del examen. Los bloques negros son tus faltas.</p>
      ${p.length ? `<h3>Dónde se te escapan</h3><div class="pg-tabla">${p.map((a) => filaArea(a)).join("")}</div>` : ""}
      ${entrenar(p[0])}`;
  },
  "09": (d) => {
    const m = mejores(d)[0], p = peores(d)[0], x = d.dif7, sem = d.semana;
    const titular = x == null ? "Tu primera semana en Ortografía10" : Math.abs(x) < 0.05 ? "Mantienes tu nota esta semana" : `${x > 0 ? "Subes" : "Bajas"} ${f2(Math.abs(x))} ${f2(Math.abs(x)) === "1,00" ? "punto" : "puntos"} en siete días`;
    return `<p class="pg-k">Tu semana</p>
      <h3 class="pg-titular">${titular}</h3>
      <p class="pg-cron">${sem.n ? `Has contestado ${pl(sem.n, "pregunta", "preguntas")} en ${pl(sem.dias, "día", "días")} y has acertado ${sem.ok}.` : "Esta semana aún no has contestado ninguna pregunta."}${m && p && m !== p ? ` Tu mejor área es «${esc(m.nom)}» (${nota(m.nota)}) y la que más te cuesta, «${esc(p.nom)}» (${nota(p.nota)}).` : ""}</p>
      <div class="pg-cifras"><div><span>Tu nota a día de hoy</span><b>${nota(d.global)}</b></div><div><span>Días seguidos</span><b>${d.racha}</b></div><div><span>Retos completados</span><b>${d.nRetos}</b></div><div><span>Faltas en un examen de dos folios</span><b>${d.faltas ?? "—"}</b></div></div>
      ${grafica(d.ev, "Tu nota en los últimos 30 días")}
      <h3>Tus últimos retos</h3>
      ${ultimosRetos(d, 4)}
      ${entrenar(p)}`;
  },
};

export function pinta(k, d) {
  const cuerpo = d.total ? PINTA[k](d) : `<p class="pg-lead">Aún no hay nada que enseñar. Juega el reto del día o entrena un rato y aquí verás tu progreso.</p><button class="btn neg big pg-bt" data-pg="practicar">Entrenar</button>`;
  return `<h2 data-pgv="${k}">Tu progreso</h2><div class="pg pg-${k}">${cuerpo}</div>`;
}

// Respuestas y retos inventados para enseñar las variantes sin entrar con un usuario.
export function ejemplo(areas) {
  let s = 1968; const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const base = [0.86, 0.62, 0.7, 0.8, 0.42, 0.66, 0.74, 0.58, 0.92, 0.55, 0.64, 0.5, 0.72];
  const resp = [], retos = {}, pad = (n) => String(n).padStart(2, "0");
  for (let k = 44; k >= 0; k--) {
    const t = new Date(); t.setDate(t.getDate() - k); t.setHours(18, 0, 0, 0);
    if (k > 5 && r() < 0.36) continue; // los últimos seis días, seguidos: hay racha
    const n = 12 + Math.floor(r() * 22);
    for (let j = 0; j < n; j++) {
      const i = Math.floor(r() * areas.length), sube = ((44 - k) / 44) * 0.2;
      resp.push({ area: areas[i], ficha: "", formato: "", acierto: r() < Math.min(0.97, base[i % base.length] - 0.08 + sube), modo: "practica", created_at: new Date(t.getTime() + j * 20000).toISOString() });
    }
    if (r() < 0.7 || k < 3) { const iso = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; retos[iso] = { fecha: iso, aciertos: 5 + Math.floor(r() * 6), total: 10, puntos: 900, segundos: 80, hist: [] }; }
  }
  // Cuatro meses anteriores, con peores notas, para que «toda tu historia» tenga recorrido.
  let s2 = 77; const r2 = () => ((s2 = (s2 * 1103515245 + 12345) % 2147483648) / 2147483648);
  const viejas = [];
  for (let k = 165; k >= 45; k--) {
    if (r2() < 0.45) continue;
    const t = new Date(); t.setDate(t.getDate() - k); t.setHours(18, 0, 0, 0);
    const n = 8 + Math.floor(r2() * 16);
    for (let j = 0; j < n; j++) { const i = Math.floor(r2() * areas.length); viejas.push({ area: areas[i], ficha: "", formato: "", acierto: r2() < base[i % base.length] - 0.3 + ((165 - k) / 120) * 0.2, modo: "practica", created_at: new Date(t.getTime() + j * 20000).toISOString() }); }
  }
  return { resp: [...viejas, ...resp], retos };
}

export const CSS = `
.pg { font-size: 16px; }
.pg h3 { margin: 26px 0 8px; }
.pg-k { display: block; font-size: 14px; font-weight: 600; margin: 14px 0 0; }
.pg-p { font-size: 14px; margin: 8px 0 0; }
.pg-lead { font-size: 18px; line-height: 1.35; font-weight: 600; margin: 6px 0 16px; }
.pg-enorme { font-family: var(--disp); font-weight: 800; font-size: 84px; line-height: 1; letter-spacing: -.03em; margin: 2px 0 4px; }
.pg-enorme span { font-size: 24px; font-weight: 600; letter-spacing: 0; }
.pg-bt { margin-top: 22px; }
.pg-tabla { border-top: 1px solid #000; }
.pg-fila { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 4px 12px; width: 100%; background: none; color: #000; border: 0; border-bottom: 1px solid #000; padding: 11px 0; text-align: left; font: inherit; }
.pg-n { font-weight: 600; }
.pg-v { font-family: var(--disp); font-weight: 800; font-size: 18px; }
.pg-graf { margin: 4px 0 0; }
.pg-graf svg { display: block; width: 100%; height: auto; }
.pg-graf figcaption { font-size: 14px; margin-top: 4px; }
.pg-boletin { border: 2px solid #000; outline: 1px solid #000; outline-offset: 3px; padding: 14px 12px 4px; margin: 18px 4px 14px; }
.pg-bol-t { font-family: var(--disp); font-weight: 800; font-size: 24px; text-align: center; margin: 0; }
.pg-bol-s { text-align: center; font-size: 14px; margin: 2px 0 12px; }
.pg-bol-c, .pg-bol-f { display: grid; grid-template-columns: 1fr 3.2em 7.2em; gap: 8px; align-items: baseline; width: 100%; background: none; color: #000; border: 0; border-top: 1px solid #000; padding: 9px 0; text-align: left; font: inherit; font-size: 15px; }
.pg-bol-c { font-weight: 700; font-size: 13px; border-top: 2px solid #000; }
.pg-bol-f b { font-family: var(--disp); font-weight: 800; text-align: right; }
.pg-bol-m { border-top: 2px solid #000; font-weight: 700; }
.pg-bol-m b { font-size: 20px; }
.pg-tres { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 2px solid #000; border-bottom: 2px solid #000; margin: 14px 0 0; }
.pg-tres > div { padding: 12px 8px; border-right: 1px solid #000; display: flex; flex-direction: column; gap: 4px; }
.pg-tres > div:first-child { padding-left: 0; }
.pg-tres > div:last-child { border-right: 0; }
.pg-tres b { font-family: var(--disp); font-weight: 800; font-size: 30px; line-height: 1; }
.pg-tres span { font-size: 13px; line-height: 1.25; }
.pg-tres-b { margin-top: 30px; }
.pg-cal { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.pg-cal-c { text-align: center; font-size: 13px; font-weight: 700; }
.pg-dia { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border: 1px solid #000; font-size: 14px; font-weight: 600; }
.pg-dia.on { background: #000; color: #fff; }
.pg-dia.hoy { outline: 3px solid #000; outline-offset: 2px; }
.pg-barra { height: 14px; border: 2px solid #000; margin: 0 0 4px; }
.pg-barra i { display: block; height: 100%; background: #000; }
.pg-barra-p { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; }
.pg-esc { list-style: none; margin: 18px 0 0; padding: 0; border-top: 1px solid #000; }
.pg-esc li { display: flex; justify-content: space-between; gap: 12px; padding: 10px 10px; border-bottom: 1px solid #000; font-weight: 600; }
.pg-esc li span:last-child { font-weight: 400; font-size: 14px; }
.pg-esc li.on { background: #000; color: #fff; font-family: var(--disp); font-weight: 800; font-size: 19px; }
.pg-toca { font-family: var(--disp); font-weight: 800; font-size: 46px; line-height: 1.05; letter-spacing: -.02em; margin: 4px 0 10px; }
.pg-dos { display: grid; grid-template-columns: 1fr 1fr; border: 2px solid #000; margin: 16px 0 12px; }
.pg-dos > div { padding: 12px; display: flex; flex-direction: column; gap: 2px; }
.pg-dos > div.on { background: #000; color: #fff; }
.pg-dos span { font-size: 14px; font-weight: 600; }
.pg-dos b { font-family: var(--disp); font-weight: 800; font-size: 44px; line-height: 1; }
.pg-ant { display: grid; grid-template-columns: 1fr 3em 3em 5.6em; gap: 8px; align-items: baseline; width: 100%; background: none; color: #000; border: 0; border-bottom: 1px solid #000; padding: 10px 0; text-align: left; font: inherit; font-size: 15px; }
.pg-ant > :nth-child(n+2) { text-align: right; }
.pg-ant b { font-family: var(--disp); font-weight: 800; }
.pg-ant-c { font-weight: 700; font-size: 13px; border-top: 2px solid #000; }
.pg-cab { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; border-bottom: 2px solid #000; padding: 12px 0 10px; }
.pg-cab .pg-k { margin: 0; }
.pg-cab b { font-family: var(--disp); font-weight: 800; font-size: 34px; line-height: 1; }
.pg-cab b span { font-size: 16px; font-weight: 600; }
.pg-b { display: grid; grid-template-columns: 1fr auto; gap: 3px 12px; align-items: baseline; width: 100%; background: none; color: #000; border: 0; padding: 9px 0 3px; text-align: left; font: inherit; font-size: 15px; }
.pg-b-r { grid-column: 1 / -1; position: relative; height: 12px; border: 1px solid #000; display: block; }
.pg-b-r i { display: block; height: 100%; background: #000; }
.pg-b-r u { position: absolute; left: 50%; top: -4px; bottom: -4px; width: 0; border-left: 2px solid #000; outline: 1px solid #fff; }
.pg-folio { border: 2px solid #000; padding: 18px 16px; display: flex; flex-wrap: wrap; gap: 9px 6px; align-items: center; margin: 4px 0 0; }
.pg-folio i { display: block; height: 2px; background: #000; }
.pg-folio i.f { height: 12px; }
.pg-titular { font-size: 32px !important; line-height: 1.08; letter-spacing: -.02em; margin: 4px 0 10px !important; }
.pg-cron { font-family: Georgia, "Times New Roman", serif; font-size: 18px; line-height: 1.45; margin: 0 0 16px; }
.pg-cifras { display: grid; grid-template-columns: 1fr 1fr; border-top: 2px solid #000; border-bottom: 2px solid #000; margin-bottom: 14px; }
.pg-cifras > div { padding: 10px 0; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; border-bottom: 1px solid #000; }
.pg-cifras > div:nth-child(odd) { padding-right: 12px; border-right: 1px solid #000; }
.pg-cifras > div:nth-child(even) { padding-left: 12px; }
.pg-cifras > div:nth-child(n+3) { border-bottom: 0; }
.pg-cifras span { font-size: 13px; font-weight: 600; line-height: 1.25; }
.pg-cifras b { font-family: var(--disp); font-weight: 800; font-size: 28px; line-height: 1.1; }
.pg .score { margin-bottom: 14px; }
.pg-graf[data-pg-hist] { cursor: pointer; }
.pg-graf figcaption u { font-weight: 700; text-underline-offset: 3px; white-space: nowrap; }
.pg-hist .pg-tres { margin-top: 10px; }
.pg-cols { display: flex; align-items: flex-end; gap: 6px; border-bottom: 2px solid #000; padding-top: 6px; }
.pg-cols > div { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; margin-bottom: -22px; }
.pg-cols b { font-family: var(--disp); font-weight: 800; font-size: 14px; line-height: 1; }
.pg-cols i { display: block; width: 100%; background: #000; }
.pg-cols span { font-size: 11px; line-height: 1; height: 19px; padding-top: 6px; }
.pg-cols + .pg-p { margin-top: 30px; }
html.grande .pg-cols { gap: 3px; }
html.grande .pg-cols span { font-size: 8px; }
.pg-fb { padding-bottom: 8px; }
.pg-fb-b { grid-column: 1 / -1; height: 4px; display: block; }
.pg-fb-b i { display: block; height: 100%; background: #000; }
.pg-n small { display: block; font-weight: 400; font-size: 13px; }
.pg-n small u { font-weight: 700; text-underline-offset: 3px; }
.pg-v em { font: 700 13px/1 inherit; font-family: inherit; font-style: normal; border: 2px solid #000; padding: 6px 8px; margin-left: 10px; display: inline-block; vertical-align: 2px; }
.pg-toca-c { border: 2px solid #000; padding: 14px 14px 16px; margin: 22px 0 0; display: flex; flex-direction: column; gap: 4px; }
.pg-toca-c > span { font-size: 14px; font-weight: 600; }
.pg-toca-c > b { font-family: var(--disp); font-weight: 800; font-size: 30px; line-height: 1.1; }
.pg-toca-c .pg-bt { margin-top: 12px; }
.pg-par { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 14px; align-items: end; border-bottom: 2px solid #000; padding: 8px 0 10px; }
.pg-par .pg-enorme { font-size: 60px; }
.pg-par .pg-p { margin: 2px 0 0; max-width: 9em; }
.pg-par .pg-graf svg text { font-size: 15px; }
.pg-col2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 16px; }
.pg-col2 .pg-fila { font-size: 14px; align-items: end; }
html.grande .pg-v em { font-size: 11px; padding: 4px 5px; margin-left: 6px; }
html.grande .pg-col2 { grid-template-columns: minmax(0, 1fr); }
html.grande .pg-par { grid-template-columns: minmax(0, 1fr); }
.pg-v small { font-family: inherit; font-weight: 400; font-size: 13px; }
.pg-folios { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 6px 0 12px; }
.pg-folios p { margin: 0 0 6px; font-size: 14px; line-height: 1.25; font-weight: 600; }
.pg-folios p b { font-family: var(--disp); font-weight: 800; font-size: 40px; line-height: 1; }
.pg-folio.peq { padding: 10px 8px; gap: 6px 4px; border-width: 1px; }
.pg-folio.peq i.f { height: 9px; }
.pg-folios > div:last-child .pg-folio { border-width: 3px; }
.pg-diez { display: grid; grid-template-columns: 1fr auto; gap: 5px 12px; align-items: baseline; width: 100%; background: none; color: #000; border: 0; border-bottom: 1px solid #000; padding: 10px 0 12px; text-align: left; font: inherit; font-size: 15px; }
.pg-diez-t { font-family: var(--disp); font-weight: 800; }
.pg-diez-c { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; }
.pg-diez-c i { display: block; height: 16px; border: 1px solid #000; }
.pg-diez-c i.on { background: #000; }
.pg-tres-p { margin: -6px 0 18px; font-size: 15px; font-weight: 600; }
.pg-15 .pg-dos { margin: 4px 0 12px; }
.pg-mej { display: grid; grid-template-columns: 1fr auto; gap: 3px 12px; align-items: baseline; width: 100%; background: none; color: #000; border: 0; padding: 9px 0 3px; text-align: left; font: inherit; font-size: 15px; }
.pg-mej-r { grid-column: 1 / -1; position: relative; height: 12px; display: block; border-left: 0; background: linear-gradient(#000, #000) center / 2px 100% no-repeat; margin: 2px 0; padding: 3px 0; box-sizing: content-box; }
.pg-mej-r i { position: absolute; top: 3px; bottom: 3px; background: #000; }
html.grande .pg-bol-c, html.grande .pg-bol-f { grid-template-columns: 1fr auto; }
html.grande .pg-bol-c > :nth-child(3) { display: none; }
html.grande .pg-bol-f > :nth-child(3) { grid-column: 1; grid-row: 2; font-size: 13px; }
html.grande .pg-bol-f b { grid-row: 1 / span 2; grid-column: 2; align-self: center; }
html.grande .pg-ant { grid-template-columns: 1fr 2.7em 2.7em 4.7em; gap: 5px; font-size: 13px; }
html.grande .pg-ant-c { font-size: 12px; }
`;
