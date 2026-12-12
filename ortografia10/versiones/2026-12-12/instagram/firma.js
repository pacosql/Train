// Firma: opciones del bloque de referencia que irá en todas las publicaciones para
// empujar a descargar la app (icono, «Descarga la app», tiendas, web y cuenta de Instagram).
// Mismo formato que reels.js. Piezas de lámina propias de este apartado:
//   ico (icono de la app), tiendas (los dos distintivos, como hueco), insta (logotipo + cuenta),
//   qr, sello, btn, y «pie» para sustituir la firma de abajo: franja | colofon | icono | boton | nada.
//   vert: 1 dibuja esa lámina en vertical (Reel o historia).
// v = mi valoración de 1 a 10.
export const FIRMA = [
  {
    id: "f-franja", n: "Franja fija al pie", tec: "En todas las láminas, siempre igual", serie: "app", v: 9,
    vt: "Es la que recomiendo como base. Va en todas las piezas sin estorbar al contenido, así que quien comparta una lámina suelta se lleva también el icono y la orden de descargar. A fuerza de repetirse, el icono acaba reconociéndose solo.",
    s: [
      { k: "En una publicación", mal: "Haber si vienes", bien: "A ver si vienes", pie: "franja" },
      { vert: 1, k: "En un Reel", h: "¿Cuál está bien?", dos: ["echo", "hecho"], pie: "franja" },
      { neg: 1, k: "En negativo", g: "a ver", pie: "franja" },
    ],
    g: "Una franja estrecha separada por una línea: a la izquierda el icono de la app, en el centro «Descarga la app» y a la derecha la cuenta. Mismo tamaño y mismo sitio siempre.",
    leg: "Sin problema: todo es propio.",
  },
  {
    id: "f-final", n: "Lámina final completa", tec: "Última lámina de cada carrusel y última escena de cada Reel", serie: "app", v: 9,
    vt: "Quien llega al final es quien más interés tiene, y ahí cabe todo: icono grande, la orden, las dos tiendas, la web y la cuenta. Combina muy bien con la franja: la franja recuerda y la lámina final convence.",
    s: [
      { ico: "g", h: "Descarga la app", tiendas: 1, p: "ortografia10.com", insta: 1, pie: "nada" },
      { vert: 1, neg: 1, ico: "g", h: "Descarga la app", tiendas: 1, p: "ortografia10.com", insta: 1, pie: "nada" },
    ],
    g: "Siempre la misma lámina de cierre, en blanco o en negativo según la anterior. En los Reels dura dos segundos al final.",
    leg: "Los distintivos de App Store y Google Play solo se pueden usar cuando la app esté publicada en cada tienda, con los archivos oficiales y sin cambiarles el color ni la forma. Hasta entonces, la lámina va sin ellos o con «Muy pronto».",
  },
  {
    id: "f-frase", n: "Frase que cambia, cierre que no", tec: "Una línea distinta en cada pieza y el mismo bloque debajo", serie: "app", v: 9,
    vt: "«Descarga la app» repetido mil veces deja de verse. Una frase ligada a lo que se acaba de leer da un motivo concreto para descargar, y el bloque fijo de debajo mantiene la marca.",
    s: [
      { h: "¿La has acertado?", p: "Hay diez como esta cada día en la app.", pie: "franja" },
      { h: "¿Has fallado?", p: "En la app te explicamos por qué. Y no vuelves a fallar.", pie: "franja" },
      { neg: 1, h: "¿Te ha sabido a poco?", p: "El reto de hoy te espera en la app.", pie: "franja" },
    ],
    g: "Diez o doce frases de cierre preparadas para ir rotando según el tipo de publicación: reto, regla, humor, cómo se hizo.",
    leg: "Sin problema.",
  },
  {
    id: "f-colofon", n: "Colofón de periódico", tec: "Tres líneas pequeñas al pie", serie: "app", v: 7,
    vt: "Es la más fiel a la estética de periódico y lo dice todo. A cambio, es texto pequeño: en el móvil se lee poco y no empuja tanto a descargar.",
    s: [
      { k: "En una publicación", h: "«Haber» y «a ver» siguen sin ser lo mismo", pie: "colofon" },
      { neg: 1, g: "a ver", pie: "colofon" },
    ],
    g: "Tres líneas alineadas a la izquierda, como el pie de un artículo: la app, la web y la cuenta.",
    leg: "Solo se nombran las tiendas cuando la app esté publicada en ellas.",
  },
  {
    id: "f-icono", n: "Solo el icono y una palabra", tec: "Esquina inferior", serie: "app", v: 7,
    vt: "La más limpia. Funciona cuando la gente ya conoce el icono, así que es mejor para dentro de unos meses que para el arranque.",
    s: [
      { k: "En una publicación", l: ["No, espere.", "No espere."], pie: "icono" },
      { vert: 1, neg: 1, g: "Mito", pie: "icono" },
    ],
    g: "El icono de la app en una esquina con la palabra «Descárgala» al lado. Nada más.",
    leg: "Sin problema.",
  },
  {
    id: "f-boton", n: "Botón que parece que se puede tocar", tec: "Al pie de la lámina", serie: "app", v: 8,
    vt: "Un botón se entiende como una orden sin leerlo. Aunque en una imagen no se pueda tocar, la gente va al enlace del perfil. Muy claro para público joven.",
    s: [
      { k: "En una publicación", h: "¿Cuántas faltas ves?", p: "Aller fuimos ha ver una pelicula.", pie: "boton" },
      { vert: 1, k: "En una historia", h: "Reto de hoy", p: "Diez preguntas. Dos minutos.", btn: "Descargar la app", pie: "nada" },
    ],
    g: "Un botón negro con «Descargar la app» y la cuenta debajo. En las historias se sustituye por la pegatina de enlace real, que sí se puede tocar.",
    leg: "Sin problema.",
  },
  {
    id: "f-sello", n: "Sello estampado", tec: "Girado, en una esquina", serie: "app", v: 6,
    vt: "Tiene personalidad y recuerda a los sellos de correos y de imprenta. Como va torcido y encima del contenido, cansa si se usa en todas las piezas: mejor solo en las de humor.",
    s: [
      { h: "«Te hecho de menos»", p: "Lo que estás diciendo: que has fabricado a alguien, pero poco.", sello: "Descarga la app", pie: "nada" },
    ],
    g: "Un sello rectangular con doble borde, girado unos grados, con «Descarga la app» y el nombre.",
    leg: "Sin problema.",
  },
  {
    id: "f-qr", n: "Código QR", tec: "Para carteles, láminas imprimibles y pantallas", serie: "app", v: 6,
    vt: "En Instagram casi no sirve, porque quien lo ve ya está en el móvil. Es la mejor opción fuera: carteles de clase, proyectores, prensa y la lámina imprimible para profes.",
    s: [
      { k: "Para imprimir", ico: "p", h: "Descarga la app", qr: 1, p: "Apunta con la cámara.", pie: "nada" },
    ],
    g: "Un solo código que lleva a una dirección propia, y esa dirección envía a cada persona a su tienda según el móvil que tenga.",
    leg: "Sin problema. El código debe llevar a una dirección propia para poder cambiar el destino sin reimprimir.",
  },
  {
    id: "f-cabecera", n: "Cabecera de periódico", tec: "Arriba, en lugar de abajo", serie: "app", v: 7,
    vt: "Arriba se ve antes que abajo y refuerza el aire de diario. El riesgo es que compita con el titular de la lámina.",
    s: [
      { cab: 1, h: "Las mayúsculas también llevan tilde", p: "ÁFRICA, ÓSCAR, MÉRIDA.", pie: "nada" },
      { neg: 1, cab: 1, g: "Falso", p: "Nunca hubo una norma que dijera lo contrario.", pie: "nada" },
    ],
    g: "Una cabecera fina con el icono, el nombre y «Descarga la app», separada por la doble línea de la app.",
    leg: "Sin problema.",
  },
  {
    id: "f-web", n: "En la web: primero la app, después Instagram", tec: "Bloque para ortografia10.com", serie: "app", v: 9,
    vt: "En la web mandan dos cosas, por este orden: descargar la app y seguir la cuenta. El logotipo de Instagram hace que se entienda de un vistazo adónde lleva el segundo botón.",
    s: [
      { k: "ortografia10.com", ico: "g", h: "Descarga la app", tiendas: 1, insta: 1, pie: "nada" },
      { neg: 1, k: "Pie de todas las páginas", insta: 1, p: "Síguenos en Instagram.", btn: "Descargar la app", pie: "nada" },
    ],
    g: "Arriba, el icono, la orden y los dos distintivos. Debajo, más pequeño, el logotipo de Instagram con la cuenta. Y en el pie de todas las páginas, las dos cosas otra vez.",
    leg: "El logotipo de Instagram se puede usar para enlazar a la cuenta propia si se descarga de la página oficial de recursos de marca de Meta, no se deforma y va en negro o en blanco. No debe parecer que Instagram patrocina la web.",
  },
  {
    id: "f-insta", n: "Cómo nombrar la cuenta fuera de Instagram", tec: "Logotipo y nombre de usuario", serie: "app", v: 8,
    vt: "Fuera de Instagram (web, carteles, correos, otras redes) la arroba sola puede ser de cualquier red. El logotipo delante quita la duda.",
    s: [
      { k: "Opción A", insta: 1, pie: "nada" },
      { k: "Opción B", insta: 1, p: "Un reto cada día y la regla explicada.", pie: "nada" },
      { neg: 1, k: "Opción C", h: "Estamos en Instagram", insta: 1, pie: "nada" },
    ],
    g: "Tres tamaños de la misma pieza: solo logotipo y cuenta, con una línea que dice qué hay, y con titular. Dentro de Instagram no hace falta el logotipo: basta la arroba.",
    leg: "Mismas condiciones del logotipo de Instagram: archivo oficial, sin deformar, en negro o en blanco.",
  },
  {
    id: "f-enlace", n: "Un único enlace para todo", tec: "Perfil de Instagram, códigos QR y carteles", serie: "app", v: 9,
    vt: "No es una imagen, pero es lo que hace que todo lo demás funcione: una sola dirección que detecta el móvil y lleva a App Store, a Google Play o a la web. Así «enlace en el perfil» sirve para todo el mundo.",
    s: [
      { k: "ortografia10.com/app", l: ["iPhone: abre App Store", "Android: abre Google Play", "Ordenador: abre la web"], pie: "nada" },
      { k: "En el perfil", h: "Ortografía10", l: ["Aprende a escribir sin faltas", "Descarga la app: ortografia10.com/app"], pie: "nada" },
    ],
    g: "Una dirección corta y propia en el perfil, en los códigos QR y en los carteles. Si un día cambia una tienda, se cambia el destino y no hay que tocar ninguna publicación.",
    leg: "Sin problema.",
  },
];
