"""Experimento (01-01-2027, 65ª pasada): FORMA del índice «quién juega».
El índice de producción entra en línea recta: el doble de diferencia entre los dos onces
previstos mueve el doble el 1 frente al 2. Pregunta: ¿es así de verdad, o el efecto se
satura (a partir de cierta diferencia ya no añade), o solo cuenta cuando la diferencia es
grande? Se prueba el mismo índice (mismo once previsto, misma nota, mismo impacto) con
otra forma, en lugar de la recta y con un solo peso aprendido con temporadas anteriores:
  recorte_1 / recorte_1.5 / recorte_2   el índice se corta en ±c desviaciones típicas
  tanh        saturación suave
  cuadrado    x·|x|: pesan más las diferencias grandes
  umbral_1    solo cuenta lo que pasa de ±1 desviación
  rango       posición del partido entre los de entrenamiento (−1 a +1)
  signo       solo quién tiene mejor once, sin cuánto
y además un segundo peso (recta + cuadrado) añadido a producción.
Candidata declarada antes de mirar: recorte_1.5 (protege de valores raros). Las demás son
descriptivas. Todo con información anterior a cada partido."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from scipy.optimize import minimize
import model, sb
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from notas_experimento import DEC, KS, N

K = 10.0
PESOS = {"prod": 1.0}


T = np.array([1.0, 0.0, -1.0]); D = np.array([-0.5, 1.0, -0.5])


def aplica_d(P, x, w, dire):
    L = np.log(P) + x[:, None] * (w[0] * dire)[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta_d(P, x, y, dire, l2=1e-3):
    return minimize(lambda w: ll_each(aplica_d(P, x, w, dire), y).mean() + l2 * (w ** 2).sum(), np.zeros(1), method="BFGS").x


class Vol:
    """Desviación típica de la nota de cada jugador, con olvido y encogida hacia la global."""
    def __init__(self): self.s = defaultdict(float); self.q = defaultdict(float); self.n = defaultdict(float); self.g = [0.0, 0]
    def add(self, p, v):
        if self.n[p] >= 1:
            m = self.s[p] / self.n[p]; self.g[0] += (v - m) ** 2; self.g[1] += 1
        self.s[p] = self.s[p] * DEC + v; self.q[p] = self.q[p] * DEC + v * v; self.n[p] = self.n[p] * DEC + 1
    def glob(self): return self.g[0] / self.g[1] if self.g[1] > 100 else 0.25
    def get(self, p):
        v0 = self.glob(); n = self.n.get(p, 0.0)
        if n < 2: return 0.0
        var = max(self.q[p] / n - (self.s[p] / n) ** 2, 0.0) * n / (n - 1)
        return np.sqrt((n * var + KS * v0) / (n + KS)) - np.sqrt(v0)


class NotaW:
    def __init__(self, base): self.s = defaultdict(float); self.n = defaultdict(float); self.base = base
    def add(self, p, v, w=1.0):
        if w <= 0: return
        self.s[p] = self.s[p] * DEC + w * (v - self.base); self.n[p] = self.n[p] * DEC + w
    def get(self, p): return self.s[p] / (self.n[p] + KS) if p in self.n else 0.0


def pasada(F, pm):
    hist = defaultdict(lambda: deque(maxlen=N)); conv = defaultdict(lambda: deque(maxlen=2))
    tot = defaultdict(lambda: [0, 0.0]); pin = defaultdict(lambda: [0, 0.0]); desde = {}
    ns = {k: NotaW(6.8) for k in PESOS}; nsup = Vol(); out = []; cuenta = [0, 0, 0.0, 0.0]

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
                 impacto(team, p), float(p in xi)) + tuple(ns[k].get(p) for k in PESOS) + (float(p in hab),) for p in cand]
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
            if es: nsup.add(p, so)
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
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "imp", "tit", "prod", "hab"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()]
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    gp = (C.w * C["prod"]).groupby([C.i, C.side]).sum()
    gi = (C.w * C.imp * 11).groupby([C.i, C.side]).sum()
    names = ["prod", "imp"]
    V = np.full((len(F), 2), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in gp.index or (i, 1) not in gp.index: continue
        V[i] = [gp[(i, 0)] - gp[(i, 1)], (a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)])]
    V = pd.DataFrame(V, columns=names)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & V.notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
    print("temporadas:", seas, "n medido:", len(Y), "| final sin índice %.4f / %.5f" % ((Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
    rng = np.random.default_rng(0); B = rng.integers(0, len(Y), (2000, len(Y)))
    a_, b_ = V["prod"].to_numpy(float), V["imp"].to_numpy(float)

    def indice(tr):
        x = a_ / (a_[tr].std() + 1e-9) - b_ / (b_[tr].std() + 1e-9)
        return x / (x[tr].std() + 1e-9), x[tr]

    def rango(x, ref):
        r = np.sort(ref / (ref.std() + 1e-9)); return 2 * np.searchsorted(r, x) / len(r) - 1

    FORMAS = {
        "recta (producción)": lambda x, ref: x,
        "recorte_1": lambda x, ref: np.clip(x, -1, 1),
        "recorte_1.5": lambda x, ref: np.clip(x, -1.5, 1.5),
        "recorte_2": lambda x, ref: np.clip(x, -2, 2),
        "tanh": lambda x, ref: np.tanh(x),
        "cuadrado": lambda x, ref: x * np.abs(x),
        "umbral_1": lambda x, ref: np.sign(x) * np.maximum(np.abs(x) - 1, 0),
        "rango": rango,
        "signo": lambda x, ref: np.sign(x),
    }

    def corre(f, k=1, extra=None):
        Q = Pb.copy(); ws = []; por = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            x, ref = indice(tr); z = f(x, ref); sd = z[tr].std() + 1e-9
            if extra is None:
                w = ajusta(Pb[tr], z[tr] / sd, y[tr], 1); ws.append(w[0]); Q[te] = aplica(Pb[te], z[te] / sd, w)
            else:
                z2 = extra(x, ref); sd2 = z2[tr].std() + 1e-9
                def ap(P, m, w):
                    L = np.log(P) + ((w[0] * z[m] / sd + w[1] * z2[m] / sd2)[:, None]) * T[None, :]
                    L -= L.max(1, keepdims=True); E = np.exp(L); return E / E.sum(1, keepdims=True)
                w = minimize(lambda w: ll_each(ap(Pb[tr], tr, w), y[tr]).mean() + 1e-3 * (w ** 2).sum(), np.zeros(2), method="BFGS").x
                ws.append(w[1]); Q[te] = ap(Pb[te], te, w)
            por.append((ll_each(Pb[te], y[te]) - ll_each(Q[te], y[te])).mean())
        return Q, ws, por

    Qp, ws, por = corre(FORMAS["recta (producción)"])
    lp = ll_each(Qp[te_all], Y); d = lb - lp; bs = d[B].mean(1)
    print("índice de producción: %.4f / %.5f  mejora sobre el final %+.5f (IC95 %+.5f a %+.5f)" % ((Qp[te_all].argmax(1) == Y).mean(), lp.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    x, _ = indice(ok); xo = x[te_all]
    print("índice (en desviaciones): |x|>1 %.1f %%, >1.5 %.1f %%, >2 %.1f %%, >3 %.1f %%, máx %.1f" % tuple([100 * (np.abs(xo) > c).mean() for c in (1, 1.5, 2, 3)] + [np.abs(xo).max()]))

    def informe(nom, Q, ws, por):
        l = ll_each(Q[te_all], Y); d = lp - l; bs = d[B].mean(1)
        print("  %-20s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s" % (nom, (Q[te_all].argmax(1) == Y).mean(), l.mean(),
              d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))

    print("\notra forma EN LUGAR de la recta (diferencia frente a producción; positivo = mejora; 'por temp' es frente al final sin índice):")
    for k, f in FORMAS.items():
        if k.startswith("recta"): continue
        informe(k, *corre(f))
    print("\nrecta + segundo peso (peso mostrado: el del término añadido):")
    informe("recta + cuadrado", *corre(FORMAS["recta (producción)"], extra=FORMAS["cuadrado"]))
    informe("recta + recorte_1", *corre(FORMAS["recta (producción)"], extra=FORMAS["recorte_1"]))

    # descriptivo: resultado real frente a previsto por tramos del índice
    print("\npor tramos del índice (partidos medidos): n, 1 previsto por el final sin índice, 1 real, 2 previsto, 2 real")
    Pt = Pb[te_all]
    for lo, hi in ((-9, -2), (-2, -1), (-1, -0.3), (-0.3, 0.3), (0.3, 1), (1, 2), (2, 9)):
        m = (xo >= lo) & (xo < hi)
        print("  %+.1f a %+.1f: n=%4d  1 %.3f -> %.3f   2 %.3f -> %.3f" % (lo, hi, m.sum(), Pt[m, 0].mean(), (Y[m] == 0).mean(), Pt[m, 2].mean(), (Y[m] == 2).mean()))
