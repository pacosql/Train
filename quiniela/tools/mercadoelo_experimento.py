"""Experimento (01-01-2027, rutina id 50): «Elo de mercado». En vez de medir la fuerza de cada
equipo con sus resultados (Elo), medirla con lo que las casas de apuestas opinaron de él en sus
partidos ANTERIORES (cuotas de cierre de football-data). Para el partido siguiente solo tenemos
el % APU de quiniela15 (temprano y redondeado a enteros), así que la pregunta útil es doble:
  A) 5 ligas, 8 últimas temporadas: ¿mejora el modelo propio y el final (propio + cuotas de
     cierre) al añadir la variable `mr` (diferencia de fuerza de mercado + ventaja de campo)?
  B) jornadas reales con APU: ¿corrige `mr` al % APU? Peso aprendido en 2025-26 y medido en
     2026-27 (desvío = mr − log(1/2) del APU calibrado, un solo número que inclina 1 frente a 2).
Fuerza de mercado: d = log(p1/p2) de la cuota de cierre; previsto = campo_liga + R_local −
R_visitante; error = d − previsto; R_local += a·error, R_visitante −= a·error; campo += 0,01·error.
Equipo nuevo en una división: empieza en la media de los 3 peores de esa división. El ritmo `a`
se elige con 2011-12 a 2018-19 (antes del examen). No usa Supabase."""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize_scalar
import slates, model
from build import Q2FD, SIGN
from contraste import EXTRA
MAP = {**Q2FD, **EXTRA}


def market_rating(df, a):
    R = {}; h = {}; last = {}; out = np.full(len(df), np.nan)
    for i, r in enumerate(df.itertuples(index=False)):
        for t in (r.home, r.away):
            if last.get(t) != r.div:
                act = sorted(v for k, v in R.items() if last.get(k) == r.div and k != t)
                if t not in R: R[t] = float(np.mean(act[:3])) if len(act) >= 3 else 0.0
                elif last.get(t) is not None and len(act) >= 3:  # cambia de división: se recoloca respecto a la nueva
                    R[t] = float(np.mean(act[:3])) if model.BASE[r.div] > model.BASE[last[t]] else float(np.mean(act[-3:]))
                last[t] = r.div
        pred = h.get(r.div, 0.35) + R[r.home] - R[r.away]; out[i] = pred
        if not np.isnan(r.mH):
            e = np.log(r.mH / r.mA) - pred
            R[r.home] += a * e; R[r.away] -= a * e; h[r.div] = h.get(r.div, 0.35) + 0.01 * e
    return out


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


def boot(d, rng, n=4000):
    bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(n)]
    return d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    d = np.log(F.mH / F.mA).to_numpy()
    # ritmo elegido antes del examen: el que mejor predice la cuota siguiente en 2011-12 a 2018-19
    pre = ok & F.season.isin(model.SEASONS[6:14]).to_numpy()
    err = {a: np.sqrt(np.nanmean((market_rating(df, a)[pre] - d[pre]) ** 2)) for a in (0.05, 0.1, 0.15, 0.2, 0.3, 0.5)}
    a = min(err, key=err.get); print("error al predecir la cuota siguiente (RMSE de log p1/p2) por ritmo:", {k: round(v, 4) for k, v in err.items()}, "-> a =", a)
    F["mr"] = market_rating(df, a)
    print("correlación mr con la cuota real: %.3f; del Elo propio con la cuota: %.3f" % (np.corrcoef(F.mr[ok], d[ok])[0, 1], np.corrcoef(F.elo[ok], d[ok])[0, 1]))

    # A) 5 ligas, 8 últimas temporadas
    PRUEBA = model.SEASONS[-8:]; V = {"propio": model.OWN, "propio+mr": model.OWN + ["mr"], "solo mr": ["mr"],
                                      "final": model.OWN + model.MKT, "final+mr": model.OWN + model.MKT + ["mr"]}
    P = {k: np.full((len(F), 3), np.nan) for k in V}
    for s in PRUEBA:
        tr = ok & (F.season < s).to_numpy(); te = ok & (F.season == s).to_numpy()
        for k, cols in V.items():
            P[k][te] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
    m = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[m]; P["cuotas"] = F[["mH", "mD", "mA"]].to_numpy(float)
    print("\nA) partidos de prueba: %d" % m.sum())
    for k in ("cuotas", "propio", "solo mr", "propio+mr", "final", "final+mr"):
        print("  %-10s acierto %.4f  logloss %.5f" % (k, (P[k][m].argmax(1) == Y).mean(), ll_each(P[k][m], Y).mean()))
    for nm, ref in (("propio+mr", "propio"), ("final+mr", "final")):
        dd = ll_each(P[ref][m], Y) - ll_each(P[nm][m], Y); se = pd.Series(dd).groupby(F.season[m].to_numpy()).mean()
        print("  mejora de %s sobre %s: %+.5f (IC95 %+.5f a %+.5f); por temporada %s" % ((nm, ref) + boot(dd, rng) + (" ".join("%+.4f" % v for v in se),)))
    dv = F["div"][m].to_numpy(); dd = ll_each(P["final"][m], Y) - ll_each(P["final+mr"][m], Y)
    print("  final+mr por liga: " + "  ".join("%s %+.5f" % (k, dd[dv == k].mean()) for k in model.DIVS))

    # B) jornadas reales: ¿corrige mr al % APU?
    M = F[["mH", "mD", "mA"]].to_numpy(float); cols = model.OWN + model.MKT; R = []
    for s, cdir in (("2526", "q15_2025"), ("2627", "q15")):
        tr = ok & (F.season < s).to_numpy()
        kfd = min(np.arange(0.90, 1.3001, 0.005), key=lambda k: ll_each(M[tr] ** k / (M[tr] ** k).sum(1, keepdims=True), y[tr]).mean())
        mix = model.Softmax().fit(model.xmat(F[tr], cols), y[tr])
        cur = F[F.season == s]; look = {(r.home, r.away): r for r in cur.itertuples()}
        slates.CACHE = os.path.join(model.HERE, ".cache", cdir)
        for j in range(1, 90):
            if not os.path.exists(os.path.join(slates.CACHE, f"{j}.html")): continue
            try: sl = slates.parse_result(j)
            except Exception: continue
            for r in sl["rows"]:
                if r["n"] > 14 or "sign" not in r or not r.get("apu") or r.get("sorteado"): continue
                fd = look.get((MAP.get(r["home"]), MAP.get(r["away"])))
                if fd is None or (fd.gh, fd.ga) != (r["gh"], r["ga"]): continue
                ap = np.maximum(np.array(r["apu"], float), 0.5) ** kfd; ap /= ap.sum()
                X = pd.DataFrame([{**{c: getattr(fd, c) for c in model.OWN}, **model.mkt_features(*ap), "div": fd.div}])
                p = mix.predict(model.xmat(X, cols))[0]
                R.append(dict(s=s, t=SIGN.index(r["sign"]), p=p, ap=ap, desv=fd.mr - np.log(ap[0] / ap[2]),
                              cierre=np.array([fd.mH, fd.mD, fd.mA]), div=fd.div))
    s = np.array([r["s"] for r in R]); t = np.array([r["t"] for r in R]); Pp = np.array([r["p"] for r in R])
    dv = np.array([r["desv"] for r in R]); C = np.array([r["cierre"] for r in R]); A = np.array([r["ap"] for r in R]); lg = np.array([r["div"] for r in R])
    def corr(w, m):
        Z = np.log(Pp[m]) + w * dv[m][:, None] * np.array([0.5, 0.0, -0.5]); Q = np.exp(Z - Z.max(1, keepdims=True)); return Q / Q.sum(1, keepdims=True)
    tr, te = s == "2526", s == "2627"
    print("\nB) partidos de liga de jornadas reales con APU: 2025-26 %d, 2026-27 %d" % (tr.sum(), te.sum()))
    print("  desvío mr − APU: media %+.3f, desviación típica %.3f" % (dv.mean(), dv.std()))
    for nm, m in (("2025-26", tr), ("2026-27", te)):
        print("  %s: APU calibrado %.5f, final de producción %.5f (acierto %.4f), cuota de cierre %.5f" % (nm, ll_each(A[m], t[m]).mean(), ll_each(Pp[m], t[m]).mean(), (Pp[m].argmax(1) == t[m]).mean(), ll_each(C[m], t[m]).mean()))
    w = minimize_scalar(lambda w: ll_each(corr(w, tr), t[tr]).mean(), bounds=(-2, 2), method="bounded").x
    print("  peso aprendido en 2025-26: %+.3f" % w)
    Q = corr(w, te); dd = ll_each(Pp[te], t[te]) - ll_each(Q, t[te])
    print("  medido en 2026-27: logloss %.5f -> %.5f, mejora %+.5f (IC95 %+.5f a %+.5f); acierto %.4f -> %.4f" % ((ll_each(Pp[te], t[te]).mean(), ll_each(Q, t[te]).mean()) + boot(dd, rng) + ((Pp[te].argmax(1) == t[te]).mean(), (Q.argmax(1) == t[te]).mean())))
    print("  por liga (2026-27): " + "  ".join("%s %+.5f (n=%d)" % (k, dd[lg[te] == k].mean(), (lg[te] == k).sum()) for k in ("SP1", "SP2")))
    w2 = minimize_scalar(lambda w: ll_each(corr(w, te), t[te]).mean(), bounds=(-2, 2), method="bounded").x
    Q = corr(w2, tr); dd = ll_each(Pp[tr], t[tr]) - ll_each(Q, t[tr])
    print("  al revés (no es validación temporal): peso aprendido en 2026-27 %+.3f, en 2025-26 mejora %+.5f (IC95 %+.5f a %+.5f)" % ((w2,) + boot(dd, rng)))
    print("  curva en 2026-27 por peso: " + "  ".join("%+.1f %+.5f" % (ww, (ll_each(Pp[te], t[te]) - ll_each(corr(ww, te), t[te])).mean()) for ww in (-0.4, -0.2, 0.1, 0.2, 0.3, 0.5, 0.8)))
    # ¿predice mr hacia dónde se mueve la cuota entre el APU y el cierre?
    mov = np.log(C[:, 0] / C[:, 2]) - np.log(A[:, 0] / A[:, 2])
    print("  ¿el desvío anticipa el movimiento APU -> cierre? correlación %.3f (pendiente %.3f)" % (np.corrcoef(dv, mov)[0, 1], np.polyfit(dv, mov, 1)[0]))


if __name__ == "__main__":
    main()
