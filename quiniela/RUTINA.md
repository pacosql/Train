# Rutina horaria de la Quiniela

Tarea programada que se ejecuta **cada hora** en una sesión nueva de Claude
Code. Objetivo: (1) guardar una foto de las alineaciones probables (fútbol
fantasy), (2) tener la app al día con la jornada y (3) **intentar una mejora
del modelo por pasada**, quedándose con ella solo si de verdad mejora. Todo
en **español**. App: https://pacosql.github.io/Train/quiniela/

Reglas duras:
- Solo tocas la carpeta `quiniela/` y las tablas `quiniela_*`.
- Nunca escribas el token `sbp_...` en ningún archivo.
- Nunca borres filas de `quiniela_alineaciones` (es el histórico que estamos construyendo).
- No maquilles resultados: si una prueba no mejora, se apunta como "no mejora" y se descarta.
- Cada predicción solo puede usar información anterior al partido. Nada de fugas de datos.

## 0. Cerrojo: si la pasada anterior no ha acabado, no hagas nada

```bash
Q() { curl -s -X POST "https://api.supabase.com/v1/projects/dzlhsdpgyxnjwudmrnul/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" -d "{\"query\": \"$1\"}"; }
Q "select id, empezada_at from quiniela_rutina where terminada_at is null and empezada_at > now() - interval '3 hours'"
```

- Si devuelve alguna fila: **termina aquí sin hacer nada** (otra pasada sigue en marcha).
- Si no: `Q "insert into quiniela_rutina default values returning id"` y guarda ese `id`.
- Al acabar (pase lo que pase, también si algo falla):
  `Q "update quiniela_rutina set terminada_at = now(), resumen = '<una frase>', mejora = <true|false> where id = <id>"`.
- Si `$SUPABASE_ACCESS_TOKEN` falta o la red bloquea `api.supabase.com`, termina y dilo.

## 1. Preparación

Repo en `/home/user/Train` (si no está: `add_repo` `pacosql/train`).
`git fetch origin main && git checkout main && git pull`. Necesitas
`numpy`, `pandas` y `scikit-learn` (`pip install scikit-learn` si falta).
Lee `quiniela/MEJORAS.md` entero: es la memoria de lo ya probado.

## 2. Foto de alineaciones probables (siempre)

`python3 quiniela/tools/alineaciones.py` guarda en `quiniela_alineaciones`
la probabilidad de titularidad de cada jugador (futbolfantasy.com) de los
partidos de Primera y Segunda de la próxima jornada. No existe un histórico
público de alineaciones probables: lo construimos foto a foto. Si la web
cambia y el script deja de leer jugadores, arréglalo. Cuando la jornada ya ha empezado,
futbolfantasy enlaza la siguiente: el script sigue fotografiando por su página los partidos
con foto reciente que aún no han empezado (necesita `$SUPABASE_ACCESS_TOKEN` para saber cuáles).

Después, `cd quiniela/tools && python3 cuotas.py` guarda en `quiniela_cuotas`
la foto del % de las casas (APU) y del % de apostantes (LAE) de la próxima
quiniela (tampoco se borra nunca: es el histórico del movimiento de la cuota).

Y `python3 jp_foto.py` guarda en `quiniela_jp` la foto de los onces probables de
jornadaperfecta.com (segunda fuente; esa web borra la previsión al jugarse el partido, así
que solo existe si se guarda antes; escribe por la API de gestión y tampoco se borra nunca).

Y `python3 onces.py` añade a `quiniela_onces`
los onces reales de los partidos jugados que aún no estén (solo baja los
nuevos; un partido por segundo como mucho). Y `python3 puntos.py` añade a
`quiniela_puntos` la nota Sofascore y los puntos fantasy de cada jugador en
esos partidos nuevos. Y `python3 eventos.py` añade a `quiniela_eventos`
los goles, asistencias y tarjetas de cada jugador en esos partidos.

Si la REST de Supabase responde 402 (cuota de tráfico agotada; pasa desde el
31-12-2026), `alineaciones.py` y `cuotas.py` no pueden guardar: lánzalos desde
`quiniela/tools` con `python3 /mnt/project-files/quiniela/foto_por_api_gestion.py <script>`,
que guarda por la API de gestión. `build.py` ya lee solo por esa vía
(`tools/sb.py`) y guarda onces y notas en `/mnt/project-files/quiniela/cache/`.
No bajes tablas grandes enteras para experimentos si no hace falta: es tráfico.

## 3. Datos y app al día (siempre)

`python3 quiniela/tools/build.py` baja resultados y cuotas nuevas
(football-data.co.uk), las jornadas y la próxima quiniela (quiniela15.com) y
regenera `quiniela/data.json`, incluidas las variables fantasy por equipo
(última foto de `quiniela_alineaciones`) y la previsión del tiempo a la hora
de cada partido (api.met.no). Si `data.json` cambia en algo más que la
fecha, publícalo (paso 5).

Después del build, `cd quiniela/tools && python3 foto_previsto.py` (10 s): guarda en
`quiniela_previsto` la probabilidad de titularidad APRENDIDA de cada jugador para los
partidos sin jugar (se pierde si no se guarda antes del partido) y, en cuanto
`quiniela_onces` tenga el once real, mide quién acierta mejor el once: la aprendida (la
del índice en producción) o la foto de futbolfantasy. Apunta esa cifra en `MEJORAS.md`
la primera vez que salga (jornada del 2-4 de enero de 2027) y cada 2-3 jornadas.

Cada 2-3 jornadas (no cada hora), `python3 prerregistro.py` (70 s, después del build, nunca
a la vez): mide las tres variantes prerregistradas del índice «quién juega» (`top2`, `sim`,
`rap100`) SOLO en los partidos jugados desde el 2-1-2027. No cambies la fecha, k, alpha ni
el listón que está escrito en ese archivo; apunta la cifra en `MEJORAS.md`.

## 4. Una mejora del modelo por pasada

Elige **una** idea de la lista de pendientes de `quiniela/MEJORAS.md` (o una
nueva tuya; apúntala). Pruébala con validación temporal (entrenar con
temporadas anteriores, medir en las 8 últimas, como hace
`quiniela/tools/experimento.py`). Métrica principal: **log loss** del modelo
final (propio + cuotas) frente a las casas de apuestas; secundaria: acierto.

- Se acepta solo si baja el log loss al menos 0,0005 y no empeora el acierto.
- Si se acepta: llévala a `tools/model.py` / `tools/build.py`, regenera
  `data.json`, actualiza la pestaña Variables si hay variables o fuentes
  nuevas y la tabla "Intentos de mejora" de `index.html`.
- Se acepte o no, añade una línea fechada a `MEJORAS.md` con lo probado y los números.

Prioridad que ha marcado Paco: **fútbol fantasy** (quién juega). Con las
fotos de `quiniela_alineaciones` se pueden construir variables por equipo:
suma de puntos fantasy por partido del once probable ponderada por su
probabilidad, número de titulares habituales en duda (prob < 70 %) o
lesionados, y la diferencia local − visitante. Mientras haya pocas jornadas
de histórico no se puede validar: úsalo como ajuste visible en la app
("bajas importantes") y valida en cuanto haya 8-10 jornadas guardadas.
Busca también alineaciones reales históricas (para entrenar con "quién jugó
de verdad" como sustituto) y otras fuentes de onces probables
(jornadaperfecta.com responde desde aquí).

## 5. Publicar

Trabaja en una rama `claude/quiniela-rutina-<fecha>`, commit, fusiona en
`main` y `git push origin main` (dispara el deploy). Comprueba que
https://pacosql.github.io/Train/quiniela/ carga sin errores y muestra el
build nuevo. Si no ha cambiado nada, no hagas commit.

## 6. Avisar solo si hay algo que contar

Termina con un resumen de dos o tres frases: qué probaste, números antes y
después, y si se quedó. Si la pasada no cambió nada, dilo en una línea.
