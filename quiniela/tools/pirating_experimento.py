"""Experimento (02-01-2027, rutina id 89): PI-RATINGS (Constantinou y Fenton, 2013).
La fuerza de los equipos en producción es un Elo único por equipo, movido por victoria /
empate / derrota (con un multiplicador por goles). Los pi-ratings son otra forma de medirla,
publicada y con fama de ganar al Elo: cada equipo tiene DOS notas, una de local y otra de
visitante, en unidades de goles; se mueven con el error entre la diferencia de goles real y
la esperada (amortiguando las goleadas con un logaritmo), y lo que pasa en casa arrastra en
parte la nota de fuera y al revés. El Elo se afinó el 30-12 (K, ventaja de campo) sin ganar
nada; esto cambia la fórmula, no los parámetros.

Fórmula (parámetros del artículo, sin tocar: lambda 0,035, gamma 0,7, b 10, c 3):
  dif. esperada de un equipo con nota R:  signo(R) · (b^(|R|/c) − 1)
  esperada del partido = esperada(local en casa) − esperada(visitante fuera)
  error e = dif. real − esperada;  psi(e) = c · log10(1 + |e|) con el signo de e
  local:      nota_casa += psi · lambda;   nota_fuera += (cambio de nota_casa) · gamma
  visitante:  nota_fuera −= psi · lambda;  nota_casa  += (cambio de nota_fuera) · gamma
Equipos nuevos: como el Elo de producción (segundas divisiones empiezan por debajo; un equipo
que aparece más tarde, algo más abajo). Un equipo que cambia de división conserva su nota,
igual que en el Elo.

Variables, declaradas antes de mirar:
  pi_gd   diferencia de goles esperada por los pi-ratings (la principal)
  pi_dif  nota de casa del local − nota de fuera del visitante
  pi_med  media de las dos notas del local − media de las dos del visitante
Pruebas: A) añadir la variable al modelo (se reentrena con temporadas anteriores);
B) sustituir el Elo por ella. Sobre el FINAL (propio + cuotas) y sobre el PROPIO.
Examen: las 8 últimas temporadas, 5 ligas. Cada nota solo usa partidos anteriores.
No usa Supabase."""
import math, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
from entreno_experimento import predecir, ll_each, boot

LAM, GAM, B, C = 0.035, 0.7, 10.0, 3.0
BASE = {"SP1": 0.0, "E0": 0.0, "SP2": -0.6, "E1": -0.6, "SC0": -0.5}   # equivalente en goles de las bases del Elo
NUEVO = -0.3


def esperada(r): return math.copysign(B ** (abs(r) / C) - 1.0, r)


def pi_ratings(df):
    rh, ra, vistos = {}, {}, set(); n = len(df)
    out = np.zeros((n, 3))
    for i, r in enumerate(df.itertuples(index=False)):
        for t in (r.home, r.away):
            if t not in rh:
                rh[t] = ra[t] = BASE[r.div] + (NUEVO if r.div in vistos else 0.0)
        vistos.add(r.div)
        hh, ha, ah, aa = rh[r.home], ra[r.home], rh[r.away], ra[r.away]
        gd = esperada(hh) - esperada(aa)
        out[i] = (gd, hh - aa, (hh + ha) / 2 - (ah + aa) / 2)
        e = (r.gh - r.ga) - gd
        psi = math.copysign(C * math.log10(1 + abs(e)), e)
        dh = psi * LAM; da = -psi * LAM
        rh[r.home] = hh + dh; ra[r.home] = ha + dh * GAM
        ra[r.away] = aa + da; rh[r.away] = ah + da * GAM
    return out


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    V = pi_ratings(df)
    for j, k in enumerate(("pi_gd", "pi_dif", "pi_med")): F[k] = V[:, j]
    F["abs_pi"] = np.abs(F.pi_gd)
    print("correlación con la diferencia de Elo: pi_gd %.3f, pi_dif %.3f, pi_med %.3f"
          % tuple(np.corrcoef(F.elo, F[k])[0, 1] for k in ("pi_gd", "pi_dif", "pi_med")))
    EXAMEN = model.SEASONS[-8:]; TEMPS = model.SEASONS[7:]
    esp = F["div"].isin(["SP1", "SP2"]).to_numpy()
    sin_elo = [c for c in model.OWN if c not in ("elo", "abs_elo")]
    for nombre, mk in (("FINAL (propio + cuotas)", model.MKT), ("PROPIO (sin cuotas)", [])):
        base = predecir(F, y, ok, model.OWN + mk, TEMPS); ex = ok & np.isfinite(base[:, 0]) & F.season.isin(EXAMEN).to_numpy()
        print("\n%s: base %.4f / %.5f en %d partidos (%s a %s)" % (nombre, (base[ex].argmax(1) == y[ex]).mean(), ll_each(base[ex], y[ex]).mean(), ex.sum(), EXAMEN[0], EXAMEN[-1]))
        pruebas = [("A +pi_gd", model.OWN + ["pi_gd"] + mk), ("A +pi_dif", model.OWN + ["pi_dif"] + mk),
                   ("A +pi_med", model.OWN + ["pi_med"] + mk), ("A +pi_gd +abs", model.OWN + ["pi_gd", "abs_pi"] + mk),
                   ("B pi_gd por Elo", sin_elo + ["pi_gd", "abs_pi"] + mk)]
        for k, cols in pruebas:
            Q = predecir(F, y, ok, cols, TEMPS)
            d = ll_each(base[ex], y[ex]) - ll_each(Q[ex], y[ex])
            se = pd.Series(d).groupby(F.season[ex].to_numpy()).mean()
            de = ll_each(base[ex & esp], y[ex & esp]) - ll_each(Q[ex & esp], y[ex & esp])
            print("  %-16s %.4f / %.5f  ganancia %+.5f (IC95 %+.5f a %+.5f)  mejora %d de %d temporadas"
                  % ((k, (Q[ex].argmax(1) == y[ex]).mean(), ll_each(Q[ex], y[ex]).mean()) + boot(d, rng) + ((se > 0).sum(), len(se))))
            print("                   solo España (%d): %+.5f (IC95 %+.5f a %+.5f)" % ((int((ex & esp).sum()),) + boot(de, rng)))


if __name__ == "__main__":
    main()
