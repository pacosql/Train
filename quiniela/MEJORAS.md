# Registro de mejoras del modelo de la Quiniela

Referencia (14.909 partidos de las 8 últimas temporadas, Primera, Segunda,
Premier, Championship y Premiership escocesa; validación temporal):

| Versión | Acierto | Log loss |
|---|---|---|
| Siempre 1 | 44,0 % | — |
| Modelo propio en producción (Elo, forma, goles, tiros, descanso) | 49,2 % | 1,0175 |
| Casas de apuestas (cuota media sin margen) | 50,5 % | 1,0012 |
| Modelo final en producción (propio + cuotas) | 50,4 % | ≈1,001 |

Desde el 31-12-2026 las probabilidades de los partidos de Primera y Segunda de
la próxima jornada se corrigen con el índice de «quién juega» del once previsto
(`tools/quienjuega.py`): +0,0011 de log loss en 2.715 partidos.

Desde el 30-12-2026 el % APU de la próxima jornada se calibra con un exponente
(1,10) antes de usarlo: +0,0042 de log loss en 812 partidos de jornadas reales.

## Probado

- 2026-12-29 · 18 ligas para entrenar + medias móviles exponenciales de goles
  a favor/en contra, tiros, tiros a puerta y córners + partidos jugados en la
  temporada + equipo nuevo: propio 49,4 % / 1,0130. **Mejora pequeña, no
  llevada aún a producción** (está en `tools/experimento.py`).
- 2026-12-29 · Gradient boosting (HistGradientBoosting) en vez de regresión
  logística: propio 49,2–49,4 % / 1,0127–1,0147. No mejora a la logística.
- 2026-12-29 · Todo junto con cuotas y cuota de más de 2,5 goles, media de
  logística y boosting: 50,4 % / 1,0008. Empata con las casas.
- 2026-12-29 · Elegir columnas por valor esperado (probabilidad del modelo
  frente a % de apostantes LAE) en vez de por probabilidad: retorno esperado
  según el modelo > 1 para las primeras ~450 columnas de la jornada 33. En la
  simulación de la temporada sale positivo para pocas columnas, pero casi todo
  viene de un único 13 (jornada 7). **En producción** (pestaña Jornada).
- 2026-12-29 · Fuente fantasy: futbolfantasy.com da probabilidad de
  titularidad por jugador (`data-probabilidad`), puntos por partido y lesión.
  Se guarda una foto por pasada en `quiniela_alineaciones`. Sin histórico
  todavía, así que no se ha podido validar como variable.

- 2026-12-29 · Variables fantasy por equipo (`team_fantasy` en `build.py`):
  fuerza del once probable frente a su mejor once, titulares en duda y
  probabilidad de sus 3 mejores jugadores. **En la app como información por
  partido; todavía no mueven las probabilidades** (sin histórico para validar).
  En Segunda la web no da puntos fantasy: solo probabilidad de titularidad.
- 2026-12-29 · Tiempo a la hora del partido (api.met.no): temperatura, lluvia
  y viento en el estadio local. **En la app como información**; sin validar.
  open-meteo (previsión y archivo histórico) devolvía 429 ese día.
- 2026-12-29 · Columnas de valor sin la jornada 7: devuelven 0,10–0,25 € por
  euro en las otras 31 jornadas. La ventaja depende de un acierto gordo raro.

- 2026-12-29 · ¿Cuánto vale la información de última hora? (`tools/ultima_hora.py`)
  Cuotas medias de días antes frente a cuotas de cierre, 46.449 partidos de 18
  ligas desde 2019-20: acierto 50,9 % → 51,2 %, log loss 0,9958 → 0,9922
  (IC95 de la mejora 0,0031–0,0043). Equivale a un 5 % más de probabilidad de
  acertar 14. Solo en el 3,7 % de partidos la cuota se mueve más de 7 puntos;
  ahí el acierto pasa de 51,6 % a 53,7 %. Premier, Serie A y Primera dan lo
  mismo. **Techo de todo lo que aportan alineaciones, lesiones y tiempo
  juntos: pequeño pero real.** Ojo: la quiniela cierra el sábado a las 14:00 y
  las alineaciones oficiales salen una hora antes de cada partido, así que al
  cierre solo se conocen las del primero.

- 2026-12-29 · **¿Quién acierta cuando casas y apostantes discrepan?**
  (`tools/contraste.py`, jornadas 2024-25, 2025-26 y 2026-27 de quiniela15 en
  `.cache/q15_2024`, `.cache/q15_2025`, `.cache/q15`; antes de 2024 la web no
  guarda el % LAE). 1.753 partidos: acierto casas 54,6 % / apostantes 52,5 %;
  log loss 0,958 / 0,984. Signos que la gente carga 10+ puntos de más: gente
  68,6 %, casas 52,7 %, real 55,4 %. Signos que la gente lleva 10+ puntos de
  menos: gente 15,6 %, casas 27,9 %, real 26,8 %. **La realidad da la razón a
  las casas casi por completo.** Simulación con premios reales en 86 jornadas
  con los 14 partidos cubiertos: columnas de valor devuelven 0,84 / 1,45 /
  0,72 / 0,63 € por euro (16 / 64 / 256 / 1.024 columnas) frente a 0,26 /
  0,28 / 0,49 / 0,44 de las más probables. Ningún 14 en 86 jornadas; lo
  cobrado viene de 12 y 13. Mejor que jugar lo probable y que la media del
  55 %, pero sin beneficio demostrado.

- 2026-12-29 · **Onces reales históricos como variable** (`tools/onces.py` →
  tabla `quiniela_onces`; `tools/onces_experimento.py`). Bajados de
  futbolfantasy 3.195 partidos con el once real: Primera 2022-23 a hoy y
  Segunda 2023-24 a hoy (de Segunda 2022-23 la web solo guarda la previa con
  el once probable, y de 2023-24 faltan unos 100 partidos; el calendario
  `/laliga/calendario/<año>` llega hasta 2022 = temporada 2021-22, sin bajar
  aún). Variables por equipo con solo partidos anteriores, local − visitante:
  continuidad (fracción de los últimos 8 partidos en que fue titular cada uno
  de los 11), habituales ausentes (titulares en ≥60 % que no salen) y calidad
  del once frente al habitual (nota de jugador tipo Elo con el residuo del
  resultado). Validación por temporada (2023-24 a 2026-27, 2.707 partidos de
  prueba, logística entrenada solo con temporadas anteriores con onces):
  final 51,0 % / 1,0023 → +ausentes 50,8 % / 1,0029, +continuidad 50,8 % /
  1,0036, +calidad 51,0 % / 1,0038, +las tres 50,6 % / 1,0059. Sobre el modelo
  propio sin cuotas: 49,3 % / 1,0193 → +ausentes 48,4 % / 1,0191 (IC95 de la
  mejora −0,0021 a +0,0023). Sobre cuotas solas tampoco. **No mejora; no entra
  en el modelo.** Y eso usando el once real, que es más de lo que se sabe al
  cerrar la quiniela. Ojo: en esta prueba el «final» entrenado solo con España
  (1,0023) queda por debajo de las cuotas tal cual (0,9909) por tener pocos
  partidos de entrenamiento. No repetir estas tres variables; lo que queda
  del punto 2 es el impacto por jugador (b), el estilo (d) y, con más datos,
  entrenar con las 5 ligas y meter los onces como corrección (probado el
  30-12, tampoco mejora).

- 2026-12-29 (2ª pasada) · **Impacto por jugador y estrellas ausentes**
  (punto 2b/2c; `tools/impacto_experimento.py`, mismos 3.047 partidos con once
  real). Impacto de un jugador = residuo medio del equipo frente a lo esperado
  por Elo con él de titular menos sin él, encogido con n_ef/(n_ef+K), solo con
  partidos anteriores. Variables local − visitante: impacto del once habitual
  menos el del once real, en residuo de resultado (`imp_pts`) y de goles
  (`imp_gol`), y nº de las 3 estrellas (más impacto entre habituales) que no
  salen. 2.707 partidos de prueba, K=10: final 51,0 % / 1,0023 → +imp_pts
  51,5 % / 1,0025 (IC95 de la mejora −0,0020 a +0,0016), +imp_gol 51,1 % /
  1,0045, +estrellas 51,1 % / 1,0040, +las tres 50,8 % / 1,0067. Sobre el
  propio sin cuotas: 49,3 % / 1,0193 → +imp_pts 49,5 % / 1,0192. Sobre cuotas
  solas: 0,9923 → 0,9923 / 0,9941 / 0,9943. Con K=5 y K=20 sale lo mismo (más
  encogimiento, algo peor). **No mejora; no entra en el modelo.** El +0,5 de
  acierto de imp_pts no viene con menos log loss, así que es ruido. No repetir
  el con/sin jugador con estos datos; del punto 2 queda (d) estilo y entrenar
  con más ligas.

- 2026-12-30 · **Onces como corrección de un modelo entrenado con las 5 ligas**
  (lo que quedaba del punto 2; `tools/correccion_experimento.py`). Base fija =
  modelo final de producción (propio + cuotas) entrenado con las 5 ligas y las
  temporadas anteriores; la variable de onces solo aprende 1 número (inclina
  1 frente a 2) o 2 (además mueve la X) con los partidos con once de
  temporadas anteriores. 2.707 partidos de prueba (España, 2023-24 a 2026-27).
  Base: final 5 ligas 51,6 % / 0,9894; cuotas tal cual 51,9 % / 0,9909 (el
  final sí gana aquí a las cuotas en log loss, 0,0015). Con 1 número:
  +imp_pts 51,4 % / 0,9891 (mejora +0,0002, IC95 −0,0012 a +0,0015),
  +estrellas 51,6 % / 0,9895, +ausentes 51,8 % / 0,9902, +imp_gol 51,5 % /
  0,9901, +calidad 51,3 % / 0,9910, +continuidad 51,6 % / 0,9916. Con 2
  números todas empeoran (0,9895 a 0,9916). Sobre cuotas tal cual, igual:
  imp_pts +0,0003 (IC95 −0,0012 a +0,0018), el resto negativo. El peso
  aprendido de ausentes, continuidad y estrellas cambia de signo entre
  temporadas. **No mejora (no llega a 0,0005 y baja el acierto); no entra en
  el modelo.** Tercera prueba sin efecto con el once real: no repetir estas
  seis variables con estos datos. Lo único con signo estable es imp_pts
  (siempre negativo, como se espera); volver a medirlo solo cuando haya otra
  temporada de onces o se baje 2021-22 (`onces.py 2022`).

- 2026-12-30 (2ª pasada) · **Europa entre semana** (pendiente 1c;
  `tools/europa_experimento.py`, calendario en `.cache/europa`). Fuente nueva
  que responde desde aquí: `fixturedownload.com/feed/json/<competición>-<año>`
  (champions-league 2017+, europa-league 2019+, conference-league 2024+; con
  urllib hay que mandar User-Agent o da 403). Solo fase de grupos/liga y
  eliminatorias: sin previas, sin Copa del Rey y sin Conference de 2021-22 a
  2023-24. Variables local − visitante: jugó en Europa en los 4 días
  anteriores (`eur_antes`), ese partido fue fuera (`eur_fuera`), juega en
  Europa en los 4 siguientes (`eur_despues`) y días de descanso contando
  Europa (`descanso_t`). Como corrección de 1 o 2 números sobre base fija,
  5 ligas, prueba 2020-21 a 2026-27: 12.956 partidos, 1.394 con algún equipo
  con Europa a ≤4 días. Base final 50,85 % / 0,9986; cuotas 50,80 % / 0,9987.
  Con 1 número: +eur_antes 50,78 % / 0,9987 (mejora −0,0001, IC95 −0,0003 a
  +0,0001), +eur_fuera 50,83 % / 0,9986 (−0,00002), +eur_despues 50,83 % /
  0,9987 (−0,0002), +descanso_t 50,82 % / 0,9986 (+0,00000). Con 2 números,
  igual o peor. Sobre cuotas tal cual la mejor es descanso_t: +0,0001 (IC95
  −0,0001 a +0,0002) y baja el acierto. Sobre el propio sin cuotas (49,4 % /
  1,0133) ninguna pasa de +0,00001. Lectura directa: el local que viene de
  Europa gana 62,0 % frente a 60,3 % según cuotas (n=471, ±4,4); el visitante
  47,6 % frente a 45,4 % (n=395, ±4,9); con Europa después, local 64,9 %
  frente a 62,1 % y visitante 51,8 % frente a 50,3 %. O sea, si hay algo va
  en contra de la intuición (las cuotas castigan un poco de más al que juega
  en Europa), pero cabe en el ruido. **No mejora; no entra en el modelo.** No
  repetir con estos datos; solo tendría sentido con Copa del Rey y previas
  (falta fuente) o separando por plantilla corta/larga.

- 2026-12-30 (3ª pasada) · **Afinar el Elo** (pendiente 8;
  `tools/elo_experimento.py`). Rejilla de 24: K (12, 16, 20, 26), regresión a
  la media de su división al empezar temporada (0, 15 %, 30 %) y ventaja de
  campo por liga adaptable (hfa += 0,075 · cambio de Elo del local, además
  como variable `hfa`). Elegida con el log loss del modelo propio en 2011-12 a
  2018-19 (para no elegir mirando el examen): K=12, regresión 15 %, sin
  ventaja adaptable (1,00784 frente a 1,00811 de producción; toda la rejilla
  cabe entre 1,0078 y 1,0096; la ventaja adaptable empeora siempre ~0,0001).
  Medida una vez en las 8 últimas temporadas (14.909 partidos): propio
  49,14 % / 1,0152 → 49,12 % / 1,0148 (mejora +0,0004, IC95 −0,0001 a
  +0,0010); final 50,42 % / 1,0013 → 50,40 % / 1,0014 (−0,0001, IC95 −0,0001
  a +0,0000); cuotas 50,47 % / 1,0012. **No mejora; no entra en el modelo.**
  No repetir: el Elo de producción ya está cerca del óptimo y lo que gana no
  llega al final. De paso, mirado qué cuotas trae football-data: Pinnacle
  (PSH) solo de 2012-13 a 2025-26, no en 2026-27; Betfair Exchange (BFEH)
  desde 2024-25; hándicap asiático (AHh) desde 2019-20; xG por partido
  (HxG/AxG) solo en 2026-27, así que aún no se puede validar;
  `fixtures.csv` (cuotas de la jornada siguiente) devuelve 302 vacío. Para la
  próxima jornada solo hay la columna APU de quiniela15, así que cualquier
  variable de mercado extra necesita antes una fuente de cuotas en vivo.

- 2026-12-30 (4ª pasada) · **Racha frente al rival directo («bestia negra»)**
  (idea creativa; `tools/h2h_experimento.py`). Con los 6 últimos
  enfrentamientos entre los dos equipos (solo anteriores), desde el local de
  hoy y encogido con n/(n+3): residuo medio de resultado frente al Elo
  (`h2h_pts`), de diferencia de goles (`h2h_gol`) y de resultado solo en este
  mismo campo (`h2h_casa`). Corrección de 1 o 2 números sobre base fija,
  5 ligas, prueba en las 8 últimas temporadas: 14.909 partidos, 13.371 con 3+
  enfrentamientos previos. Base final 50,42 % / 1,0013; cuotas 50,47 % /
  1,0012; propio 49,10 % / 1,0151. Con 1 número sobre el final: +h2h_pts
  50,40 % / 1,0015 (mejora −0,00013, IC95 −0,00035 a +0,00009), +h2h_gol
  50,38 % / 1,0015 (−0,00018), +h2h_casa 50,44 % / 1,0014 (−0,00006). Con 2
  números, igual (−0,00006 a −0,00017). Sobre cuotas tal cual, −0,00004 a
  −0,00016. Sobre el propio sin cuotas, de −0,00013 a +0,00000. El peso
  aprendido de h2h_pts y h2h_gol es siempre negativo y pequeño (−0,03 a
  −0,01: si acaso, regresión a la media, no bestia negra) y el de h2h_casa
  cambia de signo. Lectura directa: local con el 10 % de historial más a
  favor, resultado medio 0,569 frente a 0,550 según cuotas (n=1.491,
  ±0,021); con el 10 % más en contra, 0,595 frente a 0,581. **No mejora; no
  entra en el modelo.** No repetir: el historial entre dos equipos no añade
  nada al nivel de cada uno.

- 2026-12-30 (5ª pasada) · **Estilo de juego del equipo** (pendiente 2d, la
  parte de equipo; `tools/estilo_experimento.py`). Con las columnas de
  football-data (HS/AS, HST/AST, HC/AC, HF/AF, HY/AY, HR/AR), media de los 10
  últimos partidos de cada equipo, local − visitante: tiros totales a favor −
  en contra (`tiros_tot`), córners (`corners`), faltas cometidas − recibidas
  (`faltas`), tarjetas propias − del rival (`tarjetas`), tiros a puerta por
  tiro propio − del rival (`punteria`); y dos sin dirección que solo mueven la
  X: tiros totales por partido (`ritmo`) y goles totales (`goles_tot`).
  Corrección de 1 o 2 números sobre base fija, 5 ligas, 8 últimas temporadas:
  14.820 partidos de prueba (89 sin estos datos). Base final 50,43 % / 1,0016;
  cuotas 50,48 % / 1,0012; propio 49,12 % / 1,0152. Sobre el final, 1 número:
  tiros_tot −0,00003 (IC95 −0,00009 a +0,00004), corners −0,00010, faltas
  −0,00013, tarjetas −0,00010, punteria −0,00011, ritmo −0,00008, goles_tot
  −0,00007; con 2 números, de −0,00001 a −0,00027. Las siete a la vez dentro
  de la logística: 50,34 % / 1,0022 (−0,00062, IC95 −0,00112 a −0,00014).
  Sobre cuotas tal cual la mejor es tiros_tot: +0,00020 (IC95 −0,00015 a
  +0,00054; con 2 números +0,00024) pero baja el acierto de 50,48 a 50,40 %;
  corners +0,00007; el resto negativo. Sobre el propio sin cuotas: tiros_tot
  +0,00048, punteria +0,00047, corners +0,00041 (los tres IC95 incluyen el
  cero), faltas, tarjetas, ritmo y goles_tot ≈ 0. Pesos estables solo en
  tiros_tot y corners (+) y punteria (− : la puntería alta vuelve a la media).
  **No mejora; no entra en el modelo.** Lo que tienen de útil tiros y córners
  ya está en `tiros10` y en las cuotas; faltas y tarjetas no dicen nada del
  resultado. No repetir. De 2d solo queda «cómo cambia el estilo cuando falta
  cada jugador», que necesita onces con posición.
  Aviso para la idea «impacto por zona»: `quiniela_onces` guarda solo ids, sin
  posición, y el orden de la lista no es fijo (el portero sale en cualquier
  índice); las fotos de `quiniela_alineaciones` solo distinguen
  portero/campo y solo de titulares. Para probar bajas por zona (o portero
  suplente) habría que volver a bajar las ~3.200 páginas guardando la
  posición (unos 55 min a 1 página/s): hacerlo en una pasada dedicada.

- 2026-12-30 (6ª pasada) · **Motivación de final de temporada** (idea
  creativa; `tools/motivacion_experimento.py`). Clasificación antes del
  partido (solo resultados anteriores) y partidos que le quedan a cada equipo
  (R); solo con R ≤ 8. Fronteras: Primera y Premier puestos 1/4/6 y 3
  descensos; Segunda y Championship 2/6 y 4 o 3 descensos; Escocia 1/3 y 2
  por abajo (sin tener en cuenta el corte de la jornada 33). Variables local −
  visitante: `motiv` (está a ≤ 3·R puntos de alguna frontera, por arriba o
  por abajo; si no, no se juega nada), `desc` (en descenso o a ≤ 3 puntos,
  R ≤ 6) y `arriba` (a ≤ 3 puntos de una frontera de arriba, R ≤ 6).
  Corrección de 1 o 2 números sobre base fija, 5 ligas, 8 últimas temporadas:
  14.909 partidos de prueba, 2.657 en el tramo final; `motiv` ≠ 0 en 483,
  `desc` en 730, `arriba` en 611. Base final 50,42 % / 1,0013; cuotas 50,47 %
  / 1,0012; propio 49,10 % / 1,0151. Sobre el final, 1 número: +motiv 50,45 %
  / 1,0012 (mejora +0,00017, IC95 +0,00001 a +0,00035), +desc −0,00004,
  +arriba −0,00014; con 2 números motiv +0,00015 y las otras peor. Sobre
  cuotas tal cual: motiv +0,00026 (IC95 +0,00004 a +0,00048), desc −0,00006,
  arriba −0,00014. Sobre el propio sin cuotas: motiv +0,00149 (IC95 +0,00073
  a +0,00229, acierto 49,10 → 49,27 %), desc y arriba ≈ 0. El peso de motiv
  es positivo las 8 temporadas en las tres bases. Lectura directa: local se
  juega algo y visitante nada, resultado medio 0,695 frente a 0,651 según
  cuotas (n=239, ±0,050); al revés, 0,406 frente a 0,469 (n=244, ±0,054).
  **No llega al umbral (0,0005); no entra en el modelo.** Pero es la primera
  variable con señal en el sentido esperado, signo estable y que no empeora
  el acierto: afecta al 3 % de los partidos, y en ellos las cuotas se quedan
  cortas unos 5 puntos de resultado medio. Qué hacer: (1) no repetir `desc`
  ni `arriba`; (2) antes del tramo final (marzo-abril) volver a medir `motiv`
  afinada (umbral por diferencia de goles, «matemáticamente decidido» de
  verdad, play-off de Segunda, corte escocés) y con más ligas de
  football-data para tener más de 483 casos; (3) mientras, se podría enseñar
  en la app como aviso por partido en las últimas jornadas, sin mover
  probabilidades.

- 2026-12-30 (7ª pasada) · **Día y hora del partido** (idea creativa
  «horario»; `tools/horario_experimento.py`). Variables sin dirección (iguales
  para los dos equipos), así que 1 número mueve la ventaja del local y 2
  además la X: `entre_semana` (martes a jueves), `lun_vie`, `temprano` (antes
  de las 14:00 hora británica, 15:00 en España), `noche` (19:30 británica o
  más tarde) y `navidad` (20-dic a 3-ene). La hora sale de la columna Time de
  football-data, que existe desde 2019-20 (las 8 temporadas de prueba la
  tienen entera). Corrección de 1 o 2 números sobre base fija, 5 ligas, 8
  últimas temporadas: 14.909 partidos; entre semana 2.635, lunes/viernes
  1.806, temprano 1.839, noche 4.471, navidad 856. Base final 50,42 % /
  1,0013; cuotas 50,47 % / 1,0012; propio 49,10 % / 1,0151. Sobre el final,
  1 número: entre_semana −0,00008, lun_vie +0,00001 (IC95 −0,00019 a
  +0,00020), temprano −0,00031, noche −0,00005, navidad −0,00003; con 2
  números todas negativas (−0,00004 a −0,00043). Sobre cuotas tal cual la
  mejor es lun_vie: +0,00012 (IC95 −0,00020 a +0,00044) y baja el acierto de
  50,47 a 50,39 %; noche +0,00003; el resto negativo. Sobre el propio sin
  cuotas, de −0,00059 a +0,00003. Lectura directa frente a las cuotas
  (resultado medio del local): lunes/viernes 0,584 frente a 0,565 (±0,019),
  noche 0,576 frente a 0,565 (±0,012), entre semana 0,567 frente a 0,560
  (±0,016), temprano 0,541 frente a 0,534 (±0,020), navidad 0,552 frente a
  0,553; empates, todos a menos de 0,7 puntos de lo que dicen las cuotas. El
  peso de `temprano` cambia de signo entre temporadas (y empeora: lo aprendido
  en 2019-20 y 2020-21, a puerta cerrada, no vale después). **No mejora; no
  entra en el modelo.** No repetir: el día y la hora no añaden nada a las
  cuotas ni al modelo. Lo único con signo estable es que el local rinde 1-2
  puntos por encima de las cuotas los lunes/viernes y de noche, dentro del
  ruido.

- 2026-12-30 (8ª pasada) · **Variables del experimento del 29-12 sobre el modelo
  final** (pendiente 3; `tools/prod_experimento.py`). El 29-12 solo se midió el
  modelo propio; lo que cuenta es el final (propio + cuotas). Comparados sobre
  los mismos 14.909 partidos de las 8 últimas temporadas (5 ligas): producción
  tal cual (7 variables propias + cuotas) frente a las variables nuevas
  (medias exponenciales de goles, tiros, tiros a puerta y córners, partidos
  jugados, equipo nuevo) + cuotas, entrenadas con 5 ligas o con 18. Base:
  final de producción 50,42 % / 1,0013; cuotas 50,47 % / 1,0012. Nuevas con
  5 ligas: 50,26 % / 1,0014 (mejora −0,00010, IC95 −0,00069 a +0,00050).
  Nuevas con 18 ligas: 50,37 % / 1,0012 (+0,00014, IC95 −0,00049 a +0,00078;
  por temporada +0,0020 −0,0015 +0,0021 −0,0021 −0,0010 +0,0006 +0,0002
  +0,0017, o sea cambia de signo). Media de producción y nuevas18: 50,34 % /
  1,0011 (+0,00028, IC95 −0,00005 a +0,00060). Añadiendo la cuota de más de
  2,5 goles: 50,45 % / 1,0009 (+0,00039, IC95 −0,00036 a +0,00112), pero esa
  cuota no la tenemos para la jornada siguiente (quiniela15 solo da 1X2), así
  que no sirve hoy. Sin cuotas sí se confirma la mejora del propio: 49,10 % /
  1,0151 → 49,49 % / 1,0131 con 5 ligas (+0,00209, IC95 +0,00034 a +0,00368)
  y 49,19 % / 1,0137 con 18 (+0,00145, IC95 −0,00016 a +0,00320); más de la
  mitad de esa mejora viene de una sola temporada (2026-27: +0,0125). **No
  mejora el final (ninguna llega a 0,0005 y todas bajan el acierto); no entra
  en el modelo.** Lo que ganan las variables nuevas ya lo llevan las cuotas.
  No repetir. Única pista: la cuota de más/menos 2,5 goles (+0,0004, sin
  significación); solo tendría sentido si aparece una fuente de esa cuota para
  la jornada siguiente.

- 2026-12-30 (9ª pasada) · **Viaje del visitante y derbis** (ideas creativas
  «viaje» y «derbis»; `tools/viaje_experimento.py`). Distancia en línea recta
  entre las ciudades de los dos equipos (coordenadas aproximadas escritas a
  mano en el script, 144 equipos de las 5 ligas). Variables sin dirección (1
  número mueve la ventaja del local, 2 además la X): `km_log` (logaritmo de
  los km), `km_rel` (respecto a la media de su liga), `derbi` (< 30 km),
  `lejos` (> 500 km) e `isla` (uno es de Canarias, Baleares o Ceuta y el otro
  no). Corrección de 1 o 2 números sobre base fija, 5 ligas, 8 últimas
  temporadas: 14.909 partidos (distancia mediana 239 km); derbis 929, lejos
  2.649, isla 948. Base final 50,42 % / 1,0013; cuotas 50,47 % / 1,0012;
  propio 49,10 % / 1,0151. Sobre el final, 1 número: km_log −0,00002 (IC95
  −0,00007 a +0,00004), km_rel −0,00001, derbi −0,00005, lejos −0,00001, isla
  −0,00016 (y baja el acierto a 50,29 %); con 2 números, de −0,00003 a
  −0,00046. Sobre cuotas tal cual: km_log +0,00005 (IC95 −0,00013 a
  +0,00022), lejos +0,00004 (IC95 −0,00020 a +0,00029, baja el acierto a
  50,39 %), el resto negativo. Sobre el propio sin cuotas: km_rel +0,00005
  (IC95 −0,00007 a +0,00017), el resto ≤ 0. Lectura directa frente a las
  cuotas (resultado medio del local): derbi 0,545 frente a 0,551 (±0,027),
  30-150 km 0,562 / 0,557, 150-500 km 0,571 / 0,564, más de 500 km 0,592 /
  0,575 (±0,016), isla 0,601 / 0,578 (±0,026); con el equipo isleño en casa
  0,576 / 0,557 y con el isleño de visitante 0,627 / 0,599 (±0,037 cada uno).
  Empates: derbi 26,3 % frente a 24,7 % según cuotas (±2,8); el resto a menos
  de medio punto. El peso de `lejos` e `isla` es positivo las 8 temporadas
  (el local rinde 1,5-2,5 puntos por encima de las cuotas cuando el viaje es
  largo), pero el efecto es tan pequeño que al aplicarlo fuera de muestra no
  baja el log loss. **No mejora; no entra en el modelo.** No repetir con
  distancia en línea recta. Si se retoma: solo el caso «equipo peninsular
  visita Canarias o al revés» con más temporadas (football-data llega a 2005)
  y juntándolo con el descanso (viaje largo con menos de 4 días).

- 2026-12-30 (10ª pasada) · **El árbitro** (idea creativa «árbitro»;
  `tools/arbitro_experimento.py`). football-data solo trae la columna Referee
  en Inglaterra y Escocia (Premier 8.150 partidos, Championship 11.315,
  Escocia 4.628; 275 árbitros), así que se prueba con esas tres ligas; de
  España no hay dato. Variables por partido con solo los partidos anteriores
  del mismo árbitro, encogidas con n/(n+30): `arb_local` (resultado medio del
  local menos lo esperado por cuotas), `arb_x` (empates menos la X de las
  cuotas), `arb_tarj` (tarjetas por partido frente a la media de su liga) y
  `arb_sesgo` (tarjetas al visitante menos al local frente a la media de su
  liga). Sin dirección: 1 número mueve la ventaja del local y 2 además la X.
  Corrección sobre base fija, 8 últimas temporadas: 8.634 partidos de prueba
  con árbitro (7.452 con 30+ partidos previos del árbitro). Base final
  50,88 % / 0,9981; cuotas 50,83 % / 0,9971; propio 49,37 % / 1,0116. Sobre
  el final, 1 número: arb_local −0,00014 (IC95 −0,00055 a +0,00028), arb_x
  −0,00009, arb_tarj +0,00014 (IC95 −0,00021 a +0,00046; baja el acierto a
  50,81 %), arb_sesgo −0,00003; con 2 números, de −0,00018 a +0,00006. Sobre
  cuotas tal cual: arb_tarj +0,00025 (IC95 −0,00014 a +0,00062), el resto de
  −0,00017 a +0,00004. Sobre el propio sin cuotas: de −0,00017 a +0,00013.
  Lectura directa: con el 10 % de árbitros «más caseros» hasta la fecha el
  local saca 0,557 frente a 0,562 según cuotas (n=864, ±0,028) y con los
  «menos caseros» 0,536 frente a 0,550; o sea, el historial casero de un
  árbitro no se repite (el peso aprendido es negativo las 8 temporadas:
  regresión a la media). Empates: con los árbitros de más empates 27,0 %
  frente a 25,7 % (±3,0) y con los de menos 23,5 % frente a 25,7 % (±2,8);
  va en el sentido esperado pero cabe en el ruido y no baja el log loss. Lo
  único con signo estable es `arb_tarj` (peso positivo las 8 temporadas en
  final y cuotas: con árbitros tarjeteros el local rinde algo más), sin
  significación. **No mejora; no entra en el modelo.** No repetir: además,
  para la quiniela haría falta el árbitro de Primera y Segunda, que
  football-data no da.

- 2026-12-30 (11ª pasada) · **Racha reciente frente a las cuotas** (idea
  nueva; `tools/racha_experimento.py`). ¿Reaccionan poco o demasiado las
  cuotas a cómo viene cada equipo? Por equipo, con solo sus partidos
  anteriores, media del residuo de resultado frente a lo que esperaban las
  cuotas de aquel partido, encogida con n/(n+3), local − visitante: últimos 3
  (`racha3`), 6 (`racha6`) y 15 (`racha15`) partidos, y residuo de diferencia
  de goles frente al Elo en los últimos 6 (`racha_gol`). Corrección de 1 o 2
  números sobre base fija, 5 ligas, 8 últimas temporadas: 14.909 partidos.
  Base final 50,42 % / 1,0013; cuotas 50,47 % / 1,0012; propio 49,10 % /
  1,0151. Sobre el final, 1 número: racha3 −0,00005, racha6 −0,00001 (IC95
  −0,00004 a +0,00002), racha15 −0,00000 (IC95 −0,00012 a +0,00010),
  racha_gol +0,00001; con 2 números, de −0,00005 a −0,00015. Sobre cuotas tal
  cual: racha6 +0,00016 (IC95 −0,00008 a +0,00041) pero baja el acierto de
  50,47 a 50,22 %; racha_gol +0,00008; racha3 y racha15 +0,00001. El peso
  sobre las cuotas es negativo las 8 temporadas (si acaso, las cuotas se pasan
  un poco con las rachas: vuelta a la media, no inercia), pero tan pequeño que
  no baja el log loss. Sobre el propio sin cuotas sí hay señal: racha15
  +0,00094 (IC95 +0,00026 a +0,00168, acierto 49,10 → 49,38 %) y racha6
  +0,00064 (IC95 +0,00004 a +0,00117), también con peso negativo: nuestro Elo
  y nuestra forma reaccionan de más a quien viene superando a las cuotas.
  Lectura directa: local con el 10 % de mejor racha relativa (6 partidos),
  resultado medio 0,601 frente a 0,603 según cuotas (n=1.491, ±0,021); con el
  10 % de peor racha, 0,560 frente a 0,533 (±0,021), lo único que asoma y solo
  por un lado. **No mejora el final; no entra en el modelo.** No repetir: lo
  que dice la racha ya está en las cuotas, y lo que gana el propio desaparece
  al juntarlo con ellas.

- 2026-12-30 (12ª pasada) · **Onces de 2021-22 y nueva medida del impacto de
  los titulares** (fútbol fantasy; `onces.py 2022` + `correccion_experimento.py`).
  Bajados los 380 onces reales de Primera 2021-22 (de Segunda 2021-22 la web
  solo guarda la previa: 0 de 519 páginas sirven). `quiniela_onces` pasa a
  3.575 partidos. Repetida la corrección de 1 o 2 números sobre base fija con
  una temporada más de entrenamiento y otra más de prueba: 3.084 partidos de
  prueba (2022-23 a 2026-27; antes 2.707). Base final 5 ligas 51,98 % /
  0,9875; cuotas tal cual 52,24 % / 0,9894. Con 1 número sobre el final:
  +imp_pts 51,85 % / 0,9870 (mejora +0,0005, IC95 −0,0012 a +0,0020; peso
  negativo las 5 temporadas, −0,03 a −0,08), +imp_gol +0,0000, +estrellas
  −0,0001, +ausentes −0,0005, +continuidad −0,0006, +calidad −0,0019. Con 2
  números todas igual o peor. Sobre cuotas tal cual: imp_pts +0,0006 (IC95
  −0,0011 a +0,0023) y baja el acierto de 52,24 a 51,78 %; imp_gol +0,0002;
  el resto negativo. **No mejora; no entra en el modelo**: imp_pts roza el
  umbral de log loss pero baja el acierto y el intervalo incluye el cero. Es
  la cuarta medida y la señal no crece con más datos (+0,0002 → +0,0005, todo
  dentro del ruido). Sigue siendo lo único de los onces con signo estable. No
  repetir hasta acabar la temporada 2026-27; ya no quedan temporadas
  anteriores que bajar (el calendario de la web empieza en 2021-22).

- 2026-12-30 (13ª pasada) · **Calibrar la cuota: sesgo favorito-tapado**
  (idea nueva; `tools/calibracion_experimento.py` y `tools/calibracion_apu.py`).
  **MEJORA; EN PRODUCCIÓN** (`APU_K` en `build.py`). Parte 1, football-data,
  14.909 partidos de las 8 últimas temporadas: la cuota con el margen quitado
  en proporción (lo que usamos) se queda corta con los favoritos: signos de
  75 %+ salen 83,8 % frente a 80,4 % (±2,9) y los de menos del 10 % salen
  5,7 % frente a 7,4 % (±1,5). Cuotas solas: proporcional 50,47 % / 1,00124;
  Shin 1,00080 (mejora +0,00044, IC95 +0,00014 a +0,00074); potencia 1,00071
  (+0,00053, IC95 +0,00009 a +0,00098); 7 de 8 temporadas a favor. Elevar la
  proporcional a un exponente k aprendido con temporadas anteriores (k = 1,10
  todos los años): 50,47 % / 1,00082, frente al final de producción (50,42 %
  / 1,00134) +0,00052 pero con IC95 −0,00029 a +0,00133. Dentro del modelo
  final no aporta: mercado con Shin −0,00000, con potencia −0,00005, + m^3
  −0,00003, + m^2 y x^2 +0,00021 (IC95 −0,00008 a +0,00049), + pendiente por
  liga −0,00009, + margen de la casa −0,00003, variables log(m1/mX) y
  log(m2/mX) +0,00024 (IC95 −0,00014 a +0,00060); media de final y cuota^k
  +0,00056 (IC95 +0,00016 a +0,00095) pero baja el acierto de 50,42 a
  50,36 %. O sea, con cuotas de cierre el final ya absorbe casi todo: **en
  esa prueba no hay mejora que pase el listón**. Parte 2, lo que de verdad
  usa la app para la próxima jornada, el % APU de quiniela15: 812 partidos de
  jornadas reales de 2025-26 y 2026-27 con APU y resultado (las páginas de
  2024-25 no traen APU). El APU está mucho más sesgado que la cuota de
  cierre: signos < 15 % salen 3,4 % frente a 9,5 % (±2,5); 50-65 % salen
  65,1 % frente a 56,1 % (±5,9); 65 %+ salen 80,8 % frente a 75,6 % (±6,4).
  Con k aprendido SOLO con football-data anterior a cada temporada (1,102 y
  1,100; nada elegido mirando estos partidos): partidos de liga (n=439),
  final alimentado con APU 53,76 % / 0,96757 → alimentado con APU^k 53,76 % /
  0,96483 (mejora +0,00273, IC95 −0,00144 a +0,00665; +0,0011 y +0,0043 por
  temporada); resto de partidos (Champions, selecciones..., n=373), APU
  61,93 % / 0,87274 → APU^k 61,93 % / 0,86688 (+0,00586, IC95 +0,00137 a
  +0,01008; +0,0066 y +0,0050). Cambio entero (n=812): 57,51 % / 0,92401 →
  57,51 % / 0,91984, **mejora +0,00417 (IC95 +0,00126 a +0,00709)**, acierto
  igual. No se pasa de confiado: favoritos de 75 %+ de liga, previsto 83,0 %
  y real 82,1 % (n=39). Pasa el listón (≥ 0,0005 y no empeora el acierto) y
  entra: `build.py` aprende k con las cuotas de temporadas anteriores (rejilla
  de 0,005; hoy 1,10) y lo aplica al APU antes de dárselo al modelo y cuando
  el APU es la única referencia. Las tablas de validación de 8 temporadas de
  la app no cambian (usan cuota de cierre). Cautelas: solo dos temporadas; en
  liga sola la mejora no es significativa; con k mayores (1,15-1,20) el APU
  mejora aún más (+0,006 a +0,007) pero no se ha elegido k mirando el examen:
  cuando haya otra temporada de jornadas, aprender k directamente con el APU
  de temporadas anteriores. No repetir Shin/potencia/términos no lineales en
  el final. Pista que queda: saber cómo calcula quiniela15 el APU (qué casas,
  cuándo) y guardar el APU cada hora para ver cuánto se mueve.

- 2026-12-30 (14ª pasada) · **Bajas por zona del campo y portero suplente**
  (fútbol fantasy, idea «impacto por zona»; `tools/posiciones.py` +
  `tools/zona_experimento.py`). Dato nuevo: tabla `quiniela_posiciones`
  (jugador → Portero, Defensa, Mediocampista o Delantero), sacada de la tabla
  de estadísticas de las páginas de partido de futbolfantasy
  (`data-posicion-*`; el id sale de la foto `jugadores/ficha/<id>`). No hizo
  falta rebajar las 3.600 páginas: eligiendo cada vez el partido con más
  titulares sin posición, con ~300 páginas hay posición para 1.907 jugadores,
  que cubren el 95,5 % de los titulares habituales (los ~290 titulares que
  faltan casi no juegan o sus páginas no traen la tabla). Variables local −
  visitante con los 8 últimos onces de cada equipo: `portero_sup` (el portero
  habitual no sale), `aus_def`, `aus_med`, `aus_del` (habituales de esa zona,
  titulares en ≥ 60 %, que no salen, sumando su frecuencia) y `aus_eje`
  (portero + defensa). Corrección de 1 o 2 números sobre base fija, España,
  3.084 partidos de prueba (2022-23 a 2026-27); la variable es distinta de
  cero en 957 (portero), 2.848, 2.770 y 2.280 partidos. Base final 5 ligas
  51,98 % / 0,9875; cuotas tal cual 52,24 % / 0,9894. Sobre el final, 1
  número: portero_sup 51,91 % / 0,9886 (−0,00110, IC95 −0,00239 a +0,00003),
  aus_def −0,00072 (IC95 −0,00146 a −0,00005), aus_med −0,00039, aus_del
  −0,00063, aus_eje −0,00063; con 2 números, de −0,00045 a −0,00181. Sobre
  cuotas tal cual, igual: de −0,00035 (aus_med, único que sube el acierto, de
  52,24 a 52,37 %, sin bajar el log loss) a −0,00181. El peso de aus_def,
  aus_med, aus_del y aus_eje cambia de signo entre temporadas; el de
  portero_sup es negativo las 5 (el equipo sin su portero habitual rinde algo
  peor) pero minúsculo salvo la primera temporada (−0,11, luego −0,00 a −0,02)
  y empeora fuera de muestra. Lectura directa (resultado medio del local, real
  frente a cuotas): portero suplente en el local 0,569 / 0,564 (n=468,
  ±0,038); en el visitante 0,609 / 0,589 (n=489, ±0,037); falta un defensa
  habitual más al local 0,589 / 0,587 y más al visitante 0,587 / 0,569
  (±0,025); un medio 0,588 / 0,582 y 0,603 / 0,579; un delantero 0,600 / 0,581
  (¡el local rinde más cuando le falta!) y 0,573 / 0,572. Todo dentro del
  ruido y sin patrón. **No mejora (todas empeoran); no entra en el modelo.**
  Quinta prueba con el once real sin efecto: las cuotas ya descuentan quién
  falta, también por zona y en la portería. No repetir ausencias por zona.
  `quiniela_posiciones` queda para ideas futuras (p. ej. dependencia del
  goleador con los delanteros), pero conviene no gastar más pasadas en
  variables de «quién falta» con el once real hasta acabar la temporada; lo
  que queda sin medir de fútbol fantasy es lo que solo dan las fotos horarias
  (cuánto cambia la probabilidad de titularidad entre el viernes y el cierre),
  y eso necesita 8-10 jornadas de fotos.

- 2026-12-30 (15ª pasada) · **Modelo de goles de Poisson** (pendiente 4;
  `tools/poisson_experimento.py`). Cada equipo con un ataque y una defensa que
  se actualizan partido a partido (gradiente del Poisson), media de goles y
  ventaja de campo por liga; de los goles esperados sale un 1X2 por Poisson
  independiente. Paso y regresión entre temporadas elegidos con la
  verosimilitud de los goles de 2008-09 a 2018-19 (paso 0,015, sin
  regresión), no con el examen. Variables: `poi_12` (log p1/p2), `poi_x`
  (logit de la X) y `poi_tot` (goles esperados totales). 14.909 partidos de
  las 8 últimas temporadas, 5 ligas. El Poisson solo: 48,97 % / 1,0168 (peor
  que el propio, 49,10 % / 1,0151, y lejos de las cuotas, 50,47 % / 1,0012).
  Dentro de la logística: final + poi_12 + poi_x 50,37 % / 1,0014 (mejora
  −0,00010, IC95 −0,00022 a +0,00002); cuotas + Poisson sin el propio
  50,41 % / 1,0014 (−0,00004); propio + poi_12 + poi_x 49,12 % / 1,0143
  (+0,00087, IC95 +0,00033 a +0,00140, positivo en 7 de 8 temporadas);
  añadir poi_tot no cambia nada (+0,00088). Como corrección de 1 o 2 números
  sobre el final: poi_12 −0,00008, poi_x −0,00004, poi_tot −0,00001 (con 2
  números de −0,00011 a −0,00019). Sobre cuotas tal cual, la diferencia entre
  el Poisson y la cuota: +0,00023 (IC95 −0,00008 a +0,00054, acierto igual,
  peso negativo las 8 temporadas: cuando el Poisson ve al local mejor que la
  cuota, la realidad se aleja aún más del Poisson); poi_x y poi_tot ≈ 0.
  **No mejora el final (ninguna llega a 0,0005); no entra en el modelo.** El
  Poisson mejora algo el modelo propio sin cuotas (separa ataque y defensa),
  pero las cuotas ya lo llevan, y los goles esperados totales no ayudan a
  predecir el empate más allá de la X de la cuota. No repetir para el 1X2
  (Dixon-Coles solo retoca los 0-0/1-1, que es lo que ya ajusta la corrección
  de 2 números). El modelo de goles sigue teniendo sentido solo para el pleno
  al 15 (marcador 0/1/2/M), que es otra pregunta: medirlo ahí contra el % de
  apostantes del pleno.

- 2026-12-30 (16ª pasada) · **Equipos y ligas «empatadores»** (idea nueva;
  `tools/empate_experimento.py`). ¿Hay equipos, o ligas en un tramo, que
  empatan más de lo que dice la X de las cuotas, y se repite? Con solo
  partidos anteriores, media de (empató − X de la cuota de aquel partido),
  encogida, local + visitante: últimos 6 (`emp6`) y 15 (`emp15`) partidos de
  cada equipo, hasta 60 (`emp_temp`) y los últimos 100 partidos de la liga
  (`emp_liga`). Corrección de 1 número que solo mueve la X, sobre base fija,
  5 ligas, 8 últimas temporadas: 14.909 partidos. Base final 50,42 % /
  1,0013; cuotas 50,47 % / 1,0012; propio 49,10 % / 1,0151. Sobre el final:
  emp6 −0,00003 (IC95 −0,00015 a +0,00010), emp15 −0,00001, emp_temp
  −0,00004, emp_liga −0,00004; acierto igual (50,41-50,42 %). Sobre cuotas
  tal cual: de −0,00005 a −0,00000 y baja algo el acierto (50,41-50,46 %).
  Sobre el propio sin cuotas: de −0,00003 a −0,00001. Lectura directa: los
  partidos con el 10 % de equipos más empatadores en sus últimos 6 partidos
  acaban en empate el 26,4 % frente a 27,0 % según cuotas (n=1.491, ±2,2) y
  los menos empatadores el 26,6 % frente a 26,8 %; a 15 partidos, 27,1 /
  27,3 y 26,2 / 26,5; a 60 partidos, 28,3 / 27,8 y 25,4 / 25,6; por liga,
  28,0 / 27,2 y 27,5 / 27,0. El peso de emp6 y emp15 es negativo las 8
  temporadas pero minúsculo (−0,01 a −0,02: si acaso, quien viene de empatar
  mucho empata algo menos de lo que dice la cuota) y el de emp_temp y
  emp_liga cambia de signo. **No mejora; no entra en el modelo.** No repetir:
  la X de las cuotas ya recoge lo empatador que es cada equipo y cada liga;
  junto con goles totales (5ª pasada), árbitro (10ª) y Poisson (15ª), cuatro
  intentos de afinar el empate sin efecto. De paso: `onces.py` vuelve a mirar
  cada hora unas 490 páginas que nunca traen once (8 minutos por pasada);
  convendría que recordara las que ya vio vacías.

- 2026-12-30 (17ª pasada) · **El tiempo en el estadio a la hora del partido**
  (pendiente 1b, petición de Paco; `tools/tiempo_experimento.py`). Fuente
  nueva que responde desde aquí: NASA POWER (reanálisis MERRA-2, horario, sin
  clave; `power.larc.nasa.gov/api/temporal/hourly/point`, parámetros T2M,
  PRECTOTCORR y WS10M; una petición por estadio y año, 138 estadios × 12
  años en `.cache/meteo`, unos 6 minutos con 5 hilos). El archivo de
  open-meteo dio «Daily API request limit exceeded» a la tercera petición.
  Ventana: las 3 horas desde el inicio (columna Time de football-data) o, si
  no hay hora, de 12 a 20 UTC. Variables sin dirección: `lluvia` (log de
  mm/h), `llueve` (> 0,5 mm/h), `viento` (m/s), `ventoso` (> 7 m/s, 25 km/h),
  `frio` (< 5 °C), `calor` (> 26 °C) y `malo` (llueve o ventoso). Corrección
  sobre base fija de 1 número (ventaja del local), 2 (además la X) o solo la
  X; 5 ligas, 8 últimas temporadas: 14.909 partidos, todos con tiempo; llueve
  en 819, ventoso 3.039, frío 2.060, calor 305. Base final 50,42 % / 1,0013;
  cuotas 50,47 % / 1,0012; propio 49,10 % / 1,0151. Sobre el final: la mejor
  es `malo` con 2 números, +0,00003 (IC95 −0,00005 a +0,00010); lluvia
  +0,00002; el resto de −0,00000 a −0,00017 (frío y calor empeoran con IC95
  que excluye el cero). Sobre cuotas tal cual, de −0,00014 a +0,00001. Sobre
  el propio sin cuotas, de −0,00020 a +0,00002. Lectura directa (real frente
  a cuotas): con lluvia el local saca 0,585 frente a 0,565 (±0,029) y empates
  25,6 % frente a 26,3 % (±3,0), goles 2,65 frente a 2,58 sin lluvia; con
  viento, local 0,566 / 0,556 y empates 26,6 % / 26,2 % (±1,6), goles 2,57 /
  2,59; con frío, empates 24,8 % / 26,0 % (±1,9); con calor, empates 25,2 %
  / 27,7 % (±4,9), goles 2,51. O sea, ni la lluvia ni el viento traen más
  empates ni menos goles en estas ligas; el frío y el calor apuntan a algo
  menos de empate del que dicen las cuotas (peso negativo/positivo estable)
  pero al aplicarlo fuera de muestra no baja el log loss. **No mejora; no
  entra en el modelo.** El tiempo sigue en la app solo como información.
  Cautelas: MERRA-2 tiene una rejilla de unos 50 km (un chaparrón local se
  le escapa) y antes de 2019-20 no hay hora del partido. No repetir con esta
  fuente; solo tendría sentido con datos de estación (lluvia real en el
  estadio) y fijándose en casos extremos (temporal, > 15 m/s), que aquí son
  muy pocos.

- 2026-12-30 (18ª pasada) · **¿Añade algo el % de apostantes (LAE) a lo que ya
  usa la app?** (pendiente 5, vista desde el modelo; `tools/lae_experimento.py`).
  Base = producción para la próxima jornada: final alimentado con APU^k en
  Primera y Segunda y APU^k en el resto. Corrección log-lineal p ∝ base^(1−w)
  · LAE^w (1 número) o base^a · LAE^b (2 números), aprendida solo con las
  jornadas de 2025-26 (353 partidos) y medida en las de 2026-27 (403; las
  páginas de 2024-25 no traen APU). Aprendido: w = 0,166; (a, b) = (0,874,
  0,148). En 2026-27: 58,56 % / 0,89477 → 58,31 % / 0,89258 con 1 número
  (mejora +0,00219, IC95 −0,00174 a +0,00617) y 58,31 % / 0,89217 con 2
  (+0,00260, IC95 −0,00159 a +0,00671). Por partes: liga (n=229) +0,00398
  (IC95 −0,00121 a +0,00922), acierto igual (55,46 %); resto (n=174)
  −0,00016 y baja el acierto de 62,64 a 62,07 %. Con w fijo sin aprender:
  0,05 → +0,00085, 0,10 → +0,00153 (acierto igual en los dos), 0,20 →
  +0,00242. Al revés (aprende 2026-27, mide 2025-26; no es validación
  temporal): +0,00042 (IC95 −0,00718 a +0,00799) y baja el acierto de 54,67
  a 53,54 %. LAE solo es peor que el APU tal cual (0,984 / 0,907 frente a
  0,966 / 0,902). Lectura directa, signo a signo: donde la gente carga 10+
  puntos más que la base, base 50,0 %, gente 65,6 %, real 50,9 % (n=269,
  ±6,0): la base tiene razón del todo; donde la gente lleva 10+ puntos
  menos, base 33,4 %, gente 20,8 %, real 28,0 % (n=157, ±7,0); entre 4 y 10
  menos, base 26,0 %, gente 19,3 %, real 24,4 % (n=590, ±3,5); entre 4 y 10
  más, base 45,6 %, gente 52,2 %, real 50,5 % (n=301, ±5,6). **No entra en
  el modelo**: baja el log loss más de 0,0005 pero el intervalo incluye el
  cero de sobra, empeora el acierto (un partido) y al revés no se sostiene.
  Además hay dos pegas de fondo: el % LAE de las páginas de resultados es el
  definitivo, que al sellar todavía no se conoce (habría que medir con las
  fotos horarias cuánto se mueve), y mezclar el LAE en la probabilidad
  achica justo la diferencia modelo − apostantes de la que viven las
  «columnas de valor». Queda una pista débil: los signos que la gente
  desprecia salen algo menos de lo que dice la base (1,5 a 5 puntos, dentro
  del ruido). Volver a medir con otra temporada de jornadas (unos 400
  partidos más) y con el LAE de la víspera, no el definitivo. De paso:
  `onces.py` sigue mirando 560 páginas sin once en cada pasada (8 minutos).

- 2026-12-30 (19ª pasada) · **Parejas de jugadores** (idea creativa de Paco,
  fútbol fantasy; `tools/parejas_experimento.py`, 3.575 partidos con once real
  de `quiniela_onces`). ¿Rinde distinto un equipo cuando dos jugadores
  concretos salen juntos? Variables local − visitante, solo con partidos
  anteriores: `compen` (compenetración: media, sobre las 55 parejas del once
  de hoy, de la fracción de los últimos 15 partidos en que salieron juntas),
  `par_pts` (sinergia perdida: efecto de las parejas del once habitual que hoy
  no salen juntas menos el de las parejas nuevas; efecto = residuo de
  resultado frente al Elo con los dos de titulares menos el resto, encogido
  con n_ef/(n_ef+15)) y `par_top` (cuántas de las 3 mejores parejas del once
  habitual se rompen). Corrección de 1 o 2 números sobre base fija, 3.084
  partidos de prueba (España, 2022-23 a 2026-27). Base final 5 ligas 51,98 %
  / 0,9875; cuotas tal cual 52,24 % / 0,9894; propio 50,94 % / 1,0033. Sobre
  el final, 1 número: par_pts 51,85 % / 0,9872 (mejora +0,00027, IC95
  −0,00141 a +0,00196), compen 51,72 % / 0,9880 (−0,00049), par_top 51,78 % /
  0,9877 (−0,00024); con 2 números las tres empeoran (−0,00008 a −0,00104).
  Sobre cuotas tal cual: par_pts +0,00042 (IC95 −0,00143 a +0,00222) pero
  baja el acierto de 52,24 a 51,72 %; compen −0,00041; par_top −0,00035.
  Sobre el propio sin cuotas: par_pts +0,00051 (IC95 −0,00183 a +0,00279),
  compen +0,00050 (IC95 −0,00025 a +0,00128), par_top +0,00007. Con
  encogimiento 5 y 40 sale lo mismo (par_pts +0,00033 y +0,00018 sobre el
  final). Lectura directa frente a las cuotas (resultado medio del local):
  con el 10 % de más sinergia perdida 0,531 frente a 0,570 (n=309, ±0,047);
  con el 10 % de menos, 0,596 frente a 0,577 (±0,047); compenetración alta
  0,605 frente a 0,596 y baja 0,583 frente a 0,570 (nada). El peso de par_pts
  es negativo las 5 temporadas (sentido esperado), igual que el de imp_pts:
  es la misma señal contada por parejas (quién falta del once habitual), no
  una sinergia propia de la pareja; el peso de compen y par_top cambia de
  signo. **No mejora (no llega a 0,0005 y baja el acierto); no entra en el
  modelo.** No repetir parejas con estos datos: con 5-15 partidos por pareja
  es ruido. Quinta medida de «quién falta» con el once real y todas dan lo
  mismo: señal de +0,0003 a +0,0005 con el signo correcto e intervalo que
  incluye el cero. Lo que queda por probar de fantasy necesita datos que aún
  no hay: goles por jugador (dependencia del goleador), cambio de entrenador,
  y sobre todo las fotos horarias de `quiniela_alineaciones` cuando sumen
  8-10 jornadas.

- 2026-12-30 (20ª pasada) · **Carga de partidos, novatos, rotación y regresos
  en el once** (fútbol fantasy, idea nueva; `tools/carga_experimento.py`,
  onces reales de `quiniela_onces`). Variables local − visitante con solo
  partidos anteriores (hacen falta 8 onces previos del equipo): `carga`
  (media, sobre los 11 de hoy, de sus titularidades de liga en los 15 días
  anteriores), `novatos` (titulares con 2 o menos titularidades previas en el
  equipo: canteranos, fichajes recién llegados, suplentes que nunca salen),
  `rotacion` (cambios respecto al once del partido anterior) y `regresos`
  (titulares que eran habituales y no salieron en los 2 últimos partidos:
  vuelven de baja). Corrección de 1 o 2 números sobre base fija, España,
  2.994 partidos de prueba (2022-23 a 2026-27); distinta de cero en 2.868,
  1.912, 2.724 y 1.559 partidos de 3.292. Base final 5 ligas 52,20 % /
  0,9861; cuotas tal cual 52,47 % / 0,9879; propio 51,07 % / 1,0016. Sobre el
  final, 1 número: carga 51,84 % / 0,9878 (−0,00175, IC95 −0,00312 a
  −0,00047), novatos 52,17 % / 0,9867 (−0,00062, IC95 −0,00187 a +0,00059),
  rotacion 51,87 % / 0,9871 (−0,00106, IC95 −0,00197 a −0,00018), regresos
  51,80 % / 0,9874 (−0,00132, IC95 −0,00268 a +0,00009); con 2 números todas
  peor (−0,00092 a −0,00186). Sobre cuotas tal cual, de −0,00058 (novatos) a
  −0,00176; sobre el propio sin cuotas, de −0,00044 a −0,00187. Ninguna
  mejora en ninguna base y todas bajan o igualan el acierto. Los pesos de
  carga y rotación cambian de signo entre temporadas; el de novatos es
  positivo las 3 primeras (+0,05 a +0,06, o sea al revés de lo esperado) y
  cero después; el de regresos es negativo (−0,13, −0,06) y luego cero.
  Lectura directa (resultado medio del local, real frente a cuotas): local
  con 2+ novatos más que el rival 0,507 / 0,529 (n=305, ±0,048); visitante
  con 2+ novatos más 0,621 / 0,619 (n=321); local con más regresos 0,600 /
  0,579 (n=713, ±0,031); visitante con más regresos 0,580 / 0,576; local que
  rota 3+ más 0,592 / 0,586; visitante que rota 3+ más 0,596 / 0,584; local
  con el once más cargado 0,612 / 0,592 (±0,048); visitante con el once más
  cargado 0,607 / 0,573 (±0,046). Todo dentro del ruido. **No mejora (todas
  empeoran); no entra en el modelo.** Sexta prueba con el once real sin
  efecto: las cuotas ya descuentan las rotaciones, los debutantes y los que
  vuelven. Cautela: la carga solo cuenta partidos de liga (sin Copa ni
  Europa, que es donde de verdad se acumula). No repetir. Sigue pendiente
  que `onces.py` recuerde las 560 páginas sin once (8 minutos por pasada).

- 2026-12-30 (21ª pasada) · **Rendimiento propio de cada campo y recién
  ascendidos o descendidos** (idea nueva; `tools/campo_experimento.py`). ¿Se
  quedan cortas las cuotas con los equipos fuertes en casa («fortín»), con los
  que viajan mal o con los recién llegados a la división? Con solo partidos
  anteriores, residuo de resultado frente a las cuotas de aquel partido,
  encogido con n/(n+4): `casa_res` (el del local en sus 10 últimos partidos en
  casa menos el del visitante en sus 10 últimos fuera), `fortin` (residuo en
  casa menos residuo fuera de cada equipo, sumados los dos), `ascendido` y
  `descendido` (no estaba en esta división el año anterior y viene de abajo /
  de arriba; local − visitante) y `nuevo_ini` (ascendido, solo en sus 10
  primeros partidos). Corrección de 1 o 2 números sobre base fija, 5 ligas, 8
  últimas temporadas: 14.909 partidos; ascendido ≠ 0 en 2.090, descendido en
  1.796, nuevo_ini en 566. Base final 50,42 % / 1,0013; cuotas 50,47 % /
  1,0012; propio 49,10 % / 1,0151. Sobre el final, 1 número: casa_res 50,52 %
  / 1,0013 (mejora +0,00007, IC95 −0,00019 a +0,00032), fortin +0,00007
  (IC95 −0,00017 a +0,00029), ascendido −0,00006, descendido −0,00006,
  nuevo_ini −0,00004; con 2 números, de −0,00012 a +0,00002. Sobre cuotas tal
  cual: de −0,00009 a +0,00000 (fortin). Sobre el propio sin cuotas: casa_res
  +0,00025 (IC95 −0,00012 a +0,00062), el resto de −0,00011 a +0,00008.
  Lectura directa (resultado medio del local, real frente a cuotas): casa_res
  más alto 0,603 / 0,595 y más bajo 0,537 / 0,528 (±0,021: nada); local
  recién ascendido 0,446 / 0,440 (n=1.046); visitante recién ascendido 0,711
  / 0,689 (n=1.044, ±0,023); local recién descendido 0,694 / 0,661 (n=898,
  ±0,025, lo único que se sale un poco del ruido); visitante recién
  descendido 0,482 / 0,468. Ojo: en todos los grupos el local rinde 1-2
  puntos por encima de la cuota, así que casi todo es la ventaja de campo
  general, no el grupo. El peso de fortin es positivo las 8 temporadas en las
  tres bases pero minúsculo (+0,01 a +0,02); el de ascendido y descendido
  sobre cuotas tiene signo estable (cuotas un pelo generosas con el ascendido
  y cortas con el descendido) y tampoco baja el log loss. **No mejora
  (ninguna llega a 0,0001); no entra en el modelo.** No repetir: lo fuerte
  que es cada equipo en su campo ya está en `casa_fuera10` y en las cuotas.

- 2026-12-30 (22ª pasada) · **Onces probables históricos (la previa) como
  variable** (fútbol fantasy; `tools/previas.py` → tabla nueva
  `quiniela_previas`; `tools/previas_experimento.py`). Hasta hoy todo lo de
  «quién juega» se había medido con el once real, que es más de lo que se
  sabe al cerrar la quiniela. De Segunda 2021-22, 2022-23 y unos 110 partidos
  de 2023-24 futbolfantasy no guarda el once real sino la página de la previa
  con los 22 titulares **previstos** (sin probabilidad por jugador): es el
  único histórico de alineaciones probables que existe. Bajados 1.042
  partidos (1.033 casan con football-data). Ojo: no se puede comprobar a qué
  hora se actualizó por última vez cada previa. Repetida la corrección de 1 o
  2 números sobre base fija usando el once real si lo hay y si no el
  previsto: 4.453 partidos con variables, 3.697 de prueba (2022-23 a 2026-27;
  antes 3.084), de ellos 548 con once previsto. Base final 5 ligas 51,28 % /
  0,9948; cuotas tal cual 51,42 % / 0,9969. Con 1 número sobre el final:
  imp_pts 51,39 % / 0,9945 (mejora +0,0003, IC95 −0,0004 a +0,0010; peso
  negativo las 5 temporadas), estrellas +0,0002 (IC95 −0,0002 a +0,0006, baja
  el acierto a 51,23 %), calidad +0,0001, imp_gol +0,0000, ausentes −0,0000,
  continuidad −0,0003; con 2 números todas igual o peor (−0,0013 a +0,0000).
  Sobre cuotas tal cual: imp_pts +0,0004 (IC95 −0,0004 a +0,0011, baja el
  acierto), estrellas +0,0002, el resto ≈ 0 o negativo. Solo en los 548
  partidos con once previsto (base 47,81 % / 1,0339): estrellas +0,0003
  (IC95 −0,0004 a +0,0009), ausentes −0,0001, imp_pts −0,0006, imp_gol
  −0,0013, continuidad −0,0016, calidad −0,0034; ninguna distinguible de
  cero. Lectura directa en esos 548 (resultado medio del local, real frente a
  cuotas): con el 20 % de más habituales ausentes en el local 0,581 / 0,581
  (n=111, ±0,074) y con el 20 % de menos 0,583 / 0,560 (n=120, ±0,070): nada.
  **No mejora (ninguna llega a 0,0005); no entra en el modelo.** Con el once
  previsto sale lo mismo que con el real: las cuotas ya descuentan quién
  juega. No repetir estas seis variables. Lo que queda de fútbol fantasy es
  lo que estas previas no tienen: el **cambio de última hora** (la foto de la
  mañana del sábado frente a la de días antes), que solo se podrá medir con
  las fotos horarias de `quiniela_alineaciones` cuando haya 8-10 jornadas.

- 2026-12-30 (23ª pasada) · **Cambio de entrenador** (idea creativa de Paco;
  `tools/entrenador_experimento.py`). Fuente nueva: la tabla «Managerial
  changes» de la página de cada temporada en la Wikipedia inglesa
  (`en.wikipedia.org/w/index.php?title=<temporada>&action=render`; la API
  `api.php` da 429 desde aquí, esta vía responde con pausas de 4 s y algún
  reintento). 60 páginas, 5 ligas, 2015-16 a 2026-27, en
  `.cache/entrenadores`; 671 cambios dentro de temporada (los de pretemporada
  se descartan). Se usa la fecha en que el banquillo queda vacante, solo si es
  anterior al partido. Variables local − visitante: `ent3` (el equipo ha
  jugado menos de 3 partidos de liga desde la vacante), `ent6` (menos de 6),
  `ent_dec` (exp(−partidos desde la vacante / 5)) y `ent_temp` (ha cambiado
  de entrenador esta temporada). Corrección de 1 o 2 números sobre base fija,
  8 últimas temporadas: 14.909 partidos; ent3 ≠ 0 en 1.209, ent6 en 2.188,
  ent_temp en 4.669. Base final 50,42 % / 1,0013; cuotas 50,47 % / 1,0012;
  propio 49,10 % / 1,0151. Sobre el final, 1 número: ent3 −0,00007 (IC95
  −0,00018 a +0,00004), ent6 −0,00005, ent_dec −0,00004, ent_temp −0,00010;
  con 2 números, de −0,00010 a −0,00032. Sobre cuotas tal cual: de −0,00004 a
  −0,00010 (2 números, hasta −0,00028). Sobre el propio sin cuotas: ent_temp
  +0,00005 (IC95 −0,00013 a +0,00022), el resto ≤ 0. Ninguna sube el acierto.
  Lectura directa frente a las cuotas (resultado medio del local): local con
  entrenador recién cambiado (menos de 3 partidos) y visitante no, 0,541
  frente a 0,526 (n=609, ±0,033); al revés, 0,626 frente a 0,611 (n=600,
  ±0,033). Es decir, el local rinde 1,5 puntos por encima de las cuotas en los
  dos casos: es la ventaja de campo de siempre, no un «efecto entrenador
  nuevo». El peso aprendido de ent3 es positivo las 8 temporadas pero
  minúsculo (+0,002 a +0,014) y no baja el log loss fuera de muestra. **No
  mejora; no entra en el modelo.** No repetir: las cuotas ya descuentan el
  cambio de entrenador. La fuente sí queda apuntada: las páginas de temporada
  de Wikipedia se leen con `pandas.read_html` y traen también entrenador,
  estadio y aforo por equipo.

- 2026-12-31 (24ª pasada) · **Notas y puntos fantasy históricos de cada jugador**
  (fútbol fantasy; `tools/puntos.py` → tabla nueva `quiniela_puntos`;
  `tools/notas_experimento.py`). Dato nuevo: las páginas de partido de
  futbolfantasy traen, por jugador y partido, la nota Sofascore, los puntos
  fantasy (sistema de futbolfantasy, Comunio, LaLiga Fantasy), las picas de As
  y las estrellas de Marca. Bajadas las 3.575 páginas con once real (unos 95
  minutos a menos de 1 página/s): 150.471 filas; tienen nota Sofascore el 65 %
  y puntos fantasy el 40 % (Segunda antigua no los trae). Con solo partidos
  anteriores, nota de un jugador = media reciente (peso 0,95 por partido) de
  su nota menos 6,8, encogida con n/(n+5). Variables local − visitante:
  `nota_once` (nota media de los 11 que salen), `nota_hab` (la del once
  habitual, que se conoce sin saber la alineación), `nota_falta` (habitual −
  once de hoy), `estr_nota` (cuántas de las 3 estrellas por nota no salen),
  `nota_forma` (nota media del once en los 5 últimos partidos) y `pts_once` /
  `pts_falta` (lo mismo con puntos fantasy). Corrección de 1 o 2 números sobre
  base fija, España, 2.360 partidos de prueba (4 temporadas; 1.108 para los
  puntos). Base final 5 ligas 52,80 % / 0,9811; cuotas tal cual 53,05 % /
  0,9836; propio 51,78 % / 0,9989. Sobre el final, 1 número: nota_once
  53,05 % / 0,9806 (mejora +0,00049, IC95 −0,00105 a +0,00193; peso positivo
  las 4 temporadas, +0,04 a +0,10), nota_hab +0,00022 (IC95 −0,00016 a
  +0,00059), estr_nota +0,00014 (baja el acierto a 52,42 %), nota_forma
  +0,00007, nota_falta −0,00146, pts_once −0,00440, pts_falta −0,00180; con 2
  números todas empeoran (−0,0007 a −0,0066). Sobre cuotas tal cual:
  nota_once +0,00056 (IC95 −0,00117 a +0,00224) pero baja el acierto de 53,05
  a 52,67 %; nota_hab +0,00034 (IC95 +0,00001 a +0,00069, baja el acierto a
  52,92 %); el resto ≈ 0 o negativo. Sobre el propio sin cuotas: nota_once
  +0,00048, estr_nota +0,00126 (IC95 −0,00221 a +0,00471, baja el acierto).
  Lectura directa (resultado medio del local, real frente a cuotas): con el
  10 % de onces mejor puntuados frente al rival 0,739 / 0,702 (n=270, ±0,046)
  y con el 10 % peor 0,393 / 0,419 (±0,051); visitante sin más estrellas que
  el local 0,611 / 0,584 (n=837, ±0,028); local sin más estrellas 0,572 /
  0,572. **No llega al listón (+0,00049 frente a 0,0005 y el intervalo incluye
  el cero de sobra); no entra en el modelo.** Pero `nota_once` es la mejor
  variable de «quién juega» medida hasta hoy: signo esperado y estable (las
  cuotas se quedan algo cortas con el once de más nota) y no baja el acierto
  sobre el final. Los puntos fantasy puros empeoran (premian goles y minutos,
  más ruido que la nota). Cautelas: usa el once real, que al cerrar la
  quiniela no se sabe; con el once habitual (`nota_hab`) la ganancia se queda
  en +0,0002. Qué hacer: no repetir tal cual; volver a medir al acabar la
  temporada (unos 500 partidos más) y, sobre todo, usar estas notas para
  ponderar las fotos horarias de `quiniela_alineaciones` (nota × probabilidad
  de titularidad) cuando haya 8-10 jornadas. `puntos.py` solo baja lo que
  falta, así que mantener la tabla al día cuesta 20 páginas por jornada. De
  paso: `onces.py` ya recuerda (tabla `quiniela_onces_vistas`) las páginas
  sin once y solo las vuelve a mirar una vez al día.

- 2026-12-31 (25ª pasada) · **Aprender la calibración del % APU con las
  jornadas de la temporada anterior** (lo que quedó apuntado en la 13ª pasada;
  `tools/apuk_experimento.py`). En producción el exponente k (1,10) sale de las
  cuotas de cierre de football-data; aquí se aprende con el propio APU de las
  jornadas de 2025-26 (409 partidos: 210 de liga, 199 del resto) y se mide en
  las de 2026-27 (403: 229 y 174). Base = producción (final alimentado con
  APU^1,10 en liga, APU^1,10 en el resto): 58,56 % / 0,89477. (a) Un k único:
  aprendido 1,26 → 58,56 % / 0,89198, mejora +0,00279 (IC95 −0,00445 a
  +0,00973); liga +0,00256, resto +0,00309; acierto igual en todo. (b) Un k
  por grupo (liga 1,12, resto 1,38): +0,00114 (IC95 −0,00657 a +0,00894).
  (c) k + desplazamiento de la X y del 2 (1,32, +0,04, −0,02): +0,00258 (IC95
  −0,00651 a +0,01138). Al revés (aprende 2026-27, k = 1,27; mide 2025-26; no
  es validación temporal): +0,00215 (IC95 −0,00476 a +0,00883). La curva es
  casi idéntica en las dos temporadas, con el máximo en 1,25-1,27. Pasos
  pequeños frente a 1,10, las dos temporadas juntas (812): k=1,15 +0,00130
  (IC95 −0,00017 a +0,00271), 1,18 +0,00185 (IC95 −0,00054 a +0,00407), 1,20
  +0,00212 (IC95 −0,00075 a +0,00488); ninguno cambia el acierto. Favoritos de
  75 %+ en 2026-27: con 1,10 previsto 83,6 % y real 88,2 % (n=68); con 1,26
  previsto 85,9 % y real 84,1 % (n=82). **No entra en el modelo**: supera el
  listón de 0,0005 y no toca el acierto, pero ningún intervalo excluye el
  cero, ni siquiera el del paso más pequeño; con una sola temporada para
  aprender y otra para medir no se puede decir que mejore de verdad. Es la
  pista más firme que hay ahora mismo (mismo sentido y mismo óptimo en las dos
  temporadas, y el APU más sesgado que la cuota de cierre ya se vio en la 13ª
  pasada). Qué hacer: repetir al acabar 2026-27 (unos 400 partidos más) con
  k aprendido en las dos temporadas anteriores; no repetir antes. Los
  desplazamientos por signo y el k por grupo no aportan: no repetir. Para
  repetirlo hay que bajar antes las jornadas de 2025-26 a `.cache/q15_2025`
  (`resultados-quiniela/N?season=2025`, N de 1 a 74; la caché no se guarda en
  el repo). De paso: (1) el `data.json` publicado el 30-12 salió con 15
  ficheros de football-data de menos (37.361 partidos en vez de 42.921) porque
  fallaron descargas y `load()` se los saltaba sin avisar; las probabilidades
  de la jornada cambiaban hasta 2 puntos. Corregido: `model.download()`
  reintenta 4 veces y `build.py` se para si falta algún fichero. (2) Buscado
  un histórico de alineaciones probables en la Wayback Machine: la API
  `archive.org/wayback/available` responde y dice que hay capturas de
  `futbolfantasy.com/laliga/posibles-alineaciones` (p. ej. 9-8-2022 y
  1-3-2024), pero `web.archive.org` corta la conexión desde este entorno, así
  que no se pueden bajar; y las capturas parecen escasas (la más cercana al
  15-9-2022 es de un mes antes). Si Paco abre `web.archive.org` en la red del
  entorno se podría contar cuántas hay y si traen `data-probabilidad`.

- 2026-12-31 (26ª pasada) · **Índice único de «quién juega»** (fútbol
  fantasy; `tools/indice_experimento.py`). Las dos variables de once con signo
  estable (`nota_once`, 24ª pasada, e `imp_pts`, 12ª) se quedaban cada una en
  +0,0005 y casi no se parecen entre sí (correlación −0,01), así que se
  prueban juntas en un solo número: `indice` = z(nota_once) − z(imp_pts), con
  la desviación de las temporadas de entrenamiento. De paso, una nota de
  «consenso» por jugador con las tres fuentes de `quiniela_puntos` (Sofascore,
  picas de As y estrellas de Marca en la misma escala): `cons_once` (once de
  hoy), `cons_hab` (once habitual) e `indice_c` = z(cons_once) − z(imp_pts).
  Corrección de 1 o 2 números sobre base fija, España, 3.084 partidos de
  prueba (2022-23 a 2026-27). Base final 5 ligas 51,98 % / 0,9875; cuotas tal
  cual 52,24 % / 0,9894; propio 50,94 % / 1,0033. Sobre el final, 1 número:
  **indice 51,98 % / 0,9863, mejora +0,00122 (IC95 −0,00064 a +0,00322)**;
  por temporada −0,0003 −0,0013 +0,0017 +0,0027 +0,0031; peso positivo las 5
  (+0,05 a +0,11). Sueltas: nota_once +0,00052, imp_pts +0,00046 (baja el
  acierto a 51,85 %). indice_c +0,00085 (IC95 −0,00026 a +0,00194; positiva
  las 5 temporadas pero baja el acierto a 51,82 %), cons_once −0,00013,
  cons_hab −0,00043. Con 2 números todas algo peor (indice +0,00081). Sobre
  cuotas tal cual: indice +0,00151 (IC95 −0,00061 a +0,00371) pero baja el
  acierto de 52,24 a 51,88 %; indice_c +0,00137 (IC95 −0,00012 a +0,00284).
  Sobre el propio sin cuotas: indice 51,17 % / 1,0014, +0,00187 (IC95
  +0,00011 a +0,00371); indice_c +0,00185 (IC95 +0,00017 a +0,00351). Las
  picas y las estrellas se parecen mucho entre sí (0,86) y casi nada a la nota
  Sofascore (0,13); solas no dicen nada del resultado siguiente. **No entra en
  el modelo**: el índice supera el listón (+0,0012 > 0,0005) y no toca el
  acierto, pero el intervalo sobre el final incluye el cero, las dos primeras
  temporadas de prueba salen negativas y, sobre todo, usa el once real, que
  al cerrar la quiniela no se conoce. Es, con diferencia, lo mejor medido
  hasta hoy de «quién juega»: sumar las dos señales dobla la ganancia de cada
  una. Qué hacer: (1) no repetir tal cual hasta acabar la temporada (unos 500
  partidos más); (2) es la variable que hay que calcular con las fotos de
  `quiniela_alineaciones` (nota e impacto de cada jugador × probabilidad de
  titularidad) en cuanto haya 8-10 jornadas de fotos; hoy hay 29 fotos de una
  sola jornada (21 partidos), así que no se puede validar todavía; (3) no
  repetir las picas de As ni las estrellas de Marca como nota.

- 2026-12-31 (27ª pasada) · **Índice de «quién juega» con el once PREVISTO**
  (fútbol fantasy; `tools/previsto_experimento.py`; producción en
  `tools/quienjuega.py`). El índice de la 26ª pasada usaba el once real, que
  al cerrar la quiniela no se conoce. Aquí todo sale de partidos anteriores:
  (1) probabilidad de titularidad de cada jugador, logística aprendida con
  temporadas anteriores (titular en el último y penúltimo partido, fracción
  de titularidades en los 8 últimos, convocado en el último y penúltimo);
  AUC 0,84-0,86, y los 11 más probables aciertan el 73-75 % de los titulares
  (lo mismo que repetir el once anterior); (2) `nota_prev` = nota Sofascore
  reciente × probabilidad (escalada a 11) e `imp_prev` = impacto del once
  habitual menos impacto × probabilidad; `indice_prev` = z(nota_prev) −
  z(imp_prev), local − visitante. También con el once del partido anterior
  tal cual (`_ant`) y con el once real (techo). Corrección de 1 o 2 números
  sobre base fija, España, 2.715 partidos de prueba (2023-24 a 2026-27; una
  temporada menos que la 26ª porque la primera se gasta en aprender la
  titularidad). Base final 5 ligas 51,64 % / 0,9889; cuotas tal cual 51,97 %
  / 0,9905; propio 50,28 % / 1,0057. Sobre el final, 1 número: **indice_prev
  51,86 % / 0,9878, mejora +0,00113 (IC95 +0,00036 a +0,00193)**; por
  temporada −0,0000 +0,0005 +0,0014 +0,0039; peso −0,00 +0,02 +0,04 +0,06.
  Sueltas: nota_prev +0,00065 (IC95 +0,00001 a +0,00131, baja el acierto a
  51,53 %), imp_prev +0,00014. Once anterior: indice_ant +0,00054 (IC95
  −0,00017 a +0,00127). Once real: indice +0,00139 (IC95 +0,00007 a
  +0,00267), nota_once +0,00072, imp_pts +0,00006. Con 2 números todas peor
  (indice_prev +0,00030). Sobre cuotas tal cual: indice_prev 52,12 % /
  0,9891, +0,00135 (IC95 +0,00041 a +0,00225). Sobre el propio sin cuotas:
  50,57 % / 1,0046, +0,00113 (IC95 +0,00028 a +0,00192). **MEJORA: pasa el
  listón (+0,0011 > 0,0005), sube el acierto y el intervalo no incluye el
  cero en ninguna de las tres bases. En producción** para la próxima jornada
  (`build.py` llama a `quienjuega.calcula`: peso 0,068 aprendido con 3.084
  partidos; mueve el 1 entre 0 y 4 puntos; `data.json` guarda por partido
  `quien_juega` con el índice y la probabilidad de antes). Hallazgo: el once
  previsto recoge el 80 % de lo que da el once real (las probabilidades
  suavizan el ruido de la alineación de un día), así que la señal está en las
  bajas largas y en la calidad de la plantilla disponible, no en la sorpresa
  de última hora. Cautelas, sin maquillar: efecto pequeño; casi toda la
  ganancia viene de 2025-26 y 2026-27 y la primera temporada de prueba da
  cero; solo Primera y Segunda; es la prueba nº 27 con muchas variantes, así
  que hay riesgo de acierto por azar (el margen inferior, +0,0004, no llega
  al listón). La simulación de jornadas ya jugadas de la app NO lleva el
  ajuste. Qué hacer: (1) volver a medir al acabar la temporada y quitarlo si
  2026-27 completa no aguanta; (2) con 8-10 jornadas de fotos, cambiar la
  probabilidad aprendida por la de futbolfantasy y comparar las dos; (3)
  llevar el ajuste a la simulación de la temporada (peso aprendido solo con
  temporadas anteriores).

- 2026-12-31 (28ª pasada) · **Nota prevista por líneas del once previsto**
  (fútbol fantasy; `tools/lineas_experimento.py`). El índice de «quién juega»
  en producción mete a los 11 en una sola nota. ¿Importa en qué línea está la
  calidad? Con la misma probabilidad de titularidad aprendida y la posición de
  `quiniela_posiciones` (cubre el 93 % de los titulares previstos): nota
  Sofascore prevista del portero (`n_por`), la defensa (`n_def`), el medio
  (`n_med`) y la delantera (`n_del`), media ponderada por la probabilidad de
  salir; `ata_def` (delantera propia frente a defensa rival, en los dos
  sentidos) y `p_portero` (probabilidad de que salga el portero habitual);
  todo local − visitante. Corrección de 1 número (o varios pesos a la vez)
  sobre base fija, España, 2.691 partidos de prueba (2023-24 a 2026-27). Base
  final 5 ligas 51,51 % / 0,99007; con el índice de producción 51,73 % /
  0,98896 (+0,00111, IC95 +0,00030 a +0,00194: se reproduce lo de la 27ª).
  (A) Cada línea sola sobre el final: n_med +0,00066 (IC95 +0,00000 a
  +0,00129, peso positivo las 4 temporadas, acierto igual), n_del +0,00045
  (IC95 −0,00020 a +0,00107), ata_def +0,00035, n_por −0,00003, n_def
  −0,00005, p_portero −0,00124 (y cambia de signo). (B) Lo que cuenta, añadir
  cada una AL ÍNDICE que ya está: n_por −0,00009, n_def −0,00022, n_med
  −0,00009, n_del −0,00001, ata_def −0,00016, p_portero −0,00130; ninguna
  suma y todas bajan o igualan el acierto. (C) Índice con un peso por línea
  (4 líneas + impacto, 5 números) frente al de 1 número: 51,43 % / 0,98959,
  o sea −0,00064 frente al índice (IC95 −0,00190 a +0,00061); solo jugadores
  de campo + impacto −0,00051. Sobre cuotas tal cual, igual: n_med +0,00083
  y n_del +0,00088 solas (las dos con IC95 que excluye el cero), pero junto
  al índice +0,00023 como mucho (n_del, IC95 −0,00032 a +0,00079). Sobre el
  propio sin cuotas, lo mismo (n_del junto al índice +0,00025, IC95 incluye
  el cero). Lectura directa (resultado medio del local, real frente a
  cuotas), 20 % con la línea mejor que el rival: defensa 0,686 / 0,648,
  medio 0,705 / 0,672, delantera 0,725 / 0,681 (±0,033); portero 0,590 /
  0,570 con el mejor y 0,601 / 0,581 con el peor, es decir, nada. Pesos
  aprendidos en la última temporada: delantera +0,045, medio +0,030, defensa
  −0,016, portero +0,006. **No mejora; no entra en el modelo.** La calidad
  del medio y de la delantera es lo que lleva la señal del índice, y la nota
  del portero y de la defensa no dice nada (la nota Sofascore de un defensa
  o un portero depende mucho de cuánto le atacan), pero repartir el peso por
  líneas no gana al índice de un solo número: con 2.700 partidos, 5 pesos se
  aprenden peor que 1. No repetir líneas ni portero con estos datos. Si se
  retoma al acabar la temporada: probar el índice solo con medios y
  delanteros (un número, sin pesos nuevos).

- 2026-12-31 (29ª pasada) · **Probabilidad de que jueguen los titulares y las
  estrellas, y fondo de banquillo** (fútbol fantasy, lo que Paco pidió con sus
  palabras; `tools/banquillo_experimento.py`). Con la misma probabilidad de
  titularidad aprendida del índice de producción, todo anterior al partido y
  local − visitante: `p_tit` (probabilidad media de salir de los 11
  habituales; media 0,70), `p_estr` (la de las 3 estrellas = los 3 habituales
  con más nota Sofascore; media 0,74), `estr_riesgo` (nota de cada estrella
  por encima de la media de los habituales × probabilidad de que no salga),
  `banq` (nota prevista del banquillo: convocados del último partido
  ponderados por la probabilidad de no salir) y `fondo` (banquillo − once
  previsto). Corrección de 1 número sobre base fija, España, 2.715 partidos
  de prueba (2023-24 a 2026-27). Base final 5 ligas 51,64 % / 0,98891; con el
  índice de producción 51,86 % / 0,98779 (+0,00113, IC95 +0,00031 a +0,00195:
  se reproduce otra vez). (A) Cada una sola sobre el final: p_tit 51,82 % /
  0,98991 (−0,00100, IC95 −0,00235 a +0,00039), p_estr 51,42 % / 0,99010
  (−0,00119), estr_riesgo −0,00036, fondo −0,00075, banq 51,45 % / 0,98854
  (+0,00038, IC95 −0,00015 a +0,00091; positiva las 4 temporadas pero baja el
  acierto). (B) Añadidas al índice: p_tit −0,00107, p_estr −0,00119,
  estr_riesgo −0,00043, banq −0,00023, fondo −0,00089; ninguna suma. Sobre
  cuotas tal cual y sobre el propio sin cuotas, lo mismo (banq sola +0,00048
  y +0,00010; junto al índice −0,00023 y −0,00014). Los pesos de p_tit y
  p_estr cambian de signo entre temporadas (−0,07/−0,09 las dos primeras,
  +0,01 después); el de banq es estable (+0,04) porque se parece mucho a la
  nota del once previsto (correlación 0,81): es calidad de plantilla, que ya
  lleva el índice. Lectura directa (resultado medio del local, real frente a
  cuotas), 20 % más alto / más bajo: p_tit 0,625 / 0,597 y 0,578 / 0,572
  (±0,035); p_estr 0,608 / 0,585 y 0,588 / 0,577; banquillo mejor que el del
  rival 0,706 / 0,656 y peor 0,496 / 0,497 (±0,033). **No mejora; no entra en
  el modelo.** Que las estrellas o los habituales tengan más o menos
  probabilidad de salir no dice nada si no se pesa por lo buenos que son, y
  eso es justo lo que ya hace el índice (nota × probabilidad). No repetir
  probabilidad media de titulares/estrellas ni banquillo con la probabilidad
  aprendida; la versión que queda por medir es la misma con la probabilidad
  de futbolfantasy de las fotos horarias (lesiones y sanciones que la
  probabilidad aprendida no ve), cuando haya 8-10 jornadas.

- 2026-12-31 (30ª pasada) · **Dependencia del goleador** (fútbol fantasy, idea
  creativa de Paco; dato nuevo: `tools/eventos.py` → tabla `quiniela_eventos`;
  `tools/goleador_experimento.py`). Bajados de las 3.575 páginas de partido de
  futbolfantasy los eventos de cada jugador (gol, gol de penalti, asistencia,
  amarilla, quinta amarilla de su ciclo, doble amarilla, roja directa, penalti
  cometido/forzado/fallado/parado, tiro al palo, gol en propia meta, error
  garrafal) y los minutos jugados cuando la página los trae (solo el 12 % de
  las filas): 150.471 filas, 31.457 con algún evento, unos 65 minutos de
  descarga. Contraste: goles por jugador + propia meta = marcador real en
  2.066 de 2.072 partidos de Primera; en Segunda 2023-24 y 2024-25 cuadra el
  76 % y el 84 % (faltan goleadores en la web) y desde 2025-26 el 97-99 %. Con
  solo partidos anteriores (olvido 0,97 por partido del equipo) y la misma
  probabilidad de titularidad aprendida del índice de producción, local −
  visitante: `gol_prev` (goles por partido que se esperan de los que van a
  salir = probabilidad × goles por titularidad del jugador, encogido; media
  0,66), `ga_prev` (con goles + asistencias), `gol_falta` (goles del once
  habitual − gol_prev), `dep` (parte de los goles del equipo que marca su
  máximo goleador; media 20 %), `max_riesgo` (dep × probabilidad de que el
  máximo goleador NO salga; sale de inicio el 62 % de las veces) y `riesgo3`
  (lo mismo sumado para los 3 máximos goleadores). Corrección de 1 número
  sobre base fija, España, 2.715 partidos de prueba (2023-24 a 2026-27). Base
  final 5 ligas 51,64 % / 0,98891; con el índice de producción 51,86 % /
  0,98779 (+0,00113, IC95 +0,00031 a +0,00195: se reproduce). (A) Cada una
  sola sobre el final: gol_prev 51,34 % / 0,98895 (−0,00003), ga_prev 51,34 %
  / 0,98855 (+0,00036, IC95 −0,00081 a +0,00151, baja el acierto), gol_falta
  −0,00098 (IC95 −0,00191 a −0,00006), dep −0,00034, max_riesgo 51,53 % /
  0,99003 (−0,00112, IC95 −0,00293 a +0,00065), riesgo3 −0,00065. (B)
  Añadidas al índice: gol_prev −0,00052, ga_prev −0,00016, gol_falta −0,00099,
  dep −0,00035, max_riesgo −0,00112, riesgo3 −0,00070; ninguna suma. Sobre
  cuotas tal cual, ga_prev sola +0,00096 (IC95 −0,00033 a +0,00225) pero baja
  el acierto de 51,97 a 51,64 % y junto al índice se queda en +0,00029; sobre
  el propio sin cuotas ga_prev +0,00057 sola y +0,00004 con el índice; las de
  dependencia, negativas en las tres bases. El peso de max_riesgo y riesgo3
  sale POSITIVO las 4 temporadas (si acaso, al equipo cuyo goleador está en
  duda le va un pelín mejor de lo que dicen las cuotas: lo contrario de la
  idea), y el de dep y gol_falta cambia de signo. Lectura directa (resultado
  medio del local, real frente a cuotas), 20 % más alto / más bajo: gol_prev
  0,752 / 0,710 y 0,424 / 0,441 (±0,033); ga_prev 0,761 / 0,714 y 0,405 /
  0,436; max_riesgo 0,569 / 0,569 y 0,561 / 0,581; riesgo3 0,612 / 0,577 y
  0,575 / 0,576. **No mejora; no entra en el modelo.** El gol que se espera
  de los que salen va en el sentido esperado (las cuotas se quedan 3-4 puntos
  cortas en los extremos) pero es la misma señal que la nota Sofascore del
  once previsto (correlación 0,54-0,58) y al juntarlas no añade nada. Que el
  máximo goleador esté en duda no explica nada del error de las cuotas. No
  repetir dependencia del goleador ni goles previstos con la probabilidad
  aprendida. Pista nueva que deja la tabla: `quiniela_eventos` dice quién está
  SANCIONADO para el partido siguiente (quinta amarilla de su ciclo, doble
  amarilla, roja directa: unas 2.400 sanciones), algo que se sabe seguro
  antes de cerrar la quiniela y que la probabilidad de titularidad aprendida
  hoy no ve. Siguiente prueba: meter «sancionado» en el modelo de titularidad
  (probabilidad 0) y volver a medir el índice de producción. `eventos.py`
  solo baja lo que falta (20 páginas por jornada); añadirlo al paso 2 de la
  rutina.

- **31-12-2026 (31ª pasada), sancionados en el índice de «quién juega»**
  (`tools/sancionados_experimento.py`). Con `quiniela_eventos`: quien vio la
  quinta amarilla de su ciclo, una doble amarilla o una roja directa en el
  partido de liga anterior de su equipo se da por sancionado para el
  siguiente. Comprobación del dato: 2.062 sancionados entre los candidatos a
  titular (1.268 por quinta amarilla, 512 por roja directa, 282 por doble
  amarilla); salieron de titulares el 0,8 % de los de roja, el 2,5 % de los
  de doble amarilla y el 10,6 % de los de quinta amarilla (el 16,7 % en
  2023-24: el rótulo de la web no siempre acierta con el ciclo), frente al
  75,7 % de los no sancionados que venían de ser titulares. La probabilidad
  aprendida les daba de media un 62-72 %, así que el dato es bueno y el
  índice de producción no lo veía. Medido en 2.712 partidos de Primera y
  Segunda (2023-24 a 2026-27; 1.208 con distinta sanción en un equipo que en
  el otro), validación temporal por temporada. Modelo final: base 51,59 % /
  0,98935; con el índice de producción 51,81 % / 0,98822; con el índice
  poniendo a 0 la probabilidad de los sancionados 51,70 % / 0,98825:
  **−0,00002 frente al de producción** (IC95 −0,00023 a +0,00018; por
  temporada −0,0002, −0,0001, +0,0001, +0,0002; solo en los 1.208 partidos
  afectados +0,00004). Sobre las cuotas tal cual +0,00001 y sobre el propio
  sin cuotas −0,00006. Variables sueltas local − visitante (número de
  sancionados, titularidad que se pierde, nota e impacto que se pierden):
  solas de −0,00066 a +0,00016 sobre el final y, añadidas al índice, de
  −0,00068 a +0,00008, todas con el cero dentro del margen o peores. El signo
  sí es el esperado (peso negativo 3 de 4 temporadas: al equipo con más
  sancionados le va algo peor de lo que dicen las cuotas) y la lectura
  directa apunta lo mismo sin distinguirse del azar: cuando el visitante
  pierde por sanción 0,7 titulares más que el local, el local saca 0,643
  frente a 0,597 de las cuotas (n=366, ±0,042); al revés, 0,553 frente a
  0,565 (n=358, ±0,043). **No mejora; no entra en el modelo.** Las cuotas de
  cierre ya llevan dentro las sanciones (se conocen días antes) y un
  sancionado mueve el índice demasiado poco. No repetir con cuotas de
  cierre. Lo único que queda de esta pista: comprobarlo frente al % APU de
  la quiniela (que se fija antes) cuando haya más jornadas reales, y dar las
  sanciones como dato visible en la app.

- 2026-12-31 (32ª pasada) · **Movimiento de la cuota como señal de noticia**
  (idea pendiente; `tools/movimiento_experimento.py`). No tenemos aún fotos
  horarias propias de la cuota, pero football-data trae dos fotos de cada
  partido desde 2019-20: la cuota media de días antes y la de cierre. Pregunta:
  ¿el movimiento entre las dos dice algo que no esté ya en la última cuota (el
  mercado se queda corto o se pasa)? 14.909 partidos de las 5 ligas, medido en
  10.954 (2021-22 a 2026-27), validación temporal por temporada. Cierre
  recalibrado (referencia) 51,28 % / 0,99394; cierre + movimiento 51,11 % /
  0,99411 (**−0,00017**, IC95 −0,00079 a +0,00044; por temporada +0,0008,
  −0,0010, −0,0003, +0,0007, −0,0008, −0,0010); añadiendo además los
  movimientos grandes 51,15 % / 0,99426 (−0,00032); cierre + desacuerdo entre
  casas (mejor cuota frente a la media) 51,35 % / 0,99385 (+0,00009, IC95
  −0,00042 a +0,00066). La cuota de días antes sola: 50,97 % / 0,99625, es
  decir, el cierre vale +0,0023 (lo ya visto el 29-12). En los 3.413
  movimientos grandes el cierre da un 42,8 % al signo hacia el que se movió y
  sale el 43,7 % (antes le daban 38,9 %): el mercado ajusta bien, ni se pasa
  ni se queda corto de forma aprovechable. El peso del movimiento 1-2 sale
  casi cero y cambia de signo según la temporada. **No mejora; no entra en el
  modelo.** Lectura: lo que vale es tener la cuota más reciente posible, no
  la dirección en que se ha movido. No repetir con football-data. Para poder
  medirlo con la quiniela de verdad (el % APU se fija antes y puede quedarse
  viejo) se crea la tabla `quiniela_cuotas` y `tools/cuotas.py`: una foto por
  pasada del % APU y del % LAE de la próxima jornada (primera foto el 31-12).
  Limitación: quiniela15 da el APU en puntos enteros. Mirar cuando haya 8-10
  jornadas guardadas si el APU de la última foto acierta más que el de la
  primera y cuánto se mueve.

- 2026-12-31 (33ª pasada) · **Disciplina y penaltis del once previsto**
  (fútbol fantasy, con `quiniela_eventos`; `tools/disciplina_experimento.py`).
  Idea: lo que hace cada jugador además de marcar (tarjetas, expulsiones,
  penaltis, errores, tiros al palo) y que cambia según quién salga. Con solo
  partidos anteriores (olvido 0,985 por partido del equipo, encogido hacia la
  media de la liga con 15 partidos) y la misma probabilidad de titularidad
  aprendida del índice de producción, por equipo = suma de probabilidad ×
  frecuencia del jugador por titularidad; variables local − visitante:
  `ama_prev` (amarillas esperadas; media 1,85 por equipo y partido),
  `roja_prev` (doble amarilla + roja directa; 0,10), `pen_prev` (penaltis
  forzados − cometidos), `err_prev` (errores garrafales en gol en contra;
  0,09), `palo_prev` (tiros al palo; 0,21) y `roja_falta` (expulsiones del
  once habitual − las del previsto). Corrección de 1 número sobre base fija,
  España, 2.715 partidos de prueba (2023-24 a 2026-27). Base final 51,64 % /
  0,98891; con el índice de producción 51,86 % / 0,98779. Cada variable sola
  sobre el final: ama_prev −0,00023, roja_prev −0,00040, pen_prev −0,00017,
  err_prev −0,00002, roja_falta +0,00017 (IC95 −0,00026 a +0,00061),
  palo_prev +0,00055 (IC95 −0,00144 a +0,00239; por temporada −0,0007,
  +0,0019, −0,0003, +0,0018). Añadidas al índice de producción (que es lo que
  cuenta): ama_prev −0,00024, roja_prev −0,00027 (y baja el acierto a
  51,45 %), pen_prev −0,00031, err_prev −0,00010, roja_falta +0,00014,
  palo_prev +0,00015 (IC95 −0,00167 a +0,00197; acierto 51,82 %, algo por
  debajo del 51,86 % del índice). Sobre cuotas tal cual y sobre el propio sin
  cuotas, lo mismo: solo palo_prev sale positivo (+0,00090 y +0,00159) y
  siempre con el cero muy dentro del margen. Los pesos de tarjetas, rojas y
  penaltis cambian de signo entre temporadas; el de los tiros al palo es
  positivo las 4 (+0,03 a +0,08) pero se parece a la nota del once
  (correlación 0,37) y dos de las cuatro temporadas resta. Lectura directa
  (resultado medio del local, real frente a cuotas), 20 % más alto / más
  bajo: palo_prev 0,680 / 0,653 y 0,478 / 0,503 (±0,035); pen_prev 0,663 /
  0,646 y 0,492 / 0,510; roja_prev 0,592 / 0,564 y 0,636 / 0,603 (sin
  dirección); ama_prev 0,524 / 0,535 y 0,617 / 0,627. **No mejora; no entra
  en el modelo.** Que un once sea más o menos tarjetero, más expulsable o más
  de penaltis no dice nada que no esté ya en las cuotas. Único resto: los
  tiros al palo del once previsto (ocasiones claras que el marcador no
  recoge) apuntan en la dirección esperada sin distinguirse del azar; volver
  a mirarlo al acabar 2026-27 y, mejor, con xG por jugador si aparece una
  fuente. No repetir tarjetas, rojas, penaltis ni errores.

- 2026-12-31 (34ª pasada) · **Nota de cada jugador corregida por rival, por
  resultado y relativa a sus compañeros** (fútbol fantasy;
  `tools/rival_experimento.py`). Idea: la nota Sofascore que alimenta el
  índice de «quién juega» depende de contra quién se jugó y de cómo quedó el
  equipo (la nota media de un equipo sube 0,71 por punto de resultado esperado
  y 0,43 por punto de resultado real), así que podría medir mal al jugador.
  Tres notas «limpias», con solo partidos anteriores y las pendientes
  calculadas sobre la marcha: `riv` (se resta la facilidad del rival según el
  Elo), `res` (se resta el marcador) y `rel` (nota menos la media de su equipo
  en ese partido). Por equipo, probabilidad de titularidad prevista × nota
  limpia, local − visitante. Corrección de 1 número sobre base fija, España,
  2.715 partidos de prueba (2023-24 a 2026-27). Base final 51,64 % / 0,98891;
  índice de producción 51,86 % / 0,98779 (+0,00113). A) Índice con la nota
  limpia en vez de la normal: riv 51,64 % / 0,98842 (frente al índice
  −0,00064, IC95 −0,00108 a −0,00020), res 51,71 % / 0,98818 (−0,00039, IC95
  −0,00078 a −0,00003), rel 51,60 % / 0,98833 (−0,00054, IC95 −0,00113 a
  +0,00003); las tres peor que el índice en las 4 temporadas. B) Nota limpia
  añadida al índice: riv −0,00012, res −0,00000, rel −0,00006 (y bajan el
  acierto a 51,8 %). Sueltas sobre el final: riv +0,00007, res +0,00048 (IC95
  +0,00019 a +0,00077), rel +0,00013. Sobre cuotas tal cual, lo mismo (A:
  −0,00090, −0,00046, −0,00059; B: ≈ 0). Solo sobre el propio sin cuotas la
  nota relativa a los compañeros suma: índice + rel 1,00350 frente a 1,00462
  (+0,00112, IC95 +0,00042 a +0,00187), pero esa ganancia desaparece en cuanto
  entran las cuotas. **No mejora; no entra en el modelo.** Lectura: «limpiar»
  la nota le quita información en vez de ruido; lo que el rival y el marcador
  meten en la nota es nivel de equipo que al índice le viene bien, y quién es
  mejor que sus compañeros (correlación 0,46 con la nota normal) no dice nada
  que no sepan ya las cuotas. No repetir ninguna de las tres.

- 2026-12-31 (35ª pasada) · **Racha de forma de los jugadores del once
  previsto** (fútbol fantasy; `tools/forma_experimento.py`). El índice de
  «quién juega» usa la nota Sofascore con memoria larga (cada partido pesa
  0,95 del anterior). Pregunta: ¿importa cómo viene el jugador en sus últimos
  partidos (en racha o en bache) o solo su nivel de siempre? Con solo partidos
  anteriores, cuatro notas: `rap` (memoria corta, peso 0,70: mandan los 3
  últimos), `med` (0,85), `lar` (sin olvido) y `mom` (racha = nota corta menos
  nota de producción). Por equipo, probabilidad de titularidad prevista ×
  nota, local − visitante. Corrección de 1 número sobre base fija, España,
  2.715 partidos de prueba (2023-24 a 2026-27). Base final 51,64 % / 0,98891;
  índice de producción 51,86 % / 0,98779 (+0,00113). A) Índice con otra
  memoria en vez de la de producción: rap 51,68 % / 0,98836 (frente al índice
  −0,00058, IC95 −0,00095 a −0,00018; peor las 4 temporadas), med 51,90 % /
  0,98801 (−0,00022, IC95 −0,00040 a −0,00002; peor las 4), lar 51,82 % /
  0,98776 (+0,00002, IC95 −0,00023 a +0,00028; empate). B) Añadidas al índice:
  rap −0,00035, med −0,00035, lar −0,00031, mom +0,00006 (IC95 −0,00049 a
  +0,00061) y baja el acierto a 51,68 %. Sueltas sobre el final: rap +0,00001,
  med +0,00035, lar +0,00063, mom +0,00080 (IC95 +0,00025 a +0,00132) con peso
  negativo las 4 temporadas, pero la racha suelta es casi el nivel largo
  cambiado de signo (correlación −0,82 con la nota de producción), no una
  señal nueva. Sobre cuotas tal cual, lo mismo (A: −0,00066, −0,00024,
  −0,00006; B: mom +0,00014, IC95 −0,00041 a +0,00073). Sobre el propio sin
  cuotas todas restan (B: −0,00029 a −0,00115). **No mejora; no entra en el
  modelo.** Lectura: cuanto más corta la memoria, peor; la racha de 3 partidos
  de un jugador es ruido y lo que cuenta es su nivel de fondo. El olvido de
  0,95 de producción ya está en el llano (da igual 0,95 que no olvidar), así
  que tampoco hay nada que afinar ahí. No repetir.

- 2026-12-31 (36ª pasada) · **Afinar la probabilidad de titularidad de cada
  jugador** (fútbol fantasy; `tools/titularidad_experimento.py`). El índice de
  «quién juega» multiplica la nota de cada jugador por su probabilidad de
  salir de titular, y esa probabilidad sale de una logística con solo 5
  variables. Pregunta: si se predice mejor quién sale, ¿mejora el índice?
  Variables nuevas por jugador, todas de partidos anteriores: fracción de
  titularidades en los 3 últimos, titular hace tres partidos, fracción con
  memoria larga (0,9 por partido), fracción de los 8 últimos convocado,
  titularidades seguidas, partidos seguidos fuera de la convocatoria, nota
  Sofascore, equipo con 4 días o menos de descanso (y cruzado con titular en
  el último: rotación) y portero (y cruzado con titular en el último). Tres
  modelos: «base» (producción), «amp» (logística con todas) y «gb» (gradient
  boosting con todas). (1) Predicción de titularidad, 159.209 jugador-partido
  de prueba (2022-23 a 2026-27): base AUC 0,8508 / log loss 0,4759 / los 11
  más probables aciertan el 74,1 % de los titulares; amp 0,8621 / 0,4578 /
  75,1 %; gb 0,8652 / 0,4526 / 75,2 %. Mejora en las 5 temporadas. Lo que más
  pesa: memoria larga (+2,5), llevar partidos fuera de la convocatoria (−2,8),
  portero titular (+2,0 si salió en el último) y la rotación con poco
  descanso (−1,1 para el que jugó el último). (2) Índice de «quién juega» con
  cada probabilidad, corrección de 1 número sobre base fija, España, 2.715
  partidos (2023-24 a 2026-27). Base final 51,64 % / 0,98891; índice de
  producción 51,86 % / 0,98779 (+0,00113). Con amp 51,97 % / 0,98774: frente
  al índice **+0,00004** (IC95 −0,00011 a +0,00020; por temporada −0,0000
  −0,0000 −0,0000 +0,0004). Con gb 52,01 % / 0,98776: **+0,00003** (IC95
  −0,00021 a +0,00026). Sobre cuotas tal cual: amp +0,00007 (IC95 −0,00011 a
  +0,00024), gb +0,00003. Sobre el propio sin cuotas: amp +0,00005, gb
  +0,00004. **No mejora (muy lejos del listón de 0,0005); no entra en el
  modelo.** Lectura: se predice bastante mejor quién sale (un punto más de
  titulares acertados), pero el índice por partido casi no cambia
  (correlación 0,995-0,998 con el de producción): lo que mueve el índice es
  la calidad de la plantilla disponible, no afinar quién de los dudosos sale.
  Coincide con la 27ª pasada (el once real solo añadía un 20 % al previsto).
  Queda como única vía la probabilidad de futbolfantasy de las fotos, que
  lleva información que el historial no tiene (lesiones, sanciones, ruedas de
  prensa), cuando haya 8-10 jornadas guardadas. No repetir con historial.

- 2026-12-31 (37ª pasada) · **¿«Quién juega» mueve el empate?** (fútbol
  fantasy; `tools/equilibrio_experimento.py`). El índice de producción solo
  inclina el partido hacia el 1 o hacia el 2. Pregunta: ¿cómo llegan los dos
  equipos a la vez dice algo de la X? Variables simétricas con el once
  previsto y solo partidos anteriores: `gap` (valor absoluto del índice:
  cuánto de desigual llegan), `baj_tot` (impacto previsto ausente del local
  más el del visitante), `baj_min` (la menor de las dos bajas: los dos
  mermados a la vez), `nota_tot` (nota prevista de los dos onces sumada) e
  `inc_tot` (incertidumbre de los dos onces: 11 menos la suma de las 11
  probabilidades de titularidad más altas). Corrección sobre base fija:
  primero el índice (1↔2) y después 1 número sobre la X por variable.
  España, 2.715 partidos de prueba (2023-24 a 2026-27). Base final 51,64 % /
  0,98891; índice de producción 51,86 % / 0,98779 (+0,00113). Frente al
  índice: gap 51,97 % / 0,98760, **+0,00019** (IC95 −0,00082 a +0,00115; por
  temporada −0,0005 +0,0003 +0,0014 −0,0014); baj_tot −0,00018 (IC95 −0,00217
  a +0,00179); baj_min −0,00051; inc_tot −0,00364 (peor 3 de 4 temporadas);
  nota_tot −0,02830, pero ese número no vale: la nota acumulada crece el
  primer año de datos y la primera temporada de prueba se hunde (−0,112) por
  ese arranque; en las otras tres da −0,0005 +0,0001 +0,0003, o sea nada. Las
  cinco juntas −0,02044. Sobre cuotas tal cual y sobre el propio sin cuotas,
  lo mismo (gap +0,00014 y +0,00017, el resto negativo). Por tercios, los
  empates reales se parecen a la X del final en todas (diferencias de 1-2
  puntos con ±3 de margen); lo más llamativo, partidos de más nivel sumado
  25,7 % previsto frente a 23,2 % real, no se sostiene al validarlo. **No
  mejora; no entra en el modelo.** Lectura: que los dos equipos lleguen con
  bajas o con el once en duda no hace más probable el empate de lo que ya
  dicen las cuotas; «quién juega» solo sirve para inclinar hacia un lado. No
  repetir variables simétricas sobre la X con el historial.

- 2026-12-31 (38ª pasada) · **¿Cuándo importa más «quién juega»?** (fútbol
  fantasy; `tools/cuando_experimento.py`). El índice de producción inclina el
  1↔2 con un único peso para todos los partidos. Pregunta: ¿debería pesar
  distinto según el contexto? Un número más por moderador (peso = w0 +
  w1·moderador, tipificado con solo partidos anteriores): `liga` (Primera
  frente a Segunda), `avance` (fracción de temporada jugada), `igual`
  (partido igualado según el modelo final), `inc_tot` (incertidumbre de los
  dos onces previstos) y `grande` (valor absoluto del índice: ¿solo cuentan
  las diferencias grandes?). Corrección sobre base fija, España, 2.715
  partidos de prueba (2023-24 a 2026-27). Base final 51,64 % / 0,98891;
  índice de producción 51,86 % / 0,98779 (+0,00113). Frente al índice: liga
  52,04 % / 0,98848, **−0,00070** (IC95 −0,00165 a +0,00024; el peso cambia
  de signo entre temporadas: +0,050 −0,015 −0,024); avance −0,00024 (IC95
  −0,00117 a +0,00062); igual −0,00065; inc_tot −0,00035; grande
  **+0,00006** (IC95 −0,00038 a +0,00049); los cinco juntos −0,00272. Sobre
  cuotas tal cual y sobre el propio sin cuotas, lo mismo (grande +0,00007 y
  +0,00002, el resto negativo). **No mejora; no entra en el modelo.** Dato
  descriptivo que conviene saber (no validado como regla): en esos 2.715
  partidos, toda la mejora del índice viene de Segunda (+0,00219 en 1.407
  partidos) y en Primera es nula (−0,00002 en 1.308); también se concentra
  en los partidos con el índice grande (+0,00219 frente a +0,00007) y con
  los onces más inciertos (+0,00195 frente a +0,00030). Pero al intentar
  aprender un peso distinto por liga con temporadas anteriores sale peor,
  porque la diferencia entre ligas no es estable de un año a otro. Lectura:
  en Primera las cuotas ya recogen quién juega; donde queda algo es en
  Segunda, que el mercado sigue menos. No repetir moderadores del peso con
  el historial; revisar Primera frente a Segunda al acabar 2026-27.

- 2026-12-31 (39ª pasada) · **¿Pesa más cómo llega el local o el visitante?**
  (fútbol fantasy; `tools/lados_experimento.py`). El índice de producción es
  local − visitante con un único peso: da por hecho que un once local
  mermado y un once visitante mermado mueven el 1↔2 lo mismo. Se parte el
  índice por lados (valor de un lado = z(nota prevista del once) − z(impacto
  previsto ausente)) y se añade sobre el índice un número más en la dirección
  1↔2: `suma` (valor del local + valor del visitante, que equivale a dar un
  peso distinto a cada lado), `nota_h`, `nota_a` (solo la nota prevista de un
  lado), `baj_h`, `baj_a` (solo las bajas previstas de un lado). Corrección
  sobre base fija, España, 2.715 partidos de prueba (2023-24 a 2026-27). Base
  final 51,64 % / 0,98891; índice de producción 51,86 % / 0,98779 (+0,00113).
  Frente al índice: suma 52,04 % / 0,98805, **−0,00026** (IC95 −0,00090 a
  +0,00038; por temporada −0,0007 −0,0002 −0,0002 +0,0000); nota_a −0,00008
  (IC95 −0,00072 a +0,00054); baj_a **+0,00003** (IC95 −0,00075 a +0,00086;
  el peso cambia de signo: +0,002 +0,008 −0,043 −0,050); baj_h −0,00117 (IC95
  −0,00198 a −0,00039; peso −0,045 +0,042 −0,012 −0,026); nota_h −0,00370,
  pero casi todo es la primera temporada de prueba (−0,0147), donde la nota
  acumulada de un solo lado aún está arrancando (el mismo artefacto visto en
  la 37ª pasada); en las otras tres da +0,0000 −0,0001 +0,0002, o sea nada.
  Los cuatro lados juntos −0,00354. Sobre cuotas tal cual y sobre el propio
  sin cuotas, lo mismo (suma −0,00013 y −0,00010; baj_a +0,00002 y −0,00002;
  el resto negativo). **No mejora; no entra en el modelo.** Lectura: no hay
  indicio de que las bajas de un lado pesen más que las del otro; la
  diferencia local − visitante con un solo peso ya recoge lo que hay. No
  repetir pesos por lado con el historial.

- 2026-12-31 (40ª pasada) · **Valor de mercado fantasy de los jugadores**
  (fútbol fantasy; dato nuevo: `tools/mercado.py` → tabla nueva
  `quiniela_mercado`; `tools/mercado_experimento.py`). Fuente nueva: la página
  `futbolfantasy.com/analytics/laliga-fantasy/mercado/detalle/<id>` trae el
  valor de mercado diario de cada jugador en LaLiga Fantasy (temporada en
  curso y la anterior, desde el 1 de julio) y sus lesiones con fecha de inicio
  y fin. El valor lo mueve la gente que ficha y vende en el juego: reacciona
  en horas a lesiones, suplencias y rachas. Bajados los 973 jugadores que
  salen en `quiniela_onces` de Primera en 2025-26 y 2026-27 (5 minutos); 642
  tienen valores (el resto no está en el juego: canteranos y jugadores que se
  fueron); cobertura del 80 % en los 11 más probables de cada equipo. Solo
  Primera (LaLiga Fantasy no tiene Segunda). Siempre con el valor del día
  anterior al partido. Variables local − visitante: `val_prev` (log del valor
  esperado del once previsto = valor × probabilidad de titularidad aprendida),
  `val_plant` (log del valor de los 11 candidatos más caros), `val_tend`
  (subida o bajada del valor del once previsto en los 7 días previos, como
  señal de noticia) y `val_once` (log del valor del once real, techo).
  Corrección de 1 número en la dirección 1↔2. Como solo hay dos temporadas, la
  validación es hacia delante por bloques de 40 partidos (peso aprendido solo
  con partidos anteriores) tras los 150 primeros: 291 partidos de prueba de
  Primera (119 de 2025-26 y 172 de 2026-27). Sobre el final (56,01 % /
  0,93503): val_prev 56,01 % / 0,93473, **+0,00029** (IC95 −0,00083 a
  +0,00144; por temporada −0,00054 y +0,00087; el peso cambia de signo, de
  −0,028 a +0,029); val_plant +0,00024 (IC95 −0,00081 a +0,00122); val_once
  +0,00039 (IC95 −0,00169 a +0,00231; baja el acierto a 55,67 %); val_tend
  **−0,00249** (IC95 −0,00561 a +0,00074; negativa en las dos temporadas).
  Sobre el final con el índice de producción (55,67 % / 0,93496): val_prev
  −0,00022, val_plant −0,00020, val_once −0,00029, val_tend −0,00225; todo
  resta. Sobre cuotas tal cual (0,93705): val_prev +0,00101 (IC95 −0,00092 a
  +0,00284), val_once +0,00148 (IC95 −0,00179 a +0,00454), toda la ganancia
  en 2026-27 (+0,0023 y +0,0030) y negativa en 2025-26. Sobre el propio sin
  cuotas: −0,0008 a +0,0001. **No mejora; no entra en el modelo.** Lectura: el
  valor de mercado es casi lo mismo que ya se sabe (correlación 0,83 con el
  Elo y 0,75 con la nota prevista del once) y su movimiento de la última
  semana no anticipa nada: la gente del juego reacciona a lo que ya pasó. Con
  291 partidos los márgenes son anchos (±0,001 a ±0,003), así que tampoco se
  puede descartar un efecto pequeño. Dato descriptivo (no validado): en esta
  muestra de solo Primera el índice de producción no aporta (0,93503 →
  0,93496), en línea con lo visto en la 38ª pasada (su ganancia viene de
  Segunda). Qué queda: `quiniela_mercado` guarda también las lesiones con
  fecha de dos temporadas (sin usar todavía: sirven para medir «titular que
  vuelve de lesión» y «días de baja acumulados del once»); repetir el valor
  de mercado al acabar 2026-27 con las dos temporadas enteras. `mercado.py`
  no va en la rutina horaria (vuelve a bajar las 973 páginas): lanzarlo a
  mano cuando haga falta.

- 2026-12-31 (41ª pasada, rutina id 43) · **Historial de lesiones con fecha**
  (la pista que quedaba de `quiniela_mercado`; `tools/lesiones_experimento.py`).
  futbolfantasy guarda por jugador de Primera el inicio y el fin de cada
  lesión de 2025-26 y 2026-27: 1.974 lesiones de 447 jugadores (las más
  frecuentes, «trabajo al margen» 346 y «molestias sin determinar» 263). Para
  cada partido se usa solo lo sabido el día anterior (lesión abierta; la fecha
  de fin futura no se mira). El dato es bueno: de 28.640 candidatos-partido,
  2.488 (8,7 %) estaban lesionados el día antes y solo salieron de titulares
  el 16,6 %, cuando la probabilidad aprendida del historial les daba un
  33,5 % (los sanos: 44,2 % real frente a 43,1 % previsto). Media de 2,25
  lesionados por equipo y partido. Variables local − visitante: índice de
  producción recalculado con probabilidad 0 para los lesionados; prob. ×
  impacto de los lesionados; suma de prob. de los lesionados; número de
  lesionados; titulares que vuelven de una baja de 21 días o más en los
  últimos 14 días; días de baja acumulados en 60 días. Validación hacia
  delante por bloques de 40 partidos tras los 150 primeros: 402 partidos de
  prueba de Primera (230 de 2025-26 y 172 de 2026-27). Índice sin lesionados
  frente al índice de hoy, mismo procedimiento: 0,95205 frente a 0,95194,
  **−0,00011** (IC95 −0,00187 a +0,00169) y baja el acierto de 54,98 % a
  54,23 %. Sobre el final con el índice de producción (54,48 % / 0,94882):
  prob. × impacto −0,00279 (IC95 −0,00906 a +0,00297), suma de prob.
  −0,00307, número de lesionados −0,00402, vueltas de baja larga −0,00068
  (IC95 −0,00250 a +0,00099), días de baja −0,00238. Sobre el final sin
  índice y sobre las cuotas tal cual, lo mismo: todas restan (−0,0003 a
  −0,0041) y en las dos temporadas. **No mejora; no entra en el modelo.**
  Lectura: igual que con los sancionados (31ª pasada), saber quién está
  lesionado sí mejora la predicción de quién sale, pero la cuota de cierre ya
  lo lleva dentro; además los equipos con más lesionados apuntados son los
  grandes (correlación 0,45 con el Elo: se informa más de ellos), así que la
  variable mete ruido. Dato descriptivo (no validado, y en contra del modelo
  actual): en esta muestra de solo Primera, con el peso aprendido por
  bloques, el índice de producción resta (0,94843 → 0,95194, IC95 −0,0065 a
  −0,0008); coincide con lo visto en las pasadas 38ª y 40ª (su ganancia viene
  de Segunda) y refuerza que hay que revisar Primera frente a Segunda al
  acabar 2026-27. Límites: solo dos temporadas y solo Primera; las lesiones
  de 2025-26 solo están para jugadores que siguen en el juego en 2026-27. No
  repetir contra la cuota de cierre; solo tendría sentido contra el % APU de
  la quiniela (se fija antes) cuando haya más jornadas reales.

- 2026-12-31 (42ª pasada apuntada, rutina 44) · **Copa del Rey entre semana**
  (lo que faltaba del pendiente 1c; `tools/copa_experimento.py`). Las fuentes
  de fútbol fantasy con historial están agotadas (ver 41ª), así que se cierra
  el otro encargo de Paco que quedaba abierto. Dato nuevo: calendario de la
  Copa de 2017-18 a 2026-27 sacado de las fichas de partido de Wikipedia en
  inglés («<año>–<año> Copa del Rey», `action=raw`): 1.238 partidos con fecha
  y equipos (futbolfantasy tiene calendario de Copa, pero sin fechas y solo
  con enlaces de partido desde 2025-26). Variables local − visitante en los
  partidos de Primera y Segunda: `copa_antes` (jugó Copa en los 4 días
  anteriores), `copa_fuera` (y fue fuera), `copa_despues` (la juega en los 4
  días siguientes), `semana_antes` (Copa o Europa en los 4 días anteriores) y
  `descanso_c` (días desde el último partido de liga, Copa o Europa, tope 10).
  Corrección de 1 o 2 números sobre base fija, temporada a temporada: 7.096
  partidos españoles de prueba (2018-19 a 2026-27), 1.072 con algún equipo
  con Copa a 4 días o menos. Base final 5 ligas 49,62 % / 1,00773; cuotas tal
  cual 49,73 % / 1,00857; propio 48,53 % / 1,02135. Sobre el final, 1 número:
  copa_antes −0,00016 (IC95 −0,00066 a +0,00031), copa_fuera −0,00043,
  copa_despues +0,00003 (IC95 −0,00035 a +0,00042), semana_antes +0,00008
  (IC95 −0,00062 a +0,00083; baja el acierto a 49,45 %), descanso_c +0,00003
  (IC95 −0,00017 a +0,00024); con 2 números, de −0,00047 a +0,00008. Sobre
  cuotas tal cual lo mejor es semana_antes +0,00019 (IC95 −0,00064 a
  +0,00098) y descanso_c +0,00012; sobre el propio sin cuotas todas ≈ 0 o
  negativas. **No mejora; no entra en el modelo.** Lectura directa (no
  validada): el local que viene de jugar entre semana (Copa o Europa) y su
  rival no, gana el 60,2 % frente al 53,0 % que le dan las cuotas (n=392,
  ±4,8); solo con Copa, 56,3 % frente a 47,0 % (n=190, ±7,1). El visitante en
  la misma situación rinde lo que dicen las cuotas (38,8 % frente a 38,1 %,
  n=369). Es decir, al revés de lo esperado (no hay cansancio; si acaso las
  casas castigan de más al local que jugó entre semana), pero al aprender el
  peso con temporadas anteriores la ganancia se queda en +0,0001 a +0,0002 y
  el intervalo incluye el cero de sobra: 392 partidos en 9 temporadas es poca
  muestra y con 40 y pico pruebas hechas una diferencia así sale por azar.
  Límites: no distingue si el equipo rotó en Copa ni si hubo prórroga; faltan
  los filiales (no juegan Copa). Con esto el pendiente 1c queda cerrado (Europa
  y Copa). No repetir; como mucho, volver a mirar el «local que jugó entre
  semana» al acabar 2026-27.

- 2026-12-31 (rutina id 45) · **Elo propio para los partidos europeos de la quiniela**
  (pendiente 7; `tools/europaelo_experimento.py`). Elo solo con partidos de
  Champions, Europa League y Conference (fixturedownload.com, 3.078 partidos
  desde 2017-18, 224 equipos), siempre con los partidos anteriores. Cruce con
  las jornadas reales por marcador y parecido del nombre: 128 partidos con % APU
  (44 de 2025-26 para aprender el peso, 84 de 2026-27 para medir; 42 filas de
  esas jornadas sin cruzar: selecciones, femenino, previas y nombres que no
  casan). Base, APU^1,10 en 2026-27: acierto 59,52 %, log loss 0,91048.
  Elo añadido con un peso (K=30): 0,91032, mejora +0,00016 (IC95 −0,0140 a
  +0,0131), acierto igual; con K=20 +0,00010, K=40 −0,0004, con regresión entre
  temporadas −0,0031, con más ventaja de campo −0,0010. Discrepancia Elo − cuota:
  de −0,0052 a +0,0005. El Elo solo, sin cuotas: 55,95 % y 0,94418, claramente
  peor que las casas; correlación del Elo con la cuota 0,87. **No mejora, no
  entra.** Con 84 partidos de prueba el intervalo es enorme: solo se habría visto
  un efecto muy grande, y no lo hay. No repetir hasta acabar 2026-27 (habrá el
  doble de partidos); para selecciones no hay datos cruzados.

- 2026-12-31 (rutina id 46) · **¿Llega el once mejor o peor que su once habitual?**
  (fútbol fantasy; `tools/habitual_experimento.py`). El índice de «quién juega»
  usa el NIVEL de la nota prevista del once. Aquí se mide el DESVÍO: nota
  prevista del once de hoy menos la media de la nota prevista del mismo equipo
  en sus 6 partidos anteriores (d6), en los 12 anteriores (d12) o en lo que
  lleva de temporada (dt); variable = desvío local − desvío visitante, siempre
  con información anterior al partido. 2.674 partidos de Primera y Segunda con
  todo, 2.373 de prueba (2023-24 a 2026-27). Base (modelo final): 52,38 % /
  0,98145; con el índice de producción 52,80 % / 0,98011 (+0,00135, IC95
  +0,0002 a +0,0026). Sumado al índice: d6 −0,00013 (IC95 −0,0010 a +0,0007),
  d12 −0,00013, dt −0,00022; el peso sale negativo en las 4 temporadas pero
  pequeño. Poniendo el desvío EN LUGAR del nivel dentro del índice: 0,98162 /
  0,98159 / 0,98152, es decir, se pierde TODA la ganancia del índice (−0,0014 a
  −0,0015 frente al índice, IC95 sin el cero). Sobre las cuotas tal cual y sobre
  el modelo propio, lo mismo. **No mejora, no entra.** Lectura sin maquillar:
  la correlación entre nivel y desvío es 0,05-0,08, y lo que aporta el índice
  es el nivel (qué plantilla tiene mejores notas, algo que las cuotas recogen
  un poco corto), no la noticia de que hoy el once sea mejor o peor que el de
  costumbre. Con el once previsto a partir del historial, «faltan titulares hoy»
  no mueve el pronóstico de forma medible; solo queda probarlo con la
  probabilidad de la foto de futbolfantasy cuando haya 8-10 jornadas. No repetir
  con el historial.

- 2026-12-31 (rutina id 47) · **Elegir columnas con el valor esperado de TODAS
  las categorías** (pendiente 6; `tools/categorias_experimento.py`; no es
  fútbol fantasy: de eso no queda nada por probar con el histórico hasta tener
  8-10 jornadas de fotos). Las «columnas de valor» de la app se eligen solo con
  el valor esperado del 14. Pregunta: ¿se cobra más eligiéndolas con lo que se
  espera cobrar también de 13, 12, 11 y 10? Cálculo exacto para las 3^14
  columnas: probabilidad de tener exactamente k aciertos (cuotas) × bolsa de la
  categoría entre los acertantes esperados si sale ese resultado (% LAE).
  Medido con premios reales en 95 jornadas con los 14 partidos cubiertos
  (2024-25 a 2026-27). Euros cobrados por euro jugado con 16 / 64 / 256 / 1.024
  columnas: más probables 0,31 / 0,29 / 0,47 / 0,45; valor del 14 (producción)
  0,77 / 1,37 / 0,73 / 0,67; **valor de todas las categorías 0,26 / 0,24 / 0,31
  / 0,35**; valor solo de 13 a 10: 0,11 / 0,19 / 0,14 / 0,21. Diferencia todas
  − producción: −0,51 (IC95 −1,23 a −0,00), −1,13 (−2,72 a −0,18), −0,42
  (−0,94 a −0,08), −0,32 (−0,50 a −0,16); pierde en 17-49 jornadas y gana en
  1-5. Jornadas con premio: 6 / 13 / 20 / 31 frente a 18 / 27 / 34 / 54 de
  producción. Sin la mejor jornada de cada una: 0,13 / 0,12 / 0,20 / 0,22
  frente a 0,39 / 0,63 / 0,48 / 0,54. **No mejora; no entra en la app.**
  Lectura sin maquillar: sobre el papel el valor total prometía más (2,3-2,8 €
  por euro según el modelo frente a 1,75-2,2 del 14), y la realidad devuelve
  0,24-0,35. Cuanto más se exprime la diferencia entre cuotas y apostantes,
  más se eligen columnas donde las cuotas están equivocadas, no donde la gente
  lo está (solo el 18 % del valor «esperado» de esas columnas venía del 14 y
  las dos listas solo comparten el 20 % de las columnas). El propio valor del
  14 también promete 1,75-2,2 y devuelve 0,67-1,37 con intervalos que incluyen
  perder casi todo; ningún 14 en 95 jornadas con columnas de valor. El valor
  esperado «según el modelo» de la app está inflado y no debe leerse como
  retorno real. No repetir; queda de la pendiente 6 solo la parte de boletos
  reducidos que se puedan sellar a mano.

- 2027-01-01 (rutina id 49) · **Boletos que se sellan a mano: múltiples y
  reducidas frente a las columnas sueltas de valor** (lo que quedaba de la
  pendiente 6; `tools/reducidos_experimento.py`; no usa Supabase, que sigue
  bloqueado por tráfico (402), así que no se podía probar nada de fútbol
  fantasy ni reconstruir `data.json`). Pregunta: con el mismo dinero, ¿se cobra
  lo mismo o más con un solo boleto (dobles/triples) que con n columnas sueltas
  selladas una a una? Probado: múltiple con d dobles elegido para que la suma
  del valor del 14 de sus columnas sea máxima («de valor»), el múltiple de toda
  la vida (dobles donde más sube la probabilidad del 14, «clásico») y las
  reducidas al 13 de 4 triples (9 columnas) y 7 dobles (16 columnas; códigos de
  Hamming, equivalentes a la tabla oficial salvo el orden, sin cotejar casilla
  a casilla). Premios reales, 94 jornadas con los 14 partidos cubiertos
  (2024-25 a 2026-27). Euros cobrados por euro jugado, sueltas de valor (app) /
  múltiple de valor / múltiple clásico: 16 columnas 0,78 / 0,45 / 0,40; 64
  columnas 1,38 / 1,39 / 0,36; 256 columnas 0,73 / 1,02 / 0,51; 1.024 columnas
  0,67 / 0,54 / 0,82. Diferencia múltiple de valor − sueltas: −0,33 (IC95
  −1,17 a +0,27), +0,01 (−0,34 a +0,37), +0,29 (−0,68 a +1,61), −0,13 (−0,57 a
  +0,33). Reducida de 4 triples (9 columnas): sueltas 1,03, reducida de valor
  0,47, clásica 0,35, múltiple de valor con 2 triples 1,29 (+0,26, IC −0,10 a
  +0,76). Reducida de 7 dobles (16 columnas): de valor 0,61, clásica 0,26.
  **Ninguna diferencia es significativa (todos los intervalos incluyen el
  cero); no entra nada en la app.** Lectura sin maquillar: (1) el boleto
  múltiple «de valor» ni gana ni pierde de forma medible frente a las sueltas,
  así que quien prefiera sellar un solo boleto no renuncia a nada demostrable,
  pero tampoco gana; (2) las reducidas no aportan: cobran menos en la muestra
  (0,26-0,61 por euro); (3) el múltiple clásico tiene premio muchas más
  jornadas (26-62 frente a 18-53) y es el único que llegó al 14 (con 256 y
  1.024 columnas), pero cobra poco cada vez: 0,36-0,82 por euro; (4) todo sigue
  dependiendo de una o dos jornadas: sin la mejor, ninguna estrategia pasa de
  0,63 por euro. Con 94 jornadas no se distingue una forma de sellar de otra.
  No repetir hasta tener otra temporada entera.

- **01-01-2027 (rutina id 50), «Elo de mercado»: fuerza de cada equipo según
  las cuotas de sus partidos anteriores** (idea nueva;
  `tools/mercadoelo_experimento.py`; no usa Supabase, que sigue bloqueado con
  402, así que tampoco se ha reconstruido `data.json`). En vez de medir la
  fuerza con los resultados (Elo), se mide con lo que las casas opinaron del
  equipo en sus partidos ANTERIORES (cuota de cierre de football-data):
  previsto = campo de la liga + R local − R visitante, y cada cuota nueva
  corrige R con ritmo 0,3 (elegido con 2011-12 a 2018-19). Predice la cuota
  siguiente con correlación 0,966 (el Elo propio, 0,914). A) 5 ligas, 8
  últimas temporadas, 14.937 partidos: modelo propio 49,12 % / 1,01512 →
  50,03 % / 1,00724 (mejora +0,0079, IC95 +0,0060 a +0,0097: es la variable
  propia más fuerte vista hasta ahora); pero el **final** (propio + cuotas)
  50,44 % / 1,00124 → 50,44 % / 1,00126 (−0,00002, IC95 −0,00003 a +0,00000);
  cuotas solas 1,00116. Con la cuota del propio partido delante, la de los
  partidos pasados no añade nada. B) ¿Corrige al % APU de quiniela15, que es lo
  que hay de verdad para la jornada siguiente? Partidos de liga de jornadas
  reales: peso aprendido en 2025-26 (210 partidos) −0,47, medido en 2026-27
  (229): 0,92745 → 0,92872 (−0,0013, IC95 −0,0072 a +0,0043), acierto 55,46 %
  → 55,90 %; al revés el peso sale −0,02 (cero). **No mejora; no entra.**
  Lectura sin maquillar: la ganancia grande del modelo propio no sirve porque
  el final ya tiene la cuota. Dato descriptivo: el desvío entre la fuerza de
  mercado y el APU sí anticipa hacia dónde se mueve la cuota del APU al cierre
  (correlación 0,57, pendiente 0,23), pero en estas 439 filas la cuota de
  cierre no acierta más que el final con APU (1,0061 frente a 1,0056 en
  2025-26; 0,9347 frente a 0,9275 en 2026-27), así que anticipar ese
  movimiento no da nada medible. No repetir contra la cuota de cierre; solo
  tendría sentido como sustituto del Elo en partidos sin cuota ni APU, que hoy
  no existen en la quiniela. De paso: understat.com (xG histórico) devuelve
  una página de «volveremos pronto», fbref, fotmob, sofascore y footystats dan
  403 y el archivo de FiveThirtyEight ya no existe: sigue sin haber fuente de
  xG histórico desde aquí.

- **01-01-2027 (rutina id 51), receta de entrenamiento del modelo final:
  olvido de temporadas viejas, ventana y regularización** (idea nueva, técnica
  en vez de variable; `tools/entreno_experimento.py`; no usa Supabase, que
  sigue bloqueado con 402, así que tampoco se ha reconstruido `data.json`).
  Hoy la logística aprende con todas las temporadas desde 2005-06, todas con
  el mismo peso y l2 = 0,001. Probado: a) que cada temporada pese la mitad que
  otra 2 / 4 / 8 temporadas más reciente; b) entrenar solo con las últimas
  4 / 8 / 12; c) l2 = 0,0001 / 0,01 / 0,1. La receta se elige en 2011-12 a
  2018-19 (15.995 partidos) y solo la elegida se examina en las 8 últimas
  temporadas (14.937 partidos). **Final** (propio + cuotas): antes del examen
  gana l2 = 0,0001 por +0,00001; en el examen 50,44 % / 1,00124 → 50,44 % /
  1,00122 (+0,00002, IC95 −0,00003 a +0,00007). Las demás, informativas, todas
  restan: olvido 2 −0,0008, olvido 4 −0,0002, olvido 8 −0,00002, ventana 4
  −0,0015, ventana 8 −0,0003, ventana 12 −0,0001, l2 0,01 −0,0004, l2 0,1
  −0,0051. **Propio** (sin cuotas): elegida l2 = 0,01, 49,12 % / 1,01512 →
  49,21 % / 1,01474 (+0,0004, IC95 +0,0001 a +0,0007, por debajo del umbral);
  olvido 4 +0,0006 y olvido 8 +0,0004 (7 de 8 temporadas), pero no eran las
  elegidas y, como siempre, lo que gana el propio no llega al final. **No
  mejora; no entra.** Lectura: el final es casi solo la cuota, y la relación
  entre cuota y resultado no ha cambiado en 20 años, así que más historia
  siempre ayuda y olvidar solo quita datos. No repetir.

- **01-01-2027 (rutina id 52), otros mercados de apuestas: hándicap asiático,
  Pinnacle, Betfair Exchange y más/menos de 2,5 goles** (idea nueva;
  `tools/otrosmercados_experimento.py`; no usa Supabase, que sigue bloqueado
  con 402, así que tampoco se ha reconstruido `data.json`). Pregunta: ¿dicen
  algo esas cuotas que la cuota media del 1X2 no diga ya? Todas son de antes
  del partido, como la cuota media. Sobre el modelo final de producción se
  aprende, solo con temporadas anteriores, una corrección de uno o dos pesos
  (1 frente a 2, y empate). Ganancia de log loss (positivo = mejora):
  a) línea del hándicap asiático, lo que se aparta de la que toca por la
  cuota 1X2: 2019-20 a 2026-27, 14.931 partidos, 50,44 % / 1,00122 → 50,42 % /
  1,00123 (−0,00002, IC95 −0,00008 a +0,00004; 4 de 8 temporadas); con su
  cuota, −0,00003; b) Pinnacle menos la media: 2017-18 a 2024-25, 15.908
  partidos, 50,76 % / 0,99712 → 50,74 % / 0,99713 (−0,00001, IC95 −0,00020 a
  +0,00017; 4 de 8); solo Primera y Segunda (6.695) +0,00023 (IC95 −0,00007 a
  +0,00055), con el peso del mismo signo las 8 temporadas pero sin llegar al
  umbral ni excluir el cero; c) Betfair Exchange menos la media: solo se puede
  examinar 2026-27 (955 partidos), −0,00008 (IC95 −0,00049 a +0,00031);
  d) más de 2,5 goles sobre el empate: 14.937 partidos, −0,00002 (IC95
  −0,00019 a +0,00014; 3 de 8). **No mejora ninguna; no entra.** Lectura: la
  cuota media del 1X2 ya resume los demás mercados. Además, para la próxima
  jornada no hay fuente en vivo de estas cuotas (solo el % APU), así que ni
  ganando habría entrado sin buscarla antes. No repetir; Betfair, si acaso,
  cuando acabe 2026-27.

- **01-01-2027 (rutina id 53), primer partido tras un parón** (idea nueva, y
  la próxima jornada es la primera tras Navidad; `tools/paron_experimento.py`;
  no usa Supabase, 25 s). Pregunta: cuando los dos equipos llevan muchos días
  sin jugar liga, ¿hay más empates de los que dicen las cuotas o el favorito
  rinde distinto? Sobre el modelo final de producción se aprenden, solo con
  temporadas anteriores, dos pesos (empate, y estirar o encoger al favorito).
  8 últimas temporadas, 14.937 partidos, base 50,44 % / 1,00124. Ganancia de
  log loss (positivo = mejora): a) los dos ≥ 12 días sin jugar (1.493
  partidos): −0,00003 (IC95 −0,00019 a +0,00013; 3 de 8 temporadas); solo
  Primera y Segunda +0,00006 (IC95 −0,00016 a +0,00027); b) los dos ≥ 9 días:
  −0,00004; c) días sin jugar en continuo: −0,00007; d) estreno de temporada:
  −0,00004. **No mejora ninguna; no entra.** Dato descriptivo, sin maquillar:
  tras parón de 12 días hay algo más de empates de lo previsto (27,1 % reales
  frente a 25,4 % previstos en las 5 ligas; 29,5 % frente a 26,4 % en Primera
  y Segunda, 464 partidos) y el peso del empate sale positivo en las 8
  temporadas, pero es tan pequeño que no baja el log loss: no da para tocar
  las probabilidades de esta jornada. El favorito gana lo previsto (51,6 %
  frente a 51,7 %). No repetir.
  **En la misma pasada, arreglo de infraestructura (no es mejora del
  modelo):** la REST de Supabase sigue en 402 (cuota de tráfico), pero
  `build.py` ya no depende de ella: `tools/sb.py` lee por la API de gestión
  cuando la REST falla y guarda onces y notas en la carpeta compartida del
  proyecto (`/mnt/project-files/quiniela/cache/onces_puntos.json.gz`, 1,2 MB)
  para bajarlos solo cuando hay partidos nuevos (antes se bajaban 12 MB en
  cada pasada, que es tráfico). `data.json` vuelve a estar al día (no se
  reconstruía desde el 31-12 a las 22:33 UTC).

- **01-01-2027 (rutina id 54), marcador al descanso de los partidos
  anteriores** (idea nueva; `tools/descanso_experimento.py`; no usa Supabase,
  1 min). football-data trae el resultado al descanso (42.927 de 42.949
  partidos) y no se había usado. Pregunta: los equipos que rinden mejor en
  las segundas partes que en las primeras (fondo físico, banquillo,
  remontadas) o que llegan mucho empatados al descanso, ¿ganan o empatan más
  de lo que dice el modelo final? Media móvil por equipo (solo partidos
  anteriores), local − visitante, con el peso aprendido en temporadas
  anteriores. 8 últimas temporadas, 14.937 partidos, base 50,44 % / 1,00124.
  Ganancia de log loss (positivo = mejora): diferencia de goles de la 1.ª
  parte −0,00003 (IC95 −0,00006 a 0,00000); de la 2.ª parte 0,00000 (IC95
  −0,00005 a +0,00005; acierto 50,38 %); 2.ª − 1.ª parte −0,00002; puntos
  ganados tras el descanso (remontadas) −0,00001; partidos empatados al
  descanso sobre la X −0,00001. Solo Primera y Segunda (6.275): de −0,00007 a
  −0,00001. **No mejora ninguna; no entra.** Los pesos salen prácticamente
  cero: lo que pasa por mitades ya está en el resultado final, el Elo y las
  cuotas. No repetir. En la misma pasada: fotos de alineaciones (21 partidos)
  y de cuotas guardadas por la API de gestión (la REST sigue en 402);
  `data.json` reconstruido, sin cambios salvo la hora.

- **01-01-2027 (rutina id 55), eslabón débil frente a estrellas en el once
  previsto** (fútbol fantasy, idea nueva; `tools/eslabon_experimento.py`; lee
  onces y notas de la copia compartida, 30 s). El índice de producción usa la
  nota MEDIA prevista del once. Pregunta: ¿pesa más el peor jugador (teoría
  del «eslabón débil» de Anderson y Sally) o las estrellas, que es lo que pide
  Paco? Con los 11 candidatos con más probabilidad de salir: `flojo` (nota
  media de los 3 peores), `medio` (los 5 de en medio), `estr` (los 3 mejores)
  y `disp` (desviación de las 11 notas), local − visitante. España, 2.715
  partidos de prueba (2023-24 a 2026-27), base final 51,64 % / 0,98891, con
  el índice de producción 51,86 % / 0,98779. (a) EN LUGAR de la nota media
  dentro del índice: `flojo` −0,00075 (IC95 −0,00129 a −0,00017), `medio`
  −0,00038, `disp` −0,00021, **`estr` 52,08 % / 0,98732, +0,00046 (IC95
  +0,00013 a +0,00083)**. (b) SUMADAS al índice: flojo −0,00041, medio
  −0,00063, estr +0,00018, disp +0,00020, flojo+estr +0,00002 (todos los IC
  incluyen el cero). Segunda parte, ¿cuántas estrellas?: media de los k
  mejores en vez de los 11: k=1 +0,00051 (IC −0,00002 a +0,00106), k=2
  +0,00054 (IC +0,00008 a +0,00100; 52,12 %; positiva las 4 temporadas:
  +0,0003 +0,0004 +0,0008 +0,0007), k=3 +0,00046, k=4 +0,00027, k=5 +0,00014,
  k=6 +0,00011, k=8 +0,00006: la ganancia cae de forma ordenada al añadir
  jugadores. Con k ELEGIDO SOLO con las temporadas anteriores (lo único que
  se podría llevar a producción; salió 2, 1, 1, 1): **52,15 % / 0,98729,
  +0,00050 (IC95 −0,00005 a +0,00101)**; Primera +0,00027, Segunda +0,00071.
  Sobre cuotas tal cual +0,00046 (IC −0,00007 a +0,00096); sobre el propio
  +0,00059. **No entra, por muy poco**: la versión honrada roza el listón
  (+0,00050) y sube el acierto, pero su intervalo incluye el cero, y las
  versiones con k fijo cuyo intervalo no lo incluye (k=2, k=3) se quedan en
  el listón o por debajo y el k se ha mirado después de ver los datos (y es
  la prueba n.º 55). Lectura: el fútbol español NO se comporta como deporte
  de eslabón débil en estos datos; lo que las cuotas pesan de menos es la
  calidad de las 2-3 estrellas que van a salir, no la del peor ni la del
  jugador medio. Es la pista abierta más seria. **Queda fijado de antemano**
  para no volver a elegir: índice con la nota media de los 2 mejores del
  once previsto (`top2`) en vez de la media de los 11; repetir SOLO con los
  partidos nuevos (desde la jornada del 2-4 de enero de 2027) cuando haya
  unos 300, o al acabar 2026-27, y si da ≥ +0,0005 con IC sin el cero, entra.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); `data.json`
  reconstruido, sin cambios salvo la hora (no se publica).

- **01-01-2027 (rutina id 56): escala de liga en la nota de los jugadores
  (`tools/liga_experimento.py`, lee la copia compartida, 1 minuto). No mejora, no entra.**
  Idea: la nota Sofascore es relativa al partido, así que un recién ascendido
  llega a Primera con notas de Segunda (infladas) y un recién descendido baja
  con notas de Primera (castigadas); igual con los fichajes entre categorías.
  Por jugador se lleva la fracción de sus notas ganadas en Primera y se mide
  el desajuste con la categoría del partido (`lev`, local − visitante, once
  previsto). El efecto en las notas existe: el titular con notas de Primera que
  juega en Segunda saca +0,36 sobre su nota prevista (frente a +0,09 el que no
  cambia de categoría, 2.632 casos) y el que sube de Segunda a Primera −0,06
  (1.691 casos). Pero en el 1X2 no suma: sobre el modelo final con el índice
  de producción (51,86 % / 0,98779; 2.715 partidos, 537 afectados), `lev` con
  peso aprendido −0,00039 (IC95 −0,00106 a +0,00032); nota corregida con
  δ = 0,1 / 0,2 / 0,3 / 0,5: −0,00001 / −0,00002 / −0,00005 / −0,00013; δ
  elegido solo con temporadas anteriores −0,00001 (IC95 −0,00009 a +0,00008).
  Tampoco arregla Primera (0,94896 → 0,94897). Sobre las cuotas tal cual y
  sobre el modelo propio, lo mismo (entre −0,0003 y +0,00004). Lectura: las
  cuotas ya saben quién acaba de subir o bajar. No repetir.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); `data.json`
  reconstruido, sin cambios salvo la hora (no se publica).

- **01-01-2027 (rutina id 57): jugadores «de casa» y «de fuera»
  (`tools/casafuera_experimento.py`, lee la copia compartida, 25 s). No mejora, no entra.**
  Fútbol fantasy, idea nueva. El índice usa la misma nota prevista de cada
  jugador juegue en casa o fuera. Por jugador se llevan sus notas en casa y
  fuera (centradas con la media general de casa / fuera, para quitar la
  ventaja de campo común) y su preferencia por casa, encogida cuando hay
  pocos partidos; `lev` = desviación esperada de la nota del once previsto
  por jugar hoy en casa o fuera, local − visitante. La preferencia apenas se
  repite: la nota real solo recoge el 10 % de lo que la preferencia anuncia
  (pendiente 0,099 en 62.040 titulares; los locales «de casa» sacan +0,22
  sobre su nota prevista frente a +0,19 los «de fuera»). En el 1X2, sobre el
  modelo final con el índice de producción (51,86 % / 0,98779; 2.715
  partidos): `lev` con peso aprendido 51,79 % / 0,98781, −0,00003 (IC95
  −0,00036 a +0,00033); nota corregida con δ = 0,5 / 1 / 2 / 4: +0,00004 /
  +0,00007 / +0,00007 / −0,00006 (todos los IC incluyen el cero); δ elegido
  solo con temporadas anteriores 51,82 % / 0,98775, +0,00004 (IC95 −0,00022 a
  +0,00029). Sobre las cuotas tal cual, entre −0,00043 y −0,00001; sobre el
  modelo propio, +0,00009 como mucho. Lectura: rendir mejor en casa que fuera
  es cosa del equipo (ya está en el Elo y en las cuotas), no un rasgo estable
  de cada jugador. No repetir.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); `data.json`
  reconstruido: solo cambian la hora y la previsión del tiempo.

- **01-01-2027 (rutina id 58): la nota que concede cada equipo
  (`tools/concedida_experimento.py`, lee la copia compartida, 25 s). No mejora, no entra.**
  Fútbol fantasy, idea nueva. El índice mira la nota Sofascore de los
  jugadores propios; aquí se mira la nota que sacan los rivales contra cada
  equipo. Por equipo, con olvido 0,95 y encogido n/(n+5): `conc` = nota media
  del once rival en sus partidos menos la media general de los onces en esa
  condición (local o visitante); `fav` = lo mismo con el once propio (nota de
  equipo sin mirar quién juega hoy). `dconc` = conc del visitante − conc del
  local; `dfav` = fav del local − fav del visitante. Sueltas predicen la
  diferencia de goles casi como la nota prevista del once (correlación 0,268
  `dconc`, 0,296 `dfav`, 0,279 la nota prevista), pero sumadas al modelo
  final con el índice de producción (51,86 % / 0,98779; 2.715 partidos):
  `dconc` 51,64 % / 0,98813, −0,00034 (IC95 −0,00092 a +0,00027; peso
  negativo las 4 temporadas, Primera −0,00069, Segunda −0,00002); `dfav`
  51,75 % / 0,98751, +0,00028 (IC95 −0,00121 a +0,00174; por temporada
  +0,0025 −0,0012 −0,0005 +0,0010, y baja el acierto); las dos juntas
  −0,00009; `dconc` con olvido 0,85, −0,00011. Sobre las cuotas tal cual
  −0,00026 / +0,00043 / +0,00009 (todos los IC incluyen el cero); sobre el
  modelo propio −0,00061 / −0,00015 / −0,00066. Lectura: la nota que concede
  un equipo es la otra cara de sus resultados, que ya están en el Elo, la
  forma y las cuotas; no añade nada. No repetir.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); `data.json`
  reconstruido: solo cambia la hora.

- 2027-01-01 (56ª pasada apuntada, rutina id 59) · **El índice de «quién juega» medido contra
  el % APU temprano, no contra la cuota de cierre** (`tools/apuindice_experimento.py`, lee la
  copia compartida, 30 s; necesita `.cache/q15_2025` y `.cache/q15`). **No cambia nada en producción.**
  Paco sostiene que quién juega cambia después de fijarse las cuotas. El índice
  se validó contra la cuota de cierre, pero la jornada siguiente se calcula con
  el % APU, que es temprano: si Paco tiene razón, el índice debería valer más
  sobre el APU. Partidos de liga de jornadas reales con APU e índice: 199 de
  2025-26 y 213 de 2026-27.
  A) Lo que ya hace producción (peso aprendido con cierre en temporadas
  anteriores, +0,043 y +0,055), aplicado sobre el final con APU: 54,37 % /
  0,95757 → 54,61 % / 0,95431, +0,00326 (IC95 +0,00022 a +0,00633); por
  temporada +0,0020 (IC incluye el cero) y +0,0044; Primera +0,0009 (IC
  incluye el cero), Segunda +0,0063. Es la primera vez que se mide sobre las
  jornadas reales y se sostiene. Pero sobre el final con cierre en esos mismos
  partidos gana +0,00358: sobre el APU gana 0,0003 MENOS, no más (IC95 de la
  diferencia −0,00047 a −0,00015). La hipótesis no se confirma.
  B) Peso aprendido sobre el APU en 2025-26: +0,137 (dos veces y media el de
  producción). Medido en 2026-27 frente a producción: +0,00474 de log loss
  (IC95 −0,00162 a +0,01117) y el acierto baja de 57,28 % a 56,81 %. No entra:
  el IC incluye el cero y empeora el acierto. Sin validar: el peso óptimo
  mirando las dos temporadas es +0,20 sobre el APU y +0,21 sobre el cierre,
  así que el peso grande no es cosa del APU sino de estas dos temporadas (lo
  ya sabido: la ganancia del índice se concentra en 2025-26 y 2026-27).
  C) ¿Anticipa el índice el movimiento del APU al cierre? Correlación bruta
  −0,27, pero es un artefacto (el APU^1,10 queda más afilado que la media de
  cierre y el índice se parece al favorito, correlación 0,43); descontando lo
  favorito que es el local, pendiente +0,007 (IC95 −0,005 a +0,020): no lo
  anticipa de forma medible.
  Qué hacer: al acabar 2026-27, repetir B con el peso aprendido en las
  jornadas de 2025-26 y 2026-27 y medirlo en 2027-28; no repetir antes.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); `data.json`
  reconstruido: solo cambia la hora (no se publica).

- 2027-01-01 (60ª pasada) · **Nota del jugador con o sin sus ratos de suplente**
  (`tools/suplentes_experimento.py`). **No mejora, no entra.** El índice de
  «quién juega» hace la nota reciente de cada jugador con todas sus notas
  Sofascore, también las de cuando entra desde el banquillo: 28.022 notas de
  suplente (media 6,42) frente a 69.197 de titular (media 6,78). Se probó el
  mismo índice con la nota hecha solo con partidos de titular, o con las de
  suplente pesando 0,5 o 0,25. Base: final 51,64 % / 0,9889 en 2.715 partidos;
  índice de producción 51,86 % / 0,9878 (+0,00113, reproduce lo publicado).
  Solo titular: 51,90 % / 0,9879, −0,00011 frente a producción (IC95 −0,00023
  a +0,00003); suplente a 0,5: −0,00004; a 0,25: −0,00007. Las notas previstas
  se parecen demasiado entre sí (correlación 0,979 a 0,996) para que cambie
  algo. Añadir como segunda variable «cuánto baja su nota cuando sale de
  suplente» sobre el índice de producción: −0,00056 (IC95 −0,00119 a
  +0,00003), peso con signo distinto según la temporada. No repetir.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); `data.json`
  reconstruido: solo cambia la hora (no se publica).

- 2027-01-01 (61ª pasada) · **¿Cómo le ha ido al equipo con un once parecido al de hoy?**
  (`tools/parecido_experimento.py`, copia compartida, 30 s). **No mejora, no entra.**
  El impacto de producción suma jugador a jugador; aquí se mira el once entero:
  cada uno de los últimos 38 partidos del equipo pesa según cuánto se parece su
  once real al once previsto de hoy (probabilidad prevista de los 11 que
  salieron aquel día, elevada a 2 o a 6) y se promedia su resultado frente a lo
  esperado por Elo. Medido en 2.636 partidos (2023-24 a 2026-27; hacen falta 8
  partidos de historial): final 51,90 % / 0,98698; con el índice de producción
  52,16 % / 0,98553 (+0,00145, IC95 +0,00043 a +0,00254). Añadido al índice:
  resultado con once parecido (exponente 2) −0,00108 (IC95 −0,00228 a
  +0,00010), exponente 6 −0,00162 (IC95 excluye el cero, en contra); lo que
  añade el once de hoy sobre la media del equipo −0,00067 y −0,00108. Casi
  todo el daño viene de 2023-24 (peso aprendido con una sola temporada); en
  las otras tres es cero. No repetir.
  Único resto: la **estabilidad del once** (`sim`: parecido medio del once
  previsto con los onces de los últimos 38 partidos, local − visitante; a favor
  del equipo que repite once) da 52,24 % / 0,98479, **+0,00074** sobre el índice
  (IC95 −0,00055 a +0,00203), peso positivo y mejora en las 4 temporadas
  (+0,0004 +0,0010 +0,0010 +0,0003). Supera el 0,0005 de la rutina pero el
  intervalo incluye el cero y es la prueba número 61, así que **no entra**
  (mismo criterio que con las 2 estrellas). Queda PRERREGISTRADA junto a
  `top2`: medir `sim` tal cual, sin retocar, solo con partidos nuevos (desde la
  jornada del 2-4 de enero de 2027) cuando haya unos 300 o al acabar 2026-27;
  entra si da ≥ +0,0005 con el IC95 sin el cero.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); `data.json`
  reconstruido y publicado: el % APU del tercer partido se movió un punto y
  con él su pronóstico y las columnas de valor.

- 2027-01-01 (62ª pasada) · **La «ley del ex»: titulares previstos que antes jugaron en el rival**
  (`tools/ex_experimento.py`, copia compartida, 27 s). **No mejora, no entra.**
  Con los onces reales (desde 2021-22) se cuenta, antes de cada partido,
  cuántas veces ha sido titular cada jugador con cada equipo, y se mira en el
  once previsto de hoy cuántos fueron titulares con el rival: de media 0,11
  por equipo y partido (0,08 con 10 o más titularidades allí). Variables local
  − visitante, añadidas con un peso aprendido solo con temporadas anteriores.
  Medido en 2.715 partidos (2023-24 a 2026-27): final 51,64 % / 0,98891; con
  el índice de producción 51,86 % / 0,98779 (+0,00113, IC95 +0,00031 a
  +0,00195). Añadido al índice: número de ex 51,79 % / 0,98851, **−0,00072**
  (IC95 −0,00216 a +0,00063); ex con 10+ titularidades 51,71 % / 0,98802,
  −0,00023 (IC95 −0,00149 a +0,00108); ex ponderados por su nota 51,82 % /
  0,98783, −0,00004. Solas, sin el índice, dan lo mismo. El peso aprendido
  sale siempre a favor del equipo con el ex (+0,02 a +0,06), pero fuera de
  muestra resta en 3 de 4 temporadas: es ruido con muy pocos casos. No repetir.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos;
  `data.json` reconstruido: solo cambia la hora (no se publica).

- 2027-01-01 (63ª pasada) · **Jugadores regulares e irregulares en el once previsto**
  (`tools/volatilidad_experimento.py`, copia compartida, 25 s). **No mejora, no entra.**
  Para cada jugador se lleva, solo con partidos anteriores, la desviación
  típica de su nota Sofascore alrededor de su propia media (mismo olvido que
  la nota, encogida hacia la desviación media cuando tiene pocos partidos), y
  se hace la media del once previsto de cada equipo. Medido en 2.715 partidos
  (2023-24 a 2026-27): final 51,64 % / 0,98891; con el índice de producción
  51,86 % / 0,98779 (+0,00113, IC95 +0,00031 a +0,00195). Añadido al índice:
  irregularidad local − visitante sobre el 1 frente al 2, 51,97 % / 0,98745,
  **+0,00034** (IC95 −0,00077 a +0,00146; por temporada +0,0008, +0,0012,
  −0,0009, +0,0005); suma de los dos equipos sobre el empate 51,68 % /
  0,98840, −0,00061 (IC95 −0,00179 a +0,00055); suma de los dos empujando
  contra el favorito 52,01 % / 0,98793, −0,00014. Solas, sin el índice, dan lo
  mismo. El peso de la diferencia sale las 4 temporadas en contra del equipo
  irregular (−0,04 a −0,06), pero la ganancia no llega al listón de 0,0005 y
  el intervalo incluye el cero con holgura: no entra. No repetir con el
  historial; si acaso, mirarla junto a `top2` y `sim` cuando acabe 2026-27.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos;
  `data.json` publicado (cambian dudas y probabilidades de titularidad de la
  foto y la previsión del tiempo; las probabilidades 1X2 no).

- 2027-01-01 (64ª pasada) · **Bajas concentradas en una misma línea del once previsto**
  (fútbol fantasy; `tools/concentradas_experimento.py`, copia compartida, 27 s).
  **No mejora, no entra.** El índice de producción suma el impacto de los
  habituales que se espera que falten, caigan donde caigan; la idea era que dos
  centrales fuera a la vez duelen más que un central y un delantero. Con el
  once previsto y la posición de `quiniela_posiciones` (el 4,9 % de los
  habituales no tiene posición y se queda fuera) se calculan las bajas
  esperadas entre los 11 habituales por línea (media por equipo: defensa 1,20,
  medios 1,12, delanteros 0,71, portero 0,22; 3,2 en total). Medido en 2.715
  partidos (2023-24 a 2026-27): final 51,64 % / 0,98891; con el índice de
  producción 51,86 % / 0,98779. Añadido al índice, rival − propio sobre el 1
  frente al 2: suma de bajas por línea al cuadrado 51,90 % / 0,98792,
  **−0,00013** (IC95 −0,00037 a +0,00012); línea peor parada (mayor fracción
  de habituales fuera) 51,93 % / 0,98814, −0,00035 (IC95 −0,00117 a +0,00043);
  exceso sobre 1 baja por línea 51,75 % / 0,98814, −0,00035 (IC95 −0,00088 a
  +0,00020). Solas, sin el índice, restan lo mismo. Los pesos cambian de signo
  de una temporada a otra y en ninguna temporada suman de forma apreciable: la
  concentración de bajas no dice nada que no diga ya el total. No repetir con
  el historial; solo tendría sentido con la probabilidad de la foto de
  futbolfantasy cuando haya 8-10 jornadas guardadas.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos;
  `data.json` publicado (cambian una duda y tres probabilidades medias de
  titularidad de la foto; las probabilidades 1X2 no).

- 2027-01-01 (65ª pasada) · **Forma del índice «quién juega»: ¿recta, saturada o solo en los extremos?**
  (fútbol fantasy; `tools/formaindice_experimento.py`, copia compartida, 20 s).
  **No mejora, no entra.** El índice de producción entra en línea recta (el
  doble de diferencia entre los dos onces previstos mueve el doble el 1 frente
  al 2). Se probó el mismo índice con otra forma en lugar de la recta, con un
  solo peso aprendido con temporadas anteriores. Medido en 2.715 partidos
  (2023-24 a 2026-27): final 51,64 % / 0,98891; con el índice de producción
  51,86 % / 0,98779. Frente a producción: cortado en ±1,5 desviaciones (la
  candidata declarada antes de mirar) 51,90 % / 0,98779, **0,00000** (IC95
  −0,00020 a +0,00018); cortado en ±1 0,00000; cortado en ±2 +0,00003; tanh
  +0,00004; posición en el ranking +0,00003; cuadrado (pesan más las
  diferencias grandes) −0,00038; solo lo que pasa de ±1 desviación −0,00059
  (IC95 −0,00115 a −0,00001, peor); solo el signo −0,00036. Recta más un
  segundo peso para el cuadrado +0,00006 (IC95 −0,00039 a +0,00048). Ninguna
  llega ni de lejos a 0,0005. Lectura: la recta está bien; el efecto no se
  concentra en los partidos de diferencia grande (solo el 4,2 % pasa de 2
  desviaciones) ni se gana nada protegiéndose de ellos. Por tramos, el
  resultado real se aparta de lo previsto sin índice en el sentido del índice
  de forma bastante gradual (índice muy en contra del local, 59 partidos: 1
  previsto 32,5 %, real 18,6 %; muy a favor, 55 partidos: 2 previsto 19,3 %,
  real 9,1 %; muestras pequeñas). No repetir.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos;
  `data.json` publicado (el % de las casas de un partido se movió un punto y
  con él sus probabilidades y el orden de las columnas de valor).

- 2027-01-01 (66ª pasada) · **Punto de partida de la nota de los jugadores poco vistos: nivel del equipo en vez de 6,8**
  (fútbol fantasy; `tools/prior_experimento.py`, copia compartida, 32 s).
  **No mejora, no entra.** El índice de producción encoge la nota de cada
  jugador hacia la media general (6,8): un fichaje de enero, un canterano o
  un recién ascendido sin notas vale lo mismo en un equipo puntero que en el
  colista. Se probó a encogerla hacia el nivel de su equipo (nota media de
  sus titulares en partidos anteriores, olvido 0,95, encogida n/(n+5)), todo
  lo demás igual. No es un detalle menor: de media el 31 % de la nota del
  once previsto viene del punto de partida y no de notas propias. Medido en
  2.715 partidos (2023-24 a 2026-27): final 51,64 % / 0,98891; índice de
  producción 51,86 % / 0,98779. Con el nivel del equipo como punto de
  partida (la candidata declarada antes de mirar) 51,90 % / 0,98767, frente
  a producción **+0,00011** (IC95 −0,00008 a +0,00031); a medio camino
  51,93 % / 0,98770, +0,00008 (IC95 −0,00004 a +0,00019). Va en el sentido
  bueno las cuatro temporadas pero es cinco veces menos que el listón de
  0,0005 y el intervalo incluye el cero (las notas previstas se parecen un
  0,98-0,99 a las de producción). Como variable suelta, la parte del once
  previsto de la que no hay notas (local − visitante) añadida al índice:
  52,15 % / 0,98735, +0,00044 (IC95 −0,00066 a +0,00155), peso contra el
  equipo con más desconocidos las cuatro temporadas pero una de ellas resta
  (−0,0013): ruido, tampoco entra. No repetir con el histórico.
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos;
  `data.json` publicado (cambia una duda de la foto de alineaciones en un
  partido; las probabilidades 1X2 no).

- 2027-01-01 · **El dibujo del once previsto: cuántos defensas y delanteros saca cada
  equipo** (`tools/formacion_experimento.py`, rutina id 67, copia compartida de onces y
  notas + `quiniela_posiciones`, 23 s). Hasta ahora el once previsto se medía por la
  calidad de quién sale; aquí, por cómo sale. Con la probabilidad de titularidad aprendida
  y la posición de cada jugador (una etiqueta fija: portero, defensa, medio, delantero) se
  calcula el número esperado de defensas (media 3,96 ± 0,61) y de delanteros (2,26 ± 0,70)
  por equipo; acierta razonablemente el dibujo real (correlación 0,64 y 0,71). Cinco
  variables declaradas antes de mirar, añadidas al final con el índice de producción
  (52,42 % / 0,98478; 2.379 partidos de Primera y Segunda, 2023-24 a 2026-27): defensas
  de los dos equipos sobre el empate −0,00041 (IC95 −0,00096 a +0,00010); delanteros de
  los dos sobre el empate −0,00067; defensas local − visitante sobre 1 frente a 2 −0,00414
  (IC95 −0,00689 a −0,00131: empeora, por un peso aprendido con una sola temporada que se
  da la vuelta); delanteros local − visitante −0,00016; salir con más defensas que de
  costumbre −0,00074. Los pesos cambian de signo entre temporadas. Descriptivo: con muchos
  defensas previstos entre los dos equipos hay 27,7 % de empates (previsto 27,2 %); con
  pocos, 26,1 % (previsto 26,7 %): la cuota ya lo lleva. **No mejora; no entra. No repetir
  con el histórico.** Límite: la posición es una etiqueta por jugador, no el sistema real
  (un lateral y un central cuentan igual), y falta en el 7 % del once previsto.

- 2027-01-01 · **Compenetración del once previsto: ¿han jugado juntos los que van a salir?**
  (`tools/cohesion_experimento.py`, rutina id 68, copia compartida de onces y notas, 21 s).
  Hasta ahora el once previsto se medía jugador a jugador; aquí, por parejas. Con la
  probabilidad de titularidad aprendida y los últimos 20 onces reales del equipo se calcula
  en qué fracción de esos partidos coincidieron de titulares cada pareja del once previsto
  (media 0,31 ± 0,09; se parece un 0,79 a la del once que luego salió de verdad). Tres
  variables declaradas antes de mirar, añadidas al final con el índice de producción
  (52,16 % / 0,98553; 2.636 partidos de Primera y Segunda, 2023-24 a 2026-27):
  compenetración local − visitante sobre 1 frente a 2 **−0,00035** (IC95 −0,00149 a
  +0,00079; acierto 51,29 %, peor), con el peso cambiando de signo (−0,050, +0,003, +0,037,
  +0,031); compenetración de los dos equipos sobre el empate −0,00082 (IC95 −0,00213 a
  +0,00052); compenetración que no se explica por lo mucho que juega cada uno por separado
  −0,00146 (IC95 −0,00465 a +0,00177). Solas, sin el índice, dan lo mismo (−0,0003 a
  −0,0014). Descriptivo, en las temporadas medidas: cuando el local llega más compenetrado
  gana el 50,2 % (previsto 48,0 %) y cuando llega el visitante, el visitante gana el 30,6 %
  (previsto 28,2 %); va en el sentido esperado, pero el peso aprendido con las primeras
  temporadas salía al revés y fuera de muestra no suma. **No mejora; no entra.** Único
  resto: repetir la variable principal al acabar 2026-27, cuando el peso se aprenda con
  más temporadas (las dos últimas suman +0,0000 y +0,0008).
  En la misma pasada: fotos de alineaciones (21 partidos) y de cuotas guardadas por la API
  de gestión (la REST sigue en 402); sin partidos nuevos; `data.json` publicado (el % APU
  se ha movido en cuatro partidos y mueve el 1X2 alrededor de un punto en ellos).

- 2027-01-01 (rutina id 69) · **Onces probables HISTÓRICOS de jornadaperfecta.com**
  (fútbol fantasy; fuente nueva; `tools/jp_onces.py`, `tools/jp_experimento.py`).
  La idea: cambiar la titularidad aprendida del índice «quién juega» por el
  once que un cronista daba como probable antes de cada partido. Hallazgo: el
  widget `pintar_alineacion.php?id_partido=<id>&equipo=local|visitante` sigue
  respondiendo para partidos jugados desde 2021 (ids por bloques de Primera,
  Premier y Segunda; la fecha sale de `/partido/<id>/x`). Bajados 1.439
  partidos (ids 8300 a ~9800, temporadas 2022-23 y 2023-24) y casados con
  `quiniela_onces` por equipos y fecha (763 partidos) y por nombre de jugador
  (96,5 % de los huecos; los nombres de futbolfantasy, 2.544 jugadores, quedan
  en `/mnt/project-files/quiniela/cache/ff_nombres.json`). **Resultado: la
  fuente está contaminada y no sirve para validar.** El 97,1 % de los
  «previstos» salió de titular y el 79,7 % de los onces no tiene ni un fallo
  (una previsión honrada acierta el 85-90 % de los jugadores, como dice la
  propia web, y clava los 11 pocas veces): la web sobrescribe la previsión con
  el once confirmado. Medir el índice con eso sería medir con el once real,
  que es información posterior al sellado (ya se vio en la pasada 26: +0,0012
  con fuga). Descarga parada a un tercio; no se da cifra de modelo (solo
  quedaban 10 partidos de prueba limpios de calendario, y ninguno limpio de
  fuga). **No mejora, no entra.** No repetir con el histórico de esa web.
  Lo que sí queda: para la jornada que aún no se ha jugado el widget trae la
  previsión de verdad (con dudas), así que se puede guardar foto horaria como
  segunda fuente junto a futbolfantasy (pendiente: `jp_onces.py` lee mal los
  puestos en duda de los partidos futuros, salen 9-10 jugadores).

- 2027-01-01 (rutina id 70) · **Segunda fuente de «quién juega»: foto horaria de los onces
  probables de jornadaperfecta.com** (fútbol fantasy; `tools/jp_foto.py`, tabla nueva
  `quiniela_jp`). No es una prueba de modelo: es el pendiente de la pasada anterior. Como
  esa web borra su previsión al jugarse el partido, solo se puede tener guardándola antes.
  Arreglado el lector (los puestos en duda llevan otra clase y se perdían): ahora salen
  los 11 de cada lado con su línea, su porcentaje (100 si no hay duda), las alternativas
  con su porcentaje («Fornals 50 % / Deossa 50 %») y si fue titular en los tres últimos
  partidos. Los ids de la jornada salen de `/onces-posibles/` y `/segunda/onces-posibles/`.
  Primera foto: 21 partidos (10 de Primera, 11 de Segunda), 462 jugadores; 39 puestos con
  duda en Primera y **ninguno en Segunda** (ahí la web da un once sin porcentajes, así que
  aporta menos que futbolfantasy). **Sin cifra de modelo: no se puede validar hasta tener
  8-10 jornadas guardadas**, igual que las fotos de futbolfantasy. Entra en el paso 2 de
  la rutina (unos 40 s por pasada). En la misma pasada: fotos de alineaciones (21
  partidos) y de cuotas guardadas por la API de gestión (la REST sigue en 402); sin
  partidos nuevos; `data.json` publicado (el % APU se ha movido en dos partidos y mueve
  su 1X2 alrededor de un punto).

- 2027-01-01 (rutina id 71) · **Jugadores «de partido grande»** (fútbol fantasy, quién
  juega; `tools/grande_experimento.py`). ¿Hay jugadores que rinden por encima de su nota
  habitual cuando su equipo sale de tapado (rival más fuerte por Elo, campo incluido) y
  otros que solo brillan de favoritos? Por jugador, con solo partidos anteriores: desviación
  media de su nota Sofascore respecto a su nota habitual en cada contexto, descontada la
  media general del contexto (de favorito se saca +0,155 de nota, de tapado −0,030; 69.197
  notas de titular) y encogida con pocos partidos. Con el once previsto, local − visitante,
  2.715 partidos de Primera y Segunda (2022-23 a 2026-27). Final con el índice de
  producción: 51,86 % / 0,98779. Añadiendo la desviación en el contexto de hoy: 52,01 % /
  0,98785, **−0,00007** (IC95 −0,00075 a +0,00058; peso negativo las cuatro temporadas, al
  revés de lo esperado, y pequeño). La del contexto contrario (control): −0,00146. Sola
  sobre el final sin índice: −0,00005. Metida dentro de la nota del índice (nota habitual
  + λ·desviación) empeora cuanto más pesa: λ=0,5 −0,00025, λ=1 −0,00057, λ=2 −0,00099
  (los tres intervalos enteros bajo cero). La desviación por jugador es casi todo ruido
  (sd 0,16 por jugador, 0,09 por once). **No mejora, no entra.** No repetir. En la misma
  pasada: fotos de alineaciones (21 partidos), de cuotas y de jornadaperfecta (21 partidos)
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos; `data.json`
  sin cambios salvo la fecha.

- 2027-01-01 (rutina id 72) · **Probabilidad de titularidad aprendida frente a la de la foto
  de fútbol fantasy: preparado el contraste con una sola jornada** (`tools/foto_previsto.py`,
  tabla nueva `quiniela_previsto`). No es una prueba del 1X2 (no hay partidos nuevos): el
  índice con las fotos no se puede validar hasta tener 8-10 jornadas, pero «quién sale de
  titular» sí se puede medir ya con una (unos 900 jugadores). El script guarda antes de cada
  partido la probabilidad aprendida del histórico (la de producción; después del partido ya
  no se puede reconstruir) y, cuando llegue el once real, compara log loss, Brier y aciertos
  del once de la aprendida, de la primera foto y de la última foto anterior al día del
  partido. `quienjuega.calcula` deja ahora el detalle por jugador en
  `.cache/quienjuega_prox.pkl` (no cambia ningún número de la app). Descriptivo de la jornada
  del 2-4 de enero (14 partidos de la quiniela con modelo, sin resultados todavía): las dos
  probabilidades coinciden solo a medias: correlación por jugador 0,76, 8,7 jugadores comunes
  de 11 entre los dos onces más probables, diferencia media de 0,15 por jugador. El índice
  hecho con la foto se correlaciona 0,74 con el de producción y movería el 1 una media de
  1,3 puntos (máximo 3,8 en Valladolid-Burgos, 3,2 en Granada-Almería). **Sin cifra de
  acierto: no se sabe aún cuál de las dos es mejor**; la primera medida sale cuando se
  jueguen esos partidos. Prerregistrado: si la última foto baja el log loss de titularidad
  frente a la aprendida con el intervalo fuera del cero en al menos 3 jornadas, se prueba el
  índice con la foto (y ese sí necesita las 8-10 jornadas para el 1X2). Limitación: el corte
  es la medianoche anterior al partido, no la última hora (no se guarda la hora exacta).
  En la misma pasada: fotos de alineaciones (21 partidos), de cuotas y de jornadaperfecta
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos; `data.json`
  sin cambios salvo la fecha.

- 2027-01-02 (rutina id 73) · **Impacto CONJUNTO de los jugadores («más-menos ajustado»)**
  (fútbol fantasy, quién juega; `tools/conjunto_experimento.py`). El impacto del índice de
  producción mira a cada jugador por separado (equipo con él de titular menos sin él). Aquí
  se estima el de todos a la vez con una regresión ridge: el resultado frente a lo esperado
  por Elo se explica con +1 por cada titular local y −1 por cada visitante, así cada jugador
  queda descontado de sus compañeros y de los rivales, y el que cambia de equipo conserva su
  valor. Reajuste cada 50 partidos con solo partidos anteriores (66 reajustes, 3.557
  partidos), tres encogimientos (alpha 30, 100, 300). Correlación con el impacto suelto por
  jugador 0,67-0,73. Con el once previsto, 2.715 partidos de Primera y Segunda (2022-23 a
  2026-27). Final sin índice 51,64 % / 0,98891; con el índice de producción 51,86 % /
  0,98779. **A) Índice con el impacto conjunto en vez del suelto** (z(nota) − z(impacto
  conjunto que se queda fuera)): alpha 30 52,01 % / 0,98729, **+0,00050** frente a
  producción (IC95 −0,00051 a +0,00140); alpha 100 51,93 % / 0,98726, **+0,00053** (IC95
  −0,00047 a +0,00144; por temporada +0,0006 +0,0006 +0,0003 +0,0011, positivo las cuatro);
  alpha 300 51,93 % / 0,98734, +0,00044. B) El impacto conjunto esperado del once como
  segundo número sobre el índice: −0,00008 a −0,00015; lo que se queda fuera como segundo
  número: −0,0002 a −0,0003. Sumado dentro del índice: −0,0000 a −0,0004; en vez del
  impacto suelto con signo de «once que sale»: −0,0007 a −0,0011. C) Solo sobre el final
  sin índice: −0,0001 a +0,0001. **No entra todavía.** La variante A toca el listón de
  0,0005 y no baja el acierto, pero el intervalo incluye el cero con holgura, se han mirado
  tres alphas y cinco formas de usarlo, y es la prueba número setenta y tantos: aceptar
  esto sería elegir el mejor de muchos. A favor: las tres alphas dan casi lo mismo y el
  signo es positivo las cuatro temporadas. **Prerregistrado**: variante A con alpha 100,
  sin tocar nada más, medida solo en los partidos que se jueguen desde el 2-1-2027; si al
  acabar 2026-27 sigue en positivo frente al índice de producción en esos partidos nuevos,
  sustituye al impacto suelto. No probar más alphas ni variantes mientras tanto. En la
  misma pasada: fotos de alineaciones (21 partidos), de cuotas (jornada 33, 14 partidos) y
  de jornadaperfecta (21 partidos) guardadas por la API de gestión (la REST sigue en 402);
  sin partidos nuevos (aún no se ha jugado ninguno con previsión guardada, sin cifra de
  «aprendida frente a foto»); `data.json` solo cambia la fecha y el tiempo de un partido.

- 2027-01-02 (rutina id 74) · **Dirección del índice «quién juega»: ¿mueve también la X
  con signo?** (fútbol fantasy; `tools/direccion_experimento.py`, copia compartida, 17 s).
  El índice de producción mueve el 1 contra el 2 y deja la X en medio. Candidata única,
  declarada antes de mirar: un segundo peso con el MISMO índice sobre la dirección del
  empate (mejor once local = ¿menos empate?), con lo que el índice puede empujar cada
  signo por separado; pesos aprendidos con temporadas anteriores. 2.715 partidos de
  Primera y Segunda (2022-23 a 2026-27). Final sin índice 51,64 % / 0,98891; producción
  51,86 % / 0,98779; con el segundo peso 51,90 % / 0,98863, **−0,00084** frente a
  producción (IC95 −0,00193 a +0,00033; Primera −0,0013, Segunda −0,0004). El peso sobre la
  X sale +0,099, +0,014, 0,000 y +0,021 según la temporada: el primero es ruido de una sola
  temporada de aprendizaje y se paga caro en 2023-24 (−0,0028); después se queda en nada.
  Por tramos del índice la X real frente a la prevista no sigue ningún orden (0,292 frente
  a 0,268 con el once local mucho peor, 0,224 frente a 0,241 con el local mucho mejor,
  todo dentro de ±0,03-0,05). **No mejora, no entra, no repetir**: la dirección 1↔2 se
  queda. En la misma pasada: fotos de alineaciones (21 partidos), de cuotas (jornada 33,
  14 partidos) y de jornadaperfecta (21 partidos) guardadas por la API de gestión (la REST
  sigue en 402); sin partidos nuevos (sin cifra todavía de «aprendida frente a foto»);
  `data.json` publicado porque el % APU se movió un punto en dos partidos
  (Valladolid-Burgos y Las Palmas-Tenerife; el 1X2 cambia alrededor de un punto).

- 2027-01-02 (rutina id 75) · **Contraste congelado de las tres variantes prerregistradas
  de «quién juega»** (fútbol fantasy; `tools/prerregistro.py`, copia compartida, 70 s).
  **Sin prueba nueva de 1X2 en esta pasada**: las ideas con histórico están agotadas (más
  de 70 pruebas) y seguir sacando variantes del mismo histórico solo sube la probabilidad
  de aceptar ruido. Lo que quedaba por hacer antes de que empiece la jornada del 2-4 de
  enero era dejar escrito, sin poder ya tocarlo, cómo se van a medir las tres variantes que
  rozaron el listón: `top2` (nota de los 2 mejores del once previsto en vez de los 11, id
  55), `sim` (estabilidad del once añadida al índice, id 61) y `rap100` (impacto conjunto
  con alpha 100 en vez del suelto, id 73). Cada experimento llama ahora al final a
  `prerregistro.nuevos`, que compara la variante con el índice de producción SOLO en los
  partidos jugados desde el 2-1-2027, con los pesos de 2026-27 aprendidos con 2022-23 a
  2025-26 (ya no cambian) y sin tocar k, alpha ni la forma. Hoy: **0 partidos nuevos, nada
  que medir**. Comprobación de que el informe funciona, moviendo la fecha al 1-8-2026
  (partidos ya vistos al elegir las variantes, así que NO es validación): top2 +0,00067
  (IC95 −0,0011 a +0,0025; 373 partidos), sim +0,00025 (−0,0044 a +0,0049; acierto 54,1 %
  → 52,5 %), rap100 +0,00102 (−0,0022 a +0,0042). **Lo que esto enseña, sin maquillar**:
  con unos 370 partidos el intervalo tiene ±0,002 a ±0,005 de ancho, entre cuatro y diez
  veces la mejora que se busca (0,0005). Los «unos 300 partidos nuevos» que se fijaron no
  bastan para decidir nada; lo que queda de 2026-27 son unos 450 partidos de Primera y
  Segunda, así que lo más probable es que ninguna de las tres pueda aceptarse ni
  descartarse esta temporada y haya que juntar 2026-27 y 2027-28. La regla no se cambia
  (0,0005 o más, intervalo sin el cero, acierto sin bajar, 300 partidos como mínimo): si
  no se cumple, no entra. En la misma pasada: fotos de alineaciones (21 partidos), de
  cuotas (jornada 33, 14 partidos) y de jornadaperfecta (21 partidos) guardadas por la API
  de gestión (la REST sigue en 402); sin partidos nuevos (sin cifra todavía de «aprendida
  frente a foto»); `data.json` solo cambia la fecha, no se publica.

- 2027-01-02 (rutina id 76) · **Veteranía del once previsto** (`tools/veterania_experimento.py`,
  copia compartida, 15 s). Por jugador, solo con partidos anteriores: titularidades en
  cualquier equipo de la base (`exp_car`), titularidades en el equipo de hoy (`exp_club`,
  «bloque hecho») y la diferencia (`exp_nue`, veteranos recién llegados), en logaritmo,
  media del once previsto, local − visitante, sobre 1 frente a 2. Sobre el final con el
  índice de producción (51,86 % / 0,98779; 2.715 partidos): exp_car 51,79 % / 0,98790,
  −0,00011 (IC95 −0,0007 a +0,0005); exp_club 51,60 % / 0,98763, +0,00016 (−0,0008 a
  +0,0012; baja el acierto; por temporada +0,0001 +0,0009 −0,0012 +0,0016); exp_nue
  51,93 % / 0,98775, +0,00004 (−0,0016 a +0,0016). Solas sobre el final sin índice:
  −0,00007, +0,00027 y +0,00011. **No mejora, no entra, no repetir.** Límite: la base de
  onces empieza en 2021-22 (Primera) y 2023-24 (Segunda), así que la «carrera» está cortada
  y un veterano que llega de fuera cuenta como nuevo. En la misma pasada: fotos de
  alineaciones (21 partidos), de cuotas (jornada 33, 14 partidos) y de jornadaperfecta
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos (sin cifra
  todavía de «aprendida frente a foto»); `data.json` publicado: cambia la previsión del
  tiempo de seis partidos, el 1X2 no.

- 2027-01-02 (rutina id 77) · **Apercibidos en el once previsto** (fútbol fantasy, quién
  juega; `tools/apercibidos_experimento.py`, 23 s). Un jugador con cuatro amarillas en su
  ciclo (contadas en `quiniela_eventos` desde su última «quinta amarilla», solo partidos
  anteriores de la temporada) está a una tarjeta de la sanción. Candidata única, declarada
  antes de mirar: número esperado de apercibidos en el once previsto, local − visitante,
  un peso sobre 1 frente a 2, añadida al final con el índice de producción (51,86 % /
  0,98779; 2.715 partidos de Primera y Segunda, 2022-23 a 2026-27). Resultado: 51,75 % /
  0,98784, **−0,00006** (IC95 −0,00095 a +0,00081; por temporada +0,0004 −0,0001 −0,0001
  −0,0006; baja el acierto). Sola sobre el final sin índice: −0,00007. El peso sale
  positivo las cuatro temporadas (+0,02 a +0,04), es decir, al revés de la hipótesis y sin
  valor predictivo. Lectura directa: local con 0,7 apercibidos más saca 0,595 frente a
  0,589 previsto (n=601, ±0,034); visitante con 0,7 más, 0,578 frente a 0,598 (n=589,
  ±0,034): nada. Descriptivo: el 6,2 % de los candidatos a titular está apercibido (casi
  uno por once) y los entrenadores NO los reservan: entre los que venían de ser titulares
  repiten el 78,2 % de los apercibidos frente al 73,6 % del resto (son fijos que juegan
  mucho), y la probabilidad aprendida ya lo recoge (77,0 % y 72,2 %). **No mejora, no
  entra, no repetir.** En la misma pasada: fotos de alineaciones (21 partidos), de cuotas
  (jornada 33, 14 partidos) y de jornadaperfecta (19 partidos) guardadas por la API de
  gestión (la REST sigue en 402); sin partidos nuevos (sin cifra todavía de «aprendida
  frente a foto»); `data.json` solo cambia la fecha, no se publica.

- 2027-01-02 (rutina id 78) · **«Bestia negra» por jugador: nota del jugador frente al
  rival de hoy** (idea nueva; `tools/jugrival_experimento.py`). Para cada jugador, la
  diferencia media entre la nota Sofascore que sacó de titular contra el rival de hoy y la
  que se esperaba de él ese día (solo partidos anteriores), encogida con n/(n+k), k = 2 y
  k = 5; media del once previsto, local − visitante, un peso sobre 1 frente a 2, añadida
  al final con el índice de producción (51,86 % / 0,98779; 2.715 partidos de Primera y
  Segunda, 2022-23 a 2026-27). Solo el 47,9 % de los titulares tiene alguna nota previa
  frente a ese rival. Resultado: k = 2, 51,90 % / 0,98824, **−0,00046** (IC95 −0,00097 a
  +0,00004; por temporada −0,0015 −0,0002 −0,0001 +0,0001); k = 5, 51,82 % / 0,98823,
  **−0,00044** (IC95 −0,00095 a +0,00004). Sola sobre el final sin índice: −0,00043 y
  −0,00041. El peso cambia de signo (−0,04 la primera temporada, luego +0,02 a +0,00) y
  se va a cero: no hay señal. Coincide con la versión por equipo del 30-12. **No mejora,
  no entra, no repetir.** En la misma pasada: fotos de alineaciones (21 partidos), de
  cuotas (jornada 33, 14 partidos) y de jornadaperfecta (21 partidos) guardadas por la API
  de gestión (la REST sigue en 402); sin partidos nuevos (sin cifra todavía de «aprendida
  frente a foto»); `data.json` solo cambia la fecha, no se publica.

- 2027-01-02 (rutina id 79) · **Nota del jugador relativa a su posición** (idea nueva;
  `tools/posnota_experimento.py`). La nota Sofascore no vale lo mismo en cada puesto
  (titulares: defensas 6,72 de media, medios 6,80, delanteros 6,81, porteros 6,88; la
  dispersión va de 0,76 a 0,98). En vez de medir a todos contra 6,8 se mide a cada jugador
  contra la media de los titulares de su línea hasta ese día (`pos_media`) y, además,
  dividida por la desviación de su línea (`pos_z`); posición conocida en el 94,4 % de los
  titulares; media del once previsto, local − visitante. 2.715 partidos de Primera y
  Segunda, 2022-23 a 2026-27; índice de producción 51,86 % / 0,98779. Sustituyendo a la
  nota dentro del índice: `pos_media` 51,90 % / 0,98764, **+0,00015** frente a producción
  (IC95 −0,00015 a +0,00042); `pos_z` 51,82 % / 0,98770, **+0,00008** (IC95 −0,00030 a
  +0,00045). Añadida al final con el índice: `pos_media` +0,00046 (IC95 −0,00050 a
  +0,00139) pero el acierto baja a 51,64 %, y por temporada −0,0020 +0,0014 +0,0004
  +0,0029; `pos_z` +0,00023 con acierto 51,57 %. La variable se parece mucho a la de
  producción (correlación 0,90) y lo poco que suma sale de 2026-27, media temporada.
  Ojo: esta variante no cuenta las notas de suplente que entra y la de producción sí, así
  que parte de la diferencia puede venir de ahí. No llega al listón de 0,0005 y el
  intervalo incluye el cero. **No mejora, no entra, no repetir.** En la misma pasada:
  fotos de alineaciones (21 partidos), de cuotas (jornada 33, 14 partidos) y de
  jornadaperfecta (21 partidos) guardadas por la API de gestión (la REST sigue en 402);
  sin partidos nuevos (sin cifra todavía de «aprendida frente a foto»: 0 equipos-partido
  con previsión guardada y once real); `data.json` solo cambia la fecha, no se publica.

- 2027-01-02 (rutina id 80) · **Nota del jugador sin los partidos con expulsión** (idea
  nueva; `tools/roja_experimento.py`, 20 s). Cuando un equipo se queda con diez las notas
  Sofascore de ese partido se tuercen: con `quiniela_eventos` («Roja directa» y «Doble
  amarilla»; 772 de 3.557 partidos con notas, el 21,7 %) la nota real menos la esperada del
  jugador es −0,149 en el equipo con diez (11.321 notas), +0,075 en su rival (9.668) y
  +0,002 en el resto. Se rehace la nota de cada jugador sin esas notas y se mete en el
  índice en lugar de la de producción. 2.715 partidos de Primera y Segunda, 2022-23 a
  2026-27; índice de producción 51,86 % / 0,98779. `sin_roja` (declarada de antemano como
  principal: no cuentan las notas de ninguno de los dos equipos) 51,86 % / 0,98753,
  **+0,00026** frente a producción (IC95 −0,00000 a +0,00050; por temporada +0,0002
  +0,0003 +0,0002 +0,0004); pesando la mitad +0,00009; quitando solo las del equipo con
  diez +0,00018 (IC95 −0,00003 a +0,00037); quitando solo las del rival +0,00005. El
  efecto existe y va en el mismo sentido las cuatro temporadas, pero es la mitad del
  listón de 0,0005, el intervalo toca el cero y el acierto no se mueve (el índice limpio
  se parece al de producción en 0,97). Límite: la página no da el minuto de la expulsión.
  **No mejora lo bastante, no entra, no repetir** (como mucho, cuando acabe 2026-27, junto
  a las prerregistradas). En la misma pasada: fotos de alineaciones (21 partidos), de
  cuotas (jornada 33, 14 partidos) y de jornadaperfecta (20 partidos) guardadas por la API
  de gestión (la REST sigue en 402); sin partidos nuevos (sin cifra todavía de «aprendida
  frente a foto»: 0 equipos-partido con previsión guardada y once real); `data.json` solo
  cambia la fecha, no se publica.

- 2027-01-02 (rutina id 81) · **Impacto del jugador medido contra las cuotas** (idea
  nueva; `tools/impmercado_experimento.py`, 40 s, copia compartida). El índice resta el
  impacto de los habituales que se espera que falten, y ese impacto es «resultado del
  equipo con él de titular menos sin él», con el resultado medido frente a lo esperado
  por el Elo. Se cambia la vara de medir, sin tocar nada más del índice: `merc`
  (declarada de antemano como principal: residuo frente a la cuota del propio partido,
  que mide lo que el jugador aporta y las casas no recogen), `tiros` (diferencia de tiros
  a puerta frente a lo esperado por Elo), `goles` (diferencia de goles) y `mezcla`
  (media de producción y `merc`). Lo esperado de tiros y goles se ajusta solo con
  partidos anteriores a 2021-22. 2.715 partidos de Primera y Segunda, 2022-23 a 2026-27;
  índice de producción 51,86 % / 0,98779. `merc` 51,82 % / 0,98781, **−0,00003** (IC95
  −0,00022 a +0,00016): el impacto contra la cuota se parece al de producción en 0,98,
  es casi el mismo número. `tiros` 52,19 % / 0,98828, −0,00050 (IC95 −0,0020 a +0,0009;
  por temporada +0,0020 −0,0011 −0,0011 −0,0026); `goles` 51,75 % / 0,98772, +0,00006
  (IC95 −0,0004 a +0,0006); `mezcla` −0,00001. De paso: el índice solo con la nota, sin
  el término de bajas, queda en 0,98826 (−0,00047 frente a producción, IC95 −0,0013 a
  +0,0003), así que las bajas aportan algo pero no de forma concluyente por sí solas.
  **No mejora, no entra, no repetir.** En la misma pasada: fotos de alineaciones (21
  partidos), de cuotas (jornada 33, 14 partidos) y de jornadaperfecta (21 partidos)
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos (0
  equipos-partido con previsión guardada y once real); `data.json` publicado: solo
  cambian la previsión del tiempo y la hora de la foto, el 1X2 no se mueve.

- 2027-01-02 (rutina id 82) · **¿Cada cuánto hay que reaprender el peso del índice «quién
  juega»?** (idea nueva, receta del índice; `tools/reaprender_experimento.py`, 19 s, copia
  compartida). En las validaciones el peso de cada temporada se aprende solo con las
  temporadas anteriores y se deja quieto (−0,001, +0,015, +0,043, +0,055 de 2023-24 a
  2026-27); en producción `quienjuega.py` lo aprende con todos los partidos jugados hasta
  hoy. Declarado antes de mirar: principal, reaprender peso y desviación cada 40 partidos
  con todos los anteriores por fecha; secundarias, cada 10, cada 100 y cada 40 con solo los
  últimos 760 partidos. 2.715 partidos de Primera y Segunda; índice de producción 51,86 % /
  0,98779. Cada 40: 51,90 % / 0,98777, **+0,00002** (IC95 −0,00029 a +0,00032; por
  temporada −0,0004 +0,0003 −0,0001 +0,0002; Primera −0,0001, Segunda +0,0001). Cada 10:
  +0,00006 con acierto 51,82 %. Cada 100: −0,00017. Con solo los últimos 760 partidos:
  51,97 % / 0,98700, +0,00079 (IC95 −0,00056 a +0,00207), peso medio 0,063 (hasta 0,156),
  toda la ganancia en Segunda (+0,0017; Primera −0,0002) y en 2024-25 y 2026-27: es
  secundaria, el intervalo incluye el cero y es la misma pista del «peso mayor» de la
  rutina id 59, que ya está citada para el final de 2026-27. **No mejora, no entra, no
  repetir.** Lectura: la cifra de validación del índice (+0,0011) no cambia por aprender
  el peso más a menudo, así que lo que hace producción está bien medido. En la misma
  pasada: fotos de alineaciones (21 partidos), de cuotas (jornada 33, 14 partidos) y de
  jornadaperfecta (21 partidos) guardadas por la API de gestión (la REST sigue en 402);
  sin partidos nuevos (0 equipos-partido con previsión guardada y once real); `data.json`
  publicado: el % APU del partido 2 de la quiniela se movió un punto (el 1 del modelo pasa
  de 39,9 % a 38,7 %) y cambian dudas de la foto en dos partidos.

- 2027-01-02 (rutina id 83) · **Resaca del último partido y rachas largas**
  (idea nueva; `tools/resaca_experimento.py`; no usa Supabase). ¿Reaccionan de más o de
  menos las cuotas y el modelo final a lo último visto de cada equipo? Cuatro variables
  con solo partidos de liga anteriores de la misma temporada: goleada a favor (último
  partido ganado por 3 o más), goleada en contra (perdido por 3 o más), racha de partidos
  sin perder y racha sin ganar (log(1 + n), tope 15). Cada una con dos pesos aprendidos
  con temporadas anteriores (diferencia local − visitante sobre el 1 frente al 2, suma
  sobre el empate), encima del modelo final de producción; examen en las 8 últimas
  temporadas, 14.937 partidos, base 50,44 % / 1,00124. Goleada a favor: −0,00005 (IC95
  −0,00026 a +0,00015), 4 temporadas de 8. Goleada en contra: −0,00003 (IC95 −0,00016 a
  +0,00012), 4 de 8. Racha sin perder: +0,00001 (IC95 −0,00016 a +0,00016), 5 de 8. Racha
  sin ganar: −0,00010 (IC95 −0,00041 a +0,00021), 4 de 8. En Primera y Segunda solas
  (6.275 partidos) las cuatro restan (−0,0001 a −0,0002). Los pesos salen con signo
  estable pero minúsculos (un poco más de empate tras una goleada), y no valen fuera de
  muestra. **No mejora, no entra, no repetir.** Lectura: las cuotas ya descuentan bien
  el último resultado y las rachas; no hay sobrerreacción aprovechable. En la misma
  pasada: fotos de alineaciones (21 partidos), de cuotas (jornada 33, 14 partidos) y de
  jornadaperfecta (21 partidos) guardadas por la API de gestión (la REST sigue en 402);
  sin partidos nuevos (0 equipos-partido con previsión guardada y once real); `data.json`
  publicado: el % APU del partido 1 de la quiniela sube un punto al 2 (55 a 56; el 2 del
  modelo pasa de 55,5 % a 56,0 %), cambian dudas de la foto en varios partidos y las
  columnas con valor esperado positivo pasan de 7.558 a 8.272.

- 2027-01-02 (rutina id 84) · **Desacuerdo entre casas de apuestas** (idea nueva;
  `tools/desacuerdo_experimento.py`, 20 s; no usa Supabase). football-data trae la cuota
  máxima entre todas las casas además de la media que usa el modelo; cuando la máxima de un
  signo se aleja de la media, alguna casa ve ese signo menos probable que las demás.
  Variable: log(cuota máxima / cuota media) de cada signo (42.909 partidos la tienen; el
  desacuerdo total baja de 0,26 en 2005-06 a 0,14 en 2026-27). Declarado antes de mirar:
  principal, la diferencia entre el 1 y el 2 empuja el 1 frente al 2 y la del empate empuja
  la X; secundarias, el desacuerdo total sobre el empate y el desacuerdo total estirando o
  encogiendo al favorito. Pesos aprendidos solo con temporadas anteriores, encima del
  modelo final de producción; examen en las 8 últimas temporadas, 14.937 partidos, base
  50,44 % / 1,00124. Principal: 50,44 % / 1,00127, **−0,00003** (IC95 −0,00007 a +0,00000),
  mejora 1 temporada de 8; Primera y Segunda (6.275) −0,00002. Total sobre el empate:
  −0,00003 (IC95 −0,00007 a +0,00002), 2 de 8. Favorito: −0,00002 (IC95 −0,00007 a
  +0,00004), 3 de 8; en Primera y Segunda +0,00006 (IC95 −0,00000 a +0,00013), diez veces
  menos que el listón. Los pesos cambian de signo de una temporada a otra. **No mejora, no
  entra, no repetir.** Lectura: la cuota media ya recoge lo que sabe la casa que discrepa;
  y para la próxima jornada tampoco hay fuente en vivo de la cuota máxima. En la misma
  pasada: fotos de alineaciones (21 partidos), de cuotas (jornada 33, 14 partidos) y de
  jornadaperfecta (20 partidos) guardadas por la API de gestión (la REST sigue en 402);
  sin partidos nuevos (0 equipos-partido con previsión guardada y once real); `data.json`
  publicado: cambian dudas y probabilidades de la foto fantasy en tres partidos, el 1X2 no
  se mueve.

- 2027-01-02 (rutina id 85) · **Modelo ordenado (logit ordinal) en vez de la logística
  multinomial** (técnica nueva, sin variables nuevas; `tools/ordinal_experimento.py`, 70 s;
  no usa Supabase). El final de producción trata 1, X y 2 como tres clases sin orden; el
  ordinal usa una sola puntuación por partido y dos cortes (local > empate > visitante).
  Declarada principal antes de mirar: `ordinal` (cortes fijos); secundarias: `ordinal_x`
  (la anchura de la franja del empate depende de las variables) y `mezcla` (media de la
  multinomial y el ordinal). Mismas variables y mismo examen de siempre (8 últimas
  temporadas, 14.937 partidos, 6.275 españoles), entrenando con las anteriores. FINAL
  (propio + cuotas), base 50,44 % / 1,00124: `ordinal` 50,36 % / 1,00164, **−0,00041**
  (IC95 −0,00111 a +0,00030), mejora 2 temporadas de 8, en España −0,00133; `ordinal_x`
  50,36 % / 1,00171, −0,00047 (IC95 −0,00076 a −0,00018, empeora de verdad); `mezcla`
  50,43 % / 1,00121, +0,00003 (IC95 −0,00032 a +0,00038). PROPIO (sin cuotas), base
  49,12 % / 1,01512: `ordinal` 49,21 % / 1,01447, +0,00064 (IC95 +0,00007 a +0,00124,
  6 de 8); `mezcla` +0,00048 (IC95 +0,00020 a +0,00077, 7 de 8). **No mejora el final, no
  entra, no repetir.** Lectura: el orden ayuda un poco al modelo propio (menos parámetros
  que aprender), pero con las cuotas delante la multinomial ya lo tiene, y la ganancia del
  propio no llega al final, como siempre. En la misma pasada: fotos de alineaciones (21
  partidos), de cuotas (jornada 33, 14 partidos) y de jornadaperfecta (21 partidos)
  guardadas por la API de gestión (la REST sigue en 402); sin partidos nuevos (0
  equipos-partido con previsión guardada y once real); `data.json` reconstruido, sin
  cambios salvo la hora (no se publica).

- 2027-01-02 (rutina id 86) · **Momento de la temporada como interacción del modelo final**
  (idea nueva; `tools/avance_experimento.py`, 95 s; no usa Supabase). ¿Hay que fiarse
  distinto del Elo y de las cuotas al principio (fichajes de verano sin reflejar) o al
  final (equipos sin nada en juego)? Declarada principal antes de mirar: `avance` (fracción
  de temporada jugada, sola y multiplicada por elo y por merc_1_2); secundarias: `inicio`
  (alguno de los dos lleva menos de 6 partidos; 15,9 % de los partidos) y `final` (a los
  dos les quedan 6 o menos; 13,3 %). Examen de siempre (8 últimas temporadas, 14.937
  partidos, 6.275 españoles). FINAL (propio + cuotas), base 50,44 % / 1,00124: `avance`
  50,30 % / 1,00118, **+0,00006** (IC95 −0,00025 a +0,00037), mejora 4 temporadas de 8 y
  baja el acierto; `inicio` 50,45 % / 1,00108, +0,00016 (IC95 −0,00012 a +0,00043, 6 de
  8); `final` 50,33 % / 1,00133, −0,00009 (IC95 −0,00038 a +0,00019). PROPIO (sin cuotas),
  base 49,12 % / 1,01512: `avance` +0,00015, `inicio` +0,00020 (7 de 8), `final` +0,00011,
  todos con el cero dentro del intervalo. **No mejora, no entra, no repetir.** Lectura: el
  peso del Elo y de la cuota no cambia de forma medible a lo largo de la temporada; lo poco
  que apunta el inicio (un tercio del listón) no se distingue del ruido. En la misma
  pasada: la web pasó a la **jornada 34 (Copa del Rey y Premier, cierre martes 5 de enero
  20:30)** y `build.py` se caía porque 7 partidos de Copa aún no traen ni % de casas ni de
  apostantes; arreglado: esos partidos salen con el modelo propio si los dos equipos
  tienen Elo («modelo (sin mercado)») o a partes iguales con la etiqueta «sin datos
  todavía», y la app enseña «apostantes: sin dato». Fotos de alineaciones (21 partidos),
  cuotas (jornada 34, 7 partidos con porcentajes) y jornadaperfecta (21) guardadas por la
  API de gestión (la REST sigue en 402); sin onces reales nuevos todavía.
- 2027-01-02 (rutina id 87) · **Pesos propios por liga en el modelo final** (idea nueva;
  `tools/porliga_experimento.py`, 60 s; no usa Supabase). Hoy el final es una sola logística
  para las cinco ligas: cada liga tiene su constante, pero el peso de la cuota, del Elo o de
  la forma es el mismo en Primera que en la Championship. Se deja que cada liga corrija esos
  pesos, encogiendo la corrección hacia cero. Declarada principal antes de mirar: `mercado`
  (cada liga corrige el peso de las dos variables de cuota, l2 = 0,01); secundarias: `todo`
  (corrige las nueve variables), `mercado` con l2 0,1 y 0,001, `separado` (un modelo por
  liga) y `espana` (un modelo solo con Primera y Segunda). Examen de siempre (8 últimas
  temporadas, 14.937 partidos, 6.275 españoles). Cinco ligas, base 50,44 % / 1,00124:
  `mercado` 50,36 % / 1,00133, **−0,00009** (IC95 −0,00045 a +0,00025) y baja el acierto;
  `todo` −0,00070 (IC95 −0,00130 a −0,00007, empeora de verdad); `separado` −0,00087 (IC95
  −0,00161 a −0,00012, peor las 8 temporadas); l2 0,1 −0,00002; l2 0,001 −0,00010. Solo
  España, base 49,78 % / 1,00577: `mercado` +0,00018 (IC95 −0,00038 a +0,00072), l2 0,001
  +0,00028, `espana` −0,00014, `separado` −0,00063, `todo` −0,00058. Primera: `mercado`
  −0,00010; Segunda: `mercado` +0,00041 (IC95 −0,00045 a +0,00127), l2 0,001 +0,00071 (IC95
  −0,00042 a +0,00188). **No mejora, no entra, no repetir.** Lectura: juntar las cinco ligas
  en un solo modelo es mejor que separarlas (con menos partidos por liga se aprende peor), y
  la cuota pesa prácticamente igual en todas; lo único que asoma es Segunda, por debajo del
  listón y con el cero dentro del intervalo, la misma zona donde ya vive la ganancia del
  índice «quién juega». En la misma pasada: fotos de alineaciones (19 partidos), cuotas y
  jornadaperfecta (20) guardadas; todavía ningún once real nuevo del 2 de enero en
  `quiniela_onces`; `data.json` solo cambia la hora, no se publica.

- 2027-01-02 (rutina id 88) · **«Partido trampa» y resaca de partido grande** (idea nueva, otra
  cara de «quién juega»: las rotaciones antes de un partido gordo; `tools/trampa_experimento.py`,
  45 s; no usa Supabase). Con el calendario de liga de football-data (5 ligas): fuerza del
  SIGUIENTE rival de liga de cada equipo (su Elo menos la media de su división) si ese partido
  es en los 8 días siguientes (`sig`, principal, declarada antes de mirar), lo mismo solo a 4
  días (`sig4`), fuerza del rival ANTERIOR si fue en los 8 días previos (`ant`) y «el siguiente
  es de los más fuertes» (Elo ≥ media + 150, `sig_top`). Local − visitante, un peso sobre 1
  frente a 2 aprendido con temporadas anteriores. La hipótesis pedía peso NEGATIVO (rival gordo
  a la vista = peor hoy). Examen de siempre (8 últimas temporadas, 14.937 partidos, 6.275
  españoles). FINAL, base 50,44 % / 1,00124: `sig` 50,38 % / 1,00110, **+0,00014** (IC95
  +0,00001 a +0,00027), mejora 8 temporadas de 8 pero con el peso POSITIVO (+0,005 a +0,014:
  al revés de la hipótesis) y baja el acierto; `sig4` +0,00009 (IC95 0,00000 a +0,00019);
  `ant` −0,00002 (IC95 −0,00014 a +0,00011); `sig_top` 50,39 % / 1,00105, +0,00019 (IC95
  −0,00009 a +0,00049, 5 de 8). Solo España: `sig` +0,00036 (IC95 +0,00018 a +0,00052),
  `sig_top` +0,00043 (IC95 +0,00004 a +0,00083). PROPIO (sin cuotas), base 49,12 % / 1,01512:
  `sig` +0,00014, `sig_top` +0,00018, `ant` −0,00002. Lectura directa: local con rival mucho
  más fuerte a la vista que el visitante, resultado real − cuota +0,018 (±0,019, n=1.540); al
  revés −0,018 (±0,020, n=1.503). **No llega al listón (0,0005) y baja el acierto: no entra.**
  Lectura: el «partido trampa» no existe en los datos; si acaso asoma lo contrario (el equipo
  con un rival fuerte la semana siguiente rinde un pelo MEJOR hoy de lo que dice la cuota, sobre
  todo en España), pequeño, un tercio del listón, y sin explicación clara (puede ser un efecto
  del orden del calendario más que de los jugadores). Venir de jugar contra un grande no dice
  nada. No repetir tal cual; lo único que queda es volver a medir `sig` solo en España al
  acabar 2026-27 (para usarlo habría que leer el calendario de la jornada siguiente). En la
  misma pasada: fotos de alineaciones (19 partidos), cuotas (jornada 34, 7 con porcentajes) y
  jornadaperfecta (21) guardadas por la API de gestión (la REST sigue en 402); ningún once
  real nuevo todavía (la comparación de titularidad aprendida frente a futbolfantasy sigue
  sin partidos jugados); `data.json` solo cambia la hora, no se publica.

- 2027-01-02 (rutina id 89) · **Pi-ratings (Constantinou y Fenton) en vez de, o además
  de, el Elo** (`tools/pirating_experimento.py`). Otra fórmula de fuerza de equipo: dos
  notas por equipo (casa y fuera) en goles, movidas por el error de la diferencia de goles
  (parámetros del artículo, sin tocar). Correlación con la diferencia de Elo 0,96. Examen:
  14.937 partidos, 8 temporadas, 5 ligas. FINAL (base 50,44 % / 1,00124): principal
  declarada `pi_gd` añadida al modelo 50,44 % / 1,00127, −0,00003 (IC95 −0,00011 a
  +0,00005), mejora 1 de 8 temporadas; `pi_dif` −0,00002; `pi_med` −0,00004; `pi_gd` con
  su valor absoluto +0,00011 (IC95 −0,00006 a +0,00029) y baja el acierto a 50,39 %;
  sustituir el Elo por pi-ratings +0,00014 (IC95 −0,00004 a +0,00032) y baja el acierto a
  50,33 %. Solo España la sustitución da +0,00043 (IC95 +0,00015 a +0,00070), por debajo
  del listón, no era la principal y es una de 10 comparaciones. PROPIO (base 49,12 % /
  1,01512): añadir `pi_med` +0,00095 (IC95 +0,00023 a +0,00169); sustituir el Elo
  −0,00074. Como siempre, lo que gana el modelo propio ya lo llevan las cuotas. **No
  mejora; no entra en el modelo.** No repetir: ni afinar el Elo (30-12) ni cambiarle la
  fórmula mueve el final.

- 2027-01-02 (rutina id 90) · **Convocatoria corta: banquillo con pocos suplentes o
  relleno de chavales** (fútbol fantasy, idea nueva; `tools/convocatoria_experimento.py`,
  copia compartida de onces, 25 s). Hipótesis: un equipo con muchas bajas lleva menos
  suplentes de los 12 permitidos o llena el banquillo con jugadores del filial. Con solo
  los partidos anteriores de cada equipo, local − visitante, sobre 1 frente a 2:
  `banq_rel` (suplentes de los 2 últimos partidos menos la media del propio equipo en
  los 12 anteriores; principal, declarada antes de mirar), `banq_n` (suplentes de los 2
  últimos, sin más) y `relleno` (suplentes del último partido con 2 o menos convocatorias
  previas en el club). 6.750 equipos-partido con dato: 11,12 suplentes de media (desv.
  1,04), 0,94 de relleno. Examen: 2.675 partidos de España (2023-24 a 2026-27), base
  final con el índice de producción 52,11 % / 0,98546 (el índice se reproduce: +0,00146,
  IC95 +0,00042 a +0,00253). Añadidas al final con índice: `banq_rel` 52,41 % / 0,98544,
  +0,00002 (IC95 −0,00047 a +0,00050); `banq_n` +0,00026 (IC95 −0,00104 a +0,00158) y con
  el peso al revés de la hipótesis (más suplentes, peor); `relleno` −0,00065 (IC95
  −0,00214 a +0,00084). Sin el índice salen igual (+0,00001 / +0,00024 / −0,00068).
  **No mejora; no entra en el modelo.** No repetir con el histórico. En la misma pasada:
  fotos de alineaciones (19 partidos), cuotas (jornada 34, 7 con porcentajes) y
  jornadaperfecta (21) guardadas por la API de gestión (la REST sigue en 402); ningún
  once real nuevo todavía a las 17:30 UTC; `data.json` solo cambia la hora, no se publica.

- 2027-01-02 (rutina id 91) · **Primera medida de la foto de futbolfantasy frente a la
  titularidad aprendida, y dos fallos de captura arreglados** (sin prueba de 1X2 en esta pasada).
  Fallos: (1) `onces.py` solo volvía a mirar una vez cada 20 horas las páginas sin once, así
  que los partidos jugados el 2 de enero no entraban hasta el día siguiente: ahora los de la
  jornada en curso (los que tienen foto estos días) se miran en cada pasada. (2) futbolfantasy
  pasa su página de «posibles alineaciones» a la jornada siguiente en cuanto empieza la actual,
  y `alineaciones.py` dejó de fotografiar desde las 13:28 UTC los 8 partidos de Primera del 2
  al 4 de enero que aún no se habían jugado (se perdieron 5 fotos horarias de cada uno; Rayo -
  Atlético y Levante - Valencia se jugaron en ese hueco, con su última foto a las 13:28): ahora
  sigue fotografiando por su página cada partido con foto reciente hasta que empieza, y ya no
  guarda fotos de partidos empezados (sin probabilidades).
  Primera cifra de `foto_previsto.py`, con los 3 primeros partidos jugados que tenían previsión
  guardada (Rayo - Atlético, Levante - Valencia, Girona - Sabadell; 6 equipos-partido, unos 150
  jugadores): ¿quién acierta mejor el once?

  | Probabilidad de titularidad | Log loss | Brier | Aciertos del once (de 11) |
  |---|---|---|---|
  | Aprendida del histórico (la del índice en producción) | 0,4364 | 0,1352 | 8,17 |
  | Primera foto de futbolfantasy | 0,3375 | 0,0998 | 9,00 |
  | Última foto (hasta la medianoche anterior al partido) | 0,3141 | 0,0910 | 9,17 |
  | Mezcla 50/50 | 0,3421 | 0,1018 | 9,00 |

  Ganancia de la última foto sobre la aprendida: +0,122 de log loss (IC 95 % +0,072 a +0,172),
  un titular más acertado por equipo. **Es solo el principio de la primera jornada (3 de 14
  partidos)**; la regla prerregistrada pide que la foto gane con el intervalo fuera del cero en
  3 jornadas o más antes de probar el índice hecho con la foto. No cambia nada en producción.
  Acertar mejor el once no garantiza mejorar el 1X2: con el histórico, una titularidad mejor
  aprendida (pasada 36) no movió el índice.

## Pendiente (por orden)

1. Paco pide modelar: (a) fútbol fantasy, que cambia hasta última hora;
   (b) tiempo de última hora; (c) si el equipo viene de jugar Champions,
   Europa League o Copa entre semana. Para (a): en cuanto haya 8-10 jornadas
   de fotos, medir si `disponibilidad` y las bajas de estrellas explican el
   error del modelo y de las cuotas, y solo entonces ajustar probabilidades.
   Para (b), PROBADO el 30-12 con NASA POWER (no mejora; ver arriba). Era: bajar tiempo histórico por estadio y fecha (archivo de
   open-meteo, cuando no dé 429) y probar lluvia/viento sobre el empate y los
   goles. Para (c), PROBADO el 30-12 con Champions, Europa League y Conference y el 31-12 con la Copa del Rey (no mejora ninguna): conseguir el calendario histórico de competiciones
   europeas y Copa (football-data no lo trae) y crear "días desde el último
   partido de cualquier competición" y "jugó en Europa hace ≤4 días".
2. **Estrellas, lesiones y estilo de juego (petición de Paco del 29-12).**
   Quiere saber si juegan o no las estrellas, las lesiones en ambos equipos,
   cómo juega cada equipo y cuánto influye cada jugador en esa forma de jugar.
   Pista comprobada: las páginas de partidos ya jugados de futbolfantasy
   (`/partidos/<id>-<local>-<visitante>`, p. ej. `22610-athletic-betis`)
   traen el once real de cada equipo y `alineaciones.parse_match` las lee
   (sin `prob`, con `once=titular`). Los enlaces salen del calendario de la
   liga en esa web; los ids sueltos sin el nombre dan 404. Plan:
   a) HECHO el 29-12: onces reales en `quiniela_onces` (`tools/onces.py`
      añade los partidos nuevos; 2021-22 de Primera bajada el 30-12); onces
      previstos de Segunda 2021-22 a 2023-24 en `quiniela_previas`, PROBADOS
      el 30-12, no mejora);
   b) y c) PROBADO el 29-12, no mejora (ver arriba). Era: impacto de cada jugador: diferencia de goles y de puntos del equipo
      con él y sin él de titular, corregida por rival (residuo frente al
      modelo) y encogida hacia cero cuando hay pocos partidos;
   c) variable por partido: suma del impacto de los titulares habituales
      que faltan, ponderada con la probabilidad de titularidad de la foto;
   d) PROBADO el 30-12 a nivel de equipo, no mejora (ver arriba). Era: estilo de equipo con lo que da football-data (tiros, tiros a puerta,
      córners, faltas, tarjetas por partido, a favor y en contra) y cómo
      cambia ese perfil cuando falta cada jugador;
   e) validar en el tiempo antes de tocar las probabilidades.
3. PROBADO el 30-12, no mejora el final (ver arriba). Era: llevar a producción las variables del experimento del 29-12 (ganan 0,002-0,004
   de log loss en el modelo propio, nada en el final).
4. PROBADO el 30-12 para el 1X2, no mejora (ver arriba). Queda solo para el pleno al 15: modelo de goles (Poisson / Dixon-Coles).
5. PROBADO el 30-12 como variable del modelo: no entra (ver arriba). Queda la parte de columnas: calibrar el % de apostantes: ¿cuánto se equivoca la gente y en qué tipo
   de partido? (es de donde sale la ventaja de las columnas de valor).
6. PROBADO el 31-12 con premios reales en 95 jornadas: cobra menos que el valor del 14 (ver arriba); los boletos múltiples y reducidos PROBADOS el 01-01-2027: sin diferencia medible (ver arriba). Era: (Prioritario tras el contraste del 29-12) Valor esperado con todas las categorías (13, 12, 11, 10), no solo el 14,
   al elegir columnas; y boletos reducidos que se puedan sellar a mano.
7. PROBADO el 31-12 para Champions, Europa League y Conference: no mejora (ver arriba); selecciones sin probar. Era: Elo propio para Champions, Europa League y selecciones (ahora se usan las
   cuotas tal cual en esos partidos).
8. PROBADO el 30-12, no mejora (ver arriba). Era: ajustar K y ventaja de campo del Elo por liga; regresión a la media entre temporadas.
9. xG de football-data (HxG/AxG, solo desde 2026-27): media móvil de xG a favor y en contra como variable del modelo propio cuando haya al menos una temporada entera para validar.

## Ideas creativas pedidas por Paco (29-12, noche)

- **¿Con qué jugadores gana cada equipo?** Hecho en `tools/impacto.py` →
  `quiniela/impacto.json`: por jugador, puntos del equipo con él de titular y
  sin él (en plantilla pero sin salir), y diferencia de goles corregida por
  rival y campo, encogida cuando hay pocos partidos; cruzado con la foto de
  alineaciones probables da los "goles en riesgo" de cada equipo en la próxima
  jornada. Funciona en Primera; en Segunda no cruza jugadores (revisar el
  patrón de la página). **Falta**: enseñarlo en la app por partido, y validar
  con datos anteriores si "goles en riesgo" explica el error de las cuotas
  (la variable parecida «calidad del once» no mejoró, así que hay que ser
  escéptico: es correlación con muestras de 5-15 partidos). Medido el 30-12
  como corrección (imp_pts): +0,0002 de log loss, dentro del ruido.
- Otras ideas por probar, una por pasada: parejas de jugadores (el equipo con
  A y B juntos frente a separados; PROBADO el 30-12, no mejora); impacto por zona (portero, centrales,
  delantero centro; PROBADO el 30-12 con `quiniela_posiciones`, no mejora; nota prevista por líneas PROBADA el 31-12, no mejora; probabilidad media de salir de titulares y estrellas y nota del banquillo PROBADAS el 31-12, no mejoran); dependencia del goleador (porcentaje de goles del equipo
  que marca su máximo goleador y qué pasa cuando falta; PROBADO el 31-12 con `quiniela_eventos`, no mejora; sancionados PROBADOS el 31-12, no mejora; tarjetas, expulsiones, penaltis, errores y tiros al palo del once previsto PROBADOS el 31-12, no mejoran; nota del jugador corregida por rival, por resultado y relativa a sus compañeros PROBADA el 31-12, no mejora; racha de forma de los jugadores y memoria de la nota PROBADAS el 31-12, no mejoran; probabilidad de titularidad afinada con más variables y gradient boosting PROBADA el 31-12: predice mejor quién sale pero el índice no mejora; variables simétricas de «quién juega» sobre el empate PROBADAS el 31-12, no mejoran; peso del índice según liga, momento de la temporada, igualdad, incertidumbre del once y tamaño del índice PROBADO el 31-12, no mejora; peso distinto para el lado local y el visitante PROBADO el 31-12, no mejora; valor de mercado de LaLiga Fantasy del once previsto y su tendencia de 7 días PROBADOS el 31-12, no mejoran; historial de lesiones con fecha de `quiniela_mercado` (lesionados el día antes, vueltas de baja larga, días de baja) PROBADO el 31-12, no mejora; once de hoy frente al once habitual del equipo PROBADO el 31-12, no mejora; eslabón débil frente a estrellas del once previsto PROBADO el 01-01-2027: el eslabón débil no dice nada, las 2-3 estrellas rozan el listón sin pasarlo, repetir con partidos nuevos; escala de liga de la nota (recién ascendidos, descendidos y fichajes entre categorías) PROBADA el 01-01-2027, no mejora; jugadores «de casa» y «de fuera» (nota del jugador según juegue en casa o fuera) PROBADO el 01-01-2027, no mejora; nota que concede cada equipo (la que sacan los onces rivales contra él) PROBADA el 01-01-2027, no mejora; índice medido contra el % APU temprano en vez del cierre PROBADO el 01-01-2027: el de producción se sostiene en las jornadas reales, no vale más sobre el APU, y un peso mayor no pasa el listón; nota del jugador hecha solo con sus partidos de titular, o con las notas de suplente pesando menos, PROBADA el 01-01-2027, no mejora; resultado del equipo con un once parecido al de hoy PROBADO el 01-01-2027, no mejora; estabilidad del once (+0,0007, intervalo con el cero) prerregistrada para partidos nuevos; «ley del ex» (titulares previstos que fueron titulares con el rival) PROBADA el 01-01-2027, no mejora; regularidad de la nota de los jugadores del once previsto PROBADA el 01-01-2027, no mejora; bajas concentradas en una misma línea del once previsto PROBADAS el 01-01-2027, no mejoran; nota de los jugadores poco vistos encogida hacia el nivel de su equipo en vez de hacia 6,8 PROBADA el 01-01-2027, no mejora; dibujo del once previsto (defensas y delanteros esperados, sobre el empate y sobre 1 frente a 2) PROBADO el 01-01-2027, no mejora; jugadores «de partido grande» (nota del jugador de favorito frente a de tapado) PROBADO el 01-01-2027, no mejora; impacto conjunto de los jugadores (ridge, «más-menos ajustado») en vez del impacto suelto PROBADO el 02-01-2027: +0,0005 con el intervalo incluyendo el cero, no entra, prerregistrado para partidos nuevos; índice empujando también la X con signo (segundo peso sobre el empate) PROBADO el 02-01-2027, no mejora; contraste de las tres variantes prerregistradas (top2, sim, rap100) congelado el 02-01-2027 en `tools/prerregistro.py`: solo partidos desde el 2-1-2027, lanzarlo cada 2-3 jornadas; veteranía del once previsto (titularidades previas de carrera y en el club) PROBADA el 02-01-2027, no mejora; apercibidos (a una amarilla de la sanción) en el once previsto PROBADOS el 02-01-2027, no mejoran; «bestia negra» por jugador (nota del jugador frente al rival de hoy) PROBADA el 02-01-2027, no mejora; nota del jugador relativa a la media de su posición PROBADA el 02-01-2027, no mejora; nota del jugador sin los partidos con expulsión PROBADA el 02-01-2027: +0,00026, la mitad del listón, no entra; impacto del jugador medido contra la cuota del partido, con tiros a puerta o con diferencia de goles en vez de contra el Elo PROBADO el 02-01-2027, no mejora; reaprender el peso del índice dentro de la temporada (cada 10, 40 o 100 partidos, o solo con los últimos 760) PROBADO el 02-01-2027, no mejora; convocatoria corta (suplentes llevados en los últimos partidos y banquillo de relleno) PROBADA el 02-01-2027, no mejora); árbitro (tarjetas,
  penaltis y sesgo local, football-data trae árbitro en Inglaterra; PROBADO el 30-12, no mejora); viaje
  (kilómetros del visitante, Canarias; PROBADO el 30-12, no mejora); racha frente a rival directo (PROBADO el 30-12, no mejora);
  motivación de final de temporada (PROBADO el 30-12: señal pequeña, +0,0002, no llega al umbral; repetir afinada antes de abril);
  cambio de entrenador (los primeros 3 partidos; PROBADO el 30-12 con Wikipedia, no mejora); horario (lunes noche, 14:00; PROBADO el 30-12, no mejora);
  derbis (PROBADO el 30-12 con el viaje, no mejora); movimiento de la cuota entre la foto de una hora y la siguiente
  como señal de noticia (PROBADO el 31-12 con las dos fotos de football-data, no mejora; desde el 31-12 se guarda la foto horaria del % APU y LAE en `quiniela_cuotas`); racha reciente frente a las cuotas (PROBADO el 30-12, no mejora). Carga de partidos, novatos, rotación y regresos en el once (PROBADO el 30-12, no mejora). Calibrar la cuota (sesgo favorito-tapado; PROBADO el 30-12: MEJORA con el % APU, en producción). Equipos y ligas empatadores (PROBADO el 30-12, no mejora). Rendimiento propio de cada campo («fortín») y recién ascendidos/descendidos (PROBADO el 30-12, no mejora). Fuerza de cada equipo según las cuotas de sus partidos anteriores («Elo de mercado»; PROBADO el 01-01-2027, no mejora el final). Receta de entrenamiento del final (olvido de temporadas viejas, ventana, regularización; PROBADO el 01-01-2027, no mejora). Primer partido tras un parón (los dos equipos con 12 días o más sin jugar; PROBADO el 01-01-2027, no mejora). Marcador al descanso de los partidos anteriores (primeras y segundas partes, remontadas, empates al descanso; PROBADO el 01-01-2027, no mejora). Resaca del último partido (goleada a favor o en contra) y rachas largas sin perder o sin ganar (PROBADO el 02-01-2027, no mejora). Desacuerdo entre casas (cuota máxima frente a cuota media; PROBADO el 02-01-2027, no mejora). Modelo ordenado (logit ordinal) en vez de la logística multinomial para el final (PROBADO el 02-01-2027: ayuda al propio, +0,0006, pero empeora el final, no entra). Momento de la temporada como interacción con el Elo y la cuota (PROBADO el 02-01-2027, no mejora). Pesos propios por liga en el modelo final (corrección encogida del peso de la cuota o de todas las variables, un modelo por liga, un modelo solo de España; PROBADO el 02-01-2027, no mejora). «Partido trampa» (fuerza del siguiente rival de liga a 8 y 4 días vista) y resaca de partido grande (fuerza del rival anterior) (PROBADO el 02-01-2027: el efecto sale al revés y pequeño, +0,00014, no entra). Pi-ratings (dos notas por equipo, casa y fuera, en goles) además del Elo o en su lugar (PROBADO el 02-01-2027, no mejora el final).
