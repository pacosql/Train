// Ortografía 10 — tipos de ejercicio de la tanda del 9 de diciembre.
// Seis tipos nuevos, en la línea de los que Paco puntuó más alto (Caza la
// falta, Bandera roja, Las dos valen, teoría de la tilde): contexto real,
// una decisión rápida y la regla explicada. app.js llama a tipos2(K).
import { analizar, quitarTildes, explicarTilde } from "./silabas.js";

// Titulares de prensa: [titular, palabra mal ("" = impecable), cómo es, por qué]
const TITULARES = [
  ["El Gobierno a aprobado la subida del salario mínimo", "a", "ha", "«Ha aprobado»: «ha» es del verbo haber y lleva hache."],
  ["Hallan una vasija romana en el centro de Cartagena", "", "", ""],
  ["La selección jugará la final apesar de las bajas", "apesar", "a pesar", "«A pesar» se escribe siempre en dos palabras."],
  ["Los vecinos piden que se revise el ascensor", "", "", ""],
  ["Detenido por conducir sin carné y ha gran velocidad", "ha", "a", "«A gran velocidad»: es la preposición «a», sin hache."],
  ["El alcalde explica porqué se retrasan las obras", "porqué", "por qué", "Es una pregunta indirecta (explica por qué razón): «por qué», separado y con tilde."],
  ["Suben los precios, sobretodo en alimentación", "sobretodo", "sobre todo", "«Sobre todo» (= especialmente) va separado. Un «sobretodo» es un abrigo."],
  ["La actriz recogió el premio muy emocionada", "", "", ""],
  ["Haber si llueve: los embalses están al treinta por ciento", "Haber", "A ver", "«A ver» (de mirar, de esperar algo) se escribe separado. «Haber» es el verbo."],
  ["El equipo local empató en el último minuto", "", "", ""],
  ["Cierran la autovía por un accidente; ay retenciones de diez kilómetros", "ay", "hay", "«Hay» es del verbo haber. «Ay» es una exclamación de dolor."],
  ["El museo exibe por primera vez los cuadros restaurados", "exibe", "exhibe", "«Exhibir» lleva hache intercalada."],
  ["Se preveen lluvias intensas para el fin de semana", "preveen", "prevén", "«Prever» se conjuga como «ver»: ven, prevén. «Preveer» no existe."],
  ["La ministra anuncia más becas para el próximo curso", "", "", ""],
  ["El delantero ha echo historia con su gol número cien", "echo", "hecho", "«Hecho», del verbo hacer, lleva hache. «Echo» es del verbo echar."],
  ["Absuelto el acusado por falta de pruebas", "", "", ""],
  ["El río se desbordó y inundó varias calles", "y", "e", "Delante de una palabra que empieza por el sonido i, la «y» se cambia por «e»: «e inundó»."],
  ["Hubieron protestas frente al ayuntamiento", "Hubieron", "Hubo", "«Haber», cuando significa «existir», va siempre en singular: hubo protestas."],
  ["La exministra publicará sus memorias en otoño", "", "", ""],
  ["El guión de la película ganó tres premios", "guión", "guion", "Desde la Ortografía de 2010, «guion» se escribe sin tilde: se considera monosílabo."],
  ["Solo dos de cada diez alumnos aprueban el dictado", "", "", ""],
  ["Ésta es la casa más antigua de la ciudad", "Ésta", "Esta", "Los demostrativos (este, esa, aquellos) se escriben sin tilde."],
  ["El festival contará con más de veintiún conciertos", "", "", ""],
  ["La policía halló el coche robado en un descampado", "", "", ""],
];

// Grupo de WhatsApp: [tres mensajes, índice del que tiene la falta, mal, bien, por qué]
const GRUPOS = [
  [["¿Quién lleva la tarta?", "Yo llevo las velas.", "Haber si no se nos olvida nada."], 2, "Haber", "A ver", "«A ver» (de mirar, de esperar algo) se escribe separado. «Haber» es el verbo."],
  [["Llego en diez minutos.", "Yo ya estoy aquí.", "Pues yo voy ha tardar un poco."], 2, "ha", "a", "«Voy a tardar»: es la preposición «a», sin hache."],
  [["¿Alguien a visto mis llaves?", "Estaban en la entrada.", "Gracias, ya las tengo."], 0, "a", "ha", "«Ha visto»: «ha» es del verbo haber y lleva hache."],
  [["Mañana no puedo ir.", "Yo tan poco, tengo médico.", "Pues lo dejamos para el jueves."], 1, "tan poco", "tampoco", "«Tampoco» (negación) va junto. «Tan poco» separado habla de cantidad: come tan poco…"],
  [["Echo de menos el verano.", "Yo hecho de menos las vacaciones.", "Y yo, la playa."], 1, "hecho", "echo", "«Echo de menos» es del verbo echar, sin hache. «Hecho» es del verbo hacer."],
  [["¿Vais a ir al concierto?", "Si, ya tengo la entrada.", "Yo todavía no."], 1, "Si", "Sí", "El «sí» que afirma lleva tilde. «Si» sin tilde es condición: si llueve…"],
  [["No sé si iré.", "Ven, que va a estar muy bien.", "Valla, se me ha roto el móvil."], 2, "Valla", "Vaya", "«Vaya» es la exclamación (y el verbo ir). Una «valla» es una cerca."],
  [["Ahí hay un sitio libre.", "¡Ay, qué susto!", "Hay está el coche de Marta."], 2, "Hay", "Ahí", "«Ahí» es un lugar. «Hay» es del verbo haber. «Ay» es una exclamación."],
  [["Feliz cumpleaños, Ana.", "Gracias a todos.", "Que cumplas muchos mas."], 2, "mas", "más", "«Más», de cantidad, lleva tilde. «Mas» sin tilde equivale a «pero»."],
  [["¿Por qué no viniste ayer?", "Por que estaba enfermo.", "Vaya, que te mejores."], 1, "Por que", "Porque", "Para dar la causa, «porque»: junto y sin tilde."],
  [["Te lo dije.", "Ya, pero tú no me escuchas.", "Eso es para tí."], 2, "tí", "ti", "«Ti» nunca lleva tilde: es monosílabo y no hay otro «ti» del que distinguirlo."],
  [["¿Reservaste mesa?", "No, vamos sin reserva.", "Espero que halla sitio."], 2, "halla", "haya", "«Haya» es del verbo haber. «Halla» es del verbo hallar (encontrar)."],
  [["Ya e llegado.", "Baja, que estamos en el portal.", "Voy."], 0, "e", "he", "«He llegado»: «he» es del verbo haber y lleva hache."],
  [["¿Quién cocina hoy?", "A mí no me miréis.", "Pues yo tampoco se cocinar."], 2, "se", "sé", "«Sé», del verbo saber, lleva tilde. «Se» sin tilde es pronombre: se fue."],
];
const GENTE = ["Ana", "Leo", "Marta", "Dani", "Lucía", "Hugo", "Sofía", "Mateo", "Valeria"];

// ¿Qué dice la RAE hoy?: [forma A, forma B, 0 = solo A, 1 = solo B, 2 = las dos, por qué]
const RAEHOY = [
  ["guion", "guión", 0, "Desde la Ortografía de 2010 se escribe sin tilde: se considera monosílabo a efectos de escritura."],
  ["truhan", "truhán", 0, "Desde la Ortografía de 2010 se escribe sin tilde: se considera monosílabo a efectos de escritura."],
  ["Solo quiero uno.", "Sólo quiero uno.", 0, "Sin tilde. La tilde en «solo» únicamente se admite, y es opcional, cuando quien escribe ve riesgo de ambigüedad."],
  ["Este es el mío.", "Éste es el mío.", 0, "Los demostrativos se escriben sin tilde. Solo se admite, y es opcional, si hay riesgo de ambigüedad."],
  ["3 o 4", "3 ó 4", 0, "Desde 2010, la «o» no lleva tilde nunca, tampoco entre cifras."],
  ["exmarido", "ex marido", 0, "Los prefijos se escriben unidos a la palabra: exmarido, expresidente, superbién."],
  ["se rio", "se rió", 0, "«Rio», del verbo reír, se considera monosílabo desde 2010 y va sin tilde."],
  ["para ti", "para tí", 0, "«Ti» nunca ha llevado tilde: es monosílabo y no hay otro «ti» del que distinguirlo."],
  ["las ONG", "las ONGs", 0, "Las siglas no cambian en plural al escribirlas: las ONG, los DVD."],
  ["1.º", "1º", 0, "Las abreviaturas de los ordinales llevan punto antes de la letra volada: 1.º, 2.ª."],
  ["los años ochenta", "los años 80's", 0, "El apóstrofo con s es una copia del inglés. En español: los años ochenta o los 80."],
  ["superbién", "super bien", 0, "Los prefijos se escriben unidos a la palabra: superbién, superguapo."],
  ["adonde", "a donde", 2, "Hoy las dos formas se pueden usar indistintamente: «el sitio adonde vamos» o «a donde vamos»."],
  ["periodo", "período", 2, "Las dos valen: se puede pronunciar con diptongo o con hiato, y cada una se escribe como suena."],
  ["vídeo", "video", 2, "Las dos valen: «vídeo» es la forma de España y «video» la de América."],
  ["élite", "elite", 2, "Las dos valen: la RAE acepta la esdrújula «élite» y la llana «elite»."],
  ["septiembre", "setiembre", 2, "Las dos valen, aunque «septiembre» es la más usada."],
  ["psicología", "sicología", 2, "Las dos valen, aunque se prefiere la forma con ps."],
  ["imprimido", "impreso", 2, "«Imprimir» tiene dos participios y los dos son correctos: he imprimido y he impreso."],
  ["freído", "frito", 2, "«Freír» tiene dos participios y los dos son correctos: he freído y he frito."],
  ["murciélago", "murciégalo", 2, "Aunque sorprenda, las dos están en el diccionario de la RAE. «Murciégalo» es, de hecho, la forma más antigua."],
  ["la ye", "la i griega", 2, "La RAE recomienda el nombre «ye», pero «i griega» sigue siendo válido."],
];

// Las dos orillas: [forma de España, forma de América, nota, true = la primera también se usa en parte de América: solo se pregunta por la segunda]
const ORILLAS = [
  ["vídeo", "video", "En España se dice «vídeo», esdrújula; en América, «video», llana."],
  ["chófer", "chofer", "En España, «chófer», llana; en América, «chofer», aguda."],
  ["cóctel", "coctel", "En España, «cóctel»; en buena parte de América, «coctel», aguda."],
  ["béisbol", "beisbol", "«Béisbol» en España y parte de América; «beisbol», aguda, en México, Centroamérica y el Caribe.", true],
  ["fútbol", "futbol", "«Fútbol» es la forma general; «futbol», aguda, se usa en México y Centroamérica.", true],
  ["icono", "ícono", "En España, «icono», llana; en América, «ícono», esdrújula."],
  ["pudin", "pudín", "En España, «pudin», llana; en América, «pudín», aguda."],
  ["bebé", "bebe", "«Bebé» es la forma general; «bebe», llana, se usa en Argentina, Perú o Uruguay.", true],
  ["daiquiri", "daiquirí", "En España, «daiquiri», llana; en América, «daiquirí», aguda."],
  ["pijama", "piyama", "En España, «pijama»; en gran parte de América, «piyama»."],
  ["soja", "soya", "En España y el Cono Sur, «soja»; en la mayor parte de América, «soya».", true],
  ["váter", "wáter", "En España, «váter»; en América, «wáter»."],
  ["kárate", "karate", "En España, «kárate», esdrújula; en América, «karate», llana."],
];

// Mito o verdad: [afirmación, ¿es verdad?, explicación]
const MITOS = [
  ["Las mayúsculas no llevan tilde.", false, "Las mayúsculas llevan tilde siempre que les corresponda: Ángel, MÁLAGA. Nunca ha habido una norma que dijera lo contrario."],
  ["«Solo» se escribe sin tilde como norma general.", true, "Así es desde 2010. La tilde solo se admite, y es opcional, cuando quien escribe ve riesgo de ambigüedad."],
  ["«Ti» lleva tilde, igual que «mí».", false, "«Mí» la lleva para distinguirse del posesivo «mi». «Ti» no tiene pareja: nunca lleva tilde."],
  ["Delante de p y de b se escribe m, no n.", true, "Campo, cambio, empezar, también. Es una de las reglas con menos excepciones."],
  ["«Almóndiga» está en el diccionario de la RAE.", true, "Está, pero con una advertencia: figura como forma vulgar y en desuso. La forma correcta es «albóndiga»."],
  ["La ch y la ll son letras del abecedario.", false, "Desde 2010 no se cuentan como letras: son dígrafos, grupos de dos letras para un solo sonido."],
  ["El abecedario español tiene veintisiete letras.", true, "De la a a la zeta, con la eñe incluida. La ch y la ll no se cuentan: son dígrafos."],
  ["Después de dos puntos se escribe siempre mayúscula.", false, "Normalmente se sigue con minúscula. Va mayúscula tras el saludo de una carta o si empieza una cita."],
  ["Los días de la semana y los meses se escriben con minúscula.", true, "Lunes, martes, enero, febrero… van con minúscula, salvo a principio de frase."],
  ["«Fue», «dio» y «vio» llevan tilde.", false, "Son monosílabos, y los monosílabos no llevan tilde (salvo los de tilde diacrítica, como «él» o «más»)."],
  ["Todas las palabras esdrújulas llevan tilde.", true, "Sin excepción: música, teléfono, rápido."],
  ["Las palabras agudas llevan tilde siempre.", false, "Solo cuando terminan en vocal, en n o en s: sofá, camión, compás; pero reloj, pared, feliz."],
  ["Se puede escribir «setiembre», sin p.", true, "Las dos formas son correctas, aunque «septiembre» es la más usada."],
  ["Los signos de apertura ¿ y ¡ son opcionales en español.", false, "Son obligatorios. Omitirlos es una copia de otros idiomas."],
  ["Después de un signo de interrogación de cierre no se escribe punto.", true, "El propio signo ya cierra la frase: «¿Vienes? Te espero»."],
  ["«Esdrújula» es una palabra esdrújula.", true, "Es-drú-ju-la: la sílaba fuerte es la antepenúltima. Y por eso lleva tilde."],
  ["Los adverbios terminados en -mente nunca llevan tilde.", false, "La llevan si el adjetivo del que vienen la lleva: fácil, fácilmente; rápida, rápidamente."],
  ["El plural de ONG se escribe «ONGs».", false, "Las siglas no cambian al escribirlas en plural: las ONG. Al hablar sí se dice «oenegés»."],
  ["«He imprimido el documento» es correcto.", true, "«Imprimir» tiene dos participios válidos: imprimido e impreso."],
  ["La hache nunca suena en español.", false, "Casi nunca. En algunas palabras tomadas de otras lenguas se pronuncia aspirada, como en «hámster»."],
  ["«Guion» se escribe sin tilde.", true, "Desde la Ortografía de 2010 se considera monosílabo a efectos de escritura."],
  ["Los prefijos como «ex» o «super» se escriben separados: «ex alumno».", false, "Se escriben unidos a la palabra: exalumno, superbién. Solo van separados si afectan a varias palabras: ex primer ministro."],
];

export function tipos2(K) {
  const { esc, pick, shuffle, rnd, opciones, tocable, marcarToks, tokens, setComp, palabras } = K;
  let banco = null;
  // Palabras analizadas para «Solo una lleva tilde»: { w, a } con y sin tilde.
  const bancoTildes = () => {
    if (banco) return banco; banco = { con: [], sin: [] }; const vistos = new Set();
    for (const p of palabras()) {
      const w = p[0]; if (!w || vistos.has(w) || w.length < 4 || w.length > 10 || !/^[a-zñáéíóúü]+$/.test(w)) continue; vistos.add(w);
      try { const a = analizar(w); if (a.coherente && !a.mente && a.silabas.length > 1 && a.silabas.join("") === w) (a.conTilde ? banco.con : banco.sin).push({ w, a }); } catch {}
    }
    return banco;
  };
  const marcada = (d) => d.a.silabas.map((s, i) => (i === d.a.tonica ? quitarTildes(s).toUpperCase() : quitarTildes(s))).join("-");
  const reglaHTML = (x) => `<div class="regla"><b>Por qué</b>${esc(x)}</div>`;

  return [
    {
      id: "titular", e: "", n: "El titular", nuevo: 2, orig: "Erratas de prensa (titulares y rótulos de informativos)",
      desc: "Un titular de periódico a punto de publicarse. Si tiene una errata, tócala; si está impecable, mándalo a imprenta. Es «Caza la falta» con el lenguaje de la prensa.",
      ej: "«El Gobierno a aprobado la subida» → tocas «a» (es «ha»).",
      async run(el) {
        const [t, mal, bien, x] = pick(TITULARES); const toks = tokens(t); const err = mal ? toks.indexOf(mal) : -1;
        setComp("ADU.FRECUENTES");
        el.innerHTML = `<p class="enun">Este titular sale mañana. ¿Tiene alguna errata?</p><div id="z" style="font-family:Georgia,serif"></div>`;
        const z = el.querySelector("#z"); const i = await tocable(z, toks, { noHay: true }); marcarToks(z, i, err);
        return { ok: i === err, html: mal ? `<p>La errata: «<s>${esc(mal)}</s>» → <b>${esc(bien)}</b>.</p>${reglaHTML(x)}` : `<p><b>Titular impecable:</b> a imprenta.</p>` };
      },
    },
    {
      id: "grupo", e: "", n: "El grupo de WhatsApp", nuevo: 2, orig: "Ortografix y cuentas de humor (faltas en chats)",
      desc: "Tres mensajes de un grupo. Solo uno tiene una falta: tócalo. Es «Bandera roja» con tres sospechosos a la vez.",
      ej: "«¿Quién lleva la tarta?», «Yo llevo las velas», «Haber si no se nos olvida nada» → el tercero.",
      async run(el) {
        const [msgs, k, mal, bien, x] = pick(GRUPOS); const quien = shuffle(GENTE).slice(0, 3);
        setComp("ADU.FRECUENTES");
        el.innerHTML = `<p class="enun">¿Qué mensaje tiene una falta?</p><div class="chat">${msgs.map((t, i) => `<button class="burbuja otro" data-g="${i}" style="cursor:pointer"><small style="display:block;font-weight:700;font-size:13px">${esc(quien[i])}</small>${esc(t)}</button>`).join("")}</div>`;
        const i = await new Promise((res) => el.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => res(+b.dataset.g))));
        el.querySelectorAll("[data-g]").forEach((b) => { b.disabled = true; const j = +b.dataset.g; if (j === k) b.style.outline = "3px solid #000"; else if (j === i) b.style.textDecoration = "line-through"; });
        return { ok: i === k, html: `<p>El de ${esc(quien[k])}: «<s>${esc(mal)}</s>» → <b>${esc(bien)}</b>.</p>${reglaHTML(x)}` };
      },
    },
    {
      id: "raehoy", e: "", n: "¿Qué dice la RAE hoy?", nuevo: 2, orig: "Ortografía de 2010 y dudas de Fundéu (lo que ha cambiado y lo que nunca fue norma)",
      desc: "Dos formas de escribir lo mismo. ¿Cuál acepta hoy la RAE: solo una o las dos? Guion, solo, exmarido, vídeo y video… lo que cambió en 2010 y lo que mucha gente aún no sabe.",
      ej: "«guion» o «guión» → solo «guion». «vídeo» o «video» → las dos valen.",
      async run(el) {
        let [a, b, r, x] = pick(RAEHOY); if (Math.random() < 0.5) { [a, b] = [b, a]; if (r < 2) r = 1 - r; }
        el.innerHTML = `<p class="enun">¿Qué se considera correcto hoy?</p><div class="par"><p>«<b>${esc(a)}</b>»</p><p>«<b>${esc(b)}</b>»</p></div><div id="z"></div>`;
        const ok = await opciones(el.querySelector("#z"), ["Solo la primera", "Solo la segunda", "Las dos valen"], r);
        return { ok, html: `<p>${r === 2 ? "<b>Las dos valen.</b>" : `Solo «<b>${esc(r ? b : a)}</b>».`}</p>${reglaHTML(x)}` };
      },
    },
    {
      id: "orillas", e: "", n: "Las dos orillas", nuevo: 2, orig: "Diccionario panhispánico de dudas (variantes de España y de América)",
      desc: "Una palabra que se escribe distinto a cada lado del Atlántico, y las dos formas son correctas. ¿Esta es la de España o la de América? Para descubrir que «video», «chofer» o «ícono» no son faltas.",
      ej: "«chofer» (sin tilde) → América. En España se dice «chófer».",
      async run(el) {
        const [es, am, x, soloAm] = pick(ORILLAS); const lado = soloAm ? 1 : rnd(2);
        el.innerHTML = `<p class="enun">Las dos formas son correctas. ¿Dónde se usa más esta?</p><div class="par"><p>«<b>${esc(lado ? am : es)}</b>»</p></div><div id="z"></div>`;
        const ok = await opciones(el.querySelector("#z"), ["En España", "En América"], lado, { dos: true });
        return { ok, html: `<p>«<b>${esc(es)}</b>» y «<b>${esc(am)}</b>»: las dos valen.</p>${reglaHTML(x)}` };
      },
    },
    {
      id: "mito", e: "", n: "Mito o verdad", nuevo: 2, orig: "Mitos de la ortografía que desmienten la RAE y Fundéu",
      desc: "Una afirmación que todo el mundo ha oído alguna vez: «las mayúsculas no llevan tilde», «almóndiga está en el diccionario»… ¿Mito o verdad? Con la explicación para ganar la discusión.",
      ej: "«Las mayúsculas no llevan tilde» → Mito.",
      async run(el) {
        const [t, v, x] = pick(MITOS);
        el.innerHTML = `<p class="enun">¿Mito o verdad?</p><div class="par"><p><b>${esc(t)}</b></p></div><div id="z"></div>`;
        const ok = await opciones(el.querySelector("#z"), ["Verdad", "Mito"], v ? 0 : 1, { dos: true });
        return { ok, html: `<p><b>${v ? "Verdad." : "Mito."}</b></p>${reglaHTML(x)}` };
      },
    },
    {
      id: "unatilde", e: "", n: "Solo una lleva tilde", nuevo: 2, orig: "Arcade de tildes (decisión rápida entre tres)",
      desc: "Tres palabras escritas sin tildes y con la sílaba fuerte en mayúsculas. Solo una lleva tilde: tócala. Un vistazo, una regla y a por la siguiente.",
      ej: "«ca-MION», «re-LOJ», «ME-sa» → camión.",
      async run(el) {
        const B = bancoTildes(); const si = pick(B.con); const no = []; while (no.length < 2) { const d = pick(B.sin); if (!no.includes(d)) no.push(d); }
        const lista = shuffle([si, ...no]); const k = lista.indexOf(si);
        setComp("ACE.TONICA");
        el.innerHTML = `<p class="enun">Solo una de las tres lleva tilde. ¿Cuál?</p><div id="z"></div>`;
        const ok = await opciones(el.querySelector("#z"), lista.map(marcada), k);
        return { ok, html: `<p>La que lleva tilde es <b>${esc(si.w)}</b>.</p><div class="regla"><b>Por qué</b>${lista.map((d) => esc(explicarTilde(d.w))).join("<br>")}</div>` };
      },
    },
  ];
}
