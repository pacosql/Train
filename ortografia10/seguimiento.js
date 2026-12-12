// Panel de seguimiento de la portada de Ortografía10.
//
// Cada vez que se publica una mejora se añade AQUÍ una entrada, arriba del
// todo, con est: "revisa". Cuando Paco pide algo nuevo sobre ese mismo
// apartado, se da por revisada y pasa a est: "revisado".
//
//   f   fecha de publicación (AAAA-MM-DD)
//   ap  apartado (Portada, App, App 2, Instagram, Juegos, Ideas, Citas…)
//   t   qué se ha hecho, en una línea (sin punto final)
//   d   detalle breve de qué mirar (con punto final)
//   url enlace relativo a ortografia10/ para ir a revisarlo
export const SEGUIMIENTO = [
  {
    f: "2026-12-12", ap: "Instagram", est: "revisa",
    t: "Filtros que se combinan",
    d: "Ya puedes marcar a la vez varios apartados (Reels, Stories, Post, Imitar, Firma o «Todo») y varias series, por ejemplo Reels y Post de «Cómo se hizo».",
    url: "instagram/",
  },
  {
    f: "2026-12-12", ap: "Portada", est: "revisa",
    t: "Panel de seguimiento",
    d: "Este panel. Aquí aparece cada mejora en cuanto se publica, con el enlace para revisarla.",
    url: "./",
  },
];
