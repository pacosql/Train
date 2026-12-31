"""Experimento (31-12-2026, 39ª pasada): ¿«quién juega» mueve el EMPATE?
El índice de producción solo inclina el partido hacia el 1 o hacia el 2 (local − visitante).
Aquí se prueban variables SIMÉTRICAS (no dicen quién es mejor, sino cómo llegan los dos a la
vez) que actúan sobre la X, con solo partidos anteriores y el once previsto:
  gap      |índice de quién juega| (cuanto más desigual llegan, ¿menos empate?)
  baj_tot  impacto previsto ausente del local + del visitante (los dos con bajas)
  nota_tot nota prevista del once local + visitante (partido de mucho o poco nivel)
  inc_tot  incertidumbre de los dos onces: 11 − suma de las 11 probabilidades más altas
  baj_min  la menor de las dos bajas (los DOS equipos mermados a la vez)
Corrección sobre base fija: primero el índice de producción (dirección 1↔2), después un número
sobre la dirección del empate para cada variable. España, validación temporada a temporada."""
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

VAR = ["gap", "baj_tot", "nota_tot", "inc_tot", "baj_min"]


def aplica(P, xt, xd, w):
    L = np.log(P) + xt[:, None] * w[0] * T[None, :] + (xd @ w[1:])[:, None] * D[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta(P, xt, xd, y, l2=1e-3):
    f = lambda w: ll_each(aplica(P, xt, xd, w), y).mean() + l2 * (w ** 2).sum()
    return minimize(f, np.zeros(1 + xd.shape[1]), method="BFGS").x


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

    names = ["nota_prev", "imp_prev", "baj_tot", "nota_tot", "inc_tot", "baj_min"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        n = [g.wn[(i, sd)] for sd in (0, 1)]; bj = [d["hab_imp"] - g.wi[(i, sd)] for sd, d in enumerate((a, b))]
        inc = [11 - top[(i, sd)] for sd in (0, 1)]
        V[i] = [n[0] - n[1], bj[0] - bj[1], bj[0] + bj[1], n[0] + n[1], inc[0] + inc[1], min(bj)]
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))

    def indice(tr):
        a, b = F.nota_prev.to_numpy(float), F.imp_prev.to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); return x / (x[tr].std() + 1e-9)

    def Zd(colsv, tr, xi):
        out = []
        for c in colsv:
            x = np.abs(xi) if c == "gap" else F[c].to_numpy(float)
            out.append((x - x[tr].mean()) / (x[tr].std() + 1e-9))   # centradas: no tocan el empate medio
        return np.column_stack(out) if out else np.zeros((len(F), 0))

    def corre(Pb, colsv):
        Q = Pb.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            xi = indice(tr); X = Zd(colsv, tr, xi); w = ajusta(Pb[tr], xi[tr], X[tr], y[tr]); ws.append(w)
            Q[te] = aplica(Pb[te], xi[te], X[te], w)
        return Q, ws

    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]
    tms = [ok & (F.season == s).to_numpy() for s in seas[1:]]
    # descriptivo: empates reales frente a la X del modelo final, por tercios de cada variable
    xi_all = indice(ok)
    print("\nEmpates reales frente a la X del final, por tercios (bajo / medio / alto):")
    for v in VAR:
        x = (np.abs(xi_all) if v == "gap" else F[v].to_numpy(float))[te_all]
        q = np.quantile(x, [1 / 3, 2 / 3]); b = np.digitize(x, q)
        print("  %-8s" % v, " | ".join("real %.3f final %.3f (n=%d)" % ((Y[b == j] == 1).mean(), F.bD.to_numpy()[te_all][b == j].mean(), (b == j).sum()) for j in range(3)))

    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        Qi, _ = corre(Pb, []); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        print("  índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        for cv in [[v] for v in VAR] + [VAR]:
            Q, ws = corre(Pb, cv); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  índice + %-9s sobre X  %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f) | peso %s | por temp %s"
                  % ("+".join(cv) if len(cv) == 1 else "las 5", (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi,
                     " ".join("%+.3f" % w[1] for w in ws) if len(cv) == 1 else "-", " ".join("%+.4f" % a for a in por)))
