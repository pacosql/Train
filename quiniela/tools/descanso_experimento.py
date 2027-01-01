"""Experimento (01-01-2027, rutina id 54): ¿dice algo el MARCADOR AL DESCANSO de los partidos anteriores?
football-data trae el resultado al descanso (HTHG/HTAG) y hasta ahora no se había usado. Pregunta:
los equipos que rinden mejor en las segundas partes que en las primeras (fondo físico, banquillo,
remontadas), o que llegan mucho empatados al descanso, ¿ganan o empatan más de lo que dice el
modelo final? Variables por equipo = media móvil exponencial (alfa 0,1, solo partidos anteriores)
de: diferencia de goles de la 1.ª parte, de la 2.ª parte, 2.ª − 1.ª, puntos ganados tras el
descanso (puntos finales − puntos que tendría con el marcador del descanso) y partidos empatados
al descanso. Las cuatro primeras entran como local − visitante y empujan el 1 frente al 2; la
última entra como suma de los dos equipos y empuja la X.
Método de paron_experimento.py: base = modelo final de producción en validación temporal; los
pesos se aprenden solo con temporadas anteriores; examen en las 8 últimas. No usa Supabase."""
import os, warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
import model
from entreno_experimento import predecir, ll_each, boot
from otrosmercados_experimento import corrige, aprende

ALFA = 0.1


def descanso():
    """Goles al descanso, en el mismo orden que model.load()."""
    fr = []
    for s in model.SEASONS:
        for d in model.DIVS:
            p = os.path.join(model.FD, f"{d}_{s}.csv")
            if not os.path.exists(p): continue
            x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip").dropna(subset=["HomeTeam", "AwayTeam", "FTR", "Date"])
            n = lambda c: pd.to_numeric(x[c], errors="coerce") if c in x else pd.Series(np.nan, index=x.index)
            fr.append(pd.DataFrame({"div": d, "season": s, "home": x.HomeTeam.str.strip(), "away": x.AwayTeam.str.strip(),
                                    "date": pd.to_datetime(x.Date, dayfirst=True, format="mixed"),
                                    "hh": n("HTHG"), "ha": n("HTAG")}))
    return pd.concat(fr, ignore_index=True).sort_values(["date", "div", "home"]).reset_index(drop=True)


def pts(a, b):
    return 3.0 if a > b else (1.0 if a == b else 0.0)


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df); E = descanso()
    assert (E[["home", "away"]].values == F[["home", "away"]].values).all()
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    idx = {s: i for i, s in enumerate(model.SEASONS)}; si = F.season.map(idx).to_numpy()
    TEMPS = model.SEASONS[7:]
    base = predecir(F, y, ok, model.OWN + model.MKT, TEMPS)
    print("partidos con marcador al descanso: %d de %d" % (E.hh.notna().sum(), len(E)))

    K = ["g1", "g2", "dif", "rem", "emp"]
    st = defaultdict(lambda: dict.fromkeys(K, 0.0)); nj = defaultdict(int)
    H = {k: np.zeros(len(F)) for k in K}; A = {k: np.zeros(len(F)) for k in K}; visto = np.zeros(len(F))
    for i, (h, a, gh, ga, hh, ha) in enumerate(zip(F.home, F.away, df.gh, df.ga, E.hh, E.ha)):
        for k in K: H[k][i] = st[h][k]; A[k][i] = st[a][k]
        visto[i] = min(nj[h], nj[a])
        if np.isnan(hh) or np.isnan(ha): continue
        for t, f1, c1, f, c in ((h, hh, ha, gh, ga), (a, ha, hh, ga, gh)):
            g1 = f1 - c1; g2 = (f - c) - g1
            o = {"g1": g1, "g2": g2, "dif": g2 - g1, "rem": pts(f, c) - pts(f1, c1), "emp": float(f1 == c1)}
            for k in K: st[t][k] += ALFA * (o[k] - st[t][k])
            nj[t] += 1
    calent = visto >= 10     # la media necesita unos partidos para significar algo
    V = {"dif. de goles de la 1.ª parte (local − visitante)": (H["g1"] - A["g1"], 0),
         "dif. de goles de la 2.ª parte (local − visitante)": (H["g2"] - A["g2"], 0),
         "2.ª parte − 1.ª parte (local − visitante)": (H["dif"] - A["dif"], 0),
         "puntos ganados tras el descanso (local − visitante)": (H["rem"] - A["rem"], 0),
         "partidos empatados al descanso (suma de los dos, sobre la X)": (H["emp"] + A["emp"] - 0.8, 1)}
    esp = F["div"].isin(["SP1", "SP2"]).to_numpy()
    print("base = modelo final de producción; ganancia = log loss base − corregido (positivo = mejora)\n")
    for nom, (v, esx) in V.items():
        v = np.where(calent, v, 0.0)
        tiene = ok & np.isfinite(base[:, 0]); examen = TEMPS[2:][-8:]
        Q = base.copy(); us = np.zeros(len(F), bool); pesos = []
        f12 = v * (1 - esx); fx = v * esx
        for s in examen:
            tr = tiene & (si < idx[s]) & (si >= idx[TEMPS[0]]); te = tiene & (si == idx[s])
            w = aprende(base[tr], y[tr], f12[tr], fx[tr]); pesos.append(w[esx])
            Q[te] = corrige(base[te], f12[te], fx[te], w); us |= te
        d = ll_each(base[us], y[us]) - ll_each(Q[us], y[us]); se = pd.Series(d).groupby(F.season[us].to_numpy()).mean()
        pw = np.array(pesos); e = us & esp; de = ll_each(base[e], y[e]) - ll_each(Q[e], y[e])
        print("%s\n  %d partidos: %.4f / %.5f -> %.4f / %.5f; ganancia %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de %d"
              % ((nom, us.sum(), (base[us].argmax(1) == y[us]).mean(), ll_each(base[us], y[us]).mean(),
                  (Q[us].argmax(1) == y[us]).mean(), ll_each(Q[us], y[us]).mean()) + boot(d, rng) + ((se > 0).sum(), len(se))))
        print("  Primera y Segunda (%d): ganancia %+.5f (IC95 %+.5f a %+.5f); peso medio %+.4f (mismo signo %d de %d)"
              % ((e.sum(),) + boot(de, rng) + (pw.mean(), (np.sign(pw) == np.sign(pw.mean())).sum(), len(pw))))


if __name__ == "__main__":
    main()
