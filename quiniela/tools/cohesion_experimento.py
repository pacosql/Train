"""Experimento (01-01-2027, rutina id 68): COMPENETRACIÓN del once previsto.
Hasta ahora el once previsto se ha medido jugador a jugador (nota, impacto, bajas). Aquí se
mira si los que se espera que salgan han jugado JUNTOS: un once de buenos jugadores que
apenas han coincidido de titulares, ¿rinde peor de lo que dicen las cuotas? Con el once
PREVISTO (probabilidad de titularidad aprendida con temporadas anteriores, normalizada a 11)
y los últimos 20 onces reales del equipo se calcula, para cada pareja de jugadores, en qué
fracción de esos partidos salieron los dos de titulares. Variables declaradas antes de mirar:
  coh_dif    compenetración media de las parejas del once previsto, local − visitante,
             sobre 1 frente a 2 (la principal)
  coh_suma   compenetración de los dos equipos, sobre el empate
  res_dif    compenetración que no se explica por lo mucho que juega cada uno por separado
             (coincidencias reales menos las esperadas si cada uno saliera por su cuenta),
             local − visitante, sobre 1 frente a 2
Cada una se añade, con un peso aprendido solo con temporadas anteriores, al modelo final
con el índice de producción. Todo con información anterior a cada partido."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model, sb
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from concentradas_experimento import pasada, aplica_d, ajusta_d, T, D

M = 20   # onces anteriores del equipo que se miran
MIN = 8  # mínimo de onces anteriores para calcular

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

    # onces anteriores de cada equipo ANTES de cada partido (mismo orden que pasada)
    h20 = defaultdict(lambda: deque(maxlen=M)); H = []
    for r in F.itertuples(index=False):
        H.append((list(h20[r.home]), list(h20[r.away])))
        if isinstance(r.tl, list): h20[r.home].append(set(r.tl))
        if isinstance(r.tv, list): h20[r.away].append(set(r.tv))

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "imp", "tit", "prod", "hab"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()]
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    gp = (C.w * C["prod"]).groupby([C.i, C.side]).sum()
    gi = (C.w * C.imp * 11).groupby([C.i, C.side]).sum()

    def coh(ps, w, hs):
        """compenetración media ponderada de las parejas; y la esperada si fueran independientes"""
        Mx = np.array([[p in m for p in ps] for m in hs], float)      # partidos x jugadores
        f = Mx.mean(0); den = 1 - (w ** 2).sum()
        real = (((Mx @ w) ** 2).mean() - (w ** 2 * f).sum()) / den
        ind = ((w @ f) ** 2 - (w ** 2 * f ** 2).sum()) / den
        return real, ind

    G = {}; R = {}
    for (i, side), g in C.groupby(["i", "side"]):
        hs = H[i][side]
        if len(hs) < MIN: continue
        w = g.w.to_numpy(); G[(i, side)] = coh(g.p.tolist(), w, hs)
        t = g.tit.to_numpy()
        if t.sum() == 11: R[(i, side)] = coh(g.p.tolist(), t / 11, hs)[0]
    gg = pd.DataFrame(G, index=["real", "ind"]).T
    print("equipos-partido con compenetración: %d | media %.3f ± %.3f | esperada por separado %.3f | resto %.4f ± %.4f"
          % (len(gg), gg.real.mean(), gg.real.std(), gg.ind.mean(), (gg.real - gg.ind).mean(), (gg.real - gg.ind).std()))
    k = [x for x in R if x in G]
    print("correlación compenetración prevista - la del once que salió de verdad: %.3f (n=%d)" % (np.corrcoef([G[x][0] for x in k], [R[x] for x in k])[0, 1], len(k)))

    EX = ["coh_dif", "coh_suma", "res_dif"]; DIR = {"coh_dif": T, "coh_suma": D, "res_dif": T}
    names = ["prod", "imp"] + EX
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in G or (i, 1) not in G: continue
        h, v = G[(i, 0)], G[(i, 1)]
        V[i] = [gp[(i, 0)] - gp[(i, 1)], (a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)]),
                h[0] - v[0], h[0] + v[0], (h[0] - h[1]) - (v[0] - v[1])]
    V = pd.DataFrame(V, columns=names)
    print("correlaciones:\n", V.corr().round(2))
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & V.notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
    print("temporadas:", seas, "n medido:", len(Y), "| final sin índice %.4f / %.5f" % ((Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
    rng = np.random.default_rng(0); B = rng.integers(0, len(Y), (2000, len(Y)))

    def corre_d(x, Pbase, dire):
        Q = Pbase.copy(); ws = []; por = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            mu, sd = x[tr].mean(), x[tr].std() + 1e-9
            w = ajusta_d(Pbase[tr], (x[tr] - mu) / sd, y[tr], dire); ws.append(w[0])
            Q[te] = aplica_d(Pbase[te], (x[te] - mu) / sd, w, dire)
            por.append((ll_each(Pbase[te], y[te]) - ll_each(Q[te], y[te])).mean())
        return Q, ws, por

    def corre(xf, Pbase, k=1):
        Q = Pbase.copy()
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            x = xf(tr); sd = x[tr].std() + 1e-9
            Q[te] = aplica(Pbase[te], x[te] / sd, ajusta(Pbase[tr], x[tr] / sd, y[tr], k))
        return Q

    a_, b_ = V["prod"].to_numpy(float), V["imp"].to_numpy(float)
    Qp = corre(lambda tr: a_ / (a_[tr].std() + 1e-9) - b_ / (b_[tr].std() + 1e-9), Pb)
    lp = ll_each(Qp[te_all], Y); d = lb - lp; bs = d[B].mean(1)
    print("índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qp[te_all].argmax(1) == Y).mean(), lp.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    for nom, base, lbase in (("añadidas al final con el índice de producción", Qp, lp), ("solas, sobre el final sin índice", Pb, lb)):
        print("\n%s (positivo = mejora):" % nom)
        for k in EX:
            Q, ws, por = corre_d(V[k].to_numpy(float), base, DIR[k]); l = ll_each(Q[te_all], Y); d = lbase - l; bs = d[B].mean(1)
            print("  %-9s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s"
                  % (k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                     " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
    # descriptivo: puntos reales del local frente a previstos según la diferencia de compenetración
    x = V["coh_dif"].to_numpy(float)[te_all]; q = np.quantile(x, [1 / 3, 2 / 3]); Qt = Qp[te_all]
    for nom, m in (("visitante más compenetrado", x <= q[0]), ("parecidos", (x > q[0]) & (x <= q[1])), ("local más compenetrado", x > q[1])):
        print("  %-27s n=%4d  gana el local %.1f %% (previsto %.1f %%)  gana el visitante %.1f %% (previsto %.1f %%)"
              % (nom, m.sum(), 100 * (Y[m] == 0).mean(), 100 * Qt[m, 0].mean(), 100 * (Y[m] == 2).mean(), 100 * Qt[m, 2].mean()))
