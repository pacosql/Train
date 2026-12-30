"""Experimento (30-12-2026, 16ª pasada): equipos y ligas «empatadores».
¿Hay equipos (o ligas, en un tramo de temporada) que empatan más de lo que dice la X de las
cuotas, y eso se repite? Con solo partidos anteriores:
  emp6, emp15: media de (empató − X de la cuota de aquel partido) en los últimos 6 / 15
               partidos de cada equipo, encogida con n/(n+K); variable = local + visitante
  emp_temp:    lo mismo con todos los partidos del equipo desde hace 2 temporadas (máx. 60)
  emp_liga:    residuo medio de empates de los últimos 100 partidos de esa liga
Son variables sin dirección: la corrección de 1 número solo mueve la X (sube o baja el
empate, repartiendo entre 1 y 2 en proporción). Base fija: final de producción, cuotas tal
cual y propio sin cuotas. Prueba: 8 últimas temporadas; el peso se aprende con las anteriores."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from scipy.optimize import minimize_scalar
import model
from europa_experimento import ll_each

K = 6.0


def aplica_x(P, x, w):
    L = np.log(P); L[:, 1] = L[:, 1] + w * x
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta_x(P, x, y, l2=1e-3):
    return minimize_scalar(lambda w: ll_each(aplica_x(P, x, w), y).mean() + l2 * w * w, bounds=(-2, 2), method="bounded").x


def feats(F):
    hist = defaultdict(lambda: deque(maxlen=60)); liga = defaultdict(lambda: deque(maxlen=100)); rows = []
    def m(h, n, k=K):
        h = h[-n:]; return sum(h) / (len(h) + k)
    for r in F.itertuples(index=False):
        a, b, l = list(hist[r.home]), list(hist[r.away]), list(liga[r.div])
        rows.append({"emp6": m(a, 6) + m(b, 6), "emp15": m(a, 15) + m(b, 15), "emp_temp": m(a, 60, 15.0) + m(b, 60, 15.0),
                     "emp_liga": sum(l) / (len(l) + 30.0), "emp_n": min(len(a), len(b))})
        if r.mH == r.mH:
            d = (1.0 if r.gh == r.ga else 0.0) - r.mD
            hist[r.home].append(d); hist[r.away].append(d); liga[r.div].append(d)
    return pd.DataFrame(rows, index=F.index)


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    F = pd.concat([F, feats(F)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    cols = model.OWN + model.MKT; okm = F.mH.notna().to_numpy()
    S = ["1516", "1617", "1718", "1819", "1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    PRUEBA = S[-8:]
    for c in ("bH", "bD", "bA", "pH", "pD", "pA"): F[c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        F.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        F.loc[te, ["pH", "pD", "pA"]] = model.Softmax().fit(model.xmat(F[tr], model.OWN), y[tr]).predict(model.xmat(F[te], model.OWN))
    ok = F.bH.notna().to_numpy()
    V = ["emp6", "emp15", "emp_temp", "emp_liga"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; con 15+ partidos previos de ambos: %d" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), int((F.emp_n[te_all] >= 15).sum())))
    for v in V:
        q = F[v][te_all]; hi, lo = q.quantile(0.9), q.quantile(0.1)
        for nm, mk in (("10 % más empatador", F[v] >= hi), ("10 % menos empatador", F[v] <= lo)):
            mk = (mk & te_all).to_numpy(); e = (y[mk] == 1).astype(float)
            print("  %-8s %-21s: empates %.1f %% frente a %.1f %% según cuotas y %.1f %% según el final (n=%d, ±%.1f)"
                  % (v, nm, 100 * e.mean(), 100 * F.mD[mk].mean(), 100 * F.bD[mk].mean(), mk.sum(), 196 * e.std() / np.sqrt(mk.sum())))
    rng = np.random.default_rng(0)
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base       acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float); Q = Pb.copy(); ws = []
            for s in PRUEBA:
                tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                sd = x[tr].std() + 1e-9
                w = ajusta_x(Pb[tr], x[tr] / sd, y[tr]); ws.append(w)
                Q[te] = aplica_x(Pb[te], x[te] / sd, w)
            l = ll_each(Q[te_all], Y); d = lb - l
            bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
            print("  +%-9s acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso por temporada %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                     " ".join("%+.3f" % a for a in ws)))
