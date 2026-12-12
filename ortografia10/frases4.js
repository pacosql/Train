// Frases muy cortas de contexto para Rompemuros 4: [frase con hueco, palabra bien escrita, falta].
// La falta nunca es otra palabra que exista (comprobado con diccionario el 12 de diciembre de 2026).
export const FRASES_CORTAS = {
  BV: [
    ["Hicimos un ___ a Barcelona.", "viaje", "biaje"], ["Abre la ___, por favor.", "ventana", "bentana"], ["Tengo un ___ nuevo.", "móvil", "móbil"],
    ["El ___ llegó tarde.", "autobús", "autovús"], ["Voy a ___ agua.", "beber", "bever"], ["Es un ___ amigo.", "buen", "vuen"],
    ["Sopla mucho ___.", "viento", "biento"], ["Leí un ___ entero.", "libro", "livro"], ["Me puse el ___.", "abrigo", "avrigo"],
    ["El cielo está ___.", "nublado", "nuvlado"], ["En ___ salen las flores.", "primavera", "primabera"], ["Dame un ___.", "abrazo", "avrazo"],
    ["Vive en un ___ pequeño.", "pueblo", "puevlo"], ["Canta muy ___.", "bien", "vien"], ["Tiene mucho ___.", "trabajo", "travajo"],
    ["Mi ___ tiene ochenta años.", "abuelo", "avuelo"], ["Cierra la ___ al comer.", "boca", "voca"], ["Dime la ___.", "verdad", "berdad"],
    ["Sube al ___ de vela.", "barco", "varco"], ["¡Qué vestido tan ___!", "bonito", "vonito"], ["En ___ hace frío.", "invierno", "imbierno"],
  ],
  H: [
    ["Tengo mucha ___.", "hambre", "ambre"], ["Es mi ___ mayor.", "hermano", "ermano"], ["Bebe agua con ___.", "hielo", "ielo"],
    ["Hazlo ___ mismo.", "ahora", "aora"], ["Dormimos en un ___.", "hotel", "otel"], ["Tiene un ___ pequeño.", "hijo", "ijo"],
    ["Lo llevaron al ___.", "hospital", "ospital"], ["Me duele el ___.", "hombro", "ombro"],
    ["Ese ___ es muy alto.", "hombre", "ombre"], ["La vaca come ___.", "hierba", "ierba"], ["Cayó una ___ del árbol.", "hoja", "oja"],
    ["Come un ___ frito.", "huevo", "uevo"], ["Me contó una ___.", "historia", "istoria"], ["Está de buen ___.", "humor", "umor"],
    ["Sale ___ de la chimenea.", "humo", "umo"], ["Camina ___ la playa.", "hacia", "acia"], ["No lo ___ visto.", "había", "abía"],
    ["El bombero fue un ___.", "héroe", "éroe"], ["Hay que ___ deporte.", "hacer", "acer"], ["Se rompió un ___.", "hueso", "ueso"],
    ["El conejo come una ___.", "zanahoria", "zanaoria"], ["Duerme con la ___.", "almohada", "almoada"],
  ],
  GJ: [
    ["Fue un ___ muy largo.", "viaje", "viage"], ["Hay mucha ___ en la calle.", "gente", "jente"], ["Lee la ___ diez.", "página", "pájina"],
    ["Vive en el ___.", "extranjero", "extrangero"], ["Tiene mal ___.", "genio", "jenio"], ["Entrena en el ___.", "gimnasio", "jimnasio"],
    ["Lleva un ___ de lana.", "jersey", "gersey"], ["La ___ tiene el cuello largo.", "jirafa", "girafa"], ["Guarda el coche en el ___.", "garaje", "garage"],
    ["Te dejé un ___.", "mensaje", "mensage"], ["Juega al ___.", "ajedrez", "agedrez"], ["El gato es muy ___.", "ágil", "ájil"],
    ["Hay que ___ uno.", "elegir", "elejir"], ["Voy a ___ la mesa.", "recoger", "recojer"], ["Hay que ___ el bosque.", "proteger", "protejer"],
    ["Va al ___ andando.", "colegio", "colejio"], ["El ___ del cuento.", "gigante", "jigante"], ["Me lo ___ ayer.", "dijeron", "digeron"],
    ["Lo ___ en avión.", "trajeron", "trageron"], ["Es una niña muy ___.", "inteligente", "intelijente"], ["Factura el ___.", "equipaje", "equipage"],
    ["Qué ___ tan bonito.", "paisaje", "paisage"], ["Mira esta ___.", "imagen", "imajen"], ["Corta con la ___.", "tijera", "tigera"],
  ],
  LLY: [
    ["Vamos a la ___.", "playa", "plalla"], ["Cruza la ___ con cuidado.", "calle", "caye"], ["Abre con la ___.", "llave", "yave"],
    ["Hoy va a ___.", "llover", "yover"], ["Come un ___ de fresa.", "yogur", "llogur"], ["El vaso está ___.", "lleno", "yeno"],
    ["Es hora de ___.", "desayunar", "desallunar"], ["Pásame la ___.", "toalla", "toaya"], ["Ganó una ___ de oro.", "medalla", "medaya"],
    ["Lleva una ___ muy cara.", "joya", "jolla"], ["Toma tu ___ de jamón.", "bocadillo", "bocadiyo"], ["Brilla una ___.", "estrella", "estreya"],
    ["Siéntate en la ___.", "silla", "siya"], ["Vino ___ por la tarde.", "ayer", "aller"], ["Necesito tu ___.", "ayuda", "alluda"],
    ["Monta a ___.", "caballo", "cabayo"], ["Mira por la ___.", "ventanilla", "ventaniya"], ["Juega con ___.", "ellos", "eyos"],
    ["Perdió el ___ de boda.", "anillo", "aniyo"], ["Unta la ___ en el pan.", "mantequilla", "mantequiya"], ["Entrega el ___ mañana.", "proyecto", "prollecto"],
    ["Comimos ___ el domingo.", "paella", "paeya"],
  ],
};

// Frases muy cortas de contexto para los tirachinas de acentuar: [frase con hueco, palabra].
// La palabra nunca se enseña escrita en la frase: va en hueco y solo aparece, en sílabas, en el campo de juego.
export const FRASES_TILDE = [
  ["El ___ llegó tarde.", "camión"], ["El gato subió al ___.", "árbol"], ["Tomo un ___ con leche.", "café"], ["Escribe con ___.", "lápiz"],
  ["Suena la ___.", "música"], ["Tengo un ___ nuevo.", "móvil"], ["Hoy es ___.", "sábado"], ["Fueron los cuatro ___.", "únicos"],
  ["El ___ canta en la rama.", "pájaro"], ["Vuela un ___.", "avión"], ["Ganó el ___.", "campeón"], ["Pan con ___.", "jamón"],
  ["El examen fue ___.", "fácil"], ["Es ___ de hacer.", "difícil"], ["Chuta el ___.", "balón"], ["Mi ___ cocina bien.", "mamá"],
  ["El ___ me curó.", "médico"], ["Juega en el ___.", "jardín"], ["Lee la ___ diez.", "página"], ["Lo haré ___.", "después"],
  ["Yo ___ voy.", "también"], ["Tiene buen ___.", "corazón"], ["Canta una ___.", "canción"], ["Siéntate en el ___.", "sofá"],
  ["Echa ___ al café.", "azúcar"], ["Dibuja un ___.", "círculo"], ["El tren cruza el ___.", "túnel"], ["Es el ___ del grupo.", "líder"],
  ["Apunta mi ___.", "número"], ["Llegó el ___.", "último"], ["Pela un ___.", "plátano"], ["Trabaja en una ___.", "fábrica"],
  ["Tiene ___.", "razón"], ["Son muy ___.", "fáciles"], ["Hay tres ___.", "árboles"], ["Unos chicos ___.", "jóvenes"],
  ["Aprobó el ___.", "examen"], ["Es un chico ___.", "joven"], ["Mira esta ___.", "imagen"], ["Sube el ___.", "volumen"],
  ["Hoy estoy ___.", "feliz"], ["Mira la hora en el ___.", "reloj"], ["Pon la ___.", "mesa"], ["Abre la ___.", "puerta"],
  ["Leí un ___ entero.", "libro"], ["Cierra la ___.", "ventana"], ["Una hoja de ___.", "papel"], ["Hoy canta ___.", "mejor"],
  ["Vive en la ___.", "ciudad"], ["En verano hace ___.", "calor"], ["Dime la ___.", "verdad"], ["Es hora de ___.", "comer"],
  ["Vino el ___.", "doctor"], ["Tiene mucho ___.", "dolor"], ["No sé su ___.", "origen"], ["Un ___ de fútbol.", "equipo"],
  ["Cantan dos ___.", "canciones"], ["Pasan dos ___.", "camiones"], ["Vuelan dos ___.", "aviones"], ["Compra dos ___.", "lápices"],
];

// Segunda falta de algunas palabras de FRASES_CORTAS, para los obstáculos de tres opciones (Vuelo 10 en adelante).
// Ninguna es una palabra que exista (comprobado con diccionario el 12 de diciembre de 2026).
export const TERCERA = {"viaje": ["viage", "biaje"], "invierno": ["inbierno"], "hambre": ["hamvre"], "hombro": ["homvro"], "hombre": ["homvre"], "huevo": ["huebo"], "hacia": ["hazia"], "había": ["havía"], "hacer": ["hazer"], "zanahoria": ["sanahoria"], "extranjero": ["estranjero"], "llave": ["llabe"], "llover": ["llober"], "bocadillo": ["vocadillo"], "caballo": ["cavallo"], "ventanilla": ["bentanilla"]};
// Formas mal acentuadas de las palabras de FRASES_TILDE (sin tilde o con la tilde en otra vocal). Ninguna existe como palabra.
export const TILDE_MAL = {"camión": ["camion", "cámion"], "árbol": ["arbol", "arból"], "café": ["cafe", "cáfe"], "lápiz": ["lapiz", "lapíz"], "música": ["musica", "musíca"], "móvil": ["movil", "movíl"], "sábado": ["sabado", "sabádo"], "únicos": ["unicos", "unícos"], "pájaro": ["pajaro", "pajáro"], "avión": ["avion", "ávion"], "campeón": ["campeon", "cámpeon"], "jamón": ["jamon", "jámon"], "fácil": ["facil", "facíl"], "difícil": ["dificil", "díficil"], "balón": ["balon", "bálon"], "mamá": ["máma"], "médico": ["medíco"], "jardín": ["jardin", "járdin"], "página": ["pagína", "paginá"], "después": ["despues", "déspues"], "también": ["tambien", "támbien"], "corazón": ["corazon", "córazon"], "canción": ["cancion", "cáncion"], "sofá": ["sofa", "sófa"], "azúcar": ["azucar", "ázucar"], "círculo": ["circúlo"], "túnel": ["tunel", "tunél"], "líder": ["lider", "lidér"], "número": ["numéro"], "último": ["ultímo"], "plátano": ["platano", "platáno"], "fábrica": ["fabríca", "fabricá"], "razón": ["razon", "rázon"], "fáciles": ["faciles", "facíles"], "árboles": ["arbóles", "arbolés"], "jóvenes": ["jovenes", "jovénes"], "examen": ["éxamen", "exámen"], "joven": ["jóven", "jovén"], "imagen": ["ímagen", "imágen"], "volumen": ["vólumen", "volúmen"], "feliz": ["féliz", "felíz"], "reloj": ["réloj", "relój"], "mesa": ["mésa", "mesá"], "puerta": ["púerta", "puérta"], "libro": ["líbro"], "ventana": ["véntana", "ventána"], "papel": ["pápel", "papél"], "mejor": ["méjor", "mejór"], "ciudad": ["cíudad", "ciúdad"], "calor": ["cálor", "calór"], "verdad": ["vérdad", "verdád"], "comer": ["cómer", "comér"], "doctor": ["dóctor", "doctór"], "dolor": ["dólor", "dolór"], "origen": ["órigen", "orígen"], "equipo": ["équipo", "eqúipo"], "canciones": ["cánciones", "cancíones"], "camiones": ["cámiones", "camíones"], "aviones": ["áviones", "avíones"], "lápices": ["lapíces", "lapicés"]};
