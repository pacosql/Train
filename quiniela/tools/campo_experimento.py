"""Experimento (30-12-2026, 21ª pasada): rendimiento propio de cada campo y recién llegados.
¿Se quedan cortas las cuotas con los equipos fuertes en casa («fortín») o con los que viajan
mal, y con los recién ascendidos o descendidos? Con solo partidos anteriores, residuo de
resultado (1 / 0,5 / 0 menos lo que esperaban las cuotas de aquel partido), encogido n/(n+K):
  casa_res: residuo del local en sus últimos 10 partidos EN CASA menos el del visitante en
            sus últimos 10 FUERA
  fortin:   (residuo en casa − residuo fuera) del local, más el mismo del visitante: cuánto
            dependen los dos de jugar en casa, más allá de su nivel
  ascendido / descendido: el equipo no estaba en esta división la temporada anterior y viene
            de abajo / de arriba (local − visitante)
  nuevo_ini: lo mismo que ascendido pero solo en sus 10 primeros partidos de la temporada
Corrección de 1 número (inclina 1 frente a 2) o 2 (además mueve la X) sobre base fija: final
de producción, cuotas tal cual y propio sin cuotas. Prueba: las 8 últimas temporadas."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta

K = 4.0
NIVEL = {"E0": 0, "E1": 1, "SP1": 0, "SP2": 1, "SC0": 0}


def feats(F):
    hc = defaultdict(lambda: deque(maxlen=10)); hf = defaultdict(lambda: deque(maxlen=10))
    prev = {}          # equipo -> (temporada, div) de su última temporada vista antes de la actual
    cur = {}           # equipo -> (temporada, div) actual
    jug = defaultdict(int); rows = []
    m = lambda h: sum(h) / (len(h) + K)
    def estado(t, s, d):
        if cur.get(t, (None,))[0] != s:
            if t in cur: prev[t] = cur[t]
            cur[t] = (s, d); jug[t] = 0
        p = prev.get(t)
        if p is None: return (1, 0)   # sin historial en estas ligas: viene de abajo
        if p[1] == d: return (0, 0)
        return (1, 0) if NIVEL[p[1]] > NIVEL[d] else (0, 1)
    for r in F.itertuples(index=False):
        ah, dh = estado(r.home, r.season, r.div); aa, da = estado(r.away, r.season, r.div)
        ini = (ah if jug[r.home] < 10 else 0) - (aa if jug[r.away] < 10 else 0)
        rows.append({"casa_res": m(hc[r.home]) - m(hf[r.away]),
                     "fortin": (m(hc[r.home]) - m(hf[r.home])) + (m(hc[r.away]) - m(hf[r.away])),
                     "ascendido": ah - aa, "descendido": dh - da, "nuevo_ini": ini,
                     "campo_n": min(len(hc[r.home]), len(hf[r.away]))})
        jug[r.home] += 1; jug[r.away] += 1
        if r.mH == r.mH:
            s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0
            e = r.mH + .5 * r.mD
            hc[r.home].append(s - e); hf[r.away].append(e - s)   # residuo propio de cada uno (positivo = rinde más de lo esperado)
    return pd.DataFrame(rows, index=F.index)

if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    X = feats(F)
    F = pd.concat([F, X], axis=1)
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
    V = ["casa_res", "fortin", "ascendido", "descendido", "nuevo_ini"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; con 10 partidos previos en ese campo de ambos: %d; ascendido≠0 %d, descendido≠0 %d, nuevo_ini≠0 %d"
          % (PRUEBA[0], PRUEBA[-1], te_all.sum(), int((F.campo_n[te_all] >= 10).sum()),
             int((F.ascendido[te_all] != 0).sum()), int((F.descendido[te_all] != 0).sum()), int((F.nuevo_ini[te_all] != 0).sum())))
    def lectura(nm, m):
        m = (m & te_all); pts = np.where(y[m] == 0, 1, np.where(y[m] == 1, .5, 0))
        esp = (F.mH[m] + .5 * F.mD[m]); se = pts.std() / np.sqrt(m.sum())
        print("  %-52s resultado medio del local %.3f frente a %.3f según cuotas (n=%d, ±%.3f)" % (nm, pts.mean(), esp.mean(), m.sum(), 1.96 * se))
    for v in ("casa_res", "fortin"):
        q = F[v][te_all]; hi, lo = q.quantile(0.9), q.quantile(0.1)
        lectura(v + " 10 % más alto", (F[v] >= hi).to_numpy()); lectura(v + " 10 % más bajo", (F[v] <= lo).to_numpy())
    for v in ("ascendido", "descendido", "nuevo_ini"):
        lectura("local " + v + ", visitante no", (F[v] > 0).to_numpy()); lectura("visitante " + v + ", local no", (F[v] < 0).to_numpy())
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
                print("  +%-10s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
