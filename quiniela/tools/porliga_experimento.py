"""Experimento (02-01-2027, rutina id 87): ¿pesos propios por liga en el modelo final?
Hoy el final (propio + cuotas) es UNA logística para las cinco ligas: cada liga solo tiene su
constante, y el peso de la cuota, del Elo, de la forma, etc. es el mismo en Primera que en la
Championship. Se prueba a dejar que cada liga corrija esos pesos, encogiendo la corrección
hacia cero (l2 mayor en las columnas «variable × liga») para no sobreajustar:
  mercado   DECLARADA DE ANTEMANO como principal: cada liga corrige el peso de las dos
            variables de cuota (merc_1_2 y merc_x), l2 = 0,01 en la corrección
  todo      cada liga corrige el peso de las nueve variables, l2 = 0,01
  mercado_suave / mercado_libre   como `mercado` con l2 = 0,1 / 0,001 (informativas)
  separado  un modelo distinto por liga, entrenado solo con esa liga
  espana    un modelo entrenado solo con Primera y Segunda (se mide solo en España)
Validación temporal: para cada una de las 8 últimas temporadas se entrena con las anteriores.
No usa Supabase."""
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


class SoftmaxP(model.Softmax):
    """La logística de producción con una l2 por columna."""
    def fit(self, X, y, pen):
        self.mu, self.sd = X.mean(0), X.std(0) + 1e-9
        Z = np.column_stack([(X - self.mu) / self.sd, np.ones(len(X))]); Y = np.eye(3)[y]
        pen = np.append(pen, 1e-3)[:, None]
        W = np.zeros((Z.shape[1], 3)); m = np.zeros_like(W); v = np.zeros_like(W)
        for t in range(1, self.iters + 1):
            L = Z @ W; L -= L.max(1, keepdims=True); P = np.exp(L); P /= P.sum(1, keepdims=True)
            G = Z.T @ (P - Y) / len(Z) + pen * W
            m = 0.9 * m + 0.1 * G; v = 0.999 * v + 0.001 * G * G
            W -= self.lr * (m / (1 - 0.9 ** t)) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
        self.W = W; return self


def xinter(F, cols, icols):
    X = model.xmat(F, cols); d = F["div"].to_numpy(); extra = []
    for dv in model.DIVS[1:]:
        for c in icols: extra.append(F[c].to_numpy(float) * (d == dv))
    return np.column_stack([X] + extra), X.shape[1]


def main():
    rng = np.random.default_rng(0)
    df = model.load(); F, _ = model.build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy(); ok = F.mH.notna().to_numpy()
    cols = model.OWN + model.MKT; EX = model.SEASONS[-8:]; div = F["div"].to_numpy()
    VAR = {"mercado": (model.MKT, 1e-2), "todo": (cols, 1e-2), "mercado_suave": (model.MKT, 1e-1), "mercado_libre": (model.MKT, 1e-3)}
    P = {k: np.full((len(F), 3), np.nan) for k in ["prod", "separado", "espana"] + list(VAR)}
    esp = np.isin(div, ["SP1", "SP2"])
    for s in EX:
        tr = ok & (F.season < s).to_numpy(); te = ok & (F.season == s).to_numpy()
        P["prod"][te] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        for k, (ic, l2) in VAR.items():
            X, n0 = xinter(F, cols, ic); pen = np.r_[np.full(n0, 1e-3), np.full(X.shape[1] - n0, l2)]
            P[k][te] = SoftmaxP().fit(X[tr], y[tr], pen).predict(X[te])
        for dv in model.DIVS:
            a, b = tr & (div == dv), te & (div == dv)
            P["separado"][b] = model.Softmax().fit(F.loc[a, cols].to_numpy(float), y[a]).predict(F.loc[b, cols].to_numpy(float))
        a, b = tr & esp, te & esp
        X = np.column_stack([F[cols].to_numpy(float), (div == "SP2").astype(float)])
        P["espana"][b] = model.Softmax().fit(X[a], y[a]).predict(X[b])
    m = ok & F.season.isin(EX).to_numpy()
    for nombre, mm in (("CINCO LIGAS", m), ("ESPAÑA (Primera + Segunda)", m & esp), ("Primera", m & (div == "SP1")), ("Segunda", m & (div == "SP2"))):
        Y = y[mm]; lb = ll_each(P["prod"][mm], Y); B = rng.integers(0, len(Y), (2000, len(Y)))
        print("\n%s, %d partidos: producción %.4f / %.5f" % (nombre, mm.sum(), (P["prod"][mm].argmax(1) == Y).mean(), lb.mean()))
        for k in P:
            if k == "prod" or (k == "espana" and np.isnan(P[k][mm]).any()): continue
            l = ll_each(P[k][mm], Y); d = lb - l; bs = d[B].mean(1)
            se = pd.Series(d).groupby(F.season[mm].to_numpy()).mean()
            print("  %-14s %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f); temporadas con mejora %d de 8" % (k, (P[k][mm].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), (se > 0).sum()))


if __name__ == "__main__":
    main()
