"""Experimento (30-12-2026, 3ª pasada): afinar el Elo (pendiente 8).
Tres cambios sobre el Elo de producción (K=20, ventaja de campo fija de 60 puntos):
  - K distinto (12, 16, 20, 26);
  - regresión a la media entre temporadas: al empezar temporada, el Elo de cada equipo se
    acerca un r (0, 15 %, 30 %) a la media de la división en la que jugó la anterior;
  - ventaja de campo por liga que se adapta sola (hfa += 0,075 · cambio de Elo del local,
    como clubelo) y entra además como variable `hfa` (recoge, p. ej., el fútbol sin público).
Para no elegir mirando el examen: la configuración se elige con el log loss del modelo
propio en 2011-12 a 2018-19 (validación temporal) y se mide una sola vez en las 8 últimas
temporadas (2019-20 a 2026-27), modelo propio y final (propio + cuotas)."""
import sys, itertools
import numpy as np, pandas as pd
import model
from model import State, Softmax, xmat, OWN, MKT, SEASONS


class Elo2(State):
    def __init__(self, K=20.0, reg=0.0, adapt=False):
        super().__init__()
        self.K, self.reg, self.adapt = K, reg, adapt
        self.hfa = {}
        self.team_season, self.team_div = {}, {}

    def pre(self, team, div, season):
        """Regresión a la media al cambiar de temporada."""
        if self.reg and team in self.elo and self.team_season.get(team) != season:
            d0 = self.team_div[team]
            peers = [self.elo[t] for t, d in self.team_div.items() if d == d0]
            m = float(np.mean(peers))
            self.elo[team] = m + (1 - self.reg) * (self.elo[team] - m)
        self.team_season[team] = season

    def features2(self, r):
        self.pre(r.home, r.div, r.season); self.pre(r.away, r.div, r.season)
        f = self.features(r.home, r.away, r.div, r.date)
        f["hfa"] = self.hfa.get(r.div, 60.0) / 100.0
        return f

    def update(self, r):
        self.HFA = self.hfa.get(r.div, 60.0) if self.adapt else 60.0
        before = self.rating(r.home, r.div)
        super().update(r)
        if self.adapt:
            self.hfa[r.div] = self.HFA + 0.075 * (self.elo[r.home] - before)
        self.team_div[r.home] = self.team_div[r.away] = r.div


def feats(df, **kw):
    st = Elo2(**kw); rows = []
    for r in df.itertuples(index=False):
        f = st.features2(r)
        f.update(model.mkt_features(r.mH, r.mD, r.mA) if not np.isnan(r.mH) else {"merc_1_2": np.nan, "merc_x": np.nan})
        rows.append(f); st.update(r)
    return pd.concat([df, pd.DataFrame(rows)], axis=1)


def ll_each(P, y):
    return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


def walk(F, y, cols, seasons):
    ok = F.mH.notna().to_numpy() & (F.season >= "0607").to_numpy()
    L, A = [], []
    for s in seasons:
        tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
        P = Softmax().fit(xmat(F[tr], cols), y[tr]).predict(xmat(F[te], cols))
        L.append(ll_each(P, y[te])); A.append(P.argmax(1) == y[te])
    return np.concatenate(L), np.concatenate(A)


if __name__ == "__main__":
    df = model.load()
    y = df.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    SEL, TEST = SEASONS[6:14], SEASONS[-8:]
    print("selección:", SEL[0], "-", SEL[-1], " prueba:", TEST[0], "-", TEST[-1])
    grid = list(itertools.product([12.0, 16.0, 20.0, 26.0], [0.0, 0.15, 0.30], [False, True]))
    res = []
    for K, reg, adapt in grid:
        F = feats(df, K=K, reg=reg, adapt=adapt)
        cols = OWN + (["hfa"] if adapt else [])
        l, a = walk(F, y, cols, SEL)
        res.append((l.mean(), K, reg, adapt))
        print("K=%2d reg=%.2f hfa_adapt=%d  propio selección: acierto %.4f logloss %.5f" % (K, reg, adapt, a.mean(), l.mean()), flush=True)
    res.sort()
    _, K, reg, adapt = res[0]
    print("\nelegida con la selección: K=%d reg=%.2f hfa_adapt=%s" % (K, reg, adapt))
    F0 = feats(df, K=20.0, reg=0.0, adapt=False)
    F1 = feats(df, K=K, reg=reg, adapt=adapt)
    ex = ["hfa"] if adapt else []
    rng = np.random.default_rng(0)
    for nm, c0, c1 in (("propio", OWN, OWN + ex), ("final ", OWN + MKT, OWN + ex + MKT)):
        l0, a0 = walk(F0, y, c0, TEST); l1, a1 = walk(F1, y, c1, TEST)
        d = l0 - l1
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        print("%s  producción: acierto %.4f logloss %.4f | afinado: acierto %.4f logloss %.4f | mejora %+.4f (IC95 %+.4f a %+.4f) n=%d"
              % (nm, a0.mean(), l0.mean(), a1.mean(), l1.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), len(d)))
    ok = F0.mH.notna().to_numpy() & F0.season.isin(TEST).to_numpy()
    Pm = F0.loc[ok, ["mH", "mD", "mA"]].to_numpy()
    print("cuotas tal cual: acierto %.4f logloss %.4f" % ((Pm.argmax(1) == y[ok]).mean(), ll_each(Pm, y[ok]).mean()))
