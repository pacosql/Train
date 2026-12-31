"""Experimento (31-12-2026, 35ª pasada): racha de forma de los jugadores del once previsto.
El índice de «quién juega» usa la nota Sofascore de cada jugador con memoria larga (cada partido
pesa 0,95 del anterior, encogida con n/(n+5)). ¿Importa cómo viene el jugador en sus últimos
partidos (en racha o en bache), o el nivel de siempre? Con solo partidos anteriores:
  rap  nota con memoria corta (peso 0,70 por partido: manda lo de los 3 últimos)
  med  nota con memoria media (peso 0,85)
  lar  nota de toda la carrera en los datos (peso 1,00, sin olvido)
  mom  racha: nota de memoria corta menos nota de producción (positivo = viene mejor que su nivel)
Por equipo: suma de probabilidad de titularidad prevista (escalada a 11) × nota; local −
visitante. A) índice con esa nota en vez de la normal; B) variable añadida al índice de producción."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from notas_experimento import KS
from lineas_experimento import aplica, ajusta

VAR = ["rap", "med", "lar", "mom"]
DECS = {"rap": 0.70, "med": 0.85, "lar": 1.00, "prod": 0.95}


class NotaD:
    """Como notas_experimento.Nota pero con el olvido que se le pida."""
    def __init__(self, dec): self.s = defaultdict(float); self.n = defaultdict(float); self.dec = dec
    def add(self, p, v): self.s[p] = self.s[p] * self.dec + (v - 6.8); self.n[p] = self.n[p] * self.dec + 1
    def get(self, p): return self.s[p] / (self.n[p] + KS) if p in self.n else 0.0


def limpias(F, pm, S):
    """Por (partido, lado, jugador): las notas con cada memoria ANTES del partido."""
    ns = {k: NotaD(d) for k, d in DECS.items()}; out = {}
    for i, r in enumerate(F.itertuples(index=False)):
        for sd, d in enumerate(S[i]):
            if d is None: continue
            for c in d["cand"]:
                p = c[0]; out[(i, sd, p)] = (ns["rap"].get(p), ns["med"].get(p), ns["lar"].get(p), ns["rap"].get(p) - ns["prod"].get(p))
        pp = pm.get(r.partido_id, {}) if r.partido_id == r.partido_id else {}
        for p, so in pp.items():
            for n in ns.values(): n.add(p, so)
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
    L = limpias(F, pm, S)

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
    ll = np.array([L[(i, sd, p)] for i, sd, p in zip(C.i, C.side, C.p)])
    for j, v in enumerate(VAR): C[v] = ll[:, j]
    print("correlación entre notas de jugador:\n", C[["nota"] + VAR].corr().round(2))
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11, **{"w" + v: C.w * C[v] for v in VAR}).groupby(k)[["wn", "wi"] + ["w" + v for v in VAR]].sum()

    hab_imp = {(i, sd): d["hab_imp"] for i, ab in enumerate(S) for sd, d in enumerate(ab) if d is not None}
    names = ["nota_prev", "imp_prev"] + ["nota_" + v for v in VAR]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        v = [[g.wn[(i, sd)], hab_imp[(i, sd)] - g.wi[(i, sd)]] + [g["w" + x][(i, sd)] for x in VAR] for sd in (0, 1)]
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))
    print("correlación entre variables de partido:\n", F.loc[ok, names].corr().round(2))

    def Z(colsv, tr):
        out = []
        for c in colsv:
            if c.startswith("indice"):
                nn = "nota_prev" if c == "indice" else "nota_" + c.split("_")[1]
                a, b = F[nn].to_numpy(float), F.imp_prev.to_numpy(float)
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
    tms = [ok & (F.season == s).to_numpy() for s in seas[1:]]
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        Qi, wi = corre(Pb, ["indice"]); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("  índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        for v in VAR:
            Q, ws = corre(Pb, ["nota_" + v]); l = ll_each(Q[te_all], Y); lo, hi = ic(lb - l)
            print("  0) nota_%s sola      %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, " ".join("%+.3f" % w[0] for w in ws)))
        for v in VAR:
            Q, ws = corre(Pb, ["indice_" + v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  A) índice con nota_%s %.4f / %.5f  sobre base %+.5f | frente al índice %+.5f (IC95 %+.5f a %+.5f) | por temp %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), (li - l).mean(), lo, hi, " ".join("%+.4f" % a for a in por)))
        for v in VAR:
            Q, ws = corre(Pb, ["indice", "nota_" + v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            print("  B) índice + nota_%s   %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f)  peso var %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.3f" % w[1] for w in ws)))
