"""Experimento (02-01-2027, rutina id 84): DESACUERDO ENTRE CASAS de apuestas.
football-data trae, además de la cuota media del 1X2 (la que usa el modelo), la cuota MÁXIMA
entre todas las casas (MaxH/MaxD/MaxA; BbMx* hasta 2018-19). Cuando la máxima de un signo se
aleja mucho de la media, alguna casa ve ese signo menos probable que las demás. Pregunta:
¿ese desacuerdo dice algo que la cuota media no diga ya?
  d_signo = log(cuota máxima / cuota media) de cada signo (siempre >= 0)
Declarado antes de mirar los números:
  principal   (d_1 − d_2) empuja el 1 frente al 2, y d_X (centrada) empuja el empate
  total       d_1 + d_X + d_2 (centrada) empuja el empate: ¿más empates cuando no hay acuerdo?
  favorito    el desacuerdo total (centrado) estira o encoge al favorito de la cuota
Método de otrosmercados_experimento.py: base = modelo final de producción en validación
temporal; los pesos se aprenden solo con temporadas anteriores; examen en las 8 últimas.
Todas son cuotas de antes del partido. No usa Supabase.
Límite: el número de casas que entran en la máxima cambia con los años (más casas, máxima más
alta); por eso las variables se centran con la media de entrenamiento y la principal es una
diferencia entre signos del mismo partido."""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
from entreno_experimento import predecir, ll_each, boot
from otrosmercados_experimento import corrige, aprende


def extra():
    fr = []
    for s in model.SEASONS:
        for d in model.DIVS:
            p = os.path.join(model.FD, f"{d}_{s}.csv")
            if not os.path.exists(p): continue
            x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip").dropna(subset=["HomeTeam", "AwayTeam", "FTR", "Date"])
            n = lambda *cs: next((pd.to_numeric(x[c], errors="coerce") for c in cs if c in x), pd.Series(np.nan, index=x.index))
            o = pd.DataFrame({"div": d, "season": s, "home": x.HomeTeam.str.strip(), "away": x.AwayTeam.str.strip(),
                              "date": pd.to_datetime(x.Date, dayfirst=True, format="mixed")})
            for k in "HDA":
                o["mx" + k] = n("Max" + k, "BbMx" + k).to_numpy(); o["av" + k] = n("Avg" + k, "BbAv" + k).to_numpy()
            fr.append(o)
    return pd.concat(fr, ignore_index=True).sort_values(["date", "div", "home"]).reset_index(drop=True)


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df); E = extra()
    assert (E[["home", "away"]].values == F[["home", "away"]].values).all()
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    idx = {s: i for i, s in enumerate(model.SEASONS)}; si = F.season.map(idx).to_numpy()
    TEMPS = model.SEASONS[7:]
    base = predecir(F, y, ok, model.OWN + model.MKT, TEMPS)
    d = {}
    for k in "HDA":
        v = np.array(np.log(E["mx" + k] / E["av" + k]), dtype=float)
        v[~np.isfinite(v) | (v < 0) | (v > 1)] = np.nan; d[k] = v
    dato = np.isfinite(d["H"]) & np.isfinite(d["D"]) & np.isfinite(d["A"])
    tot = d["H"] + d["D"] + d["A"]; fav = np.sign((F.mH - F.mA).to_numpy(float))
    print("partidos con cuota máxima y media: %d de %d; desacuerdo medio por temporada (d_1+d_X+d_2):" % (dato.sum(), len(F)))
    print("  " + "  ".join("%s %.3f" % (s, np.nanmean(tot[dato & (F.season == s).to_numpy()])) for s in model.SEASONS if (dato & (F.season == s).to_numpy()).any()))
    tiene = ok & np.isfinite(base[:, 0]) & dato
    cont = [s for s in TEMPS if (tiene & (si == idx[s])).sum() > 200]; examen = cont[2:][-8:]
    esp = F["div"].isin(["SP1", "SP2"]).to_numpy()
    VAR = {"principal: (d_1 − d_2) sobre 1 frente a 2 y d_X sobre el empate": ("p",),
           "total: desacuerdo total sobre el empate": ("t",),
           "favorito: desacuerdo total estira o encoge al favorito": ("f",)}
    print("examen:", examen, "\nbase = modelo final de producción; ganancia = log loss base − corregido (positivo = mejora)\n")
    for nom, (k,) in VAR.items():
        Q = base.copy(); us = np.zeros(len(F), bool); pesos = []
        for s in examen:
            tr = tiene & (si < idx[s]) & (si >= idx[cont[0]]); te = tiene & (si == idx[s])
            z = np.zeros(len(F))
            if k == "p": f12 = d["H"] - d["A"]; fx = d["D"] - d["D"][tr].mean()
            elif k == "t": f12 = z; fx = tot - tot[tr].mean()
            else: f12 = (tot - tot[tr].mean()) * fav; fx = z
            f12 = np.nan_to_num(f12); fx = np.nan_to_num(fx)
            w = aprende(base[tr], y[tr], f12[tr], fx[tr]); pesos.append(w)
            Q[te] = corrige(base[te], f12[te], fx[te], w); us |= te
        dd = ll_each(base[us], y[us]) - ll_each(Q[us], y[us]); se = pd.Series(dd).groupby(F.season[us].to_numpy()).mean()
        pw = np.array(pesos); e = us & esp; de = ll_each(base[e], y[e]) - ll_each(Q[e], y[e])
        print("%s\n  %d partidos: %.4f / %.5f -> %.4f / %.5f; ganancia %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de %d"
              % ((nom, us.sum(), (base[us].argmax(1) == y[us]).mean(), ll_each(base[us], y[us]).mean(),
                  (Q[us].argmax(1) == y[us]).mean(), ll_each(Q[us], y[us]).mean()) + boot(dd, rng) + ((se > 0).sum(), len(se))))
        print("  por temporada: " + " ".join("%+.4f" % v for v in se))
        print("  Primera y Segunda (%d): ganancia %+.5f (IC95 %+.5f a %+.5f); peso 1-2 medio %+.3f (mismo signo %d de %d), peso empate medio %+.3f (mismo signo %d de %d)"
              % ((e.sum(),) + boot(de, rng) + (pw[:, 0].mean(), (np.sign(pw[:, 0]) == np.sign(pw[:, 0].mean())).sum(), len(pw),
                                                pw[:, 1].mean(), (np.sign(pw[:, 1]) == np.sign(pw[:, 1].mean())).sum(), len(pw))))


if __name__ == "__main__":
    main()
