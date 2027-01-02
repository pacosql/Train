"""Experimento (02-01-2027, rutina id 85): ¿otra FORMA de modelo para el final, sin variables nuevas?
Hoy el final es una logística multinomial: trata 1, X y 2 como tres clases sin orden. Pero el
resultado tiene orden (gana el local > empate > gana el visitante). Se prueba un modelo ORDENADO
(logit ordinal, «proportional odds»): una sola puntuación por partido y dos cortes.
  ordinal      (declarada principal antes de mirar) puntuación lineal + dos cortes fijos
  ordinal_x    igual, pero la anchura de la franja del empate depende de las variables
               (log de la anchura = lineal), para que pueda haber partidos más o menos «de X»
  mezcla       media de la multinomial de producción y `ordinal`
Mismas variables, mismas temporadas de entrenamiento (todas las anteriores), mismas 8 temporadas
de examen que `experimento.py`. Se mide el final (propio + cuotas) y el propio. No usa Supabase."""
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize
from scipy.special import expit
import model


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


class Ordinal:
    def __init__(self, l2=1e-3, ancho_variable=False): self.l2, self.av = l2, ancho_variable

    def _p(self, th, Z):
        k = Z.shape[1]; b = th[:k]; c = th[k]; g = th[k + 1]
        eta = Z @ b
        w = np.exp(g + (Z @ th[k + 2:] if self.av else 0.0))      # anchura de la franja del empate
        pa = expit(c - w / 2 - eta); ph = 1 - expit(c + w / 2 - eta)
        return np.column_stack([ph, 1 - pa - ph, pa])

    def fit(self, X, y):
        self.mu, self.sd = X.mean(0), X.std(0) + 1e-9
        Z = (X - self.mu) / self.sd; k = Z.shape[1]
        th0 = np.zeros(k + 2 + (k if self.av else 0)); th0[k + 1] = 0.0

        def f(th):
            reg = (th[:k] ** 2).sum() + (th[k + 2:] ** 2).sum()
            return ll_each(self._p(th, Z), y).mean() + self.l2 * reg
        self.th = minimize(f, th0, method="L-BFGS-B", options={"maxiter": 400}).x
        return self

    def predict(self, X): return self._p(self.th, (X - self.mu) / self.sd)


def boot(d, rng, n=4000):
    bs = d[rng.integers(0, len(d), (n, len(d)))].mean(1)
    return d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    EXAMEN = model.SEASONS[-8:]; idx = {s: i for i, s in enumerate(model.SEASONS)}; si = F.season.map(idx).to_numpy()
    m = ok & F.season.isin(EXAMEN).to_numpy(); Y = y[m]; temp = F.season[m].to_numpy(); esp = F["div"].isin(["SP1", "SP2"]).to_numpy()[m]
    for nombre, cols in (("FINAL (propio + cuotas)", model.OWN + model.MKT), ("PROPIO (sin cuotas)", model.OWN)):
        P = {k: np.full((len(F), 3), np.nan) for k in ("prod", "ordinal", "ordinal_x")}
        for s in EXAMEN:
            tr = ok & (si < idx[s]); te = ok & (si == idx[s])
            Xtr, Xte = model.xmat(F[tr], cols), model.xmat(F[te], cols)
            P["prod"][te] = model.Softmax().fit(Xtr, y[tr]).predict(Xte)
            P["ordinal"][te] = Ordinal().fit(Xtr, y[tr]).predict(Xte)
            P["ordinal_x"][te] = Ordinal(ancho_variable=True).fit(Xtr, y[tr]).predict(Xte)
        P["mezcla"] = (P["prod"] + P["ordinal"]) / 2
        base = P["prod"][m]; lb = ll_each(base, Y)
        print("\n%s · examen %s a %s, %d partidos (%d españoles)" % (nombre, EXAMEN[0], EXAMEN[-1], m.sum(), esp.sum()))
        print("  producción (multinomial): acierto %.4f logloss %.5f | empates previstos %.4f, reales %.4f" % ((base.argmax(1) == Y).mean(), lb.mean(), base[:, 1].mean(), (Y == 1).mean()))
        for k in ("ordinal", "ordinal_x", "mezcla"):
            Q = P[k][m]; d = lb - ll_each(Q, Y); se = pd.Series(d).groupby(temp).mean()
            print("  %-10s acierto %.4f logloss %.5f mejora %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de 8; solo España %+.5f; empate previsto %.4f"
                  % ((k, (Q.argmax(1) == Y).mean(), ll_each(Q, Y).mean()) + boot(d, rng) + ((se > 0).sum(), d[esp].mean(), Q[:, 1].mean())))
    print("\n(positivo = mejora sobre producción; la variante que cuenta es `ordinal`, declarada antes de mirar)")


if __name__ == "__main__":
    main()
