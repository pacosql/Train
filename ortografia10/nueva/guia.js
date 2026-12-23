// Modelo de la guía de aprendizaje (bloques, categorías, niveles, habilidades, escalones) y motor de progreso.
// Los datos de este primer bloque salen de la guía (guia-aprendizaje-build/modelo.py y nuevas.py).
export const CATS = [["Las tildes", "ACE", "Acentuación", 35], ["Las tildes", "DIA", "Tilde diacrítica", 10], ["Las letras", "BV", "B y V", 6], ["Las letras", "H", "La h", 6], ["Las letras", "GJ", "G y J", 3], ["Las letras", "LLY", "Ll e Y", 3], ["Las letras", "CSZ", "C, S, Z y X", 5], ["Las letras", "RQ", "R y RR, C y Q", 2], ["Las palabras", "POR", "Porque y por qué", 4], ["Las palabras", "JS", "Juntas o separadas", 5], ["Las palabras", "HOM", "Homófonos", 5], ["Las palabras", "ADU", "Errores comunes", 4], ["La frase", "MAY", "Mayúsculas", 3], ["La frase", "PUN", "Puntuación", 6], ["La frase", "NUM", "Números y abreviaturas", 3], ["El buen uso", "VER", "Verbos difíciles", 0], ["El buen uso", "USO", "Se dice así", 0]];
export const HAB = [["Sílaba y acento", "S0", "Palabra tónica o átona", "Notar si la palabra se pronuncia con fuerza dentro de la frase: «tú» sí, «tu» no; «dónde» sí, «donde» no.", "¿Cuál suena fuerte en la frase?"], ["Sílaba y acento", "S1", "Separar en sílabas", "Partir la palabra en golpes de voz.", "¿Cómo se separa en sílabas?"], ["Sílaba y acento", "S2", "Encontrar la sílaba fuerte", "Oír cuál es la sílaba tónica, lleve tilde o no.", "Toca la sílaba fuerte"], ["Sílaba y acento", "S3", "Aguda, llana o esdrújula", "Contar desde el final en qué sílaba cae la fuerza.", "¿Aguda, llana o esdrújula?"], ["Sílaba y acento", "S4", "Mirar la última letra", "Ver si la palabra acaba en vocal, en n, en s o en otra consonante.", "¿En qué termina?"], ["Sílaba y acento", "S5", "Vocales abiertas y cerradas", "Saber que a, e y o son abiertas, y que i y u son cerradas.", "Toca las vocales cerradas"], ["Sílaba y acento", "S6", "Diptongo o hiato", "Decidir si dos vocales juntas van en la misma sílaba o en dos.", "¿Diptongo o hiato?"], ["Sonido y letra", "L1", "Sonidos con más de una letra", "Saber qué sonidos admiten dos letras (b y v, g y j, c, s y z, ll e y) y que la h no suena.", "¿Qué letras pueden sonar así?"], ["Sonido y letra", "L2", "Mirar la letra vecina", "Fijarse en la letra que va antes o después: ga y gue, za y ce, mb, nv.", "¿Qué letra va delante de la b?"], ["Sonido y letra", "L3", "Reconocer comienzos y terminaciones", "Ver el trozo fijo de la palabra: -aba, -illo, -aje, hie-, bi-.", "¿En qué terminan todas estas?"], ["La palabra", "P1", "Familia de palabras", "Ir de una palabra a sus parientes: lápiz y lápices, acto y acción, vivir y vivienda.", "¿De qué palabra viene?"], ["La palabra", "P2", "Del verbo al infinitivo", "Reconocer una forma verbal y volver a su infinitivo: tuve es de tener.", "¿De qué verbo es?"], ["La palabra", "P3", "Memoria visual", "Tener la «foto» de la palabra bien escrita y notar que la otra «queda rara».", "¿Cuál has visto escrita?"], ["La palabra", "P4", "Partir la palabra en sus piezas", "Ver el prefijo, la base y la terminación, o las dos palabras de un compuesto: infra + rojo, ex + marido, décimo + cuarto.", "¿De qué piezas está hecha?"], ["La palabra", "P5", "Abreviatura, símbolo o sigla", "Distinguir «pág.» (abreviatura, con punto), «kg» (símbolo, sin punto) y «ONG» (sigla).", "¿Qué es: abreviatura, símbolo o sigla?"], ["Gramática y sentido", "G1", "Clase de palabra", "Distinguir nombre, verbo, pronombre, determinante y adverbio.", "¿Qué hace esta palabra en la frase?"], ["Gramática y sentido", "G2", "Prueba del cambio", "Sustituir por otra palabra para decidir: «haber» por «ver», «porque» por «ya que».", "¿Por cuál se puede cambiar?"], ["Gramática y sentido", "G3", "Pregunta y exclamación", "Notar si se pregunta o se exclama, también de forma indirecta.", "¿Aquí se pregunta algo?"], ["Gramática y sentido", "G4", "Partes de la frase", "Encontrar el sujeto, el verbo, los incisos y a quién se habla.", "¿Quién hace la acción?"], ["Gramática y sentido", "G5", "Nombre propio o común", "Saber si la palabra nombra a alguien o algo único.", "¿Es un nombre propio?"], ["Gramática y sentido", "G6", "Lo que se puede quitar", "Comprobar si un trozo de la frase se puede quitar sin que deje de entenderse: si se puede, va entre comas.", "¿Qué se puede quitar?"], ["Revisión", "R1", "Releer y cazar la falta", "Leer un texto ajeno o propio con atención y ver lo que está mal.", "Toca la falta"], ["Revisión", "R2", "Explicar por qué", "Decir qué regla justifica cómo se escribe.", "¿Por qué se escribe así?"]];
export const ES_HAB = {"ACE.SILABAS": "S1", "ACE.TONICA": "S2", "ACE.CLASIFICA": "S3", "ACE.DIPTONGO": "S6"};
export const REQ = {"ACE.AGUDA_NS": ["S1", "S2", "S3", "S4"], "ACE.AGUDA_VOCAL": ["S1", "S2", "S3", "S4"], "ACE.AGUDA_SIN": ["S1", "S2", "S3", "S4"], "ACE.LLANA_CON": ["S1", "S2", "S3", "S4"], "ACE.LLANA_SIN": ["S1", "S2", "S3", "S4"], "ACE.ESDRUJULA": ["S1", "S2", "S3"], "ACE.VERBOS": ["S2", "P2", "G1"], "ACE.PLURALES": ["S2", "S3", "S4", "P1"], "ACE.HIATO": ["S2", "S5", "S6"], "ACE.DIPT_TILDE": ["S2", "S5", "S6"], "ACE.MONOSILABOS": ["S1", "S6"], "ACE.DIAC_PRON": ["S0", "G1", "G2"], "ACE.DIAC_OTRAS": ["S0", "G1", "G2"], "ACE.INTERROG": ["S0", "G3"], "ACE.INTERROG_IND": ["S0", "G3", "G2"], "ACE.AUN": ["S0", "G2"], "ACE.SOLO": ["G1"], "ACE.MENTE": ["P4", "S3"], "ACE.COMPUESTAS": ["P4", "S3"], "ACE.MAYUSC": ["S3"], "BV.MB": ["L2"], "BV.BL_BR": ["L2"], "BV.ABA": ["L3", "P2"], "BV.BIR": ["L3", "P2"], "BV.BU": ["L3"], "BV.B_CONS": ["L2"], "BV.BILIDAD": ["L3"], "BV.PREF_B": ["L3", "P4"], "BV.V_NDB": ["L2"], "BV.ADJ_V": ["L3", "G1"], "BV.VERBOS_V": ["P2"], "BV.PREF_V": ["L3"], "BV.MEMORIA": ["P3", "P1"], "H.HIE_HUE": ["L3"], "H.HUM_HORR": ["L3"], "H.GRIEGO": ["L3", "P4"], "H.VERBOS": ["P2"], "H.INTERMEDIA": ["P3", "P1"], "H.MEMORIA": ["P3", "P1"], "GJ.GUE": ["L2"], "GJ.GEN_GIA": ["L3"], "GJ.VERBOS_GER": ["P2", "L2"], "GJ.AJE_JERO": ["L3"], "GJ.J_VERBOS": ["P2"], "GJ.MEMORIA": ["P3", "P1"], "LLY.ILLO": ["L3"], "LLY.Y_FINAL": ["L2"], "LLY.Y_VERBOS": ["P2"], "LLY.MEMORIA": ["P3", "P1"], "LET.R_RR": ["L2"], "LET.C_QU": ["L2"], "LET.Z_C": ["L2"], "LET.PLURAL_Z": ["P1", "L2"], "LET.D_Z": ["P1"], "LET.CCION": ["P1", "L3"], "LET.X": ["L3", "P3"], "LET.SC": ["P3", "P1"], "MAY.BASICA": ["G5"], "MAY.MINUSC": ["G5", "G1"], "MAY.AVANZADA": ["G5"], "PUN.APERTURA": ["G3"], "PUN.COMA_ENUM": ["G4"], "PUN.VOCATIVO": ["G4", "G6"], "PUN.SUJETO": ["G4"], "PUN.INCISOS": ["G4", "G6"], "PUN.DOS_PUNTOS": ["G4"], "JS.PORQUE": ["G2", "G3"], "JS.HABER": ["G2", "G1"], "JS.SINO": ["G2"], "JS.TAMBIEN": ["G2"], "JS.ADONDE": ["G2", "G3"], "JS.ASIMISMO": ["G2"], "JS.LOCUCIONES": ["P3"], "HOM.HAY": ["G2", "G1"], "HOM.ECHO": ["P2", "G2"], "HOM.VAYA": ["G2", "P2"], "HOM.BV": ["G2", "P1"], "HOM.H": ["G2", "G1"], "HOM.LLY": ["G2", "P2"], "HOM.CSZ": ["G2", "P1"], "HOM.PARONIMOS": ["G2"], "ADU.FRECUENTES": ["P3"]};
export const DIA = new Set(["ACE.AUN", "ACE.DIAC_OTRAS", "ACE.DIAC_PRON", "ACE.INTERROG", "ACE.INTERROG_IND", "ACE.MONOSILABOS", "ACE.SOLO"]);
// Reglas que la guía añade y que aún no están escritas: [categoría, título, nivel, habilidades].
export const POR_ESCRIBIR = [["ACE", "Llanas acabadas en dos consonantes o en y (bíceps, cómics, yóquey)", "Avanzado", ["S1", "S2", "S3", "S4"]], ["ACE", "Dos vocales cerradas juntas, ui e iu: sin tilde de hiato (construido, huida; pero cuídate)", "Medio", ["S5", "S6"]], ["ACE", "Verbos en -ais y -eis (cantáis, coméis; vais, veis, dais)", "Medio", ["S2", "S6", "P2"]], ["ACE", "El plural que mueve el acento (carácter, caracteres; régimen, regímenes)", "Avanzado", ["S2", "P1"]], ["ACE", "Palabras con dos acentuaciones válidas (vídeo y video, periodo y período)", "Avanzado", ["P3"]], ["ACE", "Palabras de otras lenguas ya adaptadas (carné, champú, eslogan, cruasán)", "Medio", ["P3", "S3"]], ["ACE", "Abreviaturas con tilde y siglas sin tilde (pág., cént.; CIA)", "Avanzado", ["P5"]], ["ACE", "Tilde en palabras con prefijo o con guion (superbién, lógico-matemático)", "Avanzado", ["P4", "S3"]], ["DIA", "La «o» entre cifras, sin tilde (10 o 12)", "Medio", []], ["DIA", "Relativo o interrogativo: donde y dónde, como y cómo, quien y quién", "Avanzado", ["S0", "G3"]], ["DIA", "«No tiene que leer» y «no tiene qué leer»; «no tienes por qué»", "Avanzado", ["S0", "G2"]], ["BV", "m antes de b y p al unir piezas (embotellar, imposible, ciempiés)", "Medio", ["P4", "L2"]], ["RQ", "rr al unir piezas (infrarrojo, vicerrector, pelirrojo, antirrobo)", "Medio", ["P4", "L2"]], ["RQ", "La w (waterpolo, sándwich, web, wifi)", "Medio", ["P3"]], ["LLY", "i o y al final: rey y jersey, pero samurái; plural espráis", "Avanzado", ["L2", "S2"]], ["CSZ", "Grupos cultos: ps-, pt-, gn-, mn-, -bs- (psicología, septiembre, obstáculo, oscuro)", "Avanzado", ["P3"]], ["CSZ", "trans- o tras- (transporte, trastienda, trasplante)", "Avanzado", ["P4", "P3"]], ["CSZ", "pos- o post- (posguerra, posdata, postsoviético)", "Avanzado", ["P4", "L2"]], ["CSZ", "Vocales dobles al unir piezas (contraataque, reemplazar, antiincendios)", "Avanzado", ["P4"]], ["CSZ", "El diminutivo: -cito, -ecito y -sito (bebecito, pasito, huesecito)", "Medio", ["P4", "P1"]], ["RQ", "La k y la q (kilo, kebab, bikini; cuórum, Catar, Irak)", "Avanzado", ["P3"]], ["HOM", "has y haz, ves y vez (¿Has hecho eso?, ¡Haz eso!)", "Medio", ["G1", "G2"]], ["ADU", "Palabras con dos escrituras válidas (quiosco y kiosco, hierba y yerba, folclore y folclor)", "Avanzado", ["P3"]], ["JS", "Prefijos unidos a la palabra (exmarido, superbién, antirrobo, vicepresidente)", "Medio", ["P4"]], ["JS", "Prefijos con guion o separados (anti-OTAN, sub-21, ex primer ministro, pro derechos humanos)", "Avanzado", ["P4", "G5"]], ["JS", "Parejas que cambian de sentido: aparte y a parte, entorno y en torno, sobretodo y sobre todo, porvenir y por venir", "Avanzado", ["G2", "G1"]], ["JS", "dondequiera, quienquiera, comoquiera y sus formas separadas", "Avanzado", ["G2"]], ["JS", "El guion entre palabras (teórico-práctico, franco-alemán; pero sociocultural)", "Avanzado", ["P4"]], ["MAY", "Mayúscula o minúscula después de dos puntos, de ¿? y ¡!, y de puntos suspensivos", "Medio", ["G4"]], ["MAY", "El artículo de los nombres propios (La Habana, El Salvador; «de El Escorial»)", "Avanzado", ["G5"]], ["MAY", "Apellidos con preposición o artículo (Juan de Miguel, el señor De Miguel)", "Avanzado", ["G5"]], ["MAY", "Premios, épocas y fiestas (premio Nobel, Edad Media, Navidad)", "Avanzado", ["G5"]], ["PUN", "El punto: nunca después de ? y !; detrás de comillas y paréntesis; títulos sin punto", "Medio", ["G4"]], ["PUN", "Puntos suspensivos: siempre tres y nunca junto a «etc.»", "Medio", []], ["PUN", "Coma cuando se adelanta algo (En el siglo XX, …; Si vienes, …; Aunque llueva, …)", "Medio", ["G4"]], ["PUN", "Coma delante de «pero», «aunque» y «sino»", "Medio", ["G4"]], ["PUN", "Coma que sustituye a un verbo (Yo pedí carne; ella, pescado)", "Avanzado", ["G4"]], ["PUN", "Explicativa o especificativa (Los alumnos, que estudiaron, aprobaron)", "Avanzado", ["G6"]], ["PUN", "Coma delante de «y», «o», «ni»: cuándo sí", "Avanzado", ["G4", "G6"]], ["PUN", "La raya en los diálogos y en los incisos", "Medio", ["G6"]], ["PUN", "Comillas: cuáles y para qué («», “ ”, ‘ ’)", "Medio", []], ["PUN", "Paréntesis y corchetes", "Avanzado", ["G6"]], ["PUN", "Partir una palabra al final de la línea", "Básico", ["S1"]], ["PUN", "Barra, apóstrofo, arroba y almohadilla (ni «los 80's» ni «las ONG's»)", "Avanzado", ["P5"]], ["NUM", "¿En cifras o en letras?", "Medio", []], ["NUM", "Miles y decimales (12 345,6); los años, sin punto (2026)", "Medio", []], ["NUM", "Porcentajes: 20 %, con espacio", "Medio", ["P5"]], ["NUM", "Ordinales: 1.º, 3.er, undécimo, vigésimo primero (y «onceavo» no es ordinal)", "Medio", ["P5"]], ["NUM", "Números romanos (siglo XXI, Felipe VI)", "Básico", []], ["NUM", "Fechas (22 de diciembre de 2026; los meses, en minúscula)", "Básico", []], ["NUM", "Décadas y siglos (los años ochenta, no «los 80's»)", "Medio", []], ["NUM", "Las horas (17:30 h; las cinco y media)", "Medio", ["P5"]], ["NUM", "Abreviaturas: con punto (pág., Sr., n.º, etc., EE. UU.) y su plural (págs., pp.)", "Medio", ["P5"]], ["NUM", "Símbolos: sin punto y sin plural (kg, km, h, €)", "Medio", ["P5"]], ["NUM", "Siglas y acrónimos (la ONG, las ONG; ovni, pyme, Unesco)", "Medio", ["P5"]], ["VER", "Pasados irregulares (anduve, conduje, traduje, satisfice; no «andé»)", "Medio", ["P2"]], ["VER", "«Viniste», «dijiste», «comiste»: sin s al final", "Básico", ["P2"]], ["VER", "Participios dobles (impreso e imprimido, frito y freído)", "Avanzado", ["P2"]], ["VER", "«Prever» (no «preveer») y «proveer»", "Medio", ["P2", "P1"]], ["USO", "«Había muchas personas», no «habían»", "Medio", ["G4"]], ["USO", "Dequeísmo y queísmo (pienso que…; me acuerdo de que…)", "Avanzado", ["G2"]], ["USO", "«El agua», «esta agua», «mucha hambre»", "Medio", ["G1"]], ["USO", "le, la y lo", "Avanzado", ["G1", "G4"]], ["USO", "Plurales difíciles (los currículos, los clubes, los álbumes)", "Avanzado", ["P1"]], ["USO", "Latinismos tal como son (grosso modo, motu proprio, a priori)", "Avanzado", ["P3"]], ["USO", "Preposiciones que se cambian (de acuerdo con, en relación con)", "Avanzado", ["G1"]]];

// ------------------------------------------------------------ modelo
export const BLOQUES = ["Las tildes", "Las letras", "Las palabras", "La frase", "El buen uso"];
export const NIVELES = ["Básico", "Medio", "Avanzado"];
export const CAT = Object.fromEntries(CATS.map((c) => [c[1], { bloque: c[0], id: c[1], n: c[2], peso: c[3] }]));
export const HABN = Object.fromEntries(HAB.map((h) => [h[1], { fam: h[0], id: h[1], n: h[2], que: h[3], preg: h[4] }]));
export const FAMILIAS = [...new Set(HAB.map((h) => h[0]))];
// Los niveles salen de la dificultad con que los datos sitúan cada regla (1 a 11). En pantalla solo se dice Básico, Medio o Avanzado.
export const nivelDe = (dif) => (dif <= 4 ? "Básico" : dif <= 7 ? "Medio" : "Avanzado");
export const META = {}; // reglas nuevas: { id: { cat, nivel, hab } }
export function catDe(id) {
  if (META[id]) return META[id].cat;
  if (DIA.has(id)) return "DIA";
  if (id === "JS.PORQUE") return "POR";
  if (id === "LET.R_RR" || id === "LET.C_QU") return "RQ";
  const b = id.split(".")[0];
  return b === "LET" ? "CSZ" : b;
}
// Los cinco escalones de una regla y lo que vale cada uno en la nota (sobre 1).
export const ESC = ["Sin empezar", "La conozco", "La aplico", "La uso en frases", "Cazo la falta", "Dominada"];
export const ESC_YA = ["", "ya la conoces", "ya la aplicas", "ya la usas en frases", "ya cazas la falta", "dominada"];
export const ESC_FALTA = ["conocerla", "aplicarla", "usarla en frases", "cazar la falta", "pasar los repasos", ""];
export const VALE = [0, 0.25, 0.5, 0.75, 1, 1]; // dominio = escalón / 4; «Dominada» confirma con el tiempo lo ya ganado
export const PASA = 8; // nota del nivel con la que se pasa al siguiente (Paco, 2026-12-23: que no sea una barrera; se pasa jugando)
export const COMPLETO = 9; // nota con la que el nivel se da por completado
// Las habilidades tienen tres escalones.
export const ESC_H = ["Sin empezar", "La conozco", "La aplico", "Me sale sola"];
export const ESC_H_YA = ["", "ya la conoces", "ya la aplicas", "ya te sale sola"];
// Habilidades que se pueden entrenar sueltas: formato de ejercicio y regla (ficha) con la que se guarda la respuesta.
export const HAB_EJ = { S1: ["separa", "ACE.SILABAS"], S2: ["tonica", "ACE.TONICA"], S3: ["clase", "ACE.CLASIFICA"], S4: ["ultima", "HAB.S4"], S5: ["vocal", "HAB.S5"], S6: ["diptongo", "ACE.DIPTONGO"] };
export const FICHA_HAB = Object.fromEntries(Object.entries(HAB_EJ).map(([h, [, f]]) => [f, h]));

// Tipos de ejercicio (mecánicas). fam: familia de la guía; paso: escalón que comprueba (0 = habilidades).
export const MEC = [
  ["bienmal", "A", "Reconocer", 1, "¿Está bien escrita?", "Dos opciones. Muy rápida, pero se acierta al azar la mitad de las veces.", "app"],
  ["elige", "A", "Reconocer", 1, "¿Cómo se escribe?", "Dos o tres formas de la misma palabra.", "app"],
  ["intruso", "A", "Reconocer", 1, "¿Cuál está mal escrita?", "Cuatro palabras de la misma regla y una lleva la falta.", "app"],
  ["separa", "B", "Analizar", 0, "¿Cómo se separa en sílabas?", "Habilidad: partir la palabra en sílabas.", "app"],
  ["tonica", "B", "Analizar", 0, "Toca la sílaba fuerte", "Habilidad: oír dónde cae la fuerza.", "app"],
  ["clase", "B", "Analizar", 0, "¿Aguda, llana o esdrújula?", "Habilidad: contar desde el final.", "app"],
  ["diptongo", "B", "Analizar", 0, "¿Diptongo o hiato?", "Habilidad: dos vocales juntas, ¿una sílaba o dos?", "app"],
  ["ultima", "B", "Analizar", 0, "¿En qué termina?", "Habilidad: mirar la última letra (vocal, n, s u otra consonante).", "nuevo"],
  ["vocal", "B", "Analizar", 0, "¿Abierta o cerrada?", "Habilidad: a, e y o son abiertas; i y u, cerradas.", "nuevo"],
  ["eligeM", "C", "Decidir", 2, "¿Cuál es la forma correcta?", "Elegir entre formas parecidas, con una pista.", "app"],
  ["tilde", "C", "Decidir", 2, "Toca la vocal que lleva tilde", "Se toca la vocal, o «No lleva tilde». No hay opciones entre las que adivinar.", "nuevo"],
  ["pasos", "C", "Decidir", 2, "Paso a paso", "Tres toques seguidos: dónde cae la fuerza, en qué acaba y si lleva tilde. El paso en que se falla dice qué habilidad falta.", "nuevo"],
  ["hueco", "C", "Decidir en una frase", 3, "Rellena el hueco", "La palabra va dentro de una frase. De dos a cuatro opciones.", "app"],
  ["frase", "C", "Decidir en una frase", 3, "¿Cuál de las frases está bien?", "Para comas, mayúsculas y signos.", "app"],
  ["caza", "E", "Detectar", 4, "Toca la falta", "No se dice dónde mirar ni de qué regla es. Puede no haber ninguna.", "app"],
  ["cartel", "E", "Detectar", 4, "El cartel", "Lo mismo, con aspecto de cartel de la calle.", "app"],
  ["porque", "D", "Explicar", 2, "¿Por qué se escribe así?", "Pide la razón. Apagado: es lento de leer; solo tendría sentido para usuarios muy avanzados.", "apagado"],
];
export const PASO_DE = Object.fromEntries(MEC.map((m) => [m[0], m[3]]));

// ------------------------------------------------------------ motor de progreso
// Recorre todas las respuestas del usuario en orden y calcula, regla a regla, en qué escalón está.
//   reglas: { id: { id, cat, dif, niv, formatos: [..] } }   (sin las cuatro fichas que son habilidades)
//   resp:   [{ ficha, formato, acierto, modo, created_at }]
const DIA_MS = 86400000;
function cuentaPara(regla) { // formatos que valen para subir a cada escalón (1 a 4)
  const out = {};
  for (let t = 1; t <= 4; t++) {
    let v = regla.formatos.filter((f) => (PASO_DE[f] || 1) >= t);
    if (!v.length) v = regla.formatos.slice();
    out[t] = new Set(v);
  }
  return out;
}
function sube(win, t) {
  if (t === 1) return win.length >= 3 && win.slice(-3).every(Boolean);
  if (t === 4) { const u = win.slice(-4); return u.filter(Boolean).length >= 3; }
  const u = win.slice(-5); return u.filter(Boolean).length >= 4;
}
export function calcular(reglas, resp, { historia = false } = {}) {
  const st = {}, hab = {}, cuenta = {}, alto = {};
  for (const r of Object.values(reglas)) { st[r.id] = { e: 0, win: [], rep: 0, t4: 0, n: 0, ok: 0, ult: 0, falloUlt: false, prov: false, propias: 0 }; cuenta[r.id] = cuentaPara(r); alto[r.id] = r.formatos.some((f) => PASO_DE[f] >= 3); }
  for (const h of Object.keys(HAB_EJ)) hab[h] = { e: 0, win: [], n: 0, ok: 0 };
  const colocar = (id) => { // una regla colocada arrastra a las más fáciles de su categoría que aún no se han tocado
    const r = reglas[id];
    for (const o of Object.values(reglas)) if (o.cat === r.cat && o.dif < r.dif && st[o.id].n === 0 && st[o.id].e < 3) { st[o.id].e = 3; st[o.id].prov = true; st[o.id].win = []; }
  };
  const rs = resp.filter((x) => x.ficha).map((x) => ({ ...x, ts: x.created_at ? Date.parse(x.created_at) : Date.now() })).sort((a, b) => a.ts - b.ts);
  const dias = [], dia = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  let diaAct = null, prueba = false, total = 0;
  const foto = () => { if (historia && diaAct) dias.push({ iso: diaAct, nota: notaDe(reglas, st, null) }); };
  for (const x of rs) {
    if (historia) { const d = dia(x.ts); if (d !== diaAct) { foto(); diaAct = d; } }
    if (x.modo === "prueba") prueba = true;
    const h = FICHA_HAB[x.ficha];
    if (h) { const s = hab[h]; s.n++; if (x.acierto) s.ok++; s.win.push(!!x.acierto); if (s.win.length > 10) s.win.shift();
      if (s.e === 0 && sube(s.win, 1)) { s.e = 1; s.win = []; } else if (s.e === 1 && sube(s.win, 2)) { s.e = 2; s.win = []; } else if (s.e === 2 && s.win.length >= 8 && s.win.slice(-8).filter(Boolean).length >= 7) s.e = 3;
      continue; }
    const s = st[x.ficha]; if (!s) continue;
    total++;
    const ok = !!x.acierto, p = PASO_DE[x.formato] || 1;
    s.n++; if (ok) s.ok++; s.ult = x.ts; s.falloUlt = !ok;
    if (s.prov && s.propias === 0 && !ok) { s.e = 1; s.prov = false; s.win = []; } // colocada de oficio y falla a la primera: baja
    s.propias++;
    if (s.e >= 4) {
      const d = (x.ts - s.t4) / DIA_MS;
      // Fallar un repaso no baja la nota: la regla queda marcada «por repasar» hasta que se acierte.
      if (!ok) s.rev = true;
      else { s.rev = false; if (s.e === 4 && ((s.rep === 0 && d >= 7) || (s.rep === 1 && d >= 21))) { s.rep++; if (s.rep >= 2) s.e = 5; } }
      continue;
    }
    // Colocación: acertar en la prueba de nivel, o las dos primeras veces en ejercicios de frase o de cazar la falta, lleva la regla al escalón 3.
    // Las reglas que solo tienen ejercicios de palabras se colocan con las tres primeras acertadas.
    if (s.e < 3 && ok && (x.modo === "prueba" || (s.propias === 2 && s.ok === 2 && p >= 3 && s.p1 >= 3) || (!alto[x.ficha] && s.propias === 3 && s.ok === 3))) { s.e = 3; s.win = []; s.prov = x.modo === "prueba"; colocar(x.ficha); if (s.propias === 1) s.p1 = p; continue; }
    if (s.propias === 1) s.p1 = p;
    const t = s.e + 1;
    if (cuenta[x.ficha][t].has(x.formato) || !(x.formato in PASO_DE)) {
      s.win.push(ok); if (s.win.length > 6) s.win.shift();
      if (sube(s.win, t)) { s.e = t; s.win = []; s.prov = false; if (t === 4) { s.t4 = x.ts; s.rep = 0; } }
    }
  }
  foto();
  return { st, hab, prueba, total, dias };
}
// Nota (0 a 10) de un nivel, o de todo si niv es null: media por categoría del valor de sus reglas, ponderada por el peso de la categoría.
export function notaDe(reglas, st, niv, cat = null) {
  const porCat = {};
  for (const r of Object.values(reglas)) {
    if ((niv && r.niv !== niv) || (cat && r.cat !== cat)) continue;
    const c = (porCat[r.cat] ||= { s: 0, n: 0 }); c.s += VALE[st[r.id].e]; c.n++;
  }
  let s = 0, w = 0;
  for (const [c, x] of Object.entries(porCat)) { const p = cat ? 1 : (CAT[c] && CAT[c].peso) || 0; s += p * (x.s / x.n); w += p; } // «El buen uso» (peso 0) queda fuera de la nota
  return w ? (10 * s) / w : null;
}
// Reglas a las que toca repaso hoy: en «Cazo la falta» y han pasado los días, o la última vez se falló.
export function tocaRepaso(s, ahora = Date.now()) {
  if (s.rev) return true;
  if (s.e === 4) { const d = (ahora - s.t4) / DIA_MS; return (s.rep === 0 && d >= 7) || (s.rep === 1 && d >= 21); }
  if (s.e === 5) return (ahora - s.ult) / DIA_MS >= 60;
  return false;
}
