// Referencias: cuentas conocidas cuya fórmula podemos imitar en Ortografía10.
// Mismo formato que reels.js, con tres campos más: cuenta (usuario de Instagram, sin @),
// que (qué hacen ellos) y la maqueta «s» enseña NUESTRA versión, nunca una captura suya.
// v = cuánto encaja la fórmula con Ortografía10 (1 a 10); vt = por qué funciona.
export const REFS = [
  {
    id: "x-dude", n: "Dude With Sign", cuenta: "dudewithsign", tec: "Persona con un cartel de cartón", serie: "hum", v: 10,
    que: "Un hombre de pie en una calle de Nueva York sostiene un cartel de cartón con una queja sobre algo pequeño que molesta a todo el mundo. Siempre el mismo encuadre, la misma cara seria y una sola frase escrita a mano.",
    vt: "La foto es siempre igual, así que se reconoce al instante, y la frase dice lo que todos piensan y nadie dice. Cada publicación es una queja que apetece enviar a alguien concreto.",
    s: [
      { k: "Nuestra versión", foto: "Una persona seria, de pie en una calle de Murcia, sujeta un cartel de cartón", cartel: "Dejad de escribir «haber» cuando es «a ver»" },
      { k: "Más carteles", l: ["«Ti» nunca ha llevado tilde", "Las mayúsculas también llevan tilde", "«Haiga» no. Nunca. Jamás."] },
    ],
    g: "Una persona, siempre la misma, con un cartel de cartón escrito a rotulador negro, en sitios reconocibles: la puerta de un instituto, una plaza, la cola de la panadería. Una queja ortográfica por semana. Encaja con la estética: cartón, rotulador negro y foto en blanco y negro.",
    txt: "Alguien tenía que decirlo.",
    leg: "Se imita la idea, que es libre, pero no sus frases, sus fotos ni su nombre. La persona del cartel debe dar su permiso por escrito y hay que evitar que se reconozca a otra gente al fondo.",
  },
  {
    id: "x-letroteca", n: "La Letroteca", cuenta: "laletroteca", tec: "Animal con cara de espanto ante una falta", serie: "hum", v: 10,
    que: "Cuenta en español sobre lengua y ortografía. Según me contaste, su publicación más compartida fue un ciervo con la cara que se le queda al ver una falta de ortografía.",
    vt: "Une dos cosas que se comparten solas: animales expresivos y una molestia que todo el mundo reconoce. No se burla de nadie, solo de la falta.",
    s: [
      { k: "Nuestra versión", foto: "Búho con los ojos muy abiertos", h: "Cuando lees «haiga»" },
      { neg: 1, k: "La regla, al final", g: "haya", p: "Como forma del verbo «haber», «haiga» es incorrecta." },
    ],
    g: "Ya está desarrollada en dos ideas: el Reel «La cara que se te queda» y el carrusel «Animales que acaban de leer una falta». Nuestra diferencia: foto en blanco y negro, la misma letra del logo y siempre la regla explicada en la última lámina.",
    txt: "Etiqueta a quien te escribe así.",
    leg: "No se reutilizan sus fotos ni sus textos. Animales de bancos de imágenes con licencia comercial o fotos propias.",
  },
  {
    id: "x-vecina", n: "La Vecina Rubia", cuenta: "lavecinarubia", tec: "Personaje anónimo con humor que defiende la ortografía", serie: "hum", v: 9,
    que: "Un personaje anónimo que mezcla humor, vida cotidiana y defensa de escribir bien. Sus frases sobre faltas de ortografía se comparten muchísimo y ha publicado libros y agendas.",
    vt: "Tiene voz propia: habla como una amiga, no como una profesora. La gente no comparte la regla, comparte la gracia con la que está dicha.",
    s: [
      { k: "Nuestra versión", h: "Escribir «haber» en vez de «a ver» no es un delito.", p: "Pero debería serlo." },
      { neg: 1, h: "Te quiero como eres.", p: "Pero con tildes te querría un poco más." },
    ],
    g: "Lo que se imita no es el personaje, sino tener una voz reconocible: frases cortas, primera persona, humor amable. Ortografía10 puede hablar como un periódico serio que suelta una broma de vez en cuando.",
    txt: "Con cariño, pero con tildes.",
    leg: "No se copian sus frases ni su estilo visual. El humor nunca se dirige contra una persona identificable.",
  },
  {
    id: "x-accion", n: "Acción Poética", cuenta: "accionpoeticaoficial", tec: "Frases en letras negras sobre un muro blanco", serie: "hum", v: 9,
    que: "Movimiento nacido en México que pinta frases breves en muros blancos con letras negras. Las fotos de los muros se comparten por todo el mundo hispanohablante.",
    vt: "Blanco, negro y una frase: exactamente nuestra estética. La frase parece encontrada en la calle, y eso le da verdad.",
    s: [
      { k: "Nuestra versión", foto: "Muro blanco de una calle, pintado con letras negras grandes", h: "Sin tilde no hay paraíso." },
      { neg: 1, h: "Te echo de menos sin hache." },
    ],
    g: "Frases de amor y ortografía compuestas como si estuvieran pintadas en un muro. Se pueden hacer como montaje digital sobre una pared propia o pintarlas de verdad con permiso.",
    txt: "Poesía con todas las letras.",
    leg: "Pintar un muro real exige el permiso escrito del propietario o del ayuntamiento. No se usa su nombre ni su firma.",
  },
  {
    id: "x-fundeu", n: "FundéuRAE", cuenta: "fundeurae", tec: "Recomendación diaria en una tarjeta", serie: "reg", v: 8,
    que: "Publica cada día una recomendación breve sobre una duda de actualidad: cómo se escribe una palabra que está en las noticias.",
    vt: "Es útil, es diaria y va pegada a la actualidad. Los periodistas y los profesores la comparten porque les resuelve una duda de ese mismo día.",
    s: [
      { k: "La duda de hoy", h: "«Black Friday» tiene alternativa", p: "En español se puede decir «viernes negro», en minúscula y sin comillas." },
    ],
    g: "Una tarjeta al día con una duda ligada a lo que pasa esa semana: Navidad, exámenes, un partido, unas elecciones. Mismo diseño siempre.",
    txt: "La duda de hoy, resuelta en diez segundos.",
    leg: "Se puede citar su recomendación con el nombre de la fuente y un enlace. No se copian sus textos completos ni su logotipo.",
  },
  {
    id: "x-rae", n: "RAE", cuenta: "raeinforma", tec: "Respuestas a las dudas de la gente", serie: "reg", v: 7,
    que: "La Academia responde en redes a las consultas que le envían, con respuestas cortas y directas, y da a conocer palabras y curiosidades del diccionario.",
    vt: "La pregunta la hace una persona real, así que es justo la duda que tiene mucha gente. La autoridad de quien responde hace que se cite y se comparta.",
    s: [
      { k: "Nos preguntan", h: "¿Se puede empezar una frase con «pero»?" },
      { neg: 1, g: "Sí", p: "Es correcto. Lo usan los mejores escritores desde hace siglos." },
    ],
    g: "Sección fija «Nos preguntan»: cada semana se responde una duda real de un seguidor, con su permiso y citando la norma.",
    txt: "Tú preguntas y nosotros lo miramos en la norma.",
    leg: "No se usa el escudo ni el nombre de la Academia como si avalara la cuenta. Se cita la obra y se enlaza.",
  },
  {
    id: "x-webster", n: "Merriam-Webster", cuenta: "merriamwebster", tec: "Un diccionario con sentido del humor", serie: "hum", v: 8,
    que: "El diccionario estadounidense publica la palabra del día, curiosidades y bromas, y comenta con ironía las palabras que se ponen de moda en las noticias.",
    vt: "Nadie espera que un diccionario tenga gracia. Ese contraste entre seriedad y humor es lo que hace que cada respuesta suya se comparta.",
    s: [
      { k: "Palabra del día", g: "procrastinar", p: "Dejar para mañana lo que ibas a hacer hoy. Lleva erre después de la ce: no es «procastinar». Por si lo ibas a mirar luego." },
    ],
    g: "La palabra del día con una definición seria y una segunda frase con humor. Y cuando una palabra se ponga de moda, explicarla ese mismo día.",
    txt: "Hoy toca esta. No la dejes para mañana.",
  },
  {
    id: "x-wordle", n: "Wordle (The New York Times Games)", cuenta: "nytgames", tec: "Resultado compartible sin desvelar la respuesta", serie: "ret", v: 9,
    que: "Un juego diario igual para todo el mundo cuyo resultado se comparte como una fila de cuadros, sin revelar la solución.",
    vt: "El resultado despierta curiosidad en quien no ha jugado y pique en quien sí. Al ser el mismo reto para todos ese día, se puede comparar.",
    s: [
      { k: "Reto del día", g: "8 de 10", p: "■ ■ □ ■ ■ ■ □ ■ ■ ■" },
      { neg: 1, h: "¿Me ganas?", p: "El mismo reto para todo el mundo. Enlace en el perfil." },
    ],
    g: "Ya lo tiene la app: el reto del día con sus diez cuadros. Falta convertirlo en la plantilla de historia que cada jugador comparte con un toque.",
    txt: "Diez cuadros. ¿Cuántos negros sacas tú?",
    leg: "No se usa el nombre del juego ni sus colores. Los cuadros en blanco y negro son nuestros.",
  },
  {
    id: "x-hony", n: "Humans of New York", cuenta: "humansofny", tec: "Retrato y una historia en primera persona", serie: "com", v: 7,
    que: "Retratos de personas anónimas en la calle acompañados de una historia corta contada con sus propias palabras.",
    vt: "Las caras y las historias reales emocionan más que cualquier diseño. La gente comparte a las personas, no a las marcas.",
    s: [
      { k: "Profes de España", foto: "Retrato de una profesora en la puerta de su clase", p: "«Llevo treinta años corrigiendo la misma falta. Y la sigo corrigiendo con el mismo cariño»." },
    ],
    g: "Serie «Profes de España»: retrato de un docente y la falta que más ha corregido en su vida. Los profesores la comparten y la llevan a sus claustros.",
    txt: "Treinta años corrigiendo «haber». Gracias, profe.",
    leg: "Permiso por escrito de cada persona retratada para publicar su imagen y sus palabras. Sin alumnos en la foto.",
  },
  {
    id: "x-pictoline", n: "Pictoline", cuenta: "pictoline", tec: "Una idea explicada en una sola imagen", serie: "reg", v: 7,
    que: "Estudio mexicano que explica noticias, ciencia y curiosidades con infografías ilustradas muy sencillas, casi siempre en una sola imagen.",
    vt: "Lo complicado se entiende de un vistazo. Es contenido que la gente guarda y envía para explicar algo a otra persona.",
    s: [
      { k: "En una sola imagen", h: "¿Lleva tilde?", l: ["**Aguda**: si acaba en vocal, ene o ese", "**Llana**: si no acaba en vocal, ene ni ese", "**Esdrújula**: siempre"] },
    ],
    g: "Las reglas grandes (tildes, mayúsculas, be y uve) resumidas en una sola lámina muy clara, sin dibujos: solo tipografía y líneas.",
    txt: "Toda la regla, en una imagen. Guárdala.",
    leg: "No se imita su estilo de ilustración ni sus personajes.",
  },
  {
    id: "x-72kilos", n: "72 kilos", cuenta: "72kilos", tec: "Una frase breve con un dibujo mínimo", serie: "hum", v: 6,
    que: "Viñetas muy sencillas, de trazo fino, con una frase corta sobre emociones y vida diaria.",
    vt: "La sencillez deja todo el peso en la frase. Quien se siente identificado la comparte en sus historias.",
    s: [
      { h: "Hay mensajes que se entienden mejor con una coma.", p: "Y personas, también." },
    ],
    g: "Frases breves que unan ortografía y vida, compuestas solo con letra y mucho aire. Sin dibujos, para no parecernos.",
    txt: "Una coma a tiempo.",
    leg: "No se copian frases ni dibujos.",
  },
  {
    id: "x-overheard", n: "Overheard LA", cuenta: "overheardla", tec: "Frases oídas, en texto plano", serie: "hum", v: 8,
    que: "Publica conversaciones oídas por la calle en Los Ángeles, enviadas por los seguidores, siempre como texto sencillo sobre fondo liso.",
    vt: "El contenido lo envía la comunidad y cuesta muy poco producirlo. Cada frase parece verdad y por eso hace gracia.",
    s: [
      { k: "Leído en un grupo de padres", chat: [[0, "Mañana ay que traer la autorización firmada"], [0, "Haber si esta vez no se le olvida a nadie"]] },
      { neg: 1, k: "Traducción", l: ["Mañana **hay** que traer la autorización", "**A ver** si esta vez no se le olvida a nadie"] },
    ],
    g: "Sección «Leído en…»: mensajes con faltas enviados por seguidores, siempre reescritos por nosotros y sin nombres. «Leído en un grupo de padres», «Leído en un portal de pisos», «Leído en una carta de restaurante».",
    txt: "Leído por ahí. Envíanos el tuyo.",
    leg: "Nunca la captura original: se reescribe el mensaje y se quita cualquier dato que permita saber quién lo escribió.",
  },
  {
    id: "x-awa", n: "Accidentally Wes Anderson", cuenta: "accidentallywesanderson", tec: "La comunidad envía fotos con una misma estética", serie: "com", v: 7,
    que: "Reúne fotos de lugares reales que parecen sacados de una película, enviadas por seguidores de todo el mundo y elegidas con un criterio muy estricto.",
    vt: "Los seguidores compiten por ser elegidos y comparten la publicación cuando lo consiguen. La cuenta crece con el trabajo de su comunidad.",
    s: [
      { k: "Enviado por una seguidora", foto: "Cartel antiguo de una mercería, con una rotulación perfecta", h: "Rótulos bien escritos" },
    ],
    g: "Lo contrario de los carteles con faltas: una galería de rótulos, placas y carteles bien escritos y bonitos, enviados por seguidores. Encaja con el homenaje a quienes escriben bien.",
    txt: "También hay que aplaudir lo que está bien escrito.",
    leg: "Permiso por escrito de quien envía la foto y mención de su autoría.",
  },
  {
    id: "x-duolingo", n: "Duolingo", cuenta: "duolingo", tec: "Una marca educativa con personalidad descarada", serie: "hum", v: 6,
    que: "La aplicación de idiomas usa a su mascota, un búho, como un personaje insistente y gamberro que persigue a quien no hace su lección, y se apunta a todas las modas del momento.",
    vt: "Convierte un recordatorio aburrido en un chiste que la gente espera. Demuestra que una aplicación para aprender puede ser de lo más compartido.",
    s: [
      { k: "Nuestra versión", h: "Llevas tres días sin hacer el reto.", p: "No estamos enfadados. Estamos decepcionados." },
    ],
    g: "Sin mascota: el personaje es el propio periódico, que te riñe con educación cuando rompes la racha. Solo texto.",
    txt: "Tu racha te echa de menos. Sin hache.",
    leg: "No se imita su mascota ni sus colores.",
  },
  {
    id: "x-pantone", n: "Pantone", cuenta: "pantone", tec: "Una ficha de color como imagen de marca", serie: "csh", v: 5,
    que: "La empresa de los códigos de color publica fichas con un color y su nombre, y cada año anuncia el «color del año», que recogen todos los medios.",
    vt: "La ficha es tan sencilla que se reconoce sin logotipo. El anuncio anual es una cita que la prensa espera.",
    s: [
      { chip: "Negro", cod: "#000000" },
      { neg: 1, k: "Cada diciembre", h: "La palabra del año de Ortografía10", p: "La más fallada por nuestros jugadores." },
    ],
    g: "Dos cosas: la ficha del negro para la serie «Cómo se hizo» y, sobre todo, una cita anual propia: «La falta del año», con datos reales de la app, enviada a la prensa cada diciembre.",
    txt: "Nuestro color del año, de todos los años.",
    leg: "Pantone es una marca registrada: la ficha debe tener un diseño propio, sin su nombre ni su logotipo.",
  },
];
