// Maqueta de la clasificación de amigos en la portada de la App (prueba A/B
// «clasificacion», nota de voz 11). Solo se carga con ?amigos=b, c o d en la
// dirección de app/. Los datos son de ejemplo: todavía no hay amigos de verdad
// (decisión 037). No guarda ni lee nada.
//
// Cada amigo: nombre o apodo, nota global, sus tres últimos retos (del más
// reciente al más antiguo) y avatar: un signo (dibujo por defecto) o "foto"
// (silueta que hace de foto; la foto real solo es para perfiles de 14 años o más).
const AMIGOS = [
  { n: "Lucía", nota: 9.12, retos: [10, 9, 9], av: "foto" },
  { n: "Abuelo Pepe", nota: 8.74, retos: [9, 10, 8], av: "ñ" },
  { n: "Dani", nota: 8.05, retos: [8, 7, 9], av: "¿" },
  { n: "Marta G.", nota: 6.9, retos: [7, 6, 8], av: "foto" },
  { n: "Nico", nota: 5.43, retos: [6, 4, 5], av: "á" },
];
const f2 = (x) => x.toFixed(2).replace(".", ",");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const avatar = (a) => a.av === "foto"
  ? `<span class="am-av am-foto" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="15" r="7.5"/><path d="M4 42c0-10 7-16 16-16s16 6 16 16z"/></svg></span>`
  : `<span class="am-av am-sig" aria-hidden="true">${esc(a.av)}</span>`;
const retosTexto = (a) => `Últimos retos: ${a.retos.slice(0, 2).join(", ")} y ${a.retos[2]}`;
const retosCasillas = (a) => `<span class="am-cas" aria-label="${retosTexto(a)}">${a.retos.map((r) => `<span class="am-c${r === 10 ? " am-diez" : ""}"><b>${r}</b></span>`).join("")}</span>`;

const CSS = `
  .am { margin: 0 0 26px; border-top: 4px double var(--ink); padding-top: 16px; }
  .am.am-fin { margin: 26px 0 0; }
  .am h3 { margin: 6px 0 2px; font-size: 21px; }
  .am .am-sub { font-size: 14px; margin: 0 0 6px; }
  .am-l { list-style: none; margin: 0; padding: 0; }
  .am-f { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--ink); }
  .am-av { flex: 0 0 44px; width: 44px; height: 44px; border-radius: 50%; border: 2px solid var(--ink); overflow: hidden; display: grid; place-items: center; box-sizing: border-box; }
  .am-sig { background: var(--ink); color: var(--bg); font-family: var(--disp); font-weight: 800; font-size: 24px; line-height: 1; }
  .am-foto svg { width: 100%; height: 100%; fill: var(--ink); }
  .am-nom { flex: 1 1 auto; min-width: 0; }
  .am-nom b { display: block; font-family: var(--disp); font-weight: 800; font-size: 19px; line-height: 1.15; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .am-nom small { display: block; font-size: 14px; margin-top: 2px; }
  .am-nota { flex: 0 0 auto; font-family: var(--disp); font-weight: 800; font-size: 26px; line-height: 1; text-align: right; }
  .am-pie { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 10px 0 0; font-size: 14px; }
  .am-pie a { color: inherit; font-weight: 700; }
  .am-pos { flex: 0 0 22px; font-family: var(--disp); font-weight: 800; font-size: 19px; }
  .am-cas { display: flex; gap: 4px; margin-top: 5px; }
  .am-c { display: grid; justify-items: center; min-width: 30px; border: 1px solid var(--ink); padding: 2px 4px; box-sizing: border-box; }
  .am-c b { font-family: var(--sans); font-weight: 700; font-size: 15px; line-height: 1.3; display: block; overflow: visible; }
  .am-c.am-diez { background: var(--ink); color: var(--bg); }
  .am-tu { background: var(--ink); color: var(--bg); padding-left: 10px; padding-right: 10px; margin: 0 -10px; }
  .am-tu .am-av { border-color: var(--bg); }
  .am-tu .am-sig { background: var(--bg); color: var(--ink); }
  .am-tu .am-c { border-color: var(--bg); }
  .am-tu .am-c.am-diez { background: var(--bg); color: var(--ink); }
  .am-cab { display: flex; justify-content: flex-end; gap: 12px; font-size: 12px; padding: 6px 0; border-bottom: 1px solid var(--ink); }
  .am-t { display: grid; grid-auto-flow: column; grid-auto-columns: 148px; gap: 10px; overflow-x: auto; padding: 8px 0 10px; scroll-snap-type: x proximity; }
  .am-tj { border: 2px solid var(--ink); padding: 12px 10px; display: grid; justify-items: center; gap: 4px; text-align: center; scroll-snap-align: start; }
  .am-tj .am-av { flex: none; width: 56px; height: 56px; }
  .am-tj .am-sig { font-size: 30px; }
  .am-tj .am-n { font-family: var(--disp); font-weight: 800; font-size: 17px; line-height: 1.15; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .am-tj .am-nota { font-size: 32px; margin-top: 2px; }
  .am-tj .am-eti { font-size: 12px; }
  .am-tj .am-cas { margin-top: 0; }
  .am-tj .am-eti + .am-eti, .am-tj .am-nota + .am-eti { margin-bottom: 6px; }
`;

function cabecera(sub) {
  return `<span class="k">Tus amigos</span><h3>Clasificación de amigos</h3><p class="am-sub sub">${sub}</p>`;
}
const pie = () => `<p class="am-pie"><a href="#" data-am>Invitar a un amigo</a><a href="#" data-am>Ver a todos</a></p>`;

// B. Lista sencilla: avatar, nombre, los tres retos en una línea y la nota a la derecha.
function listaB() {
  return `${cabecera("Su nota global y sus tres últimos retos.")}
    <ol class="am-l">${AMIGOS.map((a) => `<li class="am-f">${avatar(a)}<span class="am-nom"><b>${esc(a.n)}</b><small>${retosTexto(a)}</small></span><span class="am-nota">${f2(a.nota)}</span></li>`).join("")}</ol>
    ${pie()}`;
}
// C. Con puesto, tú dentro de la lista y los tres retos en casillas (el 10, en negro).
function listaC(yo) {
  const todos = [...AMIGOS, { n: "Tú", nota: yo.nota, retos: yo.retos, av: "o", tu: true }].sort((x, y) => y.nota - x.nota);
  return `${cabecera("Ordenada por la nota global. En las casillas, los tres últimos retos.")}
    <ol class="am-l">${todos.map((a, i) => `<li class="am-f${a.tu ? " am-tu" : ""}"><span class="am-pos">${i + 1}</span>${avatar(a)}<span class="am-nom"><b>${esc(a.n)}</b>${retosCasillas(a)}</span><span class="am-nota">${f2(a.nota)}</span></li>`).join("")}</ol>
    ${pie()}`;
}
// D. Tarjetas que se pasan con el dedo: la nota en grande y los retos debajo.
function tarjetasD() {
  return `${cabecera("Desliza para verlos a todos.")}
    <div class="am-t">${AMIGOS.map((a) => `<div class="am-tj">${avatar(a)}<span class="am-n">${esc(a.n)}</span><span class="am-nota">${f2(a.nota)}</span><span class="am-eti">Nota global</span><span class="am-eti">Últimos retos</span>${retosCasillas(a)}</div>`).join("")}</div>
    ${pie()}`;
}

export function pinta($main, v, yo = {}) {
  if (!document.getElementById("am-css")) { const st = document.createElement("style"); st.id = "am-css"; st.textContent = CSS; document.head.appendChild(st); }
  $main.querySelector(".am")?.remove();
  const datos = { nota: typeof yo.nota === "number" ? yo.nota : 7.61, retos: yo.retos && yo.retos.length === 3 ? yo.retos : [8, 7, 9] };
  const s = document.createElement("section");
  s.className = "am am-v" + v;
  s.innerHTML = v === "b" ? listaB() : v === "c" ? listaC(datos) : tarjetasD();
  s.querySelectorAll("[data-am]").forEach((a) => a.onclick = (e) => e.preventDefault());
  const cita = $main.querySelector(".cita"), lema = $main.querySelector(".lema");
  // B y D van al final de la portada (donde Paco marcó el recuadro); C, justo debajo del menú.
  if (v === "c" && cita) cita.before(s);
  else { s.classList.add("am-fin"); (lema || $main.lastElementChild).after(s); }
}
