"""Experimento (30-12-2026, 15ª pasada): modelo de goles de Poisson (pendiente 4).
Cada equipo tiene un ataque y una defensa (escala logarítmica) que se actualizan partido a
partido (gradiente del Poisson, paso LR), con media de goles y ventaja de campo por liga.
Antes de cada partido: goles esperados de cada uno → probabilidades 1X2 por Poisson
independiente. Variables (solo información anterior):
  poi_12  = log(p1/p2) del Poisson     (con dirección)
  poi_x   = logit de la X del Poisson  (sin dirección: mueve la X)
  poi_tot = goles esperados totales    (sin dirección)
El paso LR se elige con la verosimilitud de los goles en temporadas anteriores a la prueba.
Se mide (a) como corrección de 1 o 2 números sobre base fija y (b) dentro de la logística."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
from math import lgamma
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta

FACT = np.array([np.exp(lgamma(i + 1)) for i in range(11)])


def p1x2(lh, la):
    i = np.arange(11)
    a = np.exp(-lh) * lh ** i / FACT; b = np.exp(-la) * la ** i / FACT
    M = np.outer(a, b); M /= M.sum()
    return np.tril(M, -1).sum(), np.trace(M), np.triu(M, 1).sum()


def poisson(df, lr, reg=0.8):
    att = defaultdict(float); dfn = defaultdict(float)
    mu = defaultdict(lambda: np.log(1.2)); hfa = defaultdict(lambda: 0.25)
    seen = set(); temp = {}; rows = []; nll = []
    for r in df.itertuples(index=False):
        if temp.get(r.div) != r.season:          # nueva temporada: regresión a la media de la liga
            temp[r.div] = r.season
        for t in (r.home, r.away):
            if (t, r.season) not in seen:
                seen.add((t, r.season)); att[t] *= reg; dfn[t] *= reg
        lh = np.exp(mu[r.div] + hfa[r.div] + att[r.home] - dfn[r.away])
        la = np.exp(mu[r.div] + att[r.away] - dfn[r.home])
        lh, la = min(lh, 5.0), min(la, 5.0)
        p = p1x2(lh, la)
        rows.append({"poi_12": np.log(p[0] / p[2]), "poi_x": np.log(p[1] / (1 - p[1])), "poi_tot": lh + la,
                     "qH": p[0], "qD": p[1], "qA": p[2]})
        nll.append(lh - r.gh * np.log(lh) + la - r.ga * np.log(la))
        eh, ea = r.gh - lh, r.ga - la
        att[r.home] += lr * eh; dfn[r.away] -= lr * eh
        att[r.away] += lr * ea; dfn[r.home] -= lr * ea
        mu[r.div] += lr / 20 * (eh + ea); hfa[r.div] += lr / 20 * eh
    return pd.DataFrame(rows, index=df.index), np.array(nll)


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    pre = (df.season >= "0809") & (df.season < "1920")
    best = None
    for lr in (0.006, 0.010, 0.015, 0.025):
        for reg in (0.7, 0.85, 1.0):
            P, nll = poisson(df, lr, reg); v = nll[pre.to_numpy()].mean()
            print("paso %.3f regresión %.2f: -logverosimilitud de goles 2008-09 a 2018-19 = %.5f" % (lr, reg, v))
            if best is None or v < best[0]: best = (v, lr, reg, P)
    print("elegido: paso %.3f, regresión %.2f" % best[1:3])
    F = pd.concat([F, best[3]], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    okm = F.mH.notna().to_numpy()
    S = ["1516", "1617", "1718", "1819", "1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    PRUEBA = S[-8:]
    NEW = ["poi_12", "poi_x"]
    conj = {"b": model.OWN + model.MKT, "p": model.OWN, "bn": model.OWN + model.MKT + NEW, "pn": model.OWN + NEW,
            "pn3": model.OWN + NEW + ["poi_tot"], "mn": model.MKT + NEW}
    for k in conj:
        for c in "HDA": F[k + c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        for k, cols in conj.items():
            F.loc[te, [k + "H", k + "D", k + "A"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
    ok = F.bH.notna().to_numpy()
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    rng = np.random.default_rng(0)
    def linea(nm, P, lb=None):
        l = ll_each(P[te_all], Y); s = "%-34s acierto %.4f  logloss %.4f" % (nm, (P[te_all].argmax(1) == Y).mean(), l.mean())
        if lb is not None:
            d = lb - l; bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
            s += "  mejora %+.5f (IC95 %+.5f a %+.5f)" % (d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5))
            per = [d[(F.season[te_all] == t).to_numpy()].mean() for t in PRUEBA]
            s += "  por temporada " + " ".join("%+.4f" % a for a in per)
        print(s); return l
    print("\npartidos de prueba (%s a %s): %d" % (PRUEBA[0], PRUEBA[-1], te_all.sum()))
    g = lambda k: F[[k + "H", k + "D", k + "A"]].to_numpy(float)
    linea("Poisson solo (sin logística)", g("q"))
    lm = linea("cuotas tal cual", g("m"))
    lb = linea("final producción", g("b"))
    lp = linea("propio producción", g("p"))
    print("\n(b) dentro de la logística")
    linea("final + poi_12, poi_x", g("bn"), lb)
    linea("cuotas + poi_12, poi_x (sin propio)", g("mn"), lb)
    linea("propio + poi_12, poi_x", g("pn"), lp)
    linea("propio + poi_12, poi_x, poi_tot", g("pn3"), lp)
    print("\n(a) corrección sobre base fija")
    for bn, bc, l0 in (("final", "b", lb), ("cuotas", "m", lm), ("propio", "p", lp)):
        Pb = g(bc)
        for v in ("poi_12", "poi_x", "poi_tot"):
            x = F[v].to_numpy(float)
            if v == "poi_12" and bc != "p":      # residuo frente a la base: lo que el Poisson ve distinto
                x = x - np.log(Pb[:, 0] / Pb[:, 2]); x = np.where(np.isfinite(x), x, 0.0)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in PRUEBA:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    m_, sd = x[tr].mean(), x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], (x[tr] - m_) / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], (x[te] - m_) / sd, w)
                linea("%s +%s %dp" % (bn, v, k), Q, l0)
                print("      peso por temporada " + " ".join("%+.3f" % a for a in ws))
