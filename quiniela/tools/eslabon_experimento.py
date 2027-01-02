"""Experimento (01-01-2027, rutina id 55): ESLABÓN DÉBIL frente a ESTRELLAS en el once previsto.
El índice de producción usa la nota MEDIA prevista del once. Hay una teoría conocida (Anderson
y Sally, «The Numbers Game») de que el fútbol es un deporte de eslabón débil: pesa más lo malo
que es tu peor jugador que lo bueno que es el mejor. Y Paco pide saber si juegan las estrellas.
Con los 11 candidatos con más probabilidad de salir (probabilidad aprendida como en producción):
  flojo  = nota media de los 3 peores del once previsto
  estr   = nota media de los 3 mejores
  medio  = nota media de los 5 de en medio
  disp   = desviación típica de las 11 notas
Variable = local − visitante. Se prueba (a) sumada al índice y (b) en lugar de la nota media
dentro del índice. Solo información anterior al partido. España, temporada a temporada."""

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


VAR = ["flojo", "medio", "estr", "disp"]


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
    import sb   # copia compartida / API de gestión: la REST responde 402
    fo, fp = sb.onces_y_puntos(lambda: onces().drop(columns=["home", "away"]).to_dict("records"), lambda: puntos().to_dict("records"))
    o = onces(fo).drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = pd.DataFrame(fp); P = P[(P.jugador_id > 0) & P.sofa.notna()]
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

    # eslabón débil / estrellas con los 11 más probables de cada lado
    top11 = C.sort_values("prob", ascending=False).groupby(k).head(11)
    def partes(v):
        v = np.sort(v.to_numpy(float))
        return pd.Series({"flojo": v[:3].mean(), "medio": v[3:8].mean(), "estr": v[-3:].mean(), "disp": v.std(), "n": len(v)})
    E = top11.groupby(k).nota.apply(partes).unstack()
    E = E[E.n == 11]
    for c in VAR: F[c] = np.nan
    for i in range(len(F)):
        if (i, 0) in E.index and (i, 1) in E.index:
            for c in VAR: F.at[i, c] = E.at[(i, 0), c] - E.at[(i, 1), c]
    ok = ok & F[VAR].notna().all(axis=1).to_numpy(); seas = sorted(F.season[ok].unique())
    print("con eslabones:", int(ok.sum()), "corr con la nota media:", {c: round(float(np.corrcoef(F.nota_prev[ok], F[c][ok])[0, 1]), 3) for c in VAR})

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
        for cv in [[v] for v in VAR] + [["flojo", "estr"]]:
            Q, ws = corre(Pb, cv); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  + %-8s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f) | w1 %s | por temp %s"
                  % ("+".join(cv), (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi,
                     " ".join("%+.3f" % w[1] for w in ws), " ".join("%+.4f" % a for a in por)))

    # Segunda parte: ¿cuántas estrellas? Nota media de los k mejores del once previsto (k=1..8)
    # en vez de la media de los 11, y k ELEGIDO SOLO con las temporadas anteriores (sin mirar
    # la temporada que se predice), que es lo único que se podría llevar a producción.
    KS = [1, 2, 3, 4, 5, 6, 8]
    for kk in KS:
        e = top11.groupby(k).nota.apply(lambda v: np.sort(v.to_numpy(float))[-kk:].mean())
        F["top%d" % kk] = [e.get((i, 0), np.nan) - e.get((i, 1), np.nan) for i in range(len(F))]
    print("\n¿Cuántas estrellas? (índice con la media de los k mejores en vez de los 11)")
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        Qi, _ = corre(Pb, []); li = ll_each(Qi[te_all], Y)
        print("%s: índice de producción %.4f / %.5f" % (bn, (Qi[te_all].argmax(1) == Y).mean(), li.mean()))
        for kk in KS:
            Q, ws = corre(Pb, [], "top%d" % kk); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  k=%d  %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f) | por temp %s"
                  % (kk, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.4f" % a for a in por)))
        # k elegido con el entrenamiento de cada temporada (11 = media, la de producción)
        Q = Pb.copy(); eleg = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy(); best = None
            for nt in ["nota_prev"] + ["top%d" % kk for kk in KS]:
                xi = indice(tr, nt); M = np.zeros((len(F), 0)); w = ajusta2(Pb[tr], xi[tr], M[tr], y[tr])
                v = ll_each(aplica2(Pb[tr], xi[tr], M[tr], w), y[tr]).mean()
                if best is None or v < best[0] - 1e-9: best = (v, nt, xi, w)
            eleg.append(best[1]); Q[te] = aplica2(Pb[te], best[2][te], np.zeros((int(te.sum()), 0)), best[3])
        l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
        por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
        print("  k elegido sin mirar (%s): %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f) | por temp %s"
              % (" ".join(eleg), (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.4f" % a for a in por)))
        for lg in ("SP1", "SP2"):
            m = (F["div"] == lg).to_numpy()[te_all]
            print("    %s n=%d: producción %.5f, k elegido %.5f (%+.5f)" % (lg, m.sum(), li[m].mean(), l[m].mean(), (li[m] - l[m]).mean()))

    # Contraste prerregistrado (ver prerregistro.py): top2 en vez de la media, solo partidos nuevos
    from prerregistro import nuevos
    Pb = F[["bH", "bD", "bA"]].to_numpy(float)
    Qi, _ = corre(Pb, []); Q2, _ = corre(Pb, [], "top2")
    nuevos("top2 (2 mejores del once en vez de los 11)", F.date, te_all, ll_each(Qi[te_all], Y), ll_each(Q2[te_all], Y),
           Qi[te_all].argmax(1) == Y, Q2[te_all].argmax(1) == Y)
