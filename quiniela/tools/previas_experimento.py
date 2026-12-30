"""Experimento (30-12-2026, 22ª pasada): ONCES PROBABLES de la previa como variable.
Hasta ahora todo lo de «quién juega» se midió con el once REAL (más de lo que se sabe al
cerrar la quiniela). futbolfantasy guarda, de Segunda 2021-22, 2022-23 y ~100 partidos de
2023-24, solo la previa con los 22 titulares PREVISTOS (tabla quiniela_previas): es el único
histórico de alineaciones probables. Aquí se repite la corrección de 1 o 2 números sobre
base fija (correccion_experimento) usando, para cada partido, el once real si existe y si
no el de la previa, y se mide aparte en los partidos de prueba cuyo once es el previsto."""
import json, re, os, urllib.request, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
from onces_experimento import onces, lineup_feats, ll_each, NOMBRES
from impacto_experimento import feats as impacto_feats
from correccion_experimento import aplica, ajusta

NOMBRES2 = dict(NOMBRES, **{"Real Sociedad B": "Sociedad B", "Burgos CF": "Burgos", "FC Andorra": "Andorra", "Racing de Ferrol": "Ferrol"})


def previas():
    cfg = open(os.path.join(os.path.dirname(model.HERE), "config.js")).read()
    key = re.search(r'"(eyJ[^"]+)"', cfg).group(1)
    out, off = [], 0
    while True:
        u = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_previas?select=*&order=partido_id&limit=1000&offset=%d" % off
        r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"apikey": key, "Authorization": "Bearer " + key}), timeout=60).read())
        out += r; off += 1000
        if len(r) < 1000: break
    o = pd.DataFrame(out)
    o["home"] = o.local.map(lambda x: NOMBRES2.get(x, x)); o["away"] = o.visitante.map(lambda x: NOMBRES2.get(x, x))
    return o


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    old = Fall[Fall.season < "2122"]; b1, b0 = np.polyfit(old.elo, old.gh - old.ga, 1)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    Fall["bH"] = np.nan; Fall["bD"] = np.nan; Fall["bA"] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        m = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr])
        Fall.loc[te, ["bH", "bD", "bA"]] = m.predict(model.xmat(Fall[te], cols))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"]); o["previa"] = False
    p = previas().drop_duplicates(["temporada", "home", "away"]); p["previa"] = True
    print("previas:", len(p), p.groupby(["temporada", "liga"]).size().to_dict())
    sin = (set(p.home) | set(p.away)) - set(F.home)
    if sin: print("nombres sin casar:", sin)
    k = ["temporada", "home", "away", "titulares_local", "titulares_visitante", "previa"]
    a = pd.concat([o[k], p[k]]).drop_duplicates(["temporada", "home", "away"])
    F = F.merge(a.rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    print("partidos con once real:", int((F.previa == False).sum()), "| con once previsto:", int((F.previa == True).sum()),
          "| sin once (desde 2122):", int((F.previa.isna() & (F.season >= "2122")).sum()))
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400)); F["g_exp"] = b0 + b1 * F.elo
    F = pd.concat([F, lineup_feats(F), impacto_feats(F)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    V = ["ausentes", "continuidad", "calidad", "imp_pts", "imp_gol", "estrellas"]
    ok = (F.bH.notna() & F[V].notna().all(axis=1)).to_numpy()
    seasons = sorted(F.season[ok].unique()); print("temporadas:", seasons, "n:", int(ok.sum()))
    prev = (F.previa == True).to_numpy()
    rng = np.random.default_rng(0)
    def ic(d): 
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return "%+.4f (IC95 %+.4f a %+.4f)" % (d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5))
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"]}.items():
        Pb = F[bc].to_numpy(float)
        te_all = ok & (F.season > seasons[0]).to_numpy(); Y = y[te_all]; pv = prev[te_all]
        lb = ll_each(Pb[te_all], Y)
        print("\n%-16s base  acierto %.4f  logloss %.4f (n=%d) | solo previstos: acierto %.4f logloss %.4f (n=%d)"
              % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y), (Pb[te_all][pv].argmax(1) == Y[pv]).mean(), lb[pv].mean(), pv.sum()))
        for v in V:
            x = F[v].to_numpy(float)
            for kk in (1, 2):
                Q = Pb.copy(); ws = []
                for s in seasons[1:]:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], kk); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                print("  +%-11s %dp  acierto %.4f  logloss %.4f  mejora %s | previstos: acierto %.4f mejora %s | b %s"
                      % (v, kk, (Q[te_all].argmax(1) == Y).mean(), l.mean(), ic(d), (Q[te_all][pv].argmax(1) == Y[pv]).mean(), ic(d[pv]),
                         " ".join("%+.3f" % a for a in ws)))
    # lectura directa en los partidos con once previsto: residuo del resultado frente a cuotas según ausentes
    G = F[ok & prev & (F.season > seasons[0]).to_numpy()].copy()
    G["s"] = (G.res == "H") * 1.0 + (G.res == "D") * 0.5; G["e"] = G.mH + 0.5 * G.mD
    for v in ("ausentes", "imp_pts"):
        q = G[v].quantile([0.2, 0.8]).to_numpy()
        for nm, mk in (("20%% más bajo", G[v] <= q[0]), ("20%% más alto", G[v] >= q[1])):
            g = G[mk]; print("%s %s: real %.3f, cuotas %.3f (n=%d, ±%.3f)" % (v, nm.replace("%%", "%"), g.s.mean(), g.e.mean(), len(g), 1.96 * (g.s - g.e).std() / len(g) ** 0.5))
