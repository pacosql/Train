"""Experimento (01-01-2027, rutina id 52): ¿dicen algo los OTROS MERCADOS de apuestas que la cuota
media del 1X2 no diga ya? football-data trae, además de la cuota media (la que usa el modelo):
  a) hándicap asiático: la línea (AHh / BbAHh) y sus cuotas medias;
  b) Pinnacle (PSH/PSD/PSA, 2012-13 a 2025-26), la casa «afilada»;
  c) Betfair Exchange (BFEH/BFED/BFEA, desde 2024-25), mercado entre apostantes;
  d) más/menos de 2,5 goles (cuota media).
Todas son cuotas de antes del partido (no las de cierre), igual que la cuota media del modelo.
Método: la predicción base es el modelo final de producción (validación temporal). Encima se
aprende, SOLO con temporadas anteriores, una corrección de uno o dos pesos: la variable empuja
el 1 frente al 2 (peso a) o el empate frente al resto (peso b). Se mide la ganancia de log loss
en las temporadas de examen (las 8 últimas que tengan el dato y al menos 2 temporadas previas
con él). No usa Supabase."""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize
import model
from entreno_experimento import predecir, ll_each, boot


def extra():
    """Columnas de otros mercados, en el mismo orden que model.load()."""
    fr = []
    for s in model.SEASONS:
        for d in model.DIVS:
            p = os.path.join(model.FD, f"{d}_{s}.csv")
            if not os.path.exists(p): continue
            x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip").dropna(subset=["HomeTeam", "AwayTeam", "FTR", "Date"])
            n = lambda *cs: next((pd.to_numeric(x[c], errors="coerce") for c in cs if c in x), pd.Series(np.nan, index=x.index))
            o = pd.DataFrame({"div": d, "season": s, "home": x.HomeTeam.str.strip(), "away": x.AwayTeam.str.strip(),
                              "date": pd.to_datetime(x.Date, dayfirst=True, format="mixed"),
                              "ahl": n("AHh", "BbAHh"), "ahh": n("AvgAHH", "BbAvAHH"), "aha": n("AvgAHA", "BbAvAHA"),
                              "psH": n("PSH"), "psD": n("PSD"), "psA": n("PSA"),
                              "bfH": n("BFEH"), "bfD": n("BFED"), "bfA": n("BFEA"),
                              "ov": n("Avg>2.5", "BbAv>2.5"), "un": n("Avg<2.5", "BbAv<2.5")})
            fr.append(o)
    return pd.concat(fr, ignore_index=True).sort_values(["date", "div", "home"]).reset_index(drop=True)


def corrige(P, f12, fx, w):
    L = np.log(P).copy()
    L[:, 0] += w[0] * f12; L[:, 2] -= w[0] * f12; L[:, 1] += w[1] * fx
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def aprende(P, y, f12, fx):
    return minimize(lambda w: ll_each(corrige(P, f12, fx, w), y).mean() + 1e-4 * (w ** 2).sum(), np.zeros(2), method="BFGS").x


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df); E = extra()
    assert (E[["home", "away"]].values == F[["home", "away"]].values).all()
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    idx = {s: i for i, s in enumerate(model.SEASONS)}; si = F.season.map(idx).to_numpy()
    # base: final de producción, validación temporal, desde 2012-13 (para tener donde aprender la corrección)
    TEMPS = model.SEASONS[7:]
    base = predecir(F, y, ok, model.OWN + model.MKT, TEMPS)
    l12 = np.log(F.mH / F.mA).to_numpy(float); lx = np.log(F.mD / (1 - F.mD)).to_numpy(float)

    def sin_margen(a, b, c=None):
        inv = [1 / a, 1 / b] + ([1 / c] if c is not None else []); t = sum(inv); return [(i / t).to_numpy(float) for i in inv]

    V = {}
    # a) hándicap asiático: lo que la línea se aparta de la que «toca» por la cuota 1X2 (residuo, aprendido con el pasado)
    pah = sin_margen(E.ahh, E.aha)[0]
    V["hándicap: línea (residuo)"] = ("res", -E.ahl.to_numpy(float), None)
    V["hándicap: línea + su cuota (residuo)"] = ("res", -E.ahl.to_numpy(float) + 1.0 * (pah - 0.5), None)
    # b) Pinnacle y c) Betfair: diferencia con la cuota media, en 1 frente a 2 y en el empate
    for nom, (h, d_, a) in (("Pinnacle − media", (E.psH, E.psD, E.psA)), ("Betfair Exchange − media", (E.bfH, E.bfD, E.bfA))):
        q = sin_margen(h, d_, a)
        V[nom] = ("dir", np.log(q[0] / q[2]) - l12, np.log(q[1] / (1 - q[1])) - lx)
    # d) más de 2,5 goles: sobre el empate (residuo frente a la cuota del empate)
    pov = sin_margen(E.ov, E.un)[0]
    V["más de 2,5 goles (sobre el empate)"] = ("resx", None, np.log(pov / (1 - pov)))

    print("base = modelo final de producción; ganancia = log loss base − log loss corregido (positivo = mejora)\n")
    for nom, (tipo, f12, fx) in V.items():
        f = f12 if f12 is not None else fx
        tiene = ok & np.isfinite(f) & np.isfinite(base[:, 0])
        temps = [s for s in TEMPS if tiene[si == idx[s]].mean() > 0.8]
        examen = temps[2:][-8:]
        if not examen: print(nom, ": sin temporadas suficientes"); continue
        Q = base.copy(); usados = np.zeros(len(F), bool); pesos = []
        for s in examen:
            tr = tiene & (si < idx[s]) & (si >= idx[temps[0]]); te = tiene & (si == idx[s])
            a12 = np.zeros(len(F)); ax = np.zeros(len(F))
            if tipo == "res":    # residuo de la variable frente a la cuota 1X2, ajustado solo con el pasado
                Z = np.column_stack([l12, l12 ** 3, np.ones(len(F))]); c = np.linalg.lstsq(Z[tr], f12[tr], rcond=None)[0]
                r = f12 - Z @ c; a12 = r / r[tr].std()
            elif tipo == "resx":
                Z = np.column_stack([lx, l12 ** 2, np.ones(len(F))]); c = np.linalg.lstsq(Z[tr], fx[tr], rcond=None)[0]
                r = fx - Z @ c; ax = r / r[tr].std()
            else:
                a12 = f12 / f12[tr].std(); ax = fx / fx[tr].std()
            w = aprende(base[tr], y[tr], a12[tr], ax[tr]); pesos.append(w)
            Q[te] = corrige(base[te], a12[te], ax[te], w); usados |= te
        Y = y[usados]; d = ll_each(base[usados], Y) - ll_each(Q[usados], Y)
        se = pd.Series(d).groupby(F.season[usados].to_numpy()).mean()
        esp = usados & F["div"].isin(["SP1", "SP2"]).to_numpy(); de = ll_each(base[esp], y[esp]) - ll_each(Q[esp], y[esp])
        pw = np.array(pesos)
        print("%s\n  examen %s a %s, %d partidos: base %.4f / %.5f -> %.4f / %.5f; ganancia %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de %d"
              % ((nom, examen[0], examen[-1], usados.sum(), (base[usados].argmax(1) == Y).mean(), ll_each(base[usados], Y).mean(),
                  (Q[usados].argmax(1) == Y).mean(), ll_each(Q[usados], Y).mean()) + boot(d, rng) + ((se > 0).sum(), len(se))))
        print("  solo Primera y Segunda (%d): ganancia %+.5f (IC95 %+.5f a %+.5f); peso 1-2 medio %+.4f (signo igual en %d de %d), peso X medio %+.4f"
              % ((esp.sum(),) + boot(de, rng) + (pw[:, 0].mean(), (np.sign(pw[:, 0]) == np.sign(pw[:, 0].mean())).sum(), len(pw), pw[:, 1].mean())))


if __name__ == "__main__":
    main()
