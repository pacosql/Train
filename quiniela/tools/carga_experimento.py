"""Experimento (30-12-2026, 20ª pasada): CARGA DE PARTIDOS, NOVATOS, ROTACIÓN Y REGRESOS
en el once (fútbol fantasy). Con los onces reales de `quiniela_onces` y solo partidos
anteriores al que se predice, por equipo:
  carga:    media, sobre los 11 de hoy, de las titularidades de liga en los 15 días anteriores
  novatos:  nº de titulares de hoy con 2 o menos titularidades previas en este equipo
            (canteranos, fichajes recién llegados, suplentes que nunca salen)
  rotacion: nº de cambios respecto al once del partido anterior
  regresos: nº de titulares de hoy que eran habituales (titulares en ≥60 % de los partidos
            3º a 12º hacia atrás) y no salieron en ninguno de los 2 últimos (vuelven de baja)
Todas local − visitante. Se usa el once REAL (techo de una alineación probable perfecta).
Solo cuenta la liga (sin Copa ni Europa). Corrección de 1 o 2 números sobre base fija."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
import model
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta


def feats(F):
    hist = defaultdict(lambda: deque(maxlen=12))      # (fecha, once)
    nst = defaultdict(int)                             # (equipo, jugador) -> titularidades
    rows = []

    def lado(team, xi, d):
        h = list(hist[team])
        if xi is None or len(h) < 8: return (np.nan,) * 4
        carga = np.mean([sum(1 for dd, m in h if (d - dd).days <= 15 and p in m) for p in xi])
        nov = float(sum(nst[(team, p)] <= 2 for p in xi))
        rot = float(len(set(xi) - set(h[-1][1])))
        ant = [set(m) for _, m in h[:-2]]; ult = set(h[-1][1]) | set(h[-2][1])
        reg = float(sum(1 for p in xi if p not in ult and sum(p in s for s in ant) >= 0.6 * len(ant)))
        return (carga, nov, rot, reg)

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        a, b = lado(r.home, tl, r.date), lado(r.away, tv, r.date)
        rows.append({"carga": a[0] - b[0], "novatos": a[1] - b[1], "rotacion": a[2] - b[2], "regresos": a[3] - b[3],
                     "novL": a[1], "novV": b[1], "regL": a[3], "regV": b[3], "rotL": a[2], "rotV": b[2]})
        for team, xi in ((r.home, tl), (r.away, tv)):
            if xi is None: continue
            hist[team].append((r.date, xi))
            for p in xi: nst[(team, p)] += 1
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
    F["date"] = pd.to_datetime(F["date"])
    F = F.sort_values("date", kind="stable").reset_index(drop=True)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    V = ["carga", "novatos", "rotacion", "regresos"]
    rng = np.random.default_rng(0)
    G = pd.concat([F, feats(F)], axis=1)
    ok = (G.bH.notna() & G[V].notna().all(axis=1)).to_numpy()
    seasons = sorted(G.season[ok].unique())
    print("temporadas %s | n=%d" % (seasons, ok.sum()))
    print(G.loc[ok, V + ["novL", "regL", "rotL"]].describe().loc[["mean", "std", "min", "max"]].round(3).to_string())
    print("distinta de cero:", {v: int((G.loc[ok, v] != 0).sum()) for v in V})
    te_all = ok & (G.season > seasons[0]).to_numpy(); Y = y[te_all]
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio": ["oH", "oD", "oA"]}.items():
        Pb = G[bc].to_numpy(float)
        lb = ll_each(Pb[te_all], Y)
        print("\n%-16s base        acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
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
    H = G[te_all]; sc = H.res.map({"H": 1.0, "D": 0.5, "A": 0.0}); ex = H.mH + 0.5 * H.mD
    print("\nLectura directa (resultado medio del local: real frente a cuotas)")
    for nm, mk in (("local con 2+ novatos más", H.novatos >= 2), ("visitante con 2+ novatos más", H.novatos <= -2),
                   ("local con más regresos", H.regresos >= 1), ("visitante con más regresos", H.regresos <= -1),
                   ("local rota 3+ más", H.rotacion >= 3), ("visitante rota 3+ más", H.rotacion <= -3),
                   ("local más cargado (10%)", H.carga.rank(pct=True) >= .9), ("visitante más cargado (10%)", H.carga.rank(pct=True) <= .1)):
        n = int(mk.sum()); print("  %-30s real %.3f  cuotas %.3f  (n=%d, ±%.3f)" % (nm, sc[mk].mean(), ex[mk].mean(), n, 1.96 * sc[mk].std() / n ** .5))
