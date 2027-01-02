"""Experimento (02-01-2027, rutina id 81): impacto del jugador medido CONTRA LAS CUOTAS.
El índice «quién juega» resta el impacto de los habituales que se espera que falten. Ese
impacto es: resultado del equipo con el jugador de titular menos sin él, donde «resultado»
es el residuo frente a lo esperado por el Elo propio. Aquí se cambia la vara de medir:
  prod   como en producción: residuo del resultado frente al Elo
  merc   DECLARADA DE ANTEMANO como principal: residuo del resultado frente a la cuota
         del propio partido (1 + X/2 de las casas). Mide lo que el jugador aporta y las
         casas NO recogen, que es justo lo que puede sumar encima de la cuota
  tiros  residuo de la diferencia de tiros a puerta frente a lo esperado por Elo (más
         señal por partido que el 1X2)
  goles  residuo de la diferencia de goles frente a lo esperado por Elo
  mezcla media de prod y merc (cada una en desviaciones típicas)
Lo esperado de tiros y goles según el Elo se ajusta solo con temporadas anteriores a
2021-22 (antes del primer once). El resto del índice (nota Sofascore del once previsto,
probabilidad de titularidad aprendida, K=10, un peso aprendido con temporadas
anteriores) no cambia. Todo con información anterior a cada partido."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model, sb
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from notas_experimento import DEC, KS, N

K = 10.0
VARS = ["prod", "merc", "tiros", "goles"]; NV = len(VARS)


class Nota:
    def __init__(self, base): self.s = defaultdict(float); self.n = defaultdict(float); self.base = base
    def add(self, p, v): self.s[p] = self.s[p] * DEC + (v - self.base); self.n[p] = self.n[p] * DEC + 1
    def get(self, p): return self.s[p] / (self.n[p] + KS) if p in self.n else 0.0


def pasada(F, pm):
    hist = defaultdict(lambda: deque(maxlen=N)); conv = defaultdict(lambda: deque(maxlen=2))
    tot = defaultdict(lambda: np.zeros(NV + 1)); pin = defaultdict(lambda: np.zeros(NV + 1)); desde = {}
    ns = Nota(6.8); out = []

    def impacto(team, p):
        if (team, p) not in desde: return np.zeros(NV)
        a, t, d = pin[(team, p)], tot[team], desde[(team, p)]
        n_in, n_out = a[0], t[0] - d[0] - a[0]
        if n_in < 1 or n_out < 1: return np.zeros(NV)
        ne = n_in * n_out / (n_in + n_out)
        return ne / (ne + K) * (a[1:] / n_in - (t[1:] - d[1:] - a[1:]) / n_out)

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
                 float(p in xi), ns.get(p)) + tuple(impacto(team, p)) for p in cand]
        return {"hab_imp": sum(impacto(team, p) for p in hab), "cand": rows}

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        out.append((lado(r.home, tl), lado(r.away, tv)))
        res = np.array([r.r_prod, r.r_merc, r.r_tiros, r.r_goles])
        for team, xi, su, sg in ((r.home, tl, r.sl, 1), (r.away, tv, r.sv, -1)):
            if xi is None: continue
            hist[team].append(xi); conv[team].append(set(xi) | set(su if isinstance(su, list) else []))
            for p in xi:
                if (team, p) not in desde: desde[(team, p)] = tot[team].copy()
            t = tot[team]; t[0] += 1; t[1:] += sg * res
            for p in xi:
                q = pin[(team, p)]; q[0] += 1; q[1:] += sg * res
        pp = pm.get(r.partido_id, {}) if r.partido_id == r.partido_id else {}
        for p, so in pp.items(): ns.add(p, so)
    return out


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
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    s_ = np.where(F.gh > F.ga, 1.0, np.where(F.gh == F.ga, 0.5, 0.0))
    F["r_prod"] = s_ - F.p_exp
    F["r_merc"] = s_ - (F.mH + 0.5 * F.mD)
    viejo = (F.season < "2122").to_numpy()
    for nom, dif in (("r_tiros", F.sth - F.sta), ("r_goles", F.gh - F.ga)):
        m = viejo & dif.notna().to_numpy()
        b, a = np.polyfit(F.p_exp[m], dif[m], 1)
        F[nom] = (dif - (a + b * F.p_exp)).fillna(0.0)
        print("%s: esperado = %.2f + %.2f·p_elo (ajustado con %d partidos anteriores a 2021-22)" % (nom, a, b, m.sum()))
    print("correlación entre residuos por partido:\n", F.loc[~viejo, ["r_prod", "r_merc", "r_tiros", "r_goles"]].corr().round(2))
    fo, fp = sb.onces_y_puntos(lambda: (_ for _ in ()).throw(RuntimeError("solo copia")), lambda: None)
    o = onces(fo).drop_duplicates(["temporada", "home", "away"]); P = pd.DataFrame(fp)
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S = pasada(F, pm)

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    IV = ["i_" + v for v in VARS]
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "tit", "nota"] + IV)
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()]
    print("impacto por jugador, correlación entre varas de medir:\n", C[IV].corr().round(2))
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    gp = (C.w * C.nota).groupby([C.i, C.side]).sum()
    gi = {v: (C.w * C["i_" + v] * 11).groupby([C.i, C.side]).sum() for v in VARS}
    names = ["nota"] + VARS
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in gp.index or (i, 1) not in gp.index: continue
        V[i] = [gp[(i, 0)] - gp[(i, 1)]] + [(a["hab_imp"][j] - gi[v][(i, 0)]) - (b["hab_imp"][j] - gi[v][(i, 1)]) for j, v in enumerate(VARS)]
    V = pd.DataFrame(V, columns=names)
    print("bajas esperadas (local − visitante), correlaciones:\n", V.corr().round(3))
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & V.notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
    print("temporadas:", seas, "n medido:", len(Y), "| final sin índice %.4f / %.5f" % ((Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
    rng = np.random.default_rng(0); B = rng.integers(0, len(Y), (2000, len(Y)))

    def corre(xf, Pbase, k=1):
        Q = Pbase.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            x = xf(tr); sd = x[tr].std() + 1e-9
            w = ajusta(Pbase[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
            Q[te] = aplica(Pbase[te], x[te] / sd, w)
        return Q, ws

    a_ = V["nota"].to_numpy(float); z = lambda v, tr: v / (v[tr].std() + 1e-9)
    bb = {v: V[v].to_numpy(float) for v in VARS}
    R = {v: corre(lambda tr, b_=bb[v]: z(a_, tr) - z(b_, tr), Pb) for v in VARS}
    R["mezcla"] = corre(lambda tr: z(a_, tr) - z(z(bb["prod"], tr) + z(bb["merc"], tr), tr), Pb)
    R["solo_nota"] = corre(lambda tr: z(a_, tr), Pb)
    lp = ll_each(R["prod"][0][te_all], Y); d = lb - lp; bs = d[B].mean(1)
    print("índice de producción: %.4f / %.5f  mejora sobre el final sin índice %+.5f (IC95 %+.5f a %+.5f)" % ((R["prod"][0][te_all].argmax(1) == Y).mean(), lp.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    print("\níndice con otra vara para el impacto EN VEZ de la de producción (positivo = mejora sobre el índice de producción):")
    for k in ["merc", "tiros", "goles", "mezcla", "solo_nota"]:
        Q, ws = R[k]; l = ll_each(Q[te_all], Y); d = lp - l; bs = d[B].mean(1)
        por = [(ll_each(R["prod"][0][m], y[m]) - ll_each(Q[m], y[m])).mean() for m in (ok & (F.season == s).to_numpy() for s in seas[1:])]
        print("  %-9s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s" % (k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
