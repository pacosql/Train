// Pruebas A/B de Ortografía10 (página ab.html, que Paco llama «A/B testing»).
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
//   alto  alto en píxeles de cada marco (por defecto 560)
//   v     opciones: { k: "A", t: "Como está ahora", url: "ab/<id>/a.html" }
//         url es una página que se pinta en un marco (puede ser la pantalla
//         real con un parámetro, o una maqueta en ab/<id>/); img, una imagen.
export const PRUEBAS = [
  {
    id: "portada", n: 2, f: "2026-12-12", nota: 2,
    t: "Portada de la App: dónde va el progreso y cómo se ordena",
    d: "Pedida en las notas de voz 2 y 3. A es la portada de hoy, con tus datos. En B solo cambia de sitio «Ver tu progreso». C y D reorganizan la portada y quitan la doble raya de arriba del marcador.",
    alto: 760,
    v: [
      { k: "A", t: "Como está ahora", url: "app/" },
      { k: "B", t: "«Ver tu progreso», debajo de la nota", url: "app/?ab=b" },
      { k: "C", t: "La nota manda: arriba y en grande, con su progreso", url: "app/?ab=c" },
      { k: "D", t: "Primero jugar: el reto arriba y las cifras en una fila", url: "app/?ab=d" },
    ],
  },
  {
    id: "nombre", n: 1, f: "2026-12-12",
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
