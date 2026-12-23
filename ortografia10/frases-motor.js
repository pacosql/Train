// Ortografía10 — motor de la «Frase del día».
// Decide qué frase sale cada día según la época del año y el lugar de la persona.
// Módulo sin pantalla: lo usa el simulador de frases.js y, cuando Paco lo active, lo usará la App.
//
// Reglas (pedidas por Paco el 23-12-2026):
//  1. Lo que Paco pone a mano en el calendario manda sobre todo lo demás.
//  2. Solo entran las frases que ha valorado con 3, 4 o 5 (1 y 2 es no).
//  3. Casi todo el mundo ve la misma frase. Una persona ve otra distinta solo si hay una de su
//     lugar que encaja ese día igual de bien o mejor (Navidad en Jumilla gana a Navidad a secas).
//  4. Una fiesta gana a un mes; un mes o «En pruebas», a una frase sin fecha.
//  5. Entre iguales sale antes la mejor valorada. Una frase con fecha no se repite en el mismo año: si se
//     acaban las de una fiesta, sale una normal. Las sin fecha no se repiten hasta que salgan las demás.

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deISO = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const suma = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return iso(d); };
const dias = (a, b) => Math.round((deISO(b) - deISO(a)) / 864e5);

// Domingo de Pascua (cálculo de Gauss para el calendario gregoriano).
export function pascua(anio) {
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${anio}-${pad(mes)}-${pad(dia)}`;
}

const md = (f) => f.slice(5); // "MM-DD"
const entre = (f, a, b) => (a <= b ? md(f) >= a && md(f) <= b : md(f) >= a || md(f) <= b);
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

// Categorías. peso 3 = día señalado, 2 = fiesta de varios días, 1 = mes, estación o «En pruebas».
// Sin «cuando» = tema: no ata la frase a ninguna fecha.
export const CATS = {
  navidad: { n: "Navidad", peso: 2, cuando: (f) => entre(f, "12-20", "01-04") },
  anonuevo: { n: "Año Nuevo", peso: 3, cuando: (f) => entre(f, "12-31", "01-01") },
  reyes: { n: "Reyes", peso: 3, cuando: (f) => entre(f, "01-05", "01-06") },
  carnaval: { n: "Carnaval", peso: 2, cuando: (f) => { const p = pascua(+f.slice(0, 4)); return f >= suma(p, -52) && f <= suma(p, -47); } },
  semanasanta: { n: "Semana Santa", peso: 2, cuando: (f) => { const p = pascua(+f.slice(0, 4)); return f >= suma(p, -7) && f <= p; } },
  amor: { n: "San Valentín y amor", peso: 3, cuando: (f) => md(f) === "02-14" },
  padre: { n: "Día del Padre", peso: 3, cuando: (f) => md(f) === "03-19" },
  poesia: { n: "Día de la Poesía", peso: 3, cuando: (f) => md(f) === "03-21" },
  libro: { n: "Día del Libro", peso: 3, cuando: (f) => md(f) === "04-23" },
  madre: { n: "Día de la Madre", peso: 3, cuando: (f) => f.slice(5, 7) === "05" && deISO(f).getDay() === 0 && +f.slice(8) <= 7 },
  sanjuan: { n: "San Juan", peso: 3, cuando: (f) => entre(f, "06-23", "06-24") },
  cole: { n: "Vuelta a clase y estudio", peso: 2, cuando: (f) => entre(f, "09-01", "09-15") },
  santos: { n: "Todos los Santos", peso: 3, cuando: (f) => entre(f, "11-01", "11-02") },
  primavera: { n: "Primavera", peso: 1, cuando: (f) => entre(f, "03-20", "06-20") },
  verano: { n: "Verano", peso: 1, cuando: (f) => entre(f, "06-21", "09-22") },
  otono: { n: "Otoño", peso: 1, cuando: (f) => entre(f, "09-23", "12-20") },
  invierno: { n: "Invierno", peso: 1, cuando: (f) => entre(f, "12-21", "03-19") },
  ...Object.fromEntries(MESES.map((n, i) => ["m" + (i + 1), { n, peso: 1, mes: true, cuando: (f) => +f.slice(5, 7) === i + 1 }])),
  pruebas: { n: "En pruebas", peso: 1 },
  lengua: { n: "Lengua y escritura" },
};
// Orden en que se enseñan en los filtros.
export const ORDEN_CATS = ["pruebas", "navidad", "anonuevo", "reyes", "carnaval", "amor", "padre", "poesia", "semanasanta", "libro", "madre", "sanjuan", "cole", "santos",
  "primavera", "verano", "otono", "invierno", ...MESES.map((_, i) => "m" + (i + 1)), "lengua"];

export const LUGARES = {
  es: "España", "es/madrid": "Madrid", "es/sevilla": "Sevilla", "es/granada": "Granada", "es/murcia": "Región de Murcia", "es/murcia/jumilla": "Jumilla",
  ar: "Argentina", cl: "Chile", co: "Colombia", cu: "Cuba", ec: "Ecuador", gt: "Guatemala", mx: "México", ni: "Nicaragua", pa: "Panamá", pe: "Perú", uy: "Uruguay", ve: "Venezuela",
};
export const nombreLugar = (l) => LUGARES[l] || l;

// Cada cuántos días sale una frase de «En pruebas» y una del mes o la estación (las fiestas salen siempre).
export const CADA_PRUEBAS = 3, CADA_MES = 4;

// Qué tal encaja una frase un día: null = ese día no puede salir; si no, { peso, motivo }.
export function encaje(c, f, op = {}) {
  let peso = 0, motivo = "", conFecha = false;
  for (const k of c.cats || []) {
    const cat = CATS[k]; if (!cat || !cat.cuando) continue;
    conFecha = true;
    if (cat.cuando(f) && cat.peso > peso) { peso = cat.peso; motivo = cat.n; }
  }
  if (conFecha && !peso) return null; // «En abril, aguas mil» solo sale en abril
  if (!peso && op.pruebas && (c.cats || []).includes("pruebas")) { peso = 1; motivo = "En pruebas"; }
  return { peso, motivo };
}

// Lugar: "" para todos; si no, la frase vale para quien está en ese lugar o dentro de él.
const delLugar = (c, lugar) => c.lugar && (lugar === c.lugar || lugar.startsWith(c.lugar + "/"));

// Semilla estable por texto, para desempatar igual en todos los dispositivos.
const azar = (s) => { let x = 2166136261; for (const ch of s) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0; return x; };

/** Calcula la frase de cada día entre `desde` y `hasta`.
 *  frases: lista de frases ya filtrada (las que pueden salir), cada una con id, cats, lugar y nota (1 a 5).
 *  op: { lugar, plan: { fecha: id }, pruebas: bool, origen: fecha en que empezó a contar el motor }.
 *  Devuelve { fecha: { c, motivo, local } }. */
export function secuencia(frases, desde, hasta, op = {}) {
  const lugar = op.lugar || "", plan = op.plan || {}, origen = op.origen && op.origen < desde ? op.origen : desde;
  const porId = Object.fromEntries(frases.map((c) => [c.id, c]));
  const ultima = {}, ultimaLocal = {}, out = {}; // id → último día en que salió
  const orden = (f) => (a, b) => (b.c.nota || 0) - (a.c.nota || 0) || (b.c.imp || 0) - (a.c.imp || 0) || azar(a.c.id + f.slice(0, 4)) - azar(b.c.id + f.slice(0, 4));
  // La mejor de una lista que no haya salido en el último año; null si ya han salido todas.
  const fresca = (lista, f, reg) => lista.filter((x) => !reg[x.c.id] || dias(reg[x.c.id], f) > 330).sort(orden(f))[0] || null;
  // Para las frases sin fecha: si ya han salido todas, la que hace más tiempo que salió.
  const oLaMasAntigua = (lista, f, reg) => fresca(lista, f, reg) || [...lista].sort((a, b) => (reg[a.c.id] < reg[b.c.id] ? -1 : 1))[0] || null;
  for (let f = origen; f <= hasta; f = suma(f, 1)) {
    const n = dias("2026-01-01", f);
    let r = null, nivel = -1;
    const toca = n % CADA_PRUEBAS === 0 ? "pruebas" : n % CADA_MES === 1 ? "mes" : ""; // qué frases de peso 1 tocan hoy
    if (porId[plan[f]]) { r = { c: porId[plan[f]], motivo: "Puesta por ti en el calendario", local: false }; nivel = 9; }
    const cand = [];
    for (const c of frases) { if (c.lugar && !delLugar(c, lugar)) continue; const e = encaje(c, f, op); if (e) cand.push({ c, ...e }); }
    if (!r) { // Frase común: la que ve casi todo el mundo.
      const comunes = cand.filter((x) => !x.c.lugar);
      for (const peso of [3, 2]) { if (r) break; const x = fresca(comunes.filter((y) => y.peso === peso), f, ultima); if (x) { r = { c: x.c, motivo: x.motivo, local: false }; nivel = peso; } }
      if (!r) { // mes, estación o «En pruebas»: no todos los días
        const x = toca && fresca(comunes.filter((y) => y.peso === 1 && (y.motivo === "En pruebas") === (toca === "pruebas")), f, ultima);
        if (x) { r = { c: x.c, motivo: x.motivo, local: false }; nivel = 1; }
      }
      if (!r) { const x = oLaMasAntigua(comunes.filter((y) => y.peso === 0), f, ultima) || oLaMasAntigua(comunes, f, ultima); if (x) { r = { c: x.c, motivo: "", local: false }; nivel = 0; } }
    }
    if (r) ultima[r.c.id] = f;
    // Frase del lugar: sustituye a la común si encaja ese día igual o mejor; sin fecha, solo los domingos.
    if (lugar && nivel < 9) {
      // Las de peso 1 (mes, estación, «En pruebas») siguen el mismo turno que las comunes; fuera de su turno cuentan como sin fecha.
      const turno = (x) => (x.peso !== 1 || (toca && (x.motivo === "En pruebas") === (toca === "pruebas")) ? x : { ...x, peso: 0, motivo: "" });
      let l = cand.filter((x) => x.c.lugar).map(turno).filter((x) => x.peso >= Math.max(nivel, 0) && (x.peso > 0 || deISO(f).getDay() === 0));
      if (l.length) {
        const hondo = (x) => x.c.lugar.split("/").length, h = Math.max(...l.map(hondo)); l = l.filter((x) => hondo(x) === h);
        const p = Math.max(...l.map((x) => x.peso)), x = fresca(l.filter((y) => y.peso === p), f, ultimaLocal);
        if (x) { ultimaLocal[x.c.id] = f; r = { c: x.c, motivo: (x.motivo ? x.motivo + " en " : "De ") + nombreLugar(x.c.lugar), local: true }; }
      }
    }
    if (r && f >= desde) out[f] = r;
  }
  return out;
}
