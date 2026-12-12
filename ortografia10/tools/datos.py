"""Genera ortografia10/datos.json a partir del material validado de orto/.

    python3 ortografia10/tools/datos.py

- P: palabras  [palabra, [faltas típicas], [ini, fin] | null, [opciones] | null, competencia, dificultad]
- M: ejercicios hechos a mano de orto/datos/manual (hueco, elige, caza, frase, parejas)
- F: frases reales de prensa que contienen una palabra de P: [frase, índice en P]
- C: competencias {id: [nombre, regla, truco, ejemplos, excepciones, bloque, curso]}
- W: todas las palabras de orto (4+ letras), para el Panal
- B: bloques {id: [nombre, emoji]} · CU: cursos
"""
import json, os, re, random

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORTO = os.path.join(RAIZ, "orto", "datos")
SAL = os.path.join(RAIZ, "ortografia10", "datos.json")
random.seed(10)

pal = json.load(open(os.path.join(ORTO, "palabras.json")))
comp = json.load(open(os.path.join(ORTO, "competencias.json")))
frases = json.load(open(os.path.join(ORTO, "frases.json")))

# Palabras: nos quedamos con las que tienen alguna falta típica, sin repetir
# (palabra, competencia) y con las más frecuentes primero.
P, vistos = [], set()
for p in sorted(pal, key=lambda p: -p.get("f", 0)):
    if not p.get("alts") or (p["w"], p["c"]) in vistos or " " in p["w"]:
        continue
    vistos.add((p["w"], p["c"]))
    P.append([p["w"], p["alts"][:3], p.get("g"), p.get("op"), p["c"], p.get("d", 2)])

P = P[:4000]

# Revisión del 12 de diciembre de 2026: en las opciones de letra (op) no puede
# haber ninguna que forme otra palabra correcta («que» con c da «ce», «queso»
# da «ceso», «consciente» con s da «consiente», «intención» con s da
# «intensión»…), porque el juego la daría por falta. Se comprobó todo P con un
# diccionario (hunspell es); estas son las opciones que se quitan.
OPCION_QUE_ES_PALABRA = {"que": "c", "quien": "c", "quienes": "c", "queda": "c", "parque": "c", "quedan": "c", "toque": "c", "quinto": "c", "quede": "c", "quinta": "c", "queso": "c", "parques": "c", "queja": "c", "queden": "c", "intención": "s", "consciente": "s", "conscientes": "s", "ascender": "c"}
for p in P:
    q = OPCION_QUE_ES_PALABRA.get(p[0])
    if q and p[3] and q in p[3] and p[2] and p[0][p[2][0]:p[2][1]] != q:
        p[3] = [o for o in p[3] if o != q]

# Frases de prensa con una palabra «traicionera» dentro (para cazar la falta).
idx = {}
for i, p in enumerate(P):
    idx.setdefault(p[0], i)
F, usadas = [], {}
for s in frases:
    if not (40 <= len(s) <= 120) or not s[0].isupper():
        continue
    toks = re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+", s)
    cand = [t for t in toks if t in idx and len(t) > 3]
    if not cand:
        continue
    t = random.choice(cand)
    if usadas.get(t, 0) >= 2:
        continue
    usadas[t] = usadas.get(t, 0) + 1
    F.append([s, idx[t]])
random.shuffle(F)
F = F[:1500]

# Revisión de diciembre de 2026: las frases de prensa (F) se leyeron una a una y
# se quitaron o corrigieron las que tenían faltas, nombres borrados o frases
# rotas. Esa lista revisada vive en datos.json: si existe, se conserva tal cual
# (y también B, que va sin emojis). Para volver a generar F desde cero, borra
# datos.json… y revisa de nuevo las frases a mano.
PREV = json.load(open(SAL)) if os.path.exists(SAL) else {}
if PREV.get("F"):
    F = [f for f in PREV["F"] if f[1] < len(P) and P[f[1]][0] in re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+", f[0])]

# Ejercicios de prensa (pares_minimos) descartados en esa revisión: frases rotas
# o con errores que no se pueden arreglar sin inventar.
M_QUITAR = ["el 1,90 metros de alto interior", "Actualmente también elabora y soluciones", "que había intercambiado con la propietaria",
            "penalti shootout", "era el ___ fuerte para mostrar", "piloto de etiqueta para ___ en México",
            "del ___ también de quienes son sus referentes", "Además de Alcaraz y Ferrero,,", "de desde fuera del área",
            "se compone de una serie de que", "a éstos se suman creadores", "participación en '',",
            "La amistad y el ___ no es una mercancía", "Uno de los aspectos clave de en Netflix", "poniéndome divino el cuerpo",
            "delataron que el influencer"]
# «aces» es el plural de «as»: no sirve como falta de «haces».
for p in P:
    if p[0] == "haces" and p[1] == ["aces"]:
        p[0], p[1] = "hacéis", ["acéis"]

M = []
for f in ["acentuacion", "adultos", "homofonos", "puntuacion", "pares_minimos"]:
    for it in json.load(open(os.path.join(ORTO, "manual", f + ".json"))):
        if f == "pares_minimos" and any(q in (it.get("q") or "") for q in M_QUITAR):
            continue
        it = {k: v for k, v in it.items() if k in ("c", "t", "d", "q", "o", "a", "w", "x", "mal", "bien", "pares")}
        M.append(it)

C = {}
for c in comp["competencias"]:
    lec = c.get("lec") or {}
    C[c["id"]] = [c["n"], lec.get("regla", ""), lec.get("truco", ""), lec.get("ej", []), lec.get("exc", []), c["b"], c.get("c", 0)]

B = PREV.get("B") or {b["id"]: [b["n"], b["e"]] for b in comp["bloques"]}
CU = comp["cursos"]
W = sorted({p["w"] for p in pal if re.fullmatch(r"[a-záéíóúñü]+", p["w"]) and len(p["w"]) >= 4})
json.dump({"W": W, "P": P, "F": F, "M": M, "C": C, "B": B, "CU": CU}, open(SAL, "w"), ensure_ascii=False, separators=(",", ":"))
print(f"P={len(P)} F={len(F)} M={len(M)} C={len(C)} -> {os.path.getsize(SAL) // 1024} KB")
