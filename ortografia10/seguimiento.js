// Panel de seguimiento de la portada de Ortografía10.
//
// Cada vez que se publica una mejora se añade AQUÍ una entrada, arriba del
// todo, con est: "revisa". Cuando Paco pide algo nuevo sobre ese mismo
// apartado, se da por revisada y pasa a est: "revisado".
//
//   n   número fijo de referencia. NO lo escribas a mano: lo pone
//       python3 ortografia10/tools/seguimiento_horas.py (ejecútalo antes del commit)
//   f   fecha de publicación (AAAA-MM-DD)
//   h   hora de publicación, OBLIGATORIA, en hora de España (Europe/Madrid),
//       con formato "HH:MM" de 24 horas. Sácala con:
//         TZ=Europe/Madrid date +%H:%M
//       El panel se ordena solo por fecha y hora (lo último, arriba), así que
//       da igual en qué posición del array pongas la entrada.
//   ap  apartado (Portada, App, App 2, Instagram, Juegos, Ideas, Citas…)
//   t   qué se ha hecho, en una línea (sin punto final)
//   d   detalle breve de qué mirar (con punto final)
//   url enlace relativo a ortografia10/ para ir a revisarlo
//   zona (opcional) área de la App a la que pertenece, para la fila de arriba
//       del menú: "portada", "reto", "progreso", "jugar", "entrenar", "videos",
//       "reglas"
//       o "frase" (o una lista con varias). Si falta, se deduce de ap y t.
//   pasos (opcional) lista numerada que se pinta debajo del detalle
//   nota  (opcional) párrafo final, debajo de los pasos
//
// DECISIONES. Las entradas con dec se pintan en el apartado «Decisiones» del
// panel, no en «Seguimiento»:
//   dec: "pendiente"  por decidir. Lleva en url una página de lectura propia
//                     en temas/ (plantilla: temas/letra.html; estilos en
//                     temas/tema.css) que muestra arriba el número de la entrada.
//   dec: "decidido"   ya decidido por Paco. f es la fecha de la decisión y
//                     r (obligatorio) dice en una o dos frases qué se decidió.
//   area (obligatorio en las decisiones): "juegos", "viralidad", "amigos",
//                     "instagram" o "general". La portada las agrupa por área.
//   tablero (opcional): carril del Kanban (kanban.html) si no coincide con el
//                     área. Hoy solo "menores": TODA decisión sobre menores de
//                     edad lo lleva, sea cual sea su área.
//   hecho: true       (solo en las decididas) ya está aplicado o construido.
//                     Sin él, la tarjeta sale en «Decidido, por hacer».
//   Cuando Paco decide una pendiente, pásala a "decidido" y escribe su r.
export const SEGUIMIENTO = [
  {
    n: 172, f: "2026-12-23", h: "11:48", ap: "Reglas", est: "revisa", zona: "reglas",
    t: "Reglas nuevas: 66 reglas con 853 preguntas, escritas y listas para leer (todavía no salen en la App)",
    d: "Son las que la guía de aprendizaje daba como pendientes de escribir: acentuación, puntuación, números y abreviaturas, mayúsculas, juntas o separadas y el bloque «El buen uso». Toca una regla para ver su ficha y sus preguntas, con la respuesta correcta en negrita. Arriba se filtra por nivel.",
    url: "reglas_nuevas/",
  },
  {
    n: 171, f: "2026-12-23", h: "11:36", ap: "App", est: "revisa", zona: ["entrenar", "videos", "reglas", "progreso"],
    t: "Versión nueva de la App según la guía: Entrenar, Vídeos cortos, Índice y progreso por niveles (en diseño; la App publicada no cambia)",
    d: "Entrenar entra directo a la pregunta que toca y, al fallar, enseña la regla en corto. Vídeos cortos empieza a pasar vídeos sin menús. Índice ordena las reglas por bloques y categorías, y aparte las habilidades, y desde todo se puede entrenar. Tu progreso da una nota por nivel (Básico, Medio y Avanzado), dice qué reglas faltan en cada uno y ofrece la prueba de nivel. En «Tipos de ejercicio» se prueba y se valora cada mecánica.",
    url: "nueva/",
  },
  {
    n: 170, f: "2026-12-23", h: "11:30", ap: "Frase del día", est: "revisa", zona: "frase",
    t: "Frases: 18 citas de autor nuevas de mucho impacto, 14 de ellas con un 5",
    d: "Con «Sin valorar», tipo «Citas de autor» e impacto «5» vuelven a salir frases: Manrique, Lope, Quevedo, sor Juana, Larra, Campoamor, Bécquer, Machado, Miguel Hernández, Huidobro, Quino y Galeano. Cada una dice con qué dos fuentes se ha comprobado.",
    url: "./?zona=frase",
  },
  {
    n: 169, f: "2026-12-23", h: "10:33", ap: "Frase del día", est: "revisado", zona: "frase",
    t: "Frases: cada una con su impacto del 1 al 5, para ordenar y filtrar, y 44 frases nuevas de mucho impacto",
    d: "Cada tarjeta lleva una línea «Impacto»: nuestra estimación de las ganas que da de compartirla o de volver (5, se comparte sola; 1, antigua o cuesta entenderla), con «tiene gracia» o «es curiosa» cuando toca. La lista sale ya con las de más impacto arriba, y hay filtro «Impacto» y selector «Orden». A igual nota tuya, el motor elige antes la de más impacto. Nuevas: 41 curiosidades de la lengua y tres greguerías de Gómez de la Serna. Ya son 1044.",
    url: "./?zona=frase",
  },
  {
    n: 168, f: "2026-12-23", h: "09:54", ap: "Frase del día", est: "revisado", zona: "frase",
    t: "Frases: mil validadas, con país y años de cada autor, filtro por país, leyenda y curiosidades",
    d: "Cada tarjeta dice quién es el autor, sus años y su país; los refranes dicen que no tienen autor y, si se recogen en un país concreto, cuál. Hay filtro «País» y una leyenda que explica cada dato. Ya son mil: 203 citas de autor, 785 refranes y doce curiosidades de la lengua. Nuevas: 44 citas del Quijote y 31 de Martín Fierro cotejadas en dos ediciones, refranes de Chile y más de 300 refranes. Todos los autores son de España o de América: Benedetti era uruguayo.",
    url: "./?zona=frase",
  },
  {
    n: 167, f: "2026-12-23", h: "09:44", ap: "Frase del día", est: "revisa", zona: "frase",
    t: "Frases: nota del 1 al 5, categorías, motor que elige según fecha y lugar, y 458 refranes nuevos",
    d: "Cada frase se valora del 1 al 5 (1 y 2 es no; 3, 4 y 5 es sí). Hay filtros por tipo y por categoría: Navidad, Reyes, Semana Santa, meses, lugar y «En pruebas», entre otras. La vista «Motor» simula qué frase saldría cada día para casi todo el mundo y para una persona de un lugar concreto. Hay 589 frases validadas; faltan para las mil las curiosidades y los dichos de cada lugar.",
    url: "./?zona=frase",
  },
  {
    n: 166, f: "2026-12-22", h: "20:11", ap: "Progreso", est: "revisa", zona: "progreso",
    t: "Índice por estado en las variantes de progreso: Me gusta, Por clasificar, Descartadas y Publicadas anteriormente",
    d: "Encima de las miniaturas hay cinco botones con su recuento, iguales que los de la página de la portada. Al entrar ves las que no has descartado; pulsa un apartado para ver solo esas.",
    url: "./progreso/",
  },
  {
    n: 165, f: "2026-12-22", h: "20:05", ap: "Redes sociales", est: "revisa",
    t: "Los simuladores salen vacíos y los llenas tú al publicar cada sugerencia",
    d: "Ya no hay publicaciones de ejemplo: cada red muestra la cuenta recién creada hasta que publiques algo. En «Sugerencias», el botón «Publicar» abre la lista de redes y formatos que admite esa idea (Instagram como reel, TikTok como vídeo, YouTube como Short…), sin nada marcado: marcas los que quieras y solo eso aparece en los simuladores.",
    url: "./redes/",
  },
  {
    n: 164, f: "2026-12-22", h: "20:09", ap: "Portada de la App", est: "revisa", zona: "portada",
    t: "Índice por estado en las variantes de la portada",
    d: "Encima de las variantes hay cinco apartados con su recuento: «Sin descartar», «Me gusta», «Por clasificar», «Descartadas» y «Publicadas anteriormente». Al tocar uno, solo se ven esas. «Por clasificar» son las que aún no has marcado ni descartado. «Publicadas anteriormente» recoge las que estuvieron publicadas en la App y ya no lo están.",
    url: "./portada/",
  },
  {
    n: 163, f: "2026-12-22", h: "20:06", ap: "Progreso", est: "revisa", zona: "progreso",
    t: "La pantalla de hoy, limpia (23), y cinco variaciones con la gráfica (24 a 28); la gráfica se toca y enseña toda la historia",
    d: "La 23 es la 00 sin el bloque de explicaciones: casillas, nota por área y últimos retos. De la 24 a la 28 se añade la gráfica en distintos sitios. Toca cualquier gráfica para ver la nota desde el primer día, con la primera nota, la mejor y la de hoy; tócala otra vez para volver.",
    url: "./progreso/",
  },
  {
    n: 162, f: "2026-12-22", h: "20:04", ap: "Portada", est: "revisa",
    t: "Al descartar, la tarjeta se queda en su sitio, tachada, y la pantalla no se mueve",
    d: "En todas las pantallas donde descartas o valoras, lo que marcas sigue donde estaba, tachado o atenuado, y deja de salir la próxima vez que entres. Si vuelves a pulsar «Descartada», se recupera. Vale para las variantes de la portada, del progreso, de la tarjeta de compartir y de cómo se tacha; para la prueba A/B, Redes sociales, Instagram, las citas, las ideas, las versiones de los juegos y las versiones del marcador.",
    url: "./portada/",
  },
  {
    n: 161, f: "2026-12-22", h: "20:02", ap: "Por decidir", est: "revisa", dec: "pendiente", area: "general", zona: "progreso",
    t: "Las trece categorías: qué cabe en cada una, qué falta y qué añadiría",
    d: "«Las que más se escriben mal» se llama ya «Errores comunes». La página explica qué reglas hay dentro de cada categoría, qué tipos de falta no caben hoy en ninguna y mi propuesta: partir «Otras letras» en dos con nombre propio y añadir «Números y abreviaturas».",
    url: "temas/categorias.html",
  },
  {
    n: 160, f: "2026-12-22", h: "20:00", ap: "Portada", est: "revisa", zona: "reto",
    t: "Diez variaciones de la tarjeta publicada, sin nombre y con el resultado en palabras",
    d: "Las nuevas (28 a 37) parten de la publicada: el bloque sube un poco, el resultado se escribe «2 de 10 bien en 2 minutos» y «¿Me superas?» y la marca de abajo son más grandes. En todas las tarjetas se ha quitado el nombre y la barra del resultado, y la 01 va alineada a la izquierda. La tarjeta de la App también sale ya sin nombre.",
    url: "tarjeta/",
  },
  {
    n: 159, f: "2026-12-22", h: "19:56", ap: "Portada de la App", est: "revisa", zona: "portada",
    t: "Trece variaciones más de la portada, de la 18 a la 30, cuidando la cabecera, y el enlace de las citas más discreto",
    d: "La 18 es exactamente la portada de hoy con la frase del día arriba. De la 19 a la 25 cambia la cabecera y se conserva el marcador de cuatro casillas: una sola línea, marcador en caja, franja negra, cabecera de periódico, logo partido, saludo grande y líneas finas. De la 26 a la 30 se mezclan con lo que te gusta de la 04 y la 06. La cabecera de la variante publicada vale para toda la App. Además, «Ver citas de días anteriores» ya no va en negrita: es un enlace del mismo tamaño que el lema.",
    url: "./portada/",
  },
  {
    n: 158, f: "2026-12-22", h: "19:54", ap: "App", est: "revisa", zona: "frase",
    t: "Citas de días anteriores: solo la lista, de quince en quince con «Ver más»",
    d: "Se ha quitado la línea de explicación de debajo del título. La pantalla enseña las quince últimas y, si hay más, un botón «Ver más» que añade otras quince. Hoy solo hay una, la de Cervantes, así que el botón no aparece todavía.",
    url: "app/",
  },
  {
    n: 157, f: "2026-12-22", h: "19:51", ap: "Portada de la App", est: "revisa", zona: "portada",
    t: "Ocho variaciones más de la portada, de la 10 a la 17, a partir de la 04",
    d: "Todas llevan arriba las tres cifras en una fila (tu nota, faltas en dos folios y gazapos en diez mensajes), que es lo que te ha gustado de la 04. Cambia lo demás: con la lista de siempre, botones sin texto, cifras en negro, cifras grandes, seis botones iguales, botones a lo ancho, una cuarta cifra con los días seguidos y una frase bajo cada cifra.",
    url: "./portada/",
  },
  {
    n: 156, f: "2026-12-22", h: "19:48", ap: "Portada de la App", est: "revisa", zona: "portada",
    t: "El hueco encima de «Entrenar» es ya igual que el de las demás entradas del menú",
    d: "Entre la línea del marcador y «Entrenar» había 36 píxeles y entre las demás entradas, 14. Ahora hay 14 en todas. También queda así en las variantes 01 y 02 de la portada.",
    url: "./app/",
  },
  {
    n: 155, f: "2026-12-22", h: "13:30", ap: "Frase del día", est: "revisado", zona: "frase",
    t: "Citas: solo dos estados, «Validada en más de una fuente» o «No ha sido posible validarla»",
    d: "Se han buscado una a una las 99 que estaban como «Localizada». Quedan 130 validadas en más de una fuente y nueve que no ha sido posible validar: están aparte, en el filtro «No validadas», con el motivo, y no se pueden votar ni publicar. Las dos nuevas de esa lista son la de Grijelmo («Nada podrá medir el poder que oculta una palabra») y la de Borges sobre la duda, que solo tiene una fuente.",
    url: "./?zona=frase",
  },
  {
    n: 154, f: "2026-12-22", h: "13:12", ap: "Frase del día", est: "revisa", zona: "frase",
    t: "Filtro «Ya han salido» en las citas para votar",
    d: "Junto a «Descartadas» hay un filtro con las citas que ya han salido en la App, y cada una lo dice en su tarjeta. Hoy solo está la de Cervantes, que es la frase fija; se irá llenando cuando se active el calendario.",
    url: "./?zona=frase",
  },
  {
    n: 153, f: "2026-12-22", h: "13:11", ap: "Redes sociales", est: "revisado",
    t: "Redes sociales rehecho: simuladores de Instagram, TikTok, YouTube, Facebook y LinkedIn, sugerencias y archivos para publicar",
    d: "Tiene tres áreas. «Simuladores» imita cada aplicación (inicio, vídeos verticales, historias, perfil, canal) con lo que publiques. «Sugerencias» reúne las 196 ideas guardadas con «Descartar», «Me gusta» y «Publicar», y un recuadro para decir qué cambiarías. «Para publicar» da cada pieza en su medida exacta (imagen, vídeo o PDF) con su texto, para subirla tú a la cuenta real.",
    url: "./redes/",
    pasos: ["Entra en «Sugerencias» y pulsa «Publicar» en una idea: eliges en qué redes y formatos.", "Vuelve a «Simuladores» y mira cómo queda en cada red.", "En «Para publicar», descarga el archivo y copia el texto cuando quieras subirlo de verdad."],
    nota: "Desde aquí no se publica nada en ninguna cuenta real.",
  },
  {
    n: 152, f: "2026-12-22", h: "13:10", ap: "Portada de la App", est: "revisado", zona: "frase",
    t: "Enlace «Ver citas de días anteriores» al final de la portada de la App",
    d: "Debajo del lema hay un enlace que abre la lista de las frases de los días pasados, de la más reciente a la más antigua. Como la frase sigue fija, hoy solo sale la de Cervantes («Del 8 al 21 de diciembre»); se llenará cuando se active el calendario.",
    url: "app/",
  },
  {
    n: 151, f: "2026-12-22", h: "12:38", ap: "Portada de la App", est: "revisa", zona: "portada",
    t: "Con el reto de hoy hecho, el menú ya no ofrece «Volver a jugar el reto del día»",
    d: "La entrada que quedaba encima de «Entrenar» desaparece cuando ya has hecho el reto; el menú empieza en «Entrenar». El enlace «Volver a jugar» del marcador se queda. Con el reto sin hacer, «Reto del día» sigue saliendo. En las variantes de la portada pasa lo mismo: las listas quitan la entrada y los botones grandes del reto enseñan el resultado («Has sacado 7 de 10 en el reto de hoy») y llevan a verlo y compartirlo.",
    url: "./app/",
  },
  {
    n: 150, f: "2026-12-22", h: "11:13", ap: "Frase del día", est: "revisado", zona: "frase",
    t: "Frase del día: citas para votar, calendario de publicación y citas comprobadas",
    d: "El área tiene dos vistas. En «Citas para votar», cada cita dice cómo se ha comprobado; siete se han retirado por falsas o sin fuente y están en «Retiradas» con el motivo. En «Calendario de publicación» se ve qué cita sale cada día y se pueden mover (arrastrando o con los botones), cambiar o quitar. Todavía no cambia la App.",
    url: "./?zona=frase",
  },
  {
    n: 149, f: "2026-12-22", h: "11:10", ap: "App", est: "revisa", zona: ["reto", "entrenar"],
    t: "Al fallar, el rojo ya no cae sobre una palabra bien escrita",
    d: "En todas las preguntas de la App, si lo que tocas por error no está mal escrito («generación», «Bien», «Aguda», una palabra correcta de la frase), la casilla ya no se pinta de rojo: tiembla, se queda en blanco y pone «Bien escrita» o «No era esta». El rojo queda para el «Mal» y para las opciones que sí son faltas («¿Cómo se escribe?»). En «¿Está bien escrita?», la palabra con la falta se tacha y sale la correcta. En la página de variantes hay cinco formas de marcar el fallo, con «Publicar».",
    url: "tacha/",
  },
  {
    n: 148, f: "2026-12-22", h: "11:08", ap: "Portada de la App", est: "revisa", zona: "portada",
    t: "Área «Portada» en el menú de arriba, con nueve variantes de la portada de la App",
    d: "«Portada» es ahora la primera área de la fila de arriba. Dentro están las variantes de la portada de la App, el menú principal: la A es la de hoy y las demás van numeradas del 01 al 09. Toca una para verla como en el móvil. Cada una tiene «Descartar», «Me gusta» y «Publicar». Al publicar una, pasa a ser la portada de la App. La 01 y la 02 son las antiguas C y D de la prueba A/B de la portada, que ya no hace falta.",
    url: "./portada/",
  },
  {
    n: 147, f: "2026-12-22", h: "11:04", ap: "Progreso", est: "revisa", zona: "progreso",
    t: "Seis variaciones de «La nota en grande» (17 a 22) con las áreas como en la pantalla de hoy y la invitación a entrenar cada una",
    d: "Cada área lleva su nota y su barra, y anima a entrenarla de una forma distinta: «Entrenar» subrayado, un botón, una frase según la nota o el recuadro «Hoy te conviene entrenar». La pantalla de hoy pasa a llevar el número 00.",
    url: "./progreso/",
  },
  {
    n: 146, f: "2026-12-22", h: "10:57", ap: "Progreso", est: "revisado", zona: "progreso",
    t: "Siete variantes más de la pantalla de progreso, de la 10 a la 16",
    d: "Parten de las que te gustan (01, 06, 07 y 08): nota y barras, barras con el antes, dos folios, diez de diez, el ritmo, tres cifras y lo que más has mejorado. Las miniaturas ya no enseñan la barra de desplazamiento.",
    url: "./progreso/",
  },
  {
    n: 145, f: "2026-12-22", h: "10:53", ap: "Reto del día", est: "revisado", zona: "reto",
    t: "Doce variantes de cómo se corrige la palabra mal escrita, para elegir",
    d: "Cada variante es una pregunta que se puede jugar: toca una respuesta y verás cómo se tacha y cómo aparece la forma correcta, al acertar y al fallar. Se puede cambiar el tipo de pregunta (cuatro opciones, frase o cartel) y la palabra de ejemplo. Cada una tiene «Descartar», «Me gusta» y «Publicar». Al pulsar «Publicar», así se corrige en la App, en el reto del día y en Entrenar. La A es como estaba.",
    url: "tacha/",
  },
  {
    n: 144, f: "2026-12-22", h: "10:51", ap: "Progreso", est: "revisado", zona: "progreso",
    t: "Nueve variantes de la pantalla de progreso, con «Descartar», «Me gusta» y «Publicar», y página para elegir categorías",
    d: "El área «Progreso» queda con dos botones. En «Variantes de la pantalla de progreso», toca una para verla como en el móvil y pulsa «Volver»; la que publiques pasa a ser la pantalla de progreso de la App. En «Elegir categorías» decides qué categorías se enseñan.",
    url: "./progreso/",
  },
  {
    n: 143, f: "2026-12-22", h: "10:45", ap: "Portada", est: "revisa", zona: "reto",
    t: "Doce variantes nuevas de la tarjeta de compartir y botón «Publicar»",
    d: "Las nuevas (16 a 27, marcadas «Nueva») siguen la línea de las que no descartaste: puntuación grande, casillas numeradas, negro y cabecera de periódico. Cada tarjeta tiene «Descartar», «Me gusta» y «Publicar». Al pulsar «Publicar», esa es la tarjeta que sale en la App al acabar el reto.",
    url: "tarjeta/",
  },
  {
    n: 142, f: "2026-12-22", h: "10:40", ap: "App", est: "revisa", zona: "reto",
    t: "En «¿Cuál está mal escrita?», la palabra con la falta queda tachada",
    d: "Al responder, la palabra mal escrita sigue en verde, pero tachada y con la forma correcta debajo («munizipal» tachada, «municipal»). Vale para el reto del día y para Entrenar. La explicación ya no repite «Se escribe…». En la simulación de los próximos retos hay además un botón «Pregunta anterior».",
    url: "./retos.html",
  },
  {
    n: 141, f: "2026-12-22", h: "10:37", ap: "Portada", est: "revisa", zona: "reto",
    t: "La pantalla «Reto del día» de la fila de arriba queda limpia",
    d: "Solo tiene la descripción, «Abrir en la App», «Los retos de los próximos diez días» y «Tarjeta de compartir: 15 variantes». Fuera «Notas de voz», «Prueba A/B» y las listas de abajo.",
    url: "./",
  },
  {
    n: 139, f: "2026-12-22", h: "10:33", ap: "Reto del día", est: "revisa", zona: "reto",
    t: "Los retos de los próximos diez días, para revisarlos antes de que salgan",
    d: "Página nueva con el reto de cada uno de los próximos diez días. «Jugar» abre una simulación idéntica a como saldrá en la App, con su reloj, sin que cuente ni se guarde. «Ver las preguntas» enseña las diez con la respuesta correcta y la explicación.",
    url: "./retos.html",
  },
  {
    n: 140, f: "2026-12-22", h: "10:34", ap: "App", est: "revisa", zona: "jugar",
    t: "Los juegos de la App ya no llevan la explicación debajo",
    d: "Al jugar desde «Jugar» ya no salen «Qué es cada cosa», «Cómo se juega» ni «Ejemplo» debajo del juego: solo queda el juego. Vale para todos los juegos publicados en la App. En la parte de diseño (lista de Juegos) la explicación se mantiene.",
    url: "./app/",
  },
  {
    n: 138, f: "2026-12-22", h: "10:33", ap: "Por decidir", est: "revisa", dec: "pendiente", area: "viralidad", zona: "reto",
    t: "Qué diseño lleva la tarjeta de compartir del reto del día",
    d: "Hay 27 variantes numeradas, además de la que había (A). Cada una tiene «Descartar», «Me gusta» y «Publicar». La que publiques pasa a ser la tarjeta de la App en ese momento.",
    url: "tarjeta/",
  },
  {
    n: 137, f: "2026-12-22", h: "10:31", ap: "App", est: "revisa",
    t: "El hueco de «Rellena el hueco» ya deja espacio antes de la palabra siguiente",
    d: "En frases como «Ya no se acordaba de ___ era su número de pasaporte», el hueco salía pegado a «era». Ahora hay un espacio a cada lado; si detrás va un punto o una coma, sigue pegado al hueco. Vale para el reto y para Entrenar, en la App y en la App 2.",
    url: "./app/",
  },
  {
    n: 136, f: "2026-12-22", h: "10:31", ap: "Portada", est: "revisa",
    t: "Fila nueva encima del menú con las áreas de la App",
    d: "Reto del día, Progreso, Jugar, Entrenar, Vídeos cortos, Reglas y Frase del día. Cada una abre su pantalla de diseño: qué es hoy en la App, botón para abrirla, y lo que hay por decidir, por revisar y ya decidido sobre ella.",
    url: "./",
  },
  {
    n: 135, f: "2026-12-22", h: "10:28", ap: "App", est: "revisa",
    t: "En el reto del día pone «Puntuación» en vez de «Puntos»",
    d: "En la pantalla previa al reto, la línea empieza ahora por «Puntuación: 100 por acierto + 3 por cada segundo que sobre». El resto no cambia.",
    url: "./app/?ir=reto",
  },
  {
    n: 134, f: "2026-12-22", h: "10:19", ap: "App", est: "revisa",
    t: "«Versión», al pie de la App, enlaza a la parte de diseño",
    d: "Al tocar «Versión xxxxxxx», abajo del todo en cualquier pantalla de la App, se vuelve a esta portada de diseño.",
    url: "./app/",
  },
  {
    n: 133, f: "2026-12-22", h: "10:17", ap: "Portada", est: "revisado",
    t: "El menú de arriba tiene una entrada «Redes sociales»",
    d: "Está al final del menú, después de «Citas», y abre la sección de Instagram con las ideas de publicaciones, las cuentas de referencia y la firma.",
    url: "instagram/",
  },
  {
    n: 132, f: "2026-12-22", h: "10:16", ap: "App", est: "revisa",
    t: "El botón «Compartir» del resultado del reto lleva el icono de compartir",
    d: "En iPhone, iPad y Mac sale el icono de Apple (recuadro con flecha hacia arriba); en Android y en el resto, el de los tres puntos unidos.",
    url: "./app/?ir=reto",
  },
  {
    n: 131, f: "2026-12-22", h: "10:01", ap: "App", est: "revisado",
    t: "Pantalla de resultado del reto rehecha y sin botones «Volver»",
    d: "Arriba del todo va la tarjeta de compartir, con los cuadros en verde y rojo, y debajo el botón «Compartir». Ya no salen la puntuación repetida, «Guardar imagen», «Copiar texto» ni «Clasificación de hoy» (tampoco en la pantalla previa al reto). Al final, «Tus retos» lista todos los días con su puntuación; al tocar uno se abre su resultado. No queda ningún botón «Volver»: tocar «Ortografía10» en la cabecera lleva siempre al menú.",
    url: "./app/?ir=reto",
  },
  {
    n: 130, f: "2026-12-22", h: "09:53", ap: "App", est: "revisado",
    t: "El reto del día se presenta con una frase más corta",
    d: "En la pantalla previa al reto ya no sale «Es el mismo reto para todos los usuarios hoy…» ni «Aún nadie ha hecho el reto de hoy». En su lugar pone «Al terminar, podrás compartir el resultado».",
    url: "./app/",
  },
  {
    n: 129, f: "2026-12-21", h: "17:18", ap: "Juegos", est: "revisa",
    t: "Los carteles de los juegos se cierran al tocarlos",
    d: "En Rompemuros, Tirachinas, Vuelo y La pluma que avanza, si tocas el cartel (el de inicio o el de fallo), se cierra en el momento y el juego sigue. Si no lo tocas, se quita solo cuando se vacía la barra, como antes.",
    url: "./?juegos=tildesling",
  },
  {
    n: 128, f: "2026-12-21", h: "16:41", ap: "Juegos", est: "revisa",
    t: "Los juegos ya no amplían la pantalla al tocar deprisa en el iPhone o la tableta",
    d: "Al dar toques seguidos (por ejemplo, en Vuelo), el navegador lo tomaba por un doble toque y ampliaba la pantalla. Ahora, dentro de cualquier juego, el doble toque y el pellizco no amplían nada. Vale para todos los juegos, aquí y en la app.",
    url: "./?juegos=vuelo",
  },
  {
    n: 127, f: "2026-12-21", h: "16:39", ap: "Juegos", est: "revisa",
    t: "La pluma que avanza 10: el cartel dice «Destruye las palabras mal escritas» y ya no hay selector de dibujo",
    d: "El cartel de inicio dice «Destruye las palabras mal escritas. Deja pasar las bien escritas.». La franja y los carteles de fallo usan el mismo verbo («destruye las mal escritas», «Tenías que destruirla», «Has destruido una palabra bien escrita»). Debajo del juego ya no sale «Elige con qué escribes»: se juega siempre con la pluma.",
    url: "./?juegos=avanza1",
  },
  {
    n: 126, f: "2026-12-21", h: "16:33", ap: "App", est: "revisa",
    t: "La corrección de la falta tocada se queda más tiempo en pantalla",
    d: "En las preguntas de tocar la falta, la palabra tachada y la forma correcta se ven ahora algo más de dos segundos antes de pasar a la siguiente (antes, poco más de uno).",
    url: "app/",
  },
  {
    n: 125, f: "2026-12-21", h: "16:29", ap: "App", est: "revisa",
    t: "La App se pone al día sola: última versión y reto del día hecho en cualquier dispositivo",
    d: "Al abrir la App, o al volver a ella si se había quedado abierta, comprueba si hay una versión más nueva y la carga sola (solo desde el menú, nunca en mitad de una partida). El reto del día hecho en el móvil consta también en la tableta, con su resultado y su puesto en la clasificación.",
    url: "app/",
  },
  {
    n: 124, f: "2026-12-21", h: "16:25", ap: "App", est: "revisado",
    t: "Al tocar la falta, la palabra queda tachada y aparece al lado la forma correcta",
    d: "En las preguntas de tocar la falta (cartel o frase), al responder se tacha la palabra mal escrita y se muestra la correcta («tambien», tachada, y «también»). Vale para el reto del día, Entrenar y la App 2. El signo de puntuación ya no salta solo a otra línea.",
    url: "app/",
  },
  {
    n: 123, f: "2026-12-21", h: "16:23", ap: "Juegos", est: "revisa",
    t: "Rompemuros 14: más ladrillos «abc», bola que acelera poco a poco, base de tamaño fijo y, si fallas, vuelves a empezar",
    d: "Más de la mitad de los ladrillos llevan palabra. La bola va un poco más rápida con cada acierto, hasta un tope. Ya no hay vidas: si tocas una palabra mal escrita, el cartel enseña la correcta y la partida vuelve a empezar sola desde el muro 1; si se te escapa la bola, vuelve a empezar al instante. La franja recuerda tu mejor marca. El cartel de inicio dura cuatro segundos. La base ya no crece con los aciertos: tiene siempre el mismo tamaño.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 122, f: "2026-12-21", h: "16:23", ap: "Juegos", est: "revisa",
    t: "Tirachinas 21: el cartel dice «lánzala a la nota «sin tilde»» y dura más",
    d: "El cartel de inicio dice ahora «Lanza la tilde a la sílaba que la lleva. Si la palabra no lleva tilde, lánzala a la nota «sin tilde».» y dura cuatro segundos y medio en vez de tres. Los carteles de inicio de Vuelo y de La pluma que avanza duran cuatro.",
    url: "./?juegos=tildesling",
  },
  {
    n: 121, f: "2026-12-21", h: "16:18", ap: "Juegos", est: "revisa",
    t: "La pluma que avanza 10: la franja de la frase es más baja y la pluma dispara más despacio",
    d: "La franja era alta porque reservaba sitio para tres frases. Ahora enseña una sola, la de la pareja que va más baja, y ocupa menos de la mitad: ya no queda espacio vacío encima y debajo de la frase. Además, la pluma dispara algo más despacio: unos cuatro trazos por segundo en vez de seis.",
    url: "./?juegos=avanza1",
  },
  {
    n: 120, f: "2026-12-21", h: "16:14", ap: "Juegos", est: "revisa",
    t: "La lista de Juegos se ordena por el último cambio",
    d: "Arriba sale el juego cuya versión más reciente es la última que se ha propuesto, y así hacia abajo. Ya no suben primero los que tienes sin ver; la etiqueta «sin ver» sigue saliendo. Cada juego dice «Último cambio» con su día y hora.",
    url: "./?juegos=x",
  },
  {
    n: 119, f: "2026-12-21", h: "16:00", ap: "App", est: "revisado",
    t: "El cartel del reto de hoy ya tiene una falta de tilde que hay que tocar",
    d: "La pregunta 6 del reto del 21 de diciembre muestra «El Ebro tambien pasa por Zaragoza y Logroño.» y hay que tocar «tambien». Las otras nueve preguntas no cambian y los resultados ya guardados se conservan.",
    url: "app/",
  },
  {
    n: 118, f: "2026-12-21", h: "15:58", ap: "App", est: "revisa",
    t: "La pregunta de buscar la falta en una frase dice ahora «Toca la falta»",
    d: "Antes decía «Caza la falta (o di que no hay)». El botón «No hay ninguna falta» sigue debajo de la frase, porque algunas frases no tienen ninguna. Cambiado en el reto del día, en Entrenar y en la App 2.",
    url: "app/",
  },
  {
    n: 117, f: "2026-12-21", h: "15:50", ap: "App", est: "revisa",
    t: "«Volver a jugar» del marcador, con el mismo tamaño de letra que «Compartir»",
    d: "En la casilla «Reto del día», el enlace «Volver a jugar» de al lado del «/ 10» tiene ya el mismo tamaño que «Compartir».",
    url: "app/",
  },
  {
    n: 116, f: "2026-12-21", h: "15:22", ap: "App", est: "revisado",
    t: "«Volver a jugar» junto a la nota del reto del día en el marcador",
    d: "En la casilla «Reto del día» del marcador, con el reto ya hecho, al lado del «/ 10» sale el enlace «Volver a jugar», por si otra persona quiere hacerlo. Lleva a la pantalla del reto; la repetición no cuenta para la clasificación.",
    url: "app/",
  },
  {
    n: 115, f: "2026-12-21", h: "15:26", ap: "Juegos", est: "revisa",
    t: "Vuelo 15: huecos mucho más amplios, arranca sola, si te estrellas vuelves a empezar y vuela más rápido",
    d: "Sale de Vuelo 10 (columnas de dos o tres huecos). Los huecos son mucho más altos, sobre todo cuando hay tres palabras, para que decida la ortografía y no la habilidad. Al empezar sale un cartel («Pasa por el hueco de la palabra bien escrita. Cada toque es un aleteo.») y, a los tres segundos, el avión echa a volar solo. No hay vidas: si te estrellas, vuelves a empezar desde la pantalla 1 al instante, sin explicación. Si pasas por una palabra mal escrita, sale «Perdiste» con la palabra tachada, la correcta y su frase y, tres segundos después, vuelves a empezar. La franja recuerda tu mejor marca.",
    url: "./?juegos=vuelo",
  },
  {
    n: 114, f: "2026-12-21", h: "15:26", ap: "Juegos", est: "revisa",
    t: "La pluma que avanza 10, hecha sobre la publicada en la app: cartel al empezar, explicación en cada fallo y palabras más rápidas",
    d: "Es La pluma que avanza 6 (la publicada en la app) con tres cambios. Al empezar sale un cartel («Ponte debajo de las palabras mal escritas para tacharlas. Deja pasar las bien escritas.») y el juego arranca solo a los tres segundos. En cada fallo el juego se para y el cartel dice qué tenías que haber hecho: tachar la mal escrita o dejar pasar la bien escrita. Después sigue solo. Las palabras bajan más rápido desde el principio y aceleran en cada pantalla, hasta un tope.",
    url: "./?juegos=avanza1",
  },
  {
    n: 113, f: "2026-12-21", h: "15:22", ap: "App", est: "revisa",
    t: "La App ya no muestra el cuadrado de las notas de voz",
    d: "El cuadrado de arriba, entre el logo y tu nombre, desaparece de la App y de la App 2. Para comentar con una nota de voz sigue estando en las pantallas de desarrollo.",
    url: "app/",
  },
  {
    n: 112, f: "2026-12-21", h: "15:22", ap: "Juegos", est: "revisa",
    t: "Rompemuros 14, hecha sobre la publicada en la app: cartel al empezar, pausa con la palabra correcta al fallar y bola que acelera",
    d: "Es Rompemuros 5 (la publicada en la app) con tres cambios. Al empezar sale un cartel («Toca con la barra las palabras bien escritas. Deja pasar las mal escritas.») con una barra de tiempo de tres segundos; al vaciarse, el juego arranca solo. Si tocas una mal escrita, el juego se para, el cartel enseña la palabra tachada, la correcta y su frase, y tres segundos después sigue solo. La bola va más rápida a partir de cuatro aciertos y acelera poco a poco hasta un tope.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 111, f: "2026-12-21", h: "15:22", ap: "Juegos", est: "revisa",
    t: "Tirachinas 21, hecha sobre la publicada en la app: cartel al empezar y cartel con la solución al gastar las tres tildes",
    d: "Es Tirachinas 6 (la publicada en la app) con dos cambios. Al empezar sale el cartel «Lanza la tilde a la sílaba que la lleva. Si la palabra no lleva tilde, dale a la nota «sin tilde».» y se quita solo a los tres segundos. Si gastas las tres tildes, otro cartel enseña la palabra en sílabas con la sílaba de la tilde marcada (o dice que no lleva tilde) y la regla; cuatro segundos después llega sola la palabra siguiente.",
    url: "./?juegos=tildesling",
  },
  {
    n: 110, f: "2026-12-21", h: "15:20", ap: "App", est: "revisa",
    t: "Ajustes: el cambio de usuario queda arriba del todo",
    d: "Al tocar tu nombre, lo primero que sale es «Usuario», con el botón «Cambiar de usuario». Debajo siguen el modo claro u oscuro y el tamaño de letra.",
    url: "app/",
  },
  {
    n: 109, f: "2026-12-21", h: "15:15", ap: "App", est: "revisa",
    t: "Todas las preguntas del reto del día y de Entrenar llevan su pregunta escrita",
    d: "Había 141 preguntas que salían solo con las opciones (por ejemplo, «conducí» y «conduje»), sin decir qué había que hacer. Ahora dicen «¿Cuál está bien escrita?» o, si son expresiones de varias palabras («a menudo»), «¿Cuál es la forma correcta?». Las que solo traían una pista («Plural de “lápiz”», «Nombre propio») llevan la pregunta arriba y la pista debajo. Lo mismo en la App 2.",
    url: "app/",
  },
  {
    n: 108, f: "2026-12-21", h: "15:15", ap: "App", est: "revisa",
    t: "Reto del día: el acierto sale en verde y el fallo en rojo",
    d: "Al responder, la opción correcta se pinta en verde y la que fallas en rojo; también «Bien» y «Mal» y los cuadros del resultado. Igual en modo claro y en oscuro. El resto de la app sigue en blanco y negro.",
    url: "app/",
  },
  {
    n: 107, f: "2026-12-21", h: "15:16", ap: "App", est: "revisa",
    t: "El marcador con «gazapos» sale ya en todos los dispositivos, también en el móvil y la tableta",
    d: "La versión del marcador se guardaba en cada dispositivo: en el ordenador habías elegido la 13 («Si escribieras diez mensajes de texto, hoy cometerías 4 gazapos») y el móvil seguía con la primera, la de la racha de días seguidos. Ahora la 13 es la de partida en todas partes. Abre la App en el móvil y mira la cuarta casilla.",
    url: "app/",
  },
  {
    n: 106, f: "2026-12-21", h: "15:14", ap: "App", est: "revisado",
    t: "«Volver a jugar el reto del día» en el menú cuando ya lo has hecho",
    d: "Con el reto de hoy hecho, el primer botón del menú ya no es «Compartir el reto del día»: dice «Volver a jugar el reto del día», con tus aciertos y el mismo texto de siempre. Lleva a la pantalla del reto, donde puedes volver a jugar (no cuenta para la clasificación) o ver tu resultado y compartirlo. «Compartir» sigue también en el marcador.",
    url: "app/",
  },
  {
    n: 105, f: "2026-12-17", h: "20:45", ap: "App", est: "revisa",
    t: "Vídeos cortos y lecciones rehechos desde cero para verse sin sonido, en claro y en oscuro",
    d: "Cada regla tiene «La lección», «Vídeo corto» y, si hay material, «Más ejemplos». Una idea por pantalla, con letra grande: la regla va por partes, la opción mala se tacha, la buena se recuadra y debajo sale el porqué. El fondo ya no cambia a mitad de vídeo: blanco en modo claro y negro en modo oscuro. Arriba solo queda la barra de progreso; «Volver», «Compartir», «Practicar» y «Siguiente» van en una línea abajo.",
    url: "app/",
  },
  {
    n: 104, f: "2026-12-12", h: "19:36", ap: "Notas de voz y Prueba A/B", est: "revisa",
    t: "Tus notas 12 y 13: fuera los enlaces de debajo del marcador y botón de compartir pegado a la nota",
    d: "En la portada de la App ya no están «Ver versiones de este cuadro» ni «Ver tu progreso» debajo del marcador; «Ver tu progreso» va ahora dentro de la casilla de la nota. En la prueba del botón de compartir, la opción D lo lleva pegado a la cifra.",
    url: "app/",
  },
  {
    n: 103, f: "2026-12-12", h: "19:14", ap: "Amigos", est: "revisa",
    t: "Tu nota 11: clasificación de amigos en la portada, en tres maquetas para comparar",
    d: "Prueba A/B 4. Tus amigos con su avatar o foto, su nombre o apodo, la nota global a la derecha y sus tres últimos retos. B es una lista sencilla al final de la portada; C lleva puesto, te incluye a ti y va debajo del menú; D son tarjetas que se pasan con el dedo. Son amigos de ejemplo: la App de verdad no cambia hasta que elijas.",
    url: "ab.html?p=clasificacion",
  },
  {
    n: 102, f: "2026-12-12", h: "19:10", ap: "Notas de voz y Prueba A/B", est: "revisado",
    t: "Tus notas 8 a 10: nombre «Prueba A/B», descartar opciones, prueba del botón de compartir y menú reordenado",
    d: "La sección ya se llama «Prueba A/B», como elegiste. Cada opción tiene ahora un botón «Descartar». Hay una prueba nueva con tres sitios para un botón de compartir la nota. En la portada de la App, «Vídeos cortos» va antes que «Reglas».",
    url: "ab.html?p=compartir",
  },
  {
    n: 101, f: "2026-12-12", h: "18:56", ap: "Juegos: El disco", est: "revisa",
    t: "El disco 8: solo reglas de entender",
    d: "Solo preguntas que no se resuelven de memoria: aguda, llana o esdrújula; hiato o diptongo; con tilde o sin tilde (té o te, en su frase) y cuántas sílabas tiene. Sin preguntas de letras.",
    url: "./?juegos=diana",
  },
  {
    n: 100, f: "2026-12-12", h: "18:56", ap: "Juegos", est: "revisado",
    t: "Competición o Entrenamiento se elige al pulsar «Jugar», y la lista de fallos sale siempre",
    d: "Los dos carteles ya no están arriba del panel: salen debajo del botón «Jugar» de la versión que pulses, y al elegir uno empieza la partida (de momento los dos hacen lo mismo). Al acabar, «Tus fallos» sale siempre; si no fallaste ninguna palabra, lo dice.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 99, f: "2026-12-12", h: "18:54", ap: "Notas de voz y A/B testing", est: "revisado",
    t: "Prueba A/B de la portada de la App, pedida en tus notas de voz 2 y 3",
    d: "A es la portada de hoy con tus datos. B pone «Ver tu progreso» debajo de la nota. C sube la nota arriba y en grande. D pone el reto del día arriba en negro y las cifras en una fila. Compara y pulsa «Me quedo con…».",
    url: "ab.html?p=portada",
    pasos: [
      "La portada de la App no ha cambiado: las opciones solo se ven dentro de la prueba.",
      "Las notas de voz guardan ahora en qué pestaña, juego y versión estabas, y el recuadro sale en su sitio en la captura.",
    ],
  },
  {
    n: 98, f: "2026-12-12", h: "18:28", ap: "Notas de voz y A/B testing", est: "revisado",
    t: "Notas de voz sobre cualquier pantalla y sección «A/B testing»",
    d: "Arriba hay un cuadrado. Lo pulsas, marcas con el dedo un recuadro sobre lo que quieres comentar (o tocas una cosa) y se abre una ventana que graba tu voz. En «Notas de voz» ves tus notas y lo que se ha hecho con cada una. En «A/B testing» comparas cómo está ahora (A) con cada opción y eliges; hay una prueba de ejemplo.",
    url: "notas.html",
    pasos: [
      "Si el cuadrado tapa algo, arrástralo a otro sitio: se queda donde lo dejes.",
      "Dentro de la App el cuadrado solo aparece en los dispositivos donde ya lo has usado una vez; el público no lo ve.",
      "Si en la nota dices «A/B testing» o marcas la casilla, se te prepara una prueba con varias opciones.",
    ],
  },
  {
    n: 97, f: "2026-12-12", h: "18:25", ap: "Juegos", est: "revisado",
    t: "Carteles «Competición» y «Entrenamiento» al abrir un juego (solo diseño)",
    d: "Al abrir un juego de la lista hay dos carteles arriba: «Competición. Todas las personas del mundo, el mismo reto.» y «Entrenamiento. Nos adaptamos a tu nivel para que mejores progresivamente.». De momento los dos abren la misma versión (la publicada o, si no hay, la última): no cambia nada del juego.",
    url: "./?juegos=marcianos",
  },
  {
    n: 96, f: "2026-12-12", h: "18:25", ap: "Juegos", est: "revisado",
    t: "Al acabar la partida, la lista de fallos: tachado y, a la derecha, cómo se escribe en verde",
    d: "Al terminar cualquier juego sale «Tus fallos»: a la izquierda la palabra fallada, tachada, y a la derecha la forma correcta en verde, con la regla debajo en pequeño. Si el fallo fue tachar una bien escrita, a la izquierda lo dice. Está en los juegos de Ortodev y en «Jugar» de la app.",
    url: "./?juegos=marcianos",
  },
  {
    n: 95, f: "2026-12-12", h: "15:31", ap: "Juegos: La pluma viajera", est: "revisa",
    t: "La pluma viajera 2 a 6: cinco versiones de acción con disparo continuo",
    d: "La pluma dispara sola contra oleadas de faltas, que quedan corregidas al alcanzarlas. 2: todo son faltas. 3: hay palabras bien escritas que no se tocan. 4: una falta gigante cierra cada pantalla. 5: techo y suelo de libros, y gotas que caen. 6: vuelo en los dos sentidos para que las faltas no se lleven las palabras.",
    url: "./?juegos=ruta1",
  },
  {
    n: 94, f: "2026-12-12", h: "15:24", ap: "App: marcador", est: "revisa",
    t: "Seis remates del marcador que no repiten «Y eso»",
    d: "Versiones 23 a 28, al final de la lista, con «gazapos»: las dos frases de abajo ya no empiezan igual.",
    url: "app/?ir=marcador",
  },
  {
    n: 93, f: "2026-12-12", h: "14:59", ap: "Juegos: clásicos de arcade", est: "revisa",
    t: "Cinco clásicos más: El mostrador, La escalera, El ciempiés, Empuja la letra y La cadena",
    d: "El mostrador: mandas la letra por el carril de la palabra a la que le falta. La escalera: subes por la escalera de la palabra bien escrita y saltas los borrones. El ciempiés: pones la tilde a una palabra que baja renglón a renglón. Empuja la letra: tablero de cajas. La cadena: sacas de la cadena las agudas, llanas o esdrújulas que se piden.",
    url: "./?juegos=mostrador1",
  },
  {
    n: 92, f: "2026-12-12", h: "14:49", ap: "Juegos: clásicos de arcade", est: "revisa",
    t: "Tres clásicos de arcade nuevos: Peloteo, Aterrizaje y La grúa",
    d: "Peloteo: dos palas y una pelota con palabra; devuelves las bien escritas y dejas pasar las faltas. Aterrizaje: posas despacio la cápsula con su letra sobre la palabra a la que le falta. La grúa: bajas la pinza a por la palabra bien escrita de una cinta en marcha.",
    url: "./?juegos=peloteo1",
  },
  {
    n: 91, f: "2026-12-12", h: "14:46", ap: "Juegos: Marcianos", est: "revisa",
    t: "Marcianos 8: la palabra que baja avisa y no choca",
    d: "Sale de Marcianos 7. La palabra que va a bajar tiembla con un borde rojo y la franja avisa. Baja recta, sin ir a por ti y sin chocar. Solo hay que decidir si se le dispara: si una mal escrita llega abajo, pierdes una vida; si llega una bien escrita, ganas un punto.",
    url: "./?juegos=marcianos",
  },
  {
    n: 90, f: "2026-12-12", h: "14:46", ap: "Juegos: Letras que caen", est: "revisa",
    t: "Letras que caen 7, 8 y 9: bloques de varios tamaños que se acumulan",
    d: "Las palabras ya no son filas de todo el ancho: cada una es un bloque de su tamaño y se apilan como ladrillos. Cae una letra y tocas el bloque donde encaja. La 8 añade un premio: cuatro aciertos seguidos borran la fila de abajo. En la 9 los bloques son frases cortas y cae la palabra.",
    url: "./?juegos=coma",
  },
  {
    n: 89, f: "2026-12-12", h: "14:43", ap: "Juegos: La pluma viajera", est: "revisado",
    t: "Juego nuevo: la nave que avanza hacia la derecha",
    d: "La pluma vuela hacia la derecha y las palabras vienen de frente con un hueco. Arrastras por cualquier parte para subir o bajar y pulsas abajo la letra que falta. Desde la segunda pantalla hay borrones que esquivar.",
    url: "./?juegos=ruta1",
  },
  {
    n: 88, f: "2026-12-12", h: "14:42", ap: "App: marcador", est: "revisado",
    t: "Siete palabras más del estilo de «gazapos» en el marcador",
    d: "Versiones 16 a 22, al final de la lista: «se te colarían 4 gazapos», patinazos, resbalones, tropiezos, lapsus, descuidos y borrones.",
    url: "app/?ir=marcador",
  },
  {
    n: 87, f: "2026-12-12", h: "14:42", ap: "Juegos: El disco", est: "revisado",
    t: "El disco 5, 6 y 7: hiatos, sílabas, tildes y solo palabras",
    d: "La 5 trae tres preguntas nuevas: hiato o diptongo, cuántas sílabas tiene y con tilde o sin tilde (té o te, dentro de una frase). La 6 es solo de letras: bien o mal escrita, b o v, g o j, hache, ll o y. La 7 mezcla las nueve preguntas al azar y cambia cada tres aciertos.",
    url: "./?juegos=diana",
  },
  {
    n: 86, f: "2026-12-12", h: "14:41", ap: "Juegos: Gotas de tinta", est: "revisa",
    t: "Gotas de tinta 7: vaciar la pantalla",
    d: "La gota grande se parte en dos medianas y cada mediana en las dos formas de una palabra. Al reventar la mal escrita, la bien escrita desaparece con ella. El objetivo es dejar la pantalla vacía. Disparo continuo mientras tocas.",
    url: "./?juegos=gotas1",
  },
  {
    n: 85, f: "2026-12-12", h: "14:37", ap: "Juegos", est: "revisado",
    t: "Al pie de cada versión, la diferencia con las versiones cercanas",
    d: "Debajo de «cómo se juega» hay un apartado «Diferencias con otras versiones», con una frase sencilla por versión. Está en Tirachinas 17 a 20, Rompemuros 9 a 13, Vuelo 10 a 14, La pluma que avanza 3 a 9 y Gotas de tinta 3 a 6.",
    url: "./?juegos=tildesling",
  },
  {
    n: 84, f: "2026-12-12", h: "14:37", ap: "Juegos: Gotas de tinta", est: "revisado",
    t: "Gotas de tinta 3 a 6: romper la mala o darle a la buena, y disparo continuo",
    d: "La gota que no hay que romper ya no se queda rebotando: se marcha por un lateral. En la 3 se revienta la mal escrita y en la 4 se le da a la bien escrita. La 5 y la 6 son las mismas con disparo continuo: el lápiz sigue al dedo y dispara solo mientras tocas.",
    url: "./?juegos=gotas1",
  },
  {
    n: 83, f: "2026-12-12", h: "14:32", ap: "Juegos: Rompemuros", est: "revisa",
    t: "Rompemuros 9 a 13: base pegada abajo, con tope de tamaño, y bola más rápida al final",
    d: "Arreglos sobre las mismas versiones. La base vuelve a estar pegada abajo, como en Rompemuros 5. Crece con los aciertos solo hasta un tope, para que se pueda esquivar. Cuando quedan siete ladrillos o menos la bola va algo más rápida, y con tres o menos, un poco más.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 82, f: "2026-12-12", h: "14:30", ap: "Juegos: La pluma que avanza", est: "revisa",
    t: "La pluma que avanza 7 a 9: elige con qué escribes y dos dinámicas que construyen",
    d: "Debajo del juego se elige el dibujo: pluma, lápiz, portaminas (gasta ocho minas y recarga), bolígrafo o rotulador. La 7 es la 6 con una sola frase. En la 8 las palabras bajan con un hueco y disparas la letra que falta. En la 9 bajan sin tilde y lanzas la tilde a su vocal; las que no la llevan se dejan pasar.",
    url: "./?juegos=avanza1",
  },
  {
    n: 81, f: "2026-12-12", h: "14:15", ap: "Portada", est: "revisa",
    t: "Kanban de decisiones",
    d: "Botón «Kanban» arriba, junto al de la App. Abre un tablero con todas las decisiones en tres columnas («Por decidir», «Decidido, por hacer» y «Hecho») y cinco carriles: Menores, Juegos y viralidad, Amigos, Instagram y Toda la aplicación. Se actualiza solo con cada decisión nueva. Lo demás sigue igual.",
    url: "kanban.html",
  },
  {
    n: 80, f: "2026-12-12", h: "14:21", ap: "Juegos: Vuelo", est: "revisa",
    t: "Vuelo 10 a 14: columnas de tres huecos y suelos más de lengua",
    d: "Sale de Vuelo 9. Muchas columnas traen tres huecos (una forma bien escrita y dos faltas) y hay pantalla de tildes. Vuelo 10 conserva la regla en el suelo. La 11 tiene tipos de imprenta, la 12 una pauta de cuaderno con el abecedario, la 13 los lomos de un diccionario y la 14 teclas de máquina de escribir.",
    url: "./?juegos=vuelo",
  },
  {
    n: 79, f: "2026-12-12", h: "14:16", ap: "Juegos", est: "revisa",
    t: "Lista de juegos: miniatura, «publicado» y «visto» o «sin ver»",
    d: "Cada juego lleva una captura de su versión publicada o, si no tiene, de la última. Cartel verde «publicado» si tiene versión en la app. Cartel amarillo «sin ver» si hay versiones de la última revisión que no has abierto en este dispositivo, y «visto» cuando las has abierto todas. Los juegos con algo sin ver van arriba.",
    url: "./?juegos=lista",
  },
  {
    n: 78, f: "2026-12-12", h: "14:14", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "Estados Unidos: los perfiles de menos de 13, sin funciones sociales",
    r: "Decidido por delegación de Paco, con el criterio de que sea legal. Allí, el perfil de menos de 13 juega y guarda su progreso, pero no tiene amigos, búsqueda, mensajes ni foto, y en las clasificaciones sale con un nombre inventado. Así no hace falta el permiso verificado de los padres que exige su ley. Detalle en «Menores» (059).",
  },
  {
    n: 77, f: "2026-12-12", h: "14:14", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "La edad de los perfiles cambia según el país",
    r: "Decidido por delegación de Paco. España e Italia, 14; Francia, 15; Reino Unido y Estados Unidos, 13; resto de la Unión Europea, 16; Brasil, Colombia y los demás, 18, la más exigente. La aplicación toma el país de la tienda. Detalle en «Menores» (059).",
  },
  {
    n: 76, f: "2026-12-12", h: "14:14", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "Tres tipos de perfil y cuenta propia desde la edad legal",
    r: "Decidido por delegación de Paco. Perfiles de menor que aún no puede consentir, de menor que ya puede y de adulto. Quien tiene la edad legal de su país puede abrir su propia cuenta, como en Instagram; por debajo, su perfil lo crea un adulto. Detalle en «Menores» (059).",
  },
  {
    n: 75, f: "2026-12-12", h: "14:01", ap: "Decisiones: Juegos", est: "revisa",
    t: "La 034 reescrita: Competición y Entrenar en todos los juegos",
    d: "La página de la decisión 034 explica ahora los dos modos para todos los juegos, con sugerencias: una sola unidad de puntuación, dos números («Tu mejor de hoy» y «A la primera»), colocación que cambia en cada intento, tarjeta para compartir, nombres y riesgos.",
    url: "temas/vuelo.html",
  },
  {
    n: 73, f: "2026-12-12", h: "13:58", ap: "Juegos: La pluma que avanza", est: "revisado",
    t: "La pluma que avanza 3 a 6: la pareja se va junta, tres frases y palabras sueltas",
    d: "En las cuatro, al tachar la mal escrita desaparece también la bien escrita, y las palabras recién salidas (borde de rayas) no reciben disparos hasta que bajan un poco. La 3 solo trae eso. La 4 enseña tres frases en la franja: la que toca en grande y las dos siguientes en pequeño. En la 5 las palabras salen sin columnas y a velocidades distintas. La 6 lo junta todo.",
    url: "./?juegos=avanza1",
  },
  {
    n: 72, f: "2026-12-12", h: "13:57", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "Las denuncias las atiende Paco, con un correo de contacto",
    r: "Las denuncias de fotos y de conversación llegan a un correo de contacto que atiende Paco al principio. La dirección está por definir. Detalle en «Menores» (059).",
  },
  {
    n: 71, f: "2026-12-12", h: "13:57", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "Se juega sin cuenta y la cuenta se ofrece para guardar los resultados",
    r: "La aplicación se usa sin iniciar sesión. Enseguida, de forma natural, ofrece iniciar sesión para guardar los resultados, tener amigos y retos. Detalle en «Menores» (059).",
  },
  {
    n: 70, f: "2026-12-12", h: "13:57", ap: "Decisión", est: "revisado", dec: "decidido", area: "amigos", tablero: "menores",
    t: "Amigos de los menores de 14: los enciende el titular",
    r: "En un perfil de menos de 14, los amigos vienen apagados. El titular los enciende con un interruptor, ve la lista y puede quitar a cualquiera. No hace falta aprobar cada solicitud. Detalle en «Menores» (059).",
  },
  {
    n: 69, f: "2026-12-12", h: "13:55", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "Cada aplicación se publica en todo el mundo",
    r: "La de español, la de inglés y las siguientes estarán disponibles en todos los países, para quien quiera aprender ese idioma. La edad de los perfiles de menores cambia según el país. Detalle en «Menores» (059).",
  },
  {
    n: 68, f: "2026-12-12", h: "13:54", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "Foto desde los 14 años; los menores de 14, dibujos",
    r: "Los perfiles de 14 años o más pueden poner foto, con vigilancia y botón de denuncia. Los de menos de 14 usan un dibujo de la colección. Detalle en «Menores» (059).",
  },
  {
    n: 67, f: "2026-12-12", h: "13:54", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "En las tiendas no va como aplicación infantil",
    r: "Clasificación para todas las edades (4+ en el App Store), público de niños y mayores en Google Play y fuera de la «Categoría Niños» de Apple. Es lo que hace Duolingo. Detalle en «Menores» (059).",
  },
  {
    n: 66, f: "2026-12-12", h: "13:54", ap: "Decisión", est: "revisado", dec: "decidido", area: "general", tablero: "menores",
    t: "Se pregunta el año de nacimiento al titular de la cuenta",
    r: "Una sola vez, antes de iniciar sesión con Google o con Apple. Los perfiles se crean después por tipo, sin fechas. Es lo que pide Google Play cuando hay niños y mayores en la misma aplicación. Detalle en «Menores» (059).",
  },
  {
    n: 65, f: "2026-12-12", h: "13:53", ap: "Juegos: Rompemuros", est: "revisado",
    t: "Rompemuros 9 a 13: la base sigue al dedo y el muro no se hace pesado",
    d: "La base va donde esté el dedo, toques a la altura que toques, y el título ocupa una sola línea. La palabra espera a que la bola no esté bajando, para que no haya que elegir. Rompemuros 9 solo trae ese control. En la 10 el muro se derrumba con cinco aciertos; en la 11 el muro baja poco a poco; en la 12 la bola se parte en tres cuando quedan pocos ladrillos; la 13 junta cinco aciertos y muro que baja.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 64, f: "2026-12-12", h: "13:51", ap: "Decisión", est: "revisado", dec: "decidido", area: "amigos", tablero: "menores",
    t: "Buscar usuarios: abierto entre adultos, exacto para menores",
    r: "Los perfiles de adulto se buscan entre sí como en Instagram, por apodo o nombre, y cada uno puede elegir no aparecer. Los menores se buscan solo por apodo exacto o código y solo dentro de su franja; nunca salen en la búsqueda de los adultos. Detalle en «Menores» (059).",
  },
  {
    n: 63, f: "2026-12-12", h: "13:45", ap: "Juegos: Tirachinas", est: "revisa",
    t: "Tirachinas 18, 19 y 20: papelera «Sin tilde», y nota y publicar al jugar",
    d: "La 18 lleva una papelera de rejilla junto al tirachinas; la 19, un cubo azul al final de la fila; la 20 junta papelera, colocación que cambia (fila, torre, escalera) y regla de techo en la escalera, sin viento. Además, al jugar cualquier versión de cualquier juego, arriba puedes ponerle nota del 1 al 5, publicarla en la app o descartarla.",
    url: "./?juegos=tildesling",
  },
  {
    n: 62, f: "2026-12-12", h: "13:36", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Tirachinas 17: fila, torre y escalera",
    d: "Sale de la 16. La colocación de las sílabas cambia en cada palabra: una vez en fila, otra en torre y otra en escalera.",
    url: "./?juegos=tildesling",
  },
  {
    n: 61, f: "2026-12-12", h: "13:33", ap: "Juegos: versiones", est: "revisa",
    t: "Versiones clasificadas por estado, sin barra de desplazamiento",
    d: "Al jugar y en el panel de cada juego, las versiones salen en filas por estado: Publicada, Nota 5 a Nota 1, Sin valorar y Descartadas abajo del todo. Cada versión es su número; la que estás jugando va en negro. En el panel, las tarjetas siguen ese mismo orden.",
    url: "./?juegos=tildesling",
  },
  {
    n: 60, f: "2026-12-12", h: "12:57", ap: "Decisión", est: "revisado", dec: "decidido", area: "amigos", tablero: "menores",
    t: "Conversación entre amigos, cuando la edad lo permite",
    r: "Habrá conversación libre siempre que la edad lo permita, y solo entre amigos aceptados: desde los 14 años, con cualquier amigo aceptado. Los de menos de 14 siguen con mensajes ya escritos. Con filtro, denunciar, bloquear y contacto. Sustituye a la primera decisión del mismo día, que la dejaba fuera. Detalle en «Menores» (059).",
  },
  {
    n: 59, f: "2026-12-12", h: "12:53", ap: "Por decidir", est: "revisa", dec: "pendiente", area: "general",
    t: "Menores: quién puede jugar y qué puede hacer cada edad",
    d: "El modelo está cerrado: cuenta de un adulto con perfiles, y cada perfil hace lo que su edad permite. No queda nada por decidir hasta que se empiece a construir. La página tiene la tabla por edad, lo decidido, lo que hay que tener hecho antes de publicar y los riesgos que quedan. Va unida a la 037 (Amigos) y a la 050 (Viralidad).",
    url: "temas/menores.html",
  },
  {
    n: 58, f: "2026-12-12", h: "12:41", ap: "Portada", est: "revisado",
    t: "Botón «Abrir la App» arriba del todo",
    d: "Es lo primero que se ve al entrar en la portada, también en el móvil, para ir a la App con un toque.",
    url: "./",
  },
  {
    n: 57, f: "2026-12-12", h: "12:29", ap: "App: textos", est: "revisa",
    t: "App: botón «Volver» sin flecha y pie «Versión»",
    d: "En todas las pantallas de la app, el botón de volver dice solo «Volver», sin flecha. El pie dice «Versión» y el número, sin punto medio ni «build». En «Errores típicos» de las reglas ya no hay flecha entre la forma mal escrita y la correcta.",
    url: "./app/",
  },
  {
    n: 56, f: "2026-12-12", h: "12:04", ap: "Juegos: Rompemuros", est: "revisado",
    t: "Rompemuros 6, 7 y 8: mover la base sin puntería",
    d: "Las tres salen de la 5, la publicada en la app. La 6 tiene la base la mitad más ancha. En la 7 la base se arrastra desde cualquier punto del juego o desde una zona rayada de debajo, sin tocarla. La 8 junta las dos cosas.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 55, f: "2026-12-12", h: "11:57", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Tirachinas 13 a 16: cuatro dinámicas sobre la 11, sin vidas",
    d: "Las cuatro salen de la 11 y ya no tienen vidas: diez palabras por partida y tres tildes en cada una. La 13 pone un lápiz clavado delante que obliga a tirar con parábola; la 14, una regla de techo que obliga a tirar tenso; la 15 tiene viento a favor o en contra; en la 16 las sílabas van en torre.",
    url: "./?juegos=tildesling",
  },
  {
    n: 54, f: "2026-12-12", h: "11:44", ap: "Portada", est: "revisado",
    t: "Entrada nueva: decisiones por áreas, accesos y seguimiento",
    d: "La portada empieza ahora por «Decisiones», con cinco áreas (Juegos, Viralidad, Amigos, Instagram y Toda la aplicación): en cada una, lo que falta por decidir y lo ya decidido, con su número. Debajo, «Entrar», con accesos a todo lo que había. El seguimiento sigue a la derecha. La versión anterior está guardada en «Versiones anteriores».",
    url: "./",
  },
  {
    n: 53, f: "2026-12-12", h: "11:43", ap: "Por decidir", est: "revisa", dec: "pendiente", area: "instagram",
    t: "Qué firma llevan todas las publicaciones",
    d: "En el apartado «Firma» de Instagram hay doce opciones del bloque que cierra cada publicación. Falta que elijas una para aplicarla a todas las maquetas.",
    url: "instagram/",
  },
  {
    n: 52, f: "2026-12-12", h: "11:43", ap: "Decisión", est: "revisado", dec: "decidido", area: "instagram",
    t: "Todo lleva a descargar la aplicación",
    r: "Lo que siempre se pide en las publicaciones es descargar la aplicación, que estará en App Store y en Google Play.",
  },
  {
    n: 51, f: "2026-12-12", h: "11:43", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "instagram",
    t: "La cuenta es @ortografia10app",
    r: "Ese nombre va en las maquetas, en los documentos y en las tarjetas de compartir.",
  },
  {
    n: 50, f: "2026-12-12", h: "11:42", ap: "Por decidir", est: "revisa", dec: "pendiente", area: "viralidad",
    t: "Viralidad: reto del día y aprendizaje adaptativo",
    d: "Los dos modos de toda la aplicación, con un esquema de qué alimenta qué: el reto del día (igual para todos) lleva a la clasificación y a compartir; el adaptativo lleva a tu nota global. Cómo quedaría en los juegos, qué falta por decidir y cómo ordenar el laboratorio frente a la aplicación definitiva.",
    url: "temas/viralidad.html",
  },
  {
    n: 49, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", area: "viralidad",
    t: "Dos modos en toda la aplicación",
    r: "Reto del día, igual para todos los usuarios, y aprendizaje adaptativo, que es tu nota global. Todos los juegos tendrán los dos: Competición, donde todos ven lo mismo ese día y sale una puntuación que se comparte, y Entrenar, adaptado a tu nivel. Los detalles están por decidir en la 034 y en la 050.",
  },
  {
    n: 48, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "general",
    t: "Laboratorio y aplicación definitiva",
    r: "La portada de Ortografía10 es el laboratorio, donde se prueban ideas y se ve qué gusta. La App es la definitiva, la que saldrá a producción.",
  },
  {
    n: 47, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "juegos",
    t: "Una versión por juego en la App",
    r: "De cada juego se publica en la App una sola versión, la que Paco elige en el laboratorio, y se juega desde la opción «Jugar».",
  },
  {
    n: 46, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "juegos",
    t: "Frases de contexto con hueco",
    r: "En los juegos, la palabra va dentro de una frase muy corta con un hueco, en lugar de preguntar «¿Cuál está bien escrita?».",
  },
  {
    n: 45, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "juegos",
    t: "Los juegos, en color",
    r: "Los juegos pueden ir en color, con motivos de escritura (subrayadores, plumas, lápices). El resto de Ortografía10 sigue en blanco y negro, con estilo de periódico.",
  },
  {
    n: 44, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "general",
    t: "Sin voz",
    r: "Ortografía10 no tiene voz, ni en los vídeos ni en los ejercicios. Los efectos de sonido de los juegos sí se quedan.",
  },
  {
    n: 43, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "general",
    t: "El nombre se escribe junto: Ortografía10",
    r: "Siempre «Ortografía10», nunca «Ortografía 10», en la aplicación, en los informes y en lo que se comparte.",
  },
  {
    n: 42, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "general",
    t: "Sin extranjerismos",
    r: "En la aplicación no aparecen extranjerismos: «clasificación», «vídeo», «publicación».",
  },
  {
    n: 41, f: "2026-12-12", h: "11:42", ap: "Decisión", est: "revisado", dec: "decidido", hecho: true, area: "general",
    t: "Ortografía y ortotipografía de la RAE en todo",
    r: "«Buscamos ser perfectos»: todo texto cumple las normas de la RAE, y cualquier duda se avisa.",
  },
  {
    n: 40, f: "2026-12-12", h: "11:38", ap: "App", est: "revisa",
    t: "Tamaño de letra: «Normal» y «Grande» en Ajustes",
    d: "Toca tu nombre para abrir Ajustes y elige «Grande». Crecen la portada, el marcador, el reto, Entrenar, las reglas y el progreso; las respuestas pasan a ir una debajo de otra. Los juegos y los vídeos cortos no cambian. Se recuerda en el dispositivo. La página del 023 explica lo decidido.",
    url: "app/",
  },
  {
    n: 39, f: "2026-12-12", h: "11:31", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Tirachinas 11 y 12: otra forma de decir «sin tilde», y franja más baja",
    d: "Las dos salen de la 10, con los libros nuevos y las tres tildes. En la 11, «sin tilde» es una nota blanca más al final de la fila. En la 12 es un botón «No lleva tilde», sin lanzar nada. La franja de la frase es más baja en las tres (10, 11 y 12) y la explicación cabe en una o dos líneas.",
    url: "./?juegos=tildesling",
  },
  {
    n: 38, f: "2026-12-12", h: "11:27", ap: "App: Jugar", est: "revisa",
    t: "Opción «Jugar» en la app, con los juegos que publiques",
    d: "En el panel de versiones de cada juego hay un botón «Publicar en la app»: una versión por juego (publicar otra sustituye a la anterior; «Quitar de la app» la retira). En la app, la opción nueva «Jugar», entre «Entrenar» y «Reglas», enseña solo esos juegos. Se guarda en la nube, así que vale desde cualquier dispositivo.",
    url: "./?juegos=vuelo",
  },
  {
    n: 37, f: "2026-12-12", h: "11:26", ap: "Para revisar", est: "revisa", dec: "pendiente", area: "amigos",
    t: "Amigos: invitarse y verse en la clasificación",
    d: "Cómo se invitaría a un amigo, cómo se acepta, la clasificación de amigos y la regla de privacidad: la nota global de alguien solo la ven sus amigos aceptados. Qué hace falta, alternativas y decisiones. Solo para leer: no se ha cambiado la aplicación.",
    url: "temas/amigos.html",
  },
  {
    n: 36, f: "2026-12-12", h: "11:22", ap: "Portada", est: "revisado",
    t: "Número de referencia en cada entrada y aclaraciones en la página de Vuelo",
    d: "Cada entrada lleva un número fijo de tres cifras para que puedas decir «sobre el 034». Las páginas de lectura lo muestran arriba. La de Vuelo (034) tiene al final «Aclaraciones» con la respuesta a si se elige entre Entrenar y Competir.",
    url: "temas/vuelo.html",
  },
  {
    n: 35, f: "2026-12-12", h: "11:17", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Tirachinas 10: libros más realistas y tres tildes a la vista",
    d: "Sale de Tirachinas 8. Los libros se ven por el lomo, con nervios dorados y título, y son de distintos gruesos. En cada palabra hay tres tildes a la vista: una en el tirachinas y dos esperando en el suelo. Cada lanzamiento gasta una; si gastas las tres sin acertar, pierdes una vida y pasas a otra palabra.",
    url: "./?juegos=tildesling",
  },
  {
    n: 34, f: "2026-12-12", h: "11:13", ap: "Para revisar", est: "revisa", dec: "pendiente", area: "juegos",
    t: "Competición y Entrenar: los dos modos de todos los juegos",
    d: "Antes hablaba solo de Vuelo; ahora vale para todos los juegos. Cómo se hace la partida del día igual para todos, qué puntuación se comparte y con qué tarjeta, cuántos intentos, clasificaciones, cómo se mide el nivel en Entrenar, nombres, riesgos y ocho preguntas para ti. Solo para leer y decidir: no se ha cambiado ningún juego.",
    url: "temas/vuelo.html",
  },
  {
    n: 33, f: "2026-12-12", h: "11:11", ap: "Juegos: marco común", est: "revisa",
    t: "Punto final en las franjas y un solo tamaño en «Pantalla», puntos y «Vidas»",
    d: "Todas las frases de la franja y de las instrucciones de los juegos acaban ahora en punto («Cada toque es un aleteo. Toca para empezar.»). En la cabecera, «Pantalla 1», los puntos y «Vidas» van en la misma letra y el mismo tamaño.",
    url: "./?juegos=vuelo",
  },
  {
    n: 32, f: "2026-12-12", h: "11:07", ap: "Juegos: Gotas de tinta y La pluma que avanza", est: "revisado",
    t: "Dos juegos nuevos de prueba, con dos versiones cada uno",
    d: "Gotas de tinta: bolas que rebotan y se parten en dos; la grande lleva la palabra con hueco y al partirse salen las dos formas: hay que reventar la mal escrita. La pluma que avanza: el cuaderno se desliza, la pluma dispara sola sin parar y tú te pones debajo de las mal escritas. La versión 2 de cada uno lleva frase corta con hueco.",
    url: "./?juegos=gotas1",
  },
  {
    n: 31, f: "2026-12-12", h: "11:02", ap: "Juegos: Meteoritos", est: "revisa",
    t: "Meteoritos 2 y 3: en color, con goma y cuadernos, y con frase",
    d: "Meteoritos 2: en color y con marco; la goma borra lo que pille el círculo, tres cuadernos que son tus vidas, una regla por pantalla y puntos dobles por borrar dos de un toque. Meteoritos 3: cada palabra cae con su frase corta con hueco.",
    url: "./?juegos=meteoritos",
  },
  {
    n: 30, f: "2026-12-12", h: "11:02", ap: "Portada", est: "revisado",
    t: "Todas las entradas del panel llevan hora",
    d: "Faltaba la hora en las cuatro últimas entradas de juegos y había tres entradas vacías repetidas. Ya están corregidas, y a partir de ahora la hora se pone sola al publicar si alguna entrada llega sin ella.",
    url: "./",
  },
  {
    n: 29, f: "2026-12-12", h: "11:01", ap: "Juegos: El disco", est: "revisado",
    t: "El disco 4: la pregunta va cambiando",
    d: "Cada cinco aciertos el disco se limpia y cambia de pregunta: tipo de palabra, b o v, bien o mal escrita, g o j, con hache o sin ella, ll o y. Lleva pantalla, puntos y vidas dentro del juego.",
    url: "./?juegos=diana",
  },
  {
    n: 28, f: "2026-12-12", h: "10:57", ap: "Juegos: Marcianos", est: "revisado",
    t: "Marcianos 6 y 7: a tu ritmo y en picado",
    d: "Salen de Marcianos 5. En la 6 tocas debajo de la palabra y el lápiz dispara justo ahí, hay tres disparos a la vez, premio por rapidez y marco con pantalla, puntos y vidas. En la 7, además, las palabras se lanzan en picado: si está mal escrita le disparas y si está bien la esquivas.",
    url: "./?juegos=marcianos",
  },
  {
    n: 27, f: "2026-12-12", h: "10:54", ap: "Juegos: Rompemuros", est: "revisado",
    t: "Rompemuros 5: sin «Rápido» ni «Lento», la base crece al acertar",
    d: "Rompemuros 4 sin los ladrillos «Rápido» y «Lento». Solo caen palabras. La ayuda se gana acertando: cada acierto alarga un poco la base y coger una palabra mal escrita la devuelve a su tamaño. Rompemuros 4 sigue ahí para comparar.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 26, f: "2026-12-12", h: "10:50", ap: "Portada", est: "revisado",
    t: "Hora de cada cambio y orden por fecha y hora",
    d: "Cada entrada del panel muestra la hora de España a la que se publicó, y el panel se ordena con lo último arriba. «Tamaño de letra» sigue siempre la primera.",
    url: "./",
  },
  {
    n: 25, f: "2026-12-12", h: "10:47", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Tirachinas 8 y 9: la palabra va en hueco, y explicación al pie de cada juego",
    d: "La frase ya no enseña la palabra sin tilde: lleva un hueco y son frases muy cortas («Echa ___ al café.»). Debajo de cada versión de cada juego hay ahora una explicación: cómo se juega, qué es cada cosa, un ejemplo y qué cambia. Los libros y la goma de borrar se han redibujado para que se reconozcan.",
    url: "./?juegos=tildesling",
  },
  {
    n: 24, f: "2026-12-12", h: "10:40", ap: "Juegos: Vuelo", est: "revisado",
    t: "Vuelo 9: Vuelo 8 con frase de contexto",
    d: "La franja enseña una frase muy corta con hueco («Sale ___ de la chimenea.») y en la columna están las dos formas. Un solo tamaño de letra en la franja.",
    url: "./?juegos=vuelo",
  },
  {
    n: 23, f: "2026-12-12", h: "10:40", ap: "Para revisar", est: "revisado", dec: "decidido", hecho: true, area: "general",
    t: "Tamaño de letra",
    d: "Hay gente que ve el móvil muy pequeño. Propuesta para que se lea bien, sin tocar todavía la aplicación:",
    pasos: [
      "Respetar el tamaño de letra del sistema (unidades relativas).",
      "Texto base de 18 px como mínimo y botones de 48 px de alto.",
      "Botón «Aa» en Ajustes con tres tamaños: normal, grande y muy grande.",
      "En los juegos, palabras grandes, frases cortas y contraste alto.",
    ],
    r: "Dos tamaños, «Normal» y «Grande», solo en la App y sin tocar los juegos. Hecho en la 040.",
    url: "temas/letra.html",
  },
  {
    n: 22, f: "2026-12-12", h: "10:40", ap: "Juegos: Rompemuros", est: "revisado",
    t: "Rompemuros 4: frase de contexto y ladrillos «Rápido» y «Lento»",
    d: "Sale de Rompemuros 3. La franja enseña una frase muy corta con el hueco de la palabra que cae; los ladrillos con palabra llevan «abc»; «Rápido» y «Lento» son fichas que tú decides coger.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 21, f: "2026-12-12", h: "09:54", ap: "Juegos: Rompemuros", est: "revisado",
    t: "Rompemuros 2 y 3, más parecidos al juego clásico",
    d: "Ladrillos de distintos tamaños, ladrillos duros, ayudas que caen y base verde que se pone roja al fallar. En el 2 caen las dos formas y coges la buena; en el 3 cae una palabra y decides si cogerla o esquivarla.",
    url: "./?juegos=rompemuros",
  },
  {
    n: 20, f: "2026-12-12", h: "09:52", ap: "Juegos: Vuelo", est: "revisado",
    t: "Retoques de Vuelo 5 a 8",
    d: "Cartel de pantalla más pequeño, a ras de suelo y lejos de la columna. «Pantalla N» grande y puntos pequeños. Vidas en verde. Frases más cortas en Vuelo 6 y 7.",
    url: "./?juegos=vuelo",
  },
  {
    n: 19, f: "2026-12-12", h: "09:52", ap: "Juegos: Letras que caen", est: "revisado",
    t: "Letras que caen 5 y 6: recuperación como en el Tetris",
    d: "Pila de filas que sube sola. Tocas la fila donde encaja la letra, la fila se borra y baja todo. Un fallo ya no deja bloques: cuesta una fila. El 6 es igual con frases.",
    url: "./?juegos=coma",
  },
  {
    n: 18, f: "2026-12-12", h: "09:49", ap: "Portada", est: "revisado",
    t: "El logo de arriba a la izquierda lleva a esta portada",
    d: "Desde la App, la App 2 e Instagram, al tocar el logo vuelves aquí, donde está este panel. Pruébalo desde cada una.",
    url: "app/",
  },
  {
    n: 17, f: "2026-12-12", h: "09:47", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Tirachinas 8 y 9: la palabra dentro de una frase y sin canasta",
    d: "Frase, pantalla, puntos y vidas dentro del juego. «Sin tilde»: en el 8, darle a una goma de borrar; en el 9, lanzar la tilde fuera por el margen derecho. «Descartar idea» abre ya otra versión del mismo juego. En Vuelo 4 y 7, cada toque salta como en Vuelo 3.",
    url: "./?juegos=tildesling",
  },
  {
    n: 16, f: "2026-12-12", h: "09:42", ap: "Datos", est: "revisa",
    t: "Quitadas las opciones de letra que formaban otra palabra correcta",
    d: "En 18 palabras («que», «queso», «quinta», «consciente», «intención»…) una de las letras a elegir daba otra palabra que existe («ce», «ceso», «cinta», «consiente», «intensión»). Ya no se ofrecen.",
    url: "./",
  },
  {
    n: 15, f: "2026-12-12", h: "09:41", ap: "App: marcador", est: "revisado",
    t: "Cinco versiones del marcador que no repiten «faltas»",
    d: "Versiones 11 a 15: en la casilla de los mensajes, «deslices», «despistes», «gazapos», «erratas» o «te equivocarías 4 veces».",
    url: "app/?ir=marcador",
  },
  {
    n: 14, f: "2026-12-12", h: "09:39", ap: "Juegos: Vuelo", est: "revisado",
    t: "Vuelo 8 (Vuelo 3 con franja), Vuelo 4 arreglado y juegos sin pantalla de «Empezar»",
    d: "Vuelo 8 es Vuelo 3 con la franja dentro del juego. En Vuelo 4 y Vuelo 7 cada toque ya da impulso. Al abrir una versión, el juego arranca directamente.",
    url: "./?juegos=vuelo",
  },
  {
    n: 13, f: "2026-12-12", h: "09:33", ap: "Juegos: Vuelo", est: "revisado",
    t: "Vuelo 5, 6 y 7, con la frase dentro del juego",
    d: "Salen de Vuelo 1 y Vuelo 2. La frase tiene su franja dentro del marco, y la pantalla, los puntos y las vidas se mueven al cambiar. Las versiones de todos los juegos van ya numeradas.",
    url: "./?juegos=vuelo",
  },
  {
    n: 12, f: "2026-12-12", h: "09:28", ap: "App: marcador", est: "revisado",
    t: "Cuatro versiones nuevas del marcador, a partir de la actual, y botón «Descartar»",
    d: "Versiones 7 a 10: reto, nota con gráfica, faltas en un examen y faltas en diez mensajes de texto. Quitadas las de filas horizontales. Con «Descartar» una versión desaparece de la lista.",
    url: "app/?ir=marcador",
  },
  {
    n: 7, f: "2026-12-12", h: "09:16", ap: "App: marcador", est: "revisado",
    t: "Seis versiones del marcador de la portada para comparar",
    d: "Enlace pequeño «Ver versiones de este cuadro» encima de «Ver tu progreso», con el dato nuevo de faltas en diez mensajes de texto.",
    url: "app/?ir=marcador",
  },
  {
    n: 11, f: "2026-12-12", h: "09:26", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Tirachinas de sílabas 2: la canasta",
    d: "Canasta «sin tilde» arriba a la derecha, palabra sin marcar, tres vidas y la palabra se repite hasta acertarla. Está en Tirachinas, la primera versión.",
    url: "./?juegos=tildesling",
  },
  {
    n: 10, f: "2026-12-12", h: "09:26", ap: "Juegos", est: "revisa",
    t: "Menú arriba al jugar, botón «Descartar idea» y sección «Descartados»",
    d: "Al jugar, arriba tienes Juegos / el juego / la versión y las demás versiones a un toque. «Descartar idea» manda la versión a «Descartados», al final de su panel.",
    url: "./?juegos=tildesling",
  },
  {
    n: 9, f: "2026-12-12", h: "09:21", ap: "Juegos: Vuelo", est: "revisado",
    t: "Dos versiones nuevas del vuelo, en color y por pantallas",
    d: "«Vuelo: avión de papel» (un toque, un aleteo) y «Vuelo: la pluma» (mantener pulsado para subir). Carteles en cada pantalla, tres vidas y más fácil. Ponles nota del 1 al 5.",
    url: "./?juegos=vuelo",
  },
  {
    n: 8, f: "2026-12-12", h: "09:17", ap: "Juegos: Marcianos", est: "revisado",
    t: "Dos versiones nuevas de Marcianos con el lápiz",
    d: "«Marcianos: lápiz quieto» (dispara sin moverse, palabras de otro color, goma que limpia borrones) y «Marcianos: puntería» (arrastras y sueltas para disparar recto). Ponles nota del 1 al 5.",
    url: "./?juegos=marcianos",
  },
  {
    n: 5, f: "2026-12-12", h: "09:15", ap: "Juegos: Letras que caen", est: "revisado",
    t: "Dos versiones nuevas en las que un fallo se puede recuperar",
    d: "«Encaja la letra: líneas» (completar las tres palabras hace línea y quita bloques) y «Encaja la letra: cada acierto limpia». Ponles nota del 1 al 5.",
    url: "./?juegos=coma",
  },
  {
    n: 6, f: "2026-12-12", h: "09:16", ap: "Portada", est: "revisado",
    t: "Botón «Refrescar» en el panel de seguimiento",
    d: "Recarga la página sin caché para que aparezca lo último publicado, sin tener que pulsar Ctrl + F5. Además, el panel busca entradas nuevas por su cuenta al abrir la portada.",
    url: "./",
  },
  {
    n: 4, f: "2026-12-12", h: "09:13", ap: "Juegos: Tirachinas", est: "revisado",
    t: "Dos versiones nuevas del tirachinas, de izquierda a derecha y en color",
    d: "«Tirachinas de sílabas» y «Tildes a la pizarra», con física real y material de escritorio. Juega las dos y ponles nota del 1 al 5.",
    url: "./?juegos=tildesling",
  },
  {
    n: 3, f: "2026-12-12", h: "09:13", ap: "Juegos", est: "revisado",
    t: "Lista de juegos por última revisión y panel de versiones",
    d: "La pestaña Juegos ahora lista los juegos; al tocar uno ves todas sus versiones en vertical, con nota del 1 al 5.",
    url: "./?juegos=",
  },
  {
    n: 2, f: "2026-12-12", h: "09:11", ap: "Instagram", est: "revisado",
    t: "Filtros que se combinan",
    d: "Ya puedes marcar a la vez varios apartados (Reels, Stories, Post, Imitar, Firma o «Todo») y varias series, por ejemplo Reels y Post de «Cómo se hizo».",
    url: "instagram/",
  },
  {
    n: 1, f: "2026-12-12", h: "09:00", ap: "Portada", est: "revisado",
    t: "Panel de seguimiento",
    d: "Este panel. Aquí aparece cada mejora en cuanto se publica, con el enlace para revisarla.",
    url: "./",
  },
];
