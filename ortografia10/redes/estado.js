// Estado de la sección «Redes sociales»: qué sugerencias gustan, cuáles se descartan,
// qué está publicado en cada simulador y qué se ha subido ya a la cuenta real.
// Es un registro de acciones en la tabla ortografia10_redes (pieza, accion, destino,
// valor); manda la última de cada clase. Se guarda también en el dispositivo y, si no
// hay red, queda en cola.
//
//   accion "gusta" | "descarta"   valor "1" o "0"
//   accion "publica"              destino "ig:reel"…, valor "1" (publicar) o "0" (retirar)
//   accion "subido"               destino, valor "1" o "0": ya está en la cuenta real
//   accion "texto"                destino, valor = texto de la publicación corregido por Paco
//   accion "nota"                 valor = lo que Paco quiere cambiar de la sugerencia
const CFG = window.ORTOGRAFIA10_CONFIG;
const ls = {
  get(k, d) { try { const v = localStorage.getItem("o10." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("o10." + k, JSON.stringify(v)); } catch {} },
};
const yo = new URLSearchParams(location.search).get("yo");
if (yo && /^[a-z0-9]{6,12}$/.test(yo)) ls.set("dev", yo);
export let DISP = ls.get("dev", null);
if (!DISP) { DISP = Math.random().toString(36).slice(2, 10); ls.set("dev", DISP); }
const PRUEBAS = new Set(["8qzg79on"]); // dispositivo de pruebas de Claude: no cuenta

const H = { apikey: CFG.anonKey, Authorization: `Bearer ${CFG.anonKey}`, "Content-Type": "application/json" };
const URL_R = `${CFG.url}/rest/v1/${CFG.tablePrefix}redes`;
const URL_V = `${CFG.url}/rest/v1/${CFG.tablePrefix}votos`;

const vacio = () => ({ gusta: {}, descarta: {}, pub: {}, subido: {}, texto: {}, nota: {} });
export let E = ls.get("redes", null) || vacio();

function aplicar(e, f) {
  const k = f.destino ? f.pieza + "|" + f.destino : f.pieza, si = f.valor !== "0" && f.valor !== "" && f.valor != null;
  const t = f.created_at || new Date().toISOString();
  if (f.accion === "gusta") { if (si) { e.gusta[f.pieza] = 1; delete e.descarta[f.pieza]; } else delete e.gusta[f.pieza]; }
  else if (f.accion === "descarta") { if (si) { e.descarta[f.pieza] = 1; delete e.gusta[f.pieza]; } else delete e.descarta[f.pieza]; }
  else if (f.accion === "publica") { if (si) { if (!e.pub[k]) e.pub[k] = t; delete e.descarta[f.pieza]; } else { delete e.pub[k]; delete e.subido[k]; } }
  else if (f.accion === "subido") { if (si) e.subido[k] = t; else delete e.subido[k]; }
  else if (f.accion === "texto") { if (si) e.texto[k] = f.valor; else delete e.texto[k]; }
  else if (f.accion === "nota") { if (si) e.nota[f.pieza] = f.valor; else delete e.nota[f.pieza]; }
}

let vaciando = false;
async function vaciarCola() {
  if (vaciando) return; vaciando = true;
  try {
    let c = ls.get("redescola", []);
    while (c.length) {
      const r = await fetch(URL_R, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(c[0]) });
      if (!r.ok) break;
      c = ls.get("redescola", []); c.shift(); ls.set("redescola", c);
    }
  } catch {} finally { vaciando = false; }
}
export function anotar(pieza, accion, destino, valor) {
  const f = { pieza, accion, destino: destino || null, valor: String(valor), dispositivo: DISP };
  aplicar(E, f); ls.set("redes", E);
  const c = ls.get("redescola", []); c.push(f); ls.set("redescola", c.slice(-400));
  vaciarCola();
}

// Lee el servidor. Los «Me gusta» y «No me gusta» dados en la sección antigua
// (ortografia10_votos, tipo ig:<id>) se respetan como punto de partida.
export async function cargar() {
  try {
    const mio = (d) => !PRUEBAS.has(d) || PRUEBAS.has(DISP);
    const [rv, rr] = await Promise.all([
      fetch(`${URL_V}?select=tipo,valor,dispositivo&tipo=like.ig:*&order=created_at.asc&limit=20000`, { headers: H }),
      fetch(`${URL_R}?select=pieza,accion,destino,valor,dispositivo,created_at&order=id.asc&limit=20000`, { headers: H }),
    ]);
    if (!rv.ok || !rr.ok) return false;
    const e = vacio();
    for (const f of await rv.json()) if (mio(f.dispositivo)) { const id = f.tipo.slice(3); delete e.gusta[id]; delete e.descarta[id]; if (f.valor > 0) e.gusta[id] = 1; else if (f.valor < 0) e.descarta[id] = 1; }
    for (const f of await rr.json()) if (mio(f.dispositivo)) aplicar(e, f);
    for (const f of ls.get("redescola", [])) aplicar(e, f);
    const cambia = JSON.stringify(e) !== JSON.stringify(E);
    E = e; ls.set("redes", E);
    vaciarCola();
    return cambia;
  } catch { return false; }
}
export const prefs = ls;
