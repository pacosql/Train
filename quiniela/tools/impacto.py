"""¿Con qué jugadores gana cada equipo? Para cada jugador: diferencia de goles del equipo
(corregida por rival y campo) cuando es titular frente a cuando está en la plantilla pero no
sale, usando los onces reales de quiniela_onces. Lo cruza con la última foto de alineaciones
probables para decir, partido a partido de la próxima jornada, qué jugadores influyentes
están en duda. Escribe quiniela/impacto.json. Necesita SUPABASE_ACCESS_TOKEN."""
import json, os, re, sys, time
from collections import defaultdict
import numpy as np
from onces import sql
from alineaciones import get, LIGAS

HERE = os.path.dirname(os.path.abspath(__file__))
SHRINK = 8.0


def load():
    rows, off = [], 0
    while True:
        r = sql("select liga, temporada, fecha, slug, local, visitante, goles_local, goles_visitante, titulares_local, titulares_visitante, "
                "suplentes_local, suplentes_visitante from quiniela_onces where fecha is not null order by fecha, partido_id limit 1000 offset %d" % off)
        rows += r; off += 1000
        if len(r) < 1000:
            return rows


def residuals(rows):
    """Elo sencillo partido a partido; residuo = diferencia de goles real − esperada."""
    elo = defaultdict(lambda: 1500.0)
    d, gd = [], []
    for r in rows:
        diff = elo[r["local"]] - elo[r["visitante"]]
        d.append(diff); g = r["goles_local"] - r["goles_visitante"]; gd.append(g)
        e = 1 / (1 + 10 ** (-(diff + 60) / 400)); s = 1 if g > 0 else .5 if g == 0 else 0
        k = 20 * (1 if abs(g) <= 1 else 1.5 if abs(g) == 2 else 1.75)
        elo[r["local"]] += k * (s - e); elo[r["visitante"]] -= k * (s - e)
    d, gd = np.array(d), np.array(gd)
    b, a = np.polyfit(d, gd, 1)
    return gd - (a + b * d)


def names_and_probs():
    """id -> nombre y probabilidad de titularidad, de las páginas de la próxima jornada."""
    info, partidos = {}, []
    for liga, url in LIGAS.items():
        found = re.findall(r'href="(https://www\.futbolfantasy\.com/partidos/(\d+)-([^"]+))"', get(url))
        first = int(found[0][1])
        links = sorted({(l, int(i), s) for l, i, s in found if abs(int(i) - first) < 60}, key=lambda x: x[1])
        for link, _, slug in links[-(10 if liga == "laliga" else 11):]:
            h = get(link)
            marks = [(m.start(), m.group(1)) for m in re.finditer(r'class="[^"]*(?:alineacion_superwrapper|match-p11-side)[^"]*?\b(?:row-)?(local|visitante)\b', h)]
            ids = {"local": [], "visitante": []}
            for m in re.finditer(r'<div class="jugador_(\d+)[^"]*"[^>]*?data-onceFF="([^"]*)"[^>]*>\s*<a class="camiseta[^>]*?data-probabilidad="(\d+)%"[^>]*?data-target="#(opcion-jugador-\d+)"', h, re.S):
                pid = int(m.group(1)); side = None
                for pos, s in marks:
                    if pos < m.start(): side = s
                    else: break
                k = h.find('id="%s"' % m.group(4))
                n = re.search(r'jugadores/((?!ficha)[a-z0-9-]+)', h[k:k + 40000]) if k >= 0 else None
                info[pid] = {"nombre": n.group(1).replace("-", " ").title() if n else str(pid), "prob": int(m.group(3)), "once": m.group(2)}
                if side: ids[side].append(pid)
            t = re.search(r"<title>\s*(.+?) (?:-|vs\.?) (.+?) [-|]", h)
            partidos.append({"liga": liga, "slug": slug, "ids": ids})
            time.sleep(0.5)
    return info, partidos


def main():
    rows = load()
    res = residuals(rows)
    seasons = sorted({r["temporada"] for r in rows})[-2:]            # esta temporada y la anterior
    con, sin = defaultdict(list), defaultdict(list)
    pts_con, pts_sin = defaultdict(list), defaultdict(list)
    for r, e in zip(rows, res):
        if r["temporada"] not in seasons:
            continue
        g = r["goles_local"] - r["goles_visitante"]
        for side, sign in (("local", 1), ("visitante", -1)):
            pts = 3 if sign * g > 0 else 1 if g == 0 else 0
            for p in r["titulares_" + side]:
                con[p].append(sign * e); pts_con[p].append(pts)
            for p in r["suplentes_" + side]:
                sin[p].append(sign * e); pts_sin[p].append(pts)
    info, partidos = names_and_probs()
    out = []
    for m in partidos:
        d = {"liga": m["liga"], "slug": m["slug"]}
        for side in ("local", "visitante"):
            lst = []
            for p in m["ids"][side]:
                a, b = con.get(p, []), sin.get(p, [])
                if len(a) < 8 or len(b) < 4:
                    continue
                n_eff = 2 * len(a) * len(b) / (len(a) + len(b))
                raw = float(np.mean(a) - np.mean(b))
                lst.append({"id": p, **info[p], "con": len(a), "sin": len(b), "pts_con": round(float(np.mean(pts_con[p])), 2),
                            "pts_sin": round(float(np.mean(pts_sin[p])), 2), "impacto_bruto": round(raw, 2),
                            "impacto": round(raw * n_eff / (n_eff + SHRINK), 2)})
            lst.sort(key=lambda x: -x["impacto"])
            d[side] = lst
            d["riesgo_" + side] = round(sum(x["impacto"] * (1 - x["prob"] / 100) for x in lst if x["impacto"] > 0), 2)
        out.append(d)
    json.dump({"temporadas": seasons, "partidos": out}, open(os.path.join(os.path.dirname(HERE), "impacto.json"), "w"), ensure_ascii=False, indent=0)
    for d in out:
        print("\n" + d["slug"], "| goles en riesgo: local", d["riesgo_local"], "visitante", d["riesgo_visitante"])
        for side in ("local", "visitante"):
            for x in d[side][:3]:
                print("   %-9s %-24s titular %3d%% | con él %.2f pts (%d) sin él %.2f pts (%d) | impacto %+.2f goles" % (side, x["nombre"], x["prob"], x["pts_con"], x["con"], x["pts_sin"], x["sin"], x["impacto"]))


if __name__ == "__main__":
    main()
