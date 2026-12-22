// Redes y formatos de publicación. Medidas comprobadas en diciembre de 2026
// (guías de Buffer, Metricool, Hootsuite y las ayudas de cada plataforma): cambian
// de vez en cuando, así que conviene repasarlas antes de una campaña.
//
//   f      forma de la lámina: "45" 4:5, "916" 9:16, "11" 1:1, "169" 16:9
//   clase  "img" imagen o carrusel, "video", "historia", "doc" (PDF por páginas)
//   para   tipos de sugerencia que encajan (reel, story, post, ref)
//   min    número mínimo de láminas
export const REDES = {
  ig: { n: "Instagram", url: "https://www.instagram.com/ortografia10app/", subir: "https://www.instagram.com/", cuenta: "@ortografia10app" },
  tt: { n: "TikTok", url: "https://www.tiktok.com/upload", subir: "https://www.tiktok.com/upload", cuenta: "@ortografia10app" },
  yt: { n: "YouTube", url: "https://studio.youtube.com/", subir: "https://studio.youtube.com/", cuenta: "@ortografia10app" },
  fb: { n: "Facebook", url: "https://www.facebook.com/", subir: "https://www.facebook.com/", cuenta: "Ortografía10" },
  li: { n: "LinkedIn", url: "https://www.linkedin.com/feed/", subir: "https://www.linkedin.com/feed/", cuenta: "Ortografía10" },
};
export const DESTINOS = {
  "ig:post": { red: "ig", n: "Publicación", f: "45", w: 1080, h: 1350, clase: "img", para: ["post", "ref"], vista: "inicio",
    d: "Imagen única o carrusel de hasta 20 láminas. Proporción 4:5 (1080 × 1350 píxeles). En el perfil, la cuadrícula la recorta a 3:4: lo importante va centrado." },
  "ig:reel": { red: "ig", n: "Reel", f: "916", w: 1080, h: 1920, clase: "video", para: ["reel"], vista: "reels",
    d: "Vídeo vertical 9:16 (1080 × 1920). Hasta 3 minutos grabado en la aplicación; los que mejor funcionan duran entre 7 y 30 segundos. Se ve en Inicio, en la pestaña Reels y en el perfil." },
  "ig:historia": { red: "ig", n: "Historia", f: "916", w: 1080, h: 1920, clase: "historia", para: ["story"], vista: "historia",
    d: "Imagen o vídeo vertical 9:16 (1080 × 1920) que dura 24 horas. Solo la ven los seguidores. Las encuestas, preguntas y controles deslizantes se añaden dentro de Instagram al subirla." },
  "tt:video": { red: "tt", n: "Vídeo", f: "916", w: 1080, h: 1920, clase: "video", para: ["reel"], vista: "inicio",
    d: "Vídeo vertical 9:16 (1080 × 1920). Admite hasta 10 minutos grabado en la aplicación, pero lo que se comparte dura menos de 30 segundos. Se ve en «Para ti»." },
  "tt:fotos": { red: "tt", n: "Carrusel de fotos", f: "916", w: 1080, h: 1920, clase: "img", para: ["post", "ref"], vista: "inicio",
    d: "Varias imágenes que se pasan con el dedo (hasta 35), en vertical 9:16. TikTok les pone música de su catálogo al subirlas." },
  "yt:short": { red: "yt", n: "Short", f: "916", w: 1080, h: 1920, clase: "video", para: ["reel"], vista: "shorts",
    d: "Vídeo vertical 9:16 (1080 × 1920) de hasta 3 minutos. Se ve en la pestaña Shorts y en la fila de Shorts de Inicio." },
  "yt:video": { red: "yt", n: "Vídeo", f: "169", w: 1920, h: 1080, clase: "video", para: ["reel", "post", "ref"], min: 2, vista: "inicio",
    d: "Vídeo horizontal 16:9 (1920 × 1080). Necesita además una miniatura de 1280 × 720, un título de hasta 100 caracteres y una descripción." },
  "yt:comunidad": { red: "yt", n: "Publicación del canal", f: "11", w: 1080, h: 1080, clase: "img", para: ["post", "ref"], vista: "publicaciones",
    d: "Texto con una o varias imágenes cuadradas (1080 × 1080) en la pestaña Publicaciones del canal. Sirve para encuestas y avisos entre vídeo y vídeo." },
  "fb:post": { red: "fb", n: "Publicación", f: "45", w: 1080, h: 1350, clase: "img", para: ["post", "ref"], vista: "inicio",
    d: "Texto con una o varias imágenes. La proporción 4:5 (1080 × 1350) es la que más pantalla ocupa en el móvil. En Facebook el texto va encima de la imagen." },
  "fb:reel": { red: "fb", n: "Reel", f: "916", w: 1080, h: 1920, clase: "video", para: ["reel"], vista: "reels",
    d: "Vídeo vertical 9:16 (1080 × 1920). Desde 2025 todos los vídeos que se suben a Facebook se publican como reels. Se puede publicar a la vez desde Instagram." },
  "fb:historia": { red: "fb", n: "Historia", f: "916", w: 1080, h: 1920, clase: "historia", para: ["story"], vista: "historia",
    d: "Imagen o vídeo vertical 9:16 (1080 × 1920) que dura 24 horas. Se puede compartir a la vez desde Instagram." },
  "li:post": { red: "li", n: "Publicación con imagen", f: "45", w: 1080, h: 1350, clase: "img", para: ["post", "ref"], vista: "inicio",
    d: "Texto de hasta 3000 caracteres (se ven unas tres líneas antes de «más») con una o varias imágenes. La vertical 4:5 (1080 × 1350) ocupa más pantalla que la horizontal de 1200 × 627." },
  "li:doc": { red: "li", n: "Documento (carrusel)", f: "45", w: 1080, h: 1350, clase: "doc", para: ["post", "ref"], min: 2, vista: "inicio",
    d: "Un PDF que se pasa página a página dentro de la publicación. Es el formato con más alcance en LinkedIn. Páginas verticales 4:5 (1080 × 1350) y un título para el documento." },
  "li:video": { red: "li", n: "Vídeo", f: "916", w: 1080, h: 1920, clase: "video", para: ["reel"], vista: "video",
    d: "Vídeo vertical 9:16 (1080 × 1920), de 3 segundos a 10 minutos desde el móvil. Se ve en Inicio y en la pestaña Vídeo. Conviene que lleve el texto en pantalla: casi todo el mundo lo ve sin sonido." },
};
export const destinosDe = (idea) => Object.entries(DESTINOS).filter(([, d]) => d.para.includes(idea.tipo) && idea.s.length >= (d.min || 1)).map(([k]) => k);
export const nomDestino = (k) => `${REDES[DESTINOS[k].red].n}: ${DESTINOS[k].n.toLowerCase()}`;

// Texto que acompaña a la publicación y etiquetas, según la red.
const ETQ = { hum: ["humor"], reg: ["reglasdeortografía", "aprendeespañol"], ret: ["reto", "ponteaprueba"], com: ["comunidad"], dia: ["retodeldía"], app: ["aplicación"], csh: ["cómosehizo", "diseño"] };
import { plano } from "./laminas.js?v=__BUILD_ID__";
export function etiquetas(idea, red) {
  const base = ["ortografía", "español", "lengua", ...(ETQ[idea.serie] || []), "escribirbien", "ortografia10"];
  const n = red === "li" ? 3 : red === "tt" ? 4 : red === "fb" ? 2 : 6;
  return base.slice(0, n).map((x) => "#" + x).join(" ");
}
export function textoBase(idea, dest) {
  const red = DESTINOS[dest].red, t = plano(idea.txt || idea.n);
  if (dest === "yt:video" || dest === "yt:short") return `${plano(idea.n)}\n\n${t}\n\nPractica cada día en Ortografía10.com\n\n${etiquetas(idea, red)}`;
  if (DESTINOS[dest].clase === "historia") return t;
  return `${t}\n\n${etiquetas(idea, red)}`;
}
