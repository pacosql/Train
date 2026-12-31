"""Experimento (30-12-2026, 24ª pasada): notas y puntos fantasy históricos por jugador.
Dato nuevo: tabla quiniela_puntos (tools/puntos.py), con la nota Sofascore y los puntos
fantasy de cada jugador en cada partido con once real. Con solo partidos anteriores:
  nota de un jugador = media reciente (peso 0,95 por partido) de su nota Sofascore menos
                       6,8, encogida con n/(n+5); lo mismo con puntos fantasy (`pts`).
Variables por partido, local − visitante:
  nota_once   nota media de los 11 que salen hoy
  nota_hab    nota media del once habitual (los 11 más titulares en los 8 últimos); se
              conoce antes de saber la alineación
  nota_falta  nota_hab − nota_once: calidad que se queda fuera hoy
  estr_nota   cuántas de las 3 estrellas (mejor nota entre los habituales) no salen
  nota_forma  nota media del once en los 5 últimos partidos del equipo
  pts_once / pts_falta   como nota_once / nota_falta con puntos fantasy (sistema de
              futbolfantasy; solo donde la web los da)
Corrección de 1 o 2 números sobre base fija, como correccion_experimento.py."""
import warnings; warnings.filterwarnings("ignore")
import json, re, os, sys, urllib.request
from collections import defaultdict, deque
import numpy as np, pandas as pd
import model
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta

DEC, KS, N = 0.95, 5.0, 8


def puntos():
    cfg = open(os.path.join(os.path.dirname(model.HERE), "config.js")).read()
    key = re.search(r'"(eyJ[^"]+)"', cfg).group(1)
    out, last = [], (0, -1)
    while True:
        u = ("https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_puntos?select=partido_id,jugador_id,sofa,rpg"
             "&or=(partido_id.gt.%d,and(partido_id.eq.%d,jugador_id.gt.%d))&order=partido_id,jugador_id&limit=1000" % (last[0], last[0], last[1]))
        r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"apikey": key, "Authorization": "Bearer " + key}), timeout=60).read())
        out += r
        if len(r) < 1000: break
        last = (r[-1]["partido_id"], r[-1]["jugador_id"])
    return pd.DataFrame(out)


class Nota:
    def __init__(self, base): self.s = defaultdict(float); self.n = defaultdict(float); self.base = base
    def add(self, p, v): self.s[p] = self.s[p] * DEC + (v - self.base); self.n[p] = self.n[p] * DEC + 1
    def get(self, p): return self.s[p] / (self.n[p] + KS) if p in self.n else 0.0


def feats(F, pm):
    """F cronológico con tl/tv, partido_id. pm: partido_id -> {jugador: (sofa, rpg)}."""
    hist = defaultdict(lambda: deque(maxlen=N)); forma = defaultdict(lambda: deque(maxlen=5))
    ns, npt = Nota(6.8), Nota(5.0); rows = []
    def lado(team, xi):
        h = hist[team]
        if xi is None or len(h) < 4: return [np.nan] * 7
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: (-cnt[p], -ns.get(p)))[:11]
        a, b = np.mean([ns.get(p) for p in xi]), np.mean([ns.get(p) for p in hab])
        top = sorted(hab, key=lambda p: -ns.get(p))[:3]
        c, d = np.mean([npt.get(p) for p in xi]), np.mean([npt.get(p) for p in hab])
        haypts = sum(1 for p in xi if p in npt.n) >= 8
        return [a, b, b - a, sum(1 for p in top if p not in xi), np.mean(forma[team]) if forma[team] else np.nan,
                c if haypts else np.nan, d - c if haypts else np.nan]
    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        a, b = lado(r.home, tl), lado(r.away, tv)
        rows.append([x - y for x, y in zip(a, b)])
        pp = pm.get(r.partido_id, {}) if r.partido_id == r.partido_id else {}
        for team, xi in ((r.home, tl), (r.away, tv)):
            if xi is None: continue
            hist[team].append(xi)
            v = [pp[p][0] for p in xi if p in pp and pp[p][0] is not None]
            if len(v) >= 6: forma[team].append(np.mean(v) - 6.8)
        for p, (so, pt) in pp.items():
            if so is not None: ns.add(p, so)
            if pt is not None: npt.add(p, pt)
    return pd.DataFrame(rows, index=F.index, columns=["nota_once", "nota_hab", "nota_falta", "estr_nota", "nota_forma", "pts_once", "pts_falta"])


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    Fall["bH"] = np.nan; Fall["bD"] = np.nan; Fall["bA"] = np.nan; Fall["oH"] = np.nan; Fall["oD"] = np.nan; Fall["oA"] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
        Fall.loc[te, ["oH", "oD", "oA"]] = model.Softmax().fit(model.xmat(Fall[tr], model.OWN), yall[tr]).predict(model.xmat(Fall[te], model.OWN))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    P = puntos(); P = P[P.jugador_id > 0]
    print("filas de notas:", len(P), "partidos:", P.partido_id.nunique(), "con sofascore: %.3f" % P.sofa.notna().mean(), "con puntos: %.3f" % P.rpg.notna().mean())
    pm = defaultdict(dict)
    for r in P.itertuples(index=False):
        pm[r.partido_id][r.jugador_id] = (None if r.sofa != r.sofa else r.sofa, None if r.rpg != r.rpg else r.rpg)
    X = feats(F, pm); F = pd.concat([F, X], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    V = list(X.columns)
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    rng = np.random.default_rng(0)
    for bn, bc in BASES.items():
        print("\n" + bn)
        for v in V:
            ok = (F.bH.notna() & F[v].notna()).to_numpy(); seasons = sorted(F.season[ok].unique())
            Pb = F[bc].to_numpy(float); x = F[v].to_numpy(float)
            te_all = ok & (F.season > seasons[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in seasons[1:]:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-10s %dp n=%d base %.4f/%.4f -> %.4f/%.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b %s"
                      % (v, k, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(),
                         np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws)))
    # lectura directa frente a las cuotas
    ok = (F.mH.notna() & F.nota_falta.notna()).to_numpy()
    pts = np.where(y == 0, 1.0, np.where(y == 1, 0.5, 0.0)); esp = (F.mH + 0.5 * F.mD).to_numpy()
    print("\nlectura directa (resultado medio del local: real / cuotas)")
    for v in ["nota_once", "nota_hab", "nota_falta", "nota_forma"]:
        x = F[v].to_numpy(float); m = ok & ~np.isnan(x); lo, hi = np.nanpercentile(x[m], [10, 90])
        for nm, g in (("10% más alto", m & (x >= hi)), ("10% más bajo", m & (x <= lo))):
            print("  %-10s %s  %.3f / %.3f  (n=%d, ±%.3f)" % (v, nm, pts[g].mean(), esp[g].mean(), g.sum(), 1.96 * pts[g].std() / np.sqrt(g.sum())))
    for nm, g in (("local sin 1+ estrellas más que el rival", ok & (F.estr_nota >= 1).to_numpy()), ("visitante sin 1+ estrellas más", ok & (F.estr_nota <= -1).to_numpy())):
        print("  %s  %.3f / %.3f  (n=%d, ±%.3f)" % (nm, pts[g].mean(), esp[g].mean(), g.sum(), 1.96 * pts[g].std() / np.sqrt(g.sum())))
