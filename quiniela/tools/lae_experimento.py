"""Experimento (30-12-2026, 18ª pasada): ¿añade algo el % de apostantes (LAE) a lo que
ya usa la app para la próxima jornada? Base = producción: final alimentado con APU^k en
Primera y Segunda, APU^k en el resto. Corrección log-lineal p ∝ base^(1-w) · LAE^w (1 número)
o base^a · LAE^b (2 números), aprendida SOLO con las jornadas de 2025-26 y medida en las de
2026-27 (las páginas de 2024-25 no traen APU). k se aprende con football-data anterior."""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize_scalar, minimize
import slates, model
from build import Q2FD, SIGN
from contraste import EXTRA
from calibracion_apu import pot, ll
MAP = {**Q2FD, **EXTRA}


def pool(B, L, a, b):
    Z = a * np.log(B) + b * np.log(L); Z -= Z.max(1, keepdims=True); P = np.exp(Z); return P / P.sum(1, keepdims=True)


if __name__ == "__main__":
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); okm = F.mH.notna().to_numpy()
    M = F[["mH", "mD", "mA"]].to_numpy(float); cols = model.OWN + model.MKT
    R = []
    for s, d in (("2526", "q15_2025"), ("2627", "q15")):
        tr = okm & (F.season < s).to_numpy()
        k = minimize_scalar(lambda k: ll(pot(M[tr], k), y[tr]).mean(), bounds=(0.8, 1.3), method="bounded").x
        mix = model.Softmax().fit(model.xmat(F[tr], cols), y[tr])
        cur = F[F.season == s]; look = {(r.home, r.away): r for r in cur.itertuples()}
        slates.CACHE = os.path.join(model.HERE, ".cache", d)
        for j in range(1, 90):
            if not os.path.exists(os.path.join(slates.CACHE, f"{j}.html")): continue
            try: sl = slates.parse_result(j)
            except Exception: continue
            for r in sl["rows"]:
                if r["n"] > 14 or "sign" not in r or not r.get("apu") or not r.get("lae") or r.get("sorteado"): continue
                a = np.maximum(np.array(r["apu"], float), 0.5); a /= a.sum(); ak = pot(a[None], k)[0]
                lae = np.maximum(np.array(r["lae"], float), 1.0); lae /= lae.sum()
                t = SIGN.index(r["sign"]); fd = look.get((MAP.get(r["home"]), MAP.get(r["away"])))
                if fd is not None and (fd.gh, fd.ga) == (r["gh"], r["ga"]):
                    X = pd.DataFrame([{**{c: getattr(fd, c) for c in model.OWN}, **model.mkt_features(*ak), "div": fd.div}])
                    base = mix.predict(model.xmat(X, cols))[0]; lg = 1
                else:
                    base = ak; lg = 0
                R.append((s, j, lg, t, base, lae, a))
    S = np.array([r[0] for r in R]); LG = np.array([r[2] for r in R]); Y = np.array([r[3] for r in R])
    B = np.array([r[4] for r in R]); L = np.array([r[5] for r in R]); A = np.array([r[6] for r in R])
    tr, te = S == "2526", S == "2627"
    print("partidos con APU y LAE: %d (2025-26 %d, 2026-27 %d); de liga %d" % (len(Y), tr.sum(), te.sum(), LG.sum()))
    rng = np.random.default_rng(0)
    def fila(nm, P, m):
        lb, l = ll(B[m], Y[m]), ll(P[m], Y[m]); dd = lb - l
        bs = [dd[rng.integers(0, len(dd), len(dd))].mean() for _ in range(4000)]
        print("  %-40s n=%d acierto %.4f (base %.4f) logloss %.5f (base %.5f) mejora %+.5f (IC95 %+.5f a %+.5f)" % (
            nm, m.sum(), (P[m].argmax(1) == Y[m]).mean(), (B[m].argmax(1) == Y[m]).mean(), l.mean(), lb.mean(), dd.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    print("LAE solo: logloss 2025-26 %.5f, 2026-27 %.5f; APU tal cual %.5f / %.5f" % (ll(L[tr], Y[tr]).mean(), ll(L[te], Y[te]).mean(), ll(A[tr], Y[tr]).mean(), ll(A[te], Y[te]).mean()))
    f1 = lambda m: minimize_scalar(lambda w: ll(pool(B[m], L[m], 1 - w, w), Y[m]).mean(), bounds=(-0.5, 1), method="bounded").x
    f2 = lambda m: minimize(lambda v: ll(pool(B[m], L[m], v[0], v[1]), Y[m]).mean(), [1, 0], method="Nelder-Mead").x
    w = f1(tr); ab = f2(tr)
    print("\nAprendido con 2025-26: w = %.3f ; (a, b) = (%.3f, %.3f). Medido en 2026-27:" % (w, ab[0], ab[1]))
    P1 = pool(B, L, 1 - w, w); P2 = pool(B, L, ab[0], ab[1])
    for nm, m in (("todos", te), ("liga", te & (LG == 1)), ("resto", te & (LG == 0))):
        fila("1 número, " + nm, P1, m); fila("2 números, " + nm, P2, m)
    for wf in (0.05, 0.10, 0.20):
        fila("w fijo %.2f, 2026-27" % wf, pool(B, L, 1 - wf, wf), te)
    print("\nSolo informativo (no es validación): w óptimo en 2026-27 = %.3f, en todo = %.3f, liga %.3f, resto %.3f; al revés (aprende 2026-27, mide 2025-26):" % (f1(te), f1(tr | te), f1(LG == 1), f1(LG == 0)))
    fila("1 número, al revés", pool(B, L, 1 - f1(te), f1(te)), tr)
    # lectura directa: signos donde la gente y la base discrepan
    d = (L - B).ravel(); yy = (np.arange(3)[None] == Y[:, None]).ravel(); bb = B.ravel(); l_ = L.ravel()
    for lo, hi in ((-1, -.10), (-.10, -.04), (-.04, .04), (.04, .10), (.10, 1)):
        g = (d >= lo) & (d < hi)
        print("  gente − base %+.2f..%+.2f: n=%d base %.3f gente %.3f REAL %.3f (±%.3f)" % (lo, hi, g.sum(), bb[g].mean(), l_[g].mean(), yy[g].mean(), 1.96 * yy[g].std() / np.sqrt(g.sum())))
