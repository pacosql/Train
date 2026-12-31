"""Experimento (31-12-2026, 44ª pasada anotada): ¿llega el once MEJOR O PEOR QUE SU ONCE HABITUAL?
El índice de producción usa el NIVEL de la nota prevista del once (local − visitante), que en
buena parte repite lo que las cuotas ya saben (equipo bueno = notas altas). Aquí se mide el
DESVÍO: nota prevista del once de hoy menos la media de la nota prevista de ese mismo equipo
en sus 6 (d6) o 12 (d12) partidos anteriores, y menos la media de lo que lleva de temporada
(dt). Variable = desvío local − desvío visitante. Se prueba (a) sumada al índice y (b) en
lugar de la nota de nivel dentro del índice (ind_d6 / ind_d12 / ind_dt).
Solo información anterior al partido. Corrección sobre base fija, España, temporada a temporada."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from scipy.optimize import minimize
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from correccion_experimento import T, D


VAR = ["d6", "d12", "dt"]


def aplica(P, xt, M, w):
    L = np.log(P) + (xt * (w[0] + M @ w[1:]))[:, None] * T[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta(P, xt, M, y, l2=1e-3):
    f = lambda w: ll_each(aplica(P, xt, M, w), y).mean() + l2 * (w ** 2).sum()
    return minimize(f, np.zeros(1 + M.shape[1]), method="BFGS").x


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
    top = C.sort_values("prob", ascending=False).groupby(k).head(11).groupby(k).prob.sum()

    names = ["nota_prev", "imp_prev", "nh", "na", "bh", "ba"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        n = [g.wn[(i, sd)] for sd in (0, 1)]; bj = [d["hab_imp"] - g.wi[(i, sd)] for sd, d in enumerate((a, b))]
        V[i] = [n[0] - n[1], bj[0] - bj[1], n[0], n[1], bj[0], bj[1]]
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))

    def indice(tr):
        a, b = F.nota_prev.to_numpy(float), F.imp_prev.to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); return x / (x[tr].std() + 1e-9)

    # desvío frente al once habitual: medias anteriores de la nota prevista del propio equipo
    F["_d"] = pd.to_datetime(F["date"]); orden = F.sort_values("_d").index
    hist = defaultdict(list); D = {k: np.full(len(F), np.nan) for k in ("d6", "d12", "dt")}
    for i in orden:
        vals = {}
        for sd, (tm, col) in enumerate(((F.home[i], "nh"), (F.away[i], "na"))):
            v = F.at[i, col]; h = hist[tm]
            if np.isfinite(v):
                hs = [x for x, s in h]; ht = [x for x, s in h if s == F.season[i]]
                vals[sd] = (v - np.mean(hs[-6:]) if len(hs) >= 3 else np.nan,
                            v - np.mean(hs[-12:]) if len(hs) >= 6 else np.nan,
                            v - np.mean(ht) if len(ht) >= 3 else np.nan)
        if len(vals) == 2:
            for j, k in enumerate(("d6", "d12", "dt")): D[k][i] = vals[0][j] - vals[1][j]
        for tm, col in ((F.home[i], "nh"), (F.away[i], "na")):
            if np.isfinite(F.at[i, col]): hist[tm].append((F.at[i, col], F.season[i]))
    for k in D: F[k] = D[k]
    ok = ok & F[["d6", "d12", "dt"]].notna().all(axis=1).to_numpy(); seas = sorted(F.season[ok].unique())
    print("con desvíos:", int(ok.sum()), "corr nivel-desvío:", {k: round(float(np.corrcoef(F.nota_prev[ok], F[k][ok])[0, 1]), 3) for k in D})

    def indice(tr, nota="nota_prev"):
        a, b = F[nota].to_numpy(float), F.imp_prev.to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); return x / (x[tr].std() + 1e-9)

    def Zm(colsv, tr):
        out = [(F[c].to_numpy(float) - F[c].to_numpy(float)[tr].mean()) / (F[c].to_numpy(float)[tr].std() + 1e-9) for c in colsv]
        return np.column_stack(out) if out else np.zeros((len(F), 0))

    def Zm_viejo(colsv, tr):
        sa, sb = F.nota_prev.to_numpy(float)[tr].std() + 1e-9, F.imp_prev.to_numpy(float)[tr].std() + 1e-9
        nh, na, bh, ba = (F[c].to_numpy(float) for c in ["nh", "na", "bh", "ba"])
        d = {"suma": (nh + na) / sa - (bh + ba) / sb, "nota_h": nh, "nota_a": na, "baj_h": bh, "baj_a": ba}
        out = [(d[c] - d[c][tr].mean()) / (d[c][tr].std() + 1e-9) for c in colsv]
        return np.column_stack(out) if out else np.zeros((len(F), 0))

    def aplica2(P, xt, M, w):
        L = np.log(P) + (xt * w[0] + M @ w[1:])[:, None] * T[None, :]
        L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)

    def ajusta2(P, xt, M, y, l2=1e-3):
        f = lambda w: ll_each(aplica2(P, xt, M, w), y).mean() + l2 * (w ** 2).sum()
        return minimize(f, np.zeros(1 + M.shape[1]), method="BFGS").x

    def corre(Pb, colsv, nota="nota_prev"):
        Q = Pb.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            xi = indice(tr, nota); M = Zm(colsv, tr); w = ajusta2(Pb[tr], xi[tr], M[tr], y[tr]); ws.append(w)
            Q[te] = aplica2(Pb[te], xi[te], M[te], w)
        return Q, ws

    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]
    tms = [ok & (F.season == s).to_numpy() for s in seas[1:]]
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        Qi, wi = corre(Pb, []); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        print("  índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f) w0 %s" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi, " ".join("%+.3f" % w[0] for w in wi)))
        for nt in VAR:
            Q, ws = corre(Pb, [], nt); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            print("  índice con %-4s en vez del nivel: %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f)" % (nt, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi))
        for cv in [[v] for v in VAR]:
            Q, ws = corre(Pb, cv); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  + %-8s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f) | w1 %s | por temp %s"
                  % (cv[0] if len(cv) == 1 else "4 lados", (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi,
                     " ".join("%+.3f" % w[1] for w in ws) if len(cv) == 1 else "-", " ".join("%+.4f" % a for a in por)))
