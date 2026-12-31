"""Experimento (31-12-2026, 27ª pasada): índice de «quién juega» con el once PREVISTO.
El índice de la 26ª pasada (z(nota_once) − z(imp_pts)) usa el once real, que al cerrar
la quiniela no se conoce. Aquí se mide cuánto queda con lo que sí se sabe antes:
  1) probabilidad de titularidad de cada jugador, aprendida solo con temporadas
     anteriores (logística con: fue titular en el último partido y en el penúltimo,
     fracción de titularidades en los 8 últimos, estuvo convocado en el último y en el
     penúltimo, partidos del equipo vistos). Es un sustituto barato de la probabilidad de
     futbolfantasy que guardan las fotos de quiniela_alineaciones.
  2) nota e impacto esperados del once = suma de nota/impacto × probabilidad
     (probabilidades escaladas para que sumen 11).
Variables local − visitante:
  nota_prev / imp_prev / indice_prev   con la probabilidad aprendida
  nota_ant  / imp_ant  / indice_ant    con el once del partido anterior tal cual
  nota_once / imp_pts  / indice        con el once real (techo, como la 26ª pasada)
Corrección de 1 o 2 números sobre base fija, como correccion_experimento.py."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
import model
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from notas_experimento import Nota, N
from indice_experimento import puntos

K = 10.0


def pasada(F, pm):
    """Recorre los partidos en orden. Devuelve por (partido, lado) los candidatos con sus
    variables de titularidad, nota e impacto ANTES del partido, y si fueron titulares."""
    hist = defaultdict(lambda: deque(maxlen=N)); conv = defaultdict(lambda: deque(maxlen=2))
    tot = defaultdict(lambda: [0, 0.0]); pin = defaultdict(lambda: [0, 0.0]); desde = {}
    ns = Nota(6.8); out = []

    def impacto(team, p):
        if (team, p) not in desde: return 0.0
        a, t, d = pin[(team, p)], tot[team], desde[(team, p)]
        n_in, n_out = a[0], t[0] - d[0] - a[0]
        if n_in < 1 or n_out < 1: return 0.0
        ne = n_in * n_out / (n_in + n_out)
        return ne / (ne + K) * (a[1] / n_in - (t[1] - d[1] - a[1]) / n_out)

    def lado(team, xi):
        h = hist[team]
        if xi is None or len(h) < 4: return None
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: -cnt[p])[:11]
        c = conv[team]; cand = set(cnt) | (c[-1] if c else set())
        rows = []
        for p in cand:
            rows.append((p, float(p in h[-1]), float(p in h[-2]), cnt[p] / len(h),
                         float(p in c[-1]) if c else 0.0, float(p in c[-2]) if len(c) > 1 else 0.0,
                         ns.get(p), impacto(team, p), float(p in xi)))
        return {"hab_imp": sum(impacto(team, p) for p in hab), "cand": rows, "ant": list(h[-1]),
                "real_nota": np.mean([ns.get(p) for p in xi]), "real_imp": sum(impacto(team, p) for p in xi),
                "ant_nota": np.mean([ns.get(p) for p in h[-1]]), "ant_imp": sum(impacto(team, p) for p in h[-1])}

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        out.append((lado(r.home, tl), lado(r.away, tv)))
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0; rp = s - r.p_exp
        for team, xi, su, sg in ((r.home, tl, r.sl, 1), (r.away, tv, r.sv, -1)):
            if xi is None: continue
            hist[team].append(xi); conv[team].append(set(xi) | set(su if isinstance(su, list) else []))
            for p in xi:
                if (team, p) not in desde: desde[(team, p)] = list(tot[team])
            t = tot[team]; t[0] += 1; t[1] += sg * rp
            for p in xi:
                q = pin[(team, p)]; q[0] += 1; q[1] += sg * rp
        pp = pm.get(r.partido_id, {}) if r.partido_id == r.partido_id else {}
        for p, so in pp.items(): ns.add(p, so)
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

    # 1) modelo de titularidad, temporada a temporada
    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique()); print("temporadas con candidatos:", seasons, "filas:", len(C))
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        m = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"])
        C.loc[te, "prob"] = m.predict_proba(C.loc[te, XC])[:, 1]
        print("  titularidad %s: AUC %.3f | acierto de los 11 más probables %.3f | del once anterior %.3f | coef %s"
              % (s, roc_auc_score(C.tit[te], C.prob[te]),
                 C[te].sort_values("prob", ascending=False).groupby(["i", "side"]).head(11).tit.mean(),
                 C[te & (C.s1 == 1).to_numpy()].tit.mean(), np.round(m.coef_[0], 2)))
    C = C[C.prob.notna()]
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11).groupby(["i", "side"])[["wn", "wi"]].sum()

    # 2) variables por partido
    names = ["nota_prev", "imp_prev", "nota_ant", "imp_ant", "nota_once", "imp_pts"]
    V = np.full((len(F), 6), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        v = []
        for side, d in enumerate((a, b)):
            v.append([g.wn[(i, side)], d["hab_imp"] - g.wi[(i, side)], d["ant_nota"], d["hab_imp"] - d["ant_imp"], d["real_nota"], d["hab_imp"] - d["real_imp"]])
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    print("correlación:\n", F[names].corr().round(2))
    COMP = {"indice_prev": ("nota_prev", "imp_prev"), "indice_ant": ("nota_ant", "imp_ant"), "indice": ("nota_once", "imp_pts")}
    VV = ["nota_prev", "imp_prev", "indice_prev", "nota_ant", "imp_ant", "indice_ant", "nota_once", "imp_pts", "indice"]
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n:", int(ok.sum()))
    rng = np.random.default_rng(0)
    for bn, bc in BASES.items():
        print("\n" + bn)
        Pb = F[bc].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
        for v in VV:
            for k in (1, 2):
                Q = Pb.copy(); ws = []; por = []
                for s in seas[1:]:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    if v in COMP:
                        a, b = (F[c].to_numpy(float) for c in COMP[v])
                        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9)
                    else: x = F[v].to_numpy(float)
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                    por.append((ll_each(Pb[te], y[te]) - ll_each(Q[te], y[te])).mean())
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-11s %dp n=%d base %.4f/%.4f -> %.4f/%.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b %s | por temp %s"
                      % (v, k, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(),
                         np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
