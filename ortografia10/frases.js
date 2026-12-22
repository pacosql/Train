// Ortografía10 — área «Frase del día» de la portada de desarrollo.
// Dos vistas: «Citas para votar» (Sí/No a cada cita, con su comprobación de
// autenticidad) y «Calendario de publicación» (qué cita sale cada día; se
// pueden mover de un día a otro, cambiar o quitar).
//
// El calendario vive en Supabase, tabla ortografia10_frases_plan (solo se
// insertan filas: de cada fecha cuenta la ÚLTIMA; cita = "" es «día libre»).
// La App todavía NO lo lee (sigue FRASE_FIJA en app/juego.js) hasta que Paco
// diga que se active.
import { CITAS, RETIRADAS } from "./citas.js?v=__BUILD_ID__";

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
  @media (max-width: 560px) { .fd { grid-template-columns: 1fr; } .fd-b { grid-column: 1; } .fz-vistas button { font-size: 15px; } }
`;

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deISO = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const suma = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return iso(d); };
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const diaLargo = (s) => deISO(s).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
const COMPROBADA = { texto: "<b>Comprobada.</b> Cotejada con el texto completo de la obra.", web: "<b>Comprobada.</b> Contrastada en varias fuentes.", obra: "<b>Localizada.</b> Es un pasaje conocido de la obra que se cita; falta cotejarla con el texto." };
const POR_ID = Object.fromEntries(CITAS.map((c) => [c.id, c]));

// Citas que ya han salido en la App. Hoy solo la frase fija (FRASE_FIJA de app/juego.js, desde el 8 de
// diciembre). Cuando la App lea el calendario, poner en PLAN_DESDE la fecha de activación: desde ese día
// cuentan también las citas del calendario hasta hoy.
const FIJA = CITAS.find((c) => c.t.startsWith("El que lee mucho y anda mucho")), FIJA_DESDE = "2026-12-08";
const PLAN_DESDE = null;

let vista = null, filtro = null, PLAN = null, cargando = false, arrastrada = null;

export function pintarFrases($main, ctx, op = {}) {
  const { esc, sinPunto, votos, botonesVoto, enganchaVotos, CFG, H, T, DISP, encolar, ls, toast } = ctx;
  if (!document.getElementById("fz-css")) { const st = document.createElement("style"); st.id = "fz-css"; st.textContent = CSS; document.head.appendChild(st); }
  if (op.vista) vista = op.vista;
  const repinta = (guardaScroll) => { const y = scrollY; pintarFrases($main, ctx); if (guardaScroll) scrollTo(0, y); };

  // ---------------------------------------------------------- datos
  const v = votos(), voto = (c) => v["cita:" + c.id] || 0;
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

  const ref = (c) => `${esc(c.autor)}, ${esc(c.obra).replace(/\*([^*]+)\*/g, "<i>$1</i>")}`;
  const cita = (c) => `<p class="fz-cita">«${esc(sinPunto(c.t))}».</p><p class="fz-ref">${ref(c)}</p>`;
  const cursiva = (s) => esc(s).replace(/\*([^*]+)\*/g, "<i>$1</i>");

  // ---------------------------------------------------------- vista: votar
  function votar() {
    if (!filtro) filtro = sin.length ? "sin" : "si";
    const listas = { sin, si, no, sal: salidas, todas: CITAS, ret: RETIRADAS };
    const lista = listas[filtro];
    const tarjeta = (c) => { const d = voto(c) > 0 ? diaDe(c.id) : null;
      return `<div class="tarjeta ${voto(c) > 0 ? "like" : voto(c) === -1 ? "dislike" : ""}">${cita(c)}
        <p class="fz-ver">${COMPROBADA[c.c]}${c.d ? " " + cursiva(c.d) : ""}</p>
        <div class="pie">${botonesVoto("cita:" + c.id, voto(c))}</div>
        ${salio[c.id] ? `<p class="fz-prog">Ya ha salido. ${salio[c.id]}</p>` : ""}
        ${voto(c) > 0 ? `<p class="fz-prog">${d ? `Sale el ${diaLargo(d)}.` : "Elegida, todavía sin día."}</p>` : ""}</div>`; };
    const retirada = (c) => `<div class="fz-ret">${cita(c)}<p class="fz-ver" style="margin:0"><b>Retirada.</b> ${cursiva(c.no)}</p></div>`;
    return `<p class="sub">Di Sí o No a cada una. Las de Sí pasan al calendario. Llevas ${si.length} elegidas y ${no.length} descartadas de ${CITAS.length}. Cada una dice cómo se ha comprobado; las ${RETIRADAS.length} que no se han podido confirmar están en «Retiradas», con el motivo.</p>
      <div class="filtros">${[["sin", "Sin valorar", sin], ["si", "Elegidas", si], ["no", "Descartadas", no], ["sal", "Ya han salido", salidas], ["todas", "Todas", CITAS], ["ret", "Retiradas", RETIRADAS]].map(([k, n, l]) => `<button data-fc="${k}" class="${filtro === k ? "on" : ""}">${n} (${l.length})</button>`).join("")}</div>
      ${lista.length ? lista.map(filtro === "ret" ? retirada : tarjeta).join("") : `<p class="sub">${filtro === "sin" ? "Ya las has valorado todas." : "Ninguna todavía."}</p>`}`;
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
      <p class="sub">Qué cita sale cada día. Para mover una, arrástrala a otro día o usa sus botones; si el día de destino tiene otra, se intercambian. Lo que cambies se guarda solo.</p>
      ${libres.length ? `<div class="fz-acc"><button data-rellenar>${libres.length === 1 ? "Poner la elegida sin día en el primer día libre" : `Repartir las ${libres.length} elegidas sin día en los días libres`}</button></div>` : ""}
      ${dias.map(fila).join("")}
      <h3 class="fz-h3">Elegidas sin día (${libres.length})</h3>
      ${libres.length ? libres.map((c) => `<div class="tarjeta">${cita(c)}<div class="fz-acc" style="margin:0"><button data-primero="${c.id}">Poner en el primer día libre</button></div></div>`).join("") : `<p class="sub">Todas las elegidas tienen día. Para tener más, vota en «Citas para votar».</p>`}`;
  }

  // ---------------------------------------------------------- pantalla
  const suelta = op.suelta ?? $main.dataset.fzSuelta === "1"; $main.dataset.fzSuelta = suelta ? "1" : "0";
  const prog = Object.keys(PLAN).filter((f) => f >= hoy && POR_ID[PLAN[f]]).length;
  $main.innerHTML = `<section class="zona">
    <h2>Frase del día</h2>
    <p class="zona-app"><b>En la App hoy.</b> La cita que cierra la portada de la App. Aquí se votan las citas y se decide qué día sale cada una.</p>
    ${suelta ? "" : `<div class="ir-fila"><a class="btn neg big ir-app" href="app/">Abrir la App</a></div>`}
    <div class="fz-vistas"><button data-vista="votar" class="${vista === "votar" ? "on" : ""}">Citas para votar<small>${sin.length} sin valorar</small></button><button data-vista="plan" class="${vista === "plan" ? "on" : ""}">Calendario de publicación<small>${prog} con día</small></button></div>
    ${vista === "plan" ? plan() : votar()}
  </section>`;

  const q = (s, f) => $main.querySelectorAll(s).forEach(f);
  q("[data-vista]", (b) => b.onclick = () => { vista = b.dataset.vista; repinta(); });
  q("[data-fc]", (b) => b.onclick = () => { filtro = b.dataset.fc; repinta(); });
  if (vista === "votar") enganchaVotos($main, () => setTimeout(() => { if (ctx.activa() && vista === "votar") repinta(true); }, 400));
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
