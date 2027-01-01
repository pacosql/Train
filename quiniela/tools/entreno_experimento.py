"""Experimento (01-01-2027, rutina id 51): ¿se puede ENTRENAR mejor el modelo final sin añadir
variables? Hoy la logística aprende con todas las temporadas anteriores (desde 2005-06), todas
con el mismo peso y con una regularización fija (l2 = 0,001). Tres cambios de receta:
  a) olvido: cada temporada pesa la mitad que otra `vida` temporadas más reciente (vida 2, 4, 8);
  b) ventana: entrenar solo con las últimas N temporadas (4, 8, 12);
  c) regularización: l2 = 0,0001 / 0,01 / 0,1.
Para no elegir mirando el examen, cada receta se mide primero en 2011-12 a 2018-19 (entrenando
siempre con temporadas anteriores) y SOLO la mejor de ahí se compara una vez con producción en
las 8 últimas temporadas. Se mide el modelo final (propio + cuotas) y el propio. No usa Supabase."""
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model


class SoftmaxW(model.Softmax):
    """La misma logística de producción, con un peso por partido."""

    def fit(self, X, y, w=None):
        w = np.ones(len(X)) if w is None else w
        w = w / w.sum()
        self.mu = (X * w[:, None]).sum(0); self.sd = np.sqrt((((X - self.mu) ** 2) * w[:, None]).sum(0)) + 1e-9
        Z = np.column_stack([(X - self.mu) / self.sd, np.ones(len(X))]); Y = np.eye(3)[y]
        W = np.zeros((Z.shape[1], 3)); m = np.zeros_like(W); v = np.zeros_like(W)
        for t in range(1, self.iters + 1):
            L = Z @ W; L -= L.max(1, keepdims=True); P = np.exp(L); P /= P.sum(1, keepdims=True)
            G = Z.T @ ((P - Y) * w[:, None]) + self.l2 * W
            m = 0.9 * m + 0.1 * G; v = 0.999 * v + 0.001 * G * G
            W -= self.lr * (m / (1 - 0.9 ** t)) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
        self.W = W
        return self


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


def boot(d, rng, n=4000):
    bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(n)]
    return d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)


RECETAS = {"producción": {}, "olvido 2": {"vida": 2}, "olvido 4": {"vida": 4}, "olvido 8": {"vida": 8},
           "ventana 4": {"ventana": 4}, "ventana 8": {"ventana": 8}, "ventana 12": {"ventana": 12},
           "l2 0,0001": {"l2": 1e-4}, "l2 0,01": {"l2": 1e-2}, "l2 0,1": {"l2": 1e-1}}


def predecir(F, y, ok, cols, temporadas, vida=None, ventana=None, l2=1e-3):
    P = np.full((len(F), 3), np.nan); idx = {s: i for i, s in enumerate(model.SEASONS)}
    si = F.season.map(idx).to_numpy()
    for s in temporadas:
        edad = idx[s] - si; tr = ok & (edad > 0); te = ok & (edad == 0)
        if ventana: tr &= edad <= ventana
        w = 0.5 ** ((edad[tr] - 1) / vida) if vida else None
        P[te] = SoftmaxW(l2=l2).fit(model.xmat(F[tr], cols), y[tr], w).predict(model.xmat(F[te], cols))
    return P


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    PREVIAS, EXAMEN = model.SEASONS[6:14], model.SEASONS[-8:]
    for nombre, cols in (("FINAL (propio + cuotas)", model.OWN + model.MKT), ("PROPIO (sin cuotas)", model.OWN)):
        print("\n" + nombre)
        m = ok & F.season.isin(PREVIAS).to_numpy(); res = {}
        for k, kw in RECETAS.items():
            res[k] = ll_each(predecir(F, y, ok, cols, PREVIAS, **kw)[m], y[m]).mean()
        print("  elección en %s a %s (%d partidos): " % (PREVIAS[0], PREVIAS[-1], m.sum()) + "  ".join("%s %.5f" % kv for kv in res.items()))
        mejor = min(res, key=res.get); print("  mejor receta antes del examen: %s (%+.5f sobre producción)" % (mejor, res["producción"] - res[mejor]))
        m = ok & F.season.isin(EXAMEN).to_numpy(); Y = y[m]
        base = predecir(F, y, ok, cols, EXAMEN)[m]
        print("  examen (%d partidos): producción acierto %.4f logloss %.5f; cuotas %.5f" % (m.sum(), (base.argmax(1) == Y).mean(), ll_each(base, Y).mean(), ll_each(F[["mH", "mD", "mA"]].to_numpy(float)[m], Y).mean()))
        for k, kw in RECETAS.items():
            if k == "producción": continue
            P = predecir(F, y, ok, cols, EXAMEN, **kw)[m]; dd = ll_each(base, Y) - ll_each(P, Y)
            se = pd.Series(dd).groupby(F.season[m].to_numpy()).mean()
            print("  %s%-10s acierto %.4f logloss %.5f mejora %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de 8" % ((("*" if k == mejor else " "), k, (P.argmax(1) == Y).mean(), ll_each(P, Y).mean()) + boot(dd, rng) + ((se > 0).sum(),)))
    print("\n(* = la receta elegida antes del examen; es la única que cuenta. Las demás son informativas.)")


if __name__ == "__main__":
    main()
