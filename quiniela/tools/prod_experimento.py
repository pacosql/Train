"""Experimento (30-12-2026, 8ª pasada): pendiente 3, ¿merece la pena llevar a producción las
variables del experimento del 29-12? Aquel día se midió solo el modelo propio (gana ~0,004 de
log loss). Lo que cuenta es el modelo FINAL (propio + cuotas), así que aquí se compara, sobre
los mismos partidos de las 8 últimas temporadas (5 ligas de la quiniela):
  prod      final de producción tal cual (model.py: 7 variables propias + cuotas, 5 ligas)
  nuevas5   variables nuevas (medias exponenciales de goles, tiros, tiros a puerta, córners,
            partidos jugados, equipo nuevo) + cuotas, entrenado con las 5 ligas
  nuevas18  lo mismo entrenado con las 18 ligas
  +over     nuevas18 más la cuota de más de 2,5 goles (solo informativo: para la jornada
            siguiente no tenemos esa cuota, quiniela15 solo da 1X2)
Y lo mismo sin cuotas (propio). Mejora = log loss de prod − log loss del candidato, con IC95
por bootstrap emparejado. Baja antes los CSV de las 13 ligas extra a .cache/fd."""
import os, urllib.request, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
import model, experimento as ex


def baja():
    for s in ex.SEASONS:
        for d in ex.DIVS:
            p = os.path.join(ex.FD, f"{d}_{s}.csv")
            if os.path.exists(p): continue
            try: urllib.request.urlretrieve(f"https://www.football-data.co.uk/mmz4281/{s}/{d}.csv", p)
            except Exception as e: print("aviso:", d, s, e)


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


if __name__ == "__main__":
    baja()
    df = ex.load(); F = ex.feats(df).reset_index(drop=True)
    F["tier"] = F["div"].map(lambda d: 0 if d in ex.TOP else 1 if d in ex.SEC else 2).astype(float)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    q = F["div"].isin(ex.QDIV).to_numpy(); ok = F.mH.notna().to_numpy()
    # producción: mismas filas de las 5 ligas, con las variables y la logística de model.py
    iq = np.flatnonzero(q)
    G, _ = model.build_features(df.loc[iq, ["div", "season", "home", "away", "gh", "ga", "res", "date", "sth", "sta", "oddH", "oddD", "oddA", "mH", "mD", "mA"]].reset_index(drop=True))
    yq = y[iq]; okq = G.mH.notna().to_numpy()
    NEW = ["elo", "abs_elo", "forma5", "casa_fuera10", "xg_h", "xg_a", "tiros", "tiros_p", "corners", "jug", "nuevo", "descanso", "tier"]
    MK = ["merc_1_2", "merc_x"]
    PRUEBA = ex.SEASONS[-8:]
    P = {k: np.full((len(F), 3), np.nan) for k in ("prod", "prod_propio", "nuevas5", "nuevas18", "nuevas18+over", "propio5", "propio18", "media")}
    for s in PRUEBA:
        trq = okq & (G.season < s).to_numpy(); teq = okq & (G.season == s).to_numpy()
        P["prod"][iq[teq]] = model.Softmax().fit(model.xmat(G[trq], model.OWN + model.MKT), yq[trq]).predict(model.xmat(G[teq], model.OWN + model.MKT))
        P["prod_propio"][iq[teq]] = model.Softmax().fit(model.xmat(G[trq], model.OWN), yq[trq]).predict(model.xmat(G[teq], model.OWN))
        te = ok & q & (F.season == s).to_numpy()
        for nm, tr, cols in (("nuevas5", ok & q & (F.season < s).to_numpy(), NEW + MK), ("nuevas18", ok & (F.season < s).to_numpy(), NEW + MK),
                             ("nuevas18+over", ok & (F.season < s).to_numpy(), NEW + MK + ["over"]),
                             ("propio5", ok & q & (F.season < s).to_numpy(), NEW), ("propio18", ok & (F.season < s).to_numpy(), NEW)):
            lr = make_pipeline(StandardScaler(), LogisticRegression(C=0.3, max_iter=600)).fit(np.nan_to_num(F.loc[tr, cols].to_numpy(float)), y[tr])
            P[nm][te] = lr.predict_proba(np.nan_to_num(F.loc[te, cols].to_numpy(float)))
        print("hecho", s, flush=True)
    P["media"] = (P["prod"] + P["nuevas18"]) / 2
    P["cuotas"] = F[["mH", "mD", "mA"]].to_numpy(float)
    m = ~np.isnan(P["prod"][:, 0]) & ~np.isnan(P["nuevas18"][:, 0]) & F.season.isin(PRUEBA).to_numpy()
    Y = y[m]; print("partidos de prueba:", m.sum())
    rng = np.random.default_rng(0)
    def linea(nm, ref):
        l = ll_each(P[nm][m], Y); txt = "%-14s acierto %.4f  logloss %.4f" % (nm, (P[nm][m].argmax(1) == Y).mean(), l.mean())
        if ref:
            d = ll_each(P[ref][m], Y) - l
            bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
            txt += "  mejora sobre %s %+.5f (IC95 %+.5f a %+.5f)" % (ref, d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5))
            se = pd.Series(d).groupby(F.season[m].to_numpy()).mean()
            txt += "  por temporada " + " ".join("%+.4f" % v for v in se)
        print(txt)
    linea("cuotas", None); linea("prod", None)
    for nm in ("nuevas5", "nuevas18", "media", "nuevas18+over"): linea(nm, "prod")
    for nm in ("prod", "nuevas18"): linea(nm, "cuotas")
    print(); linea("prod_propio", None)
    for nm in ("propio5", "propio18"): linea(nm, "prod_propio")
