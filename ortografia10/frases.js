// Ortografía10 — área «Frase del día» de la portada de desarrollo.
// Tres vistas: «Frases para valorar» (del 1 al 5: 1 y 2 es no; 3, 4 y 5 es sí; con
// filtros por tipo y categoría), «Motor» (simulador de qué frase saldría cada día
// según la fecha y el lugar) y «Calendario de publicación» (qué cita sale cada día; se
// pueden mover de un día a otro, cambiar o quitar).
//
// El calendario vive en Supabase, tabla ortografia10_frases_plan (solo se
// insertan filas: de cada fecha cuenta la ÚLTIMA; cita = "" es «día libre»).
// La App todavía NO lo lee (sigue FRASE_FIJA en app/juego.js) hasta que Paco
// diga que se active.
import { CITAS, RETIRADAS, AUTORES, IMPACTOS } from "./citas.js?v=__BUILD_ID__";
import { CATS, ORDEN_CATS, LUGARES, nombreLugar, secuencia, encaje, CADA_PRUEBAS, CADA_MES } from "./frases-motor.js?v=__BUILD_ID__";

const CSS = `
  .fz-vistas { display: flex; gap: 10px; margin: 0 0 18px; }
  .fz-vistas button { flex: 1; border: 2px solid #000; background: #fff; color: #000; padding: 14px 8px; font-family: "P10", var(--sans); font-weight: 800; font-size: 17px; cursor: pointer; }
  .fz-vistas button.on { background: #000; color: #fff; }
  .fz-vistas button small { display: block; font-family: var(--sans); font-weight: 400; font-size: 13px; margin-top: 2px; }
  .fz-nota { border-left: 4px solid #000; padding: 2px 0 2px 12px; margin: 0 0 18px; font-size: 14px; }
  .fz-cita { font-family: Georgia, serif; font-size: 19px; line-height: 1.35; margin: 0 0 6px; }
  .fz-ref { font-size: 14px; margin: 0 0 6px; }
  .fz-ver { font-size: 13px; margin: 0 0 10px; }
  .fz-prog { font-size: 13px; font-weight: 700; margin: 8px 0 0; }
  .fz-ret { border: 2px solid #000; padding: 14px; margin-bottom: 12px; }
  .fz-ret .fz-cita { text-decoration: line-through; }
  .fd { display: grid; grid-template-columns: 130px 1fr; gap: 4px 16px; border-top: 1px solid #000; padding: 14px 0; }
  .fd:last-of-type { border-bottom: 1px solid #000; }
  .fd.sobre { outline: 3px solid #000; outline-offset: -3px; }
  .fd[draggable="true"] { cursor: grab; }
  .fd-dia b { display: block; font-family: "P10", var(--sans); font-weight: 800; font-size: 17px; }
  .fd-dia span { font-size: 13px; }
  .fd-c .fz-cita { font-size: 17px; }
  .fd-libre { font-size: 15px; margin: 0 0 8px; }
  .fd-b { grid-column: 2; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .fd-b button, .fd-b select, .fz-acc button { border: 1.5px solid #000; background: #fff; color: #000; padding: 6px 10px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; max-width: 100%; }
  .fd-b button:disabled { opacity: .35; cursor: default; }
  .fz-acc { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 14px; }
  .fz-h3 { font-family: "P10", var(--sans); font-weight: 800; font-size: 20px; margin: 26px 0 8px; }
  .fz-nota5 { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .fz-nota5 button { width: 44px; height: 44px; border: 2px solid #000; background: #fff; color: #000; font-family: "P10", var(--sans); font-weight: 800; font-size: 18px; cursor: pointer; }
  .fz-nota5 button.on { background: #000; color: #fff; }
  .fz-nota5 span { font-size: 13px; font-weight: 700; margin-left: 6px; }
  .fz-sel { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 16px; }
  .fz-sel label { font-size: 13px; font-weight: 700; display: flex; flex-direction: column; gap: 3px; }
  .fz-sel select, .fz-sel input { border: 1.5px solid #000; background: #fff; color: #000; padding: 7px 8px; font: inherit; font-size: 14px; max-width: 100%; }
  .fz-cats { font-size: 13px; margin: 0 0 8px; }
  .fz-ley { font-size: 14px; margin: 0 0 16px; border: 1.5px solid #000; padding: 10px 12px; }
  .fz-ley summary { font-weight: 700; cursor: pointer; }
  .fz-ley dt { font-weight: 700; margin-top: 8px; }
  .fz-ley dd { margin: 0; }
  .fz-mas { width: 100%; border: 2px solid #000; background: #fff; color: #000; padding: 12px; font: inherit; font-weight: 700; cursor: pointer; margin-top: 6px; }
  .fz-reglas { font-size: 14px; margin: 0 0 16px; padding-left: 20px; }
  .fz-reglas li { margin-bottom: 4px; }
  @media (max-width: 560px) { .fd { grid-template-columns: 1fr; } .fd-b { grid-column: 1; } .fz-vistas button { font-size: 15px; } }
`;

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deISO = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const suma = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return iso(d); };
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const diaLargo = (s) => deISO(s).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
const VALIDADA = "<b>Validada en más de una fuente.</b>";
const POR_ID = Object.fromEntries(CITAS.map((c) => [c.id, c]));

// Citas que ya han salido en la App. Hoy solo la frase fija (FRASE_FIJA de app/juego.js, desde el 8 de
// diciembre). Cuando la App lea el calendario, poner en PLAN_DESDE la fecha de activación: desde ese día
// cuentan también las citas del calendario hasta hoy.
const FIJA = CITAS.find((c) => c.t.startsWith("El que lee mucho y anda mucho")), FIJA_DESDE = "2026-12-08";
const PLAN_DESDE = null;

let vista = null, filtro = null, PLAN = null, cargando = false, arrastrada = null;
let fTipo = "", fCat = "", fPais = "", fImp = "", orden = "imp", cuantas = 20, mLugar = "es/murcia/jumilla", mDesde = null, mPruebas = true, mTodas = true;
const TIPOS = { cita: "Citas de autor", refran: "Refranes", curiosidad: "Curiosidades" };

export function pintarFrases($main, ctx, op = {}) {
  const { esc, sinPunto, votos, votar: votarVoto, CFG, H, T, DISP, encolar, ls, toast } = ctx;
  if (!document.getElementById("fz-css")) { const st = document.createElement("style"); st.id = "fz-css"; st.textContent = CSS; document.head.appendChild(st); }
  if (op.vista) vista = op.vista;
  const repinta = (guardaScroll) => { const y = scrollY; pintarFrases($main, ctx); if (guardaScroll) scrollTo(0, y); };

  // ---------------------------------------------------------- datos
  // Nota del 1 al 5. Los votos antiguos de Sí y No valen 3 y 1.
  const v = votos(), nota = (c) => { const x = v["cita:" + c.id] || 0; return x === -1 ? 1 : x > 0 ? Math.min(5, x) : 0; };
  const voto = (c) => (nota(c) >= 3 ? 1 : nota(c) ? -1 : 0);
  const sin = CITAS.filter((c) => !voto(c)), si = CITAS.filter((c) => voto(c) > 0), no = CITAS.filter((c) => voto(c) === -1);
  if (!vista) vista = "votar";
  if (PLAN === null) PLAN = ls.get("fplan", {});
  const pendientes = () => { for (const { tabla, fila } of ls.get("cola", [])) if (tabla === "frases_plan") { if (fila.cita) PLAN[fila.fecha] = fila.cita; else delete PLAN[fila.fecha]; } };
  if (!cargando) {
    cargando = true;
    fetch(`${CFG.url}/rest/v1/${T("frases_plan")}?select=fecha,cita,created_at&order=created_at.asc&limit=10000`, { headers: H })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((filas) => { const p = {}; for (const f of filas) { if (f.cita) p[f.fecha] = f.cita; else delete p[f.fecha]; }
        const antes = JSON.stringify(PLAN); PLAN = p; pendientes(); ls.set("fplan", PLAN);
        if (antes !== JSON.stringify(PLAN) && ctx.activa() && !document.querySelector(".fd.sobre")) repinta(true); })
      .catch(() => {}).finally(() => setTimeout(() => { cargando = false; }, 15000));
  }
  const hoy = iso(new Date());
  const poner = (fecha, id) => { if (id) PLAN[fecha] = id; else delete PLAN[fecha]; ls.set("fplan", PLAN); encolar("frases_plan", { fecha, cita: id || "", dispositivo: DISP }); };
  const cambiar = (a, b) => { if (a === b) return; const ca = PLAN[a] || "", cb = PLAN[b] || ""; poner(a, cb); poner(b, ca); };
  const diaDe = (id) => Object.keys(PLAN).filter((f) => f >= hoy && PLAN[f] === id).sort()[0] || null;
  const sinDia = () => si.filter((c) => !diaDe(c.id));
  // id → texto de cuándo salió
  const salio = {};
  if (PLAN_DESDE) for (const f of Object.keys(PLAN).sort()) if (f >= PLAN_DESDE && f <= hoy && POR_ID[PLAN[f]]) salio[PLAN[f]] = `Salió el ${diaLargo(f)}.`;
  if (FIJA) salio[FIJA.id] = `Es la frase fija de la App desde el ${deISO(FIJA_DESDE).toLocaleDateString("es-ES", { day: "numeric", month: "long" })}.`;
  const salidas = CITAS.filter((c) => salio[c.id]);

  const ref = (c) => (c.obra ? `${esc(c.autor)}, ${esc(c.obra).replace(/\*([^*]+)\*/g, "<i>$1</i>")}` : esc(c.autor));
  const catsDe = (c) => c.cats.map((k) => CATS[k] && CATS[k].n).filter(Boolean);
  // Ficha: de quién es y de dónde. En los refranes no hay autor: se dice la tradición o el país donde se recoge.
  const ficha = (c) => { const a = AUTORES[c.autor];
    if (c.tipo === "cita") return a ? `<b>Autor.</b> ${esc(c.autor)} (${esc(a.vida)}). <b>País.</b> ${esc(nombreLugar(a.pais))}${a.nota ? " (" + esc(a.nota) + ")" : ""}.` : `<b>Autor.</b> ${esc(c.autor)}.`;
    if (c.tipo === "refran") return c.lugar ? `<b>Refrán.</b> Sin autor. <b>Lugar.</b> ${esc(nombreLugar(c.lugar))}.` : `<b>Refrán.</b> Sin autor ni país: es de tradición común del español.`;
    return `<b>Curiosidad.</b> Sin autor.${c.lugar ? ` <b>Lugar.</b> ${esc(nombreLugar(c.lugar))}.` : ""}`; };
  const LEYENDA = [["Impacto", "Nuestra estimación, del 1 al 5, de las ganas que da de compartir la frase o de volver a por otra: sorprende, tiene gracia, emociona o se queda en la cabeza. No es tu nota: sirve para ordenar y, a igual nota tuya, el motor elige antes la de más impacto."],
    ["Tipo", "Cita de autor (con su país y sus años), refrán (sin autor) o curiosidad de la lengua."],
    ["País", "El del autor. Los refranes no tienen país, salvo los recogidos en uno concreto, que llevan «Lugar»."],
    ["Lugar", "Para quién es «de su tierra». El motor se la enseña a quien es de allí; a los demás, no."],
    ["Fiestas", "Navidad, Año Nuevo, Reyes, Carnaval, San Valentín, Día del Padre, Día de la Poesía, Semana Santa, Día del Libro, Día de la Madre, San Juan, vuelta a clase y Todos los Santos. Solo salen en sus días."],
    ["Meses y estaciones", "Refranes del tiempo y del campo. Solo salen en su mes o estación."],
    ["En pruebas", "Frases sobre empezar, equivocarse e ir poco a poco. Salen mientras la App esté en pruebas."],
    ["Lengua y escritura", "Hablan de las palabras, de leer o de escribir. Pueden salir cualquier día."],
    ["Sin categoría", "Valen para cualquier día y para todo el mundo."]];
  const botones5 = (c) => `<div class="fz-nota5" data-n5="${c.id}">${[1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" class="${nota(c) === n ? "on" : ""}" aria-label="${n} de 5">${n}</button>`).join("")}<span>${nota(c) ? (nota(c) >= 3 ? "Sí" : "No") : ""}</span></div>`;
  // Las curiosidades no son palabras de nadie: van sin comillas.
  const cita = (c) => (c.tipo === "curiosidad" ? `<p class="fz-cita">${esc(c.t)}</p><p class="fz-ref">${ref(c)}</p>` : `<p class="fz-cita">«${esc(sinPunto(c.t))}».</p><p class="fz-ref">${ref(c)}</p>`);
  const cursiva = (s) => esc(s).replace(/\*([^*]+)\*/g, "<i>$1</i>");

  const impacto = (c) => (c.imp ? `<b>Impacto.</b> ${c.imp} de 5: ${IMPACTOS[c.imp]}${c.impm === "g" ? "; tiene gracia" : c.impm === "c" ? "; es curiosa" : ""}.` : "<b>Impacto.</b> Sin puntuar.");
  // ---------------------------------------------------------- vista: votar
  function votar() {
    if (!filtro) filtro = sin.length ? "sin" : "si";
    const pasa = (c) => (!fTipo || c.tipo === fTipo) && (!fImp || fImp.includes(String(c.imp))) && (!fPais || (fPais === "-" ? !c.pais && !c.lugar : c.pais === fPais || c.lugar === fPais)) && (!fCat || (fCat === "lugar" ? !!c.lugar : fCat.startsWith("lugar:") ? c.lugar === fCat.slice(6) : c.cats.includes(fCat)));
    const listas = { sin, si, no, sal: salidas, todas: CITAS, ret: RETIRADAS };
    const filtrada = filtro === "ret" ? listas.ret : listas[filtro].filter(pasa);
    const lista = filtro !== "ret" && orden === "imp" ? filtrada.map((c, i) => [c, i]).sort((a, b) => b[0].imp - a[0].imp || a[1] - b[1]).map(([c]) => c) : filtrada;
    const tarjeta = (c) => { const d = voto(c) > 0 ? diaDe(c.id) : null, cs = catsDe(c);
      return `<div class="tarjeta ${voto(c) > 0 ? "like" : voto(c) === -1 ? "dislike" : ""}">${cita(c)}
        <p class="fz-cats">${ficha(c)}</p>
        <p class="fz-cats">${impacto(c)}</p>
        <p class="fz-cats"><b>Categorías.</b> ${cs.length ? esc(cs.join(", ")) + "." : "Ninguna: vale para cualquier día."}</p>
        <p class="fz-ver">${VALIDADA}${c.d ? " " + cursiva(c.d) : ""}</p>
        <div class="pie">${botones5(c)}</div>
        ${salio[c.id] ? `<p class="fz-prog">Ya ha salido. ${salio[c.id]}</p>` : ""}
        ${voto(c) > 0 && d ? `<p class="fz-prog">Sale el ${diaLargo(d)}.</p>` : ""}</div>`; };
    const retirada = (c) => `<div class="fz-ret">${cita(c)}<p class="fz-ver" style="margin:0"><b>No ha sido posible validarla.</b> ${cursiva(c.no)}</p></div>`;
    const cuenta = (f) => CITAS.filter(f).length;
    const paises = [...new Set(CITAS.flatMap((c) => [c.pais, c.lugar.split("/")[0]]).filter(Boolean))].sort((a, b) => (a === "es" ? -1 : b === "es" ? 1 : nombreLugar(a).localeCompare(nombreLugar(b), "es")));
    const lugares = [...new Set(CITAS.map((c) => c.lugar).filter(Boolean))].sort();
    const opc = (val, txt, n) => `<option value="${val}" ${fCat === val ? "selected" : ""}>${esc(txt)} (${n})</option>`;
    return `<p class="sub">Pon a cada una una nota del 1 al 5. Con 1 o 2 es no; con 3, 4 o 5 es sí, y cuanto más alta, antes la elige el motor. Llevas ${si.length} de sí y ${no.length} de no, de ${CITAS.length}. Todas están validadas en más de una fuente; las ${RETIRADAS.length} que no ha sido posible validar están aparte, en «No validadas», y no se publican.</p>
      <div class="filtros">${[["sin", "Sin valorar", sin], ["si", "Sí (3, 4 y 5)", si], ["no", "No (1 y 2)", no], ["sal", "Ya han salido", salidas], ["todas", "Todas", CITAS], ["ret", "No validadas", RETIRADAS]].map(([k, n, l]) => `<button data-fc="${k}" class="${filtro === k ? "on" : ""}">${n} (${l.length})</button>`).join("")}</div>
      ${filtro === "ret" ? "" : `<div class="fz-sel">
        <label>Tipo<select data-ftipo><option value="">Todos (${CITAS.length})</option>${Object.entries(TIPOS).map(([k, n]) => `<option value="${k}" ${fTipo === k ? "selected" : ""}>${n} (${cuenta((c) => c.tipo === k)})</option>`).join("")}</select></label>
        <label>Categoría<select data-fcat><option value="">Todas</option>${ORDEN_CATS.map((k) => opc(k, CATS[k].n, cuenta((c) => c.cats.includes(k)))).join("")}${opc("lugar", "De un lugar, cualquiera", cuenta((c) => c.lugar))}${lugares.map((l) => opc("lugar:" + l, "Lugar: " + nombreLugar(l), cuenta((c) => c.lugar === l))).join("")}</select></label>
        <label>País<select data-fpais><option value="">Todos</option>${paises.map((k) => `<option value="${k}" ${fPais === k ? "selected" : ""}>${esc(nombreLugar(k))} (${cuenta((c) => c.pais === k || c.lugar === k)})</option>`).join("")}<option value="-" ${fPais === "-" ? "selected" : ""}>Sin país (${cuenta((c) => !c.pais && !c.lugar)})</option></select></label>
        <label>Impacto<select data-fimp><option value="">Todos</option>${[["5", "5, se comparte sola"], ["45", "4 y 5"], ["3", "3"], ["12", "1 y 2"]].map(([k, n]) => `<option value="${k}" ${fImp === k ? "selected" : ""}>${n} (${cuenta((c) => k.includes(String(c.imp)))})</option>`).join("")}</select></label>
        <label>Orden<select data-orden><option value="imp" ${orden === "imp" ? "selected" : ""}>Mayor impacto primero</option><option value="" ${orden === "" ? "selected" : ""}>Por autor y época</option></select></label>
      </div>
      <details class="fz-ley"><summary>Leyenda: qué significa cada dato</summary><dl>${LEYENDA.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></details>`}
      ${lista.length ? lista.slice(0, cuantas).map(filtro === "ret" ? retirada : tarjeta).join("") + (lista.length > cuantas ? `<button class="fz-mas" data-mas>Ver más (quedan ${lista.length - cuantas})</button>` : "") : `<p class="sub">${filtro === "sin" && !fTipo && !fCat && !fPais && !fImp ? "Ya las has valorado todas." : "Ninguna con estos filtros."}</p>`}`;
  }

  // ---------------------------------------------------------- vista: motor
  function motor() {
    if (!mDesde) mDesde = hoy;
    const base = CITAS.filter((c) => (mTodas ? voto(c) >= 0 : voto(c) > 0)).map((c) => ({ ...c, nota: nota(c) || 3 }));
    const hasta = suma(mDesde, 13), op = { plan: PLAN, pruebas: mPruebas, origen: hoy };
    const comun = secuencia(base, mDesde, hasta, op), local = mLugar ? secuencia(base, mDesde, hasta, { ...op, lugar: mLugar }) : comun;
    const una = (r, quien) => (r ? `${quien ? `<p class="fz-cats"><b>${esc(quien)}</b></p>` : ""}${cita(r.c)}<p class="fz-ver">${r.motivo ? `<b>Por qué sale.</b> ${esc(r.motivo)}.` : "Frase sin fecha, para cualquier día."}</p>` : `<p class="fd-libre">Ninguna frase puede salir este día.</p>`);
    const fila = (f) => { const a = comun[f], b = local[f], [sem, resto] = diaLargo(f).split(", "), distinta = mLugar && a && b && a.c.id !== b.c.id;
      return `<div class="fd"><div class="fd-dia"><b>${esc(mayus(sem))}</b><span>${esc(resto)}</span></div>
        <div class="fd-c">${una(a, distinta ? "Casi todo el mundo" : "")}${distinta ? una(b, "En " + nombreLugar(mLugar)) : ""}</div></div>`; };
    const dd = []; for (let f = mDesde; f <= hasta; f = suma(f, 1)) dd.push(f);
    const conLugar = new Set(CITAS.map((c) => c.lugar).filter(Boolean));
    return `<p class="fz-nota">Esto es un simulador. La App sigue con la frase fija de Cervantes hasta que digas que se active el motor.</p>
      <ol class="fz-reglas">
        <li>Lo que pongas a mano en el calendario manda.</li>
        <li>Solo entran las frases con nota 3, 4 o 5. Entre iguales sale antes la de mejor nota. Ninguna se repite hasta que salgan las demás, y si se acaban las de una fiesta, sale una normal.</li>
        <li>Casi todo el mundo ve la misma. Alguien ve otra solo si hay una de su lugar que encaja ese día igual o mejor: Navidad en Jumilla gana a Navidad a secas. Una frase de un lugar sin fecha sale solo los domingos.</li>
        <li>Una fiesta gana a un mes. Las del mes o la estación salen un día de cada ${CADA_MES === 4 ? "cuatro" : CADA_MES}, y las de «En pruebas», un día de cada ${CADA_PRUEBAS === 3 ? "tres" : CADA_PRUEBAS} mientras la App esté en pruebas.</li>
      </ol>
      <div class="fz-sel">
        <label>Desde el día<input type="date" data-mdesde value="${mDesde}"></label>
        <label>La persona es de<select data-mlugar><option value="">Sin lugar conocido</option>${Object.entries(LUGARES).map(([k, n]) => `<option value="${k}" ${mLugar === k ? "selected" : ""}>${esc(n)}${conLugar.has(k) ? "" : " (aún sin frases propias)"}</option>`).join("")}</select></label>
        <label>La App está en pruebas<select data-mpruebas><option value="1" ${mPruebas ? "selected" : ""}>Sí</option><option value="0" ${mPruebas ? "" : "selected"}>No</option></select></label>
        <label>Frases que cuentan<select data-mtodas><option value="1" ${mTodas ? "selected" : ""}>Las de sí y las que aún no has valorado</option><option value="0" ${mTodas ? "" : "selected"}>Solo las de sí (${si.length})</option></select></label>
      </div>
      ${dd.map(fila).join("")}`;
  }

  // ---------------------------------------------------------- vista: calendario
  function plan() {
    const futuras = Object.keys(PLAN).filter((f) => f >= hoy).sort();
    const fin = [suma(hoy, 30), futuras.length ? suma(futuras[futuras.length - 1], 3) : hoy].sort()[1];
    const dias = []; for (let f = hoy; f <= fin; f = suma(f, 1)) dias.push(f);
    const libres = sinDia();
    const corto = (c) => { const t = sinPunto(c.t); return (t.length > 44 ? t.slice(0, 42).replace(/\s+\S*$/, "") + "…" : t) + " (" + c.autor + ")"; };
    const fila = (f, i) => { const c = POR_ID[PLAN[f]], rotulo = f === hoy ? "Hoy" : f === suma(hoy, 1) ? "Mañana" : "";
      const [sem, resto] = diaLargo(f).split(", ");
      const mover = `<select data-mover="${f}" aria-label="Mover a otro día"><option value="">Mover a otro día…</option>${dias.filter((x) => x !== f).map((x) => `<option value="${x}">${esc(mayus(diaLargo(x)))}${POR_ID[PLAN[x]] ? " · se intercambian" : " · libre"}</option>`).join("")}</select>`;
      return `<div class="fd" data-f="${f}" ${c ? 'draggable="true"' : ""}>
        <div class="fd-dia"><b>${esc(mayus(sem))}</b><span>${esc(resto)}${rotulo ? " · " + rotulo : ""}</span></div>
        <div class="fd-c">${c ? cita(c) + (voto(c) === -1 ? `<p class="fz-ver"><b>Aviso.</b> La descartaste después de programarla.</p>` : "") : `<p class="fd-libre">Día libre.</p>`}</div>
        <div class="fd-b">${c ? `<button data-antes="${f}" ${i === 0 ? "disabled" : ""}>Un día antes</button><button data-despues="${f}">Un día después</button>${mover}<button data-quitar="${f}">Quitar</button>`
          : libres.length ? `<select data-elegir="${f}" aria-label="Poner una cita"><option value="">Poner una elegida…</option>${libres.map((x) => `<option value="${x.id}">${esc(corto(x))}</option>`).join("")}</select>` : `<span class="fz-ver" style="margin:0">No quedan elegidas sin día.</span>`}</div>
      </div>`; };
    return `<p class="fz-nota">Este calendario todavía no cambia la App: ahí sigue la frase fija de Cervantes hasta que digas que se active.</p>
      <p class="sub">Aquí fijas a mano la frase de un día; manda sobre el motor. Para mover una, arrástrala a otro día o usa sus botones; si el día de destino tiene otra, se intercambian. Lo que cambies se guarda solo.</p>
      ${libres.length ? `<div class="fz-acc"><button data-rellenar>${libres.length === 1 ? "Poner la elegida sin día en el primer día libre" : `Repartir las ${libres.length} elegidas sin día en los días libres`}</button></div>` : ""}
      ${dias.map(fila).join("")}
      <h3 class="fz-h3">Elegidas sin día (${libres.length})</h3>
      ${libres.length ? libres.map((c) => `<div class="tarjeta">${cita(c)}<div class="fz-acc" style="margin:0"><button data-primero="${c.id}">Poner en el primer día libre</button></div></div>`).join("") : `<p class="sub">Todas las elegidas tienen día. Para tener más, valora en «Frases para valorar».</p>`}`;
  }

  // ---------------------------------------------------------- pantalla
  const suelta = op.suelta ?? $main.dataset.fzSuelta === "1"; $main.dataset.fzSuelta = suelta ? "1" : "0";
  const prog = Object.keys(PLAN).filter((f) => f >= hoy && POR_ID[PLAN[f]]).length;
  $main.innerHTML = `<section class="zona">
    <h2>Frase del día</h2>
    <p class="zona-app"><b>En la App hoy.</b> La frase que cierra la portada de la App. Aquí se valoran las frases, se ve cuál elegiría el motor cada día y se decide a mano la de un día concreto.</p>
    ${suelta ? "" : `<div class="ir-fila"><a class="btn neg big ir-app" href="app/">Abrir la App</a></div>`}
    <div class="fz-vistas"><button data-vista="votar" class="${vista === "votar" ? "on" : ""}">Frases para valorar<small>${sin.length} sin valorar</small></button><button data-vista="motor" class="${vista === "motor" ? "on" : ""}">Motor<small>qué sale cada día</small></button><button data-vista="plan" class="${vista === "plan" ? "on" : ""}">Calendario<small>${prog} con día</small></button></div>
    ${vista === "plan" ? plan() : vista === "motor" ? motor() : votar()}
  </section>`;

  const q = (s, f) => $main.querySelectorAll(s).forEach(f);
  q("[data-vista]", (b) => b.onclick = () => { vista = b.dataset.vista; repinta(); });
  q("[data-fc]", (b) => b.onclick = () => { filtro = b.dataset.fc; cuantas = 20; repinta(); });
  q("[data-ftipo]", (x) => x.onchange = () => { fTipo = x.value; cuantas = 20; repinta(true); });
  q("[data-fimp]", (x) => x.onchange = () => { fImp = x.value; cuantas = 20; repinta(true); });
  q("[data-orden]", (x) => x.onchange = () => { orden = x.value; cuantas = 20; repinta(true); });
  q("[data-fpais]", (x) => x.onchange = () => { fPais = x.value; cuantas = 20; repinta(true); });
  q("[data-fcat]", (x) => x.onchange = () => { fCat = x.value; cuantas = 20; repinta(true); });
  q("[data-mas]", (b) => b.onclick = () => { cuantas += 20; repinta(true); });
  q("[data-mdesde]", (x) => x.onchange = () => { if (x.value) { mDesde = x.value; repinta(true); } });
  q("[data-mlugar]", (x) => x.onchange = () => { mLugar = x.value; repinta(true); });
  q("[data-mpruebas]", (x) => x.onchange = () => { mPruebas = x.value === "1"; repinta(true); });
  q("[data-mtodas]", (x) => x.onchange = () => { mTodas = x.value === "1"; repinta(true); });
  // Nota del 1 al 5: la frase valorada se queda en su sitio; cambia de lista al volver a entrar. Pulsar la misma nota la quita.
  q("[data-n5]", (cont) => cont.querySelectorAll("[data-n]").forEach((b) => b.onclick = () => {
    const id = "cita:" + cont.dataset.n5, n = +b.dataset.n, quita = b.classList.contains("on"), nuevo = votarVoto(id, quita ? "0" : String(n));
    cont.querySelectorAll("[data-n]").forEach((x) => x.classList.toggle("on", !quita && +x.dataset.n === n));
    cont.querySelector("span").textContent = quita ? "" : n >= 3 ? "Sí" : "No";
    const tj = cont.closest(".tarjeta"); if (tj) { tj.classList.toggle("like", !quita && n >= 3); tj.classList.toggle("dislike", !quita && n < 3); }
    toast(quita ? "Nota quitada" : n >= 3 ? `${n} de 5: sí` : `${n} de 5: no`); void nuevo;
  }));
  q("[data-antes]", (b) => b.onclick = () => { const f = b.dataset.antes; if (f > hoy) { cambiar(f, suma(f, -1)); repinta(true); } });
  q("[data-despues]", (b) => b.onclick = () => { const f = b.dataset.despues; cambiar(f, suma(f, 1)); repinta(true); });
  q("[data-quitar]", (b) => b.onclick = () => { poner(b.dataset.quitar, ""); toast("Quitada: vuelve a «Elegidas sin día»"); repinta(true); });
  q("[data-mover]", (s) => s.onchange = () => { if (!s.value) return; cambiar(s.dataset.mover, s.value); toast(`Movida al ${diaLargo(s.value)}`); repinta(true); });
  q("[data-elegir]", (s) => s.onchange = () => { if (!s.value) return; poner(s.dataset.elegir, s.value); repinta(true); });
  const primerLibre = () => { for (let f = hoy; ; f = suma(f, 1)) if (!POR_ID[PLAN[f]]) return f; };
  q("[data-primero]", (b) => b.onclick = () => { const f = primerLibre(); poner(f, b.dataset.primero); toast(`Sale el ${diaLargo(f)}`); repinta(true); });
  q("[data-rellenar]", (b) => b.onclick = () => { const l = sinDia(); for (const c of l) poner(primerLibre(), c.id); toast(l.length === 1 ? "Cita colocada" : `${l.length} citas repartidas`); repinta(true); });
  // Arrastrar una cita a otro día (ordenador).
  q(".fd", (el) => {
    el.ondragstart = (e) => { arrastrada = el.dataset.f; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", arrastrada); } catch {} };
    el.ondragend = () => { arrastrada = null; q(".fd.sobre", (x) => x.classList.remove("sobre")); };
    el.ondragover = (e) => { if (!arrastrada || arrastrada === el.dataset.f) return; e.preventDefault(); el.classList.add("sobre"); };
    el.ondragleave = () => el.classList.remove("sobre");
    el.ondrop = (e) => { e.preventDefault(); const de = arrastrada; arrastrada = null; if (!de || de === el.dataset.f) return; cambiar(de, el.dataset.f); toast(`Movida al ${diaLargo(el.dataset.f)}`); repinta(true); };
  });
}
