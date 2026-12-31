"""Experimento (31-12-2026, 36ª pasada): afinar la probabilidad de titularidad de cada jugador.
El índice de «quién juega» (27ª pasada) multiplica la nota de cada jugador por su
probabilidad de salir de titular, y esa probabilidad sale de una logística con solo 5
variables (titular en el último y penúltimo, fracción de los 8 últimos, convocado en el
último y penúltimo). Pregunta: si esa probabilidad se predice mejor, ¿mejora el índice?
Variables nuevas por jugador, todas de partidos anteriores:
  r3     fracción de titularidades en los 3 últimos partidos del equipo
  s3     titular hace tres partidos
  lar    fracción de titularidades con memoria larga (cada partido pesa 0,9 del anterior)
  cf     fracción de los 8 últimos en la convocatoria
  racha  titularidades seguidas (tope 8) / 8
  fuera  partidos seguidos fuera de la convocatoria (tope 5) / 5
  nota   nota Sofascore del jugador (los mejores rotan menos)
  desc   el equipo jugó hace 4 días o menos (rotación), y desc × titular en el último
  por    es portero (casi nunca rota), y por × titular en el último
Modelos: «base» (5 variables, producción), «amp» (logística con todas) y «gb»
(gradient boosting con todas). Se mide (1) la propia predicción de titularidad y (2) el
índice de «quién juega» calculado con cada probabilidad, sobre las tres bases."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score, log_loss
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from lineas_experimento import aplica, ajusta, sql

EXTRA = ["r3", "s3", "lar", "cf", "racha", "fuera", "desc", "desc_s1", "por", "por_s1"]


def extras(F, S, pos):
    """Por (partido, lado, jugador): variables nuevas ANTES del partido."""
    xi_h = defaultdict(lambda: deque(maxlen=8)); cv_h = defaultdict(lambda: deque(maxlen=8))
    lar = defaultdict(lambda: [0.0, 0.0]); racha = defaultdict(int); fuera = defaultdict(int)
    ultimo = {}; out = {}
    for i, r in enumerate(F.itertuples(index=False)):
        for sd, (team, d) in enumerate(((r.home, S[i][0]), (r.away, S[i][1]))):
            if d is None: continue
            h, c = xi_h[team], cv_h[team]
            dias = (r.date - ultimo[team]).days if team in ultimo else 7
            desc = float(dias <= 4)
            for cand in d["cand"]:
                p = cand[0]; s1 = cand[1]
                l = lar[(team, p)]; gk = float(pos.get(p) == "Portero")
                out[(i, sd, p)] = (np.mean([p in m for m in list(h)[-3:]]) if h else 0.0,
                                   float(len(h) > 2 and p in h[-3]),
                                   l[0] / l[1] if l[1] > 0 else 0.0,
                                   np.mean([p in m for m in c]) if c else 0.0,
                                   min(racha[(team, p)], 8) / 8, min(fuera[(team, p)], 5) / 5,
                                   desc, desc * s1, gk, gk * s1)
        for team, xi, su in ((r.home, r.tl, r.sl), (r.away, r.tv, r.sv)):
            if not isinstance(xi, list): continue
            cv = set(xi) | set(su if isinstance(su, list) else [])
            vistos = set(cv)
            for m in cv_h[team]: vistos |= m
            for p in vistos:
                l = lar[(team, p)]; l[0] = l[0] * 0.9 + (p in xi); l[1] = l[1] * 0.9 + 1
                racha[(team, p)] = racha[(team, p)] + 1 if p in xi else 0
                fuera[(team, p)] = 0 if p in cv else fuera[(team, p)] + 1
            xi_h[team].append(set(xi)); cv_h[team].append(cv); ultimo[team] = r.date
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
    pos = {r["jugador_id"]: r["posicion"] for r in sql("select jugador_id, posicion from quiniela_posiciones")}
    E = extras(F, S, pos)

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c + E[(i, side, c[0])])
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit"] + EXTRA)
    XB = ["s1", "s2", "r8", "c1", "c2"]; XA = XB + ["nota"] + EXTRA
    MODS = ["base", "amp", "gb"]
    for m in MODS: C["p_" + m] = np.nan
    seasons = sorted(C.season.unique()); print("temporadas con candidatos:", seasons, "filas:", len(C), "porteros: %.3f" % C.por.mean())
    k = ["i", "side"]
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "p_base"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XB], C.loc[tr, "tit"]).predict_proba(C.loc[te, XB])[:, 1]
        la = LogisticRegression(C=10, max_iter=2000).fit(C.loc[tr, XA], C.loc[tr, "tit"])
        C.loc[te, "p_amp"] = la.predict_proba(C.loc[te, XA])[:, 1]
        C.loc[te, "p_gb"] = HistGradientBoostingClassifier(max_iter=200, learning_rate=0.05, max_leaf_nodes=15, l2_regularization=1.0, random_state=0) \
            .fit(C.loc[tr, XA], C.loc[tr, "tit"]).predict_proba(C.loc[te, XA])[:, 1]
        print("  titularidad %s (n=%d):" % (s, te.sum()))
        for m in MODS:
            pr = C.loc[te, "p_" + m]
            print("    %-4s AUC %.4f | log loss %.4f | acierto de los 11 más probables %.4f"
                  % (m, roc_auc_score(C.tit[te], pr), log_loss(C.tit[te], pr),
                     C[te].sort_values("p_" + m, ascending=False).groupby(k).head(11).tit.mean()))
        print("    coef amp:", " ".join("%s %+.2f" % (n, v) for n, v in zip(XA, la.coef_[0])))
    C = C[C.p_base.notna()].copy()
    te = np.ones(len(C), bool)
    print("  TODAS las temporadas de prueba (n=%d):" % len(C))
    for m in MODS:
        print("    %-4s AUC %.4f | log loss %.4f | acierto de los 11 más probables %.4f"
              % (m, roc_auc_score(C.tit, C["p_" + m]), log_loss(C.tit, C["p_" + m]),
                 C.sort_values("p_" + m, ascending=False).groupby(k).head(11).tit.mean()))

    hab_imp = {(i, sd): d["hab_imp"] for i, ab in enumerate(S) for sd, d in enumerate(ab) if d is not None}
    names = []
    G = {}
    for m in MODS:
        w = C["p_" + m] / C.groupby(k)["p_" + m].transform("sum")
        G[m] = C.assign(wn=w * C.nota, wi=w * C.imp * 11).groupby(k)[["wn", "wi"]].sum()
        names += ["nota_" + m, "imp_" + m]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in G["base"].index or (i, 1) not in G["base"].index: continue
        v = [sum(([G[m].wn[(i, sd)], hab_imp[(i, sd)] - G[m].wi[(i, sd)]] for m in MODS), []) for sd in (0, 1)]
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))
    print("correlación entre variables de partido:\n", F.loc[ok, names].corr().round(3))

    def indice(m, tr):
        a, b = F["nota_" + m].to_numpy(float), F["imp_" + m].to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9)
        return (x / (x[tr].std() + 1e-9))[:, None]

    def corre(Pb, m):
        Q = Pb.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            X = indice(m, tr); w = ajusta(Pb[tr], X[tr], y[tr]); ws.append(w[0])
            Q[te] = aplica(Pb[te], X[te], w)
        return Q, ws

    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]
    tms = [ok & (F.season == s).to_numpy() for s in seas[1:]]
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        Qi, wi = corre(Pb, "base"); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("  índice de producción (base): %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        for m in MODS[1:]:
            Q, ws = corre(Pb, m); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[t], y[t]) - ll_each(Q[t], y[t])).mean() for t in tms]
            print("  índice con titularidad %-4s %.4f / %.5f  sobre base %+.5f | frente al índice %+.5f (IC95 %+.5f a %+.5f) | por temp %s | peso %s"
                  % (m, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), (li - l).mean(), lo, hi,
                     " ".join("%+.4f" % a for a in por), " ".join("%+.3f" % a for a in ws)))
