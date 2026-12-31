"""Experimento (31-12-2026, 30ª pasada): dependencia del goleador.
Dato nuevo: goles y asistencias de cada jugador en cada partido (tools/eventos.py → tabla
quiniela_eventos). Con solo partidos anteriores y la probabilidad de titularidad PREVISTA
(la misma del índice de producción):
  gol_prev    goles por partido que se esperan de los que van a salir: suma de
              probabilidad (escalada a 11) × goles por titularidad del jugador (encogido)
  ga_prev     lo mismo con goles + asistencias
  gol_falta   goles por partido del once habitual − gol_prev (gol que se queda fuera)
  dep         dependencia: parte de los goles del equipo que marca su máximo goleador
  max_riesgo  dep × (1 − probabilidad de que el máximo goleador salga)
  riesgo3     suma, para los 3 máximos goleadores, de su parte de los goles × (1 − prob.)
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

DEC, KG = 0.97, 6.0


def goles_previos(F):
    """Por (partido, lado): jugador -> (goles por partido, goles+asistencias por partido, parte de
    los goles del equipo), todo con partidos ANTERIORES, con olvido DEC por partido del equipo."""
    ev = defaultdict(dict); off = 0
    while True:
        rows = sql("select partido_id, jugador_id, ev from quiniela_eventos where ev is not null order by partido_id, jugador_id limit 20000 offset %d" % off)
        for r in rows:
            e = r["ev"].split("|"); g = sum(x in ("Gol", "Gol de penalti") for x in e); a = e.count("Asistencia")
            if g or a: ev[r["partido_id"]][r["jugador_id"]] = (g, a)
        off += len(rows)
        if len(rows) < 20000: break
    st = defaultdict(lambda: [0.0, 0.0, 0.0]); tm = defaultdict(lambda: [0.0, 0.0]); out = []; con = sin = 0
    for r in F.itertuples(index=False):
        fila = []
        for team in (r.home, r.away):
            t = tm[team]
            fila.append({p: (s[0] / (s[2] + KG), (s[0] + s[1]) / (s[2] + KG), s[0] / (t[0] + 3.0)) for (tt, p), s in st.items() if tt == team} if t[1] > 0 else {})
        out.append(fila)
        if not isinstance(r.tl, list) or not isinstance(r.tv, list): continue
        e = ev.get(r.partido_id, {})  # sin goles ni asistencias apuntados: cuenta como partido jugado
        con += 1; sin += not e
        for team, xi, su in ((r.home, r.tl, r.sl), (r.away, r.tv, r.sv)):
            su = su if isinstance(su, list) else []
            for k in [k for k in st if k[0] == team]:
                s = st[k]; s[0] *= DEC; s[1] *= DEC; s[2] *= DEC
            t = tm[team]; t[0] *= DEC; t[1] = t[1] * DEC + 1
            for p in list(xi) + list(su):
                g, a = e.get(p, (0, 0)); s = st[(team, p)]
                s[0] += g; s[1] += a; s[2] += 1.0 if p in xi else (1.0 if g or a else 0.25); t[0] += g
    print("partidos con once: %d, de ellos sin goles ni asistencias apuntados: %d" % (con, sin))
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
    GP = goles_previos(F)
    gg = np.array([GP[i][sd].get(p, (0.0, 0.0, 0.0)) for i, sd, p in zip(C.i, C.side, C.p)])
    C["gr"], C["gar"], C["sh"] = gg[:, 0], gg[:, 1], gg[:, 2]
    H = C.sort_values(["r8", "s1", "prob"], ascending=False).groupby(k).head(11)
    gq = C.assign(a=C.w * C.gr * 11, b=C.w * C.gar * 11).groupby(k)[["a", "b"]].sum()
    gol_hab = H.groupby(k).gr.sum()
    T = C.sort_values("sh", ascending=False).groupby(k).head(3).copy(); T["rk"] = T.sh * (1 - T.prob)
    T1 = T.groupby(k).head(1).set_index(k)
    dep, max_riesgo, riesgo3 = T1.sh, T1.rk, T.groupby(k).rk.sum()
    print("medias: gol_prev %.3f  ga_prev %.3f  gol_hab %.3f  dep %.3f  prob. de salir del máximo goleador %.3f"
          % (gq.a.mean(), gq.b.mean(), gol_hab.mean(), dep.mean(), T1.prob.mean()))

    hab_imp = {(i, sd): d["hab_imp"] for i, ab in enumerate(S) for sd, d in enumerate(ab) if d is not None}
    names = ["nota_prev", "imp_prev", "gol_prev", "ga_prev", "gol_falta", "dep", "max_riesgo", "riesgo3"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None: continue
        if any((i, sd) not in x.index for sd in (0, 1) for x in (g, gq, dep)): continue
        if not GP[i][0] or not GP[i][1]: continue
        v = [[g.wn[(i, sd)], hab_imp[(i, sd)] - g.wi[(i, sd)], gq.a[(i, sd)], gq.b[(i, sd)], gol_hab[(i, sd)] - gq.a[(i, sd)],
              dep[(i, sd)], max_riesgo[(i, sd)], riesgo3[(i, sd)]] for sd in (0, 1)]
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
