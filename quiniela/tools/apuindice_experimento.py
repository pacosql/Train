"""Experimento (01-01-2027, rutina id 59): el índice de «quién juega» medido contra el % APU.
Paco sostiene que la información de quién juega cambia DESPUÉS de fijarse las cuotas. Hasta hoy
el índice se validó contra la cuota de cierre de football-data, que es la más tardía y la que
más sabe. Pero para la jornada siguiente producción parte del % APU de quiniela15, que es
temprano. Si Paco tiene razón, el índice debería valer MÁS sobre el APU que sobre el cierre.
Partidos de liga (Primera y Segunda) de las jornadas reales de 2025-26 y 2026-27 con APU:
  A) lo que hace producción: peso del índice aprendido con cuotas de cierre de temporadas
     anteriores, aplicado sobre el final con APU^k. ¿Mejora? ¿Más que sobre el cierre?
  B) peso aprendido sobre el APU en 2025-26 y medido en 2026-27 (¿hace falta un peso mayor?).
  C) ¿anticipa el índice el movimiento del APU a la cuota de cierre?
Solo información anterior al partido. Necesita .cache/q15_2025 y .cache/q15."""

import os
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
from scipy.optimize import minimize
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from correccion_experimento import T, D




def aplica(P, xt, M, w):
    L = np.log(P) + (xt * (w[0] + M @ w[1:]))[:, None] * T[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta(P, xt, M, y, l2=1e-3):
    f = lambda w: ll_each(aplica(P, xt, M, w), y).mean() + l2 * (w ** 2).sum()
    return minimize(f, np.zeros(1 + M.shape[1]), method="BFGS").x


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
    import sb   # copia compartida / API de gestión: la REST responde 402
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
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11).groupby(k)[["wn", "wi"]].sum()
    top = C.sort_values("prob", ascending=False).groupby(k).head(11).groupby(k).prob.sum()

    names = ["nota_prev", "imp_prev", "nh", "na", "bh", "ba"]
    V = np.full((len(F), len(names)), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        n = [g.wn[(i, sd)] for sd in (0, 1)]; bj = [d["hab_imp"] - g.wi[(i, sd)] for sd, d in enumerate((a, b))]
        V[i] = [n[0] - n[1], bj[0] - bj[1], n[0], n[1], bj[0], bj[1]]
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[ok].unique())
    print("temporadas:", seas, "n con todo:", int(ok.sum()))

    def indice(tr):
        a, b = F.nota_prev.to_numpy(float), F.imp_prev.to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); return x / (x[tr].std() + 1e-9)


    from scipy.optimize import minimize_scalar
    import slates
    from build import Q2FD, SIGN
    from contraste import EXTRA
    MAP = {**Q2FD, **EXTRA}
    rng = np.random.default_rng(0)
    def boot(d, n=4000):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(n)]
        return d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)
    def inclina(P, x, w):
        L = np.log(P) + (x * w)[:, None] * T[None, :]
        L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)
    Mall = Fall[["mH", "mD", "mA"]].to_numpy(float); R = []
    for s, cdir in (("2526", "q15_2025"), ("2627", "q15")):
        trA = okm & (Fall.season < s).to_numpy()
        kfd = min(np.arange(0.90, 1.3001, 0.005), key=lambda k: ll_each(Mall[trA] ** k / (Mall[trA] ** k).sum(1, keepdims=True), yall[trA]).mean())
        mix = model.Softmax().fit(model.xmat(Fall[trA], cols), yall[trA])
        tr = ok & (F.season < s).to_numpy(); xi = indice(tr)
        Pb = F[["bH", "bD", "bA"]].to_numpy(float)
        wc = minimize_scalar(lambda w: ll_each(inclina(Pb[tr], xi[tr], w), y[tr]).mean() + 1e-3 * w * w, bounds=(-2, 2), method="bounded").x
        print("temporada %s: k del APU %.3f, peso del índice aprendido con cierre %+.4f (n=%d)" % (s, kfd, wc, tr.sum()))
        look = {(r.home, r.away): r for r in F[F.season == s].itertuples()}
        slates.CACHE = os.path.join(model.HERE, ".cache", cdir)
        for j in range(1, 90):
            if not os.path.exists(os.path.join(slates.CACHE, f"{j}.html")): continue
            try: sl = slates.parse_result(j)
            except Exception: continue
            for r in sl["rows"]:
                if r["n"] > 14 or "sign" not in r or not r.get("apu") or r.get("sorteado"): continue
                fd = look.get((MAP.get(r["home"]), MAP.get(r["away"])))
                if fd is None or (fd.gh, fd.ga) != (r["gh"], r["ga"]) or not ok[fd.Index]: continue
                ap = np.maximum(np.array(r["apu"], float), 0.5) ** kfd; ap /= ap.sum()
                X = pd.DataFrame([{**{c: getattr(fd, c) for c in model.OWN}, **model.mkt_features(*ap), "div": fd.div}])
                R.append(dict(s=s, t=SIGN.index(r["sign"]), p=mix.predict(model.xmat(X, cols))[0], ap=ap, x=xi[fd.Index], wc=wc,
                              cierre=np.array([fd.mH, fd.mD, fd.mA]), fin=np.array([fd.bH, fd.bD, fd.bA]), div=fd.div))
    s = np.array([r["s"] for r in R]); t = np.array([r["t"] for r in R]); Pp = np.array([r["p"] for r in R]); x = np.array([r["x"] for r in R])
    wc = np.array([r["wc"] for r in R]); C = np.array([r["cierre"] for r in R]); Fi = np.array([r["fin"] for r in R]); A = np.array([r["ap"] for r in R]); lg = np.array([r["div"] for r in R])
    tr, te = s == "2526", s == "2627"
    print("\npartidos de liga de jornadas reales con APU e índice: 2025-26 %d, 2026-27 %d" % (tr.sum(), te.sum()))
    for nm, m in (("2025-26", tr), ("2026-27", te), ("las dos", tr | te)):
        print("  %s (n=%d): APU^k %.5f | final con APU %.4f / %.5f | cierre %.5f | final con cierre %.5f"
              % (nm, m.sum(), ll_each(A[m], t[m]).mean(), (Pp[m].argmax(1) == t[m]).mean(), ll_each(Pp[m], t[m]).mean(), ll_each(C[m], t[m]).mean(), ll_each(Fi[m], t[m]).mean()))
    print("\nA) lo que hace producción (peso aprendido con cierre, sin mirar la temporada):")
    QA = inclina(Pp, x, wc); QC = inclina(Fi, x, wc)
    dA = ll_each(Pp, t) - ll_each(QA, t); dC = ll_each(Fi, t) - ll_each(QC, t)
    for nm, m in (("2025-26", tr), ("2026-27", te), ("las dos", tr | te), ("Primera", lg == "SP1"), ("Segunda", lg == "SP2")):
        print("  %-8s n=%d  sobre el final con APU: %.4f -> %.4f acierto, mejora %+.5f (IC95 %+.5f a %+.5f) | sobre el final con cierre: %+.5f (IC95 %+.5f a %+.5f) | diferencia APU − cierre %+.5f (IC95 %+.5f a %+.5f)"
              % ((nm, m.sum(), (Pp[m].argmax(1) == t[m]).mean(), (QA[m].argmax(1) == t[m]).mean()) + boot(dA[m]) + boot(dC[m]) + boot(dA[m] - dC[m])))
    print("\nB) peso aprendido sobre el APU:")
    f = lambda m: minimize_scalar(lambda w: ll_each(inclina(Pp[m], x[m], w), t[m]).mean(), bounds=(-2, 2), method="bounded").x
    w1 = f(tr); Q = inclina(Pp[te], x[te], w1); d = ll_each(Pp[te], t[te]) - ll_each(Q, t[te])
    print("  peso aprendido en 2025-26 sobre el APU: %+.4f (con cierre: %+.4f)" % (w1, wc[te][0]))
    print("  medido en 2026-27: %.4f / %.5f -> %.4f / %.5f, mejora %+.5f (IC95 %+.5f a %+.5f)" % (((Pp[te].argmax(1) == t[te]).mean(), ll_each(Pp[te], t[te]).mean(), (Q.argmax(1) == t[te]).mean(), ll_each(Q, t[te]).mean()) + boot(d)))
    dd = ll_each(QA[te], t[te]) - ll_each(Q, t[te])
    print("  frente a producción (peso de cierre) en 2026-27: %+.5f (IC95 %+.5f a %+.5f)" % boot(dd))
    print("  peso óptimo mirando cada temporada (no es validación): 2025-26 %+.4f, 2026-27 %+.4f, las dos %+.4f; sobre el final con cierre: %+.4f"
          % (w1, f(te), f(tr | te), minimize_scalar(lambda w: ll_each(inclina(Fi, x, w), t).mean(), bounds=(-2, 2), method="bounded").x))
    print("  curva por peso (las dos temporadas, sobre APU): " + "  ".join("%+.2f %+.5f" % (w, (ll_each(Pp, t) - ll_each(inclina(Pp, x, np.full(len(x), w)), t)).mean()) for w in (-0.1, 0.03, 0.06, 0.1, 0.15, 0.2, 0.3)))
    mov = np.log(C[:, 0] / C[:, 2]) - np.log(A[:, 0] / A[:, 2])
    print("\nC) ¿el índice anticipa el movimiento APU -> cierre? correlación %.3f (pendiente %.4f); por temporada %.3f / %.3f; Primera %.3f, Segunda %.3f"
          % (np.corrcoef(x, mov)[0, 1], np.polyfit(x, mov, 1)[0], np.corrcoef(x[tr], mov[tr])[0, 1], np.corrcoef(x[te], mov[te])[0, 1],
             np.corrcoef(x[lg == "SP1"], mov[lg == "SP1"])[0, 1], np.corrcoef(x[lg == "SP2"], mov[lg == "SP2"])[0, 1]))
    rr = [np.corrcoef(x[i], mov[i])[0, 1] for i in (rng.integers(0, len(x), len(x)) for _ in range(4000))]
    print("   IC95 de la correlación: %+.3f a %+.3f; desviación típica del movimiento %.3f" % (np.percentile(rr, 2.5), np.percentile(rr, 97.5), mov.std()))
    la = np.log(A[:, 0] / A[:, 2]); Xr = np.column_stack([np.ones(len(x)), la, x]); b = np.linalg.lstsq(Xr, mov, rcond=None)[0]
    bb = np.array([np.linalg.lstsq(Xr[i], mov[i], rcond=None)[0] for i in (rng.integers(0, len(x), len(x)) for _ in range(4000))])
    print("   descontando lo favorito que es el local (movimiento ~ log APU 1/2 + índice): pendiente del favorito %+.4f, del índice %+.4f (IC95 %+.4f a %+.4f); correlación índice-favorito %.3f"
          % (b[1], b[2], np.percentile(bb[:, 2], 2.5), np.percentile(bb[:, 2], 97.5), np.corrcoef(x, la)[0, 1]))
