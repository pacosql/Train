#!/usr/bin/env python3
"""Resuelve un conflicto de fusión en ortografia10/seguimiento.js.

Varios hilos añaden entradas arriba del mismo archivo a la vez, así que git
choca a menudo. Con el conflicto abierto (después de un `git merge` fallido):

    python3 ortografia10/tools/seguimiento_fusion.py

Une las entradas de los dos lados (por título): las que solo están en un lado
se conservan; de las que están en los dos, vale la que cambió respecto a la
base (si cambiaron las dos, la del otro lado, que ya está publicada). Las
entradas nuevas de este lado pierden su número y se vuelven a numerar, para no
repetir uno ya publicado. Al final ejecuta seguimiento_horas.py y hace
`git add` del archivo. Revisa el resultado y termina la fusión con `git commit`.
"""
import os, re, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RUTA = "ortografia10/seguimiento.js"
MARCA = "export const SEGUIMIENTO = [\n"


def version(etapa):
    r = subprocess.run(["git", "show", f":{etapa}:{RUTA}"], capture_output=True, text=True, cwd=RAIZ)
    if r.returncode:
        sys.exit("No hay conflicto abierto en " + RUTA)
    return r.stdout


def partes(s):
    i = s.index(MARCA) + len(MARCA)
    j = s.rindex("];")
    entradas = re.findall(r"^  \{\n.*?^  \},\n", s[i:j], flags=re.M | re.S)
    return s[:i], entradas, s[j:]


def titulo(e):
    m = re.search(r'^    t: "((?:[^"\\]|\\.)*)"', e, flags=re.M)
    return m.group(1) if m else None


def main():
    base, ours, theirs = version(1), version(2), version(3)
    _, eb, _ = partes(base)
    cab_o, eo, pie_o = partes(ours)
    cab_t, et, _ = partes(theirs)
    cab_b = partes(base)[0]
    b = {titulo(e): e for e in eb if titulo(e)}
    o = {titulo(e): e for e in eo if titulo(e)}
    t = {titulo(e): e for e in et if titulo(e)}
    salida = []
    for e in eo:  # entradas solo nuestras y nuevas: sin número, se renumeran
        k = titulo(e)
        if k and k not in t and k not in b:
            salida.append(re.sub(r"^    n: \d+, f:", "    f:", e, flags=re.M))
    for e in et:
        k = titulo(e)
        if not k:
            continue
        if k in o and o[k] != e and b.get(k) == e:
            salida.append(o[k])  # solo la cambiamos nosotros
        elif k in b and k not in o:
            continue  # la borramos nosotros
        else:
            salida.append(e)
    # la cabecera (comentarios): la nuestra si la cambiamos; si no, la del otro lado
    cab = cab_o if cab_o != cab_b else cab_t
    open(os.path.join(RAIZ, RUTA), "w", encoding="utf-8").write(cab + "".join(salida) + pie_o)
    subprocess.run([sys.executable, os.path.join(RAIZ, "ortografia10/tools/seguimiento_horas.py")], check=True)
    subprocess.run(["git", "add", RUTA], cwd=RAIZ, check=True)
    print(f"seguimiento: fusión resuelta, {len(salida)} entradas")


if __name__ == "__main__":
    main()
