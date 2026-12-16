# 💼 Empleo

Buscador personal de ofertas en España con énfasis en **remoto** para un
perfil **Partner · Sales · Solution Architect · Evangelist/DevRel ·
CTO/dirección**. Categorías (`categoria`):

- `partner`: Partner Program / Management / Alliances / Channel / Ecosystem.
- `sales`: enterprise/strategic account executive o manager, BDM, GTM,
  country manager, solution specialist (ventas).
- `arquitecto`: Solutions Architect, Sales/Solutions/Customer Engineer,
  Presales, Technical Account Manager, Field CTO.
- `devrel`: Developer Relations, Developer Advocate, Evangelist.
- `direccion`: CTO, VP/Head/Director of Engineering, Data, AI…
- `ejecutivo`: Country Manager, General Manager, Managing Director,
  CEO/COO/CRO/CCO, VP/Head of Sales/GTM/EMEA/Iberia, Director Comercial…

Regla de selección:
- **⭐ Top AI** (`empleo_empresas.top`, ~75: Microsoft, Google, AWS,
  NVIDIA, OpenAI, Anthropic, Mistral…): **todas** las ofertas de las 5
  categorías en España (cualquier modalidad) + las remotas que admitan España.
- **Resto de Data & AI**: `partner`/`direccion`/`ejecutivo` en España (cualquier
  modalidad) + las 5 categorías si son remotas que admitan España.
- **Otras empresas**: solo `partner`/`direccion`/`ejecutivo` remotas que admitan España.

Cada oferta se marca 🔥 High, 👌 Medium, 🧊 Low, 👎 No, 🔁 revisar, 🎯 aplicar (para aplicar hoy) o ✅ aplicado (con una
nota: "el enlace no funciona", "confirmar si es remoto"…); la rutina lee
esas notas, lo comprueba y contesta en el campo `respuesta`.

En la pestaña ✅ Aplicadas, el botón **⬇️ Descargar Excel de aplicadas** genera un
`.xlsx` (ExcelJS, en el navegador): hoja `Aplicadas` (tabla filtrable: fecha, mes,
empresa, posición, estado abierta/cerrada, modalidad, remoto claro…) y hoja
`Resumen` con desplegables (mes, modalidad, remoto claro, estado) y recuentos.

URL: `https://pacosql.github.io/Train/empleo/`

## Dos interfaces

- `index.html`: la clásica (tarjetas, filtros, compañías, no activas). Arriba
  tiene un enlace a la nueva.
- `tabla.html`: tabla rápida. Una fila por oferta (empresa, oferta, sueldo,
  remoto, "ya aplicaste hace N días") en grupos Pendientes / 🎯 Aplicar /
  🔍 En detalle / ✅ Aplicados / High-Medium-Low / 👎 Descartadas. Columna
  Fecha (publicación; si no la hay, cuándo se encontró, con *). Orden: 100%
  remoto → remoto → híbrido → sin confirmar → presencial y, dentro de cada
  uno, la más reciente primero (Aplicados: por fecha de candidatura).
  Desde Pendientes se puede pasar una oferta directamente a ✅ Aplicado.
  Al cargar, si una oferta es la misma que una ya aplicada (misma empresa y
  puesto salvo ubicación, o mismo enlace), pasa sola a Aplicados. El botón
  🙈 oculta las ofertas de empresas a las que se aplicó en los últimos 60
  días (se recuerda en el navegador). Se marcan
  muchas filas (🎯 Aplicar, 🔍 Detalle, ✅ Aplicado, ✕ Descartar) y se
  guardan todas de golpe con **Guardar**; entonces se redistribuyen.

## Qué aprende la rutina de tus decisiones

- Aprende de lo que **aplicas** (🎯 Aplicar, 🔍 En detalle, ✅ Aplicado): la
  exploración da mucho más peso a las búsquedas que trajeron esas ofertas
  (`empleo_ofertas.consulta`) y a los títulos que se parecen a esos puestos.
- **Descartar no penaliza nada**: a menudo se descarta porque ya se aplicó a
  esa empresa o porque se va a aplicar a otra oferta suya.

## Tablas (Supabase, prefijo `empleo_`)

- `empleo_ofertas`: una fila por oferta. Campos clave: `empresa`,
  `puesto`, `categoria` (`partner|direccion`), `empresa_data_ai`,
  `ubicacion`, `modalidad` (`remoto|hibrido|presencial|desconocido`),
  `remoto_claro` (dice explícitamente remoto en España), `url` (enlace 1,
  única), `enlaces` (JSON `[{label,url}]`: enlace 1 = portal oficial si
  existe, luego LinkedIn/agregadores), `encontrado_en`, `verificada_en`,
  `fecha_publicacion`, `resumen`, `etiquetas`, `decision`
  (`pendiente|aplicar|aplicar_detalle|high|medium|low|no_gusta|revisar|aplicada`; `aplicar` = "me pongo a aplicar hoy"; `aplicar_detalle` = "aplicar con calma y cuidado"; `prioridad` guarda high/medium/low al aplicar), `nota` (del usuario),
  `respuesta` (de la rutina), `activa`.
- `empleo_empresas`: compañías vigiladas (`nombre`, `sector`, `data_ai`,
  `ats`, `ats_token`, `portal_url`). Es la fuente de verdad que
  lee `buscar.py`; `empleo/tools/empresas.json` es solo una copia de respaldo.
- `empleo_rutinas`: log de cada ejecución (`nuevas`, `nota`).
- `empleo_candidaturas`: candidaturas por empresa cuando no se sabe a qué
  oferta exacta (p. ej. leídas de los correos "Thank you for applying"):
  `empresa`, `fecha`, `puesto` (opcional), `fuente`. Las dos interfaces las
  juntan con las ofertas aplicadas para el aviso "✋ ya aplicaste hace N días".
- `empleo_ofertas.sueldo_estimado` / `sueldo_nota`: si la oferta no publica
  sueldo, la rutina puede poner una estimación de mercado (se ve como
  "≈ … (estimado)" en gris y no cuenta para el filtro "Con sueldo");
  `sueldo.py rellenar` la sustituye si la oferta llega a publicar sueldo.
- `empleo_ofertas.url_empresa` / `url_empresa_estado` (`oficial|no_encontrado`)
  / `url_empresa_nota`: la oferta en el portal de la propia empresa (no en un
  agregador). La app lleva ahí al pulsar el puesto y lo muestra en la columna
  "Web empresa"; ⚠️ si no existe.
- `empleo_vistas`: ofertas que el usuario ve él mismo (`origen` linkedin|url,
  `jid` o `url`, `procesada`, `resultado`). Las de LinkedIn entran aunque la
  empresa esté fuera de la regla (`encaje = "visto"`) si perfil y ubicación
  encajan; `limpiar_regla` no las toca.
- `empleo_capturas`: capturas de la bandeja de entrada que pega el usuario
  (`imagen` JPEG en base64, `procesada`, `resultado`); la rutina las lee.
- `empleo_ofertas.resultado` (`rechazada|entrevista|oferta`), `resultado_en`,
  `resultado_nota`: qué pasó tras aplicar.
- `empleo_busquedas`: rendimiento de cada búsqueda (`consulta`, `ubicacion`, `candidatas`, `nuevas`); la exploración aleatoria lo usa para no repetir y para insistir en lo que funciona.
- `empleo_ofertas.encaje` (`completo` | `parcial`) y `encaje_motivo`: las parciales solo entran tras 2 h de rutina y para completar 35.

## Herramientas

- `python3 empleo/tools/buscar.py > /tmp/candidatas.json` — portales
  oficiales de las compañías de `empresas.json` (Greenhouse, Ashby,
  Lever, Workable, SmartRecruiters, Workday, Microsoft, AWS) + portales sin ATS
  estándar (`portales_web.py`: Oracle, IBM, SAP, Capgemini, Nutanix, ServiceNow…)
  + bolsas de remoto (Remotive, Himalayas, RemoteOK, We Work Remotely, Working
  Nomads, Jobicy, Arbeitnow, Hacker News) + LinkedIn
  (España, ficha de cada oferta) + Remotive/Himalayas. Fusiona la misma
  oferta vista en varios sitios en varios `enlaces`. Tarda ~15 min.
- `python3 empleo/tools/guardar.py insertar /tmp/candidatas.json` —
  inserta solo las nuevas (dedupe por URL o empresa+puesto) y añade
  enlaces nuevos a las existentes.
- `python3 empleo/tools/guardar.py revalidar` — comprueba TODOS los enlaces
  de cada oferta activa con la API de su portal (Greenhouse, Ashby, Lever,
  Workday por referencia, SmartRecruiters, Microsoft, LinkedIn, Himalayas…):
  oficial cerrado → oferta desactivada (las aplicadas solo se etiquetan
  "oferta cerrada"); agregador cerrado → se quita ese enlace.
- `bash empleo/tools/sb.sh GET|POST|PATCH …` — REST genérico.

## Rutina diaria (1:00, hora de Madrid) — "dejarlo todo limpio para mañana"

Objetivo: que por la mañana la app solo muestre ofertas **vivas**, con todas
las **nuevas** del día cargadas, revisadas y con resumen, sueldo y tamaño.
Regla de oro: enlace 1 = la oferta real en el portal del empleador.

Ninguna orden de Bash puede durar más de 10 min: por eso la búsqueda va
por partes. Trabajar en `/tmp/r/` (crear la carpeta).

1. **Preparar**: `mkdir -p /tmp/r && date +%s > /tmp/r/inicio` (marca el
   inicio: de ahí cuentan las 2 h y las 35 nuevas). `git pull` de `main`.
   Comprobar `$SUPABASE_ACCESS_TOKEN` y red.
2. **Revisar lo pedido**: leer
   `empleo_ofertas?decision=eq.revisar&select=id,empresa,puesto,url,enlaces,nota`.
   Para cada una, hacer lo que dice la nota (abrir enlaces, buscar la oferta
   en el portal oficial, confirmar modalidad…), corregir datos, escribir en
   `respuesta` qué se ha hecho (con fecha) y devolverla a su prioridad
   (`prioridad`, o `pendiente` si no tenía).
2b. **Capturas del correo** (caja 📥 de la tabla rápida):
   `python3 empleo/tools/guardar.py capturas /tmp/r/caps` descarga las
   pendientes como JPG. Abrir cada imagen (herramienta Read) y sacar cada
   correo relevante: "Thank you for applying / application received" →
   `aplicada`; "not moving forward / decided not to proceed" → `rechazada`;
   propuesta de llamada/entrevista → `entrevista`; oferta de trabajo →
   `oferta`. Ignorar resets de contraseña, códigos de seguridad y
   newsletters. Guardar `[{empresa, puesto (si sale), fecha (hora de Madrid
   del correo, ISO), tipo, nota}]` en `/tmp/r/correos.json` y
   `python3 empleo/tools/guardar.py correos /tmp/r/correos.json` (busca la
   oferta por empresa y puesto; si no está clara, lo guarda por empresa en
   `empleo_candidaturas`). Por último, por cada captura,
   `python3 empleo/tools/guardar.py captura_hecha <id> "<resumen corto>"`.
2c. **Ofertas vistas por el usuario** (tabla `empleo_vistas`: marcador
   "📥 Empleo" en LinkedIn con su sesión + enlaces que pega en la app):
   `python3 empleo/tools/vistas.py procesar /tmp/r/c_vistas.json` (repetir
   mientras `quedan > 0`) y `guardar.py insertar /tmp/r/c_vistas.json`. Para
   los enlaces sueltos: `vistas.py urls /tmp/r/vistas_urls.json`, abrir cada
   uno, añadir la oferta a mano si encaja (JSON de candidata + `insertar`) y
   `vistas.py hecha <id> "<qué pasó>"`. Estas ofertas tienen prioridad: el
   usuario las ha visto y no quiere que se escapen.
2d. **Listas de ofertas del usuario** (caja 📋 de la tabla, tabla
   `empleo_listas`: capturas de LinkedIn u otras webs, textos pegados o
   .txt con una oferta por línea «Empresa | Puesto | Ubicación | …»). Con
   PRIORIDAD, como las vistas: `python3 empleo/tools/listas.py descargar
   /tmp/r/listas`. Las imágenes: ábrelas con Read y pásalas a un .txt con
   ese formato. Luego `listas.py cruzar <txt>` → `ya_estan` (nada que
   hacer), `reactivables` (comprobar con `guardar.estado` el enlace oficial
   y, si sigue viva, `activa=true` sin tocar la decisión) y `nuevas`: decidir
   si encajan (el usuario las eligió él: generoso con tecnología / software /
   cloud / datos / IA / ciberseguridad en partner, canal, alianzas, ventas,
   desarrollo de negocio, preventa o dirección; fuera lo claramente ajeno),
   buscar la oferta real (ATS de `empleo_empresas`, web de empleo de la
   empresa, WebSearch; LinkedIn solo si no hay otra), verificar que sigue
   abierta e insertar con `guardar.py insertar`. Al final
   `listas.py hecha <id> "<N nuevas, N reactivadas, N descartadas>"`.
3. **Limpiar cerradas**: `python3 empleo/tools/guardar.py revalidar`
   (verifica cada enlace con la API de su portal; puede tardar ~8 min).
4. **Buscar** (cada orden < 10 min):
   - `SIN_LINKEDIN=1 python3 empleo/tools/buscar.py > /tmp/r/c_portales.json` (incluye portales web y todas las bolsas; ~5 min)
     Con ~1.500 compañías ya no cabe en 10 min: partirlo con `PORTALES_LOTE=<i>/4`
     (una orden por lote, se pueden lanzar en paralelo; apagar bolsas y portales
     web con sus `SIN_<NOMBRE>` en los lotes y pasarlos aparte una vez). `buscar.py`
     pagina `empleo_empresas` (antes solo leía las 1.000 primeras).
   - Barrido rotatorio (portales de empresas que aún no vigilamos; ~6 min):
     `BARRIDO_LOTE=<d>/7 SIN_PORTALES=1 SIN_PORTALES_WEB=1 SIN_REMOTIVE=1 SIN_HIMALAYAS=1 SIN_REMOTEOK=1 SIN_WEWORKREMOTELY=1 SIN_WORKINGNOMADS=1 SIN_JOBICY=1 SIN_ARBEITNOW=1 SIN_HACKERNEWS=1 SIN_WORKABLE_GLOBAL=1 SIN_MANFRED=1 SIN_CUATRODIAS=1 SIN_TECNOEMPLEO=1 SIN_LINKEDIN=1 python3 empleo/tools/buscar.py > /tmp/r/c_barrido.json`
     con d = día de la semana (`date +%u`). Las empresas donde aparece una
     oferta del perfil se añaden solas a `empleo_empresas`.
   - LinkedIn en 32 lotes, una orden por lote (~5 min cada uno):
     `SIN_PORTALES=1 SIN_PORTALES_WEB=1 SIN_REMOTIVE=1 SIN_HIMALAYAS=1 SIN_REMOTEOK=1 SIN_WEWORKREMOTELY=1 SIN_WORKINGNOMADS=1 SIN_JOBICY=1 SIN_ARBEITNOW=1 SIN_HACKERNEWS=1 LINKEDIN_LOTE=<i>/32 python3 empleo/tools/buscar.py > /tmp/r/c_li_<i>.json`
     (añadir `LINKEDIN_RECIENTES=172800 LINKEDIN_MAX_PAG=8`: solo ofertas de los
     últimos 2 días, lo más reciente primero y como mucho 8 páginas por consulta;
     sin eso la primera consulta del lote agota el tiempo y las otras dos no se
     leen. Así aguantan 4-6 lotes en paralelo. Añadir también `LINKEDIN_LIMITE=460`: tope de segundos; si LinkedIn responde 429 el lote devuelve lo leído hasta entonces en vez de perderse entero; cuando hay muchos 429 rinde más ir a una consulta por lote, `i/92`; hay que apagar cada fuente con su `SIN_<NOMBRE>`; si un lote pasa de 10 min usar `/64` y dos mitades `i/64` e `(i+32)/64`; `FICHAS_HILOS=N` sube los hilos de lectura de fichas y `EXPLORAR_N=4` reduce la exploración, que con 14 búsquedas tarda >10 min)
     para i = 1…32. Si un lote falla por bloqueo de LinkedIn, esperar 1 min y
     reintentarlo una vez; si vuelve a fallar, seguir.
5. **Completar a mano** (WebSearch + curl) las compañías ⭐ con `ats: "web"`
   (Meta, Apple, AMD, Arm, IBM, SAP, Oracle, Dell…) y búsquedas generales de
   "remoto España" para los 6 perfiles; guardar en `/tmp/r/c_web.json` con el
   mismo formato (`enlaces`, `categoria`, `modalidad`…). Verificar cada enlace.
6. **Insertar**: revisar los JSON por encima (descartar HR, soporte,
   afiliados, SDR/junior, "envía tu CV", cofundadores sin sueldo tipo EWOR,
   ubicaciones incompatibles) y
   `python3 empleo/tools/guardar.py insertar /tmp/r/c_*.json`
   (deduplica, fusiona enlaces y rellena sueldo y empleados).
7. **Revisar las nuevas**: `python3 empleo/tools/guardar.py para_resumir /tmp/r/pr.json`.
   Para cada oferta (en paralelo con subagentes si son muchas, ~40 por agente):
   abrir el enlace y fijar `modalidad` real, `remoto_claro`, `activa`
   (false si cerrada o incompatible con España), `resumen` en español (1-2
   frases: rol + dónde/cómo) y `empleados` si falta. Guardar como
   `[{id, resumen, modalidad, remoto_claro, activa, empleados}]` y
   `python3 empleo/tools/guardar.py aplicar_resumenes /tmp/r/pr_out*.json`.
   **Idiomas**: el usuario habla SOLO español e inglés. Si la oferta exige
   otro idioma (francés, alemán, italiano, neerlandés, portugués, nórdicos…
   como requisito, no «valorable»), no es para él: `activa=false` en la
   revisión. `insertar` ya descarta las que lo dicen en el título («German
   speaking», «DACH», «French market»…).
7b. **Duplicados**: `python3 empleo/tools/guardar.py duplicados` (misma empresa
   y mismo puesto salvo ubicación: deja la de decisión más avanzada, le pasa
   los enlaces y desactiva las demás con la etiqueta `duplicada`).
7c. **Enlace oficial** (obligatorio): `python3 empleo/tools/oficial.py rellenar`
   busca cada oferta nueva en el portal de la propia empresa (columna
   `url_empresa`). Las que queden: `oficial.py pendientes /tmp/r/sin_oficial.json`,
   buscarlas a mano (WebSearch en la web de empleo de la empresa; abrir y
   comprobar que es esa oferta y sigue abierta) y guardar
   `[{id, url_empresa (o null), nota}]` con `oficial.py aplicar <json>`. Si no
   está en la web de la empresa queda `no_encontrado` (la app lo avisa).
7d. **Formularios preparados** (extensión «Empleo Autofill», `empleo/extension/`).
   Tres órdenes, y las tres generan un JSON de preguntas que se responde y se
   guarda igual (ver abajo): (1) `python3 empleo/tools/destapar.py` descubre
   el Greenhouse / Lever / Ashby que hay detrás de las ofertas en la web
   propia de la empresa (`url_ats`); (2) `paquetes.py preguntas /tmp/r/paq.json 40`;
   (3) `paquetes.py web /tmp/r/paqw.json 30` abre con un navegador (Playwright,
   `formulario.js`) la candidatura de los demás portales (Personio,
   Teamtailor, Recruitee, BambooHR, Rippling, webs propias) y lee sus
   preguntas; las que piden cuenta o sesión (Workday, LinkedIn…) quedan
   «A mano (con ayuda)». Responder también `/tmp/r/paqw.json` (en esas, las
   preguntas vienen leídas de la página: lo que sea ruido —cookies, buscadores,
   boletines— se deja en blanco) y guardarlo con `paquetes.py aplicar`.
   Detalle de (2):
   `python3 empleo/tools/paquetes.py preguntas /tmp/r/paq.json 40` lee el
   formulario real (Greenhouse, Ashby, Lever) de las ofertas marcadas
   🎯 Aplicar / 🔍 En detalle y de las 40 pendientes más recientes, y deja en
   el JSON las preguntas que no son datos de contacto. Responderlas con
   `paquetes.py perfil` (perfil + reglas; opciones copiadas al pie de la
   letra, `{{salario}}` para el sueldo, nada inventado) en
   `[{oferta_id, cv, respuestas:[{id,label,respuesta}], nota}]` (subagentes,
   ~10 ofertas cada uno) y guardarlas con `paquetes.py aplicar <json…>`. La
   app marca esas ofertas «✅ Lista» y el botón «Abrir las listas» las abre
   ya rellenas; el usuario revisa y pulsa Submit (la extensión nunca envía).
   Los datos de contacto y el CV solo viven en el Chrome del usuario: nunca
   en el repo ni en Supabase.
8. **Aplicar la regla**: `python3 empleo/tools/guardar.py limpiar_regla` y
   `python3 empleo/tools/sueldo.py rellenar`.
9. **Compañías nuevas** relevantes: upsert directo en `empleo_empresas`
   (con `ats`/`ats_token` si tiene API, `top`, `data_ai`, `empleados`).
   **Fiabilidad** (`confianza` 1-5 + `confianza_nota`) de cada empresa nueva
   y de las ofertas sin ella: 5 gran empresa conocida · 4 consolidada y
   verificable · 3 startup/pyme real con web y LinkedIn · 2 presencia mínima,
   agencia que no nombra al cliente, "Stealth", venture builder genérico ·
   1 PELIGROSA (sin presencia verificable o señales de estafa). Guardarla en
   `empleo_empresas` y en las ofertas de esa empresa; `insertar` la copia a
   las ofertas nuevas de empresas ya puntuadas.
   **Actividad** de cada empresa nueva (y de ofertas sin ella): `actividad`
   = etiqueta corta en español ("Ciberseguridad", "IA farmacéutica"…) y
   `actividad2` = qué hace exactamente (≤70 car.). Guardar en
   `empleo_empresas` y en sus ofertas; `insertar` la copia a las nuevas.
10. **Objetivo: 35 nuevas vivas por rutina** (obligatorio). Mirar
    `python3 empleo/tools/guardar.py cuenta` → `{minutos, nuevas, completas,
    parciales, faltan, parciales_permitidas}`. Mientras `faltan > 0`, repetir
    rondas de **exploración**, cada una con formas de buscar distintas:
    - `EXPLORAR=1 python3 empleo/tools/buscar.py > /tmp/r/c_exp_<n>.json`
      (~14 búsquedas de LinkedIn elegidas al azar: sinónimos de los perfiles ×
      ciudades/zonas × filtros; evita las ya probadas en 14 días y repite más
      las que rindieron, según `empleo_busquedas`).
    - Al menos una vía nueva a mano por ronda, elegida al azar: compañías que
      no están en `empleo_empresas` (rondas de financiación recientes, rankings
      de startups de IA, partners de Microsoft/AWS/Google/NVIDIA/Databricks/
      Snowflake en España), Welcome to the Jungle, Indeed/InfoJobs/Glassdoor
      vía WebSearch, Tecnoempleo, portales de empleo de consultoras (Accenture,
      Deloitte, NTT Data, Capgemini…), búsquedas en inglés y en español,
      títulos poco habituales. Anotar en la nota qué vías se probaron.
    - Cada ronda: `insertar` + pasos 7–8 sobre las nuevas, y volver a `cuenta`.
    **Encaje parcial** (ofertas que casi cumplen: perfil correcto fuera de la
    regla de empresa, o puesto afín como Business Development, Customer
    Success Director o TAM; siempre en España o remoto que admita España):
    **solo cuando `parciales_permitidas` sea true (2 h de rutina)** y solo
    para completar las 35. Se buscan con
    `ENCAJE_PARCIAL=1 EXPLORAR=1 python3 empleo/tools/buscar.py > /tmp/r/c_par_<n>.json`
    (o a mano con `"encaje": "parcial", "encaje_motivo": "…"`); `insertar`
    las rechaza antes de las 2 h y no deja pasar más de las que faltan. En la
    app salen marcadas 🧩 con el motivo. Parar al llegar a 35, o a las 4 h
    de rutina si no hay más (y explicarlo en la nota).
11. **Registrar**: `POST empleo_rutinas` con `{"nuevas": N, "nota": "…"}`
    (nuevas por perfil, completas/parciales, vías exploradas, cerradas
    retiradas, revisiones atendidas, incidencias).
12. Solo si se cambia código: commit, merge a `main` y push (si el push
    falla, anotarlo en la nota y seguir).
