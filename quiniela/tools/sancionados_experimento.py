"""Experimento (31-12-2026, 31ª pasada): SANCIONADOS en el índice de «quién juega».
quiniela_eventos dice quién vio la quinta amarilla de su ciclo, una doble amarilla o una
roja directa en el partido anterior de su equipo: ese jugador no puede jugar el siguiente
partido de liga, y eso se sabe seguro antes de cerrar la quiniela. La probabilidad de
titularidad aprendida (la del índice de producción) no lo ve: al sancionado, que suele
venir de ser titular, le da una probabilidad alta.
Se mide, con validación temporal por temporada:
  0) comprobación del dato: ¿cuántos «sancionados» salen de titulares de verdad?
  1) el índice de producción tal cual (referencia)
  2) indice_sanc: el mismo índice con probabilidad 0 para los sancionados
  3) variables sueltas local − visitante: n_sanc (nº de sancionados), prob_sanc (suma de la
     probabilidad de salir que tenían), nota_sanc e imp_sanc (calidad e impacto que se pierde)
     solas y añadidas al índice de producción."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from lineas_experimento import aplica, ajusta
from onces import sql

SANC = {"Quinta amarilla de su ciclo", "Doble amarilla", "Roja directa"}


def sancionados(F):
    """Por partido: (sancionados del local, sancionados del visitante, se_sabe_local, se_sabe_visitante).
    Solo cuenta la tarjeta del partido de liga inmediatamente anterior del equipo."""
    ev = defaultdict(dict); vistos = set(); off = 0
    while True:
        rows = sql("select partido_id, jugador_id, ev from quiniela_eventos order by partido_id, jugador_id limit 20000 offset %d" % off)
        for r in rows:
            vistos.add(r["partido_id"])
            if r["ev"]:
                e = set(r["ev"].split("|"))
                if e & SANC and "Roja quitada por el comité" not in e: ev[r["partido_id"]][r["jugador_id"]] = sorted(e & SANC)[0]
        off += len(rows)
        if len(rows) < 20000: break
    pend = {}; out = []
    for r in F.itertuples(index=False):
        out.append((pend.get(r.home, {}), pend.get(r.away, {}), r.home in pend, r.away in pend))
        con = r.partido_id == r.partido_id and r.partido_id in vistos
        for team, xi, su in ((r.home, r.tl, r.sl), (r.away, r.tv, r.sv)):
            if not con or not isinstance(xi, list): pend.pop(team, None); continue
            pl = set(xi) | set(su if isinstance(su, list) else [])
            pend[team] = {p: t for p, t in ev.get(r.partido_id, {}).items() if p in pl}
    return out


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ["bH", "bD", "bA", "oH", "oD", "oA"]: Fall[c] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
        Fall.loc[te, ["oH", "oD", "oA"]] = model.Softmax().fit(model.xmat(Fall[tr], model.OWN), yall[tr]).predict(model.xmat(Fall[te], model.OWN))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = puntos(); P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S = pasada(F, pm)
    SA = sancionados(F)

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c + (SA[i][side].get(c[0], ""), SA[i][2 + side]))
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit", "tipo", "sabe"])
    C["sanc"] = (C.tipo != "").astype(float)
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()].copy()
    k = ["i", "side"]

    print("0) comprobación del dato. Candidatos: %d, con el partido anterior en quiniela_eventos: %d, sancionados: %d"
          % (len(C), int(C.sabe.sum()), int(C.sanc.sum())))
    for t, gdf in C[C.sanc == 1].groupby("tipo"):
        print("   %-28s n=%4d  salieron de titulares %.3f  (probabilidad aprendida media %.3f)" % (t, len(gdf), gdf.tit.mean(), gdf.prob.mean()))
    print("   por temporada: " + "  ".join("%s n=%d tit %.3f" % (s, len(g_), g_.tit.mean()) for s, g_ in C[C.sanc == 1].groupby("season")))
    print("   no sancionados que venían de ser titulares: salieron %.3f" % C[(C.sanc == 0) & (C.s1 == 1)].tit.mean())

    C["w"] = C.prob / C.groupby(k).prob.transform("sum")
    C["prob2"] = C.prob * (1 - C.sanc)
    C["w2"] = C.prob2 / C.groupby(k).prob2.transform("sum")
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11, wn2=C.w2 * C.nota, wi2=C.w2 * C.imp * 11,
                 ns=C.sanc, ps=C.sanc * C.prob, qs=C.sanc * C.prob * (C.nota - 6.8), is_=C.sanc * C.prob * C.imp).groupby(k)[["wn", "wi", "wn2", "wi2", "ns", "ps", "qs", "is_"]].sum()
    sabe = C.groupby(k).sabe.first()
    hab_imp = {(i, sd): d["hab_imp"] for i, ab in enumerate(S) for sd, d in enumerate(ab) if d is not None}
    names = ["nota_prev", "imp_prev", "nota_s", "imp_s", "n_sanc", "prob_sanc", "nota_sanc", "imp_sanc"]
    V = np.full((len(F), len(names)), np.nan); nsab = 0
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        if not (sabe[(i, 0)] and sabe[(i, 1)]): nsab += 1; continue
        v = []
        for sd in (0, 1):
            q = g.loc[(i, sd)]
            v.append([q.wn, hab_imp[(i, sd)] - q.wi, q.wn2, hab_imp[(i, sd)] - q.wi2, q.ns, q.ps, q.qs, q.is_])
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("partidos fuera por no tener los eventos del partido anterior de algún equipo:", nsab)
    print("temporadas:", seas, "n con todo:", int(ok.sum()), "| partidos con algún sancionado: %d" % int((ok & ((g.ns.groupby(level=0).sum().reindex(range(len(F))).fillna(0) > 0).to_numpy())).sum()))

    def Z(colsv, tr):
        out = []
        for c in colsv:
            if c in ("indice", "indice_sanc"):
                a, b = (F[n].to_numpy(float) for n in (("nota_prev", "imp_prev") if c == "indice" else ("nota_s", "imp_s")))
                x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9)
            else: x = F[c].to_numpy(float)
            out.append(x / (x[tr].std() + 1e-9))
        return np.column_stack(out)

    def corre(Pb, colsv):
        Q = Pb.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            X = Z(colsv, tr); w = ajusta(Pb[tr], X[tr], y[tr]); ws.append(w)
            Q[te] = aplica(Pb[te], X[te], w)
        return Q, ws

    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]
    hay = (F.n_sanc.abs() > 0).to_numpy()[te_all] | (F.prob_sanc.abs() > 0).to_numpy()[te_all]
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        Qi, wi = corre(Pb, ["indice"]); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("  1) índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        Q, ws = corre(Pb, ["indice_sanc"]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
        por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in (ok & (F.season == s).to_numpy() for s in seas[1:])]
        print("  2) índice con sancionados a 0: %.4f / %.5f  frente al de producción %+.5f (IC95 %+.5f a %+.5f) | por temp %s | solo partidos con diferencia de sancionados (n=%d) %+.5f"
              % ((Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.4f" % a for a in por), hay.sum(), (li - l)[hay].mean()))
        for v in names[4:]:
            Q, ws = corre(Pb, [v]); l = ll_each(Q[te_all], Y); lo, hi = ic(lb - l)
            print("  3A) +%-10s %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso %s" % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, " ".join("%+.3f" % w[0] for w in ws)))
        for v in names[4:]:
            Q, ws = corre(Pb, ["indice", v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            print("  3B) indice+%-10s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f)  peso var %s" % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.3f" % w[1] for w in ws)))
    print("\nLectura directa (resultado medio del local, real / cuotas):")
    sc = np.where(y == 0, 1.0, np.where(y == 1, 0.5, 0.0)); em = (F.mH + 0.5 * F.mD).to_numpy(float)
    for nm, m in (("más sancionados el local", te_all & (F.n_sanc > 0).to_numpy()), ("igual", te_all & (F.n_sanc == 0).to_numpy()), ("más sancionados el visitante", te_all & (F.n_sanc < 0).to_numpy()),
                  ("local pierde ≥0,7 de titularidad más", te_all & (F.prob_sanc >= 0.7).to_numpy()), ("visitante pierde ≥0,7 más", te_all & (F.prob_sanc <= -0.7).to_numpy())):
        print("  %-38s %.3f / %.3f (n=%d, ±%.3f)" % (nm, sc[m].mean(), em[m].mean(), m.sum(), 1.96 * sc[m].std() / np.sqrt(m.sum())))
