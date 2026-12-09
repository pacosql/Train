// Ortografía 10 — pestaña «Juegos», tanda del 9 de diciembre.
// Diez «versiones 2» de los juegos que Paco marcó con Sí (campo v2 = id del
// original) y ocho juegos nuevos (nuevo: 2). Usan el mismo motor de
// juegos.js, que llama a juegos2(K) con sus utilidades. Los estilos propios
// de esta tanda se inyectan desde aquí (bloque CSS de abajo).
import { quitarTildes, marcarTonica, explicarTilde } from "./silabas.js";

const CSS = `
.jdor { border: 3px double #000 !important; font-weight: 800 !important; }
.jescudo { width: 64px; height: 10px; background: repeating-linear-gradient(90deg, #000 0 6px, #fff 6px 8px); border: 1px solid #000; }
.jescudo.jhp2 { opacity: .65; } .jescudo.jhp1 { opacity: .35; }
.jmoneda { width: 30px; height: 30px; border: 2px solid #000; border-radius: 50% !important; background: #fff; display: grid; place-items: center; font-family: "P10", var(--sans); font-weight: 800; font-size: 13px; }
.jtele { display: flex; gap: 0; align-items: baseline; border-top: 2px solid #000; border-bottom: 2px solid #000; background: #fff; padding: 6px 12px; font-size: 18px; font-weight: 600; }
.jtele button, .jmsj button { border: 0; background: none; font: inherit; color: inherit; padding: 6px 3px; margin: 0; cursor: pointer; }
.jtele button.jsel, .jmsj button.jsel { background: #000; color: #fff; }
.jmsj { white-space: normal !important; border: 1px solid #000; background: #fff; padding: 6px 10px 8px; font-size: 16px; font-weight: 600; line-height: 1.3; cursor: pointer; }
.jmsj small { display: block; font-size: 12px; font-weight: 800; }
.jmsj.jmio { background: #000; color: #fff; }
.jtinta { background: #000; width: 100%; }
.jagarre { border: 2px solid #000; background: #fff; padding: 12px 8px; font-weight: 700; font-size: 17px; text-align: center; cursor: pointer; }
.jpuerta { border: 2px solid #000; background: #fff; padding: 14px 10px; font-weight: 700; font-size: 16px; text-align: center; cursor: pointer; transform-origin: 50% 50%; }
.jcorre { width: 26px; height: 34px; background: #000; z-index: 3; }
.jarco { border: 2px solid #000; border-bottom: 0; background: #fff; padding: 8px 8px 30px; font-weight: 700; font-size: 16px; }
.jbote { font-family: "P10", var(--sans); font-weight: 800; font-size: 22px; border: 3px double #000; padding: 4px 14px; background: #fff; }
.jcuerda { height: 4px; background: repeating-linear-gradient(90deg, #000 0 8px, #fff 8px 10px); border-top: 1px solid #000; border-bottom: 1px solid #000; }
.jnudo { width: 14px; height: 40px; background: #000; z-index: 3; }
.jequipo { width: 44px; height: 44px; border: 2px solid #000; background: #fff; display: grid; place-items: center; font-weight: 800; font-size: 13px; }
.jequipo.jtu { background: #000; color: #fff; }
.jfrasebl { font-size: 16px !important; }
.jpluma { width: 40px; height: 12px; background: #000; clip-path: polygon(0 50%, 22% 0, 100% 18%, 78% 50%, 100% 82%, 22% 100%); z-index: 4; transform-origin: 50% 50%; }
.jdiana { width: 84px; text-align: center; border: 2px solid #000; background: #fff; padding: 7px 2px; font-weight: 700; font-size: 15px; z-index: 2; transition: transform .5s ease-in, opacity .5s; }
.jdiana.jcorr { background: #000; color: #fff; } .jdiana.jcae2 { opacity: 0; }
.jrepisa { height: 4px; background: #000; } .jpilar { width: 8px; background: repeating-linear-gradient(#000 0 6px, #fff 6px 8px); border-left: 1px solid #000; border-right: 1px solid #000; }
.jleccion { white-space: normal !important; left: 6px !important; right: 6px; font-size: 13px; line-height: 1.3; font-weight: 600; border-bottom: 1px solid #000; background: #fff; padding: 4px 6px; pointer-events: none; z-index: 1; }
.jleccion b { font-family: "P10", var(--sans); font-size: 15px; }
.jviento { font-size: 13px; font-weight: 700; border-bottom: 1px solid #000; }
`;

// Mayúsculas y minúsculas: [bien, mal, por qué].
const MAYUS = [
  ["el lunes", "el Lunes", "Los días de la semana se escriben con minúscula."],
  ["el viernes", "el Viernes", "Los días de la semana se escriben con minúscula."],
  ["en enero", "en Enero", "Los meses se escriben con minúscula."],
  ["en diciembre", "en Diciembre", "Los meses se escriben con minúscula."],
  ["en primavera", "en Primavera", "Las estaciones se escriben con minúscula."],
  ["en otoño", "en Otoño", "Las estaciones se escriben con minúscula."],
  ["habla español", "habla Español", "Los nombres de las lenguas se escriben con minúscula."],
  ["estudia inglés", "estudia Inglés", "Los nombres de las lenguas se escriben con minúscula."],
  ["es mexicana", "es Mexicana", "Los gentilicios se escriben con minúscula."],
  ["es madrileño", "es Madrileño", "Los gentilicios se escriben con minúscula."],
  ["vive en México", "vive en méxico", "Los nombres propios de países llevan mayúscula inicial."],
  ["vive en España", "vive en españa", "Los nombres propios de países llevan mayúscula inicial."],
  ["el río Ebro", "el Río Ebro", "En los nombres geográficos, la palabra genérica (río, mar, calle) va con minúscula."],
  ["el mar Caribe", "el Mar Caribe", "En los nombres geográficos, la palabra genérica (río, mar, calle) va con minúscula."],
  ["el océano Pacífico", "el Océano Pacífico", "En los nombres geográficos, la palabra genérica (océano, mar, río) va con minúscula."],
  ["la calle Mayor", "la Calle Mayor", "En las direcciones, la palabra genérica (calle, plaza, avenida) va con minúscula."],
  ["los Andes", "los andes", "Los nombres propios de cordilleras llevan mayúscula inicial."],
  ["el papa", "el Papa", "Los cargos y títulos (papa, rey, presidenta) se escriben con minúscula."],
  ["el rey", "el Rey", "Los cargos y títulos (papa, rey, presidenta) se escriben con minúscula."],
  ["la presidenta", "la Presidenta", "Los cargos y títulos se escriben con minúscula."],
  ["la ministra", "la Ministra", "Los cargos y títulos se escriben con minúscula."],
  ["el doctor Ruiz", "el Doctor Ruiz", "Los tratamientos escritos con todas sus letras van con minúscula."],
  ["doña Ana", "Doña Ana", "Los tratamientos (don, doña, señor) van con minúscula."],
  ["el señor López", "el Señor López", "Los tratamientos (don, doña, señor) van con minúscula."],
  ["el Sr. López", "el sr. López", "Las abreviaturas de los tratamientos sí llevan mayúscula: Sr., Sra., D., Dra., Ud."],
  ["la Dra. Ruiz", "la dra. Ruiz", "Las abreviaturas de los tratamientos sí llevan mayúscula: Sr., Sra., D., Dra., Ud."],
  ["en Navidad", "en navidad", "Los nombres de las festividades llevan mayúscula."],
  ["en Semana Santa", "en semana santa", "Los nombres de las festividades llevan mayúscula en todas sus palabras significativas."],
  ["en Año Nuevo", "en año nuevo", "Los nombres de las festividades llevan mayúscula en todas sus palabras significativas."],
  ["el budismo", "el Budismo", "Los nombres de las religiones se escriben con minúscula."],
  ["rumbo al norte", "rumbo al Norte", "Los puntos cardinales se escriben con minúscula."],
  ["cien euros", "cien Euros", "Los nombres de las monedas se escriben con minúscula."],
  ["diez dólares", "diez Dólares", "Los nombres de las monedas se escriben con minúscula."],
  ["3 de mayo", "3 de Mayo", "En las fechas, el mes va con minúscula."],
];

// La coma: [frase con | en el sitio dudoso, ¿lleva coma?, por qué]. Solo casos sin discusión.
const COMAS2 = [
  ["Hola| Ana.", true, "El vocativo (la persona a la que hablas) se separa siempre con coma: «Hola, Ana»."],
  ["Gracias| Luis.", true, "El vocativo se separa siempre con coma: «Gracias, Luis»."],
  ["Feliz cumpleaños| mamá.", true, "El vocativo se separa siempre con coma: «Feliz cumpleaños, mamá»."],
  ["Ana| ven aquí.", true, "El vocativo se separa con coma también al principio: «Ana, ven aquí»."],
  ["Tú| cállate.", true, "Aquí «tú» es vocativo (llamas a alguien): lleva coma."],
  ["¡Vamos| equipo!", true, "El vocativo se separa siempre con coma: «¡Vamos, equipo!»."],
  ["Mi hermano| vive en Lima.", false, "Nunca se pone coma entre el sujeto y el verbo."],
  ["El perro del vecino| ladra mucho.", false, "Nunca se pone coma entre el sujeto y el verbo, aunque el sujeto sea largo."],
  ["Quien bien te quiere| te hará llorar.", false, "«Quien bien te quiere» es el sujeto: entre sujeto y verbo no va coma."],
  ["Los que estudian| aprueban.", false, "Nunca se pone coma entre el sujeto y el verbo."],
  ["Compré pan| leche y huevos.", true, "Los elementos de una enumeración se separan con coma."],
  ["Era alto| moreno y simpático.", true, "Los elementos de una enumeración se separan con coma."],
  ["Compré pan, leche| y huevos.", false, "En una enumeración simple no se pone coma delante de la «y» final."],
  ["Si llueve| nos quedamos.", true, "Cuando la condición va delante, se separa con coma."],
  ["Nos quedamos| si llueve.", false, "Cuando la condición va detrás, normalmente no lleva coma."],
  ["Cuando llegues| llámame.", true, "La subordinada que va delante de la oración principal se separa con coma."],
  ["Llámame| cuando llegues.", false, "Cuando la subordinada va detrás, normalmente no lleva coma."],
  ["Es caro| pero merece la pena.", true, "Delante de «pero» se escribe coma."],
  ["No vino| así que empezamos.", true, "Delante de «así que» se escribe coma."],
  ["Sin embargo| no vino.", true, "Los conectores como «sin embargo», «además» o «es decir» se separan con coma."],
  ["Además| hace frío.", true, "Los conectores como «sin embargo», «además» o «es decir» se separan con coma."],
  ["Es decir| mañana no hay clase.", true, "Los conectores como «sin embargo», «además» o «es decir» se separan con coma."],
  ["Dijo| que vendría.", false, "Nunca se pone coma entre el verbo y su complemento directo."],
  ["Quiero| un café.", false, "Nunca se pone coma entre el verbo y su complemento directo."],
  ["No| gracias.", true, "Tras el «sí» o el «no» de una respuesta se escribe coma: «No, gracias»."],
  ["Sí| quiero.", true, "Tras el «sí» o el «no» de una respuesta se escribe coma: «Sí, quiero»."],
  ["Ni tú| ni yo.", false, "Los elementos unidos por «ni… ni» no se separan con coma."],
  ["Bueno| ya está.", true, "Las palabras con que se arranca a hablar («bueno», «bien», «pues») se separan con coma."],
  ["Lima| capital del Perú, es enorme.", true, "Las aclaraciones (incisos) van entre comas."],
  ["Tengo hambre| sueño y frío.", true, "Los elementos de una enumeración se separan con coma."],
];

const MONOS = [
  ["fue", "«Fue» es monosílabo: los monosílabos no llevan tilde."], ["fui", "«Fui» es monosílabo: los monosílabos no llevan tilde."],
  ["dio", "«Dio» es monosílabo: los monosílabos no llevan tilde."], ["vio", "«Vio» es monosílabo: los monosílabos no llevan tilde."],
  ["fe", "«Fe» es monosílabo: los monosílabos no llevan tilde."], ["ti", "«Ti» nunca lleva tilde: es monosílabo y no hay otro «ti» del que distinguirlo."],
  ["pie", "«Pie» es monosílabo: los monosílabos no llevan tilde."], ["bien", "«Bien» es monosílabo: los monosílabos no llevan tilde."],
  ["guion", "Desde la Ortografía de 2010, «guion» se considera monosílabo a efectos de escritura y va sin tilde."],
  ["truhan", "Desde la Ortografía de 2010, «truhan» se considera monosílabo a efectos de escritura y va sin tilde."],
  ["seis", "«Seis» es monosílabo: los monosílabos no llevan tilde."], ["dios", "«Dios» es monosílabo: los monosílabos no llevan tilde."],
];
const NOMBRES = ["Ana", "Leo", "Marta", "Dani", "Lucía", "Hugo", "Sofía", "Mateo", "Valeria", "Nico", "Camila", "Santi"];

export function juegos2(K) {
  const { banco, reglaLarga, bm, par, tp, fr, regla, llena, xTipo, fBM, fFr, sinTildeMarcada, sonido, swipe, rnd, pick, shuffle, clamp, escH, TIPOS3, PLURAL } = K;
  if (typeof document !== "undefined" && !document.getElementById("j2css")) { const st = document.createElement("style"); st.id = "j2css"; st.textContent = CSS; document.head.appendChild(st); }

  const corta = (fam, max = 9) => { let d = bm(fam); for (let q = 0; q < 20 && d.txt.length > max; q++) d = bm(fam); return d; };
  // Una bien escrita y dos mal escritas (de dos palabras distintas).
  const trio = () => { const p = par(); let q = par(); for (let k = 0; k < 20 && (q.w === p.w || q.alt === p.alt); k++) q = par(); return shuffle([{ t: p.w, bien: true, p }, { t: p.alt, bien: false, p }, { t: q.alt, bien: false, p: q }]); };
  // Frase de dos opciones (tú/tu, a ver/haber…), corta.
  const frase2 = (max = 60, maxOp = 99) => { let f = null; for (let k = 0; k < 300; k++) { f = fr([""]); if (f.o.length === 2 && f.q.length <= max && f.o[0] && f.o[1] && f.o.every((o) => o.length <= maxOp)) return f; } return f; };
  // Frase en fichas tocables; con falta (la opción equivocada) o sin ella.
  const fraseTok = (max, pMal = 0.55) => {
    const f = frase2(max), mal = Math.random() < pMal, i = mal ? 1 - f.a : f.a;
    let [a, b] = f.q.split("___"); const pre = a.match(/(\S*)$/)[1], post = b.match(/^(\S*)/)[1];
    a = a.slice(0, a.length - pre.length); b = b.slice(post.length);
    const pal = (t) => t.trim().split(/\s+/).filter(Boolean).map((t) => `<button data-k="0">${escH(t)}</button>`).join(" ");
    const html = `${pal(a)} ${escH(pre)}<button data-k="1">${escH(f.o[i])}</button>${escH(post)} ${pal(b)}`;
    return { f, mal, i, html };
  };
  const dorar = (s) => { s.classList.add("jdor"); s.oro = true; };

  return [
    // ====================================================================== VERSIONES 2
    {
      id: "marcianos2", v2: "marcianos", nuevo: 2, n: "Marcianos 2", mec: "Oleadas por reglas, con escudos", tema: "Bien o mal escrita, regla a regla",
      desc: "Los marcianos vuelven, pero ahora cada oleada es de una regla (la hache, b y v, g y j, las tildes…) y te lo avisa antes. Tienes dos escudos que paran bombas, un marciano de doble borde que vale triple, tres puntos extra si limpias la oleada sin fallar y recuperas una vida cada tres oleadas (hasta tres). La nave enseña las vidas que te quedan: grande con tres, mediana con dos y pequeña con una.",
      ej: "«Oleada 2, b y v»: bajan «habrir», «volver», «tubo», «bever»… disparas a «habrir» y a «bever».",
      run(G) {
        const { W, H } = G, CY = H - 34; let ola = [], fx = 0, fy = 36, dir = 1, balas = [], bombas = [], n = 0, cx = W / 2, tx = W / 2, accB = 0, pausa = 0, f0 = 0, v0 = 0;
        const FAMS = [["H", "la hache"], ["BV", "b y v"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"], ["LET", "c, z, s y x"]];
        const canon = G.spr("", "jcanon jcanon-m", cx - 16, CY); const suelo = G.spr("", "jlinea-h", 0, H - 4); suelo.style.width = W + "px";
        const escudos = [W * 0.22, W * 0.78].map((x) => { const s = G.spr("", "jescudo", x - 32, CY - 44); s.hp = 3; return s; });
        G.ctl.innerHTML = "";
        const dispara = (obj) => { const b = G.spr("", "jbala", cx - 3, CY - 8); b.obj = obj; balas.push(b); sonido(480, 0.04, "square"); };
        const oleada = () => {
          ola.forEach((o) => o.s.remove()); ola = []; fx = 0; fy = 36; dir = 1; n++;
          const [fam, nom] = FAMS[(n - 1) % FAMS.length];
          const cols = 3, filas = Math.min(5, 2 + Math.floor((n - 1) / 2)), cw = W / cols;
          for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
            const d = corta(fam); const s = G.spr(d.txt, "jmarciano"); s.ox = c * cw + (cw - s.w) / 2; s.oy = f * 42;
            const o = { s, d }; ola.push(o);
            s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (o.tocada || G.acabado || pausa > 0) return; o.tocada = true; s.classList.add("japuntado"); tx = clamp(s.x + s.w / 2, 16, W - 16); dispara(o); });
          }
          const malas = ola.filter((o) => !o.d.bien); if (!malas.length) { n--; return oleada(); }
          const oro = pick(malas); oro.oro = true; oro.s.classList.add("jdor");
          const ancho = () => Math.max(...ola.map((o) => o.s.ox + o.s.w)) - Math.min(...ola.map((o) => o.s.ox));
          if (ancho() > W - 30) ola.forEach((o, i) => { o.s.style.fontSize = "13px"; o.s.style.padding = "5px 6px 7px"; o.s.w = o.s.offsetWidth; o.s.ox = (i % cols) * cw + (cw - o.s.w) / 2; });
          const izq = Math.min(...ola.map((o) => o.s.ox)); const margen = Math.max(4, (W - ancho()) / 2); ola.forEach((o) => (o.s.ox += margen - izq));
          if (n > 1 && (n - 1) % 3 === 0 && G.vidas < 3) { G.vidas++; G.hud(); G.texto("Vida extra", W / 2 - 44, H / 2); }
          f0 = G.fallos.length; v0 = G.vidas;
          pausa = 1.3; G.texto(`Oleada ${n}`, W / 2 - 40, H / 2 - 40, "jtgrande"); G.regla(`Oleada ${n}, ${nom}: dispara a los mal escritos`);
        };
        G.z.addEventListener("pointerdown", (e) => { tx = clamp(G.xy(e).x, 16, W - 16); });
        G.teclas({ ArrowLeft: () => (tx = clamp(cx - 50, 16, W - 16)), ArrowRight: () => (tx = clamp(cx + 50, 16, W - 16)) });
        oleada();
        G.loop((dt) => {
          const dx = tx - cx; cx += Math.sign(dx) * Math.min(Math.abs(dx), 420 * dt); const cw = G.vidas >= 3 ? 48 : G.vidas === 2 ? 32 : 20; if (canon.cw !== cw) { canon.cw = cw; canon.style.width = cw + "px"; canon.style.height = Math.round(cw * 0.69) + "px"; } G.mueve(canon, cx - cw / 2, CY + 22 - Math.round(cw * 0.69));
          if (pausa > 0) { pausa -= dt; ola.forEach((o) => G.mueve(o.s, o.s.ox + fx, o.s.oy + fy - pausa * 60)); return; }
          const v = (30 + n * 6) * G.vel() * 0.8; fx += dir * v * dt;
          const min = Math.min(...ola.map((o) => o.s.ox + fx)), max = Math.max(...ola.map((o) => o.s.ox + fx + o.s.w));
          if ((min < 2 && dir < 0) || (max > W - 2 && dir > 0)) { dir = -dir; fy += 8 + n * 2; }
          ola.forEach((o, i) => { G.mueve(o.s, o.s.ox + fx, o.s.oy + fy); o.s.classList.toggle("jpaso", Math.floor(G.t * 2) % 2 === i % 2); });
          accB += dt;
          if (accB > Math.max(0.7, 2.4 - n * 0.2) && ola.length) { accB = 0; const o = pick(ola); bombas.push(G.spr("", "jbomba-m", o.s.x + o.s.w / 2 - 3, o.s.y + o.s.h)); }
          for (const b of bombas.slice()) {
            G.mueve(b, b.x, b.y + (150 + n * 12) * dt);
            const quitaB = () => { bombas.splice(bombas.indexOf(b), 1); b.remove(); };
            const es = escudos.find((s) => s.hp > 0 && b.y + 12 > s.y && b.y < s.y + 10 && b.x > s.x - 4 && b.x < s.x + 64);
            if (es) { quitaB(); es.hp--; es.className = "jsp jescudo jhp" + es.hp; if (es.hp <= 0) es.remove(); sonido(220, 0.05, "square"); }
            else if (b.y > CY - 6 && b.y < CY + 20 && Math.abs(b.x + 3 - cx) < (canon.cw || 32) / 2 + 4) { quitaB(); G.golpe(cx - 20, CY - 30, "¡Tocado!"); canon.classList.add("jtocado"); setTimeout(() => canon.classList.remove("jtocado"), 500); }
            else if (b.y > H) quitaB();
          }
          for (const b of balas.slice()) {
            const o = b.obj, ox = o.s.x + o.s.w / 2, oy = o.s.y + o.s.h / 2, ddx = ox - b.x, ddy = oy - b.y, L = Math.hypot(ddx, ddy), paso = 820 * dt;
            if (L > paso && !o.s.quitado && o.s.isConnected) { G.mueve(b, b.x + (ddx / L) * paso, b.y + (ddy / L) * paso); continue; }
            b.remove(); balas.splice(balas.indexOf(b), 1); if (!o.s.isConnected || o.s.quitado) continue;
            ola.splice(ola.indexOf(o), 1);
            if (!o.d.bien) { G.bien(o.oro ? 3 : 1, o.s.x, o.s.y); G.quita(o.s, "jpum"); } else { G.mal(fBM(o.d), o.s.x, o.s.y); G.quita(o.s, "jmalq"); }
          }
          if (G.acabado) return;
          if (!ola.some((o) => !o.d.bien)) {
            const salv = ola.length; if (salv) { G.bien(salv, W / 2, 80); G.texto(`${salv} ${salv === 1 ? "salvada" : "salvadas"}`, W / 2 - 40, 110); }
            if (G.fallos.length === f0 && G.vidas >= v0) { G.puntos += 3; G.texto("Oleada perfecta: +3", W / 2 - 80, 150); G.hud(); }
            G.nivel++; bombas.forEach((b) => b.remove()); bombas = []; oleada(); return;
          }
          if (Math.max(...ola.map((o) => o.s.y + o.s.h)) > CY - 50) { ola.filter((o) => !o.d.bien).slice(0, 2).forEach((o) => G.fallos.push(fBM(o.d))); G.golpe(W / 2 - 50, H / 2, "¡Invasión!"); n--; if (!G.acabado) oleada(); }
        });
      },
    },
    {
      id: "tildesling2", v2: "tildesling", nuevo: 2, n: "Tirachinas de la tilde 2", mec: "Tirachinas con viento", tema: "Dónde va la tilde", vidas: 5,
      desc: "El tirachinas de la tilde, ahora con viento: a partir de la cuarta palabra sopla hacia un lado y desvía el tiro (la línea de puntos ya lo tiene en cuenta). Tres dianas seguidas te devuelven una vida, y si aciertas a la primera sin fallar ninguna antes, cada tilde vale un punto más.",
      ej: "«camion» (subrayado «mion»), viento hacia la derecha: apuntas un poco a la izquierda y la tilde cae en la o: camión.",
      run(G) {
        const { W, H } = G, ox = W / 2, oy = H - 150, g = 900, Kf = 9, WY = 78;
        G.spr("", "jposte", ox - 34, oy); G.spr("", "jposte", ox + 30, oy);
        const goma = G.spr("", "jgoma", 0, 0); const pal = G.spr("", "jpalabra-t", 0, WY); const info = G.spr("Sin viento", "jviento", 8, 8);
        let d, ti, proj, vuela = false, vx = 0, vy = 0, p0 = null, puntos = [], wx = 0, wv = 50, viento = 0, hechas = 0, seguidas = 0;
        const carga = () => { if (proj) proj.remove(); proj = G.spr("´", "jtilde", ox - 14, oy - 20); vuela = false; };
        const ronda = () => {
          d = Math.random() < 0.82 ? (() => { for (let k = 0; k < 50; k++) { const x = tp(); if (x.a.conTilde) return x; } return tp("esdrújula"); })() : (() => { for (let k = 0; k < 50; k++) { const x = tp(pick(["llana", "aguda"])); if (!x.a.conTilde) return x; } return tp(); })();
          ti = [...d.w].findIndex((c) => "áéíóú".includes(c));
          let pos = 0; const ton = new Set(); d.a.silabas.forEach((sil, i) => { for (const _ of sil) { if (i === d.a.tonica) ton.add(pos); pos++; } });
          pal.innerHTML = [...d.w].map((c, i) => `<span data-i="${i}" class="${ton.has(i) ? "jton" : ""}">${escH(quitarTildes(c))}</span>`).join(""); pal.w = pal.offsetWidth; wx = W / 2 - pal.w / 2; G.mueve(pal, wx, WY);
          hechas++;
          viento = hechas < 4 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (60 + rnd(3) * 50 + Math.min(G.nivel, 4) * 15);
          info.textContent = !viento ? "Sin viento" : `Viento ${Math.abs(viento) > 130 ? "fuerte" : Math.abs(viento) > 80 ? "medio" : "flojo"} hacia la ${viento > 0 ? "derecha" : "izquierda"}`;
          carga();
        };
        const dibujaGoma = (x, y) => { goma.style.width = Math.hypot(x - ox, y - oy) + "px"; goma.rot = (Math.atan2(y - oy, x - ox) * 180) / Math.PI; G.mueve(goma, ox, oy); };
        const borra = () => { puntos.forEach((p) => p.remove()); puntos = []; };
        G.z.addEventListener("pointerdown", (e) => { if (vuela || G.acabado || !proj) return; p0 = G.xy(e); try { G.z.setPointerCapture(e.pointerId); } catch {} });
        G.z.addEventListener("pointermove", (e) => {
          if (!p0 || !proj) return; const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
          G.mueve(proj, ox + dx - 14, oy + dy - 20); dibujaGoma(ox + dx, oy + dy); borra();
          for (let k = 1; k <= 10; k++) { const t = k * 0.06; puntos.push(G.spr("", "jpunto", ox - dx * Kf * t + (viento * t * t) / 2, oy - dy * Kf * t + (g * t * t) / 2)); }
        });
        G.z.addEventListener("pointerup", (e) => {
          if (!p0 || !proj) return (p0 = null); const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); p0 = null; borra(); goma.style.width = "0px";
          if (L < 18) { G.mueve(proj, ox - 14, oy - 20); return; } if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
          vx = -dx * Kf; vy = -dy * Kf; vuela = true; sonido(300, 0.08);
        });
        const acierto = (n, x) => {
          seguidas++; G.bien(n + (seguidas > 3 ? 1 : 0), x, WY - 10); pal.classList.add("jok"); setTimeout(() => pal.classList.remove("jok"), 300);
          if (seguidas % 3 === 0 && G.vidas < 5) { G.vidas++; G.hud(); G.texto("Vida recuperada", W / 2 - 60, WY + 60); }
        };
        const juzga = (k) => {
          const spans = pal.querySelectorAll("span"); if (k >= 0) spans[k].classList.add("jsel");
          if (k === ti && k >= 0) { acierto(2, wx + spans[k].offsetLeft); pal.innerHTML = escH(d.w); }
          else { seguidas = 0; const base = quitarTildes(d.w); G.mal({ m: k >= 0 ? base.slice(0, k) + ({ a: "á", e: "é", i: "í", o: "ó", u: "ú" }[base[k]] || base[k]) + base.slice(k + 1) : "", b: d.w, p: k === -2 ? `El tiro no cayó sobre ninguna letra. ${explicarTilde(d.w)}` : explicarTilde(d.w) }, wx, WY + 20); }
          if (proj) G.quita(proj); proj = null; vuela = false; if (!G.acabado) G.tras(650, ronda);
        };
        G.botones(["No lleva tilde"], () => { if (vuela || G.acabado || !proj) return; if (ti < 0) { acierto(1, W / 2); if (proj) G.quita(proj); proj = null; G.tras(500, ronda); } else juzga(-1); });
        G.regla("Tensa la goma, cuenta con el viento y lanza la tilde"); ronda();
        G.loop((dt) => {
          if (G.nivel >= 2 && !vuela) { wx += wv * G.vel() * dt; if (wx < 0 || wx > W - pal.w) { wv = -wv; wx = clamp(wx, 0, W - pal.w); } G.mueve(pal, wx, WY); }
          if (!vuela || !proj) return;
          const py = proj.y + 20; vy += g * dt; vx += viento * dt; G.mueve(proj, proj.x + vx * dt, proj.y + vy * dt); const ny = proj.y + 20, cx = proj.x + 14;
          const banda = WY + pal.offsetHeight / 2;
          if ((py > banda && ny <= banda) || (vy > 0 && py < banda && ny >= banda)) {
            const spans = [...pal.querySelectorAll("span")]; const k = spans.findIndex((s) => cx >= wx + s.offsetLeft - 2 && cx <= wx + s.offsetLeft + s.offsetWidth + 2);
            if (k >= 0 || ny <= banda) return juzga(k >= 0 ? k : -2);
          }
          if (ny > H + 40 || cx < -60 || cx > W + 60) juzga(-2);
        });
      },
    },
    {
      id: "pluma", v2: "tildesling", nuevo: 2, n: "La pluma", mec: "Tirachinas en arco que corrige palabras", tema: "Bien o mal escrita, con su regla",
      desc: "Un tirachinas de los de apuntar en arco, pero lo que lanzas es una pluma de escribir. En las repisas hay tres palabras de una misma regla: derriba con la pluma las que están mal escritas y deja en pie las que están bien. Cuando aciertas, la pluma corrige la palabra y arriba aparece la regla que explica por qué. Tienes cuatro plumas por ronda y cada pluma que te sobra es un punto extra.",
      ej: "Regla de la hache: en las repisas, «aver», «hacer» y «hoja». Lanzas la pluma a «aver», que se corrige en «haber», y lees la regla.",
      run(G) {
        const { W, H } = G, ox = Math.max(44, W * 0.12), oy = H - 110, g = 900, Kf = 7.2, SUE = H - 6;
        const FAMS = [["H", "la hache"], ["BV", "b y v"], ["ACE", "las tildes"], ["GJ", "g y j"], ["LLY", "ll e y"], ["LET", "c, z, s y x"]];
        G.spr("", "jposte", ox - 14, oy); G.spr("", "jposte", ox + 10, oy); const suelo = G.spr("", "jlinea-h", 0, SUE); suelo.style.width = W + "px";
        const goma = G.spr("", "jgoma", 0, 0); const leccion = G.spr("", "jleccion", 6, 6, true); leccion.style.width = W - 26 + "px";
        const cont = G.spr("", "jinfo", 8, H - 30);
        let proj = null, vuela = false, vx = 0, vy = 0, p0 = null, puntos = [], dianas = [], deco = [], plumas = 0, ronda = 0, espera = false;
        const lec = (html) => { leccion.innerHTML = html; };
        const porque = (c) => { const l = reglaLarga(c); return l && l.length <= 190 ? l : regla(c); };
        const carga = () => { if (proj) proj.remove(); proj = null; vuela = false; cont.textContent = `Plumas: ${plumas}`; if (plumas > 0) { proj = G.spr("", "jpluma", ox - 20, oy - 12); proj.rot = -25; G.mueve(proj, ox - 20, oy - 12); } };
        const nuevaRonda = () => {
          dianas.forEach((d) => d.s.remove()); deco.forEach((s) => s.remove()); dianas = []; deco = []; ronda++; espera = false;
          const [fam, nom] = FAMS[(ronda - 1) % FAMS.length]; let ds;
          for (let k = 0; k < 40; k++) { ds = [0, 1, 2].map(() => corta(fam, 8)); const m = ds.filter((d) => !d.bien).length; if (m >= 1 && m <= 2 && new Set(ds.map((d) => d.w)).size === 3) break; }
          const alturas = shuffle([0.2, 0.42, 0.62]);
          ds.forEach((d, i) => {
            const cx = W * (0.4 + i * 0.215), top = SUE - H * alturas[i];
            const pil = G.spr("", "jpilar", cx - 4, top); pil.style.height = SUE - top + "px"; const rw = W < 420 ? 78 : 88; const rep = G.spr("", "jrepisa", cx - rw / 2, top); rep.style.width = rw + "px"; deco.push(pil, rep);
            const s = G.spr(d.txt, "jdiana"); if (W < 420) { s.style.width = "74px"; s.style.fontSize = "13px"; } s.w = s.offsetWidth; s.h = s.offsetHeight; G.mueve(s, cx - s.w / 2, top - s.h);
            dianas.push({ s, d, pil: { x: cx - 4, y: top, w: 8, h: SUE - top } });
          });
          plumas = 4; carga(); G.regla(`Ronda ${ronda}, ${nom}: derriba las mal escritas`);
          lec(`Tres palabras de ${escH(nom)}. Lanza la pluma solo a las que están mal escritas.`);
        };
        const pendientes = () => dianas.filter((o) => !o.hecho && !o.d.bien);
        const cierra = () => {
          if (G.acabado || espera) return; const pen = pendientes();
          if (!pen.length) { espera = true; if (plumas > 0) { G.puntos += plumas; G.hud(); G.texto(`+${plumas} por plumas sin usar`, W / 2 - 80, H / 2); } G.nivel++; G.tras(1700, nuevaRonda); }
          else if (plumas <= 0) { espera = true; const o = pen[0]; lec(`Te quedaste sin plumas. <b>${escH(o.d.txt)}</b> se escribe <b>${escH(o.d.w)}</b>. ${escH(porque(o.d.c))}`); o.s.textContent = o.d.w; o.s.classList.add("jcorr"); G.mal(fBM(o.d), o.s.x, o.s.y - 20); if (!G.acabado) G.tras(2600, nuevaRonda); }
          else carga();
        };
        const dibujaGoma = (x, y) => { goma.style.width = Math.hypot(x - ox, y - oy) + "px"; goma.rot = (Math.atan2(y - oy, x - ox) * 180) / Math.PI; G.mueve(goma, ox, oy); };
        const borra = () => { puntos.forEach((p) => p.remove()); puntos = []; };
        G.z.addEventListener("pointerdown", (e) => { if (vuela || G.acabado || !proj || espera) return; p0 = G.xy(e); try { G.z.setPointerCapture(e.pointerId); } catch {} });
        G.z.addEventListener("pointermove", (e) => {
          if (!p0 || !proj) return; const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
          proj.rot = (Math.atan2(-dy, -dx) * 180) / Math.PI; G.mueve(proj, ox + dx - 20, oy + dy - 6); dibujaGoma(ox + dx, oy + dy); borra();
          for (let k = 1; k <= 12; k++) { const t = k * 0.07; puntos.push(G.spr("", "jpunto", ox - dx * Kf * t, oy - dy * Kf * t + (g * t * t) / 2)); }
        });
        G.z.addEventListener("pointerup", (e) => {
          if (!p0 || !proj) return (p0 = null); const p = G.xy(e); let dx = p.x - p0.x, dy = p.y - p0.y; const L = Math.hypot(dx, dy); p0 = null; borra(); goma.style.width = "0px";
          if (L < 18) { proj.rot = -25; G.mueve(proj, ox - 20, oy - 12); return; } if (L > 100) { dx *= 100 / L; dy *= 100 / L; }
          vx = -dx * Kf; vy = -dy * Kf; vuela = true; plumas--; cont.textContent = `Plumas: ${plumas}`; sonido(300, 0.08);
        });
        G.ctl.innerHTML = ""; nuevaRonda();
        G.loop((dt) => {
          if (!vuela || !proj) return;
          vy += g * dt; proj.rot = (Math.atan2(vy, vx) * 180) / Math.PI; G.mueve(proj, proj.x + vx * dt, proj.y + vy * dt);
          const px = proj.x + 20 + Math.cos((proj.rot * Math.PI) / 180) * 18, py = proj.y + 6 + Math.sin((proj.rot * Math.PI) / 180) * 18;
          const fin = () => { G.quita(proj); proj = null; vuela = false; G.tras(350, cierra); };
          const o = dianas.find((o) => !o.hecho && px >= o.s.x && px <= o.s.x + o.s.w && py >= o.s.y && py <= o.s.y + o.s.h);
          if (o) {
            o.hecho = true; const d = o.d;
            if (!d.bien) {
              G.bien(2, o.s.x, o.s.y - 10); o.s.textContent = d.w; o.s.classList.add("jcorr");
              lec(`<b>${escH(d.txt)}</b> se escribe <b>${escH(d.w)}</b>. ${escH(porque(d.c))}`);
              setTimeout(() => { o.s.classList.add("jcae2"); o.s.style.transform = `translate(${o.s.x + 30}px,${SUE}px) rotate(70deg)`; }, 1300);
            } else { lec(`<b>${escH(d.w)}</b> estaba bien escrita. ${escH(porque(d.c))}`); G.mal(fBM(d), o.s.x, o.s.y - 10); o.s.classList.add("jtenue"); }
            return fin();
          }
          if (dianas.some((o) => px >= o.pil.x && px <= o.pil.x + o.pil.w && py >= o.pil.y) || py > SUE || px > W + 50 || px < -50) { sonido(180, 0.05, "square"); return fin(); }
        });
      },
    },
    {
      id: "cestas2", v2: "cestas", nuevo: 2, n: "Tres cestas 2", mec: "Caída con cestas que cambian de sitio", tema: "Agudas, llanas y esdrújulas",
      desc: "Las tres cestas de siempre, con tres novedades: las palabras de doble borde valen triple, cada diez aciertos seguidos el tiempo se frena cinco segundos, y al subir de nivel las cestas cambian de sitio, así que hay que leer antes de tocar.",
      ej: "Cae «música» con doble borde → cesta «Esdrújula» y sumas tres puntos.",
      run(G) {
        const { W, H } = G; const cae = []; let acc = 9, orden = [0, 1, 2], nivelVisto = 0, lento = 0;
        const nombres = ["Aguda", "Llana", "Esdrújula"];
        const nueva = () => { const d = tp(); const s = G.spr(d.w, "jcae"); if (Math.random() < 0.15) dorar(s); s.w = s.offsetWidth; G.mueve(s, rnd(Math.max(1, W - s.w)), -s.h); cae.push({ s, d }); };
        const pulsa = (i) => {
          if (!cae.length) return; cae.sort((a, b) => b.s.y - a.s.y); const c = cae.shift();
          if (c.d.tipo === TIPOS3[orden[i]]) { G.bien(c.s.oro ? 3 : 1, c.s.x, c.s.y); G.quita(c.s, "jok"); if (G.combo && G.combo % 10 === 0) { lento = 5; G.texto("Tiempo frenado", W / 2 - 60, H / 2); } }
          else { G.mal({ m: "", b: c.d.w, p: xTipo(c.d) }, c.s.x, c.s.y); G.quita(c.s, "jmalq"); }
        };
        const pinta = () => G.botones(orden.map((k) => nombres[k]), pulsa);
        pinta(); G.regla("Toca la cesta de la palabra que va más abajo");
        G.teclas({ "1": () => pulsa(0), "2": () => pulsa(1), "3": () => pulsa(2) });
        G.loop((dt) => {
          if (G.nivel !== nivelVisto) { nivelVisto = G.nivel; orden = shuffle(orden); pinta(); G.regla("¡Las cestas han cambiado de sitio!"); }
          if (lento > 0) lento -= dt; const f = lento > 0 ? 0.45 : 1;
          acc += dt * f; const max = G.nivel >= 2 ? 2 : 1;
          if ((cae.length < max && acc > Math.max(0.7, 2.2 / G.vel())) || !cae.length) { acc = 0; nueva(); }
          const v = (H / Math.max(2.3, 6 / G.vel())) * f;
          for (const c of cae.slice()) {
            G.mueve(c.s, c.s.x, c.s.y + v * dt);
            if (c.s.y > H - c.s.h) { cae.splice(cae.indexOf(c), 1); G.quita(c.s, "jmalq"); G.mal({ m: "", b: c.d.w, p: `Llegó al suelo. ${xTipo(c.d)}` }, c.s.x, H - 30); }
          }
        });
      },
    },
    {
      id: "serpiente2", v2: "serpiente", nuevo: 2, n: "Serpiente 2", mec: "Serpiente sin paredes y con tres palabras", tema: "Bien o mal escrita",
      desc: "La serpiente ya no se choca con los bordes: sale por un lado y entra por el otro. A cambio, ahora hay tres palabras en el tablero y solo una está bien escrita. De vez en cuando aparece un «10» durante unos segundos: si llegas a tiempo, tres puntos extra.",
      ej: "En el tablero: «hechar», «echar» y «llendo». Vas a por «echar» y, de paso, recoges el «10».",
      run(G) {
        const { W, H } = G, C = 9, cel = Math.floor(W / C), F = Math.floor(H / cel);
        let cuerpo, dir, sig, acc = 0, comida = [], segs = [], premio = null, accP = 0;
        const reset = () => { cuerpo = [{ x: 3, y: F - 1 }, { x: 2, y: F - 1 }, { x: 1, y: F - 1 }]; dir = sig = "d"; };
        const ocupada = (x, y) => cuerpo.some((s) => s.x === x && s.y === y);
        const ponComida = () => {
          comida.forEach((c) => c.s.remove()); comida = [];
          const filas = shuffle([...Array(F).keys()].filter((y) => y < F - 1 && y !== cuerpo[0].y)).slice(0, 3);
          trio().forEach((o, k) => {
            const y = filas[k]; let x = rnd(C - 2); for (let q = 0; q < 30 && [0, 1, 2].some((i) => ocupada(x + i, y)); q++) x = rnd(C - 2);
            const s = G.spr(o.t, "jcomida"); s.style.width = cel * 3 - 4 + "px"; s.style.height = cel - 4 + "px"; s.style.fontSize = Math.min(15, ((cel * 3 - 8) / Math.max(4, o.t.length)) * 1.7) + "px";
            G.mueve(s, x * cel + 2, y * cel + 2); comida.push({ x, y, s, ...o });
          });
        };
        const pinta = () => {
          while (segs.length < cuerpo.length) { const s = G.spr("", "jseg"); s.style.width = s.style.height = cel - 2 + "px"; segs.push(s); }
          while (segs.length > cuerpo.length) segs.pop().remove();
          cuerpo.forEach((c, i) => { G.mueve(segs[i], c.x * cel + 1, c.y * cel + 1); segs[i].classList.toggle("jcab", i === 0); });
        };
        const opuesto = { a: "b", b: "a", i: "d", d: "i" };
        const gira = (d) => { if (d && d !== opuesto[dir]) sig = d; };
        swipe(G, (d) => gira(d));
        G.botones(["Izquierda", "Arriba", "Abajo", "Derecha"], (i) => gira(["i", "a", "b", "d"][i]));
        G.teclas({ ArrowLeft: () => gira("i"), ArrowRight: () => gira("d"), ArrowUp: () => gira("a"), ArrowDown: () => gira("b") });
        G.regla("Come la única palabra bien escrita de las tres");
        reset(); ponComida(); pinta();
        G.loop((dt) => {
          accP += dt;
          if (!premio && accP > 12) { accP = 0; let x, y, k = 0; do { x = rnd(C); y = rnd(F); k++; } while (k < 40 && (ocupada(x, y) || comida.some((c) => c.y === y))); const s = G.spr("10", "jmoneda"); s.style.width = s.style.height = cel - 6 + "px"; G.mueve(s, x * cel + 3, y * cel + 3); premio = { x, y, s, t: 7 }; }
          if (premio) { premio.t -= dt; if (premio.t <= 0) { G.quita(premio.s); premio = null; accP = 0; } }
          acc += dt; if (acc < Math.max(0.12, 0.3 / G.vel())) return; acc = 0; dir = sig;
          const h = cuerpo[0], n = { x: (h.x + (dir === "d") - (dir === "i") + C) % C, y: (h.y + (dir === "b") - (dir === "a") + F) % F };
          if (ocupada(n.x, n.y)) { G.golpe(h.x * cel, h.y * cel, "¡Te has mordido!"); reset(); pinta(); return; }
          cuerpo.unshift(n);
          if (premio && premio.x === n.x && premio.y === n.y) { G.puntos += 3; G.hud(); G.texto("+3", n.x * cel, n.y * cel); sonido(990, 0.1); G.quita(premio.s); premio = null; accP = 0; }
          const c = comida.find((c) => c.y === n.y && n.x >= c.x && n.x < c.x + 3);
          if (c) {
            if (c.bien) G.bien(1, n.x * cel, n.y * cel); else { cuerpo.pop(); G.mal({ m: c.t, b: c.p.w, p: regla(c.p.c) }, n.x * cel, n.y * cel); }
            if (!G.acabado) ponComida();
          } else cuerpo.pop();
          pinta();
        });
      },
    },
    {
      id: "carriles2", v2: "carriles", nuevo: 2, n: "Tres carriles 2", mec: "Carrera con monedas y tres palabras", tema: "Bien o mal escrita",
      desc: "La carretera de tres carriles, más viva: entre fila y fila aparecen monedas «10» que suman un punto si pasas por su carril, y desde el segundo nivel el muro desaparece y las filas traen tres palabras, de las que solo una está bien escrita.",
      ej: "Fila: «exibir» | «exhibir» | «hojalá» → te pones en el carril del centro.",
      run(G) {
        const { W, H } = G, LW = W / 3, PY = H - 56; let lane = 1, filas = [], dist = 999, monedas = [], turno = 0;
        const yo = G.spr("", "jyo"); const pon = () => G.mueve(yo, lane * LW + LW / 2 - yo.w / 2, PY);
        for (let i = 1; i < 3; i++) { const l = G.spr("", "jlinea", i * LW - 1, 0); l.style.height = H + "px"; }
        const mueve = (d) => { lane = clamp(lane + d, 0, 2); pon(); };
        G.botones(["Izquierda", "Derecha"], (i) => mueve(i ? 1 : -1));
        swipe(G, (d, p) => mueve(d === "i" ? -1 : d === "d" ? 1 : p.x < W / 2 ? -1 : 1));
        G.teclas({ ArrowLeft: () => mueve(-1), ArrowRight: () => mueve(1) });
        G.regla("Ponte en el carril de la palabra bien escrita"); pon();
        G.loop((dt) => {
          const v = 120 * G.vel(); dist += v * dt;
          if (dist > 105) {
            dist = 0; turno++;
            if (turno % 2) {
              let orden;
              if (G.nivel >= 1) orden = trio().map((o) => ({ t: o.t, b: o.bien, p: o.p })); else { const p = par(); orden = shuffle([{ t: p.w, b: true, p }, { t: p.alt, b: false, p }, { muro: true }]); }
              const els = orden.map((c, i) => { const s = c.muro ? G.spr("", "jmuro") : G.spr(c.t, "jcae"); if (c.muro) s.style.width = LW - 20 + "px"; else if (s.w > LW - 6) s.style.fontSize = Math.max(11, Math.floor((16 * (LW - 6)) / s.w)) + "px"; s.w = s.offsetWidth; s.lx = i * LW + LW / 2 - s.w / 2; G.mueve(s, s.lx, -40); return s; });
              filas.push({ y: -40, orden, els });
            } else if (Math.random() < 0.7) { const l = rnd(3); const s = G.spr("10", "jmoneda", l * LW + LW / 2 - 15, -40); monedas.push({ s, l, y: -40 }); }
          }
          for (const m of monedas.slice()) {
            m.y += v * dt; G.mueve(m.s, m.s.x, m.y);
            if (!m.hecha && m.y + 30 >= PY) { m.hecha = true; if (m.l === lane) { G.puntos++; G.hud(); G.texto("+1", m.s.x, PY - 30); sonido(990, 0.05); G.quita(m.s, "jpum"); } }
            if (m.y > H + 10) { m.s.remove(); monedas.splice(monedas.indexOf(m), 1); }
          }
          for (const f of filas.slice()) {
            f.y += v * dt; f.els.forEach((s) => G.mueve(s, s.lx, f.y));
            if (!f.hecha && f.y + 30 >= PY) {
              f.hecha = true; const c = f.orden[lane];
              if (c.muro) G.golpe(lane * LW + 10, PY - 20, "¡Muro!"); else if (c.b) G.bien(1, lane * LW + 10, PY - 20); else G.mal({ m: c.t, b: c.p.w, p: regla(c.p.c) }, lane * LW + 10, PY - 20);
              f.els.forEach((s, i) => { if (i === lane) G.quita(s, c.b ? "jok" : "jmalq"); });
            }
            if (f.y > H + 10) { f.els.forEach((s) => s.remove()); filas.splice(filas.indexOf(f), 1); }
          }
        });
      },
    },
    {
      id: "vuelo2", v2: "vuelo", nuevo: 2, n: "Vuelo 2", mec: "Pájaro entre columnas, con frases", tema: "Tú o tu, a ver o haber, porque o por qué…",
      desc: "El mismo vuelo, pero ahora cada columna es una frase con un hueco: arriba se lee la frase y en los dos pasos están las dos formas que se confunden (tú o tu, a ver o haber, hecho o echo). Pasa por la que completa bien la frase. El pájaro cae más despacio que antes y los pasos son más anchos.",
      ej: "Frase: «¿Has visto ___ móvil?». Paso de arriba «mí», paso de abajo «mi»: pasas por abajo.",
      run(G) {
        const { W, H } = G, GH = 108, CW = 92, bx = W * 0.2;
        const ave = G.spr("", "jave", bx, H / 2); let vy = 0, empezado = false, cols = [], dist = 300;
        const aleta = () => { if (G.acabado) return; empezado = true; vy = -300; sonido(520, 0.04); };
        G.z.addEventListener("pointerdown", aleta); G.teclas({ " ": aleta, ArrowUp: aleta });
        G.regla("Toca para volar. Lee la frase y pasa por la forma correcta"); G.ctl.innerHTML = "";
        const anuncia = () => { const c = cols.find((c) => !c.hecha); if (c) G.regla(c.f.q.replace("___", "_____")); };
        const columna = () => {
          const f = frase2(62, 10); const y1 = 16 + rnd(Math.max(1, H / 2 - GH - 24)), y2 = H / 2 + 8 + rnd(Math.max(1, H / 2 - GH - 24));
          const ord = shuffle([0, 1]); const huecos = ord.map((i, k) => ({ y: k ? y2 : y1, t: f.o[i], b: i === f.a, i }));
          const x = W + 10; const els = [];
          const solido = (y, h) => { const s = G.spr("", "jcol", x, y); s.style.width = CW + "px"; s.style.height = Math.max(0, h) + "px"; els.push(s); };
          solido(0, y1); solido(y1 + GH, y2 - y1 - GH); solido(y2 + GH, H - y2 - GH);
          huecos.forEach((hq) => { const s = G.spr(hq.t, "jhueco"); s.dx = CW / 2 - s.w / 2; s.dy = GH / 2 - s.h / 2; G.mueve(s, x + s.dx, hq.y + s.dy); s.hy = hq.y; els.push(s); });
          cols.push({ x, huecos, els, f, hecha: false }); anuncia();
        };
        G.loop((dt) => {
          if (!empezado) return;
          vy += 900 * dt; let y = ave.y + vy * dt;
          if (y < 0 || y > H - 22) { G.golpe(bx, clamp(y, 0, H - 40)); y = H / 2; vy = -200; }
          G.mueve(ave, bx, y);
          const vx = 105 * G.vel(); dist += vx * dt; if (dist > 330) { dist = 0; columna(); }
          for (const c of cols.slice()) {
            c.x -= vx * dt; c.els.forEach((s) => G.mueve(s, c.x + (s.dx || 0), s.hy != null ? s.hy + s.dy : s.y));
            const dentro = bx + 22 > c.x && bx < c.x + CW;
            if (dentro && !c.hecha) {
              const hq = c.huecos.find((q) => y > q.y && y + 22 < q.y + GH);
              if (!hq) { c.hecha = true; G.golpe(bx, y); c.els.forEach((s) => s.classList.add("jtenue")); anuncia(); }
              else c.ultimo = hq;
            }
            if (!c.hecha && c.x + CW < bx && c.ultimo) { c.hecha = true; if (c.ultimo.b) G.bien(1, bx, y); else G.mal(fFr(c.f, c.ultimo.i), bx, y); anuncia(); }
            if (c.x < -CW - 80) { c.els.forEach((s) => s.remove()); cols.splice(cols.indexOf(c), 1); }
          }
        });
      },
    },
    {
      id: "globos2", v2: "globos", nuevo: 2, n: "Globos 2", mec: "Globos con órdenes que cambian", tema: "Agudas, llanas, esdrújulas y mal escritas",
      desc: "Los globos suben igual, pero la orden cambia más a menudo y ya no es solo de agudas, llanas o esdrújulas: a veces toca reventar las mal escritas. Los globos pequeños de doble borde suben rápido y valen triple. Al cambiar la orden, los globos que quedaban se van sin penalizar.",
      ej: "Orden «Revienta las mal escritas»: tocas «haver» y «jente»; dejas subir «gente».",
      run(G) {
        const { W, H } = G; let obj = pick(TIPOS3), globos = [], acc = 9, hechos = 0;
        const es = (o) => (obj === "mal" ? !o.d.bien : o.d.tipo === obj);
        const anuncia = () => G.regla(obj === "mal" ? "Revienta solo las mal escritas" : `Revienta solo las ${PLURAL[obj]}`); anuncia(); G.ctl.innerHTML = "";
        const cambia = () => { obj = pick([...TIPOS3, "mal", "mal"].filter((t) => t !== obj)); globos.forEach((o) => G.quita(o.s)); globos = []; acc = 0.4; anuncia(); };
        G.loop((dt) => {
          acc += dt;
          if (acc > Math.max(0.55, 1.3 / G.vel())) {
            acc = 0; const d = obj === "mal" ? corta(null, 10) : Math.random() < 0.45 ? tp(obj) : tp();
            const s = G.spr(obj === "mal" ? d.txt : d.w, "jglobo"); const o = { s, d, f: Math.random() * 6 };
            if (Math.random() < 0.14) { dorar(s); s.style.fontSize = "13px"; s.style.padding = "10px"; s.w = s.offsetWidth; o.rapido = true; }
            o.x0 = rnd(Math.max(1, W - s.w)); G.mueve(s, o.x0, H); globos.push(o);
            s.addEventListener("pointerdown", (e) => {
              e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; globos.splice(globos.indexOf(o), 1);
              if (es(o)) { G.bien(o.rapido ? 3 : 1, s.x, s.y); G.quita(s, "jpum"); hechos++; if (hechos % 6 === 0) cambia(); }
              else { G.mal(obj === "mal" ? fBM(d) : { m: "", b: d.w, p: `${xTipo(d)} Tocaba reventar ${PLURAL[obj]}.` }, s.x, s.y); G.quita(s, "jmalq"); }
            });
          }
          const v = 70 * G.vel();
          for (const o of globos.slice()) {
            o.f += dt * 2; G.mueve(o.s, clamp(o.x0 + Math.sin(o.f) * 14, 0, W - o.s.w), o.s.y - v * (o.rapido ? 1.5 : 1) * dt);
            if (o.s.y < -o.s.h - 20) { globos.splice(globos.indexOf(o), 1); o.s.remove(); if (es(o) && !o.rapido) G.mal(obj === "mal" ? { ...fBM(o.d), p: `Se te escapó. ${regla(o.d.c)}` } : { m: "", b: o.d.w, p: `Se te escapó. ${xTipo(o.d)}` }, o.s.x, 10); }
          }
        });
      },
    },
    {
      id: "topos2", v2: "topos", nuevo: 2, n: "Topos 2", mec: "Topos que cambian de palabra", tema: "Bien o mal escrita",
      desc: "Ahora algunos topos son camaleones: asoman con la palabra bien escrita y, a mitad de camino, la cambian por la mal escrita (o al revés). Cuenta lo que pone cuando lo machacas, y lo que pone cuando se esconde. Los topos de doble borde duran muy poco, siempre están mal escritos y valen triple.",
      ej: "Asoma «absorber»… y de pronto pone «absorver»: ¡zas!",
      run(G) {
        const { W, H } = G, cw = W / 3, ch = H / 3; const hoyos = [];
        for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) { const s = G.spr("", "jagujero", c * cw + 8, f * ch + ch - 22); s.style.width = cw - 16 + "px"; hoyos.push({ x: c * cw, y: f * ch, topo: null }); }
        let acc = 9; G.regla("Machaca las mal escritas. ¡Ojo, algunas cambian!"); G.ctl.innerHTML = "";
        const pon = (t, h) => { t.s.textContent = t.bien ? t.p.w : t.p.alt; t.s.style.fontSize = ""; t.s.w = t.s.offsetWidth; if (t.s.w > cw - 6) { t.s.style.fontSize = "13px"; t.s.w = t.s.offsetWidth; } G.mueve(t.s, h.x + cw / 2 - t.s.w / 2, t.s.y); };
        G.loop((dt) => {
          acc += dt;
          if (acc > Math.max(0.5, 1.1 / G.vel())) {
            acc = 0; const libres = hoyos.filter((h) => !h.topo); if (!libres.length) return; const h = pick(libres);
            let p = par(); for (let k = 0; k < 20 && Math.max(p.w.length, p.alt.length) > 10; k++) p = par();
            const oro = Math.random() < 0.12, cam = !oro && G.aciertos >= 4 && Math.random() < 0.3;
            const s = G.spr("", "jtopo"); const total = (oro ? 0.6 : cam ? 1.5 : 1) * Math.max(0.85, 1.9 / G.vel());
            const t = { s, p, bien: oro ? false : Math.random() < 0.5, vida: total, total, cam, oro }; if (oro) dorar(s);
            G.mueve(s, 0, h.y + ch - 26 - s.h - 6); pon(t, h); h.topo = t;
            s.addEventListener("pointerdown", (e) => {
              e.stopPropagation(); if (t.hecho || G.acabado) return; t.hecho = true; h.topo = null;
              if (!t.bien) { G.bien(oro ? 3 : 1, s.x, s.y); G.quita(s, "jpum"); } else { G.mal({ m: "", b: p.w, p: `Estaba bien escrita. ${regla(p.c)}` }, s.x, s.y); G.quita(s, "jmalq"); }
            });
          }
          for (const h of hoyos) {
            const t = h.topo; if (!t) continue; t.vida -= dt;
            if (t.cam && !t.cambiado && t.vida < t.total * 0.55) { t.cambiado = true; t.bien = !t.bien; pon(t, h); t.s.classList.remove("jtopo"); void t.s.offsetWidth; t.s.classList.add("jtopo"); sonido(380, 0.04, "triangle"); }
            if (t.vida <= 0) { h.topo = null; G.quita(t.s, "jbaja"); if (!t.bien && !t.oro) G.mal({ m: t.p.alt, b: t.p.w, p: `Se escondió sin machacar. ${regla(t.p.c)}` }, t.s.x, t.s.y); }
          }
        });
      },
    },
    {
      id: "diana2", v2: "diana", nuevo: 2, n: "Diana tónica 2", mec: "Tiro al blanco móvil con remate", tema: "Sílaba tónica y tipo de palabra",
      desc: "Como la diana tónica, con remate: después de acertar la sílaba fuerte tienes tres segundos para decir si la palabra es aguda, llana o esdrújula. Si rematas bien, dos puntos más; si rematas mal, es un fallo; si no rematas, no pasa nada.",
      ej: "Cruza «te-lé-fo-no» → tocas «lé» y rematas con «Esdrújula».",
      run(G) {
        const { W, H } = G; let vol = [], acc = 9, pend = null;
        G.regla("Toca la sílaba fuerte y remata con el tipo de palabra");
        const bs = G.botones(["Aguda", "Llana", "Esdrújula"], (i) => {
          if (!pend) return; const d = pend.d; pend = null; apaga(true);
          if (d.tipo === TIPOS3[i]) { G.bien(2, W / 2, H - 40); G.texto("¡Remate!", W / 2 - 30, H - 70); } else G.mal({ m: "", b: d.w, p: xTipo(d) }, W / 2, H - 40);
        });
        const apaga = (v) => bs.forEach((b) => (b.disabled = v)); apaga(true);
        G.loop((dt) => {
          if (pend) { pend.t -= dt; if (pend.t <= 0) { pend = null; apaga(true); G.regla("Toca la sílaba fuerte y remata con el tipo de palabra"); } }
          acc += dt;
          if ((acc > Math.max(1.3, 2.8 / G.vel()) && vol.length < 1 + Math.floor(G.nivel / 2)) || (!vol.length && acc > 0.5)) {
            acc = 0; const d = tp(); const der = Math.random() < 0.5;
            const s = G.spr(d.a.silabas.map((x, i) => `<button data-s="${i}">${escH(x)}</button>`).join(""), "jsilabas", 0, 0, true);
            const o = { s, d, v: (der ? 1 : -1) * (W / Math.max(3.2, 7 / G.vel())) }; G.mueve(s, der ? -s.w : W, 40 + rnd(Math.max(1, H - 120))); vol.push(o);
            s.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("pointerdown", (e) => {
              e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; vol.splice(vol.indexOf(o), 1); b.classList.add("jsel");
              if (+b.dataset.s === d.a.tonica) { G.bien(1, s.x, s.y); G.quita(s, "jok"); pend = { d, t: 3 }; apaga(false); G.regla(`«${d.w}»: ¿aguda, llana o esdrújula?`); }
              else { G.mal({ m: "", b: marcarTonica(d.a), p: `La fuerte de «${d.w}» es «${d.a.silabas[d.a.tonica]}»: ${d.tipo}.` }, s.x, s.y); G.quita(s, "jmalq"); }
            }));
          }
          for (const o of vol.slice()) { G.mueve(o.s, o.s.x + o.v * dt, o.s.y); if (o.s.x > W + 10 || o.s.x < -o.s.w - 10) { vol.splice(vol.indexOf(o), 1); o.s.remove(); G.mal({ m: "", b: marcarTonica(o.d.a), p: `Se fue sin tocar. ${xTipo(o.d)}` }, W / 2, o.s.y); } }
        });
      },
    },
    {
      id: "apilar2", v2: "apilar", nuevo: 2, n: "Apilar 2", mec: "Bloques que se apilan y se pueden quitar", tema: "¿Lleva tilde? (con monosílabos trampa)", vidas: 6,
      desc: "Apilar, con segunda oportunidad: cada tres aciertos seguidos se retira uno de los bloques mal puestos, así que una mala racha se puede arreglar. Y hay bloques trampa: monosílabos como «fue», «dio», «vio», «ti» o «guion», que mucha gente tilda y no la llevan.",
      ej: "Cae «FUE» → «No lleva». Cae «ca-MION» → «Lleva tilde».",
      run(G) {
        const { W, H } = G, BH = 34; const pilas = [[], []]; let cae = null, seguidos = 0;
        ["Lleva tilde", "No lleva"].forEach((t, i) => { const s = G.spr(t, "jetq"); G.mueve(s, i ? W - s.w - 6 : 6, 6); });
        const sep = G.spr("", "jlinea", W / 2 - 1, 0); sep.style.height = H + "px";
        const nueva = () => {
          let d, txt;
          if (Math.random() < 0.2) { const [w, x] = pick(MONOS); d = { w, lleva: false, x }; txt = w.toUpperCase(); }
          else { const t = Math.random() < 0.5 ? tp() : tp(pick(["llana", "aguda"])); d = { w: t.w, lleva: t.a.conTilde, x: explicarTilde(t.w) }; txt = sinTildeMarcada(t); }
          const s = G.spr(txt, "jbloque"); G.mueve(s, W / 2 - s.w / 2, 30); cae = { s, d };
        };
        const manda = (i) => {
          if (!cae) return; const c = cae; cae = null; const ok = (i === 0) === c.d.lleva;
          const x = i ? W * 0.75 - c.s.w / 2 : W * 0.25 - c.s.w / 2;
          if (ok) {
            G.bien(1, x, c.s.y); G.mueve(c.s, x, c.s.y); G.quita(c.s, "jok"); seguidos++;
            if (seguidos % 3 === 0 && (pilas[0].length || pilas[1].length)) { const k = pilas[0].length >= pilas[1].length ? 0 : 1; G.quita(pilas[k].pop(), "jpum"); if (G.vidas < 6) { G.vidas++; G.hud(); } G.texto("Bloque retirado", W / 2 - 60, H / 2); }
          } else { seguidos = 0; pilas[i].push(c.s); c.s.style.transition = "transform .2s"; G.mueve(c.s, x, H - pilas[i].length * BH); c.s.classList.add("japilado"); G.mal({ m: "", b: c.d.w, p: c.d.x }, x, H - pilas[i].length * BH - 20); }
          if (!G.acabado) G.tras(250, nueva);
        };
        G.botones(["Lleva tilde", "No lleva"], manda);
        G.z.addEventListener("pointerdown", (e) => manda(G.xy(e).x < W / 2 ? 0 : 1));
        G.teclas({ ArrowLeft: () => manda(0), ArrowRight: () => manda(1) });
        G.regla("Lleva tilde (izquierda) o no lleva (derecha)"); nueva();
        G.loop((dt) => {
          if (!cae) return; G.mueve(cae.s, cae.s.x, cae.s.y + (H / Math.max(2.6, 6.5 / G.vel())) * dt);
          if (cae.s.y > H - Math.max(pilas[0].length, pilas[1].length) * BH - BH) { const c = cae; cae = null; seguidos = 0; G.quita(c.s, "jmalq"); G.mal({ m: "", b: c.d.w, p: `Llegó al suelo. ${c.d.x}` }, c.s.x, H - 40); if (!G.acabado) G.tras(250, nueva); }
        });
      },
    },

    // ====================================================================== JUEGOS NUEVOS
    {
      id: "teletipo", nuevo: 2, n: "Teletipo", mec: "Caza la falta en marcha", tema: "Tú o tu, a ver o haber, hecho o echo… en frases",
      desc: "Por la pantalla pasan frases como en el rótulo de un telediario. Si una palabra está mal, tócala antes de que la frase se vaya. Si la frase está perfecta, déjala pasar. Tocar una palabra que estaba bien también es fallo.",
      ej: "Pasa «Voy haber si llego a tiempo»: tocas «haber». Pasa «Tú sabes más que yo»: la dejas ir.",
      run(G) {
        const { W, H } = G; let lineas = [], acc = 9; const filas = [40, 150, 260, 350];
        G.regla("Toca la palabra mal escrita; si no hay falta, déjala pasar"); G.ctl.innerHTML = "";
        G.loop((dt) => {
          acc += dt; const max = G.nivel >= 3 ? 2 : 1;
          if ((lineas.length < max && acc > 2.2) || (!lineas.length && acc > 0.4)) {
            acc = 0; const q = fraseTok(58); const libres = filas.filter((y) => !lineas.some((l) => l.s.y === y));
            const s = G.spr(q.html, "jtele", W, pick(libres), true); const o = { s, q, v: (W + s.w) / Math.max(4.2, 8.5 / G.vel()) }; lineas.push(o);
            s.querySelectorAll("button").forEach((b) => b.addEventListener("pointerdown", (e) => {
              e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; lineas.splice(lineas.indexOf(o), 1); b.classList.add("jsel");
              const p = G.xy(e);
              if (q.mal && b.dataset.k === "1") { G.bien(2, p.x, s.y); G.quita(s, "jok"); }
              else { G.mal(q.mal ? { ...fFr(q.f, q.i), p: `La falta era «${q.f.o[q.i]}». ${q.f.x}` } : { m: "", b: llena(q.f), p: `No había ninguna falta. ${q.f.x}` }, p.x, s.y); G.quita(s, "jmalq"); }
            }));
          }
          for (const o of lineas.slice()) {
            G.mueve(o.s, o.s.x - o.v * dt, o.s.y);
            if (o.s.x < -o.s.w) { lineas.splice(lineas.indexOf(o), 1); o.s.remove(); if (o.q.mal) G.mal({ ...fFr(o.q.f, o.q.i), p: `Se fue con una falta: «${o.q.f.o[o.q.i]}». ${o.q.f.x}` }, 10, o.s.y); else G.bien(1, 10, o.s.y); }
          }
        });
      },
    },
    {
      id: "chat", nuevo: 2, n: "Chat en directo", mec: "Bandera roja a toda velocidad", tema: "Faltas en mensajes",
      desc: "Un chat de grupo que no para: los mensajes van subiendo. Toca los que tengan una falta antes de que desaparezcan por arriba y deja en paz los que están bien escritos. Es «Bandera roja» en versión arcade.",
      ej: "Marta: «Haber si quedamos el sábado» → lo tocas. Leo: «Yo llevo el postre» → lo dejas.",
      run(G) {
        const { W, H } = G; let msjs = [], ultimo = null;
        G.regla("Toca los mensajes que tienen una falta"); G.ctl.innerHTML = "";
        const nuevo = () => {
          const q = fraseTok(64, 0.5); const mio = Math.random() < 0.25;
          const s = G.spr(`<small>${escH(mio ? "Tú" : pick(NOMBRES))}</small>${escH(llena(q.f, q.i))}`, "jmsj" + (mio ? " jmio" : ""), 0, 0, true);
          s.style.maxWidth = Math.floor(W * 0.8) + "px"; s.w = s.offsetWidth; s.h = s.offsetHeight; G.mueve(s, mio ? W - s.w - 8 : 8, H + 4);
          const o = { s, q }; msjs.push(o); ultimo = o;
          s.addEventListener("pointerdown", (e) => {
            e.stopPropagation(); if (o.hecho || G.acabado) return; o.hecho = true; msjs.splice(msjs.indexOf(o), 1);
            if (q.mal) { G.bien(1, s.x, s.y); G.quita(s, "jok"); } else { G.mal({ m: "", b: llena(q.f), p: `Ese mensaje estaba bien escrito. ${q.f.x}` }, s.x, s.y); G.quita(s, "jmalq"); }
          });
        };
        G.loop((dt) => {
          if (!ultimo || ultimo.s.y + ultimo.s.h < H - 14) nuevo();
          const v = 46 * G.vel();
          for (const o of msjs.slice()) {
            G.mueve(o.s, o.s.x, o.s.y - v * dt);
            if (o.s.y < -o.s.h) { msjs.splice(msjs.indexOf(o), 1); o.s.remove(); if (o.q.mal) G.mal({ ...fFr(o.q.f, o.q.i), p: `Se te pasó: «${o.q.f.o[o.q.i]}». ${o.q.f.x}` }, 10, 10); }
          }
        });
      },
    },
    {
      id: "escalada", nuevo: 2, n: "Escalada", mec: "Trepar mientras sube la tinta", tema: "Bien o mal escrita", vidas: 0, unidad: "metros",
      desc: "Escalas una pared y la tinta sube por debajo. En cada tramo hay dos agarres con dos versiones de una palabra: toca el de la bien escrita y subes; si eliges el malo, resbalas y la tinta se acerca. Cuanto más alto, más deprisa sube. ¿Cuántos metros aguantas?",
      ej: "Agarres «hacer» y «aser»: tocas «hacer» y subes un metro.",
      run(G) {
        const { W, H } = G, YO = H * 0.42; let aire = H - YO - 60, p = null, els = [], bloqueo = 0;
        const yo = G.spr("", "jyo", W / 2 - 20, YO); const tinta = G.spr("", "jtinta", 0, H);
        const marcas = [0, 1, 2, 3].map((i) => { const m = G.spr("", "jpista", 0, i * (H / 4)); m.style.width = W + "px"; return m; });
        G.regla("Toca el agarre de la palabra bien escrita"); G.ctl.innerHTML = "";
        const pon = () => {
          els.forEach((s) => G.quita(s)); p = par(); const ord = shuffle([[p.w, true], [p.alt, false]]);
          els = ord.map(([t, b], i) => {
            const s = G.spr(t, "jagarre"); s.style.width = W / 2 - 24 + "px"; if (t.length > 11) s.style.fontSize = "14px"; s.w = s.offsetWidth; G.mueve(s, i ? W / 2 + 12 : 12, YO - 110);
            s.addEventListener("pointerdown", (e) => {
              e.stopPropagation(); if (G.acabado || bloqueo > 0) return;
              if (b) { G.bien(1, s.x + 20, s.y); aire = Math.min(H - YO - 40, aire + 44); marcas.forEach((m) => G.mueve(m, 0, (m.y + 46) % H)); pon(); }
              else { G.mal({ m: t, b: p.w, p: regla(p.c) }, s.x + 20, s.y); aire -= 46; bloqueo = 0.35; s.classList.add("jtenue"); }
            });
            return s;
          });
        };
        pon();
        G.loop((dt) => {
          if (bloqueo > 0) bloqueo -= dt;
          aire -= (20 + G.nivel * 5) * dt; const top = YO + 34 + Math.max(0, aire);
          tinta.style.height = Math.max(0, H - top) + "px"; G.mueve(tinta, 0, top);
          if (aire <= 0) { G.texto("¡Te alcanzó la tinta!", W / 2 - 90, YO - 40, "jtm"); if (p) G.fallos.push({ m: "", b: p.w, p: `Te quedaste en este agarre. ${regla(p.c)}` }); G.fin(); }
        });
      },
    },
    {
      id: "corredor", nuevo: 2, n: "Corredor", mec: "Correr y saltar", tema: "Bien o mal escrita",
      desc: "Corres sin parar y te llegan arcos con palabras. Si la palabra está bien escrita, pasa por debajo del arco; si está mal escrita, sáltalo (toca la pantalla). Un solo botón y dos decisiones: pasar o saltar.",
      ej: "Llega «bolber»: saltas. Llega «volver»: sigues corriendo.",
      run(G) {
        const { W, H } = G, SY = H - 70, X = W * 0.18; let y = 0, vy = 0, obs = [], dist = 200;
        const suelo = G.spr("", "jlinea-h", 0, SY + 34); suelo.style.width = W + "px"; const yo = G.spr("", "jcorre", X, SY);
        const salta = () => { if (G.acabado || y > 2) return; vy = 520; sonido(520, 0.05); };
        G.z.addEventListener("pointerdown", salta); G.botones(["Saltar"], salta, "jgrandes"); G.teclas({ " ": salta, ArrowUp: salta });
        G.regla("Mal escrita: salta. Bien escrita: pasa por debajo");
        G.loop((dt) => {
          vy -= 1500 * dt; y = Math.max(0, y + vy * dt); if (y === 0 && vy < 0) vy = 0; G.mueve(yo, X, SY - y);
          const v = 150 * G.vel(); dist += v * dt;
          if (dist > 300) { dist = 0; const d = corta(null, 10); const s = G.spr(d.txt, "jarco"); G.mueve(s, W + 10, SY + 34 - s.h); obs.push({ s, d }); }
          for (const o of obs.slice()) {
            G.mueve(o.s, o.s.x - v * dt, o.s.y);
            if (!o.hecho && o.s.x + o.s.w / 2 < X + 13) {
              o.hecho = true; const salto = y > 24;
              if (salto !== o.d.bien) { G.bien(1, X, SY - 60); o.s.classList.add("jtenue"); }
              else { G.mal(o.d.bien ? { m: "", b: o.d.w, p: `Estaba bien escrita: había que pasar por debajo. ${regla(o.d.c)}` } : fBM(o.d), X, SY - 60); G.quita(o.s, "jmalq"); }
            }
            if (o.s.x < -o.s.w - 10) { o.s.remove(); obs.splice(obs.indexOf(o), 1); }
          }
        });
      },
    },
    {
      id: "tunel", nuevo: 2, n: "Túnel de mayúsculas", mec: "Dos puertas que se acercan", tema: "Mayúsculas y minúsculas",
      desc: "Avanzas por un túnel y dos puertas vienen hacia ti, cada vez más grandes: una dice «el lunes» y la otra «el Lunes». Toca la que está bien escrita antes de que te alcancen. Días, meses, idiomas, cargos, ríos y fiestas: lo que casi todo el mundo pone con mayúscula sin que la lleve.",
      ej: "Puertas «en Enero» y «en enero»: tocas «en enero».",
      run(G) {
        const { W, H } = G; let it = null, els = [], t = 0, T = 4, espera = 0;
        G.regla("Toca la puerta bien escrita antes de que te alcance"); G.ctl.innerHTML = "";
        const fin = (ok, s) => {
          if (ok) G.bien(1, W / 2, H / 2); else G.mal({ m: it[1], b: it[0], p: it[2] }, W / 2, H / 2);
          els.forEach((x) => G.quita(x, x === s && ok ? "jok" : "jfuera")); els = []; it = null; espera = 0.35;
        };
        const pon = () => {
          it = pick(MAYUS); t = 0; T = Math.max(1.8, 4.2 / G.vel());
          els = shuffle([[it[0], true], [it[1], false]]).map(([txt, b], i) => {
            const s = G.spr(txt, "jpuerta"); s.style.width = W * 0.42 + "px"; s.w = s.offsetWidth; s.lado = i;
            s.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (!it || G.acabado) return; fin(b, s); });
            return s;
          });
        };
        G.loop((dt) => {
          if (!it) { espera -= dt; if (espera <= 0) pon(); return; }
          t += dt; const k = Math.min(1, t / T), esc = 0.35 + k * 0.75;
          els.forEach((s) => { const cx = W / 2 + (s.lado ? 1 : -1) * (W * 0.08 + k * W * 0.17); s.x = cx - s.w / 2; s.y = H * 0.3 + k * H * 0.22; s.style.transform = `translate(${s.x}px,${s.y}px) scale(${esc})`; });
          if (t >= T) { G.mal({ m: "", b: it[0], p: `No elegiste a tiempo. ${it[2]}` }, W / 2, H / 2); els.forEach((x) => G.quita(x)); els = []; it = null; espera = 0.35; }
        });
      },
    },
    {
      id: "doble", nuevo: 2, n: "Doble o nada", mec: "Bote que se dobla", tema: "Bien o mal escrita", vidas: 0,
      desc: "Sesenta segundos. Cada acierto dobla el bote: 1, 2, 4, 8, 16… hasta 64. Puedes guardarlo en tu marcador cuando quieras y empezar otro, pero si fallas antes de guardar, el bote se pierde entero. ¿Te plantas o arriesgas?",
      ej: "Llevas un bote de 8. Sale «exhuberante»: si aciertas, 16; si fallas, cero. ¿Guardas antes?",
      run(G) {
        const { W, H } = G; let bote = 0, d = null, s = null;
        const cartel = G.spr("Bote: 0", "jbote", 0, 30); const centra = () => { cartel.w = cartel.offsetWidth; G.mueve(cartel, W / 2 - cartel.w / 2, 30); };
        const pinta = () => { cartel.textContent = `Bote: ${bote}`; centra(); };
        const nueva = () => { if (s) G.quita(s); d = corta(null, 12); s = G.spr(d.txt, "jgrande"); G.mueve(s, W / 2 - s.w / 2, H / 2 - 30); };
        G.tiempo(60); G.regla("¿Bien o mal escrita? Guarda el bote antes de fallar"); pinta(); nueva();
        G.botones(["Bien", "Mal", "Guardar"], (i) => {
          if (i === 2) { if (!bote) return; G.puntos += bote; G.texto(`+${bote} guardados`, W / 2 - 60, 80); sonido(880, 0.12); bote = 0; pinta(); G.hud(); return; }
          if ((i === 0) === d.bien) { bote = bote ? Math.min(64, bote * 2) : 1; G.bien(0); G.texto(bote === 64 ? "¡Bote máximo!" : `Bote: ${bote}`, W / 2 - 40, H / 2 - 70); }
          else { G.mal(fBM(d), W / 2, H / 2); if (bote) G.texto(`Pierdes ${bote}`, W / 2 - 50, 80, "jtm"); bote = 0; }
          pinta(); nueva();
        }, "jgrandes");
        G.teclas({ ArrowLeft: () => G.ctl.querySelectorAll(".btn")[0].dispatchEvent(new Event("pointerdown")), ArrowRight: () => G.ctl.querySelectorAll(".btn")[1].dispatchEvent(new Event("pointerdown")) });
      },
    },
    {
      id: "soga", nuevo: 2, n: "La soga", mec: "Tira y afloja contra la máquina", tema: "¿Lleva tilde?",
      desc: "Un pulso con una cuerda. La máquina tira sin parar hacia su lado; tú tiras cada vez que aciertas si la palabra lleva tilde o no. Si llevas el nudo hasta tu lado, ganas el asalto (cinco puntos) y el siguiente rival tira más fuerte. Si te arrastra, pierdes una vida.",
      ej: "Sale «ca-MION»: pulsas «Lleva tilde» y la cuerda viene hacia ti.",
      run(G) {
        const { W, H } = G, CY = H * 0.62; let pos = 0, asalto = 1, d = null, s = null, pausa = 0;
        const cuerda = G.spr("", "jcuerda", 20, CY); cuerda.style.width = W - 40 + "px"; const centro = G.spr("", "jlinea", W / 2 - 1, CY - 40); centro.style.height = "86px";
        G.spr("Tú", "jequipo jtu", W - 48, CY - 60); G.spr("Rival", "jequipo", 4, CY - 60); const nudo = G.spr("", "jnudo", W / 2 - 7, CY - 18);
        const nueva = () => { if (s) G.quita(s); d = Math.random() < 0.5 ? tp() : tp(pick(["llana", "aguda"])); s = G.spr(sinTildeMarcada(d), "jgrande"); G.mueve(s, W / 2 - s.w / 2, 70); };
        const anuncia = () => G.regla(`Asalto ${asalto}: ¿lleva tilde? Lleva el nudo a tu lado`);
        G.botones(["Lleva tilde", "No lleva"], (i) => {
          if (pausa > 0 || !d) return;
          if ((i === 0) === d.a.conTilde) { G.bien(1, W / 2, 130); pos += 0.2; } else { G.mal({ m: "", b: d.w, p: explicarTilde(d.w) }, W / 2, 130); pos -= 0.22; }
          if (!G.acabado) nueva();
        }, "jgrandes");
        G.teclas({ ArrowLeft: () => G.ctl.querySelectorAll(".btn")[0].dispatchEvent(new Event("pointerdown")), ArrowRight: () => G.ctl.querySelectorAll(".btn")[1].dispatchEvent(new Event("pointerdown")) });
        anuncia(); nueva();
        G.loop((dt) => {
          if (pausa > 0) { pausa -= dt; return; }
          pos -= (0.07 + asalto * 0.018) * dt;
          if (pos >= 1) { G.puntos += 5; G.hud(); G.texto("¡Asalto ganado! +5", W / 2 - 80, CY - 90); sonido(880, 0.15); asalto++; pos = 0; pausa = 0.8; anuncia(); }
          else if (pos <= -1) { pos = 0; pausa = 0.8; G.golpe(W / 2 - 60, CY - 90, "¡Te ha arrastrado!"); }
          G.mueve(nudo, W / 2 - 7 + clamp(pos, -1, 1) * (W / 2 - 60), CY - 18);
        });
      },
    },
    {
      id: "coma", nuevo: 2, n: "Coma o no coma", mec: "Bloques que caen", tema: "La coma", vidas: 5,
      desc: "Cae una frase con un hueco marcado. ¿Ahí va coma o no? Mándala a «Lleva coma» o a «No lleva» antes de que toque el suelo. Vocativos («Hola, Ana»), enumeraciones, el «pero»… y el error más repetido: la coma entre el sujeto y el verbo.",
      ej: "Cae «Hola _ Ana.» → «Lleva coma». Cae «Mi hermano _ vive en Lima.» → «No lleva».",
      run(G) {
        const { W, H } = G; let cae = null;
        ["Lleva coma", "No lleva"].forEach((t, i) => { const s = G.spr(t, "jetq"); G.mueve(s, i ? W - s.w - 6 : 6, 6); });
        const nueva = () => {
          const it = pick(COMAS2); const s = G.spr(escH(it[0]).replace("|", ' <span class="jgap">_</span>'), "jbloque jfrasebl", 0, 0, true);
          if (s.w > W - 12) { s.style.fontSize = "13px"; s.w = s.offsetWidth; } G.mueve(s, Math.max(4, W / 2 - s.w / 2), 34); cae = { s, it };
        };
        const bien = (it) => it[0].replace("|", it[1] ? "," : "");
        const manda = (i) => {
          if (!cae) return; const c = cae; cae = null;
          if ((i === 0) === c.it[1]) { G.bien(1, c.s.x + 20, c.s.y); G.quita(c.s, "jok"); }
          else { G.mal({ m: c.it[0].replace("|", c.it[1] ? "" : ","), b: bien(c.it), p: c.it[2] }, c.s.x + 20, c.s.y); G.quita(c.s, "jmalq"); }
          if (!G.acabado) G.tras(280, nueva);
        };
        G.botones(["Lleva coma", "No lleva"], manda, "jgrandes");
        G.teclas({ ArrowLeft: () => manda(0), ArrowRight: () => manda(1) });
        G.regla("¿Va coma en el hueco?"); nueva();
        G.loop((dt) => {
          if (!cae) return; G.mueve(cae.s, cae.s.x, cae.s.y + (H / Math.max(3, 7.5 / G.vel())) * dt);
          if (cae.s.y > H - cae.s.h) { const c = cae; cae = null; G.quita(c.s, "jmalq"); G.mal({ m: "", b: bien(c.it), p: `Llegó al suelo. ${c.it[2]}` }, c.s.x + 20, H - 40); if (!G.acabado) G.tras(280, nueva); }
        });
      },
    },
  ];
}
