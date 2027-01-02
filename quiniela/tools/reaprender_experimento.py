"""Experimento (02-01-2027, rutina id 82): ¿cada cuánto hay que reaprender el PESO del índice?
En todas las validaciones el peso del índice «quién juega» de una temporada se aprende solo
con las temporadas ANTERIORES y se deja quieto toda la temporada. En producción, en cambio,
`quienjuega.py` lo aprende con todos los partidos jugados hasta hoy. ¿Gana algo reaprenderlo
dentro de la temporada? Declarado antes de mirar:
  principal   peso (y desviación típica) reaprendidos cada 40 partidos con TODOS los
              partidos anteriores por fecha (también los de la temporada en curso)
  secundarias lo mismo cada 10 y cada 100 partidos; y solo con los últimos 760 partidos
              (unas dos temporadas de Primera) cada 40
Mismos partidos de prueba que siempre (los de la segunda temporada con once en adelante).
Todo con información anterior a cada partido."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from scipy.optimize import minimize
import model, sb
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from notas_experimento import DEC, KS, N

K = 10.0
PESOS = {"prod": 1.0}


T = np.array([1.0, 0.0, -1.0]); D = np.array([-0.5, 1.0, -0.5])


def aplica_d(P, x, w, dire):
    L = np.log(P) + x[:, None] * (w[0] * dire)[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta_d(P, x, y, dire, l2=1e-3):
    return minimize(lambda w: ll_each(aplica_d(P, x, w, dire), y).mean() + l2 * (w ** 2).sum(), np.zeros(1), method="BFGS").x


from veterania_experimento import pasada


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ["bH", "bD", "bA"]: Fall[c] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    fo, fp = sb.onces_y_puntos(lambda: (_ for _ in ()).throw(RuntimeError("solo copia")), lambda: None)
    o = onces(fo).drop_duplicates(["temporada", "home", "away"]); P = pd.DataFrame(fp)
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S, cu = pasada(F, pm)
    print("notas de titular: %d (media %.3f) | notas de suplente que entró: %d (media %.3f)" % (cu[0], cu[2] / cu[0], cu[1], cu[3] / max(cu[1], 1)))


    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "imp", "tit", "prod", "ecar", "eclub"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()]
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    gp = (C.w * C["prod"]).groupby([C.i, C.side]).sum()
    gi = (C.w * C.imp * 11).groupby([C.i, C.side]).sum()
    EX = ["exp_car", "exp_club", "exp_nue"]
    g1 = (C.w * C.ecar).groupby([C.i, C.side]).sum(); g2 = (C.w * C.eclub).groupby([C.i, C.side]).sum()
    print("titularidades previas (log) del once previsto: carrera media %.3f (desv. %.3f) | club media %.3f (desv. %.3f)" % (g1.mean(), g1.std(), g2.mean(), g2.std()))
    ex = {k: (g1[k], g2[k]) for k in g1.index}
    names = ["prod", "imp"] + EX
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in ex or (i, 1) not in ex: continue
        V[i] = [gp[(i, 0)] - gp[(i, 1)], (a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)])] + [ex[(i, 0)][0] - ex[(i, 1)][0], ex[(i, 0)][1] - ex[(i, 1)][1], (ex[(i, 0)][0] - ex[(i, 0)][1]) - (ex[(i, 1)][0] - ex[(i, 1)][1])]
    V = pd.DataFrame(V, columns=names)
    print("correlaciones (local − visitante):\n", V.corr().round(2))
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & V.notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
    print("temporadas:", seas, "n medido:", len(Y), "| final sin índice %.4f / %.5f" % ((Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
    rng = np.random.default_rng(0); B = rng.integers(0, len(Y), (2000, len(Y)))

    DIR = {k: T for k in EX}

    def corre_d(x, Pbase, dire):
        Q = Pbase.copy(); ws = []; por = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            sd = x[tr].std() + 1e-9
            w = ajusta_d(Pbase[tr], x[tr] / sd, y[tr], dire); ws.append(w[0])
            Q[te] = aplica_d(Pbase[te], x[te] / sd, w, dire)
            por.append((ll_each(Pbase[te], y[te]) - ll_each(Q[te], y[te])).mean())
        return Q, ws, por

    def corre(xf, Pbase, k=1):
        Q = Pbase.copy(); ws = []; por = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            x = xf(tr); sd = x[tr].std() + 1e-9
            w = ajusta(Pbase[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
            Q[te] = aplica(Pbase[te], x[te] / sd, w)
            por.append((ll_each(Pbase[te], y[te]) - ll_each(Q[te], y[te])).mean())
        return Q, ws, por

    a_, b_ = V["prod"].to_numpy(float), V["imp"].to_numpy(float)
    Qp, ws, por = corre(lambda tr: a_ / (a_[tr].std() + 1e-9) - b_ / (b_[tr].std() + 1e-9), Pb)
    lp = ll_each(Qp[te_all], Y); d = lb - lp; bs = d[B].mean(1)
    print("índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qp[te_all].argmax(1) == Y).mean(), lp.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))


    def informe(nom, Q, ws):
        d = lp - ll_each(Q[te_all], Y); bs = d[B].mean(1)
        por = [(ll_each(Qp[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in [ok & (F.season == s).to_numpy() for s in seas[1:]]]
        liga = [(ll_each(Qp[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in [te_all & (F["div"] == dv).to_numpy() for dv in ("SP1", "SP2")]]
        print("  %-26s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f) | por temp %s | Primera %+.5f Segunda %+.5f | peso medio %.3f (mín %.3f, máx %.3f)" % (
            nom, (Q[te_all].argmax(1) == Y).mean(), ll_each(Q[te_all], Y).mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
            " ".join("%+.5f" % a for a in por), liga[0], liga[1], np.mean(ws), np.min(ws), np.max(ws)))

    orden = np.argsort(pd.to_datetime(F.date).to_numpy(), kind="stable")
    idx_ok = [i for i in orden if ok[i]]; pos_te = [k for k, i in enumerate(idx_ok) if te_all[i]]

    def bloques(paso, ventana=None):
        Q = Pb.copy(); ws = []
        for k0 in range(pos_te[0], len(idx_ok), paso):
            tr = np.array(idx_ok[max(0, k0 - ventana) if ventana else 0:k0]); te = np.array(idx_ok[k0:k0 + paso])
            x = a_ / (a_[tr].std() + 1e-9) - b_ / (b_[tr].std() + 1e-9); sd = x[tr].std() + 1e-9
            w = ajusta(Pb[tr], x[tr] / sd, y[tr], 1); ws.append(w[0])
            Q[te] = aplica(Pb[te], x[te] / sd, w)
        return Q, ws

    print("pesos de producción por temporada:", " ".join("%+.3f" % w for w in ws))
    print("\nfrente al índice de producción (peso fijo por temporada); positivo = mejora:")
    for nom, paso, ven in (("cada 40 (principal)", 40, None), ("cada 10", 10, None), ("cada 100", 100, None), ("cada 40, últimos 760", 40, 760)):
        Q, w2 = bloques(paso, ven); informe(nom, Q, w2)
