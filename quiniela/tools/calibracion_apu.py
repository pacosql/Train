"""Experimento (30-12-2026, 13ª pasada, 2ª parte): el exponente k sobre el % APU de
quiniela15, que es la cuota que de verdad usa la app para la próxima jornada.
Jornadas reales de 2025-26 y 2026-27 (.cache/q15_2025 y .cache/q15; las de 2024-25 no traen
APU). k se aprende SOLO con football-data de temporadas anteriores (no con estos partidos).
Compara, en los partidos de Primera y Segunda (donde entra el modelo): final de producción
alimentado con APU, APU tal cual, APU^k, final alimentado con APU^k y la media de final y
APU^k. Y en el resto de partidos (Champions, selecciones...): APU frente a APU^k."""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize_scalar
import slates, model
from build import Q2FD, SIGN
from contraste import EXTRA
MAP = {**Q2FD, **EXTRA}


def pot(P, k):
    Q = np.maximum(P, 0.005) ** k; return Q / Q.sum(1, keepdims=True)


def ll(P, y):
    return -np.log(P[np.arange(len(y)), y])


if __name__ == "__main__":
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); okm = F.mH.notna().to_numpy()
    M = F[["mH", "mD", "mA"]].to_numpy(float); cols = model.OWN + model.MKT
    liga, resto = [], []
    for s, d in (("2526", "q15_2025"), ("2627", "q15")):
        tr = okm & (F.season < s).to_numpy()
        k = minimize_scalar(lambda k: ll(pot(M[tr], k), y[tr]).mean(), bounds=(0.8, 1.3), method="bounded").x
        mix = model.Softmax().fit(model.xmat(F[tr], cols), y[tr])
        print("temporada", s, "k aprendido con football-data anterior: %.3f" % k)
        cur = F[F.season == s]; look = {(r.home, r.away): r for r in cur.itertuples()}
        slates.CACHE = os.path.join(model.HERE, ".cache", d)
        for j in range(1, 90):
            if not os.path.exists(os.path.join(slates.CACHE, f"{j}.html")): continue
            try: sl = slates.parse_result(j)
            except Exception: continue
            for r in sl["rows"]:
                if r["n"] > 14 or "sign" not in r or not r.get("apu") or r.get("sorteado"): continue
                a = np.maximum(np.array(r["apu"], float), 0.5); a /= a.sum(); ak = pot(a[None], k)[0]
                t = SIGN.index(r["sign"]); fd = look.get((MAP.get(r["home"]), MAP.get(r["away"])))
                if fd is not None and (fd.gh, fd.ga) == (r["gh"], r["ga"]):
                    f = {c: getattr(fd, c) for c in model.OWN}
                    def final(p):
                        X = pd.DataFrame([{**f, **model.mkt_features(*p), "div": fd.div}])
                        return mix.predict(model.xmat(X, cols))[0]
                    pf, pfk = final(a), final(ak)
                    g = np.exp(.5 * np.log(pf) + .5 * np.log(ak)); g /= g.sum()
                    fdm = np.array([fd.mH, fd.mD, fd.mA]) if fd.mH == fd.mH else a
                    liga.append((s, t, a, ak, pf, pfk, g, fdm))
                else:
                    resto.append((s, t, a, ak))
    rng = np.random.default_rng(0)
    def tabla(R, nombres, base):
        seas = np.array([r[0] for r in R]); Y = np.array([r[1] for r in R]); lb = ll(np.array([r[2 + base] for r in R]), Y)
        for i, nm in enumerate(nombres):
            P = np.array([r[2 + i] for r in R]); l = ll(P, Y); dd = lb - l
            bs = [dd[rng.integers(0, len(dd), len(dd))].mean() for _ in range(4000)]
            print("  %-34s acierto %.4f  logloss %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  %s" % (nm, (P.argmax(1) == Y).mean(), l.mean(), dd.mean(),
                  np.percentile(bs, 2.5), np.percentile(bs, 97.5), " ".join("%s %+.4f (n=%d)" % (t, dd[seas == t].mean(), (seas == t).sum()) for t in ("2526", "2627"))))
    print("\nPrimera y Segunda (n=%d); mejora frente al final de producción alimentado con APU" % len(liga))
    tabla(liga, ["APU tal cual", "APU^k", "final con APU (producción)", "final con APU^k", "media de final y APU^k", "cuota de cierre football-data"], 2)
    print("\nResto de partidos (n=%d); mejora frente a APU tal cual" % len(resto))
    tabla(resto, ["APU tal cual (producción)", "APU^k"], 0)
    # cambio propuesto entero: final con APU^k en liga + APU^k en el resto, frente a producción
    Y = np.array([r[1] for r in liga] + [r[1] for r in resto])
    A = np.array([r[4] for r in liga] + [r[2] for r in resto]); B = np.array([r[5] for r in liga] + [r[3] for r in resto])
    dd = ll(A, Y) - ll(B, Y); bs = [dd[rng.integers(0, len(dd), len(dd))].mean() for _ in range(4000)]
    print("\nCambio entero (n=%d): producción acierto %.4f logloss %.5f -> con k acierto %.4f logloss %.5f; mejora %+.5f (IC95 %+.5f a %+.5f)"
          % (len(Y), (A.argmax(1) == Y).mean(), ll(A, Y).mean(), (B.argmax(1) == Y).mean(), ll(B, Y).mean(), dd.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    # ¿se pasa de confiado el final con APU^k en los favoritos claros de liga?
    Yl = np.array([r[1] for r in liga])
    for nm, i in (("final con APU", 4), ("final con APU^k", 5)):
        P = np.array([r[i] for r in liga]); c = P.max(1); h = P.argmax(1) == Yl
        print("  " + nm + ": " + "; ".join("favorito %.0f-%.0f%%: previsto %.3f real %.3f (n=%d)" % (a * 100, b * 100, c[(c >= a) & (c < b)].mean(), h[(c >= a) & (c < b)].mean(), ((c >= a) & (c < b)).sum()) for a, b in ((.33, .45), (.45, .6), (.6, .75), (.75, 1.01))))
