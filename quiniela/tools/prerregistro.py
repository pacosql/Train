"""Contrastes PRERREGISTRADOS del índice «quién juega» (02-01-2027, rutina id 75).

Tres variantes rozaron el listón con el histórico pero con el intervalo tocando el cero y
después de muchas pruebas, así que quedaron congeladas para medirlas SOLO con partidos que
aún no se habían jugado cuando se declararon (los que se juegan desde el 2-1-2027):

  top2    índice con la nota media de los 2 mejores del once previsto en vez de los 11
          (`eslabon_experimento.py`, rutina id 55)
  sim     estabilidad del once (parecido del once previsto con los últimos 38 onces reales)
          añadida al índice de producción (`parecido_experimento.py`, rutina id 61)
  rap100  índice con el impacto conjunto (ridge, alpha 100) en vez del impacto suelto
          (`conjunto_experimento.py`, rutina id 73)

Regla fijada de antemano: los pesos se aprenden solo con temporadas anteriores (los de
2026-27 salen de 2022-23 a 2025-26 y ya no cambian), no se toca k, alpha ni la forma, y se
mira cuando haya unos 300 partidos nuevos o al acabar 2026-27. Entra la que gane al índice
de producción 0,0005 de log loss o más con el intervalo del 95 % sin el cero y sin bajar el
acierto. Con menos de 300 partidos la cifra es solo informativa.

Cada experimento llama a `nuevos(...)` al final; este archivo, lanzado solo, ejecuta los tres
y deja únicamente esas líneas:  python3 prerregistro.py
"""
import subprocess, sys
import numpy as np

DESDE = "2027-01-02"      # primer día con partidos no vistos al declarar los contrastes
MINIMO = 300              # partidos nuevos para que la cifra cuente
MARCA = "PRERREGISTRO"


def nuevos(nombre, fechas, te, l_prod, l_var, a_prod=None, a_var=None):
    """fechas: fecha de cada fila de F; te: máscara de las filas medidas (mismo orden que
    l_prod y l_var, que son el log loss por partido del índice de producción y de la variante)."""
    f = np.asarray(fechas, dtype="datetime64[D]")[np.asarray(te)]
    m = f >= np.datetime64(DESDE)
    n = int(m.sum())
    if n == 0:
        print("%s %s: 0 partidos nuevos desde %s (nada que medir todavía)" % (MARCA, nombre, DESDE)); return None
    d = (np.asarray(l_prod) - np.asarray(l_var))[m]
    rng = np.random.default_rng(0); bs = d[rng.integers(0, n, (4000, n))].mean(1)
    lo, hi = np.percentile(bs, [2.5, 97.5])
    ac = "" if a_prod is None else " | acierto %.4f → %.4f" % (np.asarray(a_prod)[m].mean(), np.asarray(a_var)[m].mean())
    ok = n >= MINIMO and d.mean() >= 0.0005 and lo > 0 and (a_prod is None or np.asarray(a_var)[m].mean() >= np.asarray(a_prod)[m].mean())
    print("%s %s: %d partidos nuevos desde %s · frente al índice de producción %+.5f (IC95 %+.5f a %+.5f)%s · %s"
          % (MARCA, nombre, n, DESDE, d.mean(), lo, hi, ac,
             "CUMPLE el listón" if ok else ("aún informativo (faltan partidos)" if n < MINIMO else "NO cumple el listón")))
    return d.mean(), lo, hi, n


if __name__ == "__main__":
    for s in ("eslabon_experimento.py", "parecido_experimento.py", "conjunto_experimento.py"):
        r = subprocess.run([sys.executable, s], capture_output=True, text=True)
        lin = [l for l in r.stdout.splitlines() if l.startswith(MARCA)]
        print("\n".join(lin) if lin else "%s %s: sin salida (error: %s)" % (MARCA, s, r.stderr.strip().splitlines()[-1:] or "?"))
