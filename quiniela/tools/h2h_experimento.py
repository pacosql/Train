"""Experimento (30-12-2026, 4ª pasada): racha frente al rival directo («bestia negra»).
¿Rinde un equipo contra un rival concreto mejor o peor de lo que dicen el Elo y las cuotas,
de forma que se repita? Variables, solo con enfrentamientos anteriores entre los dos equipos
(los 6 últimos, en cualquier campo), vistas desde el local de hoy y encogidas con n/(n+K):
  h2h_pts:  media del residuo de resultado (1 / 0,5 / 0 menos lo esperado por Elo)
  h2h_gol:  media del residuo de diferencia de goles (frente a la esperada por Elo)
  h2h_casa: como h2h_pts pero solo con los partidos jugados en este mismo campo
Se prueban como corrección de 1 número (inclina 1 frente a 2) o 2 (además mueve la X) sobre
una base fija: modelo final de producción, cuotas tal cual y modelo propio sin cuotas.
Prueba: las 8 últimas temporadas; la corrección se aprende con las temporadas anteriores."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta

N, K = 6, 3.0


def feats(F):
    hist = defaultdict(lambda: deque(maxlen=N)); rows = []
    for r in F.itertuples(index=False):
        key = tuple(sorted((r.home, r.away))); sg = 1.0 if key[0] == r.home else -1.0
        h = list(hist[key])   # (residuo pts y goles desde key[0], equipo local de aquel partido)
        n = len(h); hc = [x for x in h if x[2] == r.home]
        rows.append({"h2h_pts": sg * sum(x[0] for x in h) / (n + K), "h2h_gol": sg * sum(x[1] for x in h) / (n + K),
                     "h2h_casa": sg * sum(x[0] for x in hc) / (len(hc) + K), "h2h_n": n})
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0
        hist[key].append((sg * (s - r.p_exp), sg * (r.gh - r.ga - r.g_exp), r.home))
    return pd.DataFrame(rows, index=F.index)


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    old = F[F.season < "1516"]; b1, b0 = np.polyfit(old.elo, old.gh - old.ga, 1)
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400)); F["g_exp"] = b0 + b1 * F.elo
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
    V = ["h2h_pts", "h2h_gol", "h2h_casa"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; con 3+ enfrentamientos previos: %d" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), int((F.h2h_n[te_all] >= 3).sum())))
    # lectura directa: local con historial claramente a favor / en contra frente a las cuotas
    q = F.h2h_pts[te_all]; hi, lo = q.quantile(0.9), q.quantile(0.1)
    for nm, m in (("a favor (10 % más alto)", F.h2h_pts >= hi), ("en contra (10 % más bajo)", F.h2h_pts <= lo)):
        m = (m & te_all).to_numpy(); pts = np.where(y[m] == 0, 1, np.where(y[m] == 1, .5, 0))
        esp = (F.mH[m] + .5 * F.mD[m]); se = pts.std() / np.sqrt(m.sum())
        print("  local con historial %-26s: resultado medio %.3f frente a %.3f según cuotas (n=%d, ±%.3f)" % (nm, pts.mean(), esp.mean(), m.sum(), 1.96 * se))
    rng = np.random.default_rng(0)
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base       acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in PRUEBA:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-9s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
