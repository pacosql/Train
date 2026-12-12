// Ortografía 10 — pestaña «Ideas», tanda del 9 de diciembre.
// Catorce «versiones 2» de las ideas que Paco marcó con Sí (campo v2 = id de
// la original) y doce ideas virales nuevas (tanda: 2), varias pensadas para
// España y América a la vez. ideas.js llama a ideas2({ m, logo, chat }).
// Las maquetas son simulaciones: nombres y cifras inventados.

export function ideas2({ m, logo, chat }) {
  const fila = (a, b, yo = false) => `<div class="mv-row ${yo ? "me" : ""}"><span>${a}</span><b>${b}</b></div>`;
  const base = { e: "", tanda: 2 };
  return [
    // ------------------------------------------------------------ versiones 2
    { ...base, id: "duelo2", v2: "duelo", cat: "jue", pt: 9, n: "Duelo al mejor de tres", red: "WhatsApp", tipo: "Reto",
      por: "Tres mangas cortas dan remontadas y revanchas: un duelo deja de ser un enlace y pasa a ser una conversación entera en el grupo.",
      desc: "El duelo ya no es una sola ronda: son tres mangas de cinco preguntas con las mismas palabras para los dos. Se ve el marcador manga a manga, la revancha está a un toque y al final sale una tarjeta con el resultado («Ana 2, Leo 1») lista para el grupo. Sin registrarse.",
      pasos: ["Envías el enlace del duelo.", "Jugáis tres mangas de cinco preguntas, cada uno cuando puede.", "Sale la tarjeta con el marcador y el botón «Revancha»."],
      mq: () => [
        m("1. Marcador", `<p class="mv-k">Duelo al mejor de tres</p>${fila("Manga 1", "Ana 5, Leo 4")}${fila("Manga 2", "Ana 3, Leo 5")}${fila("Manga 3", "En juego", true)}<div class="mv-btn neg">Jugar la manga 3</div>`),
        m("2. La tarjeta", `${logo}<div class="mv-big">2 a 1</div><p>Ana gana a Leo en el duelo de hoy.</p><div class="mv-btn neg">Revancha</div>`, { app: "WhatsApp" }),
      ] },
    { ...base, id: "liga2", v2: "liga", cat: "jue", pt: 8, n: "Liga de grupo con resumen del domingo", red: "WhatsApp / aula", tipo: "Juego",
      por: "El resumen semanal hace el trabajo de difusión solo: cada domingo el grupo recibe un mensaje que nombra a todos y pica a los de abajo.",
      desc: "La liga semanal, con jornadas y un resumen automático cada domingo listo para pegar en el grupo: quién sube, quién baja, el jugador de la semana y el farolillo rojo. Crear la liga cuesta diez segundos: un nombre y un enlace.",
      pasos: ["Creas la liga «Familia García» y pegas el enlace en el grupo.", "Cada partida de la semana suma.", "El domingo, la app te da el resumen para reenviar."],
      mq: () => [
        m("1. La clasificación", `<p class="mv-k">Familia García, jornada 4</p>${fila("1. Abuela Pili", "412")}${fila("2. Tú", "398", true)}${fila("3. Marcos", "305")}${fila("4. Tío Juan", "120")}<p class="mv-sm">Quedan dos días.</p>`),
        m("2. El resumen", chat("Familia García", [[1, "Liga Ortografía10, jornada 4. Gana la abuela Pili con 412 puntos. Sube Marcos. Farolillo rojo: el tío Juan."], [0, "Esto no queda así."]]), { app: "WhatsApp" }),
      ] },
    { ...base, id: "carteles2", v2: "carteles", cat: "mkt", pt: 8, n: "Caza de carteles con mapa", red: "Instagram / X", tipo: "Marketing",
      por: "El mapa añade orgullo local y un motivo para participar desde cualquier ciudad de España o de América; el crédito con nombre premia a quien envía.",
      desc: "Quien ve un cartel con falta le hace una foto y la sube. La app tapa caras y matrículas, lo coloca en un mapa («Sevilla lleva 14 carteles; Bogotá, 9») y, si entra en el juego, sale con el nombre de quien lo cazó. Cada mes, un «cazador del mes».",
      pasos: ["Haces la foto y marcas la falta.", "La app tapa caras y matrículas y lo sitúa en el mapa.", "Si lo elegimos, sale en el juego con tu nombre."],
      mq: () => [
        m("1. Lo envías", `<div class="mv-card"><b>SE BENDE PISO</b><p>Has marcado: «BENDE».</p></div><p class="mv-sm">Ciudad: Murcia.</p><div class="mv-btn neg">Enviar cartel</div>`),
        m("2. El mapa", `<p class="mv-k">Carteles cazados</p>${fila("Sevilla", "14")}${fila("Bogotá", "9")}${fila("Murcia", "8", true)}${fila("Lima", "6")}<p class="mv-sm">Cazadora del mes: Lucía, con cinco carteles.</p>`),
      ] },
    { ...base, id: "polemica2", v2: "polemica", cat: "mkt", pt: 9, n: "Encuesta polémica con veredicto", red: "Instagram / X", tipo: "Marketing",
      por: "Votar a ciegas y descubrir después de qué lado estás es el mecanismo que más comentarios genera; elegir bando invita a compartirlo.",
      desc: "Primero votas sin ver nada. Después aparece lo que ha votado la gente y, al lado, lo que dice hoy la RAE, con la explicación en dos líneas. El botón «Compartir mi bando» crea una imagen: «Estoy con el 38 % que escribe solo sin tilde. La RAE también».",
      pasos: ["Votas: ¿«solo» o «sólo»?", "Ves el porcentaje de la gente y el veredicto de la RAE.", "Compartes tu bando."],
      mq: () => [
        m("1. Votas a ciegas", `<p class="mv-k">La polémica de hoy</p><div class="mv-mid">«Solo quiero un café»</div><div class="mv-2"><span>solo</span><span>sólo</span></div>`),
        m("2. El veredicto", `<div class="mv-poll"><div style="width:38%">solo, 38 %</div></div><div class="mv-poll"><div style="width:62%">sólo, 62 %</div></div><p class="mv-sm">La RAE: sin tilde como norma general. Desde 2010 solo se admite, y es opcional, si hay riesgo de ambigüedad.</p><div class="mv-btn neg">Compartir mi bando</div>`),
      ] },
    { ...base, id: "famosos2", v2: "famosos", cat: "mkt", pt: 7, n: "Las erratas de la semana", red: "X / Instagram / boletín", tipo: "Marketing",
      por: "Un boletín semanal crea cita fija y se reenvía; sin nombres propios no hay riesgo de derechos ni de señalar a nadie.",
      desc: "Cada viernes, cinco erratas reales vistas esa semana en titulares, rótulos de televisión y anuncios, sin decir de quién son. Primero se juegan («¿La habrías visto?») y luego se explican. Llega por correo y como carrusel.",
      pasos: ["El viernes recibes las cinco erratas.", "Juegas a encontrarlas.", "Compartes cuántas has visto: «Cuatro de cinco»."],
      mq: () => [
        m("Viernes", `<p class="mv-k">Las erratas de la semana</p><div class="mv-card"><b>«El equipo a ganado tres partidos seguidos»</b><p>Rótulo de un informativo.</p></div><div class="mv-btn neg">Encontrar la errata</div><p class="mv-sm">Errata 1 de 5</p>`),
      ] },
    { ...base, id: "pegatinas2", v2: "pegatinas", cat: "vir", pt: 7, n: "Pegatinas para corregir con cariño", red: "WhatsApp / Telegram", tipo: "Marketing",
      por: "Corregir a alguien en un grupo es incómodo; una pegatina simpática lo hace por ti, y cada una lleva la marca a un grupo nuevo.",
      desc: "Un paquete de pegatinas pensado para una situación concreta: alguien escribe una falta en el grupo. «Era a ver», «Con tilde, por favor», «Sin hache, gracias», «La coma salva vidas». En blanco y negro, con el logotipo pequeño. Al mantener pulsada una pegatina se abre la regla en la app.",
      pasos: ["Descargas el paquete desde la app.", "Alguien escribe «haber si quedamos».", "Respondes con la pegatina «Era a ver»."],
      mq: () => [
        m("En el grupo", chat("Pádel jueves", [[0, "Haber si quedamos el jueves"], [1, "<b>Era «a ver»</b><br><small>Ortografía10</small>"], [0, "Ya estamos…"]]), { app: "WhatsApp" }),
      ] },
    { ...base, id: "profe2", v2: "profe", cat: "lan", pt: 9, n: "Modo profe en treinta segundos", red: "Aula / Classroom", tipo: "Lanzamiento",
      por: "Si el profe no tiene que registrar alumnos ni instalar nada, lo usa mañana mismo; el informe de palabras falladas le da un motivo para repetir cada semana.",
      desc: "El profesor elige una regla, y la app le da un código QR para proyectar en la pizarra. Los alumnos entran con su nombre, sin cuenta. Al acabar, el profe ve la nota media y las cinco palabras que más ha fallado la clase, con una tarea de repaso ya preparada para enviar.",
      pasos: ["Eliges «b y v» y proyectas el QR.", "La clase juega diez preguntas.", "Recibes el informe y reenvías la tarea de repaso."],
      mq: () => [
        m("1. En la pizarra", `<p class="mv-k">6.º A, b y v</p><div class="mv-sq" style="margin:20px auto"><b>QR</b><small>ortografia10.com/c/6a</small></div><p class="mv-sm" style="text-align:center">Han entrado 23 de 25.</p>`),
        m("2. El informe", `<div class="mv-h">Media: 7,4</div><p class="mv-k">Lo que más ha fallado la clase</p>${fila("absorber", "14 fallos")}${fila("hierba", "11 fallos")}${fila("vaya", "9 fallos")}<div class="mv-btn neg">Enviar repaso</div>`),
      ] },
    { ...base, id: "insignias2", v2: "insignias", cat: "jue", pt: 6, n: "Insignias con niveles y rareza", red: "Instagram / dentro de la app", tipo: "Juego",
      por: "Saber que una insignia «solo la tiene el 3 %» la convierte en algo de lo que presumir; los niveles dan un motivo para volver a por la siguiente.",
      desc: "Cada insignia tiene tres niveles (bronce, plata y oro) y enseña cuánta gente la ha conseguido. Las más raras se pueden fijar en tu perfil y compartir en una vitrina: «Maestra de la hache, oro. Solo la tiene el 3 %».",
      pasos: ["Consigues «Maestro de la hache» en bronce.", "Ves que el oro solo lo tiene el 3 %.", "Lo logras y compartes tu vitrina."],
      mq: () => [
        m("Tu vitrina", `<p class="mv-k">Insignias de Lucía</p>${fila("Maestra de la hache, oro", "3 %")}${fila("Cien tildes seguidas, plata", "12 %")}${fila("Siete días sin faltas, bronce", "41 %")}<div class="mv-btn neg">Compartir vitrina</div>`),
      ] },
    { ...base, id: "influ2", v2: "influ", cat: "lan", pt: 9, n: "Reto de divulgadores por equipos", red: "Instagram / TikTok", tipo: "Lanzamiento",
      por: "Si cada divulgador tiene su propio equipo y su marcador, tiene un motivo para insistir a sus seguidores toda la semana, no solo el primer día. Sumar cuentas de México, Argentina o Colombia multiplica el alcance.",
      desc: "Cada divulgador de lengua recibe su enlace. Sus seguidores juegan «en su equipo» y un marcador público enseña qué comunidad escribe mejor. Con cuentas de España y de América, se convierte en un pique sano entre países.",
      pasos: ["Cinco divulgadores publican su enlace el mismo día.", "Sus seguidores juegan por su equipo.", "El domingo se anuncia el equipo ganador."],
      mq: () => [
        m("Marcador", `<p class="mv-k">Reto de divulgadores, día 3</p>${fila("Equipo de la profe Sara", "8,41")}${fila("Equipo de Lengua en un minuto", "8,36")}${fila("Equipo de Don Tilde", "8,02")}<p class="mv-sm">Nota media de cada equipo. Faltan cuatro días.</p>`, { app: "Instagram" }),
      ] },
    { ...base, id: "diadellibro2", v2: "diadellibro", cat: "lan", pt: 9, n: "23 de abril: el reto de todos los países", red: "Prensa / colegios", tipo: "Lanzamiento",
      por: "El 23 de abril es a la vez el Día del Libro y el Día de la Lengua Española (así lo celebra la ONU): la misma fecha sirve en Madrid, en Ciudad de México y en Buenos Aires, y da titular a la prensa de cada país.",
      desc: "El reto de veinticuatro horas ya no es nacional: participan todos los países que hablan español, cada uno con su marcador. La prensa de cada país tiene su propio dato («Colombia, segunda en tildes») y los colegios pueden apuntarse como clase.",
      pasos: ["El 23 de abril se abre el reto a medianoche.", "Cada acierto suma a tu país.", "Al día siguiente se publica la clasificación."],
      mq: () => [
        m("En directo", `<p class="mv-k">23 de abril, reto de la lengua</p>${fila("México", "1.204.330")}${fila("España", "1.198.021", true)}${fila("Colombia", "804.117")}${fila("Argentina", "790.455")}<p class="mv-sm">Aciertos de hoy. Quedan seis horas.</p><div class="mv-btn neg">Sumar para España</div>`),
      ] },
    { ...base, id: "betaprofes2", v2: "betaprofes", cat: "lan", pt: 8, n: "Beta con profes embajadores", red: "Correo / colegios", tipo: "Lanzamiento",
      por: "Un profe que se siente pionero la recomienda en su claustro y en redes; diez de España y diez de América prueban la app con los dos usos del idioma antes de abrir.",
      desc: "La beta con veinte profesores, mejorada: la mitad de España y la mitad de América, un grupo donde opinan cada semana, y al final un diploma de «centro pionero» para colgar en la web del colegio. Los que quieran pasan a ser embajadores con su propio enlace.",
      pasos: ["Invitas a veinte profes de varios países.", "Prueban la app un mes con su clase.", "Reciben el diploma de centro pionero y su enlace de embajador."],
      mq: () => [
        m("El diploma", `${logo}<div class="mv-card" style="text-align:center"><b>Centro pionero</b><p>Colegio San Pablo</p><p class="mv-sm">Probó Ortografía10 antes de su lanzamiento.</p></div>`),
      ] },
    { ...base, id: "nota2", v2: "nota", cat: "vir", pt: 8, n: "Mi nota, con evolución", red: "Instagram / LinkedIn", tipo: "Compartir",
      por: "Una nota sola es una foto; una nota que sube es una historia. «De 6,8 a 8,1 en un mes» se comparte mucho más que un número.",
      desc: "El boletín de notas añade lo que ha cambiado: «Hace un mes: 6,8. Hoy: 8,1», la categoría que más ha subido y tu asignatura pendiente. Hay dos formatos: vertical para historias y horizontal, más serio, para LinkedIn.",
      pasos: ["Juegas durante un mes.", "La app compara tu nota de hoy con la de hace un mes.", "Compartes tu subida."],
      mq: () => [
        m("Tu boletín", `${logo}<div class="mv-big">8,1</div><p>Hace un mes: 6,8</p>${fila("Lo que más sube: tildes", "+2,3")}${fila("Asignatura pendiente: b y v", "6,2")}<div class="mv-btn neg">Compartir mi subida</div>`),
      ] },
    { ...base, id: "solo102", v2: "solo10", cat: "mkt", pt: 9, n: "«Solo el 10 %», país por país", red: "Instagram / TikTok", tipo: "Marketing",
      por: "El mismo dato, repartido por países, da un post distinto para cada público y pica el orgullo: nadie quiere que su país sea el que más falla.",
      desc: "La palabra más fallada de la semana, ahora con el dato de cada país: «En España la falla el 91 %; en México, el 88 %». Sale como vídeo corto con cuenta atrás de tres segundos para que quien lo ve responda antes de ver la solución.",
      pasos: ["El lunes la app calcula la palabra más fallada.", "Se crea el vídeo con la cuenta atrás.", "La gente comenta su respuesta y su país."],
      mq: () => [
        m("El vídeo", `${logo}<p class="mv-k">Solo el 10 % la escribe bien</p><div class="mv-mid">¿exuberante o exhuberante?</div><div class="mv-big">3</div><p class="mv-sm">En España la falla el 91 %; en México, el 88 %.</p>`, { app: "TikTok", negro: true }),
      ] },
    { ...base, id: "portada2", v2: "portada", cat: "dis", pt: 9, n: "Portada de periódico con tu ciudad", red: "Instagram / WhatsApp", tipo: "Compartir",
      por: "Con la ciudad en la cabecera, la portada parece un diario local de verdad y la comparten también los que no han jugado. La versión de duelo nombra a dos personas: doble difusión.",
      desc: "La portada ahora lleva tu ciudad en la cabecera («La Gaceta de Murcia»), la fecha de hoy y un titular distinto según lo que hayas hecho: un diez, una racha o un duelo ganado («Ana derrota a Leo por nueve a siete»). Se puede elegir entre tres estilos de diario.",
      pasos: ["Ganas un duelo o sacas un diez.", "Eliges tu ciudad y el estilo de diario.", "Compartes la portada."],
      mq: () => [
        m("La portada", `<div class="mv-news"><small>La Gaceta de Murcia, 9 de diciembre</small><b>Ana derrota a Leo por nueve a siete</b><p>La murciana no falló ni una tilde. Leo pide la revancha.</p></div><div class="mv-btn neg">Compartir portada</div>`),
      ] },

    // ------------------------------------------------------------ ideas nuevas
    { ...base, id: "mundial", cat: "vir", pt: 10, n: "El Mundial de la ortografía", red: "Todas / prensa", tipo: "Competición",
      por: "Más de veinte países comparten idioma y rivalidad deportiva: un marcador por países convierte cada partida en un gesto de orgullo y da noticia en cada uno de ellos.",
      desc: "Cada jugador elige su país al entrar. Durante un mes, la nota media de cada país sube y baja en una clasificación pública, con eliminatorias cada semana: «España contra Argentina, cuartos de final». Gana el país que mejor escribe, no el que más gente tiene.",
      pasos: ["Eliges tu país.", "Cada partida cuenta para la nota media de tu país.", "Cada semana hay un cruce, hasta la final."],
      mq: () => [
        m("Cuartos de final", `<p class="mv-k">Mundial de la ortografía</p><div class="mv-vs"><span>España<br><b>8,12</b></span><span>Argentina<br><b>8,09</b></span></div><p class="mv-sm">Termina el domingo. Tu última partida: 9 de 10.</p><div class="mv-btn neg">Jugar por España</div>`),
        m("El aviso", chat("Primos", [[1, "Vamos perdiendo contra Argentina por tres centésimas. Jugad una partida hoy."], [0, "Voy."]]), { app: "WhatsApp" }),
      ] },
    { ...base, id: "maldita", cat: "dis", pt: 9, n: "Tu palabra maldita", red: "Instagram / WhatsApp", tipo: "Compartir",
      por: "Confesar un punto débil con humor se comparte mejor que presumir; y la pregunta «¿cuál es la tuya?» pide respuesta.",
      desc: "La app sabe qué palabra fallas más. Con ella crea una tarjeta: «Mi palabra maldita es exuberante. La he fallado siete veces. ¿Cuál es la tuya?». Quien la abre juega cinco preguntas y descubre la suya.",
      pasos: ["Juegas unos días.", "La app detecta la palabra que más fallas.", "Compartes tu palabra maldita y retas a descubrir la de los demás."],
      mq: () => [
        m("La tarjeta", `${logo}<p class="mv-k">Mi palabra maldita</p><div class="mv-mid">exuberante</div><p>La he fallado siete veces (le pongo una hache).</p><p class="mv-sm">¿Cuál es la tuya?</p>`, { app: "Instagram" }),
      ] },
    { ...base, id: "notamensaje", cat: "dis", pt: 8, n: "Ponle nota a tu último mensaje", red: "WhatsApp / X", tipo: "Herramienta",
      por: "Es útil de verdad (revisar un mensaje importante) y a la vez un juego: la gente pega mensajes de amigos para sacarles la nota y lo comparte.",
      desc: "Pegas un mensaje y la app le pone nota del cero al diez, marca las faltas como lo haría un profesor y te da la versión corregida para copiar. Todo ocurre en tu teléfono: el mensaje no se guarda.",
      pasos: ["Pegas el mensaje.", "Ves la nota y las faltas marcadas.", "Copias la versión corregida o compartes la nota."],
      mq: () => [
        m("La corrección", `<div class="mv-card"><p>«<s>Haber</s> si <s>bienes</s> mañana, que te <s>hecho</s> de menos»</p></div><div class="mv-big">4</div><p class="mv-sm">Tres faltas: a ver, vienes, echo.</p><div class="mv-btn neg">Copiar corregido</div>`),
      ] },
    { ...base, id: "racha2", cat: "adi", pt: 8, n: "Racha en pareja", red: "Dentro de la app / WhatsApp", tipo: "Enganche",
      por: "Una racha compartida no se rompe por pereza: nadie quiere ser el que falló al otro. Es el mecanismo que mejor retiene en las apps de aprendizaje.",
      desc: "Eliges a una persona y lleváis una racha común: solo sube el día en que los dos habéis jugado. Si a media tarde falta uno, el otro puede mandarle un aviso con un toque.",
      pasos: ["Invitas a tu hermana a una racha en pareja.", "Cada día jugáis los dos.", "Si falta uno, el otro le avisa."],
      mq: () => [
        m("Vuestra racha", `<p class="mv-k">Tú y Marta</p><div class="mv-big">23</div><p>días seguidos los dos</p>${fila("Tú", "Hecho")}${fila("Marta", "Pendiente", true)}<div class="mv-btn neg">Avisar a Marta</div>`),
      ] },
    { ...base, id: "ganaprofe", cat: "lan", pt: 8, n: "Gana a tu profe", red: "Aula / WhatsApp", tipo: "Reto",
      por: "Ganarle al profesor es el reto más motivador que existe para un alumno, y el profe lo propone encantado porque les hace practicar.",
      desc: "El profesor juega una partida y publica su puntuación para la clase. Los alumnos tienen una semana para superarla. Quien lo consiga recibe la insignia «Gané a mi profe» y sale en la lista de la clase.",
      pasos: ["La profe hace 86 puntos y lanza el reto.", "Los alumnos juegan las veces que quieran.", "El viernes se ve quién la ha superado."],
      mq: () => [
        m("El reto", `<p class="mv-k">Reto de la profe Carmen</p><div class="mv-big">86</div><p>puntos que hay que superar</p>${fila("Lucía", "91")}${fila("Hugo", "88")}${fila("Tú", "79", true)}<div class="mv-btn neg">Intentarlo otra vez</div>`),
      ] },
    { ...base, id: "duotiktok", cat: "dis", pt: 8, n: "Vídeo para responder a dúo", red: "TikTok / Instagram", tipo: "Marketing",
      por: "Los vídeos que dejan un hueco para que el espectador responda al lado (dúos) se multiplican solos: cada respuesta es un vídeo nuevo con la marca.",
      desc: "Vídeos de quince segundos con media pantalla libre: aparecen cinco palabras, una a una, con tres segundos para decir «bien» o «mal» en voz alta. La gente se graba respondiendo al lado y al final ve cuántas ha acertado.",
      pasos: ["Publicamos el vídeo con media pantalla libre.", "La gente se graba respondiendo.", "Cada respuesta enseña la marca a sus seguidores."],
      mq: () => [
        m("El dúo", `<div class="mv-2"><span>absorver<br><small>3 segundos</small></span><span>(tú, respondiendo)</span></div><p class="mv-sm" style="margin-top:14px">Palabra 2 de 5. Di «bien» o «mal» en voz alta.</p>`, { app: "TikTok", negro: true }),
      ] },
    { ...base, id: "sobremesa", cat: "jue", pt: 7, n: "Modo sobremesa: pasa el móvil", red: "En persona", tipo: "Juego",
      por: "Un juego que se juega en grupo con un solo teléfono enseña la app a toda la mesa a la vez: es la demostración más barata que existe.",
      desc: "Un modo para comidas familiares y fiestas: apuntáis los nombres y el móvil va pasando. A cada uno le sale una palabra y tiene cinco segundos. Quien falla queda eliminado; gana quien quede el último.",
      pasos: ["Apuntáis los nombres de la mesa.", "El móvil pasa de mano en mano.", "Quien falla, eliminado. Gana el último."],
      mq: () => [
        m("Turno de la abuela", `<p class="mv-k">Quedan cuatro en la mesa</p><div class="mv-h">Turno de la abuela Pili</div><div class="mv-mid">¿hierba o hierva?</div><p class="mv-sm" style="text-align:center">«El campo está lleno de ___».</p><div class="mv-big">5</div>`),
      ] },
    { ...base, id: "dieces", cat: "vir", pt: 8, n: "El cuadro de honor del día", red: "Dentro de la app / X", tipo: "Reconocimiento",
      por: "Ver tu nombre en una lista pública que se borra a medianoche da prisa por conseguirlo hoy y ganas de enseñarlo antes de que desaparezca.",
      desc: "Quien saca un diez en el reto del día entra en el cuadro de honor de hoy, con su nombre y su ciudad. A medianoche se borra y empieza otro. Se puede compartir la captura: «Hoy estoy en el cuadro de honor».",
      pasos: ["Sacas un diez en el reto del día.", "Tu nombre entra en el cuadro de honor.", "Lo compartes antes de medianoche."],
      mq: () => [
        m("Hoy", `<p class="mv-k">Cuadro de honor, 9 de diciembre</p>${fila("Lucía, Murcia", "10")}${fila("Mateo, Lima", "10")}${fila("Tú, Madrid", "10", true)}<p class="mv-sm">Hoy lo han logrado 312 personas. Se borra a medianoche.</p>`),
      ] },
    { ...base, id: "dosorillas", cat: "mkt", pt: 8, n: "Serie «Las dos valen»", red: "Instagram / TikTok", tipo: "Marketing",
      por: "Enseña que el español de América y el de España son igual de correctos: une en vez de enfrentar, y quita el miedo a que la app «sea de España».",
      desc: "Una serie de publicaciones con parejas que cambian según el país y están bien las dos: vídeo y video, chófer y chofer, béisbol y beisbol, cóctel y coctel. Cada una pregunta «¿Cómo lo dices tú?» y la gente responde con su país.",
      pasos: ["Publicamos una pareja cada semana.", "La gente comenta cómo lo dice y de dónde es.", "El enlace lleva al ejercicio «Las dos orillas»."],
      mq: () => [
        m("La publicación", `${logo}<p class="mv-k">Las dos valen</p><div class="mv-2"><span>vídeo<br><small>España</small></span><span>video<br><small>América</small></span></div><p class="mv-sm" style="margin-top:12px">¿Cómo lo dices tú?</p>`, { app: "Instagram" }),
      ] },
    { ...base, id: "sietedias", cat: "jue", pt: 8, n: "Reto de siete días sin faltas", red: "Instagram / WhatsApp", tipo: "Reto",
      por: "Los retos con principio y final («siete días») se empiezan con más facilidad que un hábito sin fecha, y el calendario a medio rellenar pide terminarlo.",
      desc: "Siete días, una regla cada día y un calendario que se va rellenando. Al completarlo, un diploma con tu nombre. Se puede hacer en grupo: todos empiezan el lunes y se ve quién sigue vivo.",
      pasos: ["Te apuntas el lunes, solo o con amigos.", "Cada día, cinco minutos de una regla.", "El domingo recibes el diploma."],
      mq: () => [
        m("Día 4 de 7", `<p class="mv-k">Reto de siete días</p>${fila("Lunes: la hache", "Hecho")}${fila("Martes: b y v", "Hecho")}${fila("Miércoles: tildes", "Hecho")}${fila("Jueves: a ver y haber", "Hoy", true)}<p class="mv-sm">Siguen en el reto seis de tus ocho amigos.</p>`),
      ] },
    { ...base, id: "bio", cat: "vir", pt: 6, n: "Tu nota en la bio", red: "Instagram / LinkedIn", tipo: "Compartir",
      por: "Una línea en la biografía se ve cada vez que alguien visita el perfil: es publicidad permanente y gratuita, y funciona como sello de calidad personal.",
      desc: "La app te da una línea para tu biografía y un enlace: «Escribo con un 9,2 en Ortografía10». El enlace enseña tu nota al día, así que no se puede inventar, y reta a quien lo abre a medirse.",
      pasos: ["Llegas a un nueve de nota.", "Copias tu línea y tu enlace.", "Lo pegas en tu biografía."],
      mq: () => [
        m("Tu perfil", `<div class="mv-card"><b>Lucía Martín</b><p>Periodista. Murcia.</p><p>Escribo con un 9,2 en Ortografía10.</p><p><u>ortografia10.com/lucia</u></p></div>`, { app: "Instagram" }),
      ] },
    { ...base, id: "faltadelano", cat: "mkt", pt: 8, n: "La falta del año", red: "Prensa / X", tipo: "Marketing",
      por: "Las «palabras del año» salen en todos los medios cada diciembre; «la falta del año», con datos propios y votación popular, tiene el mismo gancho y nadie la hace.",
      desc: "En diciembre, la app publica las diez faltas más repetidas del año según sus datos y abre una votación para elegir «la falta del año». El resultado se envía a los medios con cifras por país.",
      pasos: ["La app calcula las diez faltas más repetidas.", "La gente vota durante una semana.", "Se anuncia la ganadora con una nota de prensa."],
      mq: () => [
        m("La votación", `<p class="mv-k">La falta del año</p><div class="mv-poll"><div style="width:41%">haber si…, 41 %</div></div><div class="mv-poll"><div style="width:33%">a sido, 33 %</div></div><div class="mv-poll"><div style="width:26%">haver, 26 %</div></div><div class="mv-btn neg">Votar</div>`),
      ] },
  ];
}
