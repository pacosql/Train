"""¿Quién acierta cuando las casas de apuestas y los apostantes de la quiniela discrepan?
Usa las jornadas guardadas de quiniela15 (2024-25, 2025-26 y la actual) con % LAE y
premios reales, y las cuotas previas de football-data. También repite la simulación de
'columnas de valor' con premios reales en todas las jornadas con probabilidad para los 14."""
import os, sys, json, numpy as np, pandas as pd
import slates
from model import load, HERE
from build import Q2FD, SIGN, norm, enumerate_hits, ev14_cols, SHARE, PRICE

EXTRA = {"R. Zaragoza": "Zaragoza", "Huesca": "Huesca", "Mirandés": "Mirandes", "Cartagena": "Cartagena", "Racing Ferrol": "Ferrol",
         "Amorebieta": "Amorebieta", "Alcorcón": "Alcorcon", "Villarreal B": "Villarreal B", "Elche": "Elche", "Espanyol": "Espanol",
         "Real Oviedo": "Oviedo", "Racing": "Santander", "Valladolid": "Valladolid", "Leganés": "Leganes", "Girona": "Girona",
         "Mallorca": "Mallorca", "Las Palmas": "Las Palmas", "Levante": "Levante", "Castellón": "Castellon", "Córdoba": "Cordoba",
         "Málaga": "Malaga", "Granada": "Granada", "Almería": "Almeria", "Cádiz": "Cadiz", "Eibar": "Eibar", "Burgos": "Burgos",
         "Albacete": "Albacete", "Andorra": "Andorra", "Tenerife": "Tenerife", "Eldense": "Eldense", "Real Oviedo ": "Oviedo",
         "R. Ferrol": "Ferrol", "Leicester": "Leicester", "Southampton": "Southampton", "West Ham": "West Ham", "Wolves": "Wolves", "Burnley": "Burnley",
         "Luton": "Luton", "Sheffield United": "Sheffield United", "Cultural Leonesa": "Leonesa", "Real Madrid Castilla": "Real Madrid B"}
MAP = {**Q2FD, **EXTRA}
SEASON_DIRS = {"2425": "q15_2024", "2526": "q15_2025", "2627": "q15"}


def main():
    df = load()
    rows, jornadas, unmatched = [], [], {}
    for season, d in SEASON_DIRS.items():
        slates.CACHE = os.path.join(HERE, ".cache", d)
        cur = df[df.season == season]
        look = {(r.home, r.away): r for r in cur.itertuples()}
        for j in range(1, 90):
            if not os.path.exists(os.path.join(slates.CACHE, f"{j}.html")):
                continue
            try:
                sl = slates.parse_result(j)
            except Exception:
                continue
            ms = [r for r in sl["rows"] if r["n"] <= 14 and "sign" in r and r.get("lae")]
            if len(ms) != 14:
                continue
            P, L, T = [], [], []
            for r in ms:
                fd = look.get((MAP.get(r["home"]), MAP.get(r["away"])))
                if fd is not None and ((fd.gh, fd.ga) != (r["gh"], r["ga"]) or r["sorteado"] or np.isnan(fd.mH)):
                    fd = None
                p = np.array([fd.mH, fd.mD, fd.mA]) if fd is not None else (norm(r["apu"]) if r.get("apu") else None)
                if p is None and "Liga" in sl["comp"] or p is None and "Segunda" in sl["comp"]:
                    for nme in (r["home"], r["away"]):
                        if nme not in MAP: unmatched[nme] = unmatched.get(nme, 0) + 1
                lae = norm(r["lae"]); t = SIGN.index(r["sign"])
                if p is not None and not r["sorteado"]:
                    for k in range(3):
                        rows.append({"season": season, "p": p[k], "lae": lae[k], "y": int(t == k), "fav": int(k == int(np.argmax(lae)))})
                    rows.append({"season": season, "match": 1, "llp": -np.log(p[t]), "lll": -np.log(lae[t]),
                                 "okp": int(p.argmax() == t), "okl": int(lae.argmax() == t)})
                P.append(p); L.append(lae); T.append(t)
            pz = sl["premios"]; rec = None
            for k in ("13", "12", "11", "14", "10"):
                if k in pz and pz[k][0] > 0 and pz[k][1] > 0:
                    rec = pz[k][0] * pz[k][1] / SHARE[k]; break
            if rec and all(p is not None for p in P):
                jornadas.append((season, j, P, L, T, pz, rec))
    R = pd.DataFrame(rows)
    M = R[R.match == 1]
    print("partidos con cuota y % de apostantes:", len(M), M.groupby("season").size().to_dict())
    print("acierto casas %.3f apostantes %.3f | log loss casas %.4f apostantes %.4f" % (M.okp.mean(), M.okl.mean(), M.llp.mean(), M.lll.mean()))
    S = R[R.match != 1].copy(); S["d"] = S.p - S.lae
    print("\nSigno a signo, según cuánto discrepan (casas − apostantes):")
    out = []
    for lo, hi in ((-1, -.10), (-.10, -.05), (-.05, -.02), (-.02, .02), (.02, .05), (.05, .10), (.10, 1)):
        g = S[(S.d >= lo) & (S.d < hi)]
        out.append({"tramo": f"{int(lo*100)}..{int(hi*100)}", "n": len(g), "casas": g.p.mean(), "apostantes": g.lae.mean(), "real": g.y.mean()})
        print("  %8s n=%5d casas %.3f apostantes %.3f REAL %.3f" % (out[-1]["tramo"], len(g), g.p.mean(), g.lae.mean(), g.y.mean()))
    print("  favorito de la gente: n=%d apostantes %.3f casas %.3f REAL %.3f" % (S.fav.sum(), S[S.fav == 1].lae.mean(), S[S.fav == 1].p.mean(), S[S.fav == 1].y.mean()))
    print("\nSimulación de columnas de valor con premios reales, jornadas con los 14 partidos cubiertos:", len(jornadas))
    budgets = [16, 64, 256, 1024]
    tot = {n: [0.0, 0.0, []] for n in budgets}
    tot_p = {n: [0.0, 0.0] for n in budgets}
    for season, j, P, L, T, pz, rec in jornadas:
        lp, ev = ev14_cols(P, L, rec); hits = enumerate_hits(T)
        order = np.argsort(-ev, kind="stable"); order_p = np.argsort(-lp, kind="stable")
        prize = {k: (pz[str(k)][1] if str(k) in pz and pz[str(k)][0] > 0 else (SHARE[str(k)] * rec if k >= 13 else 0)) for k in (10, 11, 12, 13, 14)}
        for n in budgets:
            h = hits[order[:n]]; win = float(sum((h == k).sum() * prize[k] for k in prize))
            tot[n][0] += n * PRICE; tot[n][1] += win
            if win > 20 * n * PRICE / 16 and win > 500: tot[n][2].append((season, j, int(h.max()), round(win)))
            h = hits[order_p[:n]]; tot_p[n][0] += n * PRICE; tot_p[n][1] += float(sum((h == k).sum() * prize[k] for k in prize))
    for n in budgets:
        g, w, big = tot[n]
        print("  valor %5d col: gastado %7d cobrado %7d vuelve %.2f | premios gordos %s" % (n, g, w, w / g, big))
        print("  probables %5d: gastado %7d cobrado %7d vuelve %.2f" % (n, tot_p[n][0], tot_p[n][1], tot_p[n][1] / tot_p[n][0]))
    by = {}
    for season, j, *_ in jornadas: by[season] = by.get(season, 0) + 1
    print("  jornadas por temporada:", by)
    if unmatched: print("sin mapear:", sorted(unmatched.items(), key=lambda x: -x[1])[:25])
    return jornadas


if __name__ == "__main__":
    main()
