"""Experimento (31-12-2026, 28ª pasada): nota prevista POR LÍNEAS del once previsto.
El índice de «quién juega» en producción (27ª pasada) mete a los 11 en una sola nota.
Aquí se pregunta si importa DÓNDE está la calidad: con la misma probabilidad de
titularidad aprendida (previsto_experimento.py) y la posición de quiniela_posiciones,
nota prevista de cada línea = media de la nota de sus jugadores ponderada por la
probabilidad de salir. Variables local − visitante:
  n_por / n_def / n_med / n_del   nota prevista del portero, defensa, medio y delantera
  cruce      (delantera local − defensa visitante) + (medio local − medio visitante)
             − (delantera visitante − defensa local): mismas piezas, otro reparto
  p_portero  probabilidad de que salga el portero habitual
Dos preguntas, las dos con validación temporal por temporada:
  A) cada variable sola, corrección de 1 número sobre base fija (como siempre);
  B) lo que cuenta: ¿añade algo AL ÍNDICE que ya está en producción? Se ajustan a la vez
     el peso del índice y el de la variable nueva y se compara con el índice solo.
  C) índice «por líneas»: las 4 notas de línea + impacto, cada una con su peso (5 números),
     frente al índice de producción (1 número)."""
import warnings; warnings.filterwarnings("ignore")
import os, json, urllib.request
from collections import defaultdict
import numpy as np, pandas as pd
from scipy.optimize import minimize
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from correccion_experimento import T
from indice_experimento import puntos
from previsto_experimento import pasada

LIN = {"Portero": "por", "Defensa": "def", "Mediocampista": "med", "Delantero": "del"}


def sql(q):
    r = urllib.request.Request("https://api.supabase.com/v1/projects/dzlhsdpgyxnjwudmrnul/database/query",
                               data=json.dumps({"query": q}).encode(), method="POST",
                               headers={"Authorization": "Bearer " + os.environ["SUPABASE_ACCESS_TOKEN"],
                                        "Content-Type": "application/json", "User-Agent": "curl/8"})
    return json.loads(urllib.request.urlopen(r, timeout=60).read())


def aplica(P, X, w):
    L = np.log(P) + (X @ w)[:, None] * T[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta(P, X, y, l2=1e-3):
    f = lambda w: ll_each(aplica(P, X, w), y).mean() + l2 * (w ** 2).sum()
    return minimize(f, np.zeros(X.shape[1]), method="BFGS").x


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
    pos = {r["jugador_id"]: LIN.get(r["posicion"]) for r in sql("select jugador_id, posicion from quiniela_posiciones")}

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
    C["lin"] = C.p.map(pos)
    print("candidatos %d, con posición %.1f %% (ponderado por probabilidad %.1f %%)"
          % (len(C), 100 * C.lin.notna().mean(), 100 * C.prob[C.lin.notna()].sum() / C.prob.sum()))
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11).groupby(["i", "side"])[["wn", "wi"]].sum()
    L = C[C.lin.notna()].assign(pn=lambda d: d.prob * d.nota).groupby(["i", "side", "lin"])[["pn", "prob"]].sum()
    L["n"] = L.pn / L.prob; L = L.n.unstack("lin")
    # portero habitual: el portero con más titularidades recientes; su probabilidad de salir
    G = C[C.lin == "por"].sort_values("r8", ascending=False).groupby(["i", "side"]).head(1).set_index(["i", "side"]).prob

    names = ["nota_prev", "imp_prev", "n_por", "n_def", "n_med", "n_del", "p_portero"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        if (i, 0) not in L.index or (i, 1) not in L.index or (i, 0) not in G.index or (i, 1) not in G.index: continue
        v = [[g.wn[(i, sd)], d["hab_imp"] - g.wi[(i, sd)], L.por[(i, sd)], L["def"][(i, sd)], L.med[(i, sd)], L["del"][(i, sd)], G[(i, sd)]]
             for sd, d in enumerate((a, b))]
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    # cruce: con variables local − visitante, del_l − def_v − (del_v − def_l) = n_del + n_def; es la suma sin el medio ni el portero
    F["ata_def"] = F.n_del + F.n_def
    names.append("ata_def")
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))
    print("correlación:\n", F.loc[ok, names].corr().round(2))

    def Z(colsv, tr):
        """columnas tipificadas con la desviación de entrenamiento; 'indice' = z(nota_prev) − z(imp_prev), retipificado."""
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
        Qi, wi = corre(Pb, ["indice"]); li = ll_each(Qi[te_all], Y)
        lo, hi = ic(lb - li)
        print("  índice de producción solo: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        print("  A) cada variable sola sobre la base")
        for v in names[2:]:
            Q, ws = corre(Pb, [v]); l = ll_each(Q[te_all], Y); lo, hi = ic(lb - l)
            por = [(ll_each(Pb[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in (ok & (F.season == s).to_numpy() for s in seas[1:])]
            print("    +%-10s %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso %s | por temp %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, " ".join("%+.3f" % w[0] for w in ws), " ".join("%+.4f" % a for a in por)))
        print("  B) índice + variable (frente al índice solo)")
        for v in names[2:]:
            Q, ws = corre(Pb, ["indice", v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            print("    indice+%-10s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f)  peso var %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.3f" % w[1] for w in ws)))
        print("  C) índice por líneas (5 pesos) frente al índice solo")
        for nm, cs in (("4 líneas + impacto", ["n_por", "n_def", "n_med", "n_del", "imp_prev"]), ("4 líneas", ["n_por", "n_def", "n_med", "n_del"]),
                       ("campo (def+med+del) + impacto", ["n_def", "n_med", "n_del", "imp_prev"])):
            Q, ws = corre(Pb, cs); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l); lo2, hi2 = ic(lb - l)
            print("    %-30s %.4f / %.5f  frente a base %+.5f (IC95 %+.5f a %+.5f)  frente al índice %+.5f (IC95 %+.5f a %+.5f)\n       pesos última temporada %s"
                  % (nm, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo2, hi2, (li - l).mean(), lo, hi, np.round(ws[-1], 3)))
    # lectura directa: decil de cada línea frente a cuotas
    print("\nLectura directa (resultado medio del local, real / cuotas), 20 % con la línea local mejor y peor frente al rival:")
    sc = np.where(y == 0, 1.0, np.where(y == 1, 0.5, 0.0)); em = (F.mH + 0.5 * F.mD).to_numpy(float)
    for v in ["n_por", "n_def", "n_med", "n_del"]:
        x = F[v].to_numpy(float); hi_, lo_ = np.nanpercentile(x[te_all], 80), np.nanpercentile(x[te_all], 20)
        for nm, m in (("mejor", te_all & (x >= hi_)), ("peor", te_all & (x <= lo_))):
            print("  %s %s: %.3f / %.3f (n=%d, ±%.3f)" % (v, nm, sc[m].mean(), em[m].mean(), m.sum(), 1.96 * sc[m].std() / np.sqrt(m.sum())))
