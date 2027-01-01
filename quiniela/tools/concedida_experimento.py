"""Experimento (01-01-2027, rutina id 58): la NOTA QUE CONCEDE cada equipo.
El índice de «quién juega» mira la nota Sofascore de los jugadores propios. Pregunta nueva:
¿dice algo la nota que sacan los RIVALES cuando juegan contra un equipo? Un equipo que deja
jugar (los onces rivales sacan contra él más nota de la normal) debería ser más flojo de lo
que dicen sus propias notas, y al revés.
Por equipo, con olvido 0,95 por partido y encogido n/(n+5):
  conc = media de (nota media del once rival en ese partido − media general de los onces en
         esa condición, local o visitante, vista hasta ese día);
  fav  = lo mismo con la nota media del once propio (para comparar: nota de equipo sin
         mirar quién juega hoy).
Variables del partido (positivas = a favor del local):
  dconc = conc del visitante − conc del local;   dfav = fav del local − fav del visitante.
Se prueba cada una sumada al índice de producción con peso aprendido solo con temporadas
anteriores, las dos juntas, y dconc con olvido 0,85 como comprobación. Solo información
anterior al partido. España, temporada a temporada."""

import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from scipy.optimize import minimize
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from notas_experimento import Nota, N, DEC, KS
from correccion_experimento import T
from previsto_experimento import K


class Equipo:
    def __init__(self, dec=0.95):
        self.s = defaultdict(float); self.n = defaultdict(float); self.dec = dec
    def add(self, t, v):
        self.s[t] = self.s[t] * self.dec + v; self.n[t] = self.n[t] * self.dec + 1
    def get(self, t):
        n = self.n.get(t, 0.0)
        return self.s[t] / n * n / (n + 5.0) if n >= 1 else 0.0


class Liga:
    def __init__(self):
        self.s = defaultdict(lambda: [0.0, 0.0]); self.n = defaultdict(lambda: [0.0, 0.0]); self.gs = [0.0, 0.0]; self.gn = [0, 0]
    def add(self, p, v, fuera):
        base = self.gs[fuera] / self.gn[fuera] if self.gn[fuera] > 200 else 6.8
        for k in (0, 1): self.s[p][k] *= DEC; self.n[p][k] *= DEC
        self.s[p][fuera] += v - base; self.n[p][fuera] += 1
        self.gs[fuera] += v; self.gn[fuera] += 1
    def get(self, p, signo):
        if p not in self.n: return 0.0
        nc, nf = self.n[p]
        if nc < 1 or nf < 1: return 0.0
        ne = nc * nf / (nc + nf)
        return signo * 0.5 * ne / (ne + 5.0) * (self.s[p][0] / nc - self.s[p][1] / nf)


def pasada(F, pm):
    hist = defaultdict(lambda: deque(maxlen=N)); conv = defaultdict(lambda: deque(maxlen=2))
    tot = defaultdict(lambda: [0, 0.0]); pin = defaultdict(lambda: [0, 0.0]); desde = {}
    ns = Nota(6.8); lg = Liga(); out = []
    co = Equipo(); fa = Equipo(); co2 = Equipo(0.85); gb = [[0.0, 0], [0.0, 0]]

    def impacto(team, p):
        if (team, p) not in desde: return 0.0
        a, t, d = pin[(team, p)], tot[team], desde[(team, p)]
        n_in, n_out = a[0], t[0] - d[0] - a[0]
        if n_in < 1 or n_out < 1: return 0.0
        ne = n_in * n_out / (n_in + n_out)
        return ne / (ne + K) * (a[1] / n_in - (t[1] - d[1] - a[1]) / n_out)

    def lado(team, xi, ahora):
        h = hist[team]
        if xi is None or len(h) < 4: return None
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: -cnt[p])[:11]
        c = conv[team]; cand = set(cnt) | (c[-1] if c else set())
        rows = [(p, float(p in h[-1]), float(p in h[-2]), cnt[p] / len(h),
                 float(p in c[-1]) if c else 0.0, float(p in c[-2]) if len(c) > 1 else 0.0,
                 ns.get(p), impacto(team, p), lg.get(p, ahora), float(p in xi)) for p in cand]
        return {"hab_imp": sum(impacto(team, p) for p in hab), "cand": rows}

    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        out.append((lado(r.home, tl, 1.0), lado(r.away, tv, -1.0), (co.get(r.away) - co.get(r.home), fa.get(r.home) - fa.get(r.away), co2.get(r.away) - co2.get(r.home), min(co.n.get(r.home, 0), co.n.get(r.away, 0)))))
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
        enl = set(tl or []) | set(r.sl if isinstance(r.sl, list) else []); env = set(tv or []) | set(r.sv if isinstance(r.sv, list) else [])
        if tl and tv:
            ml = [pp[p] for p in tl if p in pp]; mv = [pp[p] for p in tv if p in pp]
            if len(ml) >= 7 and len(mv) >= 7:
                ml, mv = float(np.mean(ml)), float(np.mean(mv))
                bl = gb[0][0] / gb[0][1] if gb[0][1] > 50 else 6.85; bv = gb[1][0] / gb[1][1] if gb[1][1] > 50 else 6.75
                for e in (co, co2): e.add(r.home, mv - bv); e.add(r.away, ml - bl)
                fa.add(r.home, ml - bl); fa.add(r.away, mv - bv)
                gb[0][0] += ml; gb[0][1] += 1; gb[1][0] += mv; gb[1][1] += 1
        for p, so in pp.items():
            ns.add(p, so)
            if p in enl: lg.add(p, so, 0)
            elif p in env: lg.add(p, so, 1)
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
    import sb
    fo, fp = sb.onces_y_puntos(lambda: onces().drop(columns=["home", "away"]).to_dict("records"), lambda: puntos().to_dict("records"))
    o = onces(fo).drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = pd.DataFrame(fp); P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S = pasada(F, pm)

    rows = []
    for i, (a, b, _) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "g", "tit"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()].copy()
    k = ["i", "side"]
    C["w"] = C.prob / C.groupby(k).prob.transform("sum")
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11, wg=C.w * C.g).groupby(k)[["wn", "wi", "wg"]].sum()

    names = ["nota_prev", "imp_prev", "dconc", "dfav", "dconc85", "nmin"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b, e) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        n = [g.wn[(i, sd)] for sd in (0, 1)]; bj = [d["hab_imp"] - g.wi[(i, sd)] for sd, d in enumerate((a, b))]
        V[i] = [n[0] - n[1], bj[0] - bj[1]] + list(e)
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()), "| n con 5+ partidos de historia de nota concedida:", int((F.nmin[ok] >= 4).sum()))
    for c in ("dconc", "dfav", "dconc85"):
        print("  %s: desv %.4f | corr con nota_prev %.3f | corr con dif. de goles real %.3f" % (c, F[c][ok].std(), np.corrcoef(F[c][ok], F.nota_prev[ok])[0, 1], np.corrcoef(F[c][ok], (F.gh - F.ga)[ok])[0, 1]))
    print("  nota_prev: corr con dif. de goles real %.3f | corr dconc-dfav %.3f" % (np.corrcoef(F.nota_prev[ok], (F.gh - F.ga)[ok])[0, 1], np.corrcoef(F.dconc[ok], F.dfav[ok])[0, 1]))
    def indice(tr, nota="nota_prev"):
        a, b = F[nota].to_numpy(float), F.imp_prev.to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); return x / (x[tr].std() + 1e-9)

    def Zm(colsv, tr):
        out = [(F[c].to_numpy(float) - F[c].to_numpy(float)[tr].mean()) / (F[c].to_numpy(float)[tr].std() + 1e-9) for c in colsv]
        return np.column_stack(out) if out else np.zeros((len(F), 0))

    def aplica2(P, xt, M, w):
        L = np.log(P) + (xt * w[0] + M @ w[1:])[:, None] * T[None, :]
        L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)

    def ajusta2(P, xt, M, y, l2=1e-3):
        f = lambda w: ll_each(aplica2(P, xt, M, w), y).mean() + l2 * (w ** 2).sum()
        return minimize(f, np.zeros(1 + M.shape[1]), method="BFGS").x

    def corre(Pb, colsv, nota="nota_prev"):
        Q = Pb.copy(); ws = []
        for s in seas[1:]:
            tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
            xi = indice(tr, nota); M = Zm(colsv, tr); w = ajusta2(Pb[tr], xi[tr], M[tr], y[tr]); ws.append(w)
            Q[te] = aplica2(Pb[te], xi[te], M[te], w)
        return Q, ws

    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    te_all = ok & (F.season > seas[0]).to_numpy(); Y = y[te_all]
    tms = [ok & (F.season == s).to_numpy() for s in seas[1:]]
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        Qi, wi = corre(Pb, []); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        print("  índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        def linea(nom, Q, ws=None):
            l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  %-30s %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f) | por temp %s%s"
                  % (nom, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi,
                     " ".join("%+.4f" % a for a in por), (" | pesos " + " ".join("/".join("%+.3f" % x for x in w[1:]) for w in ws)) if ws else ""))
        for nom, cv in (("+ nota concedida (dconc)", ["dconc"]), ("+ nota de equipo (dfav)", ["dfav"]), ("+ las dos", ["dconc", "dfav"]), ("+ dconc con olvido 0,85", ["dconc85"])):
            Q, ws = corre(Pb, cv); linea(nom, Q, ws)
            if cv == ["dconc"]:
                l = ll_each(Q[te_all], Y)
                for lgn in ("SP1", "SP2"):
                    m = (F["div"] == lgn).to_numpy()[te_all]
                    print("    %s n=%d: producción %.5f, con dconc %.5f (%+.5f)" % (lgn, m.sum(), li[m].mean(), l[m].mean(), (li[m] - l[m]).mean()))
