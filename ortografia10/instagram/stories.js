// Ideas de historias (Stories) para la cuenta de Instagram de Ortografía10.
// Mismo formato que reels.js. Las historias solo las ven los seguidores: aquí «viral»
// quiere decir que consiguen respuestas, menciones y que se compartan en otras historias.
export const STORIES = [
  {
    id: "s-tuturno", n: "La falta que más rabia te da", tec: "Pegatina «Tu turno»", serie: "com", v: 9,
    vt: "La pegatina «Tu turno» crea una cadena: cada persona que responde la enseña a sus propios seguidores, con el nombre de la cuenta arriba. Es la única herramienta de las historias que llega a gente que no te sigue.",
    s: [
      { k: "Tu turno", h: "Enseña la falta de ortografía que más rabia te da", caja: "Añade la tuya" },
      { neg: 1, k: "La nuestra", g: "«haber»", p: "cuando es «a ver»." },
    ],
    g: "Se abre la cadena con la falta propia y se invita a continuarla. Al día siguiente se publican las mejores respuestas.",
    txt: "Sin texto: en las historias manda la pegatina.",
  },
  {
    id: "s-plantilla", n: "Mi nota de ortografía", tec: "Plantilla para rellenar", serie: "com", v: 8,
    vt: "Las plantillas se copian de historia en historia. Cada persona que la rellena enseña la marca a sus amigos y los reta sin que nadie se lo pida.",
    s: [
      { k: "Plantilla", h: "Mi nota de ortografía", l: ["Mi nota: ______", "Mi falta más tonta: ______", "Reto a: @______"] },
      { neg: 1, h: "Haz una captura, rellénala y etiquétanos.", p: "Publicamos las mejores." },
    ],
    g: "Imagen en blanco con huecos para escribir encima. La nota sale del reto de la app, con enlace directo.",
    txt: "Sin texto. Enlace al reto del día.",
  },
  {
    id: "s-reto", n: "El reto del día", tec: "Enlace y cuenta atrás", serie: "ret", v: 8,
    vt: "No se hace viral por sí sola, pero es la historia que lleva gente a la app todos los días. La cuenta atrás crea hábito: mucha gente activa el aviso.",
    s: [
      { k: "Reto de hoy", h: "Diez preguntas. Dos minutos.", caja: "Jugar ahora" },
      { k: "Termina en", g: "05:32:10", p: "Mañana hay otro." },
    ],
    g: "Todos los días a la misma hora, con la pegatina de enlace al reto y la de cuenta atrás hasta medianoche.",
    txt: "Sin texto. Enlace al reto del día.",
  },
  {
    id: "s-bandos", n: "Esto o aquello", tec: "Encuesta de dos bandos", serie: "hum", v: 8,
    vt: "Votar cuesta un toque y a todo el mundo le gusta ver quién gana. Las encuestas con polémica suave tienen la participación más alta de todas las pegatinas.",
    s: [
      { k: "¿De qué bando eres?", h: "«Solo» con tilde o sin tilde", enc: ["Sin tilde", "Con tilde"] },
      { neg: 1, k: "Resultado", g: "61 %", p: "va sin tilde. Y la norma le da la razón. Cifra de ejemplo." },
    ],
    g: "Primera historia con la encuesta; a las veinticuatro horas, el resultado real y la regla. Otros bandos: «imprimido» o «impreso» (valen los dos), «guion» o «guión».",
    txt: "Sin texto.",
  },
  {
    id: "s-duelo", n: "Reta a un amigo", tec: "Enlace de duelo", serie: "ret", v: 8,
    vt: "Convierte a cada seguidor en un repartidor de enlaces. Un duelo trae a una persona nueva que, a su vez, puede retar a otra.",
    s: [
      { k: "Duelo", h: "Elige a una persona y rétala.", p: "Las mismas diez preguntas para los dos.", caja: "Crear duelo" },
      { neg: 1, h: "Quien pierda, invita.", p: "Comparte el resultado y etiquétanos." },
    ],
    g: "Enlace directo a los duelos de la app. Los viernes, que es cuando más se juega en grupo.",
    txt: "Sin texto. Enlace al duelo.",
  },
  {
    id: "s-carteles", n: "Envíanos el cartel", tec: "Petición de fotos", serie: "com", v: 8,
    vt: "El contenido lo ponen los seguidores, que después comparten la publicación donde sale «su» cartel. Da material para semanas.",
    s: [
      { h: "¿Has visto un cartel con faltas?", p: "Envíanoslo por mensaje. Lo corregimos con cariño.", foto: "Cartel de ejemplo recreado a mano" },
      { neg: 1, k: "El de ayer", mal: "Proibido aparcar", bien: "Prohibido aparcar", p: "Gracias a quien lo envió." },
    ],
    g: "Una historia fija a la semana pidiendo carteles y otra enseñando el mejor ya corregido.",
    txt: "Sin texto.",
    leg: "Hay que pedir permiso por escrito a quien envía la foto y tapar nombres de comercios, teléfonos, matrículas y caras antes de publicarla.",
  },
  {
    id: "s-nueve", n: "El cuestionario de las nueve", tec: "Pegatina de cuestionario", serie: "ret", v: 7,
    vt: "La cita diaria a la misma hora crea costumbre. Quien acierta ve el confeti y vuelve al día siguiente.",
    s: [
      { k: "Las nueve en punto", h: "¿Cuál está bien escrita?", quiz: ["a través", "através", "atravez"], ok: 0 },
      { neg: 1, g: "a través", p: "Siempre separado y con tilde." },
    ],
    g: "Tres preguntas seguidas todas las mañanas. La respuesta explicada va en la historia siguiente.",
    txt: "Sin texto.",
  },
  {
    id: "s-resultados", n: "Lo que falló ayer la mayoría", tec: "Resultados reales", serie: "com", v: 7,
    vt: "A la gente le encanta saber si está por encima de la media. Además da datos propios que después se pueden publicar.",
    s: [
      { k: "Ayer", g: "63 %", p: "falló esta pregunta." },
      { neg: 1, h: "«Sino» o «si no»", p: "«Si no vienes, me enfado» (condición). «No es rojo, sino negro» (contraposición)." },
    ],
    g: "Se toma el porcentaje real del cuestionario del día anterior y se explica la regla.",
    txt: "Sin texto.",
    leg: "El porcentaje tiene que ser el real de la pegatina o de la app.",
  },
  {
    id: "s-fallo", n: "Hoy hemos fallado nosotros", tec: "Fe de erratas", serie: "com", v: 7,
    vt: "Una cuenta de ortografía que reconoce su propia falta resulta simpática y creíble. La gente lo comenta y lo comparte porque no se lo espera.",
    s: [
      { k: "Fe de erratas", h: "Ayer se nos escapó un punto dentro de las comillas.", mal: "«Hola.»", bien: "«Hola».", p: "El punto va después de las comillas de cierre." },
      { neg: 1, h: "Gracias por avisar.", p: "Quien encuentre una falta nuestra, que nos escriba. Lo contamos aquí." },
    ],
    g: "Cada vez que alguien encuentre un error en la cuenta, se reconoce con humor y se agradece con mención.",
    txt: "Sin texto.",
  },
  {
    id: "s-mito", n: "¿Verdadero o falso?", tec: "Encuesta con sorpresa", serie: "reg", v: 7,
    vt: "Cuando la mayoría vota mal, la respuesta sorprende y se comenta. Sirve para repetir en historias los mitos que funcionan en Reels.",
    s: [
      { k: "¿Verdadero o falso?", h: "«Las mayúsculas no llevan tilde»", enc: ["Verdadero", "Falso"] },
      { neg: 1, g: "Falso", p: "ÁFRICA, ÓSCAR, MÉRIDA. Llevan tilde siempre que les corresponda." },
    ],
    g: "Un mito por semana. La segunda historia se publica cuando ya ha votado bastante gente.",
    txt: "Sin texto.",
  },
  {
    id: "s-examenes", n: "Semana de exámenes", tec: "Secuencia de cinco historias", serie: "reg", v: 7,
    vt: "En época de exámenes los estudiantes comparten los repasos en los grupos de clase. Es estacional: muy fuerte en mayo y junio.",
    s: [
      { k: "Repaso exprés, 1 de 5", h: "Tildes en los pasados", l: ["llegó", "salió", "comí", "pero: fue, dio, vio"] },
      { k: "Repaso exprés, 2 de 5", h: "a ver / haber", p: "Si puedes cambiarlo por «veamos», es «a ver»." },
      { neg: 1, h: "Guarda esta historia.", p: "Mañana, tres más." },
    ],
    g: "Cinco historias seguidas, una regla por pantalla, guardadas después en una destacada llamada «Exámenes».",
    txt: "Sin texto.",
  },
  {
    id: "s-duda", n: "Tu duda de hoy", tec: "Caja de preguntas", serie: "com", v: 6,
    vt: "Genera conversación y muchas ideas de contenido, pero se comparte poco fuera de la cuenta.",
    s: [
      { h: "¿Qué palabra nunca sabes cómo se escribe?", caja: "Escribe tu duda" },
      { neg: 1, k: "Nos preguntan", h: "¿«Hubieron» problemas?", p: "No: «Hubo problemas». Cuando «haber» indica existencia, va siempre en singular." },
    ],
    g: "Los martes se abre la caja y los miércoles se responden las cinco mejores dudas, una por historia.",
    txt: "Sin texto.",
  },
  {
    id: "s-molesta", n: "¿Cuánto te molesta?", tec: "Deslizador", serie: "hum", v: 6,
    vt: "Es divertido y cuesta un gesto, pero no sale de la cuenta. Sirve para mantener activa a la gente que ya sigue.",
    s: [
      { k: "Del uno al diez", h: "¿Cuánto te molesta leer «haiga»?", desliza: 82 },
      { neg: 1, k: "Media de ayer", g: "8,2", p: "Se dice «haya»." },
    ],
    g: "Una palabra dolorosa por semana: «haiga», «contra más», «me se ha caído», «asín».",
    txt: "Sin texto.",
  },
  {
    id: "s-domingo", n: "El gran reto del domingo", tec: "Cuenta atrás con aviso", serie: "ret", v: 6,
    vt: "Las citas fijas semanales crean comunidad. La cuenta atrás permite activar un aviso, así que parte del público vuelve sin esfuerzo.",
    s: [
      { k: "Domingo, 20:00", h: "Veinte preguntas. Un solo intento.", p: "Activa el aviso.", caja: "Recordármelo" },
      { neg: 1, k: "Ganadora de la semana pasada", h: "Lucía, de Murcia", g: "20 de 20" },
    ],
    g: "Se anuncia el viernes y el sábado, y el lunes se publican los mejores resultados con permiso de sus autores.",
    txt: "Sin texto.",
    leg: "Para publicar el nombre de un ganador hace falta su permiso. Si hay premio, es un concurso y necesita unas bases publicadas.",
  },
  {
    id: "s-aciertos", n: "Vuestros dieces", tec: "Compartir menciones", serie: "com", v: 6,
    vt: "Quien ve su resultado compartido por la cuenta lo vuelve a compartir. Poco alcance nuevo, pero mucha fidelidad.",
    s: [
      { k: "Hoy han sacado un diez", l: ["@marina.lee", "@profe_andres", "@carlos_mrc"], p: "Los nombres de esta maqueta son inventados." },
      { neg: 1, h: "¿Quieres salir mañana?", p: "Juega el reto, comparte tu resultado y etiquétanos." },
    ],
    g: "Cada noche se comparten las historias de quienes han mencionado a la cuenta con su resultado.",
    txt: "Sin texto.",
    leg: "Solo se comparten historias en las que la persona ha etiquetado a la cuenta, que es la forma que Instagram ofrece para hacerlo. Con menores, mejor no mostrar el nombre completo.",
  },
  {
    id: "s-palabra", n: "La palabra del día", tec: "Historia diaria para destacadas", serie: "reg", v: 5,
    vt: "No es viral, pero da ritmo a la cuenta y llena una destacada que hace de diccionario propio.",
    s: [
      { k: "Palabra del día", g: "exuberante", p: "Sin hache. Abundante, lleno de vida." },
      { neg: 1, k: "Mañana", h: "¿«Prever» o «preveer»?" },
    ],
    g: "Una palabra cada día, con la misma plantilla, guardada en la destacada «Palabras».",
    txt: "Sin texto.",
  },
  {
    id: "s-rae", n: "Lo dice la norma", tec: "Cita con enlace a la fuente", serie: "reg", v: 5,
    vt: "No se comparte mucho, pero da autoridad: todo lo que afirma la cuenta se puede comprobar.",
    s: [
      { k: "¿Lleva tilde «ti»?", g: "No", p: "Es un monosílabo sin pareja que distinguir: «para ti», nunca «para tí»." },
      { neg: 1, h: "Fuente", p: "*Ortografía de la lengua española* (2010). Enlace en esta historia.", caja: "Ver la fuente" },
    ],
    g: "Cada regla polémica se acompaña de la referencia y del enlace a la obra académica.",
    txt: "Sin texto.",
    leg: "Se cita la obra con una frase breve y se enlaza. No se copian páginas enteras ni se publican capturas de obras con derechos.",
  },
  {
    id: "s-csh-logo", n: "Cómo se hizo: elige tú", tec: "Encuesta de diseño", serie: "csh", v: 6,
    vt: "Dejar que el público decida algo real le hace sentir la marca como suya. Funciona mejor de lo que parece para una cuenta pequeña.",
    s: [
      { k: "Estamos decidiendo esto", h: "¿Con guion o sin guion?", logo: 1, enc: ["Con guion", "Sin guion"] },
      { neg: 1, h: "Ganó el guion.", p: "Y además es correcto: así se divide una palabra a final de línea." },
    ],
    g: "Se enseñan dos versiones reales del logo, de un texto o de una pantalla, y se respeta lo que salga.",
    txt: "Sin texto.",
  },
  {
    id: "s-csh-mesa", n: "Cómo se hizo: la mesa de hoy", tec: "Detrás de las cámaras", serie: "csh", v: 4,
    vt: "No se comparte, pero enseña que hay personas detrás. Hay que publicarla de vez en cuando para que la cuenta no parezca una máquina.",
    s: [
      { k: "Hoy, en la mesa", foto: "Escritorio con un portátil, una libreta y la *Ortografía* de la RAE abierta", h: "Revisando comas." },
      { neg: 1, h: "Cada frase se revisa tres veces antes de publicarse." },
    ],
    g: "Una foto sencilla y real del trabajo del día, una vez por semana.",
    txt: "Sin texto.",
  },
  {
    id: "s-destacadas", n: "Las historias destacadas", tec: "Estructura del perfil", serie: "csh", v: 3,
    vt: "No es contenido viral: es lo primero que mira alguien antes de decidir si sigue la cuenta. Hay que tenerlo desde el primer día.",
    s: [
      { k: "Destacadas del perfil", l: ["Empieza aquí", "Reglas", "Retos", "Carteles", "Cómo se hizo"] },
      { neg: 1, h: "Portadas en negro, con una sola palabra en blanco." },
    ],
    g: "Cinco destacadas con portadas iguales. «Empieza aquí» explica en cuatro historias qué es Ortografía10 y cómo se juega.",
    txt: "Sin texto.",
  },
];
