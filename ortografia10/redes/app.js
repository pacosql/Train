// «Redes sociales» de Ortografía10. Tres áreas:
//   Simuladores    cómo se ve la cuenta en Instagram, TikTok, YouTube, Facebook y LinkedIn
//   Sugerencias    todas las ideas guardadas, con «Descartar», «Me gusta» y «Publicar»
//   Para publicar  lo publicado en los simuladores, con su archivo y su texto para la cuenta real
import { IDEAS, IDEA, SERIES, nomSerie, pieza, ajustar, dur, esc, fmt } from "./laminas.js?v=__BUILD_ID__";
import { REDES, DESTINOS, destinosDe, nomDestino, textoBase } from "./formatos.js?v=__BUILD_ID__";
import { E, anotar, cargar, prefs } from "./estado.js?v=__BUILD_ID__";
import { crearSim } from "./sim.js?v=__BUILD_ID__";
import * as X from "./exportar.js?v=__BUILD_ID__";

const $main = document.getElementById("main");
const AREAS = [["simuladores", "Simuladores"], ["sugerencias", "Sugerencias"], ["publicar", "Para publicar"]];
let area = "simuladores", red = prefs.get("redes.red", "ig"), sim = null;
const F = { tipo: "", estado: "sin", serie: "", n: 24 }; // filtros de Sugerencias
const abiertas = new Set(); // sugerencias con el panel «Publicar» abierto
const pos = {}; // lámina visible de cada sugerencia

function toast(t) { document.querySelectorAll(".toast").forEach((x) => x.remove()); const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
const texto = (idea, dest) => E.texto[idea.id + "|" + dest] || textoBase(idea, dest);
const publicadas = () => Object.entries(E.pub).map(([k, t]) => { const [id, dest] = k.split("|"); return { k, idea: IDEA.get(id), dest, t }; }).filter((x) => x.idea && DESTINOS[x.dest]).sort((a, b) => (a.t < b.t ? 1 : -1));
const destinosPub = (id) => Object.keys(E.pub).filter((k) => k.startsWith(id + "|")).map((k) => k.split("|")[1]).filter((d) => DESTINOS[d]);
const nFormato = (idea, dest) => { const d = DESTINOS[dest], n = idea.s.length; return `${d.w} × ${d.h} píxeles` + (d.clase === "video" ? `, ${Math.round(idea.s.reduce((a, s) => a + dur(s), 0) / 1000)} segundos` : d.clase === "doc" ? `, ${n} páginas` : n > 1 ? `, ${n} láminas` : ""); };
const TIPOS = [["", "Todo"], ["reel", "Vídeos cortos"], ["story", "Historias"], ["post", "Publicaciones"], ["ref", "Fórmulas de otras cuentas"]];
const nomTipo = { reel: "Vídeo corto", story: "Historia", post: "Publicación", ref: "Fórmula de otra cuenta" };

// ------------------------------------------------------------ simuladores
// Si aún no hay nada publicado en una red, se enseña con ejemplos para que no salga vacía.
function ejemplos(r) {
  const out = [], ahora = Date.now();
  const orden = [...IDEAS].filter((x) => !E.descarta[x.id]).sort((a, b) => (E.gusta[b.id] || 0) - (E.gusta[a.id] || 0) || b.v - a.v);
  for (const [dest, d] of Object.entries(DESTINOS)) if (d.red === r) {
    const usadas = new Set(out.map((x) => x.idea.id));
    orden.filter((x) => destinosDe(x).includes(dest) && !usadas.has(x.id) && (d.clase !== "img" || out.length % 2 || x.s.length > 1)).slice(0, d.clase === "historia" ? 2 : 3)
      .forEach((idea, i) => out.push({ idea, dest, t: new Date(ahora - (out.length * 7 + i + 1) * 3600e3).toISOString() }));
  }
  return out.sort((a, b) => (a.t < b.t ? 1 : -1));
}
function itemsDe(r) {
  const mias = publicadas().filter((x) => DESTINOS[x.dest].red === r);
  const lista = mias.length ? mias : ejemplos(r);
  return { lista: lista.map((x) => ({ ...x, texto: texto(x.idea, x.dest) })), ejemplo: !mias.length };
}
function simuladores() {
  const { lista, ejemplo } = itemsDe(red), R = REDES[red];
  $main.innerHTML = `${cabecera()}
    <div class="redes">${Object.entries(REDES).map(([k, r]) => `<button class="${k === red ? "on" : ""}" data-red="${k}">${r.n}</button>`).join("")}</div>
    <div class="sim-zona">
      <div class="movil"><div id="sim"></div></div>
      <aside class="sim-info">
        <h2>${R.n}</h2>
        ${ejemplo ? `<p class="aviso"><b>Lo que ves son ejemplos.</b> Todavía no has publicado nada en ${R.n}. Ve a «Sugerencias», pulsa «Publicar» en la que quieras y aparecerá aquí en lugar de los ejemplos.</p>`
          : `<p class="aviso"><b>Así se vería tu cuenta.</b> ${lista.length === 1 ? "Hay 1 pieza publicada" : `Hay ${lista.length} piezas publicadas`} en este simulador. Nada de esto está todavía en la cuenta real.</p>`}
        <p class="ayuda">Funciona como la aplicación: desliza, toca dos veces para dar «Me gusta», toca un vídeo para pararlo y usa la barra de abajo para cambiar de pantalla.</p>
        <h3>Formatos de ${R.n}</h3>
        ${Object.entries(DESTINOS).filter(([, d]) => d.red === red).map(([k, d]) => { const n = lista.filter((x) => x.dest === k).length; return `<div class="fmt"><b>${d.n}</b><span>${d.d}</span><button data-ver="${k}" ${n ? "" : "disabled"}>${n ? "Verlo en el simulador" : "Sin piezas todavía"}</button></div>`; }).join("")}
        <div class="fmt"><b>Perfil</b><span>Cómo queda la cuenta entera: foto, nombre, descripción y todo lo publicado.</span><button data-ver="perfil">Verlo en el simulador</button></div>
      </aside>
    </div>`;
  const antes = sim && sim.estado.red === red ? { ...sim.estado } : null; // al refrescar datos no se pierde la pantalla en la que estaba
  if (sim) sim.cerrar();
  sim = crearSim(document.getElementById("sim"), red, lista);
  if (antes && antes.vista !== "inicio" && !pendiente) sim.ir(antes.vista, antes.arg);
  if (pendiente) { const p = pendiente; pendiente = null; verEnSim(p); }
}
let pendiente = null;
function verEnSim(k) {
  if (k === "perfil") return sim.ir(red === "yt" ? "canal" : "perfil");
  const dest = k.includes("|") ? k.split("|")[1] : k, d = DESTINOS[dest];
  sim.ir(d.vista, k.includes("|") ? (d.clase === "historia" ? 0 : k) : null);
  document.querySelector(".movil").scrollIntoView({ block: "nearest", behavior: "smooth" });
}

// ------------------------------------------------------------ sugerencias
function maqueta(idea) {
  const vert = idea.tipo === "reel" || idea.tipo === "story", n = idea.s.length, i = Math.min(pos[idea.id] || 0, n - 1);
  return `<div class="maq ${vert ? "v" : ""}" data-maq="${idea.id}">
    ${idea.tipo === "reel" ? `<button class="vervideo" data-video>Ver el vídeo</button>` : ""}
    <div class="maq-l" data-paso="1">${pieza(idea, i, vert ? "916" : "45")}</div>
    ${n > 1 ? `<div class="nav"><button data-paso="-1" ${i === 0 ? "disabled" : ""}>Anterior</button><span>${i + 1} de ${n}</span><button data-paso="1" ${i === n - 1 ? "disabled" : ""}>Siguiente</button></div>` : ""}
  </div>`;
}
const veredicto = (v) => (v >= 9 ? "Muy viral" : v >= 7 ? "Viral" : v >= 6 ? "Puede funcionar" : "No es viral, pero da fondo a la cuenta");
function tarjeta(idea) {
  const pubs = destinosPub(idea.id), ds = destinosDe(idea), abierta = abiertas.has(idea.id);
  const forma = idea.tipo === "post" || idea.tipo === "ref" ? (idea.s.length > 1 ? `Carrusel de ${idea.s.length} láminas` : "Imagen única") : nomTipo[idea.tipo];
  return `<article class="idea ${E.descarta[idea.id] ? "desc" : ""}" data-id="${idea.id}">
    <p class="tec">${esc(forma)}. ${esc(nomSerie(idea.serie))}. ${esc(idea.tec)}</p>
    <h2>${fmt(idea.n)}</h2>
    ${pubs.length ? `<p class="pubs">Publicada en: ${pubs.map((d) => `<button data-sim="${idea.id}|${d}">${nomDestino(d)}</button>`).join("")}</p>` : ""}
    <div class="cuerpo">
      ${maqueta(idea)}
      <div class="txt">
        ${idea.cuenta ? `<h3 style="margin-top:0">Qué hace @${esc(idea.cuenta)}</h3><p>${fmt(idea.que)}</p>` : ""}
        <div class="viral"><b class="nota">${idea.cuenta ? "Encaja con Ortografía10" : veredicto(idea.v)}: ${idea.v} de 10</b>
          <div class="barra">${Array.from({ length: 10 }, (_, k) => `<i class="${k < idea.v ? "on" : ""}"></i>`).join("")}</div>${fmt(idea.vt)}</div>
        <h3>${idea.cuenta ? "Cómo la adaptamos" : "Cómo se hace"}</h3><p>${fmt(idea.g)}</p>
        <h3>Texto que acompaña</h3><p>${fmt(idea.txt)}</p>
        ${idea.leg ? `<h3>Para que sea legal</h3><p>${fmt(idea.leg)}</p>` : ""}
        <h3><label for="n-${idea.id}">Qué cambiarías</label></h3>
        <textarea id="n-${idea.id}" data-nota rows="2" placeholder="Escribe aquí lo que quieres y lo que no. Se guarda solo.">${esc(E.nota[idea.id] || "")}</textarea>
      </div>
    </div>
    ${abierta ? `<div class="elegir"><b>¿En qué simuladores la publico?</b>
      ${ds.map((d) => `<label><input type="checkbox" value="${d}" ${!pubs.length || pubs.includes(d) ? "checked" : ""}> ${nomDestino(d)} <small>${nFormato(idea, d)}</small></label>`).join("")}
      <div class="pie"><button class="voto on" data-confirma>Publicar en los marcados</button><button class="voto" data-cancela>Cancelar</button></div></div>`
    : `<div class="pie"><button class="voto ${E.descarta[idea.id] ? "on" : ""}" data-acc="descarta">${E.descarta[idea.id] ? "Descartada" : "Descartar"}</button><button class="voto ${E.gusta[idea.id] ? "on" : ""}" data-acc="gusta">Me gusta</button><button class="voto ${pubs.length ? "on" : ""}" data-acc="publica">${pubs.length ? "Publicada" : "Publicar"}</button></div>`}
  </article>`;
}
// Las sugerencias que se marcan en esta visita siguen en la lista, marcadas, para no mover la pantalla; salen de ella al cambiar de filtro o al volver a entrar.
const fijas = new Set();
function listaSug() {
  const conPub = new Set(Object.keys(E.pub).map((k) => k.split("|")[0]));
  const base = IDEAS.filter((x) => (!F.tipo || x.tipo === F.tipo) && (!F.serie || x.serie === F.serie));
  const por = { sin: base.filter((x) => !E.gusta[x.id] && !E.descarta[x.id] && !conPub.has(x.id)), gusta: base.filter((x) => E.gusta[x.id]), pub: base.filter((x) => conPub.has(x.id)), desc: base.filter((x) => E.descarta[x.id]), todas: base };
  return { por, lista: base.filter((x) => por[F.estado].includes(x) || fijas.has(x.id)).sort((a, b) => b.v - a.v) };
}
function sugerencias() {
  const { por, lista } = listaSug();
  const est = [["sin", "Por decidir"], ["gusta", "Me gustan"], ["pub", "Publicadas"], ["desc", "Descartadas"], ["todas", "Todas"]];
  $main.innerHTML = `${cabecera()}
    <p class="sub">Todas las ideas guardadas. «Descartar» la aparta, «Me gusta» la guarda para más adelante y «Publicar» la manda a los simuladores que elijas. En «Qué cambiarías» me dices lo que quieres y lo que no.</p>
    <div class="pegado">
      <div class="filtros">${est.map(([k, n]) => `<button class="${F.estado === k ? "on" : ""}" data-f="estado" data-v="${k}">${n} (${por[k].length})</button>`).join("")}</div>
      <div class="filtros fino">${TIPOS.map(([k, n]) => `<button class="${F.tipo === k ? "on" : ""}" data-f="tipo" data-v="${k}">${n}</button>`).join("")}</div>
      <div class="filtros fino">${[["", "Todas las series"], ...SERIES].map(([k, n]) => `<button class="${F.serie === k ? "on" : ""}" data-f="serie" data-v="${k}">${n}</button>`).join("")}</div>
    </div>
    ${lista.length ? lista.slice(0, F.n).map(tarjeta).join("") : `<p class="vacio">No hay sugerencias con estos filtros.</p>`}
    ${lista.length > F.n ? `<button class="mas" data-mas>Ver ${Math.min(24, lista.length - F.n)} más (quedan ${lista.length - F.n})</button>` : ""}
    <p class="nota-pie">La versión anterior de esta sección, con las opciones de firma, sigue en <a href="../instagram/">Instagram (versión anterior)</a>.</p>`;
  ajustar($main);
}
function repintarTarjeta(id) {
  const el = $main.querySelector(`.idea[data-id="${CSS.escape(id)}"]`); if (!el) return;
  pararVideo(id); el.outerHTML = tarjeta(IDEA.get(id)); ajustar($main.querySelector(`.idea[data-id="${CSS.escape(id)}"]`)); contadores();
}
const relojes = {};
function pararVideo(id) { clearTimeout(relojes[id]); delete relojes[id]; }
function verVideo(id, i = 0) {
  const maq = $main.querySelector(`[data-maq="${CSS.escape(id)}"]`), idea = IDEA.get(id); if (!maq) return;
  if (i >= idea.s.length) { pararVideo(id); pos[id] = 0; return repintarTarjeta(id); }
  maq.querySelector(".vervideo").textContent = "Parar";
  const l = maq.querySelector(".maq-l"); l.innerHTML = pieza(idea, i, "916"); l.firstElementChild.classList.add("play");
  l.querySelectorAll(".lin > *").forEach((x, k) => x.style.setProperty("--i", k)); ajustar(l);
  const nav = maq.querySelector(".nav span"); if (nav) nav.textContent = `${i + 1} de ${idea.s.length}`;
  relojes[id] = setTimeout(() => verVideo(id, i + 1), dur(idea.s[i]));
}

// ------------------------------------------------------------ para publicar
function avisos(idea, dest) {
  const a = [], j = JSON.stringify(idea.s);
  if (idea.s.some((s) => s.foto)) a.push("Lleva un hueco de foto: hay que poner una imagen real (propia o con licencia) antes de subirla.");
  if (DESTINOS[dest].clase === "historia" && idea.s.some((s) => s.enc || s.quiz || s.desliza || s.caja)) a.push("La encuesta, la pregunta o el control deslizante se añaden dentro de la aplicación al subirla, encima de esta imagen.");
  if (/tiendas|"qr"|insta"/.test(j)) a.push("Los distintivos de las tiendas, el código QR y el logotipo de Instagram son huecos: se ponen los oficiales cuando la aplicación esté publicada.");
  if (idea.leg) a.push(idea.leg.replace(/\*/g, ""));
  return a;
}
function filaPub(x) {
  const d = DESTINOS[x.dest], sub = E.subido[x.k], n = x.idea.s.length;
  const bot = d.clase === "video" ? ["video", "Descargar el vídeo"] : d.clase === "doc" ? ["pdf", "Descargar el PDF"] : ["img", n > 1 ? `Descargar las ${n} imágenes` : "Descargar la imagen"];
  return `<article class="pub ${sub ? "subida" : ""}" data-k="${x.k}">
    <div class="pub-m"><div class="${d.f === "916" ? "v" : ""}">${pieza(x.idea, 0, d.f)}</div></div>
    <div class="pub-t">
      <p class="tec">${REDES[d.red].n}. ${d.n}. ${nFormato(x.idea, x.dest)}</p>
      <h2>${fmt(x.idea.n)}</h2>
      ${avisos(x.idea, x.dest).map((t) => `<p class="ojo">${esc(t)}</p>`).join("")}
      <label class="lab" for="t-${x.k}">${x.dest.startsWith("yt:") && d.clase === "video" ? "Título y descripción" : "Texto y etiquetas"} (puedes corregirlo; se guarda solo)</label>
      <textarea id="t-${x.k}" data-texto rows="5">${esc(texto(x.idea, x.dest))}</textarea>
      <div class="acc">
        <button class="bt neg" data-baja="${bot[0]}">${bot[1]}</button>
        ${x.dest === "yt:video" ? `<button class="bt" data-baja="mini">Descargar la miniatura</button>` : ""}
        <button class="bt" data-copia>Copiar el texto</button>
        <a class="bt" href="${REDES[d.red].subir}" target="_blank" rel="noopener">Abrir ${REDES[d.red].n}</a>
        <button class="bt" data-sim="${x.k}">Ver en el simulador</button>
        <button class="bt" data-retira>Retirar</button>
      </div>
      <label class="hecho"><input type="checkbox" data-subido ${sub ? "checked" : ""}> Ya está en la cuenta real${sub ? ` (marcado el ${new Date(sub).toLocaleDateString("es-ES", { day: "numeric", month: "long" })})` : ""}</label>
      <p class="estado" hidden></p>
    </div>
  </article>`;
}
function paraPublicar() {
  const todo = publicadas(), falta = todo.filter((x) => !E.subido[x.k]), ya = todo.filter((x) => E.subido[x.k]);
  const grupo = (lista) => Object.keys(REDES).map((r) => { const l = lista.filter((x) => DESTINOS[x.dest].red === r); return l.length ? `<h2 class="gr">${REDES[r].n} (${l.length})</h2>${l.map(filaPub).join("")}` : ""; }).join("");
  $main.innerHTML = `${cabecera()}
    <p class="sub">Todo lo que has publicado en los simuladores, listo para pasarlo a la cuenta real: descarga el archivo en su medida exacta, copia el texto, abre la red y súbelo. Desde aquí no se publica nada en ninguna cuenta: lo subes tú cuando quieras.</p>
    ${todo.length ? "" : `<p class="vacio">Todavía no hay nada. Ve a «Sugerencias» y pulsa «Publicar» en las que quieras.</p>`}
    ${falta.length ? `<h2 class="blo">Por subir a la cuenta real (${falta.length})</h2>${grupo(falta)}` : ""}
    ${ya.length ? `<h2 class="blo">Ya en la cuenta real (${ya.length})</h2>${grupo(ya)}` : ""}
    <details class="legal"><summary>Cómo se sube cada cosa</summary>
      <p><b>Imágenes y carruseles.</b> Se descargan en PNG, numeradas en orden. Súbelas en ese orden.</p>
      <p><b>Vídeos.</b> Se graban en el momento, sin sonido, y tardan lo mismo que dura el vídeo. Chrome los guarda en MP4, que es lo que piden todas las redes. Si tu navegador solo puede guardar WebM, te lo aviso: ese archivo lo acepta YouTube, pero no Instagram ni TikTok.</p>
      <p><b>Documento de LinkedIn.</b> Es un PDF con una página por lámina. En LinkedIn se sube con «Añadir un documento».</p>
      <p><b>Música.</b> Los vídeos van sin sonido. Si quieres música, se añade dentro de cada aplicación, con la de su catálogo.</p>
    </details>`;
  ajustar($main);
}

// ------------------------------------------------------------ marco y eventos
function contadores() {
  const n = Object.keys(E.pub).filter((k) => !E.subido[k]).length;
  document.querySelectorAll("[data-cuenta]").forEach((e) => (e.textContent = e.dataset.cuenta === "publicar" ? (n ? ` (${n})` : "") : ""));
}
function cabecera() {
  const n = Object.keys(E.pub).filter((k) => !E.subido[k]).length;
  return `<h1>Redes sociales</h1><div class="tabs">${AREAS.map(([k, t]) => `<button class="${area === k ? "on" : ""}" data-area="${k}">${t}<span data-cuenta="${k}">${k === "publicar" && n ? ` (${n})` : ""}</span></button>`).join("")}</div>`;
}
function pintar() {
  Object.keys(relojes).forEach(pararVideo);
  if (sim && area !== "simuladores") { sim.cerrar(); sim = null; }
  ({ simuladores, sugerencias, publicar: paraPublicar })[area]();
  history.replaceState(null, "", "#" + area + (area === "simuladores" ? "/" + red : ""));
}
function irASim(k) { const dest = k.split("|")[1]; red = DESTINOS[dest].red; area = "simuladores"; pendiente = k; pintar(); window.scrollTo(0, 0); }

$main.addEventListener("click", async (ev) => {
  const b = (s) => ev.target.closest(s);
  let e;
  if ((e = b("[data-area]"))) { area = e.dataset.area; pintar(); return; }
  if ((e = b("[data-red]"))) { red = e.dataset.red; prefs.set("redes.red", red); pintar(); return; }
  if ((e = b("[data-ver]"))) return verEnSim(e.dataset.ver);
  if ((e = b("[data-sim]"))) return irASim(e.dataset.sim);
  if ((e = b("[data-f]"))) { F[e.dataset.f] = e.dataset.v; F.n = 24; fijas.clear(); return pintar(); }
  if ((e = b("[data-mas]"))) { F.n += 24; return pintar(); }
  const art = b(".idea");
  if (art) {
    const id = art.dataset.id, idea = IDEA.get(id);
    if (b("[data-video]")) { if (relojes[id]) { pararVideo(id); pos[id] = 0; repintarTarjeta(id); } else verVideo(id, 0); return; }
    if ((e = b("[data-paso]"))) { if (relojes[id]) return; const n = idea.s.length; pos[id] = e.classList.contains("maq-l") ? ((pos[id] || 0) + 1) % n : Math.max(0, Math.min(n - 1, (pos[id] || 0) + +e.dataset.paso)); return repintarTarjeta(id); }
    if ((e = b("[data-acc]"))) {
      const a = e.dataset.acc;
      if (a === "publica") { abiertas.add(id); return repintarTarjeta(id); }
      fijas.add(id); anotar(id, a, null, E[a][id] ? "0" : "1");
      if (a === "descarta" && E.descarta[id]) for (const d of destinosPub(id)) anotar(id, "publica", d, "0");
      repintarTarjeta(id);
      return;
    }
    if (b("[data-cancela]")) { abiertas.delete(id); return repintarTarjeta(id); }
    if (b("[data-confirma]")) {
      const marcados = [...art.querySelectorAll(".elegir input:checked")].map((i) => i.value), antes = destinosPub(id);
      for (const d of marcados) if (!antes.includes(d)) anotar(id, "publica", d, "1");
      for (const d of antes) if (!marcados.includes(d)) anotar(id, "publica", d, "0");
      abiertas.delete(id); repintarTarjeta(id);
      toast(marcados.length ? `Publicada en ${marcados.length} ${marcados.length === 1 ? "formato" : "formatos"}. Toca el nombre de la red para verla.` : "Retirada de los simuladores");
      return;
    }
  }
  const pub = b(".pub");
  if (pub) {
    const k = pub.dataset.k, [id, dest] = k.split("|"), idea = IDEA.get(id), est = pub.querySelector(".estado");
    const di = (t) => { est.hidden = !t; est.textContent = t || ""; };
    if ((e = b("[data-baja]"))) {
      if (pub.dataset.ocupado) return; pub.dataset.ocupado = "1"; e.disabled = true;
      try {
        const q = e.dataset.baja;
        if (q === "img") { await X.imagenes(idea, dest, di); di(idea.s.length > 1 ? "Imágenes descargadas. Si el navegador pregunta, permite descargar varios archivos." : "Imagen descargada."); }
        else if (q === "pdf") { await X.pdf(idea, dest, di); di("PDF descargado."); }
        else if (q === "mini") { await X.miniatura(idea, dest); di("Miniatura descargada."); }
        else { const ext = await X.video(idea, dest, di); di(ext === "mp4" ? "Vídeo descargado en MP4." : "Vídeo descargado en WebM: este navegador no guarda MP4. Para Instagram y TikTok, descárgalo desde Chrome en el ordenador."); }
      } catch (err) { di("No se ha podido crear el archivo en este navegador. " + (err && err.message ? err.message : "") + " Prueba con Chrome en el ordenador."); }
      delete pub.dataset.ocupado; e.disabled = false; return;
    }
    if (b("[data-copia]")) { const t = pub.querySelector("textarea").value; try { await navigator.clipboard.writeText(t); toast("Texto copiado"); } catch { pub.querySelector("textarea").select(); toast("Selecciona el texto y cópialo"); } return; }
    if (b("[data-retira]")) { anotar(id, "publica", dest, "0"); toast("Retirada del simulador"); return pintar(); }
  }
});
$main.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.matches("[data-nota]")) { const id = t.closest(".idea").dataset.id; if ((E.nota[id] || "") !== t.value.trim()) { anotar(id, "nota", null, t.value.trim()); toast("Anotado"); } }
  if (t.matches("[data-texto]")) { const [id, dest] = t.closest(".pub").dataset.k.split("|"); anotar(id, "texto", dest, t.value.trim() === textoBase(IDEA.get(id), dest) ? "" : t.value.trim()); toast("Texto guardado"); }
  if (t.matches("[data-subido]")) { const [id, dest] = t.closest(".pub").dataset.k.split("|"); anotar(id, "subido", dest, t.checked ? "1" : "0"); pintar(); }
});

const h = location.hash.slice(1).split("/");
if (AREAS.some(([k]) => k === h[0])) area = h[0];
if (REDES[h[1]]) red = h[1];
pintar();
cargar().then((cambia) => { if (cambia && !abiertas.size && !document.querySelector("textarea:focus")) pintar(); });
