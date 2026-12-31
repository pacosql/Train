"""Experimento (31-12-2026, 33ª pasada): disciplina y penaltis del once previsto.
Con quiniela_eventos (tarjetas, rojas, penaltis cometidos y forzados, errores garrafales,
tiros al palo de cada jugador en cada partido), solo partidos anteriores y la probabilidad de
titularidad PREVISTA del índice de producción. Por equipo, suma de probabilidad (escalada a
11) × frecuencia del jugador por titularidad (encogida hacia la media de la liga):
  ama_prev    amarillas por partido que se esperan de los que van a salir
  roja_prev   expulsiones (doble amarilla + roja directa)
  pen_prev    penaltis forzados − penaltis cometidos
  err_prev    errores garrafales en gol en contra
  palo_prev   tiros al palo (ocasiones que no cuentan en el marcador)
  roja_falta  expulsiones del once habitual − roja_prev (¿salen los más o los menos duros?)
Variables local − visitante. A) cada una sola sobre base fija; B) añadida al índice de producción."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from lineas_experimento import aplica, ajusta
from onces import sql

DEC, KG = 0.985, 15.0
TIPOS = ["ama", "roja", "pen", "err", "palo"]
# media de la liga por titularidad (para encoger): se calcula sobre la marcha con lo ya visto


def cuenta(e):
    return (sum(x in ("Amarilla", "Quinta amarilla de su ciclo") for x in e),
            sum(x in ("Doble amarilla", "Roja directa") for x in e),
            e.count("Penaltis forzados") - e.count("Penalti cometido"),
            e.count("Error garrafal en gol en contra"), e.count("Tiro al palo"))


def previos(F):
    """Por (partido, lado): jugador -> frecuencia por titularidad de cada tipo, con partidos
    ANTERIORES, olvido DEC por partido del equipo y encogida con KG partidos de la media vista."""
    ev = defaultdict(dict); off = 0
    while True:
        rows = sql("select partido_id, jugador_id, ev from quiniela_eventos where ev is not null order by partido_id, jugador_id limit 20000 offset %d" % off)
        for r in rows:
            c = cuenta(r["ev"].split("|"))
            if any(c): ev[r["partido_id"]][r["jugador_id"]] = c
        off += len(rows)
        if len(rows) < 20000: break
    st = defaultdict(lambda: np.zeros(6)); tm = defaultdict(int); glob = np.zeros(6); out = []
    for r in F.itertuples(index=False):
        mu = glob[:5] / max(glob[5], 1.0); fila = []
        for team in (r.home, r.away):
            fila.append({p: (s[:5] + KG * mu) / (s[5] + KG) for (tt, p), s in st.items() if tt == team} if tm[team] > 0 else {})
        out.append((fila, mu))
        if not isinstance(r.tl, list) or not isinstance(r.tv, list): continue
        e = ev.get(r.partido_id, {})
        for team, xi, su in ((r.home, r.tl, r.sl), (r.away, r.tv, r.sv)):
            su = su if isinstance(su, list) else []
            for k in [k for k in st if k[0] == team]: st[k] *= DEC
            tm[team] += 1
            for p in list(xi) + list(su):
                c = np.array(e.get(p, (0, 0, 0, 0, 0)), float); s = st[(team, p)]
                w = 1.0 if p in xi else 0.25
                s[:5] += c; s[5] += w; glob[:5] += c; glob[5] += w
    return out


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ["bH", "bD", "bA", "oH", "oD", "oA"]: Fall[c] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
        Fall.loc[te, ["oH", "oD", "oA"]] = model.Softmax().fit(model.xmat(Fall[tr], model.OWN), yall[tr]).predict(model.xmat(Fall[te], model.OWN))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = puntos(); P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S = pasada(F, pm)

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()].copy()
    k = ["i", "side"]
    C["w"] = C.prob / C.groupby(k).prob.transform("sum")
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11).groupby(k)[["wn", "wi"]].sum()
    GP = previos(F)
    gg = np.array([GP[i][0][sd].get(p, GP[i][1]) for i, sd, p in zip(C.i, C.side, C.p)])
    for j, t in enumerate(TIPOS): C[t] = gg[:, j]
    H = C.sort_values(["r8", "s1", "prob"], ascending=False).groupby(k).head(11)
    gq = pd.DataFrame({t: (C.w * C[t] * 11).groupby([C.i, C.side]).sum() for t in TIPOS})
    roja_hab = H.groupby(k).roja.sum()
    print("medias por equipo y partido:", gq.mean().round(3).to_dict(), "roja_hab %.3f" % roja_hab.mean())

    hab_imp = {(i, sd): d["hab_imp"] for i, ab in enumerate(S) for sd, d in enumerate(ab) if d is not None}
    names = ["nota_prev", "imp_prev", "ama_prev", "roja_prev", "pen_prev", "err_prev", "palo_prev", "roja_falta"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None: continue
        if any((i, sd) not in x.index for sd in (0, 1) for x in (g, gq)): continue
        if not GP[i][0][0] or not GP[i][0][1]: continue
        v = [[g.wn[(i, sd)], hab_imp[(i, sd)] - g.wi[(i, sd)]] + [gq[t][(i, sd)] for t in TIPOS] + [roja_hab[(i, sd)] - gq.roja[(i, sd)]] for sd in (0, 1)]
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))
    print("correlación:\n", F.loc[ok, names].corr().round(2))

    def Z(colsv, tr):
        out = []
        for c in colsv:
            if c == "indice":
                a, b = F.nota_prev.to_numpy(float), F.imp_prev.to_numpy(float)
                x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9)
            else: x = F[c].to_numpy(float)
            out.append(x / (x[tr].std() + 1e-9))
        return np.column_stack(out)

    def corre(Pb, colsv):
        Q = Pb.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            X = Z(colsv, tr); w = ajusta(Pb[tr], X[tr], y[tr]); ws.append(w)
            Q[te] = aplica(Pb[te], X[te], w)
        return Q, ws

    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        Qi, wi = corre(Pb, ["indice"]); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("  índice de producción solo: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        for v in names[2:]:
            Q, ws = corre(Pb, [v]); l = ll_each(Q[te_all], Y); lo, hi = ic(lb - l)
            por = [(ll_each(Pb[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in (ok & (F.season == s).to_numpy() for s in seas[1:])]
            print("  A) +%-11s %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso %s | por temp %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, " ".join("%+.3f" % w[0] for w in ws), " ".join("%+.4f" % a for a in por)))
        for v in names[2:]:
            Q, ws = corre(Pb, ["indice", v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            print("  B) indice+%-11s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f)  peso var %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.3f" % w[1] for w in ws)))
    print("\nLectura directa (resultado medio del local, real / cuotas), 20 % más alto y más bajo de cada variable:")
    sc = np.where(y == 0, 1.0, np.where(y == 1, 0.5, 0.0)); em = (F.mH + 0.5 * F.mD).to_numpy(float)
    for v in names[2:]:
        x = F[v].to_numpy(float); hi_, lo_ = np.nanpercentile(x[te_all], 80), np.nanpercentile(x[te_all], 20)
        for nm, m in (("alto", te_all & (x >= hi_)), ("bajo", te_all & (x <= lo_))):
            print("  %s %s: %.3f / %.3f (n=%d, ±%.3f)" % (v, nm, sc[m].mean(), em[m].mean(), m.sum(), 1.96 * sc[m].std() / np.sqrt(m.sum())))
