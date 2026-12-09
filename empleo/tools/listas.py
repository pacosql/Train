#!/usr/bin/env python3
"""Listas de ofertas que sube el usuario en la caja 📋 de la tabla rápida (capturas de LinkedIn
o de cualquier web, textos pegados, .txt). La rutina las lee, cruza con lo que ya hay, busca
cada oferta que falte en la web de la empresa y la mete si encaja.

    python3 empleo/tools/listas.py descargar /tmp/r/listas   # → .txt / .jpg + índice JSON
    python3 empleo/tools/listas.py cruzar <archivo.txt>       # líneas «Empresa | Puesto | Ubicación…»
                                                              #   → ya_estan / reactivables / nuevas (JSON)
    python3 empleo/tools/listas.py hecha <id> "<resumen>"
"""
import base64
import datetime
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guardar as g  # noqa: E402


def descargar(d):
    os.makedirs(d, exist_ok=True)
    out = []
    for r in g.api("GET", "empleo_listas?select=id,created_at,tipo,nombre,contenido&procesada=eq.false&order=id"):
        if r["tipo"] == "imagen":
            f = os.path.join(d, f"lista_{r['id']}.jpg")
            open(f, "wb").write(base64.b64decode(r["contenido"].split(",", 1)[1]))
        else:
            f = os.path.join(d, f"lista_{r['id']}.txt")
            open(f, "w").write(r["contenido"])
        out.append({"id": r["id"], "tipo": r["tipo"], "nombre": r["nombre"], "subida": r["created_at"], "archivo": f})
    print(json.dumps(out, ensure_ascii=False, indent=1))


def _pal(s):
    return {w for w in re.findall(r"[a-z0-9]+", (s or "").lower()) if len(w) > 2}


def cruzar(path):
    """Cada línea con al menos dos «|» es una oferta: Empresa | Puesto | Ubicación | …"""
    items = []
    for l in open(path):
        p = [x.strip() for x in l.split("|")]
        if len(p) >= 2 and p[0] and not p[0].lower().startswith(("formato", "empresa")):
            items.append({"empresa": p[0], "puesto": p[1], "ubicacion": p[2] if len(p) > 2 else "", "resto": " | ".join(p[3:])})
    rows = g.api("GET", "empleo_ofertas?select=id,empresa,puesto,decision,activa,url,url_empresa")
    out = {"ya_estan": [], "reactivables": [], "nuevas": []}
    vistos = set()
    for it in items:
        k = (it["empresa"].lower(), it["puesto"].lower())
        if k in vistos:
            continue
        vistos.add(k)
        pw = _pal(it["puesto"])
        sc = lambda r: len(pw & _pal(r["puesto"])) / max(1, len(pw | _pal(r["puesto"])))
        de = sorted((r for r in rows if g._misma_empresa(r["empresa"], it["empresa"])), key=sc, reverse=True)
        if de and sc(de[0]) >= 0.6:
            r = de[0]
            it.update(oferta_id=r["id"], decision=r["decision"], url=r["url_empresa"] or r["url"])
            out["ya_estan" if r["activa"] else "reactivables"].append(it)
        else:
            out["nuevas"].append(it)
    print(json.dumps({k: len(v) for k, v in out.items()}))
    json.dump(out, open(path + ".cruce.json", "w"), ensure_ascii=False, indent=1)
    print("→", path + ".cruce.json")


def hecha(i, res):
    g.api("PATCH", f"empleo_listas?id=eq.{i}", {"procesada": True, "resultado": res,
          "procesada_en": datetime.datetime.now(datetime.timezone.utc).isoformat()}, "return=minimal")


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c == "descargar":
        descargar(sys.argv[2])
    elif c == "cruzar":
        cruzar(sys.argv[2])
    elif c == "hecha":
        hecha(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
