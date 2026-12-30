"""Experimento (30-12-2026): los onces como CORRECCIÓN de un modelo bien entrenado.
En las dos pruebas del 29-12 el «final» se entrenaba solo con los partidos españoles que
tienen once (pocos) y quedaba peor que las cuotas tal cual (1,0023 frente a 0,9909), así
que la comparación era sobre una base floja. Aquí:
  1) base = modelo final de producción (propio + cuotas, logística) entrenado con las 5
     ligas y todas las temporadas anteriores a la de prueba; y también las cuotas tal cual;
  2) corrección = la base se deja fija y solo se aprende 1 número por variable (inclina
     1 frente a 2) o 2 (además mueve la X), con los partidos con once de temporadas
     anteriores:  P'(k) ∝ P_base(k) · exp(b·x·[+1,0,−1] + c·x·[0,1,0]).
Variables (local − visitante, solo con partidos anteriores): ausentes, continuidad,
calidad (onces_experimento) e imp_pts, imp_gol, estrellas (impacto_experimento)."""
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize
import model
from onces_experimento import onces, lineup_feats, ll_each
from impacto_experimento import feats as impacto_feats

T = np.array([1.0, 0.0, -1.0]); D = np.array([0.0, 1.0, 0.0])


def aplica(P, x, w):
    L = np.log(P) + x[:, None] * (w[0] * T + (w[1] if len(w) > 1 else 0.0) * D)[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta(P, x, y, k, l2=1e-3):
    f = lambda w: ll_each(aplica(P, x, w), y).mean() + l2 * (w ** 2).sum()
    return minimize(f, np.zeros(k), method="BFGS").x


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    old = Fall[Fall.season < "2122"]; b1, b0 = np.polyfit(old.elo, old.gh - old.ga, 1)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    # base de producción, temporada a temporada, entrenada con las 5 ligas
    Fall["bH"] = np.nan; Fall["bD"] = np.nan; Fall["bA"] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        m = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr])
        Fall.loc[te, ["bH", "bD", "bA"]] = m.predict(model.xmat(Fall[te], cols))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400)); F["g_exp"] = b0 + b1 * F.elo
    F = pd.concat([F, lineup_feats(F), impacto_feats(F)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    V = ["ausentes", "continuidad", "calidad", "imp_pts", "imp_gol", "estrellas"]
    ok = (F.bH.notna() & F[V].notna().all(axis=1)).to_numpy()
    seasons = sorted(F.season[ok].unique()); print("temporadas:", seasons, "n:", int(ok.sum()))
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"]}
    rng = np.random.default_rng(0)
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float)
        te_all = ok & (F.season > seasons[0]).to_numpy(); Y = y[te_all]
        lb = ll_each(Pb[te_all], Y)
        print("\n%-16s base        acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in seasons[1:]:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-11s %dp  acierto %.4f  logloss %.4f  mejora %+.4f (IC95 %+.4f a %+.4f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
