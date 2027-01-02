"""Experimento (02-01-2027, rutina id 86): ¿el MOMENTO DE LA TEMPORADA cambia cuánto hay que
fiarse del modelo propio y de las cuotas? Al principio el Elo arrastra la temporada pasada
(fichajes de verano sin reflejar) y al final hay equipos sin nada en juego. Hasta ahora el
momento solo se había probado como moderador del índice «quién juega» (38ª pasada) y como
motivación de final de temporada (30-12), nunca como interacción del modelo final.
  avance   (declarada principal antes de mirar) a = fracción de temporada jugada − 0,5
           (media de los dos equipos); se añaden a, a·elo y a·merc_1_2
  inicio   indicador «alguno de los dos lleva menos de 6 partidos» y sus productos con elo y merc_1_2
  final    indicador «a los dos les quedan 6 partidos o menos» y sus productos
Mismo entrenamiento (todas las temporadas anteriores) y mismas 8 temporadas de examen que
`experimento.py`. Se mide el final (propio + cuotas) y el propio. No usa Supabase."""
import warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
import model

TOTAL = {"SP1": 38, "SP2": 42, "E0": 38, "E1": 46, "SC0": 38}


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


def boot(d, rng, n=4000):
    bs = d[rng.integers(0, len(d), (n, len(d)))].mean(1)
    return d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    # partidos ya jugados por cada equipo en la temporada ANTES de este partido (df va en orden de fecha)
    jug = defaultdict(int); jh, ja = [], []
    for r in F.itertuples(index=False):
        jh.append(jug[(r.season, r.home)]); ja.append(jug[(r.season, r.away)])
        jug[(r.season, r.home)] += 1; jug[(r.season, r.away)] += 1
    jh, ja = np.array(jh), np.array(ja); tot = F["div"].map(TOTAL).fillna(38).to_numpy()
    a = np.clip((jh + ja) / 2 / tot, 0, 1) - 0.5
    ini = ((jh < 6) | (ja < 6)).astype(float); fin = ((tot - jh <= 6) & (tot - ja <= 6)).astype(float)
    merc = F["merc_1_2"].fillna(0).to_numpy(); elo = F["elo"].to_numpy()
    F["av"], F["av_elo"], F["av_merc"] = a, a * elo, a * merc
    F["ini"], F["ini_elo"], F["ini_merc"] = ini, ini * elo, ini * merc
    F["fin"], F["fin_elo"], F["fin_merc"] = fin, fin * elo, fin * merc
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    EXAMEN = model.SEASONS[-8:]; idx = {s: i for i, s in enumerate(model.SEASONS)}; si = F.season.map(idx).to_numpy()
    m = ok & F.season.isin(EXAMEN).to_numpy(); Y = y[m]; temp = F.season[m].to_numpy(); esp = F["div"].isin(["SP1", "SP2"]).to_numpy()[m]
    print("reparto: inicio %.3f de los partidos de examen, final %.3f" % (ini[m].mean(), fin[m].mean()))
    for nombre, cols, con_merc in (("FINAL (propio + cuotas)", model.OWN + model.MKT, True), ("PROPIO (sin cuotas)", model.OWN, False)):
        VAR = {"prod": [], "avance": ["av", "av_elo"] + (["av_merc"] if con_merc else []),
               "inicio": ["ini", "ini_elo"] + (["ini_merc"] if con_merc else []),
               "final": ["fin", "fin_elo"] + (["fin_merc"] if con_merc else [])}
        P = {k: np.full((len(F), 3), np.nan) for k in VAR}
        for s in EXAMEN:
            tr = ok & (si < idx[s]); te = ok & (si == idx[s])
            for k, extra in VAR.items():
                P[k][te] = model.Softmax().fit(model.xmat(F[tr], cols + extra), y[tr]).predict(model.xmat(F[te], cols + extra))
        base = P["prod"][m]; lb = ll_each(base, Y)
        print("\n%s · examen %s a %s, %d partidos (%d españoles)" % (nombre, EXAMEN[0], EXAMEN[-1], m.sum(), esp.sum()))
        print("  producción: acierto %.4f logloss %.5f" % ((base.argmax(1) == Y).mean(), lb.mean()))
        for k in ("avance", "inicio", "final"):
            Q = P[k][m]; d = lb - ll_each(Q, Y); se = pd.Series(d).groupby(temp).mean()
            print("  %-8s acierto %.4f logloss %.5f mejora %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de 8; solo España %+.5f"
                  % ((k, (Q.argmax(1) == Y).mean(), ll_each(Q, Y).mean()) + boot(d, rng) + ((se > 0).sum(), d[esp].mean())))
    print("\n(positivo = mejora sobre producción; la variante que cuenta es `avance`, declarada antes de mirar)")


if __name__ == "__main__":
    main()
