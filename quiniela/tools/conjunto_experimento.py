"""Experimento (02-01-2027, rutina id 73): impacto CONJUNTO de los jugadores («más-menos
ajustado»). El impacto del índice de producción mira a cada jugador por separado: rendimiento
del equipo con él de titular menos sin él. Aquí se estima el de todos a la vez con una
regresión ridge: el resultado del partido frente a lo esperado por Elo (s − p_exp) se explica
con +1 por cada titular local y −1 por cada titular visitante, así cada jugador queda
descontado de sus compañeros y de los rivales que tuvo delante, y el jugador que cambia de
equipo conserva su valor. Se reajusta cada 50 partidos usando solo partidos anteriores.
Variables local − visitante con el once PREVISTO (misma probabilidad de titularidad que
producción):
  rap        impacto conjunto esperado del once (suma de los 11)
  rap_falta  impacto conjunto del once habitual − rap (lo que se queda fuera)
Se prueba con tres fuerzas de encogimiento (alpha 30, 100, 300)."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model, sb
from scipy import sparse
from sklearn.linear_model import Ridge
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from notas_experimento import DEC, KS, N

K = 10.0
PESOS = {"prod": 1.0}
ALPHAS = (30.0, 100.0, 300.0)
CADA = 50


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
    nc = (NotaW(0.0), NotaW(0.0)); mc = [[0.0, 0], [0.0, 0]]
    rap = [dict() for _ in ALPHAS]; pas = []; nfit = [0]

    def reajusta():
        ids = {}; ri = []; ci = []; va = []; yy = []
        for k, (a, b, t) in enumerate(pas):
            for p in a: ri.append(k); ci.append(ids.setdefault(p, len(ids))); va.append(1.0)
            for p in b: ri.append(k); ci.append(ids.setdefault(p, len(ids))); va.append(-1.0)
            yy.append(t)
        X = sparse.csr_matrix((va, (ri, ci)), shape=(len(pas), len(ids)))
        for j, al in enumerate(ALPHAS):
            co = Ridge(alpha=al, fit_intercept=False, solver="sparse_cg", tol=1e-5).fit(X, np.array(yy)).coef_
            rap[j] = {p: co[c] for p, c in ids.items()}
        nfit[0] += 1

    def impacto(team, p):
        if (team, p) not in desde: return 0.0
        a, t, d = pin[(team, p)], tot[team], desde[(team, p)]
        n_in, n_out = a[0], t[0] - d[0] - a[0]
        if n_in < 1 or n_out < 1: return 0.0
        ne = n_in * n_out / (n_in + n_out)
        return ne / (ne + K) * (a[1] / n_in - (t[1] - d[1] - a[1]) / n_out)

    def lado(team, xi, fav):
        h = hist[team]
        if xi is None or len(h) < 4: return None
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: -cnt[p])[:11]
        c = conv[team]; cand = set(cnt) | (c[-1] if c else set())
        rows = [(p, float(p in h[-1]), float(p in h[-2]), cnt[p] / len(h),
                 float(p in c[-1]) if c else 0.0, float(p in c[-2]) if len(c) > 1 else 0.0,
                 impacto(team, p), float(p in xi)) + tuple(ns[k].get(p) for k in PESOS) + tuple(d.get(p, 0.0) for d in rap) for p in cand]
        return {"hab_imp": sum(impacto(team, p) for p in hab), "hab_rap": [sum(d.get(p, 0.0) for p in hab) for d in rap], "cand": rows}

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        fh = int(r.p_exp >= 0.5); out.append((lado(r.home, tl, fh), lado(r.away, tv, 1 - fh)))
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0; rp = s - r.p_exp
        if tl is not None and tv is not None:
            pas.append((tl, tv, rp))
            if len(pas) % CADA == 0 and len(pas) >= 300: reajusta()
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
        sl_, sv_ = set(tl or []), set(tv or [])
        for p, so in pp.items():
            es = p in tit
            if es:
                c = fh if p in sl_ else 1 - fh; res = so - 6.8 - ns["prod"].get(p)
                m = mc[c][0] / mc[c][1] if mc[c][1] else 0.0
                nc[c].add(p, res - m); mc[c][0] += res; mc[c][1] += 1
            cuenta[0 if es else 1] += 1; cuenta[2 if es else 3] += so
            for k, w in PESOS.items(): ns[k].add(p, so, 1.0 if es else w)
            if not es: nsup.add(p, so)
    print('reajustes ridge:', nfit[0], '| partidos con los dos onces:', len(pas))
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
    RN = ["rap%d" % al for al in ALPHAS]
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "imp", "tit", "prod"] + RN)
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()]
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    gp = (C.w * C["prod"]).groupby([C.i, C.side]).sum()
    gi = (C.w * C.imp * 11).groupby([C.i, C.side]).sum()
    gr = {k: (C.w * C[k] * 11).groupby([C.i, C.side]).sum() for k in RN}
    print("por jugador candidato: sd impacto suelto %.4f | conjunto %s | correlación con el suelto %s" % (C.imp.std(), " ".join("%.4f" % C[k].std() for k in RN), " ".join("%.2f" % C[[k, "imp"]].corr().iloc[0, 1] for k in RN)))
    names = ["prod", "imp"] + RN + [k + "_falta" for k in RN]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in gp.index or (i, 1) not in gp.index: continue
        V[i] = ([gp[(i, 0)] - gp[(i, 1)], (a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)])]
                + [gr[k][(i, 0)] - gr[k][(i, 1)] for k in RN]
                + [(a["hab_rap"][j] - gr[k][(i, 0)]) - (b["hab_rap"][j] - gr[k][(i, 1)]) for j, k in enumerate(RN)])
    V = pd.DataFrame(V, columns=names)
    print("correlaciones (local − visitante):\n", V.corr().round(2))
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & V.notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
    print("temporadas:", seas, "n medido:", len(Y), "| final sin índice %.4f / %.5f" % ((Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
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

    z = lambda v, tr: v / (v[tr].std() + 1e-9)
    a_, b_ = V["prod"].to_numpy(float), V["imp"].to_numpy(float)
    Qp, ws, por = corre(lambda tr: z(a_, tr) - z(b_, tr), Pb)
    lp = ll_each(Qp[te_all], Y); d = lb - lp; bs = d[B].mean(1)
    print("índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qp[te_all].argmax(1) == Y).mean(), lp.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)), "| por temp", " ".join("%+.4f" % a for a in por))

    def informe(nom, Q, base_l, ws, por):
        d = base_l - ll_each(Q[te_all], Y); bs = d[B].mean(1)
        print("  %-22s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s" % (nom, (Q[te_all].argmax(1) == Y).mean(), ll_each(Q[te_all], Y).mean(),
              d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))

    print("\nA) índice con el impacto conjunto EN VEZ del suelto (z(nota) − z(rap_falta)), frente al de producción:")
    for k in RN:
        c_ = V[k + "_falta"].to_numpy(float)
        Q, ws, por = corre(lambda tr, c_=c_: z(a_, tr) - z(c_, tr), Pb); informe(k + "_falta", Q, lp, ws, por)
    print("\nA2) índice z(nota) + z(rap) (impacto conjunto esperado del once), frente al de producción:")
    for k in RN:
        c_ = V[k].to_numpy(float)
        Q, ws, por = corre(lambda tr, c_=c_: z(a_, tr) + z(c_, tr), Pb); informe(k, Q, lp, ws, por)
    print("\nA3) índice de producción + z(rap) dentro del mismo número, frente al de producción:")
    for k in RN:
        c_ = V[k].to_numpy(float)
        Q, ws, por = corre(lambda tr, c_=c_: z(a_, tr) - z(b_, tr) + z(c_, tr), Pb); informe(k, Q, lp, ws, por)
    print("\nB) añadida como segundo número al final CON índice de producción (positivo = mejora):")
    for k in RN + [k + "_falta" for k in RN]:
        Q, ws, por = corre(lambda tr, k=k: V[k].to_numpy(float), Qp); informe(k, Q, lp, ws, por)
    print("\nC) sola sobre el final SIN índice (positivo = mejora sobre el final sin índice):")
    for k in RN + [k + "_falta" for k in RN] + ["imp"]:
        Q, ws, por = corre(lambda tr, k=k: V[k].to_numpy(float), Pb); informe(k, Q, lb, ws, por)

    # Contraste prerregistrado (ver prerregistro.py): variante A con alpha 100, solo partidos nuevos
    from prerregistro import nuevos
    c_ = V["rap100_falta"].to_numpy(float)
    Qr, _, _ = corre(lambda tr: z(a_, tr) - z(c_, tr), Pb)
    nuevos("rap100 (impacto conjunto alpha 100 en vez del suelto)", F.date, te_all, lp, ll_each(Qr[te_all], Y),
           Qp[te_all].argmax(1) == Y, Qr[te_all].argmax(1) == Y)
