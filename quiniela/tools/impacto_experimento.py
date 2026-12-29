"""Experimento (29-12-2026, punto 2b/2c de MEJORAS.md): impacto de cada jugador.
Para cada jugador de un equipo: rendimiento del equipo cuando él es titular menos
cuando no lo es, medido con el residuo frente a lo esperado por Elo (así se corrige
por rival), y encogido hacia cero cuando hay pocos partidos en alguno de los dos lados.
Solo cuentan partidos anteriores al que se predice. Variables (local - visitante):
  imp_pts:   suma del impacto (residuo de resultado) de los titulares habituales que
             faltan menos el de quienes los sustituyen = impacto del once habitual - once real
  imp_gol:   lo mismo con el residuo de diferencia de goles
  estrellas: nº de los 3 jugadores de más impacto del equipo (entre habituales) que no salen
Usa el once REAL (techo de una alineación probable perfecta)."""
import sys, warnings
warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each


def feats(F, N=8, K=10.0, VENT=60):
    hist = defaultdict(lambda: deque(maxlen=N))
    tot = defaultdict(lambda: [0, 0.0, 0.0])          # equipo -> n, suma residuo pts, suma residuo goles
    pin = defaultdict(lambda: [0, 0.0, 0.0])          # (equipo, jugador) -> lo mismo, solo siendo titular
    desde = {}                                        # (equipo, jugador) -> copia de tot en su primera titularidad
    rows = []

    def impacto(team, p):
        if (team, p) not in desde: return (0.0, 0.0)
        a, t, d = pin[(team, p)], tot[team], desde[(team, p)]
        n_in, n_out = a[0], t[0] - d[0] - a[0]
        if n_in < 1 or n_out < 1: return (0.0, 0.0)
        ne = n_in * n_out / (n_in + n_out); sh = ne / (ne + K)
        return tuple(sh * (a[i] / n_in - (t[i] - d[i] - a[i]) / n_out) for i in (1, 2))

    def lado(team, xi):
        h = hist[team]
        if xi is None or len(h) < 4: return (np.nan,) * 3
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: -cnt[p])[:11]
        ih = {p: impacto(team, p) for p in hab}; ix = [impacto(team, p) for p in xi]
        top = sorted(hab, key=lambda p: -ih[p][1])[:3]
        return (sum(v[0] for v in ih.values()) - sum(v[0] for v in ix),
                sum(v[1] for v in ih.values()) - sum(v[1] for v in ix),
                float(sum(p not in xi for p in top)))

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        a, b = lado(r.home, tl), lado(r.away, tv)
        # signo: valor alto = al equipo le falta impacto; local - visitante
        rows.append({"imp_pts": a[0] - b[0], "imp_gol": a[1] - b[1], "estrellas": a[2] - b[2]})
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0
        rp = s - r.p_exp; rg = (r.gh - r.ga) - r.g_exp
        for team, xi, sg in ((r.home, tl, 1), (r.away, tv, -1)):
            if xi is None: continue
            hist[team].append(xi)
            for p in xi:
                if (team, p) not in desde: desde[(team, p)] = list(tot[team])
            t = tot[team]; t[0] += 1; t[1] += sg * rp; t[2] += sg * rg
            for p in xi:
                q = pin[(team, p)]; q[0] += 1; q[1] += sg * rp; q[2] += sg * rg
    return pd.DataFrame(rows, index=F.index)


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    # goles esperados por Elo: recta ajustada solo con temporadas anteriores a los onces
    old = Fall[Fall.season < "2223"]; b1, b0 = np.polyfit(old.elo, old.gh - old.ga, 1)
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400)); F["g_exp"] = b0 + b1 * F.elo
    print("partidos con once:", int(F.tl.notna().sum()), "| recta goles: %.3f + %.3f*elo" % (b0, b1))
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    L = ["imp_pts", "imp_gol", "estrellas"]
    BASES = {"cuotas": ["merc_1_2", "merc_x"], "propio": model.OWN, "final": model.OWN + model.MKT}
    rng = np.random.default_rng(0)
    for K in (5.0, 10.0, 20.0):
        G = pd.concat([F, feats(F, K=K)], axis=1)
        ok = (G.mH.notna() & G[L].notna().all(axis=1)).to_numpy()
        seasons = sorted(G.season[ok].unique())
        print("\n== encogimiento K=%g | n=%d | temporadas %s" % (K, ok.sum(), seasons))
        print(G.loc[ok, L].describe().loc[["mean", "std", "min", "max"]].round(3).to_string())
        res = defaultdict(list); ys = []
        for s in seasons[1:]:
            tr, te = ok & (G.season < s).to_numpy(), ok & (G.season == s).to_numpy(); ys.append(y[te])
            for bn, bc in BASES.items():
                for nm, extra in [("base", [])] + [("+" + v, [v]) for v in L] + [("+las3", L)]:
                    cols = bc + extra
                    Xtr, Xte = G.loc[tr, cols].to_numpy(float), G.loc[te, cols].to_numpy(float)
                    mu, sd = Xtr.mean(0), Xtr.std(0) + 1e-9
                    m = LogisticRegression(C=0.3, max_iter=500).fit((Xtr - mu) / sd, y[tr])
                    res[(bn, nm)].append(m.predict_proba((Xte - mu) / sd))
            res[("-", "casas tal cual")].append(G.loc[te, ["mH", "mD", "mA"]].to_numpy())
        Y = np.concatenate(ys); print("partidos de prueba:", len(Y))
        for (bn, nm), Ps in res.items():
            P = np.vstack(Ps); l = ll_each(P, Y)
            line = "%-7s %-14s acierto %.4f  logloss %.4f" % (bn, nm, (P.argmax(1) == Y).mean(), l.mean())
            if nm != "base" and (bn, "base") in res:
                d = ll_each(np.vstack(res[(bn, "base")]), Y) - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                line += "  mejora %+.4f (IC95 %+.4f a %+.4f)" % (d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5))
            print(line)
