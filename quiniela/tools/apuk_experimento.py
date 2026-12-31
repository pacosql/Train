"""Experimento (31-12-2026, 25ª pasada): aprender la calibración del % APU de quiniela15
directamente con las jornadas reales de la temporada anterior (2025-26) y medirla en las de
2026-27, en vez de tomar el exponente k de las cuotas de cierre de football-data (1,10, que es
lo que hay en producción). Variantes: (a) un k único, (b) un k para liga y otro para el resto
de partidos, (c) k + desplazamiento de la X y del 2 (3 números). Base = producción: final
alimentado con APU^1,10 en Primera y Segunda y APU^1,10 en el resto."""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize
import slates, model
from build import Q2FD, SIGN
from contraste import EXTRA
MAP = {**Q2FD, **EXTRA}
KS = np.round(np.arange(0.90, 1.6001, 0.01), 2)


def cal(a, k, bx=0.0, b2=0.0):
    z = k * np.log(np.maximum(a, 0.005)) + np.array([0.0, bx, b2]); q = np.exp(z - z.max()); return q / q.sum()


def carga():
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); okm = F.mH.notna().to_numpy()
    M = F[["mH", "mD", "mA"]].to_numpy(float); cols = model.OWN + model.MKT; R = []
    for s, d in (("2526", "q15_2025"), ("2627", "q15")):
        tr = okm & (F.season < s).to_numpy()
        kfd = min(np.arange(0.90, 1.3001, 0.005), key=lambda k: -np.log((M[tr] ** k / (M[tr] ** k).sum(1, keepdims=True))[np.arange(tr.sum()), y[tr]]).mean())
        mix = model.Softmax().fit(model.xmat(F[tr], cols), y[tr])
        cur = F[F.season == s]; look = {(r.home, r.away): r for r in cur.itertuples()}
        slates.CACHE = os.path.join(model.HERE, ".cache", d)
        for j in range(1, 90):
            if not os.path.exists(os.path.join(slates.CACHE, f"{j}.html")): continue
            try: sl = slates.parse_result(j)
            except Exception: continue
            for r in sl["rows"]:
                if r["n"] > 14 or "sign" not in r or not r.get("apu") or r.get("sorteado"): continue
                a = np.maximum(np.array(r["apu"], float), 0.5); a /= a.sum()
                t = SIGN.index(r["sign"]); fd = look.get((MAP.get(r["home"]), MAP.get(r["away"])))
                f = None
                if fd is not None and (fd.gh, fd.ga) == (r["gh"], r["ga"]):
                    f = ({c: getattr(fd, c) for c in model.OWN}, fd.div)
                R.append(dict(s=s, j=j, t=t, a=a, f=f, mix=mix, kfd=float(kfd)))
    return R, cols


def main():
    R, cols = carga()
    def pred(r, k, bx=0.0, b2=0.0):
        p = cal(r["a"], k, bx, b2)
        if r["f"] is None: return p
        X = pd.DataFrame([{**r["f"][0], **model.mkt_features(*p), "div": r["f"][1]}])
        return r["mix"].predict(model.xmat(X, cols))[0]
    # tabla de log loss por k para cada partido (rejilla), para aprender y medir rápido
    L = np.array([[-np.log(pred(r, k)[r["t"]]) for k in KS] for r in R])
    A = np.array([[pred(r, k).argmax() == r["t"] for k in KS] for r in R])
    s = np.array([r["s"] for r in R]); lg = np.array([r["f"] is not None for r in R])
    tr, te = s == "2526", s == "2627"
    ib = int(np.argmin(np.abs(KS - 1.10)))
    print("entrenamiento 2025-26: %d partidos (%d liga, %d resto); prueba 2026-27: %d (%d liga, %d resto)" % (tr.sum(), (tr & lg).sum(), (tr & ~lg).sum(), te.sum(), (te & lg).sum(), (te & ~lg).sum()))
    rng = np.random.default_rng(0)
    def informe(nm, lnew, anew, m):
        dd = L[m, ib] - lnew; bs = [dd[rng.integers(0, len(dd), len(dd))].mean() for _ in range(4000)]
        print("  %-40s n=%d acierto %.4f -> %.4f  logloss %.5f -> %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % (nm, m.sum(), A[m, ib].mean(), anew.mean(), L[m, ib].mean(), lnew.mean(), dd.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    # (a) k único aprendido con APU 2025-26
    ia = int(L[tr].mean(0).argmin()); print("(a) k único aprendido en 2025-26: %.2f" % KS[ia])
    informe("k único, todo", L[te, ia], A[te, ia], te); informe("k único, liga", L[te & lg, ia], A[te & lg, ia], te & lg); informe("k único, resto", L[te & ~lg, ia], A[te & ~lg, ia], te & ~lg)
    # (b) k por grupo
    il = int(L[tr & lg].mean(0).argmin()); ir = int(L[tr & ~lg].mean(0).argmin()); print("(b) k liga %.2f, k resto %.2f" % (KS[il], KS[ir]))
    lnew = np.where(lg, L[:, il], L[:, ir]); anew = np.where(lg, A[:, il], A[:, ir])
    informe("k por grupo, todo", lnew[te], anew[te], te); informe("k por grupo, liga", lnew[te & lg], anew[te & lg], te & lg); informe("k por grupo, resto", lnew[te & ~lg], anew[te & ~lg], te & ~lg)
    # (c) k + desplazamientos de X y 2 (aprendidos sobre el APU calibrado tal cual, en todo 2025-26)
    Rtr = [r for r, m in zip(R, tr) if m]
    def obj(w): return np.mean([-np.log(cal(r["a"], *w)[r["t"]]) for r in Rtr]) + 0.5 * (w[1] ** 2 + w[2] ** 2) * 0
    w = minimize(obj, [1.1, 0, 0], method="Nelder-Mead").x; print("(c) k %.3f, desplazamiento X %+.3f, 2 %+.3f" % tuple(w))
    P = np.array([pred(r, *w) for r in R]); t = np.array([r["t"] for r in R]); lc = -np.log(P[np.arange(len(t)), t]); ac = P.argmax(1) == t
    informe("k + X + 2, todo", lc[te], ac[te], te); informe("k + X + 2, liga", lc[te & lg], ac[te & lg], te & lg); informe("k + X + 2, resto", lc[te & ~lg], ac[te & ~lg], te & ~lg)
    # curva entera en la prueba y al revés (aprende 2026-27, mide 2025-26: no es validación temporal)
    print("curva en 2026-27 (mejora frente a k=1,10): " + "  ".join("%.2f %+.4f" % (KS[i], (L[te, ib] - L[te, i]).mean()) for i in range(0, len(KS), 5)))
    print("curva en 2025-26 (mejora frente a k=1,10): " + "  ".join("%.2f %+.4f" % (KS[i], (L[tr, ib] - L[tr, i]).mean()) for i in range(0, len(KS), 5)))
    iz = int(L[te].mean(0).argmin()); print("al revés: k aprendido en 2026-27 = %.2f" % KS[iz]); informe("al revés, 2025-26", L[tr, iz], A[tr, iz], tr)
    # calibración de los favoritos en la prueba con el k único
    for nm, i in (("k=1,10", ib), ("k aprendido", ia)):
        P = np.array([pred(r, KS[i]) for r, m in zip(R, te) if m]); tt = t[te]; c = P.max(1); h = P.argmax(1) == tt
        print("  " + nm + ": " + "; ".join("favorito %.0f-%.0f%%: previsto %.3f real %.3f (n=%d)" % (a * 100, b * 100, c[(c >= a) & (c < b)].mean(), h[(c >= a) & (c < b)].mean(), ((c >= a) & (c < b)).sum()) for a, b in ((.33, .45), (.45, .6), (.6, .75), (.75, 1.01))))


if __name__ == "__main__":
    main()


def pasos():
    """Paso pequeño: ¿es significativa la pendiente en k=1,10? Y la regla prudente: media del k de
    football-data (1,10) y el aprendido con el APU de 2025-26."""
    R, cols = carga()
    def pred(r, k):
        p = cal(r["a"], k)
        if r["f"] is None: return p
        X = pd.DataFrame([{**r["f"][0], **model.mkt_features(*p), "div": r["f"][1]}])
        return r["mix"].predict(model.xmat(X, cols))[0]
    s = np.array([r["s"] for r in R]); rng = np.random.default_rng(1)
    for k in (1.15, 1.18, 1.20, 1.26):
        d = np.array([np.log(pred(r, k)[r["t"]]) - np.log(pred(r, 1.10)[r["t"]]) for r in R])
        ac = np.mean([pred(r, k).argmax() == r["t"] for r in R]) - np.mean([pred(r, 1.10).argmax() == r["t"] for r in R])
        out = []
        for nm, m in (("2025-26", s == "2526"), ("2026-27", s == "2627"), ("las dos", s != "")):
            x = d[m]; bs = [x[rng.integers(0, len(x), len(x))].mean() for _ in range(4000)]
            out.append("%s %+.5f (IC95 %+.5f a %+.5f)" % (nm, x.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
        print("k=%.2f frente a 1,10: %s; cambio de acierto %+.4f" % (k, "; ".join(out), ac))
