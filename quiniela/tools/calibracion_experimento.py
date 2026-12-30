"""Experimento (30-12-2026, 13ª pasada): ¿se puede exprimir mejor la cuota?
Sesgo favorito-tapado y forma de quitar el margen de las casas.
  1) Cuotas solas: margen quitado en proporción (producción) frente al método de Shin y al
     de potencia (los dos quitan más margen a los tapados que a los favoritos).
  2) Modelo final (propio + cuotas) con las variables de mercado calculadas con Shin o potencia.
  3) Modelo final con términos no lineales de mercado (merc_1_2^3, merc_1_2^2, merc_x^2),
     con pendiente de mercado distinta por liga y con el margen de la casa como variable.
Prueba: las 8 últimas temporadas, entrenando con las anteriores. Ojo: para la próxima jornada
solo hay el % APU de quiniela15 (ya sin margen), así que Shin/potencia y el margen no se
podrían aplicar hoy; los términos no lineales y la pendiente por liga sí."""
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model


def ll_each(P, y):
    return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


def shin(pi):
    tot = pi.sum(1, keepdims=True); lo = np.zeros((len(pi), 1)); hi = np.full((len(pi), 1), 0.4)
    f = lambda z: (np.sqrt(z ** 2 + 4 * (1 - z) * pi ** 2 / tot) - z) / (2 * (1 - z))
    for _ in range(60):
        z = (lo + hi) / 2; s = f(z).sum(1, keepdims=True)
        lo = np.where(s > 1, z, lo); hi = np.where(s > 1, hi, z)
    p = f((lo + hi) / 2); return p / p.sum(1, keepdims=True)


def potencia(pi):
    lo = np.ones((len(pi), 1)); hi = np.full((len(pi), 1), 2.0)
    for _ in range(60):
        k = (lo + hi) / 2; s = (pi ** k).sum(1, keepdims=True)
        lo = np.where(s > 1, k, lo); hi = np.where(s > 1, hi, k)
    p = pi ** ((lo + hi) / 2); return p / p.sum(1, keepdims=True)


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    okm = F.mH.notna().to_numpy()
    pi = 1 / F[["oddH", "oddD", "oddA"]].to_numpy(float)
    F["margen"] = pi.sum(1) - 1
    okm = okm & (F.margen > 0).fillna(False).to_numpy()
    for nm, fn in (("s", shin), ("k", potencia)):
        P = np.full_like(pi, np.nan); P[okm] = fn(pi[okm])
        F[nm + "H"], F[nm + "D"], F[nm + "A"] = P.T
        F["merc_1_2_" + nm] = np.log(P[:, 0] / P[:, 2]); F["merc_x_" + nm] = np.log(P[:, 1] / (1 - P[:, 1]))
    F["m3"] = F.merc_1_2 ** 3; F["m2"] = F.merc_1_2 ** 2; F["x2"] = F.merc_x ** 2
    for d in model.DIVS[1:]:
        F["m_" + d] = F.merc_1_2 * (F["div"] == d); F["x_" + d] = F.merc_x * (F["div"] == d)
    LIGA = [a + d for d in model.DIVS[1:] for a in ("m_", "x_")]
    OWN, MKT = model.OWN, model.MKT
    VAR = {"producción": OWN + MKT,
           "mercado Shin": OWN + ["merc_1_2_s", "merc_x_s"],
           "mercado potencia": OWN + ["merc_1_2_k", "merc_x_k"],
           "+ m^3": OWN + MKT + ["m3"],
           "+ m^2 y x^2": OWN + MKT + ["m2", "x2"],
           "+ m^3, m^2, x^2": OWN + MKT + ["m3", "m2", "x2"],
           "+ pendiente por liga": OWN + MKT + LIGA,
           "+ margen": OWN + MKT + ["margen"],
           "solo cuotas (logística)": MKT,
           "solo cuotas + m^3,m^2,x^2": MKT + ["m3", "m2", "x2"]}
    S = ["1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    te_all = okm & F.season.isin(S).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; margen medio de la cuota %.3f" % (S[0], S[-1], te_all.sum(), F.margen[te_all].mean()))
    rng = np.random.default_rng(0)
    def linea(nm, P, lb=None):
        l = ll_each(P, Y); s = "%-28s acierto %.4f  logloss %.5f" % (nm, (P.argmax(1) == Y).mean(), l.mean())
        if lb is not None:
            d = lb - l; bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
            seas = F.season[te_all].to_numpy()
            s += "  mejora %+.5f (IC95 %+.5f a %+.5f)  por temporada %s" % (d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                 " ".join("%+.4f" % d[seas == t].mean() for t in S))
        print(s); return l
    print("\n1) Cuotas solas, según cómo se quita el margen")
    l0 = linea("proporcional (producción)", F[["mH", "mD", "mA"]].to_numpy(float)[te_all])
    linea("Shin", F[["sH", "sD", "sA"]].to_numpy(float)[te_all], l0)
    linea("potencia", F[["kH", "kD", "kA"]].to_numpy(float)[te_all], l0)
    # favoritos y tapados: frecuencia real frente a la cuota proporcional
    M = F[["mH", "mD", "mA"]].to_numpy(float)[te_all]; hit = np.eye(3)[Y]
    print("   tramo de probabilidad (proporcional): real frente a cuota")
    for a, b in ((0, .1), (.1, .2), (.2, .3), (.3, .45), (.45, .6), (.6, .75), (.75, 1)):
        m = (M >= a) & (M < b); n = m.sum(); r = hit[m].mean(); e = M[m].mean()
        print("   %.2f-%.2f  n=%5d  real %.4f  cuota %.4f  (±%.4f)" % (a, b, n, r, e, 1.96 * np.sqrt(r * (1 - r) / n)))
    print("\n2 y 3) Modelo final")
    lb = None
    for nm, cols in (VAR if "--todo" in __import__("sys").argv else {"producción": OWN + MKT}).items():
        P = np.full((len(F), 3), np.nan)
        for s in S:
            tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
            P[te] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        l = linea(nm, P[te_all], lb)
        if lb is None: lb = l
    # 4) Lo mismo que hace «potencia» pero aplicable al % APU (ya sin margen): elevar la
    #    probabilidad proporcional a un exponente fijo k y renormalizar. k se aprende con las
    #    temporadas anteriores (1 número). Y el final con log(m1/mX) y log(m2/mX) como variables,
    #    que es la forma en que una logística puede aprender ese exponente.
    from scipy.optimize import minimize_scalar
    print("\n4) Exponente fijo sobre la cuota proporcional y variables log(m1/mX), log(m2/mX)")
    M = F[["mH", "mD", "mA"]].to_numpy(float)
    def pot(P, k):
        Q = P ** k; return Q / Q.sum(1, keepdims=True)
    Pk = np.full((len(F), 3), np.nan); ks = []
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        k = minimize_scalar(lambda k: ll_each(pot(M[tr], k), y[tr]).mean(), bounds=(0.8, 1.3), method="bounded").x
        ks.append(k); Pk[te] = pot(M[te], k)
    print("   k por temporada:", " ".join("%.3f" % k for k in ks))
    linea("cuota^k (k aprendido)", Pk[te_all], lb)
    for kf in (1.03, 1.05, 1.07):
        linea("cuota^%.2f (fijo)" % kf, pot(M[te_all], kf), lb)
    F["lHD"] = np.log(F.mH / F.mD); F["lAD"] = np.log(F.mA / F.mD)
    Pb = np.full((len(F), 3), np.nan)
    for nm, cols in {"propio + lHD,lAD": OWN + ["lHD", "lAD"], "solo lHD,lAD": ["lHD", "lAD"]}.items():
        P = np.full((len(F), 3), np.nan)
        for s in S:
            tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
            P[te] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        linea(nm, P[te_all], lb)
    # mezcla: producción y cuota^k a medias (en logaritmos)
    cols = OWN + MKT
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        Pb[te] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
    G = np.exp(.5 * np.log(Pb) + .5 * np.log(Pk)); G /= G.sum(1, keepdims=True)
    linea("media producción y cuota^k", G[te_all], lb)
    # por liga, cuota^k frente a producción
    dv = F["div"].to_numpy()[te_all]; d = lb - ll_each(Pk[te_all], Y)
    print("   cuota^k frente a producción por liga:", " ".join("%s %+.4f" % (v, d[dv == v].mean()) for v in model.DIVS))
