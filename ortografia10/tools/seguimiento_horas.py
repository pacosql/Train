#!/usr/bin/env python3
"""Rellena la hora (h: "HH:MM", hora de España) de las entradas de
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
    s, rotas = re.subn(r'^  \{\n    f: "[^\n]*\n  \},\n', "", s, flags=re.M)
    if rotas:
        print(f"seguimiento: {rotas} entradas sin título eliminadas")
    s2 = re.sub(r'^\s*f: "[^\n]*$', poner, s, flags=re.M)
    if s2 != original:
        open(ruta, "w", encoding="utf-8").write(s2)
    print(f"seguimiento: {n} entradas sin hora rellenadas")


if __name__ == "__main__":
    sys.exit(main())
