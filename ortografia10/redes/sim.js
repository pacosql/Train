// Simuladores de Instagram, TikTok, YouTube, Facebook y LinkedIn.
// Imitan la disposición y el comportamiento de cada aplicación (sin sus logotipos)
// para ver cómo quedaría cada pieza publicada en la cuenta de Ortografía10.
//
//   const sim = crearSim(host, "ig", items, { aviso })
//   items: [{ idea, dest, t, texto }] de esa red, lo más reciente primero
//   sim.ir(vista, arg)   cambia de pantalla ("inicio", "reels", "perfil", "historia"…)
import { pieza, ajustar, dur, esc, plano } from "./laminas.js?v=__BUILD_ID__";
import { DESTINOS, REDES } from "./formatos.js?v=__BUILD_ID__";

const CUENTA = "ortografia10app", NOMBRE = "Ortografía10";
const BIO = "Aprende a escribir sin faltas. Un reto de ortografía cada día.";

// ------------------------------------------------------------ iconos (trazos genéricos de interfaz)
const P = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusbox: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
  heart: '<path d="M12 20.5s-8-4.9-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 6.1-8 11-8 11z"/>',
  comment: '<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.2-4.2A8.5 8.5 0 1 1 20.5 12z"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  bookmark: '<path d="M6 3h12v18l-6-5-6 5z"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  reels: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8.5h18M8 3l3 5.5M14 3l3 5.5"/><path d="M10 12l5.5 3-5.5 3z" fill="currentColor"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  repost: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  share: '<path d="M14 4l7 7-7 7v-4c-5 0-8 1.5-11 5 1-6 4-10 11-11z"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5"/><rect x="13.5" y="3" width="7.5" height="7.5"/><rect x="3" y="13.5" width="7.5" height="7.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  cast: '<path d="M3 8V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-6M3 12a7 7 0 0 1 7 7M3 16a3 3 0 0 1 3 3"/>',
  like: '<path d="M7 21H4V10h3zM7 10l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.4l-1.4 7a2 2 0 0 1-2 1.6H7"/>',
  dislike: '<g transform="rotate(180 12 12)"><path d="M7 21H4V10h3zM7 10l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.4l-1.4 7a2 2 0 0 1-2 1.6H7"/></g>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M5 5l14 14M19 5L5 19"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 5"/>',
  store: '<path d="M4 9l1-5h14l1 5M5 9v11h14V9M9 20v-6h6v6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
  inbox: '<path d="M4 5h16v14H4zM4 14h5l1 2h4l1-2h5"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  subs: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M6 5h12M10.5 11.5l4 2.5-4 2.5z"/>',
  capas: '<rect x="7" y="3" width="14" height="14" rx="2"/><path d="M3 8v11a2 2 0 0 0 2 2h11"/>',
};
const I = (k, cl = "") => `<svg class="ic ${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const av = (cl = "") => `<span class="av ${cl}"><b>10</b></span>`;
function hace(t, corto) {
  const m = Math.max(0, (Date.now() - new Date(t).getTime()) / 60000);
  if (m < 1) return corto ? "ahora" : "Ahora mismo";
  if (m < 60) return corto ? `${Math.floor(m)} min` : `Hace ${Math.floor(m)} min`;
  if (m < 1440) return corto ? `${Math.floor(m / 60)} h` : `Hace ${Math.floor(m / 60)} h`;
  const d = Math.floor(m / 1440); return corto ? `${d} d` : `Hace ${d} ${d === 1 ? "día" : "días"}`;
}
const t1 = (s) => esc(plano(s));
const lineas = (s) => esc(s).replace(/\n/g, "<br>").replace(/(#[\p{L}\p{N}_]+)/gu, '<span class="etq">$1</span>');
const titulo = (it) => t1(it.idea.n);
const duracion = (idea) => { const s = Math.round(idea.s.reduce((a, x) => a + dur(x), 0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

// ------------------------------------------------------------ piezas comunes
// Imagen o carrusel que se pasa con el dedo
function carrusel(it, f, contador = true) {
  const n = it.idea.s.length;
  if (n === 1) return `<div class="car uno" data-doble>${pieza(it.idea, 0, f)}</div>`;
  return `<div class="car" data-car data-doble><div class="car-t">${it.idea.s.map((_, i) => `<div class="car-p">${pieza(it.idea, i, f)}</div>`).join("")}</div>
    ${contador ? `<span class="car-n"><b>1</b>/${n}</span>` : ""}<button class="car-b izq" data-mueve="-1" aria-label="Anterior" hidden>${I("back")}</button><button class="car-b der" data-mueve="1" aria-label="Siguiente">${I("back")}</button></div>
    <div class="car-d">${it.idea.s.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`;
}
// Vídeo: las escenas pasan solas con los elementos entrando uno a uno
const video = (it, f, extra = "") => `<div class="vid" data-vid="${it.idea.id}" data-f="${f}" ${extra}>${pieza(it.idea, 0, f)}<span class="vid-p" hidden>${I("play")}</span></div>`;
const cuerpoTexto = (it, clase = "") => `<div class="tx ${clase}" data-mas><span class="tx-c">${lineas(it.texto)}</span><button class="tx-m">más</button></div>`;
const vacioHTML = (que, donde) => `<div class="vacio-sim"><b>Todavía no hay ${que}</b><span>Publica una sugerencia como ${donde} y aparecerá aquí.</span></div>`;
// Mosaico de varias imágenes (Facebook y LinkedIn)
function mosaico(it, f) {
  const n = it.idea.s.length;
  if (n === 1) return `<div class="mos uno">${pieza(it.idea, 0, f)}</div>`;
  const resto = n - 3;
  return `<div class="mos n${Math.min(n, 3)}" data-abre="${it.k}">${[0, 1, 2].filter((i) => i < n).map((i) => `<div class="mos-c">${pieza(it.idea, i, f)}${i === 2 && resto > 0 ? `<span class="mos-mas">+${resto}</span>` : ""}</div>`).join("")}</div>`;
}
// Lista vertical de vídeos a pantalla completa (Reels, Para ti, Shorts…)
function vertical(items, capa, vacio) {
  if (!items.length) return `<div class="vf vacio">${vacio}</div>`;
  return `<div class="vf" data-vf>${items.map((it) => `<section class="vf-i" data-k="${it.k}"><div class="vf-m">${DESTINOS[it.dest].clase === "video" ? video(it, "916") : carrusel(it, "916", false)}</div>${capa(it)}</section>`).join("")}</div>`;
}
// Visor de historias
function historias(st, items) {
  if (!items.length) return "";
  const pasos = items.flatMap((it) => it.idea.s.map((_, i) => ({ it, i })));
  const p = Math.min(st.arg || 0, pasos.length - 1), { it, i } = pasos[p];
  return `<div class="hist" data-hist="${p}" data-total="${pasos.length}" data-dur="${dur(it.idea.s[i])}">
    <div class="hist-m play">${pieza(it.idea, i, "916")}</div>
    <div class="hist-c"><div class="hist-b">${pasos.map((_, k) => `<i><b class="${k < p ? "ya" : k === p ? "va" : ""}" style="animation-duration:${dur(it.idea.s[i])}ms"></b></i>`).join("")}</div>
      <div class="hist-h">${av("p")}<b>${st.red === "fb" ? NOMBRE : CUENTA}</b><span>${hace(it.t, true)}</span><button data-ir="inicio" aria-label="Cerrar">${I("close")}</button></div></div>
    <button class="hist-z izq" data-hpaso="-1" aria-label="Anterior"></button><button class="hist-z der" data-hpaso="1" aria-label="Siguiente"></button>
    <div class="hist-p"><span>${st.red === "fb" ? "Enviar mensaje…" : "Enviar mensaje"}</span>${I("heart")}${I("send")}</div>
  </div>`;
}
const nav = (st, ops) => `<nav class="sn">${ops.map(([v, ic, n, cl]) => `<button class="${st.base === v ? "on" : ""} ${cl || ""}" ${v ? `data-ir="${v}"` : `data-nada="${esc(n)}"`} aria-label="${esc(n)}">${ic}${cl === "ns" ? "" : `<span>${esc(n)}</span>`}</button>`).join("")}</nav>`;
const de = (items, ...d) => items.filter((x) => d.includes(x.dest));

// ============================================================ INSTAGRAM
function igPost(it) {
  const v = it.dest === "ig:reel";
  return `<article class="ig-p" data-k="${it.k}">
    <header>${av("anillo")}<div><b>${CUENTA}</b>${v ? `<small>${I("music")} Audio original</small>` : ""}</div><button data-nada="Opciones">${I("more")}</button></header>
    ${v ? video(it, "916", 'data-doble') : carrusel(it, "45")}
    <div class="ig-a"><button data-like>${I("heart")}</button><button data-nada="Comentarios">${I("comment")}</button><button data-nada="Volver a publicar">${I("repost")}</button><button data-nada="Enviar">${I("send")}</button><button class="fin" data-like="g">${I("bookmark")}</button></div>
    <div class="ig-t"><b class="megusta" hidden>Le gusta a 1 persona</b>${cuerpoTexto({ ...it, texto: it.texto }, "con-nombre")}<time>${hace(it.t)}</time></div>
  </article>`;
}
function ig(st, items) {
  const feed = de(items, "ig:post", "ig:reel"), reels = de(items, "ig:reel"), hs = de(items, "ig:historia");
  const menu = nav(st, [["inicio", I("home"), "Inicio", "ns"], ["reels", I("reels"), "Reels", "ns"], ["", I("send"), "Mensajes", "ns"], ["", I("search"), "Buscar", "ns"], ["perfil", av("p"), "Perfil", "ns"]]);
  if (st.vista === "historia") return historias(st, hs) || ig({ ...st, vista: "inicio" }, items);
  if (st.vista === "reels") return `<div class="pant osc">${vertical(reels, (it) => `<div class="vf-lado"><button data-like>${I("heart")}</button><button data-nada="Comentarios">${I("comment")}</button><button data-nada="Volver a publicar">${I("repost")}</button><button data-nada="Enviar">${I("send")}</button><button data-nada="Opciones">${I("more")}</button></div>
      <div class="vf-pie"><div class="vf-q">${av("p")}<b>${CUENTA}</b><em>Seguir</em></div>${cuerpoTexto(it)}<small>${I("music")} ${CUENTA} · Audio original</small></div>`, vacioHTML("reels", "reel de Instagram"))}
      <div class="vf-cab"><b>Reels</b></div></div>${menu}`;
  if (st.vista === "perfil") {
    const tab = st.arg === "reels" ? "reels" : "cuad", lista = tab === "reels" ? reels : feed;
    return `<div class="pant"><div class="ig-cab perfil"><b>${CUENTA}</b><span>${I("plusbox")}${I("menu")}</span></div>
      <div class="ig-per"><button class="ig-foto" ${hs.length ? 'data-ir="historia"' : ""}>${av(hs.length ? "g anillo" : "g")}</button>
        <div class="ig-num"><div><b>${feed.length}</b>publicaciones</div><div><b>0</b>seguidores</div><div><b>0</b>seguidos</div></div></div>
      <div class="ig-bio"><b>${NOMBRE}</b><small>Educación</small><p>${BIO}</p><a>ortografia10.com</a></div>
      <div class="ig-bot"><span>Editar perfil</span><span>Compartir perfil</span></div>
      <div class="ig-tabs"><button class="${tab === "cuad" ? "on" : ""}" data-ir="perfil" aria-label="Cuadrícula">${I("grid")}</button><button class="${tab === "reels" ? "on" : ""}" data-ir="perfil" data-arg="reels" aria-label="Reels">${I("reels")}</button><button data-nada="Etiquetadas" aria-label="Etiquetadas">${I("user")}</button></div>
      ${lista.length ? `<div class="rej3 ${tab === "reels" ? "alto" : ""}">${lista.map((it) => `<button class="rej-c" data-ir="${it.dest === "ig:reel" && tab === "reels" ? "reels" : "post"}" data-arg="${it.k}">${pieza(it.idea, 0, it.dest === "ig:reel" ? "916" : "45")}${it.dest === "ig:reel" ? I("reels", "marca") : it.idea.s.length > 1 ? I("capas", "marca") : ""}</button>`).join("")}</div>` : vacioHTML("publicaciones", "publicación o reel de Instagram")}
    </div>${menu}`;
  }
  if (st.vista === "post") return `<div class="pant"><div class="ig-cab atras"><button data-ir="perfil" aria-label="Volver">${I("back")}</button><div><small>${CUENTA}</small><b>Publicaciones</b></div></div>${feed.map(igPost).join("")}</div>${menu}`;
  return `<div class="pant"><div class="ig-cab"><b class="marca-ig">Instagram</b><span>${I("heart")}${I("comment")}</span></div>
    <div class="ig-hist"><button ${hs.length ? 'data-ir="historia"' : 'data-nada="Aún no hay historias publicadas"'}>${av(hs.length ? "m anillo" : "m")}<span>Tu historia</span></button></div>
    ${feed.length ? feed.map(igPost).join("") : vacioHTML("publicaciones", "publicación o reel de Instagram")}</div>${menu}`;
}

// ============================================================ TIKTOK
function tt(st, items) {
  const feed = de(items, "tt:video", "tt:fotos");
  const menu = nav(st, [["inicio", I("home"), "Inicio"], ["", I("people"), "Amigos"], ["", `<i class="tt-mas">${I("plus")}</i>`, "Crear", "ns"], ["", I("inbox"), "Bandeja"], ["perfil", I("user"), "Perfil"]]);
  if (st.vista === "perfil") return `<div class="pant"><div class="tt-cab"><b>${NOMBRE}</b><span>${I("menu")}</span></div>
    <div class="tt-per">${av("g")}<b>@${CUENTA}</b>
      <div class="tt-num"><div><b>0</b>Siguiendo</div><div><b>0</b>Seguidores</div><div><b>0</b>Me gusta</div></div>
      <div class="tt-bot"><span>Editar perfil</span><span>Compartir perfil</span></div><p>${BIO}</p><a>ortografia10.com</a></div>
    <div class="ig-tabs"><button class="on" aria-label="Vídeos">${I("grid")}</button><button data-nada="Vídeos privados">${I("bookmark")}</button><button data-nada="Vídeos que te gustan">${I("heart")}</button></div>
    ${feed.length ? `<div class="rej3">${feed.map((it) => `<button class="rej-c" data-ir="inicio" data-arg="${it.k}">${pieza(it.idea, 0, "916")}<span class="vistas">${I("play")} 0</span>${it.dest === "tt:fotos" ? I("capas", "marca") : ""}</button>`).join("")}</div>` : vacioHTML("vídeos", "vídeo o carrusel de fotos de TikTok")}</div>${menu}`;
  return `<div class="pant osc">${vertical(feed, (it) => `<div class="vf-lado tt"><span class="tt-av">${av("m")}<i>${I("plus")}</i></span><button data-like>${I("heart")}<small>0</small></button><button data-nada="Comentarios">${I("comment")}<small>0</small></button><button data-like="g">${I("bookmark")}<small>0</small></button><button data-nada="Compartir">${I("share")}<small>0</small></button><span class="disco">${av("p")}</span></div>
      <div class="vf-pie"><div class="vf-q"><b>@${CUENTA}</b></div>${cuerpoTexto(it)}<small>${I("music")} sonido original · ${CUENTA}</small></div>`, vacioHTML("vídeos", "vídeo o carrusel de fotos de TikTok"))}
    <div class="vf-cab tt"><span>Siguiendo</span><b>Para ti</b><i>${I("search")}</i></div></div>${menu}`;
}

// ============================================================ YOUTUBE
const ytMeta = (it) => `${NOMBRE} · 0 visualizaciones · ${hace(it.t).toLowerCase()}`;
const ytTarjeta = (it) => `<button class="yt-v" data-ir="ver" data-arg="${it.k}"><span class="yt-mini">${pieza(it.idea, 0, "169")}<em>${duracion(it.idea)}</em></span><span class="yt-inf">${av("m")}<span><b>${titulo(it)}</b><small>${ytMeta(it)}</small></span>${I("more")}</span></button>`;
const ytShortsFila = (shorts) => shorts.length ? `<div class="yt-sh"><h3>${I("reels")} Shorts</h3><div class="yt-shf">${shorts.map((it) => `<button data-ir="shorts" data-arg="${it.k}">${pieza(it.idea, 0, "916")}<b>${titulo(it)}</b></button>`).join("")}</div></div>` : "";
const ytCom = (it) => `<article class="yt-com" data-k="${it.k}"><header>${av("m")}<div><b>${NOMBRE}</b><small>${hace(it.t)}</small></div>${I("more")}</header>${cuerpoTexto(it)}${carrusel(it, "11")}<div class="yt-pild"><button data-like>${I("like")}</button><button data-like="g">${I("dislike")}</button><button data-nada="Comentarios">${I("comment")}</button></div></article>`;
function yt(st, items) {
  const vs = de(items, "yt:video"), sh = de(items, "yt:short"), co = de(items, "yt:comunidad");
  const menu = nav(st, [["inicio", I("home"), "Inicio"], ["shorts", I("reels"), "Shorts"], ["", `<i class="yt-mas">${I("plus")}</i>`, "Crear", "ns"], ["", I("subs"), "Suscripciones"], ["canal", av("p"), "Tú"]]);
  const cab = `<div class="yt-cab"><b><i>${I("play")}</i>YouTube</b><span>${I("cast")}${I("bell")}${I("search")}</span></div>`;
  if (st.vista === "shorts") return `<div class="pant osc">${vertical(sh, (it) => `<div class="vf-lado yt"><button data-like>${I("like")}<small>Me gusta</small></button><button data-like="g">${I("dislike")}<small>No me gusta</small></button><button data-nada="Comentarios">${I("comment")}<small>0</small></button><button data-nada="Compartir">${I("share")}<small>Compartir</small></button><button data-nada="Remezclar">${I("repost")}<small>Remezclar</small></button></div>
      <div class="vf-pie"><div class="vf-q">${av("p")}<b>@${CUENTA}</b><em class="lleno">Suscribirme</em></div><div class="tx"><span class="tx-c">${titulo(it)}</span></div></div>`, vacioHTML("Shorts", "Short de YouTube"))}
      <div class="vf-cab yt"><i>${I("search")}</i><i>${I("more")}</i></div></div>${menu}`;
  if (st.vista === "ver") {
    const it = vs.find((x) => x.k === st.arg) || vs[0];
    if (it) return `<div class="pant"><div class="yt-rep">${video(it, "169", 'data-barra="1"')}<i class="yt-barra"><b></b></i></div>
      <div class="yt-ver"><h2>${titulo(it)}</h2><small>0 visualizaciones · ${hace(it.t).toLowerCase()} <b>…más</b></small>
        <div class="yt-canal" data-ir="canal">${av("m")}<b>${NOMBRE}</b><small>0</small><em>Suscribirme</em></div>
        <div class="yt-pild fila"><span class="doble"><button data-like>${I("like")}</button><button data-like="g">${I("dislike")}</button></span><button data-nada="Compartir">${I("share")} Compartir</button><button data-nada="Descargar">${I("download")} Descargar</button><button data-like="g">${I("bookmark")} Guardar</button></div>
        <div class="yt-desc">${cuerpoTexto(it)}</div>
        <div class="yt-coment"><b>Comentarios</b> 0<p>${av("p")}<span>Añade un comentario…</span></p></div></div>
      ${vs.filter((x) => x !== it).map(ytTarjeta).join("")}</div>${menu}`;
  }
  if (st.vista === "canal" || st.vista === "publicaciones") {
    const tab = st.vista === "publicaciones" ? "pub" : st.arg || "ini";
    const tabs = [["ini", "Inicio"], ["vid", "Vídeos"], ["sho", "Shorts"], ["pub", "Publicaciones"]];
    const cuerpo = tab === "vid" ? (vs.map(ytTarjeta).join("") || vacioHTML("vídeos", "vídeo de YouTube"))
      : tab === "sho" ? (sh.length ? `<div class="rej3 alto">${sh.map((it) => `<button class="rej-c" data-ir="shorts" data-arg="${it.k}">${pieza(it.idea, 0, "916")}</button>`).join("")}</div>` : vacioHTML("Shorts", "Short de YouTube"))
      : tab === "pub" ? (co.map(ytCom).join("") || vacioHTML("publicaciones", "publicación del canal de YouTube"))
      : (vs.slice(0, 2).map(ytTarjeta).join("") + ytShortsFila(sh) + co.slice(0, 1).map(ytCom).join("") || vacioHTML("contenido", "vídeo, Short o publicación de YouTube"));
    return `<div class="pant">${cab}<div class="yt-ban"><span>Orto-</span><span>grafía</span><span>10</span></div>
      <div class="yt-ch">${av("g")}<div><b>${NOMBRE}</b><small>@${CUENTA}</small><small>0 suscriptores · ${vs.length + sh.length} vídeos</small></div></div>
      <p class="yt-chd">${BIO} <b>…más</b></p><div class="yt-sus">Suscribirme</div>
      <div class="yt-tabs">${tabs.map(([k, n]) => `<button class="${tab === k ? "on" : ""}" data-ir="canal" data-arg="${k}">${n}</button>`).join("")}</div>${cuerpo}</div>${menu}`;
  }
  return `<div class="pant">${cab}<div class="yt-chips"><b>Todos</b><span>Ortografía</span><span>Lengua</span><span>Subidos recientemente</span></div>
    ${vs.length || sh.length ? vs.slice(0, 1).map(ytTarjeta).join("") + ytShortsFila(sh) + vs.slice(1).map(ytTarjeta).join("") : vacioHTML("vídeos", "vídeo o Short de YouTube")}</div>${menu}`;
}

// ============================================================ FACEBOOK
function fbPost(it) {
  const v = it.dest === "fb:reel";
  return `<article class="fb-p" data-k="${it.k}"><header>${av("m")}<div><b>${NOMBRE}</b><small>${hace(it.t, true)} · ${I("globe")}</small></div>${I("more")}${I("close")}</header>
    ${cuerpoTexto(it)}${v ? video(it, "916") : mosaico(it, "45")}
    <div class="fb-r"><span class="megusta" hidden><i>${I("like")}</i> 1</span></div>
    <div class="fb-a"><button data-like>${I("like")} Me gusta</button><button data-nada="Comentar">${I("comment")} Comentar</button><button data-nada="Compartir">${I("share")} Compartir</button></div></article>`;
}
function fb(st, items) {
  const feed = de(items, "fb:post", "fb:reel"), reels = de(items, "fb:reel"), hs = de(items, "fb:historia");
  if (st.vista === "historia") return historias(st, hs) || fb({ ...st, vista: "inicio" }, items);
  const tabs = `<div class="fb-tabs">${[["inicio", "home"], ["reels", "reels"], ["", "people"], ["", "store"], ["", "bell"], ["perfil", "menu"]].map(([v, ic]) => `<button class="${st.base === v ? "on" : ""}" ${v ? `data-ir="${v}"` : 'data-nada="Esta pestaña no está en el simulador"'}>${I(ic)}</button>`).join("")}</div>`;
  const cab = `<div class="fb-cab"><b>facebook</b><span><i>${I("plus")}</i><i>${I("search")}</i><i>${I("comment")}</i></span></div>${tabs}`;
  if (st.vista === "reels") return `<div class="pant osc">${vertical(reels, (it) => `<div class="vf-lado"><button data-like>${I("like")}</button><button data-nada="Comentarios">${I("comment")}</button><button data-nada="Compartir">${I("share")}</button><button data-nada="Opciones">${I("more")}</button></div>
      <div class="vf-pie"><div class="vf-q">${av("p")}<b>${NOMBRE}</b><em>Seguir</em></div>${cuerpoTexto(it)}</div>`, vacioHTML("reels", "reel de Facebook"))}
      <div class="vf-cab"><button data-ir="inicio" aria-label="Volver">${I("back")}</button><b>Reels</b></div></div>`;
  if (st.vista === "perfil") return `<div class="pant gris"><div class="fb-cab atras"><button data-ir="inicio" aria-label="Volver">${I("back")}</button><b>${NOMBRE}</b><span><i>${I("search")}</i></span></div>
    <div class="fb-per"><div class="fb-port"><span>Orto-</span><span>grafía</span><span>10</span></div>${av("xg")}<h2>${NOMBRE}</h2><small><b>0</b> Me gusta · <b>0</b> seguidores</small><p>${BIO}</p>
      <div class="fb-bot"><span class="az">${I("plus")} Seguir</span><span>${I("comment")} Mensaje</span></div>
      <div class="fb-pt"><b>Publicaciones</b><span>Información</span><span>Reels</span><span>Fotos</span></div></div>
    ${feed.length ? feed.map(fbPost).join("") : vacioHTML("publicaciones", "publicación o reel de Facebook")}</div>`;
  return `<div class="pant gris">${cab}<div class="fb-comp">${av("m")}<span>¿Qué estás pensando?</span>${I("photo")}</div>
    <div class="fb-hist"><button data-nada="Crear historia"><i>${av("g")}</i><em>${I("plus")}</em><span>Crear historia</span></button>${hs.length ? `<button class="con" data-ir="historia">${pieza(hs[0].idea, 0, "916")}${av("p anillo")}<span>${NOMBRE}</span></button>` : ""}</div>
    ${feed.length ? feed.map(fbPost).join("") : vacioHTML("publicaciones", "publicación o reel de Facebook")}</div>`;
}

// ============================================================ LINKEDIN
function liPost(it) {
  const cl = DESTINOS[it.dest].clase, n = it.idea.s.length;
  const medio = cl === "video" ? video(it, "916") : cl === "doc"
    ? `<div class="li-doc"><div class="li-doct"><b>${titulo(it)}</b><span>${n} páginas</span></div>${carrusel(it, "45", false)}<div class="li-docp"><span class="car-n suelto"><b>1</b> / ${n}</span><i><b style="width:${100 / n}%"></b></i></div></div>`
    : mosaico(it, "45");
  return `<article class="li-p" data-k="${it.k}"><header><span class="av m cuad"><b>10</b></span><div data-ir="perfil"><b>${NOMBRE}</b><small>0 seguidores</small><small>${hace(it.t, true)} · ${I("globe")}</small></div><em>+ Seguir</em></header>
    ${cuerpoTexto(it)}${medio}
    <div class="fb-r"><span class="megusta" hidden><i>${I("like")}</i> 1</span></div>
    <div class="li-a"><button data-like>${I("like")}<span>Recomendar</span></button><button data-nada="Comentar">${I("comment")}<span>Comentar</span></button><button data-nada="Compartir">${I("repost")}<span>Compartir</span></button><button data-nada="Enviar">${I("send")}<span>Enviar</span></button></div></article>`;
}
function li(st, items) {
  const feed = de(items, "li:post", "li:doc", "li:video"), vs = de(items, "li:video");
  const menu = nav(st, [["inicio", I("home"), "Inicio"], ["video", I("reels"), "Vídeo"], ["", I("people"), "Mi red"], ["", I("bell"), "Notificaciones"], ["", I("brief"), "Empleos"]]);
  const cab = `<div class="li-cab"><button data-ir="perfil" aria-label="Página">${av("p cuad")}</button><span>${I("search")} Buscar</span>${I("comment")}</div>`;
  if (st.vista === "video") return `<div class="pant osc">${vertical(vs, (it) => `<div class="vf-lado"><button data-like>${I("like")}</button><button data-nada="Comentarios">${I("comment")}</button><button data-nada="Compartir">${I("repost")}</button><button data-nada="Enviar">${I("send")}</button></div>
      <div class="vf-pie"><div class="vf-q"><span class="av p cuad"><b>10</b></span><b>${NOMBRE}</b><em>Seguir</em></div>${cuerpoTexto(it)}</div>`, vacioHTML("vídeos", "vídeo de LinkedIn"))}
      <div class="vf-cab"><b>Vídeo</b></div></div>${menu}`;
  if (st.vista === "perfil") return `<div class="pant gris"><div class="li-cab"><button data-ir="inicio" aria-label="Volver">${I("back")}</button><span>${I("search")} ${NOMBRE}</span></div>
    <div class="li-per"><div class="fb-port"><span>Orto-</span><span>grafía</span><span>10</span></div><span class="av xg cuad"><b>10</b></span><h2>${NOMBRE}</h2><p>${BIO}</p><small>Educación · 0 seguidores</small>
      <div class="fb-bot"><span class="az">+ Seguir</span><span>Visitar el sitio web</span></div>
      <div class="fb-pt"><span>Inicio</span><span>Acerca de</span><b>Publicaciones</b><span>Empleos</span></div></div>
    ${feed.length ? feed.map(liPost).join("") : vacioHTML("publicaciones", "publicación de LinkedIn")}</div>${menu}`;
  return `<div class="pant gris">${cab}${feed.length ? feed.map(liPost).join("") : vacioHTML("publicaciones", "publicación, documento o vídeo de LinkedIn")}</div>${menu}`;
}

// ============================================================ montaje y comportamiento
const PINTA = { ig, tt, yt, fb, li };
const BASE = { post: "perfil", historia: "inicio", ver: "inicio", publicaciones: "canal" };
export function crearSim(host, red, items, o = {}) {
  const st = { red, vista: "inicio", arg: null, base: "inicio" };
  items = items.map((x) => ({ ...x, k: x.idea.id + "|" + x.dest }));
  let relojes = [], obs = null, rHist = null;
  const limpiar = () => { relojes.forEach(clearTimeout); relojes = []; clearTimeout(rHist); if (obs) obs.disconnect(); obs = null; };
  const toast = (t) => { host.querySelectorAll(".sim-toast").forEach((x) => x.remove()); const d = document.createElement("div"); d.className = "sim-toast"; d.textContent = t; host.appendChild(d); setTimeout(() => d.remove(), 1700); };

  // vídeo: pasa las escenas mientras está a la vista
  function reproducir(el, i = 0) {
    const it = items.find((x) => x.idea.id === el.dataset.vid); if (!it) return;
    const n = it.idea.s.length; i = i % n; el.dataset.i = i;
    el.querySelector(".pz").outerHTML = pieza(it.idea, i, el.dataset.f);
    const pz = el.querySelector(".pz"); pz.classList.add("play");
    pz.querySelectorAll(".lin > *").forEach((x, k) => x.style.setProperty("--i", k));
    ajustar(el);
    const barra = el.dataset.barra && host.querySelector(".yt-barra b"); if (barra) barra.style.width = `${((i + 1) / n) * 100}%`;
    const r = setTimeout(() => { if (el.isConnected && el.dataset.on === "1") reproducir(el, i + 1); }, dur(it.idea.s[i]) + (i === n - 1 ? 900 : 0));
    el._r = r; relojes.push(r);
  }
  const parar = (el) => { el.dataset.on = "0"; clearTimeout(el._r); };
  const arrancar = (el) => { if (el.dataset.on === "1") return; el.dataset.on = "1"; el.querySelector(".vid-p").hidden = true; reproducir(el, 0); };

  function pintar(conservar) {
    limpiar();
    const y = conservar ? (host.querySelector(".pant, .vf") || {}).scrollTop : 0;
    st.base = BASE[st.vista] || st.vista;
    host.className = `sim ${red} v-${st.vista}`;
    host.innerHTML = PINTA[red](st, items);
    host.style.setProperty("--vfh", (host.querySelector(".vf") || host).clientHeight + "px");
    ajustar(host);
    const raiz = host.querySelector(".vf[data-vf]") || host.querySelector(".pant");
    // ir a la pieza pedida
    if (st.arg && typeof st.arg === "string" && st.arg.includes("|")) { const d = host.querySelector(`[data-k="${CSS.escape(st.arg)}"]`); if (d && raiz) raiz.scrollTop = d.offsetTop - (raiz.classList.contains("vf") ? 0 : 50); }
    else if (conservar && raiz) raiz.scrollTop = y;
    obs = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting && e.intersectionRatio > 0.55 ? arrancar(e.target) : parar(e.target))), { root: host, threshold: [0, 0.55, 1] });
    host.querySelectorAll("[data-vid]").forEach((v) => obs.observe(v));
    host.querySelectorAll("[data-mas]").forEach((t) => { const c = t.querySelector(".tx-c"); if (c.scrollHeight <= c.clientHeight + 2) t.classList.add("corto"); });
    host.querySelectorAll("[data-car] .car-t").forEach((t) => t.addEventListener("scroll", () => {
      const i = Math.round(t.scrollLeft / t.clientWidth), car = t.closest("[data-car]"), cont = car.closest("article, section, .li-doc") || car.parentNode;
      cont.querySelectorAll(".car-n b").forEach((b) => (b.textContent = i + 1));
      const d = car.nextElementSibling; if (d && d.classList.contains("car-d")) [...d.children].forEach((x, k) => x.classList.toggle("on", k === i));
      const p = cont.querySelector(".li-docp i b"); if (p) p.style.width = `${((i + 1) / t.children.length) * 100}%`;
      car.querySelector(".izq").hidden = i === 0; car.querySelector(".der").hidden = i === t.children.length - 1;
    }, { passive: true }));
    const h = host.querySelector("[data-hist]");
    if (h) { h.querySelectorAll(".lin > *").forEach((x, k) => x.style.setProperty("--i", k)); rHist = setTimeout(() => pasoHist(1), +h.dataset.dur); }
    if (o.alCambiar) o.alCambiar(st);
  }
  function pasoHist(d) {
    const h = host.querySelector("[data-hist]"); if (!h) return;
    const p = +h.dataset.hist + d;
    if (p < 0) { st.arg = 0; return pintar(); }
    if (p >= +h.dataset.total) { st.vista = "inicio"; st.arg = null; return pintar(); }
    st.arg = p; pintar();
  }
  let ultimo = 0;
  host.addEventListener("click", (ev) => {
    const b = (s) => ev.target.closest(s);
    let e;
    if ((e = b("[data-hpaso]"))) return pasoHist(+e.dataset.hpaso);
    if ((e = b("[data-ir]"))) { st.vista = e.dataset.ir; st.arg = e.dataset.arg || null; return pintar(); }
    if ((e = b("[data-mueve]"))) { const t = e.closest("[data-car]").querySelector(".car-t"); return t.scrollBy({ left: +e.dataset.mueve * t.clientWidth, behavior: "smooth" }); }
    if ((e = b("[data-like]"))) { e.classList.toggle("on"); const m = e.closest("article"); const g = m && m.querySelector(".megusta"); if (g && !e.dataset.like) g.hidden = !e.classList.contains("on"); return; }
    if ((e = b(".tx-m"))) return e.closest(".tx").classList.add("abierto");
    if ((e = b("[data-abre]"))) { const it = items.find((x) => x.k === e.dataset.abre); const v = document.createElement("div"); v.className = "visor"; v.innerHTML = `<button data-cierra aria-label="Cerrar">${I("close")}</button><div class="visor-t">${it.idea.s.map((_, i) => pieza(it.idea, i, DESTINOS[it.dest].f)).join("")}</div>`; host.appendChild(v); ajustar(v); return; }
    if ((e = b("[data-cierra]"))) return e.parentNode.remove();
    if ((e = b("[data-nada]"))) return toast(e.dataset.nada.length > 22 ? e.dataset.nada : `«${e.dataset.nada}» no está en el simulador`);
    if ((e = b("[data-vid]"))) { // tocar un vídeo lo pausa o lo reanuda; dos toques seguidos, «Me gusta»
      const ahora = Date.now();
      if (ahora - ultimo < 320 && e.dataset.doble != null) { meGusta(e); ultimo = 0; if (e.dataset.on !== "1") arrancar(e); return; }
      ultimo = ahora;
      if (e.dataset.on === "1") { parar(e); e.querySelector(".vid-p").hidden = false; } else { e.dataset.on = "1"; e.querySelector(".vid-p").hidden = true; reproducir(e, +e.dataset.i || 0); }
      return;
    }
    if ((e = b("[data-doble]"))) { const ahora = Date.now(); if (ahora - ultimo < 320) { meGusta(e); ultimo = 0; } else ultimo = ahora; }
  });
  function meGusta(e) {
    const art = e.closest("article"); if (!art) return;
    const c = art.querySelector("[data-like]:not([data-like='g'])"); if (c && !c.classList.contains("on")) c.click();
    const h = document.createElement("span"); h.className = "latido"; h.innerHTML = I("heart"); e.appendChild(h); setTimeout(() => h.remove(), 800);
  }
  pintar();
  return {
    ir(vista, arg) { st.vista = vista; st.arg = arg || null; pintar(); },
    cerrar() { limpiar(); host.innerHTML = ""; },
    estado: st,
  };
}
export { REDES };
