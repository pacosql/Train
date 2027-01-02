"""Experimento (02-01-2027, rutina id 88): «PARTIDO TRAMPA» y resaca de partido grande.
Hasta hoy se ha mirado lo que el equipo YA ha jugado (descanso, Europa, Copa, goleadas). Aquí
se mira el calendario de LIGA alrededor del partido: ¿rinde peor de lo que dicen las cuotas un
equipo que tiene un rival grande a la vuelta de la esquina (reserva jugadores, cabeza en el
siguiente partido), o uno que viene de jugar contra un grande (desgaste)? Es otra cara de
«quién juega»: las rotaciones antes de un partido gordo.

Para cada equipo y partido, con el calendario de liga de football-data (5 ligas):
  sig      fuerza del SIGUIENTE rival de liga (su Elo menos la media de su división), solo si
           ese partido es en los 8 días siguientes; si no, 0
  sig4     lo mismo, solo si el siguiente partido es en los 4 días siguientes (entre semana)
  ant      fuerza del rival ANTERIOR de liga, solo si fue en los 8 días anteriores
  sig_top  1 si el siguiente rival (≤ 8 días) está entre los más fuertes (Elo ≥ media + 150)
Variable = local − visitante, sobre la dirección 1 frente a 2 (un peso). Si la idea es cierta
el peso sale NEGATIVO (rival gordo a la vista = peor hoy).
Declarado antes de mirar: principal `sig`; secundarias `sig4`, `ant`, `sig_top`.

Fugas: el siguiente rival y su fecha se conocen antes del partido (el calendario se publica con
semanas de margen). El Elo del siguiente rival es el que tenía ANTES de su último partido
jugado hasta la fecha de hoy: no usa ningún resultado posterior. Límite conocido: el
«siguiente partido» se toma del calendario realmente jugado, así que un aplazamiento
posterior al partido cambia el dato en unos pocos casos; y no cuenta Copa ni Europa (ya
probadas aparte). Método de otrosmercados_experimento.py: base = final de producción en
validación temporal, peso aprendido solo con temporadas anteriores, examen en las 8 últimas.
No usa Supabase."""
import bisect, warnings; warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from scipy.optimize import minimize
import model
from entreno_experimento import predecir, ll_each, boot

T = np.array([1.0, 0.0, -1.0])


def corrige(P, x, w):
    L = np.log(P) + x[:, None] * (w * T)[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def aprende(P, y, x):
    return minimize(lambda w: ll_each(corrige(P, x, w[0]), y).mean() + 1e-4 * w[0] ** 2, np.zeros(1), method="BFGS").x[0]


def variables(df):
    """Elo previo de cada equipo en cada partido y, con él, la fuerza del rival siguiente y anterior."""
    st = model.State(); n = len(df)
    eh = np.zeros(n); ea = np.zeros(n); med = np.zeros(n)
    rec = defaultdict(lambda: deque(maxlen=400))          # últimos Elo previos vistos en la división
    for i, r in enumerate(df.itertuples(index=False)):
        eh[i], ea[i] = st.rating(r.home, r.div), st.rating(r.away, r.div)
        q = rec[r.div]; med[i] = np.mean(q) if len(q) >= 40 else model.BASE[r.div]
        q.append(eh[i]); q.append(ea[i]); st.update(r)
    # partidos de cada equipo dentro de cada temporada y división, en orden
    part = defaultdict(list)                                # (season, div, team) -> [(date, fila, rival, elo propio previo)]
    for i, r in enumerate(df.itertuples(index=False)):
        part[(r.season, r.div, r.home)].append((r.date, i, r.away, eh[i]))
        part[(r.season, r.div, r.away)].append((r.date, i, r.home, ea[i]))
    hist = defaultdict(list)                                # team -> [(date, elo previo)] de toda su historia
    for (s, d, t), L in part.items():
        for (dt, i, riv, e) in L: hist[t].append((dt, e))
    for t in hist: hist[t].sort()

    def elo_a(team, fecha):
        """Elo previo del último partido del equipo jugado en `fecha` o antes (nada posterior)."""
        h = hist[team]; k = bisect.bisect_right(h, (fecha, 1e9)) - 1
        return h[k][1] if k >= 0 else np.nan

    V = {k: np.zeros((n, 2)) for k in ("sig", "sig4", "ant", "sig_top")}
    cuenta = defaultdict(int)
    for (s, d, t), L in part.items():
        L.sort(key=lambda a: (a[0], a[1]))
        for j, (dt, i, riv, e) in enumerate(L):
            lado = 0 if df.home.iat[i] == t else 1
            if j + 1 < len(L):
                d2, i2, riv2, _ = L[j + 1]; dias = (d2 - dt).days
                f = elo_a(riv2, dt)
                if 0 < dias <= 8 and f == f:
                    V["sig"][i, lado] = (f - med[i]) / 100.0; cuenta["sig"] += 1
                    if f - med[i] >= 150: V["sig_top"][i, lado] = 1.0; cuenta["sig_top"] += 1
                    if dias <= 4: V["sig4"][i, lado] = (f - med[i]) / 100.0; cuenta["sig4"] += 1
            if j > 0:
                d0, i0, riv0, _ = L[j - 1]; dias = (dt - d0).days
                f = elo_a(riv0, d0)
                if 0 < dias <= 8 and f == f:
                    V["ant"][i, lado] = (f - med[i]) / 100.0; cuenta["ant"] += 1
    return {k: v[:, 0] - v[:, 1] for k, v in V.items()}, dict(cuenta)


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    idx = {s: i for i, s in enumerate(model.SEASONS)}; si = F.season.map(idx).to_numpy()
    X, cuenta = variables(df)
    print("equipo-partidos con dato:", cuenta, "de", 2 * len(df))
    EXAMEN = model.SEASONS[-8:]; TEMPS = model.SEASONS[7:]
    esp = F["div"].isin(["SP1", "SP2"]).to_numpy()
    for nombre, cols in (("FINAL (propio + cuotas)", model.OWN + model.MKT), ("PROPIO (sin cuotas)", model.OWN)):
        base = predecir(F, y, ok, cols, TEMPS); tiene = ok & np.isfinite(base[:, 0])
        ex = tiene & F.season.isin(EXAMEN).to_numpy()
        print("\n%s: base %.4f / %.5f en %d partidos (%s a %s)" % (nombre, (base[ex].argmax(1) == y[ex]).mean(), ll_each(base[ex], y[ex]).mean(), ex.sum(), EXAMEN[0], EXAMEN[-1]))
        for k, x in X.items():
            Q = base.copy(); pesos = []
            for s in EXAMEN:
                tr = tiene & (si < idx[s]); te = tiene & (si == idx[s]); sd = x[tr].std() + 1e-9
                w = aprende(base[tr], y[tr], x[tr] / sd); pesos.append(w)
                Q[te] = corrige(base[te], x[te] / sd, w)
            d = ll_each(base[ex], y[ex]) - ll_each(Q[ex], y[ex])
            se = pd.Series(d).groupby(F.season[ex].to_numpy()).mean()
            de = ll_each(base[ex & esp], y[ex & esp]) - ll_each(Q[ex & esp], y[ex & esp])
            mov = ex & (x != 0); dm = ll_each(base[mov], y[mov]) - ll_each(Q[mov], y[mov])
            print("  %-8s %.4f / %.5f  ganancia %+.5f (IC95 %+.5f a %+.5f)  mejora %d de %d temporadas | pesos %s"
                  % ((k, (Q[ex].argmax(1) == y[ex]).mean(), ll_each(Q[ex], y[ex]).mean()) + boot(d, rng) + ((se > 0).sum(), len(se), " ".join("%+.3f" % a for a in pesos))))
            print("           solo España (%d): %+.5f (IC95 %+.5f a %+.5f) | solo partidos con dato distinto de cero (%d): %+.5f"
                  % ((int((ex & esp).sum()),) + boot(de, rng) + (int(mov.sum()), dm.mean())))
    # lectura directa: resultado medio del local menos el esperado por la cuota, según el siguiente rival
    p_exp = (F.mH + 0.5 * F.mD).to_numpy(float); s_real = np.where(y == 0, 1.0, np.where(y == 1, 0.5, 0.0))
    ex = ok & F.season.isin(EXAMEN).to_numpy(); x = X["sig"]
    for nom, m in (("local con rival mucho más fuerte a la vista que el visitante (dif ≥ +1,5)", x >= 1.5),
                   ("visitante con rival mucho más fuerte a la vista (dif ≤ −1,5)", x <= -1.5)):
        m = ex & m; r = s_real[m] - p_exp[m]
        print("%s: n=%d, resultado real − cuota %+.4f (±%.4f)" % (nom, m.sum(), r.mean(), 1.96 * r.std() / np.sqrt(max(m.sum(), 1))))


if __name__ == "__main__":
    main()
