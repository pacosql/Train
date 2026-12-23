// Ortografía 10 — pestaña «Citas»: frases de grandes autores del español para
// elegir cuáles saldrán como «Frase del día» en la app (ortografia10/app/).
// Cada cita se vota Sí/No (ortografia10_votos, tipo = "cita:<id>").
// Formato: [texto, autor, obra, nueva]. Solo citas literales con su obra; las «atribuidas» sin obra no entran (ver REV abajo). En la obra,
// *cursiva* para libros y obras completas, «comillas» para poemas y artículos.

import { REFRANES, FUENTES, DICHOS, COTEJADAS, CURIOSIDADES } from "./refranes.js?v=__BUILD_ID__";
const h = (s) => { let x = 5381; for (const c of s) x = ((x * 33) ^ c.charCodeAt(0)) >>> 0; return x.toString(36); };

import { LISTA2 } from "./citas2.js";
import { IMPACTO } from "./impacto.js?v=__BUILD_ID__";

const LISTA = [
  // Edad Media y Siglo de Oro
  ["Nuestras vidas son los ríos que van a dar en la mar, que es el morir.", "Jorge Manrique", "*Coplas por la muerte de su padre*"],
  ["Siempre la lengua fue compañera del imperio.", "Antonio de Nebrija", "prólogo de la *Gramática de la lengua castellana*"],
  ["El estilo que tengo me es natural, y sin afectación ninguna escribo como hablo.", "Juan de Valdés", "*Diálogo de la lengua*"],
  ["Escrito está en mi alma vuestro gesto.", "Garcilaso de la Vega", "«Soneto V»"],
  ["¡Qué descansada vida la del que huye del mundanal ruido!", "Fray Luis de León", "«Oda a la vida retirada»"],
  ["Vivo sin vivir en mí, y tan alta vida espero, que muero porque no muero.", "Santa Teresa de Jesús", "«Vivo sin vivir en mí»"],
  ["En una noche oscura, con ansias, en amores inflamada, ¡oh dichosa ventura!", "San Juan de la Cruz", "«Noche oscura»"],
  ["En un lugar de la Mancha, de cuyo nombre no quiero acordarme…", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["La pluma es lengua del alma.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["El que lee mucho y anda mucho ve mucho y sabe mucho.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["La libertad, Sancho, es uno de los más preciosos dones que a los hombres dieron los cielos.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["Cada uno es artífice de su ventura.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["La diligencia es madre de la buena ventura.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["No es un hombre más que otro si no hace más que otro.", "Miguel de Cervantes", "*Don Quijote de la Mancha*"],
  ["Esto es amor: quien lo probó lo sabe.", "Lope de Vega", "soneto «Desmayarse, atreverse, estar furioso»"],
  ["Ándeme yo caliente y ríase la gente.", "Luis de Góngora", "letrilla «Ándeme yo caliente»"],
  ["Poderoso caballero es don Dinero.", "Francisco de Quevedo", "letrilla «Poderoso caballero es don Dinero»"],
  ["Polvo serán, mas polvo enamorado.", "Francisco de Quevedo", "«Amor constante más allá de la muerte»"],
  ["Érase un hombre a una nariz pegado.", "Francisco de Quevedo", "«A una nariz»"],
  ["Lo bueno, si breve, dos veces bueno.", "Baltasar Gracián", "*Oráculo manual y arte de prudencia*"],
  ["Que toda la vida es sueño, y los sueños, sueños son.", "Pedro Calderón de la Barca", "*La vida es sueño*"],
  ["Pues el delito mayor del hombre es haber nacido.", "Pedro Calderón de la Barca", "*La vida es sueño*"],
  ["Hombres necios que acusáis a la mujer sin razón, sin ver que sois la ocasión de lo mismo que culpáis.", "Sor Juana Inés de la Cruz", "redondillas «Hombres necios que acusáis»"],
  // Siglo XIX
  ["Que es mi barco mi tesoro, que es mi Dios la libertad.", "José de Espronceda", "«Canción del pirata»"],
  ["Escribir en Madrid es llorar.", "Mariano José de Larra", "artículo «Horas de invierno»"],
  ["¿No es verdad, ángel de amor, que en esta apartada orilla más pura la luna brilla y se respira mejor?", "José Zorrilla", "*Don Juan Tenorio*"],
  ["Podrá no haber poetas; pero siempre habrá poesía.", "Gustavo Adolfo Bécquer", "«Rima IV»"],
  ["¿Qué es poesía?, dices mientras clavas en mi pupila tu pupila azul. ¿Qué es poesía? ¿Y tú me lo preguntas? Poesía… eres tú.", "Gustavo Adolfo Bécquer", "«Rima XXI»"],
  ["Por una mirada, un mundo; por una sonrisa, un cielo; por un beso… ¡yo no sé qué te diera por un beso!", "Gustavo Adolfo Bécquer", "«Rima XXIII»"],
  ["Volverán las oscuras golondrinas en tu balcón sus nidos a colgar.", "Gustavo Adolfo Bécquer", "«Rima LIII»"],
  ["¡Dios mío, qué solos se quedan los muertos!", "Gustavo Adolfo Bécquer", "«Rima LXXIII»"],
  ["Juventud, divino tesoro, ¡ya te vas para no volver!", "Rubén Darío", "«Canción de otoño en primavera»"],
  ["La princesa está triste… ¿qué tendrá la princesa?", "Rubén Darío", "«Sonatina»"],
  // Siglo XX: España
  ["Yo soy yo y mi circunstancia.", "José Ortega y Gasset", "*Meditaciones del Quijote*"],
  ["Venceréis, pero no convenceréis.", "Miguel de Unamuno", "discurso en la Universidad de Salamanca (1936)"],
  ["Los héroes clásicos reflejados en los espejos cóncavos dan el Esperpento.", "Ramón del Valle-Inclán", "*Luces de bohemia*"],
  ["Caminante, no hay camino, se hace camino al andar.", "Antonio Machado", "*Campos de Castilla*"],
  ["Todo pasa y todo queda, pero lo nuestro es pasar, pasar haciendo caminos, caminos sobre la mar.", "Antonio Machado", "*Campos de Castilla*"],
  ["Despacito y buena letra: el hacer las cosas bien importa más que el hacerlas.", "Antonio Machado", "*Nuevas canciones*"],
  ["Hoy es siempre todavía.", "Antonio Machado", "*Nuevas canciones*"],
  ["En cuestiones de cultura y de saber, solo se pierde lo que se guarda; solo se gana lo que se da.", "Antonio Machado", "*Juan de Mairena*"],
  ["¡Intelijencia, dame el nombre exacto de las cosas!", "Juan Ramón Jiménez", "*Eternidades* (Juan Ramón escribía «intelijencia» con jota)"],
  ["No le toques ya más, que así es la rosa.", "Juan Ramón Jiménez", "*Piedra y cielo*"],
  ["Y yo me iré. Y se quedarán los pájaros cantando.", "Juan Ramón Jiménez", "«El viaje definitivo»"],
  ["Platero es pequeño, peludo, suave; tan blando por fuera, que se diría todo de algodón, que no lleva huesos.", "Juan Ramón Jiménez", "*Platero y yo*"],
  ["Para vivir no quiero islas, palacios, torres.", "Pedro Salinas", "*La voz a ti debida*"],
  ["Verde que te quiero verde. Verde viento. Verdes ramas.", "Federico García Lorca", "«Romance sonámbulo»"],
  ["A las cinco de la tarde.", "Federico García Lorca", "*Llanto por Ignacio Sánchez Mejías*"],
  ["Si yo tuviera hambre y estuviera desvalido en la calle no pediría un pan; sino que pediría medio pan y un libro.", "Federico García Lorca", "discurso en la biblioteca de Fuente Vaqueros (1931)"],
  ["Si mi voz muriera en tierra, llevadla al nivel del mar.", "Rafael Alberti", "*Marinero en tierra*"],
  ["Madrid es una ciudad de más de un millón de cadáveres (según las últimas estadísticas).", "Dámaso Alonso", "*Hijos de la ira*"],
  ["Llegó con tres heridas: la del amor, la de la muerte, la de la vida.", "Miguel Hernández", "*Cancionero y romancero de ausencias*"],
  ["Tristes guerras si no es amor la empresa.", "Miguel Hernández", "*Cancionero y romancero de ausencias*"],
  ["La poesía es un arma cargada de futuro.", "Gabriel Celaya", "*Cantos íberos*"],
  ["Si he perdido la vida, el tiempo, todo lo que tiré, como un anillo, al agua, si he perdido la voz en la maleza, me queda la palabra.", "Blas de Otero", "*Pido la paz y la palabra*"],
  ["Que la vida iba en serio uno lo empieza a comprender más tarde.", "Jaime Gil de Biedma", "«No volveré a ser joven»"],
  // Siglo XX: América
  ["Hay golpes en la vida, tan fuertes… ¡Yo no sé!", "César Vallejo", "*Los heraldos negros*"],
  ["Puedo escribir los versos más tristes esta noche.", "Pablo Neruda", "*Veinte poemas de amor y una canción desesperada*"],
  ["Es tan corto el amor, y es tan largo el olvido.", "Pablo Neruda", "*Veinte poemas de amor y una canción desesperada*"],
  ["Todo lo que usted quiera, sí señor, pero son las palabras las que cantan, las que suben y bajan…", "Pablo Neruda", "*Confieso que he vivido*"],
  ["Yo, que me figuraba el Paraíso bajo la especie de una biblioteca.", "Jorge Luis Borges", "«Poema de los dones»"],
  ["Que otros se jacten de las páginas que han escrito; a mí me enorgullecen las que he leído.", "Jorge Luis Borges", "«Un lector»"],
  ["Andábamos sin buscarnos pero sabiendo que andábamos para encontrarnos.", "Julio Cortázar", "*Rayuela*"],
  ["Vine a Comala porque me dijeron que acá vivía mi padre, un tal Pedro Páramo.", "Juan Rulfo", "*Pedro Páramo*"],
  ["Cuando despertó, el dinosaurio todavía estaba allí.", "Augusto Monterroso", "«El dinosaurio»"],
  ["Muchos años después, frente al pelotón de fusilamiento, el coronel Aureliano Buendía había de recordar aquella tarde remota en que su padre lo llevó a conocer el hielo.", "Gabriel García Márquez", "*Cien años de soledad*"],
  ["El mundo era tan reciente, que muchas cosas carecían de nombre, y para mencionarlas había que señalarlas con el dedo.", "Gabriel García Márquez", "*Cien años de soledad*"],
  ["La vida no es la que uno vivió, sino la que uno recuerda y cómo la recuerda para contarla.", "Gabriel García Márquez", "*Vivir para contarla*"],
  // Tanda 2026-12-08: pensadas para compartir (sobre la lengua, leer y escribir bien)
  ["Jubilemos la ortografía, terror del ser humano desde la cuna.", "Gabriel García Márquez", "«Botella al mar para el dios de las palabras» (discurso, Zacatecas, 1997)", 1],
  ["Nadie ha de leer lágrima donde diga lagrima ni confundirá revólver con revolver.", "Gabriel García Márquez", "«Botella al mar para el dios de las palabras» (discurso, Zacatecas, 1997)", 1],
  ["Simplifiquemos la gramática antes de que la gramática termine por simplificarnos a nosotros.", "Gabriel García Márquez", "«Botella al mar para el dios de las palabras» (discurso, Zacatecas, 1997)", 1],
  ["Limpia, fija y da esplendor.", "Real Academia Española", "lema de la institución (1713)", 1],
  ["La claridad es la cortesía del filósofo.", "José Ortega y Gasset", "*¿Qué es filosofía?*", 1],
  ["Llaneza, muchacho; no te encumbres, que toda afectación es mala.", "Miguel de Cervantes", "*Don Quijote de la Mancha*", 1],
  ["La verdad es la verdad, dígala Agamenón o su porquero.", "Antonio Machado", "*Juan de Mairena*", 1],
  ["Se llevaron el oro y nos dejaron el oro… Se lo llevaron todo y nos dejaron todo… Nos dejaron las palabras.", "Pablo Neruda", "*Confieso que he vivido*", 1],
  ["Cada libro, cada tomo que ves, tiene alma. El alma de quien lo escribió y el alma de quienes lo leyeron y vivieron y soñaron con él.", "Carlos Ruiz Zafón", "*La sombra del viento*", 1],
  ["Aprendí a leer a los cinco años… Es la cosa más importante que me ha pasado en la vida.", "Mario Vargas Llosa", "«Elogio de la lectura y la ficción» (discurso del Nobel, 2010)", 1],
  ["El que no inventa, no vive.", "Ana María Matute", "«En el bosque» (discurso de ingreso en la RAE, 1998)", 1],
  ["El olvido es la única venganza y el único perdón.", "Jorge Luis Borges", "«Fragmentos de un evangelio apócrifo»", 1],
  ["El tiempo es la sustancia de que estoy hecho.", "Jorge Luis Borges", "«Nueva refutación del tiempo»", 1],
  ["En la calle, codo a codo, somos mucho más que dos.", "Mario Benedetti", "«Te quiero»", 1],
  ["No te quedes inmóvil al borde del camino.", "Mario Benedetti", "«No te salves»", 1],
  ["Lo urgente no deja tiempo para lo importante.", "Quino", "*Mafalda*", 1],
  ["Uno no es lo que es por lo que escribe, sino por lo que ha leído.", "Jorge Luis Borges", "atribuida", 1],
  ["Las palabras nunca alcanzan cuando lo que hay que decir desborda el alma.", "Julio Cortázar", "atribuida", 1],
  ["Cuando creíamos que teníamos todas las respuestas, de pronto, cambiaron todas las preguntas.", "Mario Benedetti", "atribuida", 1],
];

// ------------------------------------------------------------ revisión de autenticidad (2026-12-22)
// Paco pidió comprobar que cada cita es real. Clave = comienzo del texto de la lista.
//   Solo hay dos estados (pedido por Paco el 22-12-2026):
//   validada en más de una fuente (todas las que no llevan `no`) o
//   no ha sido posible validarla (campo `no`, con el motivo; no se vota ni se programa).
//   d: dónde está exactamente o qué se comprobó.   t / obra: texto u obra corregidos
//   (el id sigue siendo el del texto antiguo, para no perder los votos).
//   c: cómo se validó ("texto" = además cotejada con el texto completo; "web" = varias fuentes).
const REV = [
  ["Cualquiera tiempo pasa", { c: "web", d: "Cotejada con la edición del Proyecto Gutenberg y con el texto que publica la Universidad de Valencia. En el original, con la grafía de la época: «qualquiera tiempo passado»." }],
  ["Un soneto me manda hac", { c: "web", d: "Está en los materiales de métrica de la Junta de Castilla y León y en *El Litoral*, que lo sitúa en *La niña de plata*." }],
  ["Ayer se fue; mañana no", { c: "web", d: "Está en los materiales de la Consejería de Educación de Murcia y en los de la Junta de Castilla y León." }],
  ["Retirado en la paz de ", { c: "web", d: "Texto de Wikisource (*El Parnaso español*, 1648) y estudio de la revista *La Perinola*, de la Universidad de Navarra." }],
  ["Yo no estudio para esc", { c: "web", d: "La citan así la revista *FEM* y la edición sonora de la *Respuesta*. Conviene cotejarla con una edición crítica." }],
  ["Vuelva usted mañana —n", { c: "web", d: "Cotejada con dos ediciones del Proyecto Gutenberg: *Fígaro (Artículos selectos)* y *Obras completas de Fígaro*." }],
  ["Y es que en el mundo t", { c: "web", d: "Cotejada con dos ediciones de las *Doloras* de archive.org. Casi todo el mundo la cita mal: el poema dice «nada hay», no «nada es»." }],
  ["Los suspiros son aire ", { c: "web", d: "Cotejada con dos ediciones del Proyecto Gutenberg: *Obras escogidas* y *Legends, Tales and Poems*." }],
  ["¡Cuántas veces el geni", { c: "web", d: "Cotejada con dos ediciones del Proyecto Gutenberg y con *Las cien mejores poesías de la lengua castellana*, de Menéndez Pelayo." }],
  ["De diez cabezas, nueve", { c: "web", d: "Cotejada con las *Poesías completas* del Proyecto Gutenberg; la cita también la *Revista de Estudios Taurinos*, de la Universidad de Sevilla." }],
  ["El ojo que ves no es o", { c: "web", d: "Es el primero de la serie dedicada a Ortega y Gasset; lo recogen la edición bilingüe de Armand F. Baker y la *Antología poética*." }],
  ["Mi infancia son recuer", { c: "web", d: "Cotejada con dos ediciones del Proyecto Gutenberg: *Poesías completas* y *Páginas escogidas*." }],
  ["Tanto dolor se agrupa ", { c: "web", d: "Está en varias copias universitarias del poema (Universidad Masaryk) y en su manual de textos." }],
  ["Margarita, está linda ", { c: "web", d: "Cotejada con *Poema del otoño y otros poemas*, del Proyecto Gutenberg, y con el texto del Sistema Nacional de Bibliotecas de Costa Rica." }],
  ["El adjetivo, cuando no", { c: "web", d: "Texto del poema en la Facultad de Ingeniería de la UNAM y en la Universidad del Sur de California." }],
  ["¡Resulta que si uno no", { c: "web", d: "La recogen *Latin Times* y, con «luego» y «quien» en lugar de «después» y «el que», *Forbes Colombia* y *Prensa Libre*." }],
  ["Somos lo que hacemos p", { c: "web", d: "La recogen *Vozpópuli* y la antología *Amares*, de Siglo XXI." }],
  ["Las cosas tienen vida ", { c: "web", d: "Primer capítulo de la novela: texto de la Universidad Masaryk y artículo de la *Revista de la Universidad de México* (1971)." }],
  ["La O es la I", { c: "web", d: "Está en la selección de greguerías de escritores.org y en las veinte que publicó *El Debate* en 2023." }], ["La leche es el agua", { c: "web", d: "Está en la selección de greguerías de escritores.org y en las veinte que publicó *El Debate* en 2023." }], ["El agua se suelta", { c: "web", d: "Está en la selección de greguerías de escritores.org y en las veinte que publicó *El Debate* en 2023." }],
  ["En un lugar de la Mancha", { c: "texto", d: "Primera parte, capítulo I." }],
  ["La pluma es lengua del alma", { c: "texto", d: "Segunda parte, capítulo XVI." }],
  ["El que lee mucho y anda mucho", { c: "texto", d: "Segunda parte, capítulo XXV." }],
  ["La libertad, Sancho", { c: "texto", d: "Segunda parte, capítulo LVIII." }],
  ["Cada uno es artífice", { c: "texto", d: "Segunda parte, capítulo LXVI." }],
  ["La diligencia es madre", { c: "texto", d: "Primera parte, capítulo XLVI." }],
  ["No es un hombre más que otro", { c: "texto", d: "Primera parte, capítulo XVIII." }],
  ["Llaneza, muchacho", { c: "texto", d: "Segunda parte, capítulo XXVI." }],
  ["Donde una puerta se cierra", { c: "texto", d: "Primera parte, capítulo XXI." }],
  ["Jubilemos la ortografía", { c: "texto", d: "Cotejada con el texto del discurso en el Centro Virtual Cervantes." }],
  ["Simplifiquemos la gramática", { c: "texto", d: "Cotejada con el texto del discurso en el Centro Virtual Cervantes." }],
  ["Nadie ha de leer", { c: "texto", t: "Nadie ha de leer lagrima donde diga lágrima ni confundirá revólver con revolver.", d: "Cotejada con el texto del discurso en el Centro Virtual Cervantes. Estaba copiada al revés («lágrima donde diga lagrima»); corregida." }],
  ["Silencio antes de nacer", { c: "texto", d: "Cotejada con el texto completo del libro." }],
  ["La poesía no quiere adeptos", { c: "web", t: "La poesía no quiere adeptos, sino amantes.", obra: "conferencia «Imaginación, inspiración, evasión» (1928)", d: "Circulaba como «quiere amantes» y sin obra. La frase es del final de esa conferencia y dice «sino amantes»; corregida." }],
  ["El que no inventa, no vive", { c: "web", obra: "discurso del Premio Cervantes (Alcalá de Henares, 2011)", d: "Estaba atribuida a su discurso de ingreso en la RAE; es del discurso del Premio Cervantes («San Juan dijo: “el que no ama está muerto”, y yo me atrevo a decir: “el que no inventa, no vive”»)." }],
  ["Limpia, fija y da esplendor", { c: "web", obra: "lema de la institución (1715)", d: "El lema se eligió en 1715, no en 1713 (año de fundación), según la propia RAE." }],
  ["No habrá ser humano completo", { c: "web", obra: "«Defensa del lenguaje», en *El defensor*", d: "Va precedida de «El hombre se posee en la medida que posee su lengua»." }],
  ["Donde haya un árbol que plantar", { c: "web", obra: "«El placer de servir» (1919)", d: "Publicado con su firma en la revista *Atlántida* en 1919." }],
  ["Que otros se jacten", { c: "web", obra: "«Un lector», en *Elogio de la sombra*" }],
  ["El tiempo es la sustancia", { c: "web" }], ["He cometido el peor de los pecados", { c: "web", obra: "«El remordimiento», en *La moneda de hierro*" }],
  ["Caminante, no hay camino", { c: "web", obra: "«Proverbios y cantares», XXIX, en *Campos de Castilla*" }],
  ["Todo pasa y todo queda", { c: "web", obra: "«Proverbios y cantares», XLIV, en *Campos de Castilla*" }],
  ["Despacito y buena letra", { c: "web", obra: "«Proverbios y cantares», en *Nuevas canciones*" }],
  ["Hoy es siempre todavía", { c: "web", obra: "«Proverbios y cantares», en *Nuevas canciones*" }],
  ["Se miente más de la cuenta", { c: "web", obra: "«Proverbios y cantares», en *Nuevas canciones*" }],
  ["Para dialogar, preguntad primero", { c: "web", obra: "«Proverbios y cantares», en *Nuevas canciones*" }],
  ["Puedo escribir los versos", { c: "web" }], ["Quiero hacer contigo", { c: "web" }],
  ["No hay medicina que cure", { c: "web" }], ["La vida no es la que uno vivió", { c: "web" }], ["El mundo era tan reciente", { c: "web" }],
  ["No le toques ya más", { obra: "«El poema», en *Piedra y cielo*" }],
  ["Madrid es una ciudad de más de un millón", { obra: "«Insomnio», en *Hijos de la ira*" }],
  ["Lo bueno, si breve", { d: "Aforismo 105." }],
  ["Toco tu boca", { d: "Capítulo 7." }],
  ["La rebelión consiste en mirar", { d: "Poema 23." }],
  ["¿Para qué sirve la utopía?", { obra: "«Ventana sobre la utopía», en *Las palabras andantes*", d: "Galeano la cuenta como respuesta de su amigo Fernando Birri." }],
  ["No adjetives sin necesidad", { d: "Es el séptimo mandamiento del decálogo." }],
  ["Saber meter la cabeza en lo oscuro", { d: "Cotejada con el texto del discurso publicado en *Letras Libres* (1999)." }],
  ["Nada te turbe", { d: "Versos hallados en su breviario." }],
  // No ha sido posible validarlas
  ["La duda es uno de los nombres", { obra: "declaración recogida en *Borges verbal* (1999)", no: "Solo una fuente dice de dónde sale (una declaración oral recogida en *Borges verbal*, 1999); las demás la repiten sin indicar el origen." }],
  ["Nada podrá medir el poder", { no: "No se ha encontrado en ninguna fuente con estas palabras. En *La seducción de las palabras* sí está la idea («Las palabras tienen, pues, un poder oculto por cuanto evocan»), pero no esta frase." }],
  ["Podrán cortar todas las flores", { no: "Apócrifa. No aparece en ninguna obra de Neruda; su biógrafo Mark Eisner la da por falsa atribución." }],
  ["Uno no es lo que es por lo que escribe", { no: "Sin fuente. Solo aparece en páginas de frases; no está en ninguna obra ni entrevista localizada de Borges (parece una deformación de «Un lector»)." }],
  ["Las palabras nunca alcanzan", { no: "Sin fuente. Se atribuye a Cortázar en páginas de frases, pero nadie da obra ni capítulo y no aparece en *Rayuela*." }],
  ["Cuando creíamos que teníamos todas las respuestas", { no: "No es de una obra de Benedetti. Se le atribuye de segunda mano; circula también como pintada anónima." }],
  ["El lenguaje nos ayuda a capturar el mundo", { no: "Sin fuente. No se ha encontrado en ningún texto ni entrevista de Lázaro Carreter." }],
  ["La vida es tan corta y el oficio de vivir", { no: "Sin confirmar. Las páginas de frases la dan como de *Sobre héroes y tumbas*, pero ninguna indica el pasaje. Se puede recuperar si se localiza en el libro." }],
  ["Venceréis, pero no convenceréis", { no: "Literalidad no documentada. El discurso no se grabó; la frase procede de la recreación que escribió Luis Portillo en 1941, que no estuvo allí. Lo documentado es «vencer no es convencer»." }],
];
const rev = (t) => (REV.find(([k]) => t.startsWith(k)) || [, {}])[1];

// Categorías de las citas de autor (prefijo del texto → categorías de CATS, en frases-motor.js).
// «pruebas» = sirve para dar a entender que la App está en pruebas (empezar, equivocarse, ir despacio).
const ETIQ = [
  ["Un soneto me manda hac", "lengua poesia"], ["Retirado en la paz de ", "libro"], ["Yo no estudio para esc", "cole"], ["Los suspiros son aire ", "amor"], ["Mi infancia son recuer", "lugar:es/sevilla"], ["El adjetivo, cuando no", "lengua poesia"], ["Somos lo que hacemos p", "pruebas"],
  ["La O es la I", "lengua"],
  ["Caminante, no hay camino", "pruebas"], ["Despacito y buena letra", "pruebas cole lengua"], ["Hoy es siempre todavía", "pruebas anonuevo"],
  ["Todo pasa y todo queda", "pruebas"], ["No te quedes inmóvil", "pruebas"], ["El que no inventa", "pruebas"], ["Donde una puerta se cierra", "pruebas"],
  ["¿Para qué sirve la utopía?", "pruebas"], ["Saber meter la cabeza", "pruebas"], ["La diligencia es madre", "pruebas cole"], ["Cada uno es artífice", "pruebas"],
  ["Para dialogar, preguntad primero", "pruebas lengua"], ["Lo bueno, si breve", "lengua"], ["La vida te da sorpresas", "pruebas"], ["Lo urgente no deja tiempo", "pruebas"],
  ["En cuestiones de cultura", "cole libro"], ["Ser culto es el único modo", "cole libro"],
  ["El que lee mucho", "libro"], ["De los diversos instrumentos", "libro"], ["Cada libro, cada tomo", "libro"], ["Aprendí a leer", "libro cole"], ["Seríamos peores", "libro"], ["Que otros se jacten", "libro"], ["En un lugar de la Mancha", "libro"],
  ["La pluma es lengua", "lengua"], ["Siempre la lengua", "lengua"], ["El estilo que tengo", "lengua"], ["Limpia, fija", "lengua"], ["Jubilemos la ortografía", "lengua"], ["Nadie ha de leer", "lengua"], ["Simplifiquemos la gramática", "lengua"],
  ["La claridad es la cortesía", "lengua"], ["Juzgo importante", "lengua"], ["La palabra es el hombre", "lengua"], ["Cuando una sociedad se corrompe", "lengua"], ["No adjetives", "lengua"], ["La sangre de mi espíritu", "lengua"], ["No habrá ser humano completo", "lengua"], ["¡Intelijencia", "lengua"], ["Todo lo que usted quiera", "lengua"], ["Escribir en Madrid", "lengua lugar:es/madrid"],
  ["Podrá no haber poetas", "poesia"], ["¿Qué es poesía?", "poesia amor"], ["La poesía es un arma", "poesia"], ["La poesía no quiere adeptos", "poesia"], ["Durante medio siglo", "poesia"], ["No le toques ya más", "poesia"], ["Puedo escribir los versos", "poesia amor"],
  ["Esto es amor", "amor"], ["Polvo serán", "amor"], ["Por una mirada", "amor"], ["Volverán las oscuras golondrinas", "amor primavera"], ["¿No es verdad, ángel de amor", "amor"], ["Para vivir no quiero", "amor"], ["Es tan corto el amor", "amor"],
  ["Me gustas cuando callas", "amor"], ["Quiero hacer contigo", "amor primavera"], ["Te amo como se aman", "amor"], ["Como si se pudiese elegir", "amor"], ["Toco tu boca", "amor"], ["Mi táctica es mirarte", "amor"], ["Los amorosos callan", "amor"], ["Yo no lo sé de cierto", "amor"], ["Andábamos sin buscarnos", "amor"], ["Escrito está en mi alma", "amor"], ["Tristes guerras", "amor"],
  ["¡Dios mío, qué solos", "santos"], ["Nuestras vidas son los ríos", "santos"], ["Y yo me iré", "santos"], ["Ándeme yo caliente", "invierno"], ["Cultivo una rosa blanca", "m1 m7"], ["¡Vida, nada me debes!", "anonuevo"], ["Gracias a la vida", "anonuevo"],
  ["Madrid es una ciudad", "lugar:es/madrid"], ["Vine a Comala", "lugar:mx"], ["Me moriré en París", "santos"], ["Yo soy un hombre sincero", "lugar:cu"], ["Si pequeña es la Patria", "lugar:ni"], ["Los hermanos sean unidos", "lugar:ar"],
];
// Citas de autor añadidas con la carga del 23 de diciembre (validadas en más de una fuente).
const LISTA3 = [
  ["La O es la I después de beber.", "Ramón Gómez de la Serna", "*Greguerías*"],
  ["La leche es el agua vestida de novia.", "Ramón Gómez de la Serna", "*Greguerías*"],
  ["El agua se suelta el pelo en las cascadas.", "Ramón Gómez de la Serna", "*Greguerías*"],
  // Tanda del 23-12-2026 (tarde): citas de autor de mucho impacto.
  ["Cualquiera tiempo pasado fue mejor.", "Jorge Manrique", "*Coplas por la muerte de su padre*"],
  ["Un soneto me manda hacer Violante, que en mi vida me he visto en tanto aprieto.", "Lope de Vega", "*La niña de plata*"],
  ["Ayer se fue; mañana no ha llegado; hoy se está yendo sin parar un punto.", "Francisco de Quevedo", "soneto «¡Ah de la vida!»"],
  ["Retirado en la paz de estos desiertos, con pocos, pero doctos libros juntos, vivo en conversación con los difuntos y escucho con mis ojos a los muertos.", "Francisco de Quevedo", "soneto «Desde la Torre»"],
  ["Yo no estudio para escribir, ni menos para enseñar, sino solo por ver si con estudiar ignoro menos.", "Sor Juana Inés de la Cruz", "*Respuesta a sor Filotea de la Cruz*"],
  ["Vuelva usted mañana —nos respondió la criada—, porque el señor no se ha levantado todavía.", "Mariano José de Larra", "artículo «Vuelva usted mañana»"],
  ["Y es que en el mundo traidor nada hay verdad ni mentira: todo es según el color del cristal con que se mira.", "Ramón de Campoamor", "«Las dos linternas», *Doloras*"],
  ["Los suspiros son aire y van al aire. Las lágrimas son agua y van al mar. Dime, mujer: cuando el amor se olvida, ¿sabes tú adónde va?", "Gustavo Adolfo Bécquer", "*Rimas*, XXXVIII"],
  ["¡Cuántas veces el genio así duerme en el fondo del alma, y una voz, como Lázaro, espera que le diga: «Levántate y anda»!", "Gustavo Adolfo Bécquer", "*Rimas*, VII"],
  ["De diez cabezas, nueve embisten y una piensa.", "Antonio Machado", "«Proverbios y cantares», *Campos de Castilla*"],
  ["El ojo que ves no es ojo porque tú lo veas; es ojo porque te ve.", "Antonio Machado", "«Proverbios y cantares», *Nuevas canciones*"],
  ["Mi infancia son recuerdos de un patio de Sevilla, y un huerto claro donde madura el limonero.", "Antonio Machado", "«Retrato», *Campos de Castilla*"],
  ["Tanto dolor se agrupa en mi costado que, por doler, me duele hasta el aliento.", "Miguel Hernández", "«Elegía», *El rayo que no cesa*"],
  ["Margarita, está linda la mar, y el viento lleva esencia sutil de azahar.", "Rubén Darío", "«A Margarita Debayle»"],
  ["El adjetivo, cuando no da vida, mata.", "Vicente Huidobro", "«Arte poética», *El espejo de agua*"],
  ["¡Resulta que si uno no se apura a cambiar el mundo, después es el mundo el que lo cambia a uno!", "Quino", "*Mafalda*"],
  ["Somos lo que hacemos para cambiar lo que somos.", "Eduardo Galeano", "*El libro de los abrazos*"],
  ["Las cosas tienen vida propia —pregonaba el gitano con áspero acento—, todo es cuestión de despertarles el ánima.", "Gabriel García Márquez", "*Cien años de soledad*"],
];
// Impacto de las citas de autor añadidas desde el 23-12-2026 (las anteriores están en impacto.js). Toda cita nueva lleva el suyo aquí.
const IMP_NUEVAS = [["La O es la I", "5g"], ["La leche es el agua", "4g"], ["El agua se suelta", "4g"],
  ["Cualquiera tiempo pasa", "5"], ["Un soneto me manda hac", "5g"], ["Ayer se fue; mañana no", "5"], ["Retirado en la paz de ", "5"], ["Yo no estudio para esc", "5"], ["Vuelva usted mañana —n", "5g"], ["Y es que en el mundo t", "5"], ["Los suspiros son aire ", "5"], ["¡Cuántas veces el geni", "4"], ["De diez cabezas, nueve", "5g"], ["El ojo que ves no es o", "5"], ["Mi infancia son recuer", "4"], ["Tanto dolor se agrupa ", "5"], ["Margarita, está linda ", "4"], ["El adjetivo, cuando no", "5"], ["¡Resulta que si uno no", "5g"], ["Somos lo que hacemos p", "5"], ["Las cosas tienen vida ", "4"]];
// País y años de cada autor. Todos son de España o de América; se indica el país con el que se le identifica.
const A = (pais, vida, nota = "") => ({ pais, vida, nota });
export const AUTORES = {
  "Jorge Manrique": A("es", "h. 1440-1479"), "Antonio de Nebrija": A("es", "1444-1522"), "Juan de Valdés": A("es", "h. 1509-1541"), "Garcilaso de la Vega": A("es", "h. 1501-1536"),
  "Fray Luis de León": A("es", "1527-1591"), "Santa Teresa de Jesús": A("es", "1515-1582"), "San Juan de la Cruz": A("es", "1542-1591"), "Miguel de Cervantes": A("es", "1547-1616"),
  "Lope de Vega": A("es", "1562-1635"), "Luis de Góngora": A("es", "1561-1627"), "Francisco de Quevedo": A("es", "1580-1645"), "Baltasar Gracián": A("es", "1601-1658"),
  "Pedro Calderón de la Barca": A("es", "1600-1681"), "Sor Juana Inés de la Cruz": A("mx", "h. 1648-1695"), "José de Espronceda": A("es", "1808-1842"), "Mariano José de Larra": A("es", "1809-1837"),
  "José Zorrilla": A("es", "1817-1893"), "Gustavo Adolfo Bécquer": A("es", "1836-1870"), "Rubén Darío": A("ni", "1867-1916"), "José Ortega y Gasset": A("es", "1883-1955"),
  "Miguel de Unamuno": A("es", "1864-1936"), "Ramón del Valle-Inclán": A("es", "1866-1936"), "Antonio Machado": A("es", "1875-1939"), "Juan Ramón Jiménez": A("es", "1881-1958"),
  "Pedro Salinas": A("es", "1891-1951"), "Federico García Lorca": A("es", "1898-1936"), "Rafael Alberti": A("es", "1902-1999"), "Dámaso Alonso": A("es", "1898-1990"),
  "Miguel Hernández": A("es", "1910-1942"), "Gabriel Celaya": A("es", "1911-1991"), "Blas de Otero": A("es", "1916-1979"), "Jaime Gil de Biedma": A("es", "1929-1990"),
  "César Vallejo": A("pe", "1892-1938"), "Pablo Neruda": A("cl", "1904-1973"), "Jorge Luis Borges": A("ar", "1899-1986"), "Julio Cortázar": A("ar", "1914-1984", "nació en Bruselas, de padres argentinos"),
  "Juan Rulfo": A("mx", "1917-1986"), "Augusto Monterroso": A("gt", "1921-2003", "nació en Honduras"), "Gabriel García Márquez": A("co", "1927-2014"), "Real Academia Española": A("es", "fundada en 1713"),
  "Carlos Ruiz Zafón": A("es", "1964-2020"), "Mario Vargas Llosa": A("pe", "1936-2025"), "Ana María Matute": A("es", "1925-2014"), "Mario Benedetti": A("uy", "1920-2009", "nació en Paso de los Toros; el apellido es de origen italiano"),
  "Quino": A("ar", "1932-2020"), "Andrés Bello": A("ve", "1781-1865"), "José Martí": A("cu", "1853-1895"), "Amado Nervo": A("mx", "1870-1919"), "Gabriela Mistral": A("cl", "1889-1957"),
  "Alfonsina Storni": A("ar", "1892-1938", "nació en Suiza y creció en Argentina"), "Octavio Paz": A("mx", "1914-1998"), "Jaime Sabines": A("mx", "1926-1999"), "Rosario Castellanos": A("mx", "1925-1974"),
  "José Emilio Pacheco": A("mx", "1939-2014"), "Alejandra Pizarnik": A("ar", "1936-1972"), "Eduardo Galeano": A("uy", "1940-2015"), "Ernesto Sabato": A("ar", "1911-2011"), "Horacio Quiroga": A("uy", "1878-1937"),
  "Nicanor Parra": A("cl", "1914-2018"), "Violeta Parra": A("cl", "1917-1967"), "Isabel Allende": A("cl", "1942", "nació en Lima, de padres chilenos"), "Roberto Bolaño": A("cl", "1953-2003"), "Rubén Blades": A("pa", "1948"),
  "Álex Grijelmo": A("es", "1956"), "Fernando Lázaro Carreter": A("es", "1923-2004"), "José Hernández": A("ar", "1834-1886"), "Ramón de Campoamor": A("es", "1817-1901"), "Vicente Huidobro": A("cl", "1893-1948"), "Ramón Gómez de la Serna": A("es", "1888-1963", "nació en Madrid y murió en Buenos Aires"),
};
const etiq = (t) => (ETIQ.find(([k]) => t.startsWith(k)) || [, ""])[1];
const partir = (s) => { const cats = [], lug = []; for (const x of s.split(" ").filter(Boolean)) (x.startsWith("lugar:") ? lug.push(x.slice(6)) : cats.push(x)); return { cats, lugar: lug[0] || "" }; };
const clave = (t) => new Set(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ ]/g, " ").split(" ").filter((w) => w.length > 3));
const parecidas = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n / Math.max(1, a.size + b.size - n) >= 0.6; };

// nueva = tanda del 8 de diciembre; hoy = tanda del 9 de diciembre (citas2.js, con mayoría de autores de América).
// TODAS incluye las no validadas (campo no); CITAS, solo las validadas, que se pueden votar y programar.
// tipo: "cita" (de autor), "refran" o "curiosidad". cats: categorías (época del año, tema). lugar: "es/murcia/jumilla", "ec"…
// pais: país del autor ("" en los refranes). lugar: para quién es «de su tierra»; en las citas de autores de América, su país.
const autorDe = (autor, p) => { const a = AUTORES[autor] || { pais: "" }; return { pais: a.pais, lugar: p.lugar || (a.pais && a.pais !== "es" ? a.pais : "") }; };
const DE_AUTOR = [...LISTA, ...LISTA2, ...LISTA3].map(([t, autor, obra, nueva]) => { const r = rev(t), p = partir(etiq(t)); return { id: h(t), t: r.t || t, autor, obra: r.obra || obra, nueva: nueva === 1, hoy: nueva === 2, c: r.c || "obra", d: r.d || "", no: r.no || "", tipo: "cita", cats: p.cats, ...autorDe(autor, p) }; });
const clavesAutor = DE_AUTOR.map((c) => clave(c.t));
const nueva = (t) => { const k = clave(t); if (clavesAutor.some((x) => parecidas(k, x))) return false; clavesAutor.push(k); return true; };
const DE_COTEJO = COTEJADAS.filter(([t]) => nueva(t)).map(([t, autor, obra, cats, d]) => { const p = partir(cats); return { id: h(t), t, autor, obra, nueva: false, hoy: false, c: "texto", d, no: "", tipo: "cita", cats: p.cats, ...autorDe(autor, p) }; });
const DE_REFRAN = REFRANES.filter(([t]) => nueva(t))
  .map(([t, cats, f]) => ({ id: h(t), t, autor: "Refrán", obra: "", nueva: false, hoy: false, c: "refranero", d: "Recogido en " + [...f].slice(0, 3).map((x) => FUENTES[x]).join("; ") + ".", no: "", tipo: "refran", pais: "", ...partir(cats) }));
const DE_DICHO = DICHOS.filter(([t]) => nueva(t)).map(([t, cats, d]) => ({ id: h(t), t, autor: "Refrán", obra: "", nueva: false, hoy: false, c: "web", d, no: "", tipo: "refran", pais: "", ...partir(cats) }));
const DE_CURIOSIDAD = CURIOSIDADES.map(([t, cats, d, imp]) => ({ imp0: imp, id: h(t), t, autor: "Curiosidad de la lengua", obra: "", nueva: false, hoy: false, c: "web", d, no: "", tipo: "curiosidad", pais: "", ...partir(cats) }));
export const TODAS = [...DE_AUTOR, ...DE_COTEJO, ...DE_REFRAN, ...DE_DICHO, ...DE_CURIOSIDAD];
// Impacto (estimación nuestra, del 1 al 5; ver impacto.js). imp = 0 si falta. impm: "g" tiene gracia, "c" es curiosa.
for (const c of TODAS) { const v = c.imp0 || (IMP_NUEVAS.find(([k]) => c.t.startsWith(k)) || [])[1] || IMPACTO[c.id] || ""; delete c.imp0; c.imp = +v[0] || 0; c.impm = v[1] || ""; }
export const IMPACTOS = { 5: "se comparte sola", 4: "gusta y se recuerda", 3: "conocida, sorprende poco", 2: "correcta, pero no llama la atención", 1: "antigua o cuesta entenderla" };
export const CITAS = TODAS.filter((c) => !c.no);
export const RETIRADAS = TODAS.filter((c) => c.no);
