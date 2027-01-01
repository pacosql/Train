"""Experimento (01-01-2027, rutina id 67): el DIBUJO del once previsto.
Hasta ahora el once previsto se ha medido por la calidad de quién sale (nota, impacto). Aquí
se mira CÓMO sale: cuántos defensas, medios y delanteros se espera que ponga cada equipo.
Un equipo que sale con cinco atrás, o sin delanteros de oficio, ¿empata más o pierde menos
de lo que dicen las cuotas? Con el once PREVISTO (probabilidad de titularidad aprendida con
temporadas anteriores, normalizada a 11) y la posición de quiniela_posiciones (portero,
defensa, medio, delantero; una etiqueta fija por jugador, la de hoy) se calcula por equipo el
número esperado de defensas y de delanteros. Variables declaradas antes de mirar:
  def_suma   defensas previstos de los dos equipos, sobre el empate (la principal)
  del_suma   delanteros previstos de los dos equipos, sobre el empate
  def_dif    defensas previstos local − visitante, sobre 1 frente a 2
  del_dif    delanteros previstos local − visitante, sobre 1 frente a 2
  desv_dif   defensas previstos menos los defensas entre los 11 habituales (¿más atrás
             que de costumbre?), local − visitante, sobre 1 frente a 2
Cada una se añade, con un peso aprendido solo con temporadas anteriores, al modelo final
con el índice de producción. Todo con información anterior a cada partido."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model, sb
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from concentradas_experimento import pasada, aplica_d, ajusta_d, T, D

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
    LIN = {"Portero": "por", "Defensa": "def", "Mediocampista": "med", "Delantero": "del"}
    pos = {r["jugador_id"]: LIN.get(r["posicion"]) for r in sb.sql("select jugador_id, posicion from quiniela_posiciones")}
    C["lin"] = C.p.map(pos)
    C["con"] = C.lin.notna() * C.w
    cob = C.groupby(["i", "side"]).con.sum()
    print("parte del once previsto con posición conocida: media %.3f, percentil 5 %.3f" % (cob.mean(), cob.quantile(0.05)))
    gg = pd.DataFrame({"cob": cob})
    for l in ("def", "med", "del"):
        gg["n_" + l] = ((C.lin == l) * C.w).groupby([C.i, C.side]).sum() / cob * 11   # sobre los de posición conocida
        gg["r_" + l] = ((C.lin == l) * C.tit).groupby([C.i, C.side]).sum()            # en el once real
        gg["h_" + l] = ((C.lin == l) * C.hab).groupby([C.i, C.side]).sum()
    gg = gg[gg.cob >= 0.8]
    print("previstos por equipo (media ± desv): defensas %.2f ± %.2f | medios %.2f ± %.2f | delanteros %.2f ± %.2f"
          % (gg.n_def.mean(), gg.n_def.std(), gg.n_med.mean(), gg.n_med.std(), gg.n_del.mean(), gg.n_del.std()))
    print("correlación previsto-real: defensas %.3f | delanteros %.3f" % (np.corrcoef(gg.n_def, gg.r_def)[0, 1], np.corrcoef(gg.n_del, gg.r_del)[0, 1]))
    EX = ["def_suma", "del_suma", "def_dif", "del_dif", "desv_dif"]
    DIR = {"def_suma": D, "del_suma": D, "def_dif": T, "del_dif": T, "desv_dif": T}
    names = ["prod", "imp"] + EX
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in gg.index or (i, 1) not in gg.index: continue
        h, v = gg.loc[(i, 0)], gg.loc[(i, 1)]
        V[i] = [gp[(i, 0)] - gp[(i, 1)], (a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)]),
                h.n_def + v.n_def, h.n_del + v.n_del, h.n_def - v.n_def, h.n_del - v.n_del,
                (h.n_def - h.h_def) - (v.n_def - v.h_def)]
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
    print("\nañadidas al final con el índice de producción (positivo = mejora):")
    for k in EX:
        Q, ws, por = corre_d(V[k].to_numpy(float), Qp, DIR[k]); l = ll_each(Q[te_all], Y); d = lp - l; bs = d[B].mean(1)
        print("  %-9s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s"
              % (k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                 " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
    # descriptivo: empates reales frente a previstos según los defensas previstos de los dos equipos
    x = V["def_suma"].to_numpy(float)[te_all]; q = np.quantile(x, [1 / 3, 2 / 3])
    for nom, m in (("pocos defensas", x <= q[0]), ("intermedio", (x > q[0]) & (x <= q[1])), ("muchos defensas", x > q[1])):
        print("  %-16s n=%4d  empates reales %.1f %%  previstos %.1f %%" % (nom, m.sum(), 100 * (Y[m] == 1).mean(), 100 * Qp[te_all][m, 1].mean()))
