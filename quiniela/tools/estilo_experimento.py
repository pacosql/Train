"""Experimento (30-12-2026, 5ª pasada): estilo de juego con lo que trae football-data
(pendiente 2d, parte de equipo). ¿Dice algo «cómo juega» cada equipo que no digan ya el
modelo y las cuotas? Por equipo, media de sus 10 últimos partidos (solo anteriores):
  tiros_tot: tiros totales a favor − en contra        corners: córners a favor − en contra
  faltas:    faltas cometidas − recibidas             tarjetas: (amarillas + 2·rojas) propias − del rival
  punteria:  tiros a puerta / tiros (a favor) − lo mismo del rival en sus partidos
Las cinco entran como local − visitante. Y dos sin dirección, que solo pueden mover la X:
  ritmo:     tiros totales por partido (los dos equipos), suma de local y visitante
  goles_tot: goles totales por partido, suma de local y visitante
Se prueban como corrección de 1 número (inclina 1 frente a 2; en ritmo y goles_tot mueve
solo la X) o 2 sobre base fija: modelo final de producción, cuotas tal cual y modelo propio.
Además, todas juntas dentro de la logística (propio + cuotas + estilo).
Prueba: las 8 últimas temporadas; todo se aprende con las temporadas anteriores."""
import os, warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from scipy.optimize import minimize
import model
from europa_experimento import ll_each, aplica, ajusta

N = 10
RAW = ["HS", "AS", "HST", "AST", "HC", "AC", "HF", "AF", "HY", "AY", "HR", "AR"]
DIR = ["tiros_tot", "corners", "faltas", "tarjetas", "punteria"]; SIN = ["ritmo", "goles_tot"]


def crudos():
    fr = []
    for s in model.SEASONS:
        for d in model.DIVS:
            p = os.path.join(model.FD, f"{d}_{s}.csv")
            if not os.path.exists(p): continue
            x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip").dropna(subset=["HomeTeam", "AwayTeam", "FTR", "Date"])
            o = pd.DataFrame({"div": d, "season": s, "home": x.HomeTeam.str.strip(), "away": x.AwayTeam.str.strip()})
            for c in RAW: o[c] = pd.to_numeric(x[c], errors="coerce") if c in x else np.nan
            fr.append(o)
    return pd.concat(fr, ignore_index=True).drop_duplicates(["div", "season", "home", "away"])


def feats(F):
    h = defaultdict(lambda: deque(maxlen=N)); rows = []
    def med(team, i):
        v = [x[i] for x in h[team] if not np.isnan(x[i])]
        return np.mean(v) if len(v) >= 4 else np.nan
    for r in F.itertuples(index=False):
        a = [med(r.home, i) for i in range(7)]; b = [med(r.away, i) for i in range(7)]
        row = {v: a[i] - b[i] for i, v in enumerate(DIR)}
        row["ritmo"] = a[5] + b[5]; row["goles_tot"] = a[6] + b[6]
        rows.append(row)
        ph = r.HST / r.HS if r.HS and r.HS > 0 else np.nan; pa = r.AST / r.AS if r.AS and r.AS > 0 else np.nan
        tj_h, tj_a = r.HY + 2 * r.HR, r.AY + 2 * r.AR
        h[r.home].append((r.HS - r.AS, r.HC - r.AC, r.HF - r.AF, tj_h - tj_a, ph - pa, r.HS + r.AS, float(r.gh + r.ga)))
        h[r.away].append((r.AS - r.HS, r.AC - r.HC, r.AF - r.HF, tj_a - tj_h, pa - ph, r.HS + r.AS, float(r.gh + r.ga)))
    return pd.DataFrame(rows, index=F.index)


def aplica_x(P, x, w):
    L = np.log(P) + x[:, None] * (w[0] * np.array([0.0, 1.0, 0.0]))[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta_x(P, x, y, l2=1e-3):
    f = lambda w: ll_each(aplica_x(P, x, w), y).mean() + l2 * (w ** 2).sum()
    return minimize(f, np.zeros(1), method="BFGS").x


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    n0 = len(F)
    F = F.merge(crudos(), on=["div", "season", "home", "away"], how="left"); assert len(F) == n0
    F = pd.concat([F, feats(F)], axis=1)
    V = DIR + SIN
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    cols = model.OWN + model.MKT; okm = (F.mH.notna() & F[V].notna().all(axis=1)).to_numpy()
    S = ["1516", "1617", "1718", "1819", "1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    PRUEBA = S[-8:]
    for c in ("bH", "bD", "bA", "pH", "pD", "pA", "eH", "eD", "eA"): F[c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        F.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        F.loc[te, ["pH", "pD", "pA"]] = model.Softmax().fit(model.xmat(F[tr], model.OWN), y[tr]).predict(model.xmat(F[te], model.OWN))
        F.loc[te, ["eH", "eD", "eA"]] = model.Softmax().fit(model.xmat(F[tr], cols + V), y[tr]).predict(model.xmat(F[te], cols + V))
    ok = F.bH.notna().to_numpy()
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d de %d con cuotas" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), int((F.mH.notna() & F.season.isin(PRUEBA)).sum())))
    print(F.loc[te_all, V].describe().round(3).loc[["mean", "std"]].to_string())
    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); Pe = F[["eH", "eD", "eA"]].to_numpy(float)
    d = ll_each(Pb[te_all], Y) - ll_each(Pe[te_all], Y); lo, hi = ic(d)
    print("\nlogística propio + cuotas + las 7 de estilo: acierto %.4f  logloss %.4f  frente a final %.4f / %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)"
          % ((Pe[te_all].argmax(1) == Y).mean(), ll_each(Pe[te_all], Y).mean(), (Pb[te_all].argmax(1) == Y).mean(), ll_each(Pb[te_all], Y).mean(), d.mean(), lo, hi))
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base       acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in ((1, 2) if v in DIR else ("x",)):
                Q = Pb.copy(); ws = []
                for s in PRUEBA:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    mu, sd = x[tr].mean(), x[tr].std() + 1e-9
                    if k == "x":
                        w = ajusta_x(Pb[tr], (x[tr] - mu) / sd, y[tr]); Q[te] = aplica_x(Pb[te], (x[te] - mu) / sd, w)
                    else:
                        w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); Q[te] = aplica(Pb[te], x[te] / sd, w)
                    ws.append(w[0])
                l = ll_each(Q[te_all], Y); d = lb - l; lo, hi = ic(d)
                print("  +%-9s %sp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), lo, hi, " ".join("%+.3f" % a for a in ws)))
