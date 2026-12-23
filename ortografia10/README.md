# 🔟 Ortografía 10 — aprender ortografía jugando

PWA en blanco y negro con el logotipo elegido en [`ortologo/`](../ortologo)
(familia «Ortografía10» en bloque y alineado a la izquierda, como el nº 1968).

- **URL:** https://pacosql.github.io/Train/ortografia10/
- **Prefijo Supabase:** `ortografia10_` · **caché:** `ortografia10-*`

## App (`app/`)

https://pacosql.github.io/Train/ortografia10/app/ — enlazada arriba del todo en la portada («📱 App»). Código en `app/juego.js` y `app/reels.js`; tablas en `tablas_app.sql`.

- **Usuarios** por nombre (Paco, Juan…) con emoji: `ortografia10_usuarios`. Cada respuesta va a `ortografia10_app_respuestas` (usuario, área de `nota.js`, ficha = competencia de Orto, formato, acierto, modo `practica`/`reto`). Nota por área = 10 × aciertos de las últimas 40 de esa área; global = media de las áreas con ≥5. Nivel 🌱 Aprendiz … 👑 Matrícula.
- **Reto del día**: 10 preguntas (una por área, misma semilla para todos ese día), 120 s; 100 por acierto + 3 por segundo sobrante. Solo cuenta el primer intento (`ortografia10_app_retos`), ranking del día entre usuarios, imagen 1080×1920 para Instagram con Web Share API (o guardar / copiar texto).
- **Practicar**: libre, mezcla con más peso en áreas y fichas flojas, o un área / una ficha. Al fallar se abre solo un reel corto de esa ficha (desactivable). Enseña cómo cambia la nota del área.
- **Fichas**: las 86 competencias agrupadas por área, con regla, ejemplos marcados, frases, excepciones, errores típicos, truco y tu acierto; botones para su reel, practicarla y (acentuación) clasificar aguda/llana/esdrújula.
- **Vídeos cortos y lecciones** (`app/reels.js` + `app/reels.css`, rehechos el 2026-12-17): «vídeos» 9:16 en HTML/CSS/JS pensados para verse sin sonido (Ortografía10 no tiene voz). Cada regla tiene «La lección», «Vídeo corto» y, si hay material, «Más ejemplos». Una idea por pantalla; la regla se trocea sola (`tarjetas()`) en frases, listas, parejas y definiciones; las preguntas se resuelven sin tocar (barrita de espera, la mala se tacha, la buena se recuadra, sale el porqué). Un solo fondo en todo el vídeo: blanco en claro, negro en oscuro. Arriba solo la barra de progreso; abajo, Volver, Compartir, Practicar y Siguiente. Recomendados según fallos recientes, áreas flojas y curso cercano a tu nivel.
- Formatos: solo los que tienen 👍 en «Ejercicios» (elige, bien o mal, intruso, hueco, caza, cartel, ¿por qué?, aguda/llana/esdrújula, sílaba fuerte, separa, diptongo, frases), con más peso cuantas más ★.

## App 2 (`app2/`): retos entre usuarios

https://pacosql.github.io/Train/ortografia10/app2/ — copia de `app/` con lo que propone la guía viral (la app 1 no se toca). Código en `app2/juego.js` (sección «App 2» al final); tablas en `tablas_app2.sql`. Comparte usuarios, respuestas y retos del día con la app 1; su `localStorage` va con el prefijo `o10app2.`.

- **Duelo por enlace** `?d=<código>` (`ortografia10_duelos` + `ortografia10_duelo_partidas`): el retador juega 10 preguntas (semilla guardada en el duelo, nivel fácil/normal/difícil) y manda el enlace por WhatsApp. El retado ve «Lucía, Paco te reta. Sacó 8 de 10» con la primera pregunta ya en pantalla, juega sin registrarse (nombre al final) y con los cuadros del rival apareciendo a la vez. Si el nombre del retado es un usuario, al abrir el enlace la app entra como él («Entras como Lucía: el reto es para ti»). Marcador cara a cara, revancha (10 preguntas nuevas) y «retar a otro con estas».
- **Duelo de grupo** (sin nombre): mini ranking con todos los que lo juegan. **Mis duelos** y avisos en el menú (te reta, ya ha jugado).
- **Reto del día numerado** (n.º 1 = 27-11-2026), enlace `?r=<n>` y texto para WhatsApp con 10 cuadros, racha y «la que pilla a todos» (la pregunta que más se falla hoy, sin respuesta).
- **Compartir sin miedo**: tarjetas racha / he mejorado / me ha pillado / hoy he aprendido; la nota solo si se marca.
- **Rivales de práctica** (nivel 5 a 10, siempre marcados) y **ranking de la semana** en escalera: mi clase, mi colegio (media por clase), mi municipio (fundadores) y región; perfil en `ortografia10_perfiles` (municipio, colegio, clase). Puntos = reto del día + 300 por día jugado.

## Versiones anteriores (`versiones/`)

Antes de un rediseño grande, congela la versión publicada en
`versiones/AAAA-MM-DD/` (copia de `ortografia10/` en ese commit, sin `tools/`,
`*.sql`, `README.md` ni `sw.js`; quita el registro del service worker y
sustituye `__BUILD_ID__` por el hash de ese commit) y añade una entrada en
`versiones/index.html`. El usuario quiere conservar lo que le gustaba (p. ej. el
logo partido «Orto- / grafía / 10»).

## Votos (un solo votante)

Solo vota Paco: de cada tipo cuenta el último voto en `ortografia10_votos`, venga del dispositivo que venga (menos `8qzg79on`, pruebas de Claude), y al abrir se aplica directamente. Ya no hay «Recuperar N votos» ni totales por dispositivo.

## Dos lados

- **Jugar**: rondas de 10 ejercicios de tipos variados. Los tipos con 👍
  salen el triple y los 👎 no salen. Cada respuesta enseña la regla
  (competencia de Orto, con su truco) y deja votar ese tipo ahí mismo.
- **Ejercicios** (antes «Valorar»; el id interno sigue siendo `valorar`): los 76 tipos con descripción, ejemplo, de dónde sale la
  idea, ▶ Probar (3 seguidos de ese tipo) y 👍/👎 con el total de todos los
  dispositivos. Tras un 👍 se eligen de 1 a 5 ★ (un 👍 empieza en 3 ★);
  al jugar, cuantas más estrellas, más sale (1★ ×1,5 … 5★ ×6). En
  `ortografia10_votos.valor`: 1-5 = ★, -1 = 👎, 0 = voto quitado.

- **Fichas**: índice de ~120 fichas: una por competencia de Orto (regla,
  palabras que la cumplen, excepciones, errores típicos y truco) y las
  palabras que se confunden (homófonos con ejemplos y «¿las dos valen?»).
  Buscador y filtro por bloque.

- **Nota**: una nota de 0 a 10 (2 decimales) por categoría de ortografía
  (acentuación, tilde diacrítica, porque/por qué, b/v, h, g/j, ll/y, otras
  letras, mayúsculas, puntuación, juntas o separadas, homófonos y las que más
  se escriben mal) y una nota global. Cada respuesta de Jugar cuenta en la
  categoría de su competencia (o la fija del tipo); nota = 10 × aciertos /
  respuestas sobre las últimas 40; con menos de 5 es provisional. Código en
  `nota.js`.

- **Ideas**: 28 ideas en 4 categorías (lanzamiento, viralidad, marketing y
  contenido, retos y juegos) con ranking de potencial 1-10 para antes del
  lanzamiento (`cat`, `pt`, `por` en `ideas.js`; estimación a ojo).
  Cada una se abre con sus pasos y maquetas de pantalla de móvil hechas con
  HTML/CSS (datos inventados), y se vota con 👍/👎 y ★ como los tipos; se guardan en `ortografia10_votos` con
  `tipo = "idea:<id>"`. Ya hechas: imagen de resultado para historias
  (canvas 1080×1920 en blanco y negro, con palabra trampa) y enlace de reto
  `?reto=8/10&t=<índice de palabra>&b=<1 si la trampa está bien>`.

En Valorar cada tipo lleva «🔥 viral» y «🔁 adictivo» de 1 a 3: es una
estimación a ojo (`VA` en `app.js`), no un dato medido.

XP (capa tipo Duolingo): 10 por acierto en Jugar, ×2 desde 3 seguidas y ×3 desde 6; en `localStorage` (`o10.xp`) con el total por semana, que sale en la portada. Objetivo diario elegible (`o10.objetivo`) y protector de racha: +1 🛡️ cada 7 días seguidos (máx. 2), se gasta solo si un día no juegas (`o10.protector`, `o10.protegidos`).

## Tipos de ejercicio

| id | Tipo | Idea de |
|---|---|---|
| `caza` | 🎯 Caza la falta (frase real; o «No hay ninguna falta») | Projet Voltaire |
| `porque` | 💡 ¿Por qué se escribe así? (elige la regla) | Projet Voltaire |
| `bienmal` | ✅ ¿Bien o mal? | Instagram (encuesta) |
| `elige` | 🅰️ ¿Cómo se escribe? A/B/C | Instagram (quiz) |
| `intruso` | 🕵️ El intruso (4 palabras, 1 mal) | Instagram |
| `cuantas` | 🔢 ¿Cuántas faltas hay? (0-3) | Instagram |
| `cartel` | 🪧 El cartel con falta | Instagram (carteles reales) |
| `hueco` | 🕳️ Rellena el hueco (homófonos, diacríticas) | Instagram + Orto |
| `refran` | 📜 El refrán roto (20 refranes hechos a mano) | Orto Redes |
| `reloj` | ⏱️ Contrarreloj 20 s | Orto (semáforo) |
| `letra` | 🔤 Falta la letra | Orto |
| `tilde` | ´ Pon la tilde | Orto |
| `junto` | 🔗 ¿Junto o separado? | Orto |
| `tonica` | 🔊 La sílaba fuerte | Orto |
| `clase` | 🏷️ Aguda, llana o esdrújula | Orto |
| `puntua` | ❗ Comas y puntos | Orto |
| `mayus` | 🔠 Mayúsculas | Orto |
| `parejas` | 🃏 Une las parejas | Orto |
| `dosvalen` | ⚖️ ¿Las dos valen? (A, B o las dos) | Ortografix (Instagram / Threads) |
| `anagrama` | 🔀 Anagrama | juego de palabras |
| `ahorcado` | 🪢 Palabra oculta (ahorcado con tildes) | juego de palabras |
| `vocales` | 🫥 Sin vocales | juego de palabras |
| `diptongo` | 🔗 ¿Diptongo, hiato o triptongo? | clasificaciones |
| `separa` | ✂️ Separa en sílabas | clasificaciones |
| `teoria` | 🎓 Teoría de la tilde (20 preguntas) | clasificaciones |
| `ortodle` | 🟩 Ortodle (Wordle con pista de regla; á ≠ a) | Wordle |
| `intercambia` | 🔄 Intercambia letras (cambios limitados) | Waffle |
| `superviv` | ❤️ Supervivencia (3 vidas, cada vez más rápido, récord) | arcade |
| `lluvia` | 🌧️ Lluvia de palabras (revienta las mal escritas) | arcade |
| `construye` | 🧱 Construye la palabra por sílabas (con sílaba trampa) | construcción |
| `conexiones` | 🧩 Conexiones (4 grupos de 4 por regla) | Connections del NYT |
| `sopa` | 🔎 Sopa de letras (buscas la forma correcta) | pasatiempo |
| `caja` | 🔐 La caja fuerte (4 cierres, 60 s) | escape room de Projet Voltaire |
| `rosco` | ⭕ El rosco (A-Z, pasapalabra, 150 s, récord) | Pasapalabra |
| `panal` | 🐝 El panal (7 letras, la del centro obligatoria) | Spelling Bee del NYT |
| `memoria` | 🃏 Memoria de parejas (bien ↔ con falta) | juego de memoria |
| `desliza` | 👆 Desliza la tarjeta hacia la letra buena (25 s) | gesto de Tinder |
| `carrera` | 🏁 Carrera contra el Profe Tilde | duelo |
| `raya` | #️⃣ Tres en raya (aciertas para poner tu ✗) | juego de mesa |
| `diario` | 📅 Reto del día (Ortodle igual para todos, racha de días) | Wordle |
| `corrige` | ✏️ Corrígela tú (escribir sin opciones) | nuevo |
| `autocor` | 📱 El autocorrector (¿aceptas o ignoras su cambio?) | Nuevo (tanda 3) |
| `coma` | 🦸 La coma que salva vidas (qué frase dice lo que quieres decir) | Nuevo (tanda 3) |
| `jefe` | 👾 El jefe final (2-3 faltas = vida del jefe; 3 corazones) | Nuevo (tanda 3) |
| `escalera` | 🪜 La escalera (8 peldaños, plantarse, seguro y 50:50) | Nuevo (tanda 3) |
| `cestas` | 🧺 Las tres cestas (arcade aguda/llana/esdrújula) | Nuevo (tanda 3) |
| `diana` | 🎯 Tiro al acento (arcade de sílaba fuerte) | Nuevo (tanda 3) |
| `hayfalta` | 🔍 ¿Hay falta o no? (WhatsApp, correo o cartel; «Está bien») | Projet Voltaire |
| `anclaje` | ⚓ Repaso de tu regla floja (regla + 3 seguidas) | Projet Voltaire |
| `rapido` | ⚡ Rápido y difícil (15 s, puntos por velocidad y dificultad) | Merriam-Webster |
| `falsas` | ❌ Falsas tildes (tacha guión, dió, exámen…) | Ortografix |
| `truco` | 🪄 El truco (truco de la competencia + 5 frases) | Ortografix |
| `bandera` | 🚩 Bandera roja (mensaje de cita o jefe: ¿huye o quédate?) | Ortografix |
| `tildemsj` | 💌 Una tilde cambia el mensaje (hacia/hacía, sino/si no…) | Ortografix |
| `clasifica` | ↔️ Clasifica deslizando (-ción/-sión, b/v, con o sin tilde; arcade) | Apps de ortografía |
| `repaso` | 🔁 Repaso de tus fallos (palabras falladas hace ≥2 días; `o10.fallos`) | Repetición espaciada |
| `mismo` | 🟰 ¿Es lo mismo? (dos frases: ¿mismo sentido o no?; se comparte como post) | Ortografix |
| `razon` | 💬 ¿Quién tiene razón? (discusión de grupo) | Nuevo (tanda 3) |
| `triple` | 🥇 La oración correcta (3 frases con trampas, una perfecta) | Concurso Hispanoamericano (tanda 5) |
| `serie` | 📑 La serie correcta (3 series de 3 palabras) | Olimpiada de Lengua (Alicante) |
| `rejilla` | 🔲 Rodea las incorrectas (12 palabras, 3-5 faltas) | Concurso Hispanoamericano |
| `defini` | 📖 Definición e inicial (E _ _ _, elige la grafía) | Concurso Hispanoamericano |
| `familia` | 🌳 Familia de palabras (hueso → óseo, raíz → enraizar) | Concurso Hispanoamericano |
| `paronimo` | 🎭 La palabra impostora (rebelar/revelar, túmulo/cúmulo) | Concurso Hispanoamericano |
| `contexto` | 🧭 Úsala bien (una palabra, 3 frases) | Deletreo Contextualizado (Puerto Rico) |
| `significa` | 🐝 ¿Qué significa? (cima/sima, grabar/gravar) | Spelling bees (ronda de vocabulario) |
| `regla` | 📏 ¿Qué regla se ha saltado? | «Ortografiando mi ciudad» (Cuba) |
| `olimpiada` | 🏅 Examen de olimpiada (10 preguntas, 3 min, +1/−0,5/paso; medallas `o10.medallas`) | Olimpiada de Lengua + concurso CyL/Walinwa |
| `final` | 🎙️ La final en directo (20 rondas, eliminación directa; `o10.rec.final`) | Concurso Hispanoamericano (fase final) |
| `texto` | 📝 Corrige el texto (párrafo con 3 faltas exactas) | Olimpiada de Lengua (corrección de textos) |

En Jugar se cuenta la racha de aciertos seguidos (🔥 desde 3). Supervivencia y
Lluvia guardan récord en el móvil (`o10.rec.*`).

## Material

`datos.json` sale de `orto/datos` con `python3 ortografia10/tools/datos.py`:
4.000 palabras con sus faltas típicas, la lista completa de ~5.800 palabras para el Panal (`W`), 1.500 frases de prensa, 1.300
ejercicios hechos a mano (hueco, elige, caza, frase, parejas) y las 86
competencias con regla y truco. `silabas.js` es una copia del motor de
sílabas de Orto.

## Tablas

`tablas.sql`: `ortografia10_votos` (`tipo`, `valor` 1/-1/0, `dispositivo`)
y `ortografia10_respuestas` (`tipo`, `acierto`, `dispositivo`, `categoria`, `comp`). La app
guarda todo en `localStorage` y lo sube en cola: si la tabla no existe o no
hay red, lo reintenta al abrir.

## Tanda del 9 de diciembre de 2026

Contenido nuevo en archivos aparte, para no tocar los originales:

- `juegos2.js`: diez «versiones 2» de los juegos con Sí y «La pluma», otra versión del tirachinas (campo `v2` = id del
  original) y ocho juegos nuevos (`nuevo: 2`): Teletipo, Chat en directo,
  Escalada, Corredor, Túnel de mayúsculas, Doble o nada, La soga y Coma o no
  coma. `juegos.js` los añade a `JUEGOS` pasándoles las utilidades del motor.
  Sus estilos se inyectan desde el propio archivo.
- `ideas2.js`: catorce versiones 2 de las ideas con Sí (`v2`) y doce ideas
  virales nuevas (`tanda: 2`).
- `citas2.js`: 52 citas (43 de autores de América), marcadas con `2`.
- `ejercicios2.js`: seis tipos de ejercicio (`titular`, `grupo`, `raehoy`,
  `orillas`, `mito`, `unatilde`), que `app.js` añade a `TIPOS`.

Cada pestaña tiene filtros «Nuevos» y «Versiones 2» para verlos aparte.

## Redes sociales (`redes/`)

Entrada «Redes sociales» del menú de la portada de diseño. Sustituye a la
sección Instagram (que sigue en `instagram/` y de la que toma los datos).
Tres áreas, en `redes/app.js`:

- **Simuladores** (`sim.js` + `sim.css`): Instagram, TikTok, YouTube,
  Facebook y LinkedIn, con la disposición y el comportamiento de cada
  aplicación (sin logotipos). Enseñan solo lo publicado; si en una red no
  hay nada, la cuenta sale vacía.
- **Sugerencias**: todas las ideas de `instagram/*.js` (`laminas.js` las
  reúne y dibuja cada lámina en 4:5, 9:16, 1:1 o 16:9) con «Descartar»,
  «Me gusta», «Publicar» (se elige red y formato) y «Qué cambiarías».
- **Para publicar**: cada pieza publicada con su archivo en la medida
  exacta (`exportar.js`: PNG, vídeo MP4 o WebM grabado en el navegador y
  PDF para LinkedIn), su texto con etiquetas y la casilla «Ya está en la
  cuenta real». No publica nada en cuentas reales.

Redes, formatos, medidas y textos por defecto: `formatos.js`. Para añadir
una red o un formato, se añade ahí y se pinta en `sim.js`. Estado en la
tabla `ortografia10_redes` (`tablas_redes.sql`; registro de acciones, manda
la última: `gusta`, `descarta`, `publica`, `subido`, `texto`, `nota`); los
votos antiguos `ig:<id>` de `ortografia10_votos` se respetan como punto de
partida. Las notas de Paco («Qué cambiarías») se leen con
`accion=eq.nota`.

## Sección Instagram (versión anterior) (`instagram/`)

Botón «Instagram» en la portada, junto a «App» y «App 2». Página propia
(`instagram/index.html` + `app.js`) con ideas de contenido para la cuenta
de Instagram en tres apartados: Reels (`reels.js`), Stories (`stories.js`)
y Post (`posts.js`). Cada idea lleva una maqueta en blanco y negro (escenas
o láminas en el campo `s`), su potencial viral de 1 a 10 con el motivo,
cómo se hace, el texto que la acompaña y, si hace falta, la nota legal.
Se clasifican con «Me gusta» / «No me gusta»; los votos van a
`ortografia10_votos` con tipo `ig:<id>` (1, -1 o 0 = voto quitado) y cuenta
el último voto, venga del dispositivo que venga (menos el de pruebas).
Para añadir ideas basta con añadir objetos a esos tres archivos.

Apartado «Imitar» (`refs.js`): cuentas conocidas cuya fórmula se puede
adaptar (qué hacen, por qué funciona, cómo la adaptamos, enlace a la cuenta).
La maqueta es siempre nuestra versión; no se alojan capturas de terceros.

Tanda 2 (`instagram/tanda2.js`, 2026-12-10): 101 ideas más (R2, S2, P2,
marcadas `t2` para el filtro «Nuevas»), con las series nuevas `dia` (reto
del día) y `app` (conseguir descargas y visitas a ortografia10.com), y
mucho más «cómo se hizo» (escuadra y cartabón, repetición de arte pop,
gente pensando en el estudio). Los Reels llevan el botón «Ver el vídeo»,
que reproduce las escenas animadas dentro de la maqueta (`reproducir` en
`app.js`); no es un archivo de vídeo.

Apartado «Firma» (`instagram/firma.js`, 2026-12-11): opciones del bloque de
referencia para todas las publicaciones y la web (icono de la app, «Descarga
la app», tiendas, ortografia10.com y @ortografia10app). Los distintivos de
App Store, Google Play e Instagram van como huecos: no se redibujan.

## «Ortodev»: la portada es el entorno de desarrollo

Paco llama «Ortodev» a esta portada (`ortografia10/`, la del logo «Orto- /
grafía / 10»): es donde se prueban ideas. `app/` es la definitiva y **no se
toca salvo para publicar lo que él marque**. «Ortodev» es un nombre interno:
no se muestra en pantalla. La entrada (pestaña «Inicio») tiene tres bloques:
«Decisiones» por áreas, «Entrar» (accesos a todo) y «Seguimiento».

Las decisiones son entradas de `seguimiento.js` con `dec` ("pendiente" o
"decidido") y `area` ("juegos", "viralidad", "amigos", "instagram",
"general"); ver la cabecera de ese archivo. Cada decisión pendiente tiene una
página de lectura en `temas/`. Cuando Paco decida algo, apúntalo ahí.

`kanban.html` (botón «Kanban» de la portada) pinta esas mismas decisiones en
un tablero: columnas «Por decidir», «Decidido, por hacer» y «Hecho» (`hecho:
true`), y carriles Menores (`tablero: "menores"`), Juegos y viralidad, Amigos,
Instagram y Toda la aplicación. No tiene datos propios: se mantiene al día
solo con apuntar bien las decisiones en `seguimiento.js`.

## Panel de seguimiento (`seguimiento.js`)

**Antes de cada commit que toque `seguimiento.js`, ejecuta**
`python3 ortografia10/tools/seguimiento_horas.py`: pone a cada entrada nueva
su número fijo (`n`, se pinta con tres cifras: «036») y su hora (`h`). No
escribas `n` a mano y no cambies nunca el de una entrada ya publicada: Paco
usa ese número para referirse a ella («sobre el 014…»). Tras resolver un
conflicto de fusión en ese archivo, vuelve a ejecutarlo. **Para resolver el
conflicto, no lo hagas a mano**: con la fusión abierta, ejecuta
`python3 ortografia10/tools/seguimiento_fusion.py` (une las entradas de los
dos lados y renumera las tuyas nuevas) y termina con `git commit`. El despliegue también
lo ejecuta, por si alguien lo olvida. Las páginas de `temas/` muestran arriba
el número de su entrada.

La portada (pestaña Jugar) muestra arriba el panel «Seguimiento»; en pantallas
anchas queda fijo a la derecha. Cada vez que se publica una mejora de
Ortografía10 (portada, App, App 2, Instagram, juegos…), añade una entrada al
principio de `SEGUIMIENTO` con `est: "revisa"`. Cada entrada lleva `f` (fecha) y
`h` (hora de España, `TZ=Europe/Madrid date +%H:%M`): el panel muestra la hora
y se ordena solo por fecha y hora, con las entradas `fijo: true` siempre primero. Cuando Paco pide algo nuevo
sobre ese mismo apartado, se da por revisada: cámbiala a `est: "revisado"`.

## Miniaturas de los juegos

La lista de la pestaña Juegos enseña una captura de cada juego (la versión publicada en la app o, si no hay, la última). Las capturas están en `capturas/<id>.jpg` y se generan con `node ortografia10/tools/capturas.js` (todas) o `node ortografia10/tools/capturas.js <id> …` (solo esas), con un servidor local en el puerto 8765. Al crear una versión nueva hay que generar su captura.

## Notas de voz de Paco y A/B testing

Paco comenta cualquier pantalla con una nota de voz: pulsa el cuadrado de arriba (`notas.js`, incluido en todas las páginas), marca un recuadro y graba. La nota se guarda en la tabla `ortografia10_notas` (`tablas_notas.sql`) con la dirección, el recuadro, los textos que había dentro, una captura y el audio. Las notas no se leen con la anon key.

**Todo chat que trabaje en Ortografía10 mira las notas antes de empezar y cada vez que Paco pida algo:**

```
python3 ortografia10/tools/notas.py              # notas sin terminar; pasa la voz a texto y deja captura y audio en /tmp/o10notas/
python3 ortografia10/tools/notas.py vista 12     # leída y en marcha
python3 ortografia10/tools/notas.py hecha 12 "Qué se ha hecho."   # Paco lo ve en notas.html
python3 ortografia10/tools/notas.py ab           # qué ha elegido en cada prueba A/B
```

Si una nota pide «A/B testing», se prepara una prueba en `ab.js` (formato en su cabecera): A es siempre cómo está ahora y B, C, D son las propuestas, cada una como página en `ab/<id>/` o como la pantalla real con un parámetro. Paco compara y elige en `ab.html`; lo elegido se aplica y se apunta en `seguimiento.js`. En `app/` y `app2/` el cuadrado solo sale si `localStorage["o10.notas"]` vale `"1"` (se pone al usarlo una vez).

## Versión nueva según la guía de aprendizaje (`nueva/`)

Copia de `app/` rehecha el 2026-12-23 según la guía de aprendizaje. Está en diseño: `app/` no cambia hasta que Paco
publique. `nueva/guia.js` tiene el modelo (bloques, 15 categorías con su peso, niveles Básico, Medio y Avanzado,
habilidades, escalones de cada regla, tipos de ejercicio) y el motor `calcular()`, que recorre las respuestas del
usuario y da el escalón de cada regla. En `nueva/juego.js`: `practicar()` (Entrenar: camino recomendado, la regla en
corto al fallar), `reels()` (entra directo a los vídeos), `indice()`, `ficha()`, `habilidad()`, `progreso()` (nota por
nivel y lo que falta), `prueba()` (prueba de nivel voluntaria) y `mecanicas()` (revisar cada tipo de ejercicio; los
votos van a la tabla `ab` con la prueba `mecanicas`). Entradas directas: `nueva/?ir=entrenar|videos|indice|habilidades|progreso|prueba|mecanicas`.
Usa los mismos usuarios y la misma tabla de respuestas que `app/` (modo nuevo: `prueba`; formatos nuevos: `tilde`,
`pasos`, `ultima`, `vocal`).
