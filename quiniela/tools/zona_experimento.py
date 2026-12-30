"""Experimento (30-12-2026, 14ª pasada): bajas por ZONA del campo y portero suplente.
Las pruebas anteriores con el once real contaban a todos los ausentes por igual. Aquí se
separa por posición (tabla quiniela_posiciones, de futbolfantasy: Portero, Defensa,
Mediocampista, Delantero). Variables local − visitante, solo con partidos anteriores
(últimos 8 onces del equipo):
  portero_sup: el portero habitual (el que más ha salido de los últimos 8) no es titular
  aus_def / aus_med / aus_del: suma de la frecuencia de titularidad de los habituales
               (>= 60 %) de esa zona que no salen de inicio
  aus_eje:     portero_sup + aus_def (portería y defensa juntas)
Mismo método que correccion_experimento.py: base fija (final de producción entrenado con
las 5 ligas, o cuotas tal cual) y la variable solo aprende 1 número (inclina 1 frente a 2)
o 2 (además mueve la X). Usa el once REAL: es el techo de una alineación probable perfecta."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
import model
from onces import sql
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta

V = ["portero_sup", "aus_def", "aus_med", "aus_del", "aus_eje"]


def zona_feats(F, pos, N=8):
    hist = defaultdict(lambda: deque(maxlen=N)); rows = []; sinpos = [0, 0]

    def lado(team, xi):
        h = hist[team]
        if xi is None or len(h) < 4: return None
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        rate = {p: c / len(h) for p, c in cnt.items()}
        gks = [p for p in rate if pos.get(p) == "Portero"]
        hab_gk = max(gks, key=lambda p: rate[p]) if gks else None
        out = {"portero_sup": float(hab_gk is not None and hab_gk not in xi)}
        for z, nm in (("Defensa", "aus_def"), ("Mediocampista", "aus_med"), ("Delantero", "aus_del")):
            out[nm] = sum(r for p, r in rate.items() if r >= 0.6 and p not in xi and pos.get(p) == z)
        for p, r in rate.items():
            if r >= 0.6:
                sinpos[1] += 1; sinpos[0] += p not in pos
        out["aus_eje"] = out["portero_sup"] + out["aus_def"]
        return out

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        a, b = lado(r.home, tl), lado(r.away, tv)
        row = {v: (a[v] - b[v] if a and b else np.nan) for v in V}
        row["gk_l"] = a["portero_sup"] if a else np.nan; row["gk_v"] = b["portero_sup"] if b else np.nan
        rows.append(row)
        if tl is not None: hist[r.home].append(tl)
        if tv is not None: hist[r.away].append(tv)
    print("habituales sin posición conocida: %d de %d (%.1f %%)" % (sinpos[0], sinpos[1], 100 * sinpos[0] / max(sinpos[1], 1)))
    return pd.DataFrame(rows, index=F.index)


if __name__ == "__main__":
    pos = {r["jugador_id"]: r["posicion"] for r in sql("select jugador_id, posicion from quiniela_posiciones")}
    print("jugadores con posición:", len(pos))
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    Fall["bH"] = np.nan; Fall["bD"] = np.nan; Fall["bA"] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        m = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr])
        Fall.loc[te, ["bH", "bD", "bA"]] = m.predict(model.xmat(Fall[te], cols))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    F = pd.concat([F, zona_feats(F, pos)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[V].notna().all(axis=1)).to_numpy()
    seasons = sorted(F.season[ok].unique()); print("temporadas:", seasons, "n:", int(ok.sum()))
    print("partidos con la variable distinta de cero:", {v: int((F.loc[ok, v] != 0).sum()) for v in V})
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"]}
    rng = np.random.default_rng(0)
    te_all = ok & (F.season > seasons[0]).to_numpy(); Y = y[te_all]
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-16s base        acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in seasons[1:]:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-11s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
    # lectura directa: resultado medio del local frente a lo que esperaban las cuotas
    G = F[ok]; s = (G.res == "H") * 1.0 + (G.res == "D") * 0.5; e = G.mH + 0.5 * G.mD
    print("\nLectura directa (resultado medio del local: real frente a cuotas)")
    for nm, mk in [("portero suplente en el local", (G.gk_l == 1) & (G.gk_v == 0)), ("portero suplente en el visitante", (G.gk_v == 1) & (G.gk_l == 0)),
                   ("falta 1+ defensa habitual más al local", G.aus_def >= 0.6), ("... más al visitante", G.aus_def <= -0.6),
                   ("falta 1+ medio habitual más al local", G.aus_med >= 0.6), ("... más al visitante", G.aus_med <= -0.6),
                   ("falta 1+ delantero habitual más al local", G.aus_del >= 0.6), ("... más al visitante", G.aus_del <= -0.6)]:
        n = int(mk.sum())
        if n: print("  %-42s n=%4d  real %.3f  cuotas %.3f  (±%.3f)" % (nm, n, s[mk].mean(), e[mk].mean(), 1.96 * s[mk].std() / np.sqrt(n)))
