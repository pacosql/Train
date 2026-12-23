"""Compila las reglas nuevas de la guía de aprendizaje.

    python3 ortografia10/tools/reglas_nuevas.py

Lee ortografia10/reglas_nuevas/t*.txt y escribe ortografia10/datos_nuevas.json,
con la misma forma que datos.json (C y M) más B (categorías nuevas) y META
(categoría de la guía, nivel, tipo de regla, habilidades y tanda de cada regla).
La aplicación publicada NO carga este archivo: añadirlo a datos.json cambiaría
el reto del día (sale de la semilla y de los datos).

Formato de la fuente (un campo por «|», opciones separadas por « / »):
  @ ID | categoría | nivel B/M/A | tipo C/P/S/F/M | habilidades | título
  R regla · T truco · E ejemplos separados por «; » · X excepción (0 o más)
  h<d> frase con ___ | opciones | índice correcto | explicación      (hueco)
  e<d> pregunta | opciones | índice | explicación                    (elige)
  f<d> opciones | índice | explicación     (frase: «¿Cuál está bien escrita?»)
  c<d> frase | palabra mal o - | palabra bien o - | explicación       (caza)
d es la dificultad, de 1 a 3.
"""
import glob, json, os, re, sys

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CURSO = {"B": 4, "M": 6, "A": 9}
BLOQUES = {"NUM": ["Números y abreviaturas", ""], "VER": ["Verbos difíciles", ""], "USO": ["Se dice así", ""]}
TOK = re.compile(r"[^\W\d_]+", re.U)

C, M, META, err = {}, [], {}, []
for tanda, f in enumerate(sorted(glob.glob(os.path.join(AQUI, "reglas_nuevas", "t*.txt"))), 1):
    rid = None
    for n, ln in enumerate(open(f, encoding="utf-8"), 1):
        ln = ln.rstrip("\n")
        if not ln.strip() or ln.startswith("#"):
            continue
        donde = f"{os.path.basename(f)}:{n}"
        k, _, resto = ln.partition(" ")
        p = [x.strip() for x in resto.split(" | ")]
        if k == "@":
            rid, cat, niv, tipo, hab, tit = p
            if rid in C: err.append(f"{donde} id repetido {rid}")
            C[rid] = [tit, "", "", [], [], rid.split(".")[0], CURSO[niv]]
            META[rid] = {"cat": cat, "nivel": {"B": "Básico", "M": "Medio", "A": "Avanzado"}[niv], "tipo": tipo, "hab": hab.split(), "tanda": tanda}
        elif k == "R": C[rid][1] = resto
        elif k == "T": C[rid][2] = resto
        elif k == "E": C[rid][3] = [x.strip() for x in resto.split(" ;; " if " ;; " in resto else ";")]
        elif k == "X": C[rid][4].append(resto)
        elif k[0] in "hefc" and k[1:] in "123":
            d = int(k[1:]); m = {"c": rid, "d": d}
            try:
                if k[0] == "c":
                    q, mal, bien, x = p
                    m.update(t="caza", q=q, mal=None if mal == "-" else mal, bien=None if mal == "-" else bien, x=x)
                    if mal != "-":
                        if " " in mal or mal not in TOK.findall(q): err.append(f"{donde} «{mal}» no es una palabra de la frase")
                        if mal == bien: err.append(f"{donde} mal = bien")
                else:
                    if k[0] == "f":
                        q = "¿Cuál está bien escrita?"; ops, a, x = p
                    else:
                        q, ops, a, x = p
                    o = [s.strip() for s in ops.split(" / ")]; a = int(a)
                    m.update(t={"h": "hueco", "e": "elige", "f": "frase"}[k[0]], q=q, o=o, a=a, x=x)
                    if k[0] != "f": m["w"] = o[a]
                    if not 0 <= a < len(o) or len(o) < 2 or len(set(o)) != len(o): err.append(f"{donde} opciones")
                    if k[0] == "h" and q.count("___") != 1: err.append(f"{donde} hueco sin ___")
                    if k[0] == "e" and not (q.startswith("¿") and "?" in q): err.append(f"{donde} el enunciado no es una pregunta")
                if not x.endswith((".", "»", ")", "?", "!")): err.append(f"{donde} explicación sin punto")
                M.append(m)
            except ValueError:
                err.append(f"{donde} campos: {ln[:60]}")
        else:
            err.append(f"{donde} línea rara: {ln[:40]}")

vistos = set()
for m in M:
    clave = (m["c"], m["q"], tuple(m.get("o") or []))
    if clave in vistos: err.append(f"repetida: {m['q'][:50]}")
    vistos.add(clave)
for rid, c in C.items():
    if not (c[1] and c[2] and c[3]): err.append(f"{rid} sin regla, truco o ejemplos")
    n = sum(1 for m in M if m["c"] == rid)
    if n < 10: err.append(f"{rid} solo tiene {n} preguntas")
if err:
    print("\n".join(err)); sys.exit(1)
json.dump({"C": C, "M": M, "B": BLOQUES, "META": META}, open(os.path.join(AQUI, "datos_nuevas.json"), "w", encoding="utf-8"),
          ensure_ascii=False, separators=(",", ":"))
print(f"{len(C)} reglas, {len(M)} preguntas")
