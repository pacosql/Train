"""Experimento (30-12-2026, 19ª pasada): PAREJAS de jugadores (idea creativa de Paco).
¿Rinde distinto un equipo cuando dos jugadores concretos salen juntos que cuando no?
Con los onces reales de `quiniela_onces` y solo partidos anteriores al que se predice:
  compen:   compenetración del once = media, sobre las 55 parejas del once de hoy, de la
            fracción de los últimos 15 partidos del equipo en que esa pareja fue titular junta
  par_pts:  suma, sobre las parejas del once habitual que hoy NO salen juntas, del efecto de
            la pareja (residuo de resultado frente al Elo con los dos de titulares menos el
            resto de partidos del equipo desde que coinciden), encogido con n_ef/(n_ef+K),
            menos lo mismo de las parejas nuevas que sí salen = sinergia perdida
  par_top:  nº de las 3 mejores parejas del once habitual (por ese efecto) que hoy se rompen
Todas local − visitante. Se usa el once REAL (techo de una alineación probable perfecta).
Corrección de 1 o 2 números sobre base fija (final de producción con 5 ligas, y cuotas)."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
from itertools import combinations
import numpy as np, pandas as pd
import model
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta


def feats(F, N=8, M=15, K=15.0):
    hist = defaultdict(lambda: deque(maxlen=M))
    tot = defaultdict(lambda: [0, 0.0])
    pin = defaultdict(lambda: [0, 0.0]); desde = {}
    rows = []

    def efecto(team, pr):
        k = (team, pr)
        if k not in desde: return 0.0
        a, t, d = pin[k], tot[team], desde[k]
        n_in, n_out = a[0], t[0] - d[0] - a[0]
        if n_in < 1 or n_out < 1: return 0.0
        ne = n_in * n_out / (n_in + n_out)
        return ne / (ne + K) * (a[1] / n_in - (t[1] - d[1] - a[1]) / n_out)

    def lado(team, xi):
        h = list(hist[team])
        if xi is None or len(h) < 4: return (np.nan,) * 3
        sets = [set(m) for m in h]
        prs = [tuple(sorted(p)) for p in combinations(xi, 2)]
        comp = np.mean([sum(1 for s in sets if a in s and b in s) for a, b in prs]) / len(sets)
        cnt = defaultdict(int)
        for m in h[-N:]:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: -cnt[p])[:11]
        ph = [tuple(sorted(p)) for p in combinations(hab, 2)]
        sx = set(prs); eh = {p: efecto(team, p) for p in ph}
        perd = sum(eh.values()) - sum(efecto(team, p) for p in prs)
        top = sorted(ph, key=lambda p: -eh[p])[:3]
        return (comp, perd, float(sum(p not in sx for p in top)))

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        a, b = lado(r.home, tl), lado(r.away, tv)
        rows.append({"compen": a[0] - b[0], "par_pts": a[1] - b[1], "par_top": a[2] - b[2]})
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0
        rp = s - r.p_exp
        for team, xi, sg in ((r.home, tl, 1), (r.away, tv, -1)):
            if xi is None: continue
            hist[team].append(xi)
            prs = [tuple(sorted(p)) for p in combinations(xi, 2)]
            for p in prs:
                if (team, p) not in desde: desde[(team, p)] = list(tot[team])
            t = tot[team]; t[0] += 1; t[1] += sg * rp
            for p in prs:
                q = pin[(team, p)]; q[0] += 1; q[1] += sg * rp
    return pd.DataFrame(rows, index=F.index)


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ("bH", "bD", "bA", "oH", "oD", "oA"): Fall[c] = np.nan
    okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        for cols, out in ((model.OWN + model.MKT, ["bH", "bD", "bA"]), (model.OWN, ["oH", "oD", "oA"])):
            m = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr])
            Fall.loc[te, out] = m.predict(model.xmat(Fall[te], cols))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    V = ["compen", "par_pts", "par_top"]
    rng = np.random.default_rng(0)
    for K in (15.0, 5.0, 40.0):
        G = pd.concat([F, feats(F, K=K)], axis=1)
        ok = (G.bH.notna() & G[V].notna().all(axis=1)).to_numpy()
        seasons = sorted(G.season[ok].unique())
        print("\n==== K=%g | temporadas %s | n=%d" % (K, seasons, ok.sum()))
        print(G.loc[ok, V].describe().loc[["mean", "std", "min", "max"]].round(3).to_string())
        for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio": ["oH", "oD", "oA"]}.items():
            Pb = G[bc].to_numpy(float)
            te_all = ok & (G.season > seasons[0]).to_numpy(); Y = y[te_all]
            lb = ll_each(Pb[te_all], Y)
            print("\n%-16s base        acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
            for v in V:
                if K != 15.0 and v == "compen": continue
                x = G[v].to_numpy(float)
                for k in (1, 2):
                    Q = Pb.copy(); ws = []
                    for s in seasons[1:]:
                        tr, te = ok & (G.season < s).to_numpy(), ok & (G.season == s).to_numpy()
                        sd = x[tr].std() + 1e-9
                        w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                        Q[te] = aplica(Pb[te], x[te] / sd, w)
                    l = ll_each(Q[te_all], Y); d = lb - l
                    bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                    print("  +%-8s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b %s"
                          % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                             " ".join("%+.3f" % a for a in ws)))
        if K == 15.0:   # lectura directa frente a las cuotas
            te_all = ok & (G.season > seasons[0]).to_numpy(); H = G[te_all]
            sc = H.res.map({"H": 1.0, "D": 0.5, "A": 0.0}); ex = H.mH + 0.5 * H.mD
            for v in V:
                q = H[v].rank(pct=True)
                for nm, mk in (("10% más alto", q >= .9), ("10% más bajo", q <= .1)):
                    n = int(mk.sum()); print("  %-8s %s: real %.3f  cuotas %.3f  (n=%d, ±%.3f)" % (v, nm, sc[mk].mean(), ex[mk].mean(), n, 1.96 * sc[mk].std() / n ** .5))
