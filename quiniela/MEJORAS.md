# Registro de mejoras del modelo de la Quiniela

Referencia (14.909 partidos de las 8 últimas temporadas, Primera, Segunda,
Premier, Championship y Premiership escocesa; validación temporal):

| Versión | Acierto | Log loss |
|---|---|---|
| Siempre 1 | 44,0 % | — |
| Modelo propio en producción (Elo, forma, goles, tiros, descanso) | 49,2 % | 1,0175 |
| Casas de apuestas (cuota media sin margen) | 50,5 % | 1,0012 |
| Modelo final en producción (propio + cuotas) | 50,4 % | ≈1,001 |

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

## Pendiente (por orden)

1. Variables fantasy por equipo a partir de `quiniela_alineaciones` (fuerza
   del once probable, bajas de titulares) y mostrarlas en la app por partido.
2. Buscar alineaciones reales históricas (quién fue titular) para entrenar
   una variable de "titulares habituales ausentes".
3. Llevar a producción las variables del experimento del 29-12 (ganan 0,004
   de log loss en el modelo propio).
4. Modelo de goles (Poisson / Dixon-Coles) para el pleno al 15.
5. Calibrar el % de apostantes: ¿cuánto se equivoca la gente y en qué tipo
   de partido? (es de donde sale la ventaja de las columnas de valor).
6. Valor esperado con todas las categorías (13, 12, 11, 10), no solo el 14,
   al elegir columnas; y boletos reducidos que se puedan sellar a mano.
7. Elo propio para Champions, Europa League y selecciones (ahora se usan las
   cuotas tal cual en esos partidos).
8. Ajustar K y ventaja de campo del Elo por liga; regresión a la media entre temporadas.
