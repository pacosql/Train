// Pruebas A/B de Ortografía10 (página ab.html; Paco eligió el nombre «Prueba A/B»).
//
// Cuando Paco deja una nota de voz marcada como «A/B testing» (tools/notas.py
// las señala), se prepara aquí una prueba: A es SIEMPRE cómo está ahora y B,
// C, D… son las propuestas. Él compara A con cada una y elige; la elección se
// guarda en la tabla ortografia10_ab (verla: python3 ortografia10/tools/notas.py ab).
//
//   id    identificador corto, sin espacios (es también la carpeta ab/<id>/)
//   n     número de la prueba (correlativo)
//   f     fecha (AAAA-MM-DD)
//   t     título, sin punto final
//   d     qué se compara, con punto final
//   nota  número de la nota de voz que la pidió (opcional)
//   aplicada  letra de la opción elegida que YA está aplicada (p. ej. "B");
//         ponla al aplicar lo que eligió, para que la página lo diga
//   alto  alto en píxeles de cada marco (por defecto 560)
//   v     opciones: { k: "A", t: "Como está ahora", url: "ab/<id>/a.html" }
//         url es una página que se pinta en un marco (puede ser la pantalla
//         real con un parámetro, o una maqueta en ab/<id>/); img, una imagen.
export const PRUEBAS = [
  {
    id: "clasificacion", n: 4, f: "2026-12-12", nota: 11,
    t: "Clasificación de amigos en la portada",
    d: "Pedida en la nota de voz 11. A es la portada de hoy. B, C y D añaden tus amigos con su avatar o foto, su nombre o apodo, la nota global a la derecha y sus tres últimos retos. Es una maqueta con amigos de ejemplo: la App de verdad no cambia. Baja dentro de cada marco para verla y descarta las que no te gusten.",
    alto: 1180,
    v: [
      { k: "A", t: "Como está ahora, sin amigos", url: "app/" },
      { k: "B", t: "Lista sencilla al final de la portada", url: "app/?amigos=b" },
      { k: "C", t: "Con puesto, tú en la lista y los retos en casillas, debajo del menú", url: "app/?amigos=c" },
      { k: "D", t: "Tarjetas que se pasan con el dedo, al final de la portada", url: "app/?amigos=d" },
    ],
  },
  {
    id: "compartir", n: 3, f: "2026-12-12", nota: 9,
    t: "Botón de compartir la nota en la portada",
    d: "Pedida en la nota de voz 9, sobre la portada C de la prueba 2 (la nota arriba y en grande). A es esa portada sin botón; B, C y D lo ponen en tres sitios. Es una maqueta: el botón todavía no comparte. Descarta las que no te gusten.",
    alto: 420,
    v: [
      { k: "A", t: "Sin botón de compartir", url: "app/?ab=c" },
      { k: "B", t: "Enlace «Compartir» junto a «Ver tu progreso»", url: "app/?ab=c&comp=1" },
      { k: "C", t: "Botón negro «Compartir mi nota» debajo", url: "app/?ab=c&comp=2" },
      { k: "D", t: "Botón pequeño «Compartir» pegado a la nota", url: "app/?ab=c&comp=3" },
    ],
  },
  {
    id: "portada", n: 2, f: "2026-12-12", nota: 2,
    t: "Portada de la App: dónde va el progreso y cómo se ordena",
    d: "Pedida en las notas de voz 2 y 3. A es la portada de hoy, con tus datos: desde tu nota 13 ya no tiene los enlaces de debajo del marcador y «Ver tu progreso» va debajo de la nota (era la opción B, que por eso ya no sale). C y D reorganizan la portada y quitan la doble raya de arriba del marcador.",
    alto: 760,
    v: [
      { k: "A", t: "Como está ahora", url: "app/" },
      { k: "C", t: "La nota manda: arriba y en grande, con su progreso", url: "app/?ab=c" },
      { k: "D", t: "Primero jugar: el reto arriba y las cifras en una fila", url: "app/?ab=d" },
    ],
  },
  {
    id: "nombre", n: 1, f: "2026-12-12", aplicada: "B",
    t: "Nombre de esta sección",
    d: "Prueba de ejemplo para ver cómo funciona. «A/B testing» es un extranjerismo: aquí puedes compararlo con tres nombres en español y quedarte con el que prefieras.",
    alto: 330,
    v: [
      { k: "A", t: "Como está ahora", url: "ab/nombre/v.html?t=A/B%20testing" },
      { k: "B", t: "Prueba A/B", url: "ab/nombre/v.html?t=Prueba%20A/B" },
      { k: "C", t: "Comparar opciones", url: "ab/nombre/v.html?t=Comparar%20opciones" },
      { k: "D", t: "Cara a cara", url: "ab/nombre/v.html?t=Cara%20a%20cara" },
    ],
  },
];
