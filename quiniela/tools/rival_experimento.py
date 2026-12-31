"""Experimento (31-12-2026, 34ª pasada): nota del jugador corregida por rival, por resultado
y relativa a sus compañeros, dentro del índice de «quién juega» con el once previsto.
La nota Sofascore de un jugador depende de contra quién jugó y de cómo quedó el equipo: un 7,2
contra el líder vale más que contra el colista, y cuando el equipo gana suben todas las notas.
El índice de producción usa la nota tal cual (media reciente − 6,8). Aquí, con solo partidos
anteriores, se prueban tres notas «limpias»:
  riv  nota − b·(resultado esperado del equipo por Elo − 0,5)     (quita la facilidad del rival)
  res  nota − c·(resultado real del equipo − 0,5)                 (quita el marcador)
  rel  nota − nota media de su equipo en ese partido              (solo frente a sus compañeros)
b y c son pendientes de regresión calculadas sobre la marcha con los partidos ya vistos.
Por equipo: suma de probabilidad de titularidad prevista (escalada a 11) × nota limpia; local −
visitante. A) índice con esa nota en vez de la normal; B) nota limpia añadida al índice de producción."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from notas_experimento import Nota
from lineas_experimento import aplica, ajusta

VAR = ["riv", "res", "rel"]


class Pend:
    """Pendiente de regresión simple calculada con lo ya visto."""
    def __init__(self): self.n = self.sx = self.sy = self.sxx = self.sxy = 0.0
    def add(self, x, y): self.n += 1; self.sx += x; self.sy += y; self.sxx += x * x; self.sxy += x * y
    def b(self):
        if self.n < 200: return 0.0
        v = self.sxx - self.sx ** 2 / self.n
        return (self.sxy - self.sx * self.sy / self.n) / v if v > 0 else 0.0


def limpias(F, pm, S):
    """Por (partido, lado, jugador): las tres notas limpias ANTES del partido."""
    ns = {"riv": Nota(6.8), "res": Nota(6.8), "rel": Nota(0.0)}
    pb, pc = Pend(), Pend(); out = {}; bs = []
    for i, r in enumerate(F.itertuples(index=False)):
        for sd, d in enumerate(S[i]):
            if d is None: continue
            for c in d["cand"]: out[(i, sd, c[0])] = tuple(ns[v].get(c[0]) for v in VAR)
        pp = pm.get(r.partido_id, {}) if r.partido_id == r.partido_id else {}
        if not pp or not isinstance(r.tl, list) or not isinstance(r.tv, list): continue
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0
        b, c = pb.b(), pc.b(); bs.append((b, c))
        for xi, su, e, sr in ((r.tl, r.sl, r.p_exp, s), (r.tv, r.sv, 1 - r.p_exp, 1 - s)):
            js = [p for p in list(xi) + list(su if isinstance(su, list) else []) if p in pp]
            if len(js) < 8: continue
            mt = float(np.mean([pp[p] for p in js]))
            for p in js:
                ns["riv"].add(p, pp[p] - b * (e - 0.5)); ns["res"].add(p, pp[p] - c * (sr - 0.5)); ns["rel"].add(p, pp[p] - mt)
            pb.add(e, mt); pc.add(sr, mt)
    print("pendientes al final: nota media del equipo por punto de resultado esperado %.2f, por punto de resultado real %.2f" % bs[-1])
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
    L = limpias(F, pm, S)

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
    ll = np.array([L[(i, sd, p)] for i, sd, p in zip(C.i, C.side, C.p)])
    for j, v in enumerate(VAR): C[v] = ll[:, j]
    print("correlación entre notas de jugador:\n", C[["nota"] + VAR].corr().round(2))
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11, **{"w" + v: C.w * C[v] for v in VAR}).groupby(k)[["wn", "wi"] + ["w" + v for v in VAR]].sum()

    hab_imp = {(i, sd): d["hab_imp"] for i, ab in enumerate(S) for sd, d in enumerate(ab) if d is not None}
    names = ["nota_prev", "imp_prev"] + ["nota_" + v for v in VAR]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        v = [[g.wn[(i, sd)], hab_imp[(i, sd)] - g.wi[(i, sd)]] + [g["w" + x][(i, sd)] for x in VAR] for sd in (0, 1)]
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))
    print("correlación entre variables de partido:\n", F.loc[ok, names].corr().round(2))

    def Z(colsv, tr):
        out = []
        for c in colsv:
            if c.startswith("indice"):
                nn = "nota_prev" if c == "indice" else "nota_" + c.split("_")[1]
                a, b = F[nn].to_numpy(float), F.imp_prev.to_numpy(float)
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
    tms = [ok & (F.season == s).to_numpy() for s in seas[1:]]
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        Qi, wi = corre(Pb, ["indice"]); li = ll_each(Qi[te_all], Y); lo, hi = ic(lb - li)
        print("  índice de producción: %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % ((Qi[te_all].argmax(1) == Y).mean(), li.mean(), (lb - li).mean(), lo, hi))
        for v in VAR:
            Q, ws = corre(Pb, ["nota_" + v]); l = ll_each(Q[te_all], Y); lo, hi = ic(lb - l)
            print("  0) nota_%s sola      %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, " ".join("%+.3f" % w[0] for w in ws)))
        for v in VAR:
            Q, ws = corre(Pb, ["indice_" + v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            por = [(ll_each(Qi[m], y[m]) - ll_each(Q[m], y[m])).mean() for m in tms]
            print("  A) índice con nota_%s %.4f / %.5f  sobre base %+.5f | frente al índice %+.5f (IC95 %+.5f a %+.5f) | por temp %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), (li - l).mean(), lo, hi, " ".join("%+.4f" % a for a in por)))
        for v in VAR:
            Q, ws = corre(Pb, ["indice", "nota_" + v]); l = ll_each(Q[te_all], Y); lo, hi = ic(li - l)
            print("  B) índice + nota_%s   %.4f / %.5f  frente al índice %+.5f (IC95 %+.5f a %+.5f)  peso var %s"
                  % (v, (Q[te_all].argmax(1) == Y).mean(), l.mean(), (li - l).mean(), lo, hi, " ".join("%+.3f" % w[1] for w in ws)))
