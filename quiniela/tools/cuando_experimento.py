"""Experimento (31-12-2026, 38ª pasada): ¿CUÁNDO importa más «quién juega»?
El índice de producción inclina el 1↔2 con un único peso, igual para todos los partidos.
Aquí se prueba si ese peso debería cambiar según el contexto (un número más por moderador,
peso = w0 + w1·moderador, moderador centrado y tipificado con solo partidos anteriores):
  liga     Primera (1) frente a Segunda (0)
  avance   fracción de la temporada ya jugada (al principio las notas están viejas)
  igual    partido igualado: −|log(p1/p2)| del modelo final
  inc_tot  incertidumbre de los dos onces previstos (11 − suma de las 11 probabilidades)
  grande   |índice| (¿solo cuentan las diferencias grandes? término no lineal)
Corrección sobre base fija, España, validación temporada a temporada."""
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


VAR = ["liga", "avance", "igual", "inc_tot", "grande"]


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

    F["liga"] = (F["div"] == "SP1").astype(float)
    F["avance"] = F.groupby(["season", "div"]).date.rank(pct=True)
    F["igual"] = -np.abs(np.log(F.bH.astype(float) / F.bA.astype(float)))

    def indice(tr):
        a, b = F.nota_prev.to_numpy(float), F.imp_prev.to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); return x / (x[tr].std() + 1e-9)

    def Zm(colsv, tr, xi):
        out = []
        for c in colsv:
            x = np.abs(xi) if c == "grande" else F[c].to_numpy(float)
            out.append((x - x[tr].mean()) / (x[tr].std() + 1e-9))
        return np.column_stack(out) if out else np.zeros((len(F), 0))

    def corre(Pb, colsv):
        Q = Pb.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            xi = indice(tr); M = Zm(colsv, tr, xi); w = ajusta(Pb[tr], xi[tr], M[tr], y[tr]); ws.append(w)
            Q[te] = aplica(Pb[te], xi[te], M[te], w)
        return Q, ws

    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]
    tms = [ok & (F.season == s).to_numpy() for s in seas[1:]]
    # descriptivo: mejora del índice de producción (1 peso) por mitades de cada moderador
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); Qi, _ = corre(Pb, [])
    gan = ll_each(Pb, y) - ll_each(Qi, y); xi_all = indice(ok)
    print("\nMejora del índice de producción por mitades de cada moderador (baja | alta):")
    for v in VAR:
        x = (np.abs(xi_all) if v == "grande" else F[v].to_numpy(float))[te_all]
        hi_ = x > np.median(x) if v != "liga" else x > 0.5
        print("  %-8s %+.5f (n=%d) | %+.5f (n=%d)" % (v, gan[te_all][~hi_].mean(), (~hi_).sum(), gan[te_all][hi_].mean(), hi_.sum()))

    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        Qi, _ = corre(Pb, []); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        print("  índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        for cv in [[v] for v in VAR] + [VAR]:
            Q, ws = corre(Pb, cv); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  peso según %-8s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f) | w1 %s | por temp %s"
                  % (cv[0] if len(cv) == 1 else "los 5", (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi,
                     " ".join("%+.3f" % w[1] for w in ws) if len(cv) == 1 else "-", " ".join("%+.4f" % a for a in por)))
