"""Experimento (31-12-2026, 29ª pasada): probabilidad de que jueguen los titulares y las
estrellas, y fondo de banquillo, con la probabilidad de titularidad PREVISTA.
El índice de producción (27ª pasada) resume el once previsto en una nota media y un impacto.
Aquí se mide lo que Paco pidió con sus palabras, todo con datos anteriores al partido:
  p_tit     probabilidad media de salir de los 11 habituales (más titularidades en los 8 últimos)
  p_estr    probabilidad media de salir de las 3 estrellas (los 3 habituales con más nota Sofascore)
  estr_riesgo  suma, sobre las 3 estrellas, de (nota de la estrella − nota media de los habituales)
               × (1 − probabilidad de salir): calidad de estrella que se puede perder
  banq      nota prevista del banquillo: media de la nota de los convocados del último partido
            ponderada por (1 − probabilidad de salir)
  fondo     banq − nota prevista del once (cuánto se pierde al tirar de banquillo)
Variables local − visitante. A) cada una sola sobre base fija; B) añadida al índice de producción."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from lineas_experimento import aplica, ajusta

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

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()].copy()
    k = ["i", "side"]
    C["w"] = C.prob / C.groupby(k).prob.transform("sum")
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11).groupby(k)[["wn", "wi"]].sum()
    H = C.sort_values(["r8", "s1", "prob"], ascending=False).groupby(k).head(11)
    p_tit = H.groupby(k).prob.mean(); hab_nota = H.groupby(k).nota.mean()
    E = H.sort_values("nota", ascending=False).groupby(k).head(3).copy()
    E["exc"] = (E.nota - E.set_index(k).index.map(hab_nota).to_numpy()) * (1 - E.prob)
    p_estr = E.groupby(k).prob.mean(); estr_riesgo = E.groupby(k).exc.sum()
    B = C[C.c1 == 1].assign(q=lambda d: 1 - d.prob); B = B.assign(qn=B.q * B.nota).groupby(k)[["qn", "q"]].sum()
    banq = B.qn / B.q
    print("medias: p_tit %.3f  p_estr %.3f  nota once prevista %.3f  nota banquillo %.3f" % (p_tit.mean(), p_estr.mean(), g.wn.mean(), banq.mean()))

    hab_imp = {(i, sd): d["hab_imp"] for i, ab in enumerate(S) for sd, d in enumerate(ab) if d is not None}
    names = ["nota_prev", "imp_prev", "p_tit", "p_estr", "estr_riesgo", "banq", "fondo"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None: continue
        if any((i, sd) not in x.index for sd in (0, 1) for x in (g, p_tit, p_estr, banq)): continue
        v = [[g.wn[(i, sd)], hab_imp[(i, sd)] - g.wi[(i, sd)], p_tit[(i, sd)], p_estr[(i, sd)], estr_riesgo[(i, sd)], banq[(i, sd)], banq[(i, sd)] - g.wn[(i, sd)]] for sd in (0, 1)]
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))
    print("correlación:\n", F.loc[ok, names].corr().round(2))

    def Z(colsv, tr):
        out = []
        for c in colsv:
            if c == "indice":
                a, b = F.nota_prev.to_numpy(float), F.imp_prev.to_numpy(float)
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
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        Qi, wi = corre(Pb, ["indice"]); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("  índice de producción solo: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        for v in names[2:]:
            Q, ws = corre(Pb, [v]); l = ll_each(Q[te_all], Y); lo, hi = ic(lb - l)
            por = [(ll_each(Pb[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in (ok & (F.season == s).to_numpy() for s in seas[1:])]
            print("  A) +%-11s %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso %s | por temp %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, " ".join("%+.3f" % w[0] for w in ws), " ".join("%+.4f" % a for a in por)))
        for v in names[2:]:
            Q, ws = corre(Pb, ["indice", v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            print("  B) indice+%-11s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f)  peso var %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.3f" % w[1] for w in ws)))
    print("\nLectura directa (resultado medio del local, real / cuotas), 20 % más alto y más bajo de cada variable:")
    sc = np.where(y == 0, 1.0, np.where(y == 1, 0.5, 0.0)); em = (F.mH + 0.5 * F.mD).to_numpy(float)
    for v in names[2:]:
        x = F[v].to_numpy(float); hi_, lo_ = np.nanpercentile(x[te_all], 80), np.nanpercentile(x[te_all], 20)
        for nm, m in (("alto", te_all & (x >= hi_)), ("bajo", te_all & (x <= lo_))):
            print("  %s %s: %.3f / %.3f (n=%d, ±%.3f)" % (v, nm, sc[m].mean(), em[m].mean(), m.sum(), 1.96 * sc[m].std() / np.sqrt(m.sum())))
