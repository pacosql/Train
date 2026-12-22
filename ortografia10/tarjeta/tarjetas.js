// Variantes de la tarjeta de compartir del reto del día (pedidas por Paco el
// 2026-12-22: «no me gusta el diseño, dame 15 variantes para elegir»).
//
// Cada variante es una función pinta(x, d) que dibuja en un lienzo de
// 1080 × 1920 (formato de historia). La página tarjeta/ las enseña con los
// botones «Descartar», «Me gusta» y «Publicar». La App (imagenReto en
// app/juego.js) pinta la variante publicada: la última fila «publicada:K» de
// la tabla ortografia10_ab con prueba «tarjeta»; si no hay ninguna, la A.
// NO borres ni cambies la clave k de una variante: puede ser la publicada.
// nueva: true marca las de la última tanda (quítalo al añadir otra tanda).
//
//   d = { puntos, aciertos, total, tiempo: "2:00", fecha: "martes, 22 de diciembre",
//         nombre, cuadros: [true | false | null, …] }   (null = sin contestar)
export const W = 1080, H = 1920;
const VERDE = "#15803d", ROJO = "#c81e1e", MARCA = "Ortografía10.com";

const fuente = (p, t) => `${p} ${t}px "P10", Arial`;
// Texto en una línea. Si se da max, encoge la letra hasta que quepa.
function T(x, s, X, Y, o = {}) {
  if (!s) return 0;
  const p = o.p || 800; let t = o.t || 60, a = o.a || "left";
  x.font = fuente(p, t);
  if (!o.max && !o.libre) o.max = a === "left" ? W - X - 40 : a === "right" ? X - 40 : 2 * Math.min(X, W - X) - 180;
  if (o.max) while (t > 20 && x.measureText(s).width > o.max) { t -= 2; x.font = fuente(p, t); }
  x.fillStyle = o.c || "#000"; x.textAlign = o.a || "left"; x.textBaseline = "alphabetic";
  x.fillText(s, X, Y);
  return t;
}
// Párrafo partido en líneas. Devuelve la Y de la última línea.
function P(x, s, X, Y, max, o = {}) {
  const p = o.p || 800, t = o.t || 60, alto = o.alto || t * 1.15;
  x.font = fuente(p, t); x.fillStyle = o.c || "#000"; x.textAlign = o.a || "left"; x.textBaseline = "alphabetic";
  const lineas = []; let l = "";
  for (const pal of s.split(" ")) { const n = l ? l + " " + pal : pal; if (l && x.measureText(n).width > max) { lineas.push(l); l = pal; } else l = n; }
  if (l) lineas.push(l);
  lineas.forEach((ln, i) => x.fillText(ln, X, Y + i * alto));
  return Y + (lineas.length - 1) * alto;
}
const R = (x, X, Y, w, h, c = "#000") => { x.fillStyle = c; x.fillRect(X, Y, w, h); };
const marco = (x, X, Y, w, h, g = 6, c = "#000") => { x.strokeStyle = c; x.lineWidth = g; x.strokeRect(X + g / 2, Y + g / 2, w - g, h - g); };
const fondo = (x, c = "#fff") => R(x, 0, 0, W, H, c);
// Fila de cuadros: verde acierto, rojo fallo, hueco con borde si no se contestó.
function fila(x, d, X, Y, ancho, o = {}) {
  const n = d.cuadros.length, sep = o.sep ?? 14, lado = Math.min(o.lado || 999, (ancho - (n - 1) * sep) / n);
  const x0 = o.centro ? X + (ancho - (n * lado + (n - 1) * sep)) / 2 : X;
  d.cuadros.forEach((ok, i) => {
    const cx = x0 + i * (lado + sep);
    if (ok === null) marco(x, cx, Y, lado, lado, 5, o.tinta || "#000"); else R(x, cx, Y, lado, lado, ok ? VERDE : ROJO);
  });
  return lado;
}
const resumen = (d) => `${d.aciertos} de ${d.total} bien en ${tiempoLetras(d.tiempo)}`;
// Resultado en líneas cortas alineadas a la derecha (para columnas estrechas).
function dcha(x, d, X, Y, t = 50, c = "#000") {
  const [a, b] = tiempoLetras(d.tiempo).split(" y ");
  [`${d.aciertos} de ${d.total} bien`, `en ${a}`, b ? `y ${b}` : ""].forEach((l, i) => T(x, l, X, Y + i * t * 1.4, { p: 600, t, a: "right", c, max: 420 }));
}
// Casillas grandes y numeradas en filas de col. Devuelve la Y donde acaban.
function casillas(x, d, X, Y, ancho, o = {}) {
  const col = o.col || 5, sep = o.sep ?? 18, lado = (ancho - (col - 1) * sep) / col, tinta = o.tinta || "#000";
  d.cuadros.forEach((ok, i) => {
    const cx = X + (i % col) * (lado + sep), cy = Y + Math.floor(i / col) * (lado + sep);
    if (ok === null) marco(x, cx, cy, lado, lado, 6, tinta); else R(x, cx, cy, lado, lado, ok ? VERDE : ROJO);
    T(x, String(i + 1), cx + lado / 2, cy + lado / 2 + lado * 0.16, { t: lado * 0.45, a: "center", c: ok === null ? tinta : "#fff" });
  });
  return Y + Math.ceil(d.cuadros.length / col) * (lado + sep) - sep;
}
// «2:00» → «2 minutos»; «1:58» → «1 minuto y 58 segundos»; «0:48» → «48 segundos».
export function tiempoLetras(t) {
  const [m, sg] = String(t).split(":").map(Number), a = [];
  if (m) a.push(`${m} ${m === 1 ? "minuto" : "minutos"}`);
  if (sg || !m) a.push(`${sg} ${sg === 1 ? "segundo" : "segundos"}`);
  return a.join(" y ");
}
// La tarjeta publicada (A) con lo que pidió Paco el 2026-12-22: el bloque más arriba, el resultado con palabras
// («2 de 10 bien en 2 minutos») y «¿Me superas?» y la marca de abajo más grandes. Las opciones dan las variaciones.
function clasica(x, d, o = {}) {
  const tinta = o.negro ? "#fff" : "#000", papel = o.negro ? "#000" : "#fff", M = 90, A = W - 2 * M, y0 = o.y0 || 290, n = o.num || 300;
  fondo(x, papel);
  T(x, MARCA, M, y0, { t: 92, c: tinta });
  if (o.doble) { R(x, M, y0 + 46, A, 8, tinta); R(x, M, y0 + 64, A, 2, tinta); } else R(x, M, y0 + 50, A, 8, tinta);
  let yy = y0;
  if (o.linea) { T(x, "Reto del día", M, y0 + 150, { t: 44, c: tinta }); T(x, d.fecha, W - M, y0 + 150, { p: 600, t: 40, a: "right", c: tinta }); yy = y0 - 60; }
  else { T(x, "Reto del día", M, y0 + 160, { t: 44, c: tinta }); T(x, d.fecha, M, y0 + 220, { p: 600, t: 40, c: tinta }); }
  T(x, String(d.puntos), M - 10, yy + 260 + n, { t: n, c: tinta, max: A + 10 });
  T(x, "puntos", M + 6, yy + 340 + n, { t: 56, c: tinta });
  const yc = yy + 410 + n;
  const lado = o.diez ? fila(x, d, M, yc, A, { sep: 12, tinta }) : fila(x, { cuadros: d.cuadros.filter((c) => c !== null) }, M, yc, A, { lado: 70 });
  const yt = yc + lado + 120, tl = tiempoLetras(d.tiempo);
  if (o.dos) {
    T(x, `${d.aciertos} de ${d.total} bien`, M, yt, { p: 600, t: 56, c: tinta }); T(x, `en ${tl}`, M, yt + 72, { p: 600, t: 56, c: tinta, max: A });

  } else {
    T(x, `${d.aciertos} de ${d.total} bien en ${tl}`, M, yt, { p: 600, t: 52, c: tinta, max: A });
  }
  const [t1, t2] = o.cta || [80, 46];
  if (o.ancho) { R(x, 0, 1540, W, 380, tinta); T(x, "¿Me superas?", M, 1710, { t: t1 + 16, c: papel }); T(x, MARCA, M, 1805, { p: 600, t: t2 + 4, c: papel }); }
  else if (o.hueca) { marco(x, M, 1500, A, 290, 10, tinta); T(x, "¿Me superas?", M + 45, 1632, { t: t1, c: tinta }); T(x, MARCA, M + 45, 1720, { p: 600, t: t2, c: tinta }); }
  else { R(x, M, 1500, A, 290, tinta); T(x, "¿Me superas?", M + 40, 1632, { t: t1, c: papel, max: A - 80 }); T(x, MARCA, M + 40, 1720, { p: 600, t: t2, c: papel }); }
}
const doble = (x, Y, c = "#000", X = 80) => { R(x, X, Y, W - 2 * X, 8, c); R(x, X, Y + 18, W - 2 * X, 2, c); };

export const VARIANTES = [
  {
    k: "A", t: "Como está ahora", d: "La tarjeta de hoy, para comparar.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 90, 400, { t: 92 }); R(x, 90, 450, W - 180, 8);
      T(x, "Reto del día", 90, 560, { t: 44 }); T(x, d.fecha, 90, 620, { p: 600, t: 40 });
      T(x, String(d.puntos), 80, 960, { t: 300 }); T(x, "puntos", 96, 1040, { t: 56 });
      fila(x, { cuadros: d.cuadros.filter((c) => c !== null) }, 90, 1110, W - 180, { lado: 70 });
      T(x, resumen(d), 90, 1300, { p: 600, t: 52 });
      R(x, 90, 1560, W - 180, 230);
      T(x, "¿Me superas?", 130, 1660, { t: 64, c: "#fff" }); T(x, MARCA, 130, 1735, { p: 600, t: 36, c: "#fff" });
    },
  },
  {
    k: "01", t: "Primera plana", d: "Como la portada de un periódico: cabecera con doble filete y el resultado en un titular, todo alineado a la izquierda.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 80, 250, { t: 96 });
      R(x, 80, 300, W - 160, 8); R(x, 80, 318, W - 160, 2);
      T(x, "Reto del día", 80, 372, { p: 600, t: 34 }); T(x, d.fecha, W - 80, 372, { p: 600, t: 34, a: "right" });
      R(x, 80, 400, W - 160, 2);
      const y = P(x, `${d.puntos} puntos en el reto de hoy`, 80, 610, W - 160, { t: 124, alto: 136 });
      T(x, resumen(d), 80, y + 110, { p: 600, t: 52 });
      R(x, 80, y + 170, W - 160, 2);
      const lado = fila(x, d, 80, y + 230, W - 160, { sep: 12 });
      R(x, 80, y + 290 + lado, W - 160, 2);
      R(x, 80, 1590, W - 160, 8); R(x, 80, 1608, W - 160, 2);
      T(x, "¿Me superas?", 80, 1750, { t: 104 });
      T(x, MARCA, 80, 1825, { p: 600, t: 44 });
    },
  },
  {
    k: "02", t: "Marcador", d: "Todo centrado: la puntuación enorme en medio y los diez cuadros a todo el ancho.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, W / 2, 200, { t: 60, a: "center" });
      T(x, "Reto del día", W / 2, 520, { t: 64, a: "center" });
      T(x, d.fecha, W / 2, 590, { p: 600, t: 42, a: "center" });
      T(x, String(d.puntos), W / 2, 1010, { t: 420, a: "center", max: W - 120 });
      T(x, "puntos", W / 2, 1100, { t: 64, a: "center" });
      const lado = fila(x, d, 90, 1200, W - 180, { sep: 12 });
      T(x, resumen(d), W / 2, 1290 + lado, { p: 600, t: 54, a: "center" });

      R(x, 0, 1660, W, 260);
      T(x, "¿Me superas?", W / 2, 1815, { t: 96, c: "#fff", a: "center" });
    },
  },
  {
    k: "03", t: "En negro", d: "Fondo negro y letra blanca. Destaca más entre las historias claras.",
    pinta(x, d) {
      fondo(x, "#000");
      const b = "#fff";
      T(x, MARCA, 90, 220, { t: 64, c: b });
      R(x, 90, 260, W - 180, 6, b);
      T(x, "Reto del día", 90, 600, { t: 72, c: b });
      T(x, d.fecha, 90, 670, { p: 600, t: 44, c: b });
      T(x, String(d.puntos), 76, 1080, { t: 400, c: b, max: W - 160 });
      T(x, "puntos", 96, 1170, { t: 64, c: b });
      const lado = fila(x, d, 90, 1260, W - 180, { sep: 12, tinta: b });
      T(x, `${resumen(d)}`, 90, 1350 + lado, { p: 600, t: 50, c: b, max: W - 180 });
      R(x, 90, 1620, W - 180, 190, b);
      T(x, "¿Me superas?", W / 2, 1745, { t: 84, a: "center" });
    },
  },
  {
    k: "04", t: "Diez casillas", d: "Las diez preguntas, grandes y numeradas, son la imagen. Se ve de un vistazo qué acertaste.",
    pinta(x, d) {
      fondo(x);
      T(x, "Reto del día", 80, 230, { t: 96 });
      T(x, d.fecha, 80, 305, { p: 600, t: 44 });
      const n = d.cuadros.length, col = 5, sep = 18, lado = (W - 160 - (col - 1) * sep) / col;
      d.cuadros.forEach((ok, i) => {
        const cx = 80 + (i % col) * (lado + sep), cy = 420 + Math.floor(i / col) * (lado + sep);
        if (ok === null) marco(x, cx, cy, lado, lado, 6); else R(x, cx, cy, lado, lado, ok ? VERDE : ROJO);
        T(x, String(i + 1), cx + lado / 2, cy + lado / 2 + 30, { t: 84, a: "center", c: ok === null ? "#000" : "#fff" });
      });
      const y = 420 + Math.ceil(n / col) * (lado + sep) + 40;
      R(x, 80, y, W - 160, 6);
      T(x, String(d.puntos), 70, y + 330, { t: 320, max: 540 });
      T(x, "puntos", 84, y + 415, { t: 60 });
      dcha(x, d, W - 80, y + 230, 52);

      R(x, 80, 1650, W - 160, 190);
      T(x, "¿Me superas?", 120, 1770, { t: 72, c: "#fff" });
      T(x, MARCA, W - 120, 1765, { p: 600, t: 34, c: "#fff", a: "right" });
    },
  },
  {
    k: "05", t: "Examen corregido", d: "Una hoja de examen: nombre y fecha arriba, renglones y la nota rodeada con un círculo.",
    pinta(x, d) {
      fondo(x);
      for (let y = 520; y < 1560; y += 104) R(x, 80, y, W - 160, 2);
      R(x, 170, 110, 3, 1500);
      T(x, MARCA, 200, 250, { t: 64 });
      T(x, "Fecha:", 200, 350, { p: 600, t: 40 }); T(x, d.fecha, 400, 350, { t: 48, max: 600 }); R(x, 390, 368, W - 470, 3);
      T(x, "Asignatura:", 200, 460, { p: 600, t: 40 }); T(x, "Reto del día", 460, 460, { t: 48 }); R(x, 450, 478, W - 530, 3);
      x.fillStyle = "#fff"; x.beginPath(); x.ellipse(W / 2 + 40, 930, 370, 290, -0.08, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "#000"; x.lineWidth = 12; x.beginPath(); x.ellipse(W / 2 + 40, 930, 370, 290, -0.08, 0.25, Math.PI * 2 + 0.05); x.stroke();
      T(x, String(d.puntos), W / 2 + 40, 1000, { t: 270, a: "center", max: 600 });
      T(x, "puntos", W / 2 + 40, 1090, { t: 52, a: "center" });
      R(x, 190, 1290, W - 270, 190, "#fff");
      const lado = fila(x, d, 200, 1310, W - 290, { sep: 10 });
      T(x, resumen(d), 200, 1390 + lado, { p: 600, t: 48 });
      R(x, 0, 1620, W, 300);
      T(x, "¿Me superas?", 80, 1770, { t: 96, c: "#fff" });
      T(x, MARCA, 80, 1845, { p: 600, t: 40, c: "#fff" });
    },
  },
  {
    k: "06", t: "Tique", d: "Como un tique de caja: cada dato en su línea, con puntos de guía, y el total abajo.",
    pinta(x, d) {
      fondo(x, "#000");
      const X = 110, A = W - 220;
      R(x, X, 130, A, 1660, "#fff");
      x.fillStyle = "#000";
      for (let i = 0; i < 22; i++) { x.beginPath(); x.arc(X + 20 + i * 40, 1790, 20, 0, Math.PI * 2); x.fill(); }
      T(x, MARCA, W / 2, 290, { t: 68, a: "center" });
      T(x, "Reto del día", W / 2, 370, { p: 600, t: 44, a: "center" });
      T(x, d.fecha, W / 2, 430, { p: 600, t: 38, a: "center" });
      const guion = (y) => { x.setLineDash([14, 12]); x.strokeStyle = "#000"; x.lineWidth = 4; x.beginPath(); x.moveTo(X + 50, y); x.lineTo(X + A - 50, y); x.stroke(); x.setLineDash([]); };
      const linea = (a, b, y) => {
        T(x, a, X + 50, y, { p: 600, t: 46 }); const wa = x.measureText(a).width;
        T(x, b, X + A - 50, y, { t: 46, a: "right", max: 420 }); const wb = x.measureText(b).width;
        x.setLineDash([4, 14]); x.lineWidth = 4; x.strokeStyle = "#000"; x.beginPath(); x.moveTo(X + 70 + wa, y - 4); x.lineTo(X + A - 70 - wb, y - 4); x.stroke(); x.setLineDash([]);
      };
      guion(490);
      linea("Puntos por acierto", "100", 590); linea("Preguntas", String(d.total), 680); linea("Aciertos", String(d.aciertos), 770);
      linea("Fallos", String(d.total - d.aciertos), 860); linea("Tiempo", d.tiempo, 950);
      guion(1010);
      const lado = fila(x, d, X + 50, 1060, A - 100, { sep: 10 });
      guion(1110 + lado);
      T(x, "Total", X + 50, 1290 + lado, { t: 60 });
      T(x, String(d.puntos), X + A - 50, 1370 + lado, { t: 240, a: "right", max: 560 });
      T(x, "puntos", X + A - 50, 1440 + lado, { p: 600, t: 44, a: "right" });
      T(x, "¿Me superas?", W / 2, 1700, { t: 76, a: "center" });
    },
  },
  {
    k: "07", t: "Mitad y mitad", d: "Arriba, en negro, la puntuación. Abajo, en blanco, los cuadros y el reto.",
    pinta(x, d) {
      fondo(x); R(x, 0, 0, W, 1020);
      T(x, MARCA, 90, 190, { t: 60, c: "#fff" });
      T(x, "Reto del día", 90, 400, { t: 60, c: "#fff" });
      T(x, d.fecha, 90, 460, { p: 600, t: 40, c: "#fff" });
      T(x, String(d.puntos), 76, 850, { t: 400, c: "#fff", max: W - 160 });
      T(x, "puntos", 96, 940, { t: 60, c: "#fff" });
      const lado = fila(x, d, 90, 1110, W - 180, { sep: 12 });
      T(x, resumen(d), 90, 1210 + lado, { p: 600, t: 56 });

      R(x, 90, 1590, W - 180, 8);
      T(x, "¿Me superas?", 90, 1760, { t: 124, max: W - 180 });
    },
  },
  {
    k: "08", t: "El reto, lo primero", d: "«¿Me superas?» en gigante. La puntuación pasa a segundo plano: lo que se comparte es el desafío.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 90, 200, { t: 60 }); R(x, 90, 240, W - 180, 8);
      T(x, "¿Me", 80, 600, { t: 330 }); T(x, "superas?", 80, 900, { t: 330, max: W - 150 });
      R(x, 90, 1010, W - 180, 520);
      T(x, String(d.puntos), 130, 1300, { t: 250, c: "#fff", max: 460 });
      T(x, "puntos", 140, 1380, { t: 52, c: "#fff" });
      dcha(x, d, W - 130, 1190, 44, "#fff");
      R(x, 120, 1420, W - 240, 80, "#fff");
      fila(x, d, 140, 1432, W - 280, { sep: 10, lado: 56, centro: true });
      T(x, "Reto del día", 90, 1650, { t: 56, max: W - 180 });
      T(x, d.fecha, 90, 1720, { p: 600, t: 44 });
    },
  },
  {
    k: "09", t: "Hoja de respuestas", d: "Las diez preguntas en lista, una por línea, con «Bien» o «Mal» al lado.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 90, 190, { t: 60 });
      T(x, "Reto del día", W - 90, 190, { p: 600, t: 38, a: "right" });
      R(x, 90, 225, W - 180, 8);
      T(x, `${d.puntos} puntos`, 90, 400, { t: 132, max: W - 180 });
      T(x, d.fecha, 90, 470, { p: 600, t: 40, max: W - 180 });
      const n = d.cuadros.length, alto = Math.min(96, 980 / n), y0 = 540;
      d.cuadros.forEach((ok, i) => {
        const y = y0 + i * alto;
        R(x, 90, y, W - 180, 2);
        T(x, `Pregunta ${i + 1}`, 90, y + alto * 0.68, { p: 600, t: 44 });
        const l = alto * 0.56;
        if (ok === null) marco(x, W - 90 - l, y + alto * 0.22, l, l, 5); else R(x, W - 90 - l, y + alto * 0.22, l, l, ok ? VERDE : ROJO);
        T(x, ok === null ? "Sin contestar" : ok ? "Bien" : "Mal", W - 110 - l, y + alto * 0.68, { t: 44, a: "right" });
      });
      R(x, 90, y0 + n * alto, W - 180, 2);
      T(x, resumen(d), 90, y0 + n * alto + 80, { t: 52 });
      R(x, 90, 1650, W - 180, 190);
      T(x, "¿Me superas?", W / 2, 1775, { t: 84, c: "#fff", a: "center" });
    },
  },
  {
    k: "10", t: "Dorsal", d: "Como el dorsal de una carrera: marco grueso, el nombre arriba y la puntuación llenándolo todo.",
    pinta(x, d) {
      fondo(x);
      marco(x, 60, 60, W - 120, H - 120, 20);
      R(x, 60, 60, W - 120, 300);
      T(x, MARCA, W / 2, 245, { t: 110, c: "#fff", a: "center", max: W - 240 });
      T(x, "Reto del día", W / 2, 500, { t: 64, a: "center" });
      T(x, d.fecha, W / 2, 565, { p: 600, t: 42, a: "center" });
      T(x, String(d.puntos), W / 2, 1060, { t: 500, a: "center", max: W - 220 });
      T(x, "puntos", W / 2, 1160, { t: 72, a: "center" });
      const lado = fila(x, d, 130, 1260, W - 260, { sep: 12 });
      T(x, resumen(d), W / 2, 1350 + lado, { p: 600, t: 52, a: "center" });
      R(x, 60, 1580, W - 120, 280);
      T(x, "¿Me superas?", W / 2, 1720, { t: 100, c: "#fff", a: "center" });
      T(x, MARCA, W / 2, 1795, { p: 600, t: 40, c: "#fff", a: "center" });
    },
  },
  {
    k: "11", t: "Una frase", d: "Solo letra: el resultado contado en una frase enorme, como un titular de cartel.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 80, 190, { t: 56 });
      const y = P(x, `Hoy he hecho ${d.puntos} puntos en el reto del día.`, 80, 440, W - 160, { t: 150, alto: 158 });
      const lado = fila(x, d, 80, y + 90, W - 160, { sep: 12 });
      T(x, resumen(d), 80, y + 180 + lado, { p: 600, t: 46, max: W - 160 });
      T(x, d.fecha, 80, y + 245 + lado, { p: 600, t: 40 });
      R(x, 80, 1560, W - 160, 8);
      T(x, "¿Y tú?", 80, 1760, { t: 190 });
      T(x, "¿Me superas?", W - 80, 1830, { p: 600, t: 44, a: "right" });
    },
  },
  {
    k: "12", t: "Diccionario", d: "El resultado escrito como una entrada de diccionario. Un guiño para quien ama las palabras.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 90, 190, { t: 56 }); R(x, 90, 230, W - 180, 4);
      T(x, "reto del día", 90, 480, { t: 136, max: W - 180 });
      T(x, "locución nominal masculina", 90, 560, { p: 600, t: 40 });
      T(x, "1.", 90, 700, { t: 54 });
      let y = P(x, "Diez preguntas de ortografía contra el reloj, las mismas para todos.", 170, 700, W - 260, { p: 600, t: 54, alto: 70 });
      T(x, "2.", 90, y + 110, { t: 54 });
      y = P(x, `Lo resuelto hoy con ${d.puntos} puntos: ${resumen(d)}.`, 170, y + 110, W - 260, { t: 54, alto: 70 });
      const lado = fila(x, d, 170, y + 70, W - 260, { sep: 10 });
      T(x, d.fecha, 170, y + 150 + lado, { p: 600, t: 40 });
      R(x, 0, 1600, W, 320);
      T(x, "¿Me superas?", 90, 1770, { t: 110, c: "#fff", max: W - 180 });
      T(x, "Juega el reto de hoy", 90, 1845, { p: 600, t: 42, c: "#fff" });
    },
  },
  {
    k: "13", t: "A sangre", d: "La puntuación tan grande que se sale de la tarjeta. Muy poco texto, mucho impacto.",
    pinta(x, d) {
      fondo(x);
      const s = String(d.puntos);
      let t = 900; x.font = fuente(800, t);
      while (x.measureText(s).width > W * 1.16) { t -= 10; x.font = fuente(800, t); }
      x.save(); x.translate(W / 2, 920); x.rotate(-0.09);
      T(x, s, 0, t * 0.36, { t, a: "center", libre: true });
      x.restore();
      R(x, 0, 0, W, 300, "#fff"); R(x, 0, 1330, W, 590, "#fff");
      T(x, MARCA, 90, 190, { t: 60 });
      T(x, "Reto del día", W - 90, 190, { p: 600, t: 40, a: "right" });
      R(x, 90, 240, W - 180, 8);
      T(x, "puntos", 90, 1440, { t: 96 });
      T(x, d.fecha, 90, 1510, { p: 600, t: 42, max: W - 180 });
      fila(x, d, 90, 1570, W - 180, { sep: 12, lado: 70 });
      T(x, "¿Me superas?", 90, 1800, { t: 110, max: W - 180 });
    },
  },
  {
    k: "14", t: "Casillas de datos", d: "Como el panel de la portada de la App: casillas iguales con puntuación, aciertos, tiempo y racha de cuadros.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 80, 200, { t: 64 });
      R(x, 80, 240, W - 160, 8); R(x, 80, 258, W - 160, 2);
      T(x, "Reto del día", 80, 400, { t: 72, max: W - 160 });
      T(x, d.fecha, 80, 465, { p: 600, t: 42 });
      const X = 80, Y = 540, A = (W - 160) / 2, Al = 470;
      marco(x, X, Y, W - 160, Al * 2, 6); R(x, X + A - 3, Y, 6, Al * 2); R(x, X, Y + Al - 3, W - 160, 6);
      const casilla = (i, j, etq, val, sub) => {
        const cx = X + i * A + 40, cy = Y + j * Al;
        T(x, etq, cx, cy + 80, { p: 600, t: 40 });
        T(x, val, cx - 6, cy + 300, { t: 200, max: A - 80 });
        T(x, sub, cx, cy + 380, { p: 600, t: 40 });
      };
      casilla(0, 0, "Puntuación", String(d.puntos), "puntos");
      casilla(1, 0, "Aciertos", `${d.aciertos}/${d.total}`, "preguntas");
      casilla(0, 1, "Tiempo", d.tiempo, "contra el reloj");
      T(x, "Una a una", X + A + 40, Y + Al + 80, { p: 600, t: 40 });
      const n = d.cuadros.length, col = 5, sep = 12, lado = (A - 80 - (col - 1) * sep) / col;
      d.cuadros.forEach((ok, i) => {
        const cx = X + A + 40 + (i % col) * (lado + sep), cy = Y + Al + 150 + Math.floor(i / col) * (lado + sep);
        if (ok === null) marco(x, cx, cy, lado, lado, 5); else R(x, cx, cy, lado, lado, ok ? VERDE : ROJO);
      });
      R(x, 80, 1560, W - 160, 260);
      T(x, "¿Me superas?", W / 2, 1725, { t: 104, c: "#fff", a: "center" });
    },
  },
  {
    k: "15", t: "Sello", d: "Un sello redondo, como el de un diploma, con la puntuación dentro y el texto alrededor.",
    pinta(x, d) {
      fondo(x);
      T(x, "Reto del día", W / 2, 230, { t: 96, a: "center" });
      T(x, d.fecha, W / 2, 305, { p: 600, t: 44, a: "center" });
      const cx = W / 2, cy = 860, r = 440;
      x.strokeStyle = "#000"; x.lineWidth = 16; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
      x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r - 30, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.arc(cx, cy, r - 130, 0, Math.PI * 2); x.stroke();
      const arco = (s, radio, arriba) => {
        x.font = fuente(800, 58); x.fillStyle = "#000"; x.textAlign = "center"; x.textBaseline = "middle";
        const an = [...s].map((ch) => x.measureText(ch).width + 5), total = an.reduce((p, q) => p + q, 0);
        let rec = -total / 2;
        [...s].forEach((ch, i) => {
          const a = (rec + an[i] / 2) / radio; rec += an[i];
          x.save(); x.translate(cx, cy); x.rotate(arriba ? a : -a); x.translate(0, arriba ? -radio : radio); x.fillText(ch, 0, 0); x.restore();
        });
      };
      arco(MARCA, r - 80, true); arco("Diez preguntas contra el reloj", r - 80, false);
      T(x, String(d.puntos), cx, cy + 70, { t: 250, a: "center", max: 540 });
      T(x, "puntos", cx, cy + 150, { t: 52, a: "center" });
      const lado = fila(x, d, 90, 1390, W - 180, { sep: 12 });
      T(x, `${resumen(d)}`, W / 2, 1480 + lado, { p: 600, t: 50, a: "center", max: W - 180 });
      R(x, 90, 1650, W - 180, 190);
      T(x, "¿Me superas?", W / 2, 1775, { t: 84, c: "#fff", a: "center" });
    },
  },
  {
    k: "16", t: "Diez casillas en negro", d: "La 04 sobre fondo negro: las casillas numeradas arriba y la puntuación en blanco.",
    pinta(x, d) {
      fondo(x, "#000"); const b = "#fff";
      T(x, "Reto del día", 80, 230, { t: 96, c: b }); T(x, d.fecha, 80, 305, { p: 600, t: 44, c: b });
      const y = casillas(x, d, 80, 420, W - 160, { tinta: b }) + 60;
      R(x, 80, y, W - 160, 6, b);
      T(x, String(d.puntos), 70, y + 330, { t: 320, c: b, max: 540 }); T(x, "puntos", 84, y + 415, { t: 60, c: b });
      dcha(x, d, W - 80, y + 230, 52, b);

      R(x, 80, 1650, W - 160, 190, b);
      T(x, "¿Me superas?", 120, 1770, { t: 72 }); T(x, MARCA, W - 120, 1765, { p: 600, t: 34, a: "right" });
    },
  },
  {
    k: "17", t: "Marcador con casillas", d: "La 02 con las casillas numeradas de la 04: puntuación centrada arriba y las diez preguntas debajo.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, W / 2, 180, { t: 60, a: "center" });
      T(x, "Reto del día", W / 2, 350, { t: 64, a: "center" }); T(x, d.fecha, W / 2, 415, { p: 600, t: 42, a: "center" });
      T(x, String(d.puntos), W / 2, 790, { t: 400, a: "center", max: W - 120 }); T(x, "puntos", W / 2, 880, { t: 64, a: "center" });
      const y = casillas(x, d, 120, 970, W - 240);
      T(x, `${resumen(d)}`, W / 2, y + 100, { p: 600, t: 52, a: "center", max: W - 180 });
      R(x, 0, 1660, W, 260); T(x, "¿Me superas?", W / 2, 1815, { t: 96, c: "#fff", a: "center" });
    },
  },
  {
    k: "18", t: "Primera plana en negro", d: "La 01 invertida: periódico en negro, con el titular en blanco.",
    pinta(x, d) {
      fondo(x, "#000"); const b = "#fff";
      T(x, MARCA, W / 2, 250, { t: 96, a: "center", c: b });
      doble(x, 300, b);
      T(x, "Reto del día", 80, 372, { p: 600, t: 34, c: b }); T(x, d.fecha, W - 80, 372, { p: 600, t: 34, a: "right", c: b });
      R(x, 80, 400, W - 160, 2, b);
      const y = P(x, `${d.puntos} puntos en el reto de hoy`, 80, 610, W - 160, { t: 124, alto: 136, c: b });
      T(x, resumen(d), 80, y + 110, { p: 600, t: 52, c: b });
      R(x, 80, y + 170, W - 160, 2, b);
      const lado = fila(x, d, 80, y + 230, W - 160, { sep: 12, tinta: b });
      R(x, 80, y + 290 + lado, W - 160, 2, b);
      R(x, 80, 1590, W - 160, 250, b);
      T(x, "¿Me superas?", W / 2, 1750, { t: 104, a: "center" });
    },
  },
  {
    k: "19", t: "Primera plana con casillas", d: "La cabecera de periódico de la 01, la puntuación en grande y las casillas numeradas de la 04.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, W / 2, 230, { t: 96, a: "center" });
      doble(x, 280);
      T(x, "Reto del día", 80, 352, { p: 600, t: 34 }); T(x, d.fecha, W - 80, 352, { p: 600, t: 34, a: "right" });
      R(x, 80, 380, W - 160, 2);
      T(x, String(d.puntos), 70, 740, { t: 360, max: 640 }); T(x, "puntos", 84, 830, { t: 60 });

      dcha(x, d, W - 80, 730, 46);
      R(x, 80, 890, W - 160, 2);
      const y = casillas(x, d, 80, 940, W - 160);
      R(x, 80, y + 50, W - 160, 2);
      doble(x, 1590);
      T(x, "¿Me superas?", W / 2, 1760, { t: 116, a: "center" });
    },
  },
  {
    k: "20", t: "Franja negra", d: "Todo centrado y en blanco, con la puntuación dentro de una franja negra que cruza la tarjeta.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, W / 2, 200, { t: 64, a: "center" });
      doble(x, 250);
      T(x, "Reto del día", W / 2, 440, { t: 80, a: "center" }); T(x, d.fecha, W / 2, 510, { p: 600, t: 44, a: "center" });
      R(x, 0, 600, W, 560);
      T(x, String(d.puntos), W / 2, 990, { t: 400, a: "center", c: "#fff", max: W - 120 });
      T(x, "puntos", W / 2, 1090, { t: 64, a: "center", c: "#fff" });
      const lado = fila(x, d, 90, 1250, W - 180, { sep: 12 });
      T(x, resumen(d), W / 2, 1345 + lado, { p: 600, t: 54, a: "center" });

      doble(x, 1610);
      T(x, "¿Me superas?", W / 2, 1780, { t: 116, a: "center" });
    },
  },
  {
    k: "21", t: "Mitad y mitad, al revés", d: "La 07 dada la vuelta: arriba, en blanco, la puntuación; abajo, en negro, las casillas y el reto.",
    pinta(x, d) {
      fondo(x); R(x, 0, 1000, W, 920); const b = "#fff";
      T(x, MARCA, 90, 190, { t: 60 }); R(x, 90, 230, W - 180, 8);
      T(x, "Reto del día", 90, 400, { t: 60 }); T(x, d.fecha, 90, 460, { p: 600, t: 40 });
      T(x, String(d.puntos), 76, 850, { t: 400, max: W - 160 }); T(x, "puntos", 96, 940, { t: 60 });
      const lado = fila(x, d, 90, 1090, W - 180, { sep: 12, tinta: b });
      T(x, resumen(d), 90, 1190 + lado, { p: 600, t: 56, c: b });
      R(x, 90, 1590, W - 180, 8, b);
      T(x, "¿Me superas?", 90, 1760, { t: 124, c: b, max: W - 180 });
    },
  },
  {
    k: "22", t: "Tres franjas", d: "Cabecera negra con la marca, el resultado en blanco en el centro y el reto en negro abajo.",
    pinta(x, d) {
      fondo(x); R(x, 0, 0, W, 330); R(x, 0, 1620, W, 300);
      T(x, MARCA, W / 2, 205, { t: 92, a: "center", c: "#fff" });
      T(x, "Reto del día", W / 2, 520, { t: 72, a: "center" }); T(x, d.fecha, W / 2, 590, { p: 600, t: 44, a: "center" });
      T(x, String(d.puntos), W / 2, 1010, { t: 420, a: "center", max: W - 120 }); T(x, "puntos", W / 2, 1100, { t: 64, a: "center" });
      const lado = fila(x, d, 90, 1200, W - 180, { sep: 12 });
      T(x, `${resumen(d)}`, W / 2, 1300 + lado, { p: 600, t: 52, a: "center", max: W - 180 });
      T(x, "¿Me superas?", W / 2, 1805, { t: 110, c: "#fff", a: "center" });
    },
  },
  {
    k: "23", t: "Marco negro", d: "La 02 dentro de un marco negro grueso, como una tarjeta enmarcada.",
    pinta(x, d) {
      fondo(x, "#000"); R(x, 50, 50, W - 100, H - 100, "#fff");
      T(x, MARCA, W / 2, 230, { t: 64, a: "center" });
      doble(x, 280, "#000", 130);
      T(x, "Reto del día", W / 2, 500, { t: 72, a: "center" }); T(x, d.fecha, W / 2, 570, { p: 600, t: 44, a: "center" });
      T(x, String(d.puntos), W / 2, 980, { t: 400, a: "center", max: W - 240 }); T(x, "puntos", W / 2, 1070, { t: 64, a: "center" });
      const lado = fila(x, d, 130, 1170, W - 260, { sep: 12 });
      T(x, resumen(d), W / 2, 1265 + lado, { p: 600, t: 52, a: "center" });

      R(x, 50, 1600, W - 100, 270);
      T(x, "¿Me superas?", W / 2, 1765, { t: 100, c: "#fff", a: "center" });
    },
  },
  {
    k: "24", t: "Clásica, más llena", d: "La de ahora (A) sin huecos: puntuación mucho más grande, casillas numeradas y el reto sin caja.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, 80, 200, { t: 92 }); R(x, 80, 245, W - 160, 8);
      T(x, "Reto del día", 80, 345, { t: 52 }); T(x, d.fecha, W - 80, 345, { p: 600, t: 40, a: "right" });
      T(x, String(d.puntos), 66, 800, { t: 460, max: W - 140 }); T(x, "puntos", 84, 890, { t: 64 });
      const y = casillas(x, d, 80, 960, W - 160);
      T(x, resumen(d), 80, y + 90, { p: 600, t: 48 });
      R(x, 80, y + 140, W - 160, 8);
      T(x, "¿Me superas?", 80, 1780, { t: 130, max: W - 160 });
    },
  },
  {
    k: "25", t: "Marcador en negro", d: "La 02 invertida: centrada, en negro, con el pie blanco.",
    pinta(x, d) {
      fondo(x, "#000"); const b = "#fff";
      T(x, MARCA, W / 2, 200, { t: 60, a: "center", c: b });
      T(x, "Reto del día", W / 2, 520, { t: 64, a: "center", c: b }); T(x, d.fecha, W / 2, 590, { p: 600, t: 42, a: "center", c: b });
      T(x, String(d.puntos), W / 2, 1010, { t: 420, a: "center", c: b, max: W - 120 }); T(x, "puntos", W / 2, 1100, { t: 64, a: "center", c: b });
      const lado = fila(x, d, 90, 1200, W - 180, { sep: 12, tinta: b });
      T(x, resumen(d), W / 2, 1290 + lado, { p: 600, t: 54, a: "center", c: b });

      R(x, 0, 1660, W, 260, b); T(x, "¿Me superas?", W / 2, 1815, { t: 96, a: "center" });
    },
  },
  {
    k: "26", t: "Titular centrado", d: "Un titular corto y centrado entre filetes dobles, con las casillas numeradas en una sola fila.",
    pinta(x, d) {
      fondo(x);
      T(x, MARCA, W / 2, 220, { t: 80, a: "center" });
      doble(x, 270);
      T(x, d.fecha, W / 2, 345, { p: 600, t: 36, a: "center", max: W - 160 });
      R(x, 80, 375, W - 160, 2);
      T(x, "Reto del día", W / 2, 600, { t: 130, a: "center", max: W - 160 });
      T(x, String(d.puntos), W / 2, 980, { t: 400, a: "center", max: W - 120 });
      T(x, "puntos", W / 2, 1075, { t: 72, a: "center" });
      const y = casillas(x, d, 80, 1170, W - 160, { col: 10, sep: 10 });
      T(x, resumen(d), W / 2, y + 100, { p: 600, t: 52, a: "center" });
      doble(x, 1590);
      T(x, "¿Me superas?", W / 2, 1765, { t: 116, a: "center" });
    },
  },
  {
    k: "27", t: "Cabecera negra", d: "Mitad y mitad con menos negro: una cabecera negra con la marca y el reto, y todo lo demás en blanco con casillas numeradas.",
    pinta(x, d) {
      fondo(x); R(x, 0, 0, W, 470);
      T(x, MARCA, 80, 190, { t: 84, c: "#fff" });
      T(x, "Reto del día", 80, 330, { t: 60, c: "#fff" }); T(x, d.fecha, 80, 395, { p: 600, t: 42, c: "#fff" });
      T(x, String(d.puntos), 66, 870, { t: 400, max: 640 }); T(x, "puntos", 84, 960, { t: 60 });

      dcha(x, d, W - 80, 850, 46);
      casillas(x, d, 80, 1040, W - 160);
      R(x, 0, 1620, W, 300);
      T(x, "¿Me superas?", 80, 1805, { t: 116, c: "#fff", max: W - 160 });
    },
  },
  { k: "28", nueva: true, t: "Publicada, retocada", d: "La publicada con lo que has pedido y nada más: bloque más arriba, resultado con palabras y el reto de abajo más grande.", pinta(x, d) { clasica(x, d, {}); } },
  { k: "29", nueva: true, t: "Puntuación más grande", d: "Igual que la 28, con la puntuación bastante más grande.", pinta(x, d) { clasica(x, d, { num: 380 }); } },
  { k: "30", nueva: true, t: "Resultado en dos líneas", d: "Igual que la 28, con «2 de 10 bien» en una línea y el tiempo en otra, más grandes.", pinta(x, d) { clasica(x, d, { dos: true }); } },
  { k: "31", nueva: true, t: "Los diez cuadros", d: "Igual que la 28, con los diez cuadros a todo el ancho: los que no se contestaron quedan vacíos.", pinta(x, d) { clasica(x, d, { diez: true }); } },
  { k: "32", nueva: true, t: "Pie a todo el ancho", d: "Igual que la 28, con el reto de abajo en una franja negra de lado a lado y aún más grande.", pinta(x, d) { clasica(x, d, { ancho: true }); } },
  { k: "33", nueva: true, t: "Reto de abajo, mucho más grande", d: "Igual que la 28, con «¿Me superas?» y la marca de abajo todavía mayores.", pinta(x, d) { clasica(x, d, { cta: [104, 56] }); } },
  { k: "34", nueva: true, t: "Recuadro en blanco", d: "Igual que la 28, con el reto de abajo en un recuadro de borde negro en lugar de una caja negra.", pinta(x, d) { clasica(x, d, { hueca: true }); } },
  { k: "35", nueva: true, t: "Con doble filete", d: "Igual que la 28, con doble filete de periódico bajo la marca y «Reto del día» y la fecha en la misma línea.", pinta(x, d) { clasica(x, d, { doble: true, linea: true, num: 340 }); } },
  { k: "36", nueva: true, t: "En negro", d: "Igual que la 28, con el fondo negro y la caja de abajo blanca.", pinta(x, d) { clasica(x, d, { negro: true }); } },
  { k: "37", nueva: true, t: "Todo junto", d: "Puntuación más grande, los diez cuadros, resultado en dos líneas y pie a todo el ancho.", pinta(x, d) { clasica(x, d, { num: 360, diez: true, dos: true, ancho: true, y0: 250 }); } },
];

export async function pinta(lienzo, k, d) {
  try { await Promise.all([document.fonts.load('800 100px "P10"'), document.fonts.load('600 40px "P10"')]); } catch {}
  lienzo.width = W; lienzo.height = H;
  const x = lienzo.getContext("2d");
  x.setTransform(1, 0, 0, 1, 0, 0); x.setLineDash([]);
  (VARIANTES.find((v) => v.k === k) || VARIANTES[0]).pinta(x, d);
}
// Clave de la variante publicada, según las filas de ortografia10_ab (en orden).
export const publicadaDe = (filas) => filas.reduce((k, f) => (/^publicada:/.test(f.elegida) && VARIANTES.some((v) => v.k === f.elegida.slice(10)) ? f.elegida.slice(10) : k), "A");
