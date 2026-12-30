"""Experimento (30-12-2026, 6ª pasada): motivación de final de temporada.
¿Rinde distinto el equipo que se juega algo (título, ascenso, Europa, descenso) frente al que
ya no se juega nada, más allá de lo que dicen el Elo y las cuotas? Con la clasificación antes
del partido (solo resultados anteriores de esa liga y temporada) y los partidos que le quedan
a cada equipo (R, contando este), solo en el tramo final (R <= 8):
  motiv: 1 si el equipo está a <= 3·R puntos de alguna frontera (por arriba o por abajo), 0 si no
  nada:  1 si no alcanza ninguna frontera ni puede ser alcanzado (nada en juego)  [= 1 - motiv en el tramo final]
  desc:  1 si está en descenso o a <= 3 puntos de él con R <= 6
  arriba: 1 si está a <= 3 puntos de una frontera de arriba (título/ascenso/Europa/play-off) con R <= 6
Todas como diferencia local - visitante y 0 fuera del tramo final. Fronteras por liga (puesto
p = corte entre p y p+1). Escocia: sin tener en cuenta el corte en dos grupos de la jornada 33.
Corrección de 1 o 2 números sobre base fija, igual que en h2h_experimento.py."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta

ARRIBA = {"SP1": [1, 4, 6], "E0": [1, 4, 6], "SP2": [2, 6], "E1": [2, 6], "SC0": [1, 3]}
DESC = {"SP1": 3, "E0": 3, "SP2": 4, "E1": 3, "SC0": 2}   # puestos de descenso (o promoción) por abajo


def feats(F):
    out = pd.DataFrame(0.0, index=F.index, columns=["motiv", "desc", "arriba", "tramo"])
    for (div, season), g in F.groupby(["div", "season"], sort=False):
        teams = sorted(set(g.home) | set(g.away)); n = len(teams)
        total = 38 if div == "SC0" else 2 * (n - 1)
        pts = defaultdict(int); pj = defaultdict(int)
        cortes_up = ARRIBA[div]; corte_dn = n - DESC[div]      # frontera entre corte_dn y corte_dn+1
        for day, gd in g.groupby("date", sort=True):
            tabla = sorted((pts[t] for t in teams), reverse=True)   # puntos por puesto, antes de la fecha
            def estado(t):
                R = total - pj[t]; P = pts[t]
                if R > 8 or R <= 0: return None
                pos = sum(1 for x in tabla if x > P) + 1            # puesto (empates = el mejor)
                gaps_up = []
                for c in cortes_up:
                    otro = tabla[c] if pos <= c else tabla[c - 1]   # el primero del otro lado
                    gaps_up.append(abs(P - otro))
                otro = tabla[corte_dn] if pos <= corte_dn else tabla[corte_dn - 1]
                gap_dn = abs(P - otro); en_desc = pos > corte_dn
                vivo = min(gaps_up + [gap_dn]) <= 3 * R
                return (1.0 if vivo else 0.0,
                        1.0 if R <= 6 and (en_desc or gap_dn <= 3) else 0.0,
                        1.0 if R <= 6 and min(gaps_up) <= 3 else 0.0)
            for r in gd.itertuples():
                eh, ea = estado(r.home), estado(r.away)
                if eh and ea:
                    out.loc[r.Index] = [eh[0] - ea[0], eh[1] - ea[1], eh[2] - ea[2], 1.0]
            for r in gd.itertuples():
                pj[r.home] += 1; pj[r.away] += 1
                if r.gh > r.ga: pts[r.home] += 3
                elif r.gh < r.ga: pts[r.away] += 3
                else: pts[r.home] += 1; pts[r.away] += 1
    return out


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
    V = ["motiv", "desc", "arriba"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; en el tramo final (R<=8): %d" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), int(F.tramo[te_all].sum())))
    for v in V:
        print("  %s distinto de 0: %d" % (v, int((F[v][te_all] != 0).sum())))
    # lectura directa frente a las cuotas
    pts_all = np.where(y == 0, 1, np.where(y == 1, .5, 0)); esp_all = (F.mH + .5 * F.mD).to_numpy()
    for v in V:
        for nm, sg in (("local sí, visitante no", 1), ("visitante sí, local no", -1)):
            m = te_all & (F[v].to_numpy() == sg)
            if m.sum() < 30: continue
            pts = pts_all[m]; se = pts.std() / np.sqrt(m.sum())
            print("  %-7s %s: resultado medio del local %.3f frente a %.3f según cuotas (n=%d, ±%.3f)" % (v, nm, pts.mean(), esp_all[m].mean(), m.sum(), 1.96 * se))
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
                print("  +%-7s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
