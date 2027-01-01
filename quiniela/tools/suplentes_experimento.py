"""Experimento (01-01-2027, 60ª pasada): la nota de un jugador, ¿con sus ratos de suplente o sin ellos?
El índice de «quién juega» en producción (quienjuega.py) hace la nota reciente de cada
jugador con TODAS sus notas Sofascore, también las de los partidos en que entró desde el
banquillo (pocos minutos, nota casi siempre pegada al 6,5-6,8: más ruido que información).
Aquí se mide el mismo índice con la nota hecha de otra forma, todo lo demás igual
(probabilidad de titularidad aprendida con temporadas anteriores, impacto, un solo peso):
  prod      todas las notas pesan 1 (producción)
  solo_tit  solo cuentan las notas de los partidos en que fue titular
  sup05     las notas de suplente pesan 0,5
  sup025    las notas de suplente pesan 0,25
  dos       nota de titular y, aparte, cuánto se aparta su nota de suplente (dos números no:
            se mide como variable añadida `extra_sup` sobre el índice de producción)
Validación temporal como previsto_experimento.py: el peso de cada temporada se ajusta con
las anteriores; base = modelo final fuera de muestra. Se compara cada variante con prod
partido a partido (bootstrap)."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model, sb
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from notas_experimento import DEC, KS, N

K = 10.0
PESOS = {"prod": 1.0, "solo_tit": 0.0, "sup05": 0.5, "sup025": 0.25}


class NotaW:
    def __init__(self, base): self.s = defaultdict(float); self.n = defaultdict(float); self.base = base
    def add(self, p, v, w=1.0):
        if w <= 0: return
        self.s[p] = self.s[p] * DEC + w * (v - self.base); self.n[p] = self.n[p] * DEC + w
    def get(self, p): return self.s[p] / (self.n[p] + KS) if p in self.n else 0.0


def pasada(F, pm):
    hist = defaultdict(lambda: deque(maxlen=N)); conv = defaultdict(lambda: deque(maxlen=2))
    tot = defaultdict(lambda: [0, 0.0]); pin = defaultdict(lambda: [0, 0.0]); desde = {}
    ns = {k: NotaW(6.8) for k in PESOS}; nsup = NotaW(6.8); out = []; cuenta = [0, 0, 0.0, 0.0]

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
        rows = [(p, float(p in h[-1]), float(p in h[-2]), cnt[p] / len(h),
                 float(p in c[-1]) if c else 0.0, float(p in c[-2]) if len(c) > 1 else 0.0,
                 impacto(team, p), float(p in xi)) + tuple(ns[k].get(p) for k in PESOS) + (nsup.get(p),) for p in cand]
        return {"hab_imp": sum(impacto(team, p) for p in hab), "cand": rows}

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
        tit = set(tl or []) | set(tv or [])
        for p, so in pp.items():
            es = p in tit
            cuenta[0 if es else 1] += 1; cuenta[2 if es else 3] += so
            for k, w in PESOS.items(): ns[k].add(p, so, 1.0 if es else w)
            if not es: nsup.add(p, so)
    return out, cuenta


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
    print("notas de titular: %d (media %.3f) | notas de suplente que entró: %d (media %.3f)" % (cu[0], cu[2] / cu[0], cu[1], cu[3] / max(cu[1], 1)))

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    NK = list(PESOS) + ["nsup"]
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "imp", "tit"] + NK)
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()]
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    C["extra_sup"] = C.nsup - C["solo_tit"]
    G = {k: (C.w * C[k]).groupby([C.i, C.side]).sum() for k in list(PESOS) + ["extra_sup"]}
    gi = (C.w * C.imp * 11).groupby([C.i, C.side]).sum()
    names = list(G) + ["imp"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in gi.index or (i, 1) not in gi.index: continue
        V[i] = [G[k][(i, 0)] - G[k][(i, 1)] for k in G] + [(a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)])]
    V = pd.DataFrame(V, columns=names)
    print("correlación de las notas previstas (local − visitante):\n", V[list(PESOS)].corr().round(3))
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & V.notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
    print("temporadas:", seas, "n medido:", len(Y), "| base %.4f / %.4f" % ((Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
    rng = np.random.default_rng(0); B = rng.integers(0, len(Y), (2000, len(Y)))

    def corre(xf, Pbase, k=1):
        Q = Pbase.copy(); ws = []; por = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            x = xf(tr); sd = x[tr].std() + 1e-9
            w = ajusta(Pbase[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
            Q[te] = aplica(Pbase[te], x[te] / sd, w)
            por.append((ll_each(Pbase[te], y[te]) - ll_each(Q[te], y[te])).mean())
        return Q, ws, por

    def ind(k):
        a, b = V[k].to_numpy(float), V["imp"].to_numpy(float)
        return lambda tr: a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9)

    res = {}
    for k in PESOS:
        for nom, xf in ((k, ind(k)), ("nota_" + k, lambda tr, k=k: V[k].to_numpy(float))):
            Q, ws, por = corre(xf, Pb); l = ll_each(Q[te_all], Y); res[nom] = (Q, l)
            d = lb - l; bs = d[B].mean(1)
            print("  índice %-14s %.4f / %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s"
                  % (nom, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                     " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
    lp = res["prod"][1]
    print("\nfrente al índice de producción (positivo = mejor que producción):")
    for k in list(PESOS)[1:]:
        d = lp - res[k][1]; bs = d[B].mean(1)
        print("  %-9s %+.5f (IC95 %+.5f a %+.5f)" % (k, d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    Qp = res["prod"][0]
    Q, ws, por = corre(lambda tr: V["extra_sup"].to_numpy(float), Qp); d = lp - ll_each(Q[te_all], Y); bs = d[B].mean(1)
    print("  extra_sup añadida a producción: %.4f  %+.5f (IC95 %+.5f a %+.5f) pesos %s | por temp %s"
          % ((Q[te_all].argmax(1) == Y).mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
