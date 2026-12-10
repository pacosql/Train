// Letters10 — «Buscar nombre». Herramienta de trabajo para Paco, por eso va en español.
import { esc, ls, vote, votes, dbGet, dbPost, DEVICE, toast } from "./engine.js";
import { COM } from "./names-data.js";

// Valoración a mano de los candidatos más serios: [promesa 0-2, decir 0-1, marca 0-2, nota]
const SIN = "Búsqueda web del 10-12-2026: no aparece ninguna aplicación ni marca con este nombre.";
const MANUAL = {
  spelling10: [2, 1, 1, "Dice qué es y promete el diez. Es muy descriptivo, así que como marca protege poco. Existe «Spell 12» (Brainy Habits), una aplicación de doce palabras al día, de idea parecida."],
  spellingten: [2, 1, 1, "La versión en letra de Spelling10: conviene tener las dos y redirigir una a la otra."],
  spellten: [2, 1, 1.5, "Corto, se dice igual que se escribe y conserva el diez. " + SIN],
  letters10: [1, 1, 1.5, "El nombre provisional. No lleva «spelling», que es lo que la gente busca, y «letters» también significa «cartas». " + SIN],
  spellgrade: [2, 1, 2, "«Tu nota de ortografía»: encaja con la nota sobre diez. " + SIN],
  spellinggrade: [2, 1, 1.5, "Igual que SpellGrade pero con la palabra entera que se busca. Más largo."],
  spellgrader: [1.5, 1, 1.5, "Suena a herramienta que corrige textos, no a juego."],
  spellhabit: [1.5, 1, 2, "Vende la costumbre diaria. " + SIN],
  spellinghabit: [1.5, 1, 1.5, "Como SpellHabit con la palabra entera."],
  spellzero: [1.5, 1, 2, "«Cero faltas». Puede leerse también como «nivel cero». " + SIN],
  spelltrue: [1.5, 1, 2, "Corto y limpio; «true» da idea de escribir bien. " + SIN],
  spellkeen: [1, 1, 2, "Muy británico («keen»). Distintivo, pero no promete nada concreto. " + SIN],
  spellsavvy: [1, 1, 2, "«Que sabe de ortografía». Dos uves seguidas: se escribe mal con facilidad. " + SIN],
  spellprime: [1, 1, 1.5, "Suena a suscripción de pago. " + SIN],
  spellderby: [1, 1, 2, "Idea de competición local. En Estados Unidos «derby» suena a carreras de caballos. " + SIN],
  spelldojo: [1, 1, 1.5, "Hay muchos «dojo» en educación (ClassDojo, CodeDojo). " + SIN],
  spellleague: [1.5, 0.5, 1.5, "Buena idea de liga semanal, pero lleva tres eles seguidas. Spelling Shed ya usa ligas entre colegios; el nombre en sí no aparece."],
  spellladder: [1, 0.5, 1.5, "«Escalera» de clasificación. Demasiadas letras dobles. " + SIN],
  spellingduel: [2, 1, 1.5, "Vende el duelo por enlace. Existen varios juegos llamados «Spell Duel», pero son de hechizos, no de ortografía."],
  spellduels: [1.5, 1, 1, "Demasiado cerca de los juegos «Spell Duel» que ya existen (de hechizos)."],
  spellversus: [1.5, 1, 1.5, "Duelo, con una palabra menos corriente."],
  spellingscore: [2, 1, 1, "Claro, pero genérico."],
  spellingmark: [1.5, 1, 1.5, "«Mark» es «nota» en el Reino Unido; en Estados Unidos no se entiende así."],
  spellingrival: [1.5, 1, 1.5, "Rivalidad entre amigos."],
  spellingsharp: [1.5, 1, 1.5, "«Afilar» la ortografía."],
  spellingperfect: [2, 1, 1, "Promete la perfección. Muy descriptivo."],
  spellingdaily: [2, 1, 1, "Vende el reto diario. Genérico."],
  spellingcup: [1.5, 1, 1.5, "Torneo. Sirve para colegios."],
  spellcup: [1.5, 1, 1.5, "Corto. Torneo."],
  spelledright: [1.5, 1, 1.5, "«Bien escrito». Se confunde al oírlo con «spelt right»."],
  spelltenaday: [2, 0.5, 1.5, "«Ten a day» es el lema propuesto; como dominio queda largo."],
  tenadayspelling: [2, 0.5, 1, "Largo."],
  fullmarksspelling: [2, 0.5, 1.5, "«Full marks» es «sacar un diez» en el Reino Unido. Largo."],
  aplusspelling: [1.5, 0.5, 1, "«A+» es la nota máxima en Estados Unidos; en un dominio no se puede poner el signo."],
  orthoten: [1, 0.5, 2, "Guiño a Ortografía10. Nadie busca «ortho»."],
  ortho10: [1, 0.5, 2, "Guiño a Ortografía10. Nadie busca «ortho»."],
  tenspell: [1.5, 0.5, 1.5, "Al oírlo se entiende «ten spells» (diez hechizos)."],
  spelltens: [1, 0.5, 1, "Suena raro en plural."],
  "10spelling": [1.5, 0.5, 1, "Empezar por una cifra complica decirlo y buscarlo."],
};
const PARTS = "grade score mark streak duel rival habit daily ten zero true keen sharp proof cup league derby prime peak top ace star pro lab club crew camp gym fit run rush dash sprint snap day loop rank arena bout match win joy spark bright clear clean exact tidy neat savvy nerd wise smart sure well right nine five plus max hero champ coach mate pal".split(" ");

const pretty = (n) => n.replace(/^(spelling|spell|letters|letter|ortho|ten|10)(.+)$/, (m, a, b) => a[0].toUpperCase() + a.slice(1) + b[0].toUpperCase() + b.slice(1)).replace(/^[a-z]/, (c) => c.toUpperCase());
function score(n) {
  const m = MANUAL[n] || [1, 1, 1, ""]; const key = n.includes("spelling") ? 3 : n.includes("spell") ? 2 : 0; const len = n.length <= 9 ? 2 : n.length <= 12 ? 1.5 : n.length <= 15 ? 0.5 : 0;
  return { total: key + len + m[0] + m[1] + m[2], key, len, prom: m[0], say: m[1], brand: m[2], note: m[3] };
}
export async function checkCom(n) { // 404 en el registro = libre
  try { const r = await fetch(`https://rdap.verisign.com/com/v1/domain/${encodeURIComponent(n)}.com`); return r.status === 404 ? 1 : r.status === 200 ? 0 : null; } catch (e) { return null; }
}

let filter = "pend", extra = ls.get("names.extra", {}), live = ls.get("names.live", {}), open = null;
const status = (n) => (n in live ? live[n].f : n in extra ? extra[n] : COM[n]);
const all = () => [...new Set([...Object.keys(COM), ...Object.keys(extra)])];

export async function names(el) {
  const v = votes(); const val = (n) => v["name:" + n] || 0;
  const list = all().map((n) => ({ n, f: status(n), ...score(n) })).sort((a, b) => b.total - a.total || a.n.length - b.n.length);
  const free = list.filter((x) => x.f === 1);
  const groups = { pend: free.filter((x) => !val(x.n)), like: list.filter((x) => val(x.n) > 0), no: list.filter((x) => val(x.n) < 0), taken: list.filter((x) => x.f === 0), all: list };
  const labels = { pend: "Por valorar", like: "Me gustan", no: "No me gustan", taken: "Ocupados", all: "Todos" };
  const row = (x) => `<div class="card${val(x.n) > 0 ? " like" : val(x.n) < 0 ? " dislike" : ""}" data-n="${x.n}">
    <div class="rowhead"><h3 class="namelogo">${esc(pretty(x.n))}</h3><b class="pts">${x.total.toFixed(1)}</b></div>
    <p class="meta">${x.n}.com: ${x.f === 1 ? "libre" : x.f === 0 ? "ocupado" : "sin comprobar"}${x.n in live ? ` (comprobado ahora)` : " (comprobado el 10 de diciembre de 2026)"}</p>
    ${open === x.n ? `<p>${esc(x.note || "Sin valoración a mano: puntos medios en promesa, facilidad y marca.")}</p>
      <table class="tbl"><tr><td>Lleva la palabra que se busca («spelling» 3, «spell» 2)</td><td>${x.key}</td></tr><tr><td>Longitud (${x.n.length} letras; hasta 9, 2 puntos)</td><td>${x.len}</td></tr><tr><td>Promete algo (nota, diez, racha, duelo), de 0 a 2</td><td>${x.prom}</td></tr><tr><td>Fácil de decir y de escribir al oírlo, de 0 a 1</td><td>${x.say}</td></tr><tr><td>Sirve como marca (distintivo, sin parecidos), de 0 a 2</td><td>${x.brand}</td></tr></table>
      <p class="links"><a href="https://euipo.europa.eu/eSearch/#basic/1+1+1+1/100+100+100+100/${x.n}" target="_blank" rel="noopener">Marcas en la Unión Europea (EUIPO)</a> <a href="https://tmsearch.uspto.gov/search/search-information" target="_blank" rel="noopener">Marcas en Estados Unidos (USPTO)</a> <a href="https://trademarks.ipo.gov.uk/ipo-tmtext" target="_blank" rel="noopener">Marcas en el Reino Unido</a> <a href="https://play.google.com/store/search?q=${x.n}&c=apps" target="_blank" rel="noopener">Google Play</a> <a href="https://www.apple.com/us/search/${x.n}?src=serp" target="_blank" rel="noopener">App Store</a> <a href="https://www.google.com/search?q=%22${x.n}%22" target="_blank" rel="noopener">Google</a></p>
      <button class="btn small" data-check="${x.n}">Comprobar el .com ahora</button>` : ""}
    <div class="votes"><button class="vt${val(x.n) > 0 ? " on" : ""}" data-v="3">Me gusta</button><button class="vt${val(x.n) < 0 ? " on" : ""}" data-v="-1">No me gusta</button></div>
  </div>`;
  el.innerHTML = `<h2>Buscar nombre</h2>
    <p class="sub">${list.length} nombres comprobados en el registro de dominios .com; ${free.length} están libres. Ordenados por puntos, de 0 a 10. Toca un nombre para ver por qué tiene esos puntos y buscar marcas.</p>
    <div class="tryname"><input id="nm" placeholder="Prueba un nombre" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="btn neg" id="nmgo">Comprobar</button></div>
    <p id="nmres" class="meta"></p>
    <div class="chips">${Object.keys(groups).map((k) => `<button class="chip${filter === k ? " on" : ""}" data-f="${k}">${labels[k]} ${groups[k].length}</button>`).join("")}</div>
    <div class="fila"><button class="btn small" id="more">Sugerir más nombres libres</button><button class="btn small" id="recheck">Volver a comprobar los que me gustan</button></div>
    <div id="sug"></div>
    ${groups[filter].slice(0, 120).map(row).join("") || '<p class="sub">No hay ninguno en esta lista.</p>'}
    <details class="criteria"><summary>Criterio</summary>
      <p>La gente busca «spelling»: el nombre que la lleva entera aparece en más búsquedas y se entiende sin explicación. A cambio, un nombre muy descriptivo es difícil de registrar como marca y fácil de imitar. Por eso el criterio reparte diez puntos entre cinco cosas: la palabra que se busca (3), la longitud (2), que prometa algo (2), que se diga y se escriba sin dudas (1) y que sirva como marca (2).</p>
      <p>El dominio .com libre no da puntos: es condición. La lista «Por valorar» solo enseña nombres con el .com libre.</p>
      <p>La comprobación del .com se hace en el registro oficial (Verisign) y es fiable en el momento. La de marcas es una búsqueda web: no sustituye a una consulta en las oficinas de marcas, que hay que hacer antes de comprar nada. Cada nombre lleva los enlaces.</p>
    </details>`;
  const redraw = () => names(el);
  el.querySelectorAll(".chip").forEach((b) => (b.onclick = () => { filter = b.dataset.f; open = null; redraw(); }));
  el.querySelectorAll(".card").forEach((c) => {
    c.querySelector(".rowhead").onclick = () => { open = open === c.dataset.n ? null : c.dataset.n; redraw(); };
    c.querySelectorAll(".vt").forEach((b) => (b.onclick = () => { const n = c.dataset.n, val2 = +b.dataset.v, cur = val(n); vote("name:" + n, (val2 > 0 && cur > 0) || (val2 < 0 && cur < 0) ? 0 : val2); redraw(); }));
  });
  const setLive = (n, f) => { if (f == null) return; live[n] = { f, t: Date.now() }; ls.set("names.live", live); };
  el.querySelectorAll("[data-check]").forEach((b) => (b.onclick = async () => { b.disabled = true; b.textContent = "Comprobando"; const f = await checkCom(b.dataset.check); if (f == null) toast("No se ha podido comprobar"); setLive(b.dataset.check, f); redraw(); }));
  const go = async () => {
    const n = el.querySelector("#nm").value.toLowerCase().replace(/\.com$/, "").replace(/[^a-z0-9-]/g, ""); if (n.length < 3) return;
    const out = el.querySelector("#nmres"); out.textContent = "Comprobando " + n + ".com";
    const f = await checkCom(n); if (f == null) { out.textContent = "No se ha podido comprobar. Inténtalo de nuevo."; return; }
    extra[n] = f; ls.set("names.extra", extra); setLive(n, f); dbPost("names", { name: n, com_free: !!f, device: DEVICE }).catch(() => {});
    filter = f ? "pend" : "taken"; open = n; redraw(); toast(n + ".com está " + (f ? "libre" : "ocupado"));
  };
  el.querySelector("#nmgo").onclick = go; el.querySelector("#nm").onkeydown = (e) => e.key === "Enter" && go();
  el.querySelector("#recheck").onclick = async (e) => { e.target.disabled = true; let k = 0; for (const x of groups.like) { e.target.textContent = `Comprobando ${++k} de ${groups.like.length}`; setLive(x.n, await checkCom(x.n)); } redraw(); };
  el.querySelector("#more").onclick = async (e) => {
    e.target.disabled = true; const box = el.querySelector("#sug"); box.innerHTML = '<p class="meta">Buscando combinaciones con el .com libre</p>'; const known = new Set(all()); const found = [];
    for (let i = 0; i < 40 && found.length < 6; i++) { const p = PARTS[Math.floor(Math.random() * PARTS.length)]; const n = [`spell${p}`, `spelling${p}`, `${p}spell`, `${p}spelling`][Math.floor(Math.random() * 4)]; if (known.has(n)) continue; known.add(n); const f = await checkCom(n); if (f == null) continue; extra[n] = f; if (f) { found.push(n); dbPost("names", { name: n, com_free: true, device: DEVICE }).catch(() => {}); } }
    ls.set("names.extra", extra); filter = "pend"; redraw(); toast(found.length ? `${found.length} nombres nuevos con el .com libre` : "No ha salido ninguno libre; prueba otra vez");
  };
}
// Los nombres que Paco prueba en un dispositivo aparecen en los demás.
export async function loadNames() { try { const rows = await dbGet("names", "select=name,com_free&order=created_at.asc&limit=1000"); for (const r of rows) if (!(r.name in COM)) extra[r.name] = r.com_free ? 1 : 0; ls.set("names.extra", extra); } catch (e) {} }
