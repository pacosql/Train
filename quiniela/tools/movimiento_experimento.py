"""Experimento (31-12-2026, 32ª pasada): MOVIMIENTO DE LA CUOTA como señal de noticia.
Idea pendiente: si la cuota se mueve entre una foto y la siguiente es que ha salido una
noticia (una baja, un once). ¿Dice algo ese movimiento que no esté ya en la última cuota?
Es decir: ¿el mercado se queda corto (hay que empujar más en la dirección del movimiento)
o se pasa (hay que deshacer parte)?
No tenemos aún fotos horarias propias de la cuota, pero football-data trae desde 2019-20
dos fotos de cada partido: la cuota media de días antes (AvgH/D/A) y la de cierre
(AvgCH/D/A). Con validación temporal (entrenar con temporadas anteriores, medir en la
siguiente) se compara:
  0) cierre tal cual (sin ajustar nada)
  1) cierre recalibrado (logística con el cierre)                      <- referencia
  2) cierre + movimiento (cierre − antes, en logits 1-2 y X)
  3) cierre + movimiento + movimiento grande (solo cuando |mov| > 0,15 en logit)
  4) antes recalibrado (lo que se sabe días antes, para ver cuánto vale el cierre)
  5) cierre + desacuerdo entre casas al cierre (mejor cuota frente a la media)"""
import os, glob, warnings
warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression

FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache", "fd")


def probs(x, cols):
    inv = 1 / x[cols].astype(float).to_numpy()
    return inv / inv.sum(1, keepdims=True)


def carga():
    rows = []
    need = ["FTR", "AvgH", "AvgD", "AvgA", "AvgCH", "AvgCD", "AvgCA", "MaxCH", "MaxCD", "MaxCA"]
    for p in sorted(glob.glob(FD + "/*.csv")):
        d, s = os.path.basename(p)[:-4].split("_")
        if s < "1920": continue
        x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip")
        x.columns = [c.replace("ï»¿", "").replace("\ufeff", "") for c in x.columns]
        if any(c not in x for c in need): continue
        x = x.dropna(subset=need)
        x = x[x.FTR.isin(["H", "D", "A"])]
        E, C, M = probs(x, need[1:4]), probs(x, need[4:7]), 1 / x[need[7:10]].astype(float).to_numpy()
        o = pd.DataFrame({"div": d, "season": s, "y": x.FTR.map({"H": 0, "D": 1, "A": 2}).to_numpy()})
        for nm, P in (("e", E), ("c", C)):
            o[nm + "12"] = np.log(P[:, 0] / P[:, 2]); o[nm + "x"] = np.log(P[:, 1] / np.sqrt(P[:, 0] * P[:, 2]))
            for i, k in enumerate("HDA"): o[nm + k] = P[:, i]
        # desacuerdo: cuánto mejor paga la mejor casa que la media, por signo (en log)
        A = 1 / x[need[4:7]].astype(float).to_numpy()
        for i, k in enumerate("HDA"): o["dis" + k] = np.log(A[:, i] / M[:, i])
        rows.append(o)
    D = pd.concat(rows, ignore_index=True)
    D["m12"] = D.c12 - D.e12; D["mx"] = D.cx - D.ex
    D["g12"] = np.where(D.m12.abs() > 0.15, D.m12, 0.0); D["gx"] = np.where(D.mx.abs() > 0.15, D.mx, 0.0)
    D["dis12"] = D.disH - D.disA
    return D


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


if __name__ == "__main__":
    D = carga(); y = D.y.to_numpy()
    print("partidos", len(D), "por liga", D["div"].value_counts().to_dict(), "temporadas", sorted(D.season.unique()))
    print("movimiento (logit 1-2): media abs %.3f, p90 %.3f, >0,15 en %.1f%% de partidos" % (D.m12.abs().mean(), D.m12.abs().quantile(.9), 100 * (D.m12.abs() > .15).mean()))
    SETS = {"1 cierre recalibrado": ["c12", "cx"],
            "2 cierre + movimiento": ["c12", "cx", "m12", "mx"],
            "3 cierre + mov + mov grande": ["c12", "cx", "m12", "mx", "g12", "gx"],
            "4 antes recalibrado": ["e12", "ex"],
            "5 cierre + desacuerdo": ["c12", "cx", "dis12", "disD"]}
    tests = [s for s in sorted(D.season.unique()) if s >= "2122"]
    out = {k: np.full((len(D), 3), np.nan) for k in SETS}; coef = {k: [] for k in SETS}
    for s in tests:
        tr = (D.season < s).to_numpy(); te = (D.season == s).to_numpy()
        for k, cols in SETS.items():
            m = LogisticRegression(C=100, max_iter=2000).fit(D.loc[tr, cols], y[tr])
            out[k][te] = m.predict_proba(D.loc[te, cols]); coef[k].append(m.coef_[0] - m.coef_[2])
    T = D.season.isin(tests).to_numpy(); C0 = D[["cH", "cD", "cA"]].to_numpy()
    acc = lambda P, m: (P[m].argmax(1) == y[m]).mean()
    print("\nmedido en %d partidos (%s a %s)" % (T.sum(), tests[0], tests[-1]))
    print("0 cierre tal cual             acierto %.4f  log loss %.5f" % (acc(C0, T), ll_each(C0[T], y[T]).mean()))
    ref = ll_each(out["1 cierre recalibrado"][T], y[T]); rng = np.random.default_rng(1)
    for k in SETS:
        l = ll_each(out[k][T], y[T]); d = ref - l
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        print("%-29s acierto %.4f  log loss %.5f  mejora sobre (1) %+.5f (IC95 %+.5f a %+.5f)" % (k, acc(out[k], T), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    k = "2 cierre + movimiento"
    print("\ncoeficientes (1 frente a 2) de", SETS[k], "por temporada de prueba:")
    for s, c in zip(tests, coef[k]): print(" ", s, np.round(c, 3))
    print("por temporada, mejora de (2) sobre (1):")
    for s in tests:
        m = (D.season == s).to_numpy()
        print("  %s n=%d %+.5f" % (s, m.sum(), (ll_each(out["1 cierre recalibrado"][m], y[m]) - ll_each(out[k][m], y[m])).mean()))
    esp = T & D["div"].isin(["SP1", "SP2"]).to_numpy()
    print("solo Primera y Segunda (n=%d): (1) %.5f  (2) %.5f" % (esp.sum(), ll_each(out["1 cierre recalibrado"][esp], y[esp]).mean(), ll_each(out[k][esp], y[esp]).mean()))
    # ¿en los movimientos grandes el cierre se pasa o se queda corto? Probabilidad del signo hacia el que se movió
    big = T & (D.m12.abs() > 0.15).to_numpy(); hacia = np.where(D.m12 > 0, 0, 2)
    pc = C0[np.arange(len(D)), hacia]; hit = (y == hacia)
    print("movimientos grandes (n=%d): el cierre da %.3f al signo hacia el que se movió; salió %.3f (antes le daban %.3f)" % (big.sum(), pc[big].mean(), hit[big].mean(), D[["eH", "eD", "eA"]].to_numpy()[np.arange(len(D)), hacia][big].mean()))
