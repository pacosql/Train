#!/usr/bin/env python3
"""Pone a cada entrada su número fijo (n) y rellena la hora (h: "HH:MM", hora de España) de las entradas de
ortografia10/seguimiento.js que no la traigan.

La hora sale del historial de git: el primer commit en el que apareció el
título de la entrada. Si aún no está en ningún commit, se usa la hora actual.
Lo ejecuta el workflow de despliegue antes de publicar, para que en el panel
«Seguimiento» ninguna entrada salga sin hora aunque quien la añadió la olvide.
También se puede lanzar a mano:  python3 ortografia10/tools/seguimiento_horas.py
"""
import os, re, subprocess, sys
from datetime import datetime
from zoneinfo import ZoneInfo

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RUTA = "ortografia10/seguimiento.js"
ENV = dict(os.environ, TZ="Europe/Madrid")


def hora_de(titulo):
    r = subprocess.run(
        ["git", "log", "--reverse", "--format=%cd", "--date=format-local:%Y-%m-%d %H:%M",
         "-S", 't: "' + titulo + '"', "--", RUTA],
        capture_output=True, text=True, env=ENV, cwd=RAIZ)
    primera = r.stdout.strip().split("\n")[0]
    if primera:
        return primera.split(" ")
    return datetime.now(ZoneInfo("Europe/Madrid")).strftime("%Y-%m-%d %H:%M").split(" ")


def numerar(s):
    """Da a cada entrada su número fijo (n: 36 se pinta «036»). El número no
    cambia nunca: solo se numeran las entradas que no lo tienen, por orden de
    fecha y hora, a partir del más alto que haya. Si dos entradas llegan con
    el mismo número (dos hilos a la vez), lo conserva la más antigua."""
    lineas = s.split("\n")
    ent = []  # [índice de línea, n, clave de orden]
    for i, l in enumerate(lineas):
        m = re.match(r'^    (?:n: (\d+), )?f: "([^"]*)"(?:, h: "([^"]*)")?', l)
        if m:
            ent.append([i, int(m.group(1)) if m.group(1) else None, (m.group(2), m.group(3) or "99:99", -i)])
    vistos = {}
    for e in sorted(ent, key=lambda e: e[2]):
        if e[1] is not None:
            if e[1] in vistos:
                e[1] = None
            else:
                vistos[e[1]] = True
    sig = max(vistos, default=0) + 1
    nuevos = 0
    for e in sorted(ent, key=lambda e: e[2]):
        if e[1] is None:
            e[1] = sig; sig += 1; nuevos += 1
        lineas[e[0]] = re.sub(r'^    (?:n: \d+, )?f: ', f'    n: {e[1]}, f: ', lineas[e[0]])
    return "\n".join(lineas), nuevos


def main():
    ruta = os.path.join(RAIZ, RUTA)
    s = original = open(ruta, encoding="utf-8").read()
    n = 0

    def poner(m):
        nonlocal n
        linea = m.group(0)
        if re.search(r'\bh: "\d\d:\d\d"', linea):
            return linea
        resto = s[m.end():]
        fin = re.search(r'^  \},?$', resto, flags=re.M)  # el título tiene que ser de ESTA entrada
        t = re.search(r't: "((?:[^"\\]|\\.)*)"', resto[:fin.start()] if fin else resto)
        if not t:
            return linea
        dia, hora = hora_de(t.group(1))
        n += 1
        linea = re.sub(r',?\s*\bh: "[^"]*"', "", linea)
        return re.sub(r'f: "[^"]*"', f'f: "{dia}", h: "{hora}"', linea, count=1)

    # Restos de fusiones: entradas que se han quedado solo con la primera línea.
    s, rotas = re.subn(r'^  \{\n    (?:n: \d+, )?f: "[^\n]*\n  \},\n', "", s, flags=re.M)
    if rotas:
        print(f"seguimiento: {rotas} entradas sin título eliminadas")
    s2 = re.sub(r'^\s*(?:n: \d+, )?f: "[^\n]*$', poner, s, flags=re.M)
    s2, nuevos = numerar(s2)
    if s2 != original:
        open(ruta, "w", encoding="utf-8").write(s2)
    print(f"seguimiento: {n} entradas sin hora rellenadas, {nuevos} numeradas")


if __name__ == "__main__":
    sys.exit(main())
