"""Pendiente 6: elegir columnas por valor esperado con TODAS las categorías (14, 13, 12, 11 y 10)
en vez de solo con la de 14.

Para cada una de las 3^14 columnas se calcula, de forma exacta, lo que se espera cobrar en cada
categoría: probabilidad de que la columna tenga exactamente k aciertos (según las cuotas) por el
premio que tocaría a cada acertante si saliera ese resultado (bolsa de la categoría entre los
acertantes esperados según el % de apostantes LAE). Se comparan con premios reales las n columnas
de mayor valor total frente a las n de mayor valor de 14 (producción) y las n más probables.

Necesita .cache/q15_2024 y .cache/q15_2025 (quiniela15 /resultados-quiniela/N?season=AAAA)."""
import io, contextlib, numpy as np
import contraste
from build import enumerate_cols, enumerate_hits, ev14_cols, SHARE, PRICE

N = 14
SHAPE = (3,) * N


def dist_sums(A, maxd):
    """S[d](x) = suma de A(y) sobre las columnas y que difieren de x en exactamente d partidos."""
    S = [np.asarray(A, np.float64).copy()] + [np.zeros(3 ** N) for _ in range(maxd)]
    for ax in range(N):
        sh = (3 ** ax, 3, 3 ** (N - 1 - ax))
        for d in range(maxd, 0, -1):
            v = S[d - 1].reshape(sh)
            S[d].reshape(sh)[...] += v.sum(1, keepdims=True) - v
    return S


def top(v, n=1024):
    """Índices de los n mayores valores, ordenados de mayor a menor (empates por índice)."""
    i = np.argpartition(-v, n * 4)[:n * 4]
    return i[np.lexsort((i, -v[i]))][:n]


def ev_total(P, L, rec):
    """Valor esperado por columna y por categoría (dict k -> vector de 3^14)."""
    p = np.exp(enumerate_cols(P)); l = np.exp(enumerate_cols(L))
    SL = dist_sums(l, 4)                       # fracción de columnas jugadas a distancia d de cada resultado
    ev = {}
    for k in (14, 13, 12, 11, 10):
        d = N - k
        lam = rec / PRICE * SL[d]              # otros acertantes esperados de la categoría si sale ese resultado
        share = np.where(lam > 1e-6, (1 - np.exp(-lam)) / np.maximum(lam, 1e-12), 1.0)
        prize = SHARE[str(k)] * rec * share
        if k == 10:                            # la de 10 no se paga si toca a menos de 1,5 €
            prize = np.where(SHARE["10"] * rec / np.maximum(lam, 1e-9) < 1.5, 0.0, prize)
        ev[k] = dist_sums(p * prize, d)[d]
    return ev


def main():
    with contextlib.redirect_stdout(io.StringIO()):
        jornadas = contraste.main()
    print("jornadas con los 14 partidos cubiertos y premios reales:", len(jornadas))
    budgets = [16, 64, 256, 1024]
    names = ["probables", "valor14", "valor_total", "valor_13a10"]
    pay = {s: {n: [] for n in budgets} for s in names}       # cobrado real por jornada
    exp = {s: {n: [] for n in budgets} for s in names}       # cobrado esperado según el modelo
    solape = {n: [] for n in budgets}
    maxh = {s: {n: 0 for n in budgets} for s in names}
    cat = {s: {n: {k: 0.0 for k in (10, 11, 12, 13, 14)} for n in budgets} for s in names}
    frac14 = []
    for season, j, P, L, T, pz, rec in jornadas:
        P = [np.asarray(x, float) / np.sum(x) for x in P]
        ev = ev_total(P, L, rec)
        tot = sum(ev.values()); low = tot - ev[14]
        lp, e14 = ev14_cols(P, L, rec)
        assert np.allclose(e14, ev[14], rtol=1e-6, atol=1e-9)
        hits = enumerate_hits(T)
        prize = {k: (pz[str(k)][1] if str(k) in pz and pz[str(k)][0] > 0 else (SHARE[str(k)] * rec if k >= 13 else 0)) for k in (10, 11, 12, 13, 14)}
        order = {"probables": top(lp), "valor14": top(e14), "valor_total": top(tot), "valor_13a10": top(low)}
        frac14.append(float(ev[14][order["valor_total"][:256]].sum() / tot[order["valor_total"][:256]].sum()))
        for n in budgets:
            solape[n].append(len(set(order["valor14"][:n]) & set(order["valor_total"][:n])) / n)
            for s in names:
                idx = order[s][:n]; h = hits[idx]
                pay[s][n].append(float(sum((h == k).sum() * prize[k] for k in prize)))
                for k in prize: cat[s][n][k] += float((h == k).sum() * prize[k])
                exp[s][n].append(float(tot[idx].sum()))
                maxh[s][n] = max(maxh[s][n], int(h.max()))
    rng = np.random.default_rng(3)
    J = len(jornadas)
    print("parte del valor esperado que viene del 14 en las 256 columnas de valor total: %.2f" % np.mean(frac14))
    for n in budgets:
        cost = n * PRICE
        print(f"\n{n} columnas ({cost:.0f} € por jornada); solape valor14 / valor_total: {np.mean(solape[n]):.2f}")
        for s in names:
            a = np.array(pay[s][n]); e = np.array(exp[s][n])
            b = np.array([a[rng.integers(0, J, J)].mean() for _ in range(4000)]) / cost
            print("  %-12s vuelve REAL %.2f (IC95 %.2f a %.2f) | esperado según modelo %.2f | jornadas con premio %d | máx aciertos %d | por categoría %s"
                  % (s, a.mean() / cost, np.percentile(b, 2.5), np.percentile(b, 97.5), e.mean() / cost, int((a > 0).sum()), maxh[s][n],
                     {k: round(v) for k, v in cat[s][n].items()}))
        d = np.array(pay["valor_total"][n]) - np.array(pay["valor14"][n])
        b = np.array([d[rng.integers(0, J, J)].mean() for _ in range(4000)]) / cost
        print("  valor_total − valor14: %+.2f € por euro (IC95 %+.2f a %+.2f); jornadas en que gana %d, pierde %d"
              % (d.mean() / cost, np.percentile(b, 2.5), np.percentile(b, 97.5), int((d > 0).sum()), int((d < 0).sum())))
        # sin la mayor jornada de cada estrategia
        for s in ("valor14", "valor_total"):
            a = np.sort(np.array(pay[s][n]))
            print("    %-12s sin su mejor jornada: vuelve %.2f" % (s, a[:-1].sum() / (cost * (J - 1))))


if __name__ == "__main__":
    main()
