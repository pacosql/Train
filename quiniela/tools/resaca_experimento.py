"""Experimento (02-01-2027, rutina id 83): RESACA del último partido y rachas largas.
Pregunta: ¿las cuotas (y el modelo final) reaccionan de más o de menos a lo último que se
ha visto de un equipo? Variables por equipo, solo con partidos de liga anteriores de la
misma temporada:
  goleada a favor    su último partido lo ganó por 3 goles o más
  goleada en contra  su último partido lo perdió por 3 goles o más
  racha invicto      partidos seguidos sin perder (log(1 + n), tope 15)
  racha sin ganar    partidos seguidos sin ganar (log(1 + n), tope 15)
Cada una entra con dos pesos sobre el modelo final de producción: la diferencia local −
visitante empuja el 1 contra el 2, y la suma de los dos equipos (centrada) empuja el
empate. Método de paron_experimento.py: base = modelo final en validación temporal; los
pesos se aprenden solo con temporadas anteriores; examen en las 8 últimas. No usa Supabase."""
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
    n = len(F); names = ["gf", "gc", "inv", "sin"]
    H = {k: np.zeros(n) for k in names}; A = {k: np.zeros(n) for k in names}
    st = {}   # (temporada, equipo) -> [dif. de goles del último partido, racha invicto, racha sin ganar]
    orden = np.argsort(pd.to_datetime(F.date).to_numpy(), kind="stable")
    for i in orden:
        s, h, a, gh, ga = F.season[i], F.home[i], F.away[i], F.gh[i], F.ga[i]
        for t, d, sg in ((h, H, 1), (a, A, -1)):
            e = st.get((s, t))
            if e is not None:
                d["gf"][i] = float(e[0] >= 3); d["gc"][i] = float(e[0] <= -3)
                d["inv"][i] = np.log1p(min(e[1], 15)); d["sin"][i] = np.log1p(min(e[2], 15))
            gd = sg * (gh - ga); e = st.setdefault((s, t), [0, 0, 0]); e[0] = gd
            e[1] = e[1] + 1 if gd >= 0 else 0; e[2] = e[2] + 1 if gd <= 0 else 0
    NOM = {"gf": "goleada a favor en el último partido", "gc": "goleada en contra en el último partido",
           "inv": "racha de partidos sin perder", "sin": "racha de partidos sin ganar"}
    esp = F["div"].isin(["SP1", "SP2"]).to_numpy()
    tiene = ok & np.isfinite(base[:, 0]); examen = TEMPS[2:][-8:]
    print("base = modelo final de producción; ganancia = log loss base − corregido (positivo = mejora)\n")
    for k in names:
        f12 = H[k] - A[k]; suma = H[k] + A[k]
        Q = base.copy(); us = np.zeros(n, bool); pesos = []
        for s in examen:
            tr = tiene & (si < idx[s]) & (si >= idx[TEMPS[0]]); te = tiene & (si == idx[s])
            fx = suma - suma[tr].mean()
            w = aprende(base[tr], y[tr], f12[tr], fx[tr]); pesos.append(w)
            Q[te] = corrige(base[te], f12[te], fx[te], w); us |= te
        d = ll_each(base[us], y[us]) - ll_each(Q[us], y[us]); se = pd.Series(d).groupby(F.season[us].to_numpy()).mean()
        pw = np.array(pesos); e = us & esp; de = ll_each(base[e], y[e]) - ll_each(Q[e], y[e])
        print("%s\n  %d partidos (%d con diferencia distinta de cero): %.4f / %.5f -> %.4f / %.5f; ganancia %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de %d"
              % ((NOM[k], us.sum(), (us & (f12 != 0)).sum(), (base[us].argmax(1) == y[us]).mean(), ll_each(base[us], y[us]).mean(),
                  (Q[us].argmax(1) == y[us]).mean(), ll_each(Q[us], y[us]).mean()) + boot(d, rng) + ((se > 0).sum(), len(se))))
        print("  Primera y Segunda (%d): ganancia %+.5f (IC95 %+.5f a %+.5f); peso 1-2 medio %+.4f (mismo signo %d de %d), peso empate medio %+.4f (mismo signo %d de %d)"
              % ((e.sum(),) + boot(de, rng) + (pw[:, 0].mean(), (np.sign(pw[:, 0]) == np.sign(pw[:, 0].mean())).sum(), len(pw),
                                                pw[:, 1].mean(), (np.sign(pw[:, 1]) == np.sign(pw[:, 1].mean())).sum(), len(pw))))


if __name__ == "__main__":
    main()
