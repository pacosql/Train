"""Experimento (02-01-2027, rutina id 80): nota del jugador sin los partidos con expulsión.
Cuando un equipo se queda con diez, las notas Sofascore de ese partido se tuercen: las de
sus jugadores bajan (corren detrás del balón) y las del rival suben, sin que eso diga nada
de lo buenos que son. Como el índice «quién juega» se apoya en la nota media de cada
jugador, se prueba a limpiarla. El dato sale de `quiniela_eventos` («Roja directa» y
«Doble amarilla» por jugador y partido; el equipo del expulsado se saca del once y el
banquillo de `quiniela_onces`). Variantes de la nota (el resto del índice no cambia):
  prod      como en producción (todas las notas pesan 1)
  sin_roja  DECLARADA DE ANTEMANO como principal: las notas de los dos equipos en un
            partido con expulsión no cuentan
  media     esas notas pesan la mitad
  solo_exp  solo se quitan las notas del equipo que se quedó con diez
  solo_riv  solo se quitan las notas del equipo que jugó contra diez
Cada variante sustituye a la nota de producción dentro del índice (peso aprendido solo con
temporadas anteriores) y se compara con el índice de producción. Todo con información
anterior a cada partido. Límite: la página no da el minuto de la expulsión, así que una
roja en el 90 cuenta igual que una en el 10."""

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
PESOS = {"prod": (1, 1), "sin_roja": (0, 0), "media": (.5, .5), "solo_exp": (0, 1), "solo_riv": (1, 0)}  # (peso si mi equipo tuvo roja, peso si la tuvo el rival)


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


DN = ([], [], [])


class NotaW:
    def __init__(self, base): self.s = defaultdict(float); self.n = defaultdict(float); self.base = base
    def add(self, p, v, w=1.0):
        if w <= 0: return
        self.s[p] = self.s[p] * DEC + w * (v - self.base); self.n[p] = self.n[p] * DEC + w
    def get(self, p): return self.s[p] / (self.n[p] + KS) if p in self.n else 0.0


def pasada(F, pm, rojas):
    hist = defaultdict(lambda: deque(maxlen=N)); conv = defaultdict(lambda: deque(maxlen=2))
    tot = defaultdict(lambda: [0, 0.0]); pin = defaultdict(lambda: [0, 0.0]); desde = {}
    ns = {k: NotaW(6.8) for k in PESOS}; car = defaultdict(int); out = []; cuenta = [0, 0, 0.0, 0.0]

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
                 impacto(team, p), float(p in xi)) + tuple(ns[k].get(p) for k in PESOS) + (0.0, 0.0) for p in cand]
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
                q = pin[(team, p)]; q[0] += 1; q[1] += sg * rp; car[p] += 1
        pp = pm.get(r.partido_id, {}) if r.partido_id == r.partido_id else {}
        rj = rojas.get(r.partido_id, ()) if r.partido_id == r.partido_id else ()
        L = set(tl or []) | set(r.sl if isinstance(r.sl, list) else []); Vi = set(tv or []) | set(r.sv if isinstance(r.sv, list) else [])
        rl = any(p in L for p in rj); rv = any(p in Vi for p in rj)
        if pp: cuenta[0] += 1; cuenta[1] += (rl or rv)
        for p, so in pp.items():
            mio, riv = (rl, rv) if p in L else (rv, rl) if p in Vi else (False, False)
            if mio: DN[0].append(so - ns["prod"].get(p) - 6.8)
            elif riv: DN[1].append(so - ns["prod"].get(p) - 6.8)
            else: DN[2].append(so - ns["prod"].get(p) - 6.8)
            for k, (wm, wr) in PESOS.items(): ns[k].add(p, so, wm if mio else wr if riv else 1.0)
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
    from onces import sql
    rojas = defaultdict(set)
    for r in sql("select partido_id, jugador_id from quiniela_eventos where ev ilike '%roja directa%' or ev ilike '%doble amarilla%'"): rojas[r["partido_id"]].add(r["jugador_id"])
    S, cu = pasada(F, pm, rojas)
    print("partidos con notas: %d, con expulsión %d (%.1f %%)" % (cu[0], cu[1], 100 * cu[1] / cu[0]))
    print("nota real menos nota esperada del jugador: equipo con diez %+.3f (n=%d) | rival del de diez %+.3f (n=%d) | sin expulsión %+.3f (n=%d)" % (np.mean(DN[0]), len(DN[0]), np.mean(DN[1]), len(DN[1]), np.mean(DN[2]), len(DN[2])))


    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "imp", "tit"] + list(PESOS) + ["ecar", "eclub"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    seasons = sorted(C.season.unique())
    for s in seasons[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()]
    C["w"] = C.prob / C.groupby(["i", "side"]).prob.transform("sum")
    gp = (C.w * C["prod"]).groupby([C.i, C.side]).sum()
    gi = (C.w * C.imp * 11).groupby([C.i, C.side]).sum()
    VAR = [k for k in PESOS if k != "prod"]
    g = {k: (C.w * C[k]).groupby([C.i, C.side]).sum() for k in PESOS}
    names = list(PESOS) + ["imp"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in gp.index or (i, 1) not in gp.index: continue
        V[i] = [g[k][(i, 0)] - g[k][(i, 1)] for k in PESOS] + [(a["hab_imp"] - gi[(i, 0)]) - (b["hab_imp"] - gi[(i, 1)])]
    V = pd.DataFrame(V, columns=names)
    print("correlaciones (local − visitante):\n", V.corr().round(3))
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

    b_ = V["imp"].to_numpy(float); R = {}
    for k in PESOS:
        a_ = V[k].to_numpy(float)
        R[k] = corre(lambda tr, a_=a_: a_ / (a_[tr].std() + 1e-9) - b_ / (b_[tr].std() + 1e-9), Pb)
    lp = ll_each(R["prod"][0][te_all], Y); d = lb - lp; bs = d[B].mean(1)
    print("índice de producción: %.4f / %.5f  mejora sobre el final sin índice %+.5f (IC95 %+.5f a %+.5f)" % ((R["prod"][0][te_all].argmax(1) == Y).mean(), lp.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    print("\níndice con la nota limpia EN VEZ de la de producción (positivo = mejora sobre el índice de producción):")
    for k in VAR:
        Q, ws, por0 = R[k]; l = ll_each(Q[te_all], Y); d = lp - l; bs = d[B].mean(1)
        por = [(ll_each(R["prod"][0][ok & (F.season == s).to_numpy()], y[ok & (F.season == s).to_numpy()]) - ll_each(Q[ok & (F.season == s).to_numpy()], y[ok & (F.season == s).to_numpy()])).mean() for s in seas[1:]]
        print("  %-9s %.4f / %.5f  %+.5f (IC95 %+.5f a %+.5f)  pesos %s | por temp %s" % (k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
