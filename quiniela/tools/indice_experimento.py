"""Experimento (31-12-2026, 26ª pasada): índice único de «quién juega».
Las dos variables de once con signo estable hasta hoy (nota_once, 24ª pasada, e imp_pts,
12ª pasada) se quedaron cada una en +0,0005. Aquí se prueban juntas y con más fuentes:
  indice      z(nota_once) − z(imp_pts): un solo número con las dos (z con la desviación
              de las temporadas de entrenamiento)
  cons_once   nota de consenso del once de hoy: por jugador y partido, media de las notas
              disponibles puestas en la misma escala (Sofascore, picas de As, estrellas de
              Marca), media reciente encogida como en notas_experimento
  cons_hab    lo mismo con el once habitual (se conoce antes de saber la alineación)
  indice_c    z(cons_once) − z(imp_pts)
Corrección de 1 o 2 números sobre base fija, como correccion_experimento.py."""
import warnings; warnings.filterwarnings("ignore")
import json, re, os, urllib.request
from collections import defaultdict, deque
import numpy as np, pandas as pd
import model
from onces_experimento import onces, ll_each
from correccion_experimento import aplica, ajusta
from impacto_experimento import feats as impacto_feats
from notas_experimento import feats as notas_feats, Nota, N


def puntos():
    cfg = open(os.path.join(os.path.dirname(model.HERE), "config.js")).read()
    key = re.search(r'"(eyJ[^"]+)"', cfg).group(1)
    out, last = [], (0, -1)
    while True:
        u = ("https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_puntos?select=partido_id,jugador_id,sofa,rpg,picas,marca"
             "&or=(partido_id.gt.%d,and(partido_id.eq.%d,jugador_id.gt.%d))&order=partido_id,jugador_id&limit=1000" % (last[0], last[0], last[1]))
        r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"apikey": key, "Authorization": "Bearer " + key}), timeout=60).read())
        out += r
        if len(r) < 1000: break
        last = (r[-1]["partido_id"], r[-1]["jugador_id"])
    return pd.DataFrame(out)


def cons_feats(F, cm):
    """cm: partido_id -> {jugador: nota de consenso (z)}. Devuelve cons_once, cons_hab (local − visitante)."""
    hist = defaultdict(lambda: deque(maxlen=N)); ns = Nota(0.0); rows = []
    def lado(team, xi):
        h = hist[team]
        if xi is None or len(h) < 4: return [np.nan, np.nan]
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        hab = sorted(cnt, key=lambda p: (-cnt[p], -ns.get(p)))[:11]
        return [np.mean([ns.get(p) for p in xi]), np.mean([ns.get(p) for p in hab])]
    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        a, b = lado(r.home, tl), lado(r.away, tv)
        rows.append([x - y for x, y in zip(a, b)])
        for team, xi in ((r.home, tl), (r.away, tv)):
            if xi is not None: hist[team].append(xi)
        if r.partido_id == r.partido_id:
            for p, v in cm.get(r.partido_id, {}).items(): ns.add(p, v)
    return pd.DataFrame(rows, index=F.index, columns=["cons_once", "cons_hab"])


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    old = Fall[Fall.season < "2122"]; b1, b0 = np.polyfit(old.elo, old.gh - old.ga, 1)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ["bH", "bD", "bA", "oH", "oD", "oA"]: Fall[c] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
        Fall.loc[te, ["oH", "oD", "oA"]] = model.Softmax().fit(model.xmat(Fall[tr], model.OWN), yall[tr]).predict(model.xmat(Fall[te], model.OWN))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400)); F["g_exp"] = b0 + b1 * F.elo
    P = puntos(); P = P[P.jugador_id > 0]
    print("filas:", len(P), "sofa %.3f picas %.3f marca %.3f" % (P.sofa.notna().mean(), P.picas.notna().mean(), P.marca.notna().mean()))
    print("correlación entre fuentes:\n", P[["sofa", "picas", "marca", "rpg"]].corr().round(2))
    # escala común: media y desviación de cada fuente en toda la tabla (constantes de escala, no dependen del resultado)
    Z = pd.DataFrame({"sofa": (P.sofa - 6.67) / 0.80, "picas": (P.picas - 0.54) / 0.79, "marca": (P.marca - 0.50) / 0.73})
    print("medias reales: sofa %.2f±%.2f picas %.2f±%.2f marca %.2f±%.2f" % (P.sofa.mean(), P.sofa.std(), P.picas.mean(), P.picas.std(), P.marca.mean(), P.marca.std()))
    P["cons"] = Z.mean(axis=1, skipna=True)
    pm, cm = defaultdict(dict), defaultdict(dict)
    for r in P.itertuples(index=False):
        pm[r.partido_id][r.jugador_id] = (None if r.sofa != r.sofa else r.sofa, None if r.rpg != r.rpg else r.rpg)
        if r.cons == r.cons: cm[r.partido_id][r.jugador_id] = r.cons
    F = pd.concat([F, impacto_feats(F)[["imp_pts"]], notas_feats(F, pm)[["nota_once", "nota_hab"]], cons_feats(F, cm)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    print("correlación entre variables:\n", F[["imp_pts", "nota_once", "nota_hab", "cons_once", "cons_hab"]].corr().round(2))
    COMP = {"indice": ("nota_once", "imp_pts"), "indice_c": ("cons_once", "imp_pts")}
    V = ["nota_once", "imp_pts", "indice", "cons_once", "cons_hab", "indice_c"]
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    need = ["nota_once", "imp_pts", "cons_once", "cons_hab"]
    ok = (F.bH.notna() & F[need].notna().all(axis=1)).to_numpy(); seasons = sorted(F.season[ok].unique())
    print("temporadas:", seasons, "n:", int(ok.sum()))
    rng = np.random.default_rng(0)
    for bn, bc in BASES.items():
        print("\n" + bn)
        Pb = F[bc].to_numpy(float); te_all = ok & (F.season > seasons[0]).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
        for v in V:
            for k in (1, 2):
                Q = Pb.copy(); ws = []; por = []
                for s in seasons[1:]:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    if v in COMP:
                        a, b = (F[c].to_numpy(float) for c in COMP[v])
                        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9)
                    else: x = F[v].to_numpy(float)
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                    por.append((ll_each(Pb[te], y[te]) - ll_each(Q[te], y[te])).mean())
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-10s %dp n=%d base %.4f/%.4f -> %.4f/%.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b %s | por temp %s"
                      % (v, k, len(Y), (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(),
                         np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%+.3f" % a for a in ws), " ".join("%+.4f" % a for a in por)))
