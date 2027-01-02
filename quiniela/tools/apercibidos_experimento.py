"""Experimento (02-01-2027, rutina id 77): APERCIBIDOS en el once previsto.
Un jugador con cuatro amarillas en su ciclo está «apercibido»: la siguiente le cuesta un
partido de sanción. Hipótesis declarada antes de mirar (una sola candidata): el equipo con
más apercibidos en su once previsto rinde algo peor de lo que dicen las cuotas (juegan con
el freno puesto, o el entrenador los reserva y la probabilidad de titularidad aprendida no
lo ve). Variable: número esperado de apercibidos en el once previsto (probabilidad de
titularidad aprendida, normalizada a 11), local − visitante, un peso sobre 1 frente a 2,
añadida al modelo final con el índice de producción.
El dato sale de `quiniela_eventos` (amarillas por jugador y partido): se cuentan las
amarillas del jugador en la temporada desde su última «Quinta amarilla de su ciclo»; con 4
está apercibido. Las dobles amarillas y las amarillas quitadas por el comité no cuentan.
Solo partidos anteriores. Descriptivo aparte: ¿sale menos de titular un apercibido?"""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model, sb
from onces import sql
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from veterania_experimento import pasada, aplica_d, ajusta_d, T


def amarillas():
    am = defaultdict(dict); vistos = set()
    for r in sql("select distinct partido_id from quiniela_eventos"): vistos.add(r["partido_id"])
    for r in sql("select partido_id, jugador_id, ev from quiniela_eventos where ev ilike '%amarilla%'"):
        e = set(r["ev"].split("|"))
        if "Amarilla quitada por el comité" in e or "Doble amarilla" in e: continue
        if "Quinta amarilla de su ciclo" in e: am[r["partido_id"]][r["jugador_id"]] = 5
        elif "Amarilla" in e: am[r["partido_id"]][r["jugador_id"]] = 1
    return am, vistos


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ["bH", "bD", "bA"]: Fall[c] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    fo, fp = sb.onces_y_puntos(lambda: (_ for _ in ()).throw(RuntimeError("solo copia")), lambda: None)
    o = onces(fo).drop_duplicates(["temporada", "home", "away"]); P = pd.DataFrame(fp)
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S, cu = pasada(F, pm)

    # apercibidos antes de cada partido (solo con partidos anteriores de la misma temporada)
    am, vistos = amarillas()
    cnt = defaultdict(int); AP = []; SABE = []; falta = defaultdict(bool)
    for r in F.itertuples(index=False):
        SABE.append(not (falta[(r.season, r.home)] or falta[(r.season, r.away)]))
        AP.append({k[1] for k, n in cnt.items() if k[0] == r.season and n == 4})
        pid = r.partido_id
        if pid == pid and pid in vistos:
            for p, v in am.get(pid, {}).items():
                if v == 5: cnt[(r.season, p)] = 0
                else: cnt[(r.season, p)] += 1
        elif isinstance(r.tl, list):
            falta[(r.season, r.home)] = True; falta[(r.season, r.away)] = True

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c + (float(c[0] in AP[i]),))
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "imp", "tit", "prod", "ecar", "eclub", "ap"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()].copy()
    sabe_i = np.array(SABE)[C.i.to_numpy()]
    Cs = C[sabe_i]
    print("candidatos %d | apercibidos %d (%.1f %%)" % (len(Cs), int(Cs.ap.sum()), 100 * Cs.ap.mean()))
    a1 = Cs[(Cs.ap == 1) & (Cs.s1 == 1)]; a0 = Cs[(Cs.ap == 0) & (Cs.s1 == 1)]
    print("descriptivo, entre los que venían de ser titulares: apercibidos salen %.3f (prob. aprendida %.3f, n=%d) | resto salen %.3f (prob. aprendida %.3f, n=%d)"
          % (a1.tit.mean(), a1.prob.mean(), len(a1), a0.tit.mean(), a0.prob.mean(), len(a0)))
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    gp = (C.w * C["prod"]).groupby([C.i, C.side]).sum()
    gi = (C.w * C.imp * 11).groupby([C.i, C.side]).sum()
    ga = (C.w * C.ap * 11).groupby([C.i, C.side]).sum()
    print("apercibidos esperados en el once previsto: media %.3f, desv. %.3f" % (ga.mean(), ga.std()))
    names = ["prod", "imp", "n_aper"]
    V = np.full((len(F), 3), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in ga.index or (i, 1) not in ga.index or not SABE[i]: continue
        V[i] = [gp[(i, 0)] - gp[(i, 1)], (a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)]), ga[(i, 0)] - ga[(i, 1)]]
    V = pd.DataFrame(V, columns=names)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & V.notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
    print("temporadas:", seas, "n medido:", len(Y), "| final sin índice %.4f / %.5f" % ((Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
    print("correlación n_aper con el índice: nota %.2f, impacto %.2f" % (V[ok].n_aper.corr(V[ok]["prod"]), V[ok].n_aper.corr(V[ok].imp)))
    rng = np.random.default_rng(0); B = rng.integers(0, len(Y), (2000, len(Y)))

    def corre_d(x, Pbase):
        Q = Pbase.copy(); ws = []; por = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            sd = x[tr].std() + 1e-9
            w = ajusta_d(Pbase[tr], x[tr] / sd, y[tr], T); ws.append(w[0])
            Q[te] = aplica_d(Pbase[te], x[te] / sd, w, T)
            por.append((ll_each(Pbase[te], y[te]) - ll_each(Q[te], y[te])).mean())
        return Q, ws, por

    def corre(xf, Pbase, k=1):
        Q = Pbase.copy()
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            x = xf(tr); sd = x[tr].std() + 1e-9
            w = ajusta(Pbase[tr], x[tr] / sd, y[tr], k)
            Q[te] = aplica(Pbase[te], x[te] / sd, w)
        return Q

    def informe(nom, Q, base_l, ws, por):
        d = base_l - ll_each(Q[te_all], Y); bs = d[B].mean(1)
        print("  %-28s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s" % (nom, (Q[te_all].argmax(1) == Y).mean(), ll_each(Q[te_all], Y).mean(),
              d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))

    a_, b_ = V["prod"].to_numpy(float), V["imp"].to_numpy(float)
    Qp = corre(lambda tr: a_ / (a_[tr].std() + 1e-9) - b_ / (b_[tr].std() + 1e-9), Pb)
    lp = ll_each(Qp[te_all], Y); d = lb - lp; bs = d[B].mean(1)
    print("índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qp[te_all].argmax(1) == Y).mean(), lp.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    x = V.n_aper.to_numpy(float)
    print("CANDIDATA, añadida al final CON índice de producción (positivo = mejora):")
    Q, ws, por = corre_d(x, Qp); informe("n_aper", Q, lp, ws, por)
    print("sola sobre el final SIN índice:")
    Q, ws, por = corre_d(x, Pb); informe("n_aper", Q, lb, ws, por)
    print("lectura directa (resultado medio del local, real / final con índice):")
    sc = np.where(y == 0, 1.0, np.where(y == 1, 0.5, 0.0)); em = Qp[:, 0] + 0.5 * Qp[:, 1]
    for nm, m in (("local ≥0,7 apercibidos más", te_all & (x >= 0.7)), ("parecido", te_all & (np.abs(x) < 0.7)), ("visitante ≥0,7 apercibidos más", te_all & (x <= -0.7))):
        print("  %-32s %.3f / %.3f (n=%d, ±%.3f)" % (nm, sc[m].mean(), em[m].mean(), m.sum(), 1.96 * sc[m].std() / np.sqrt(m.sum())))
