"""Índice de «quién juega» con el once PREVISTO (en producción desde el 31-12-2026, 27ª pasada;
validado en previsto_experimento.py). Solo usa lo que se sabe antes del partido:
  - probabilidad de titularidad de cada jugador (logística con: titular en el último y en el
    penúltimo partido, fracción de titularidades en los 8 últimos, convocado en el último y
    en el penúltimo), aprendida con los onces reales de quiniela_onces;
  - nota Sofascore reciente de cada jugador (quiniela_puntos) e impacto (rendimiento del
    equipo con él de titular menos sin él).
indice = z(nota prevista del once) − z(impacto previsto que se queda fuera), local − visitante.
Un solo peso inclina el 1 frente al 2 sobre las probabilidades del modelo final."""
import os, pickle
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from notas_experimento import Nota, N
from indice_experimento import puntos

K = 10.0
XC = ["s1", "s2", "r8", "c1", "c2"]
CACHE = os.path.join(model.HERE, ".cache", "quienjuega.pkl")
PROX = os.path.join(model.HERE, ".cache", "quienjuega_prox.pkl")   # detalle de la próxima jornada


def pasada(F, pm):
    """Recorre los partidos en orden. Devuelve (por partido, los dos lados con sus candidatos
    ANTES del partido) y una función futuro(equipo) con el estado final."""
    hist = defaultdict(lambda: deque(maxlen=N)); conv = defaultdict(lambda: deque(maxlen=2))
    tot = defaultdict(lambda: [0, 0.0]); pin = defaultdict(lambda: [0, 0.0]); desde = {}
    ns = Nota(6.8); out = []; ultimo = {}

    def impacto(team, p):
        if (team, p) not in desde: return 0.0
        a, t, d = pin[(team, p)], tot[team], desde[(team, p)]
        n_in, n_out = a[0], t[0] - d[0] - a[0]
        if n_in < 1 or n_out < 1: return 0.0
        ne = n_in * n_out / (n_in + n_out)
        return ne / (ne + K) * (a[1] / n_in - (t[1] - d[1] - a[1]) / n_out)

    def lado(team, xi=None):
        h = hist[team]
        if len(h) < 4: return None
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: -cnt[p])[:11]
        c = conv[team]; cand = set(cnt) | (c[-1] if c else set())
        rows = [(p, float(p in h[-1]), float(p in h[-2]), cnt[p] / len(h),
                 float(p in c[-1]) if c else 0.0, float(p in c[-2]) if len(c) > 1 else 0.0,
                 ns.get(p), impacto(team, p), float(p in xi) if xi is not None else np.nan) for p in cand]
        return {"hab_imp": sum(impacto(team, p) for p in hab), "cand": rows, "ultimo": ultimo.get(team)}

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        out.append((lado(r.home, tl) if tl is not None else None, lado(r.away, tv) if tv is not None else None))
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0; rp = s - r.p_exp
        for team, xi, su, sg in ((r.home, tl, r.sl, 1), (r.away, tv, r.sv, -1)):
            if xi is None: continue
            hist[team].append(xi); conv[team].append(set(xi) | set(su if isinstance(su, list) else []))
            ultimo[team] = str(r.date)[:10]
            for p in xi:
                if (team, p) not in desde: desde[(team, p)] = list(tot[team])
            t = tot[team]; t[0] += 1; t[1] += sg * rp
            for p in xi:
                q = pin[(team, p)]; q[0] += 1; q[1] += sg * rp
        pp = pm.get(r.partido_id, {}) if r.partido_id == r.partido_id else {}
        for p, so in pp.items(): ns.add(p, so)
    return out, lado


def _esperado(cand, prob):
    """nota e impacto esperados del once: probabilidades escaladas para que sumen 11."""
    w = prob / prob.sum()
    return float((w * cand[:, 0]).sum()), float(11 * (w * cand[:, 1]).sum())


def calcula(F, pares, offline=False):
    """F: features de build.py (todas las ligas, orden cronológico, con pH/pD/pA fuera de
    muestra). pares: [(local, visitante)] con nombres de football-data. Devuelve
    ({(local, visitante): {...}}, info) o ({}, {"error": ...})."""
    if offline:
        o, P = pickle.load(open(CACHE, "rb"))
    else:
        import sb   # copia compartida / API de gestión si la REST no responde
        fo, fp = sb.onces_y_puntos(lambda: onces().drop(columns=["home", "away"]).to_dict("records"), lambda: puntos().to_dict("records"))
        o = onces(fo).drop_duplicates(["temporada", "home", "away"]); P = pd.DataFrame(fp)
        pickle.dump((o, P), open(CACHE, "wb"))
    E = F[F["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    E = E.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    E["p_exp"] = 1 / (1 + 10 ** (-(E.elo * 100 + 60) / 400))
    P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S, futuro = pasada(E, pm)
    rows = []
    for i, (a, b) in enumerate(S):
        if a is None or b is None: continue
        for side, d in enumerate((a, b)):
            for c in d["cand"]: rows.append((i, side, E.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit"])
    seasons = sorted(C.season.unique()); C["prob"] = np.nan
    for s in seasons[1:]:   # histórico: la probabilidad de cada temporada se aprende con las anteriores
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    mtit = LogisticRegression(C=10, max_iter=500).fit(C[XC], C.tit)   # para la próxima jornada: con todo
    C = C[C.prob.notna()]
    w = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    g = pd.DataFrame({"i": C.i, "side": C.side, "wn": w * C.nota, "wi": 11 * w * C.imp}).groupby(["i", "side"])[["wn", "wi"]].sum()
    V = np.full((len(E), 2), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index: continue
        V[i] = [g.wn[(i, 0)] - g.wn[(i, 1)], (a["hab_imp"] - g.wi[(i, 0)]) - (b["hab_imp"] - g.wi[(i, 1)])]
    y = E.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    Pb = E[["pH", "pD", "pA"]].to_numpy(float)
    ok = ~np.isnan(V[:, 0]) & ~np.isnan(Pb[:, 0])
    sn, si = V[ok, 0].std(), V[ok, 1].std()
    x = V[:, 0] / sn - V[:, 1] / si; sd = x[ok].std()
    wt = ajusta(Pb[ok], x[ok] / sd, y[ok], 1)
    antes, desp = ll_each(Pb[ok], y[ok]).mean(), ll_each(aplica(Pb[ok], x[ok] / sd, wt), y[ok]).mean()
    info = {"n": int(ok.sum()), "peso": float(wt[0]), "ll_antes": float(antes), "ll_despues": float(desp)}
    res = {}
    for h, a in pares:
        dl, dv = futuro(h), futuro(a)
        if dl is None or dv is None: continue
        v = []; det = []
        for d in (dl, dv):
            c = np.array([r[1:8] for r in d["cand"]], float)
            pr = mtit.predict_proba(pd.DataFrame(c[:, :5], columns=XC))[:, 1]
            n_, i_ = _esperado(c[:, 5:7], pr)
            v.append((n_, d["hab_imp"] - i_))
            # detalle por jugador (id, probabilidad aprendida, nota, impacto): lo usa foto_previsto.py
            det.append({"hab_imp": float(d["hab_imp"]), "jug": [(int(r[0]), float(q), float(r[6]), float(r[7])) for r, q in zip(d["cand"], pr)]})
        z = ((v[0][0] - v[1][0]) / sn - (v[0][1] - v[1][1]) / si) / sd
        res[(h, a)] = {"z": float(z), "peso": float(wt[0]), "nota": [round(v[0][0], 3), round(v[1][0], 3)],
                       "falta": [round(v[0][1], 3), round(v[1][1], 3)], "ultimo": [dl["ultimo"], dv["ultimo"]], "det": det}
    info.update(sn=float(sn), si=float(si), sd=float(sd))
    try:
        pickle.dump((res, info), open(PROX, "wb"))
    except Exception as e:
        print("aviso: no se pudo guardar el detalle de quién juega:", e)
    return res, info


def ajustar(p, q):
    return aplica(np.array([p], float), np.array([q["z"]]), np.array([q["peso"]]))[0]
