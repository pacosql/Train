"""Experimento (01-01-2027, rutina id 53): ¿cambia algo en el primer partido TRAS UN PARÓN?
La próxima jornada (2-4 de enero) es la primera tras el parón de Navidad, así que la pregunta
es: cuando los dos equipos llevan muchos días sin jugar liga (Navidad, selecciones), ¿hay más
empates de los que dicen las cuotas, o el favorito rinde distinto? Variables (solo fechas
anteriores al partido):
  - parón: los dos equipos llevan >= U días sin partido de liga (U = 12 y U = 9);
  - días: min(días sin jugar de los dos), con tope 21, en logaritmo;
  - estreno: primera jornada de la temporada para alguno de los dos.
Cada una empuja el empate (peso b) y estira o encoge al favorito (peso a sobre parón × log(p1/p2)).
Método de otrosmercados_experimento.py: base = modelo final de producción en validación
temporal; los dos pesos se aprenden solo con temporadas anteriores; examen en las 8 últimas.
No usa Supabase."""
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
from entreno_experimento import predecir, ll_each, boot
from otrosmercados_experimento import corrige, aprende


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    idx = {s: i for i, s in enumerate(model.SEASONS)}; si = F.season.map(idx).to_numpy()
    TEMPS = model.SEASONS[7:]
    base = predecir(F, y, ok, model.OWN + model.MKT, TEMPS)
    l12 = np.log(F.mH / F.mA).to_numpy(float)
    # días desde el último partido de liga de cada equipo, dentro de la misma temporada
    last = {}; dh = np.full(len(F), np.nan); da = np.full(len(F), np.nan)
    for i, (s, h, a, d) in enumerate(zip(F.season, F.home, F.away, pd.to_datetime(F.date))):
        for t, arr in ((h, dh), (a, da)):
            if (s, t) in last: arr[i] = (d - last[(s, t)]).days
            last[(s, t)] = d
    estreno = (np.isnan(dh) | np.isnan(da)).astype(float)
    m = np.fmin(np.nan_to_num(dh, nan=99), np.nan_to_num(da, nan=99)); m[estreno == 1] = 7
    V = {"parón: los dos >= 12 días sin jugar": (m >= 12).astype(float),
         "parón: los dos >= 9 días sin jugar": (m >= 9).astype(float),
         "días sin jugar (mínimo de los dos, log, tope 21)": np.log(np.clip(m, 3, 21)) - np.log(7),
         "estreno de temporada": estreno}
    esp = F["div"].isin(["SP1", "SP2"]).to_numpy()
    print("base = modelo final de producción; ganancia = log loss base − corregido (positivo = mejora)\n")
    for nom, v in V.items():
        tiene = ok & np.isfinite(base[:, 0]); examen = TEMPS[2:][-8:]
        Q = base.copy(); us = np.zeros(len(F), bool); pesos = []
        f12 = v * l12; fx = v
        for s in examen:
            tr = tiene & (si < idx[s]) & (si >= idx[TEMPS[0]]); te = tiene & (si == idx[s])
            w = aprende(base[tr], y[tr], f12[tr], fx[tr]); pesos.append(w)
            Q[te] = corrige(base[te], f12[te], fx[te], w); us |= te
        d = ll_each(base[us], y[us]) - ll_each(Q[us], y[us]); se = pd.Series(d).groupby(F.season[us].to_numpy()).mean()
        pw = np.array(pesos); e = us & esp; de = ll_each(base[e], y[e]) - ll_each(Q[e], y[e])
        act = us & (v != 0)
        print("%s\n  %d partidos (%d con la variable activa): %.4f / %.5f -> %.4f / %.5f; ganancia %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de %d"
              % ((nom, us.sum(), act.sum(), (base[us].argmax(1) == y[us]).mean(), ll_each(base[us], y[us]).mean(),
                  (Q[us].argmax(1) == y[us]).mean(), ll_each(Q[us], y[us]).mean()) + boot(d, rng) + ((se > 0).sum(), len(se))))
        print("  Primera y Segunda (%d): ganancia %+.5f (IC95 %+.5f a %+.5f); peso favorito medio %+.4f, peso empate medio %+.4f (mismo signo %d de %d)"
              % ((e.sum(),) + boot(de, rng) + (pw[:, 0].mean(), pw[:, 1].mean(), (np.sign(pw[:, 1]) == np.sign(pw[:, 1].mean())).sum(), len(pw))))
        if "12" in nom:   # descriptivo: empates reales frente a previstos tras parón
            for etq, mk in (("todas las ligas", act), ("Primera y Segunda", act & esp)):
                print("  descriptivo %s: %d partidos tras parón, empates reales %.1f %% frente a %.1f %% previstos; gana el favorito %.1f %% frente a %.1f %% previsto"
                      % (etq, mk.sum(), 100 * (y[mk] == 1).mean(), 100 * base[mk, 1].mean(),
                         100 * (y[mk] == np.where(base[mk, 0] >= base[mk, 2], 0, 2)).mean(), 100 * np.maximum(base[mk, 0], base[mk, 2]).mean()))


if __name__ == "__main__":
    main()
