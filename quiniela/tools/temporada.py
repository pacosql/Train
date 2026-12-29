"""Simula el resto de la temporada jugando columnas de valor todas las jornadas con un
presupuesto fijo: probabilidad de acabar ganando y de ganar mucho. Usa como jornadas tipo
las de tres temporadas con los 14 partidos cubiertos (ver contraste.py)."""
import sys, io, contextlib, numpy as np
import contraste
from build import ev14_cols, decode, hit_dist, SHARE, PRICE

REST = int(sys.argv[1]) if len(sys.argv) > 1 else 44


def pays(Pt, L, cols, rec, S, rng):
    n = 14
    truth = np.stack([rng.choice(3, size=S, p=Pt[i] / Pt[i].sum()) for i in range(n)], 1)
    q = np.stack([L[i][truth[:, i]] for i in range(n)], 1)
    lam = hit_dist(q) * (rec / PRICE)
    c8, t8 = cols.astype(np.int8), truth.astype(np.int8)
    cnt = np.zeros((S, 15))
    step = max(1, 4_000_000 // (len(cols) * 14))
    for a in range(0, S, step):
        h = (t8[a:a + step, None, :] == c8[None, :, :]).sum(2)
        for k in range(10, 15):
            cnt[a:a + step, k] = (h == k).sum(1)
    pay = np.zeros(S)
    for k in (10, 11, 12, 13, 14):
        per = SHARE[str(k)] * rec / np.maximum(rng.poisson(lam[:, k]) + cnt[:, k], 1)
        if k == 10:
            per = np.where(per < 1.5, 0, per)
        pay += cnt[:, k] * per
    return pay


def main():
    with contextlib.redirect_stdout(io.StringIO()):
        J = contraste.main()
    rng = np.random.default_rng(5)
    print("jornadas tipo:", len(J), "| jornadas que quedan:", REST)
    for N in (16, 64, 256, 1024, 4096):
        S = 4000 if N <= 256 else 1500 if N == 1024 else 600
        pick = J if N <= 256 else [J[i] for i in rng.choice(len(J), 40 if N == 1024 else 24, replace=False)]
        res = {"modelo": [], "prudente": []}
        for season, j, P, L, T, pz, rec in pick:
            lp, ev = ev14_cols(P, L, rec)
            cols = decode(np.argsort(-ev, kind="stable")[:N])
            res["modelo"].append(pays(P, L, cols, rec, S, rng))
            res["prudente"].append(pays([(a + b) / 2 for a, b in zip(P, L)], L, cols, rec, S, rng))
        cost = N * PRICE * REST
        for k, arr in res.items():
            A = np.stack(arr); T_ = 20000; tot = np.zeros(T_)
            for r in range(REST):
                tot += A[rng.integers(0, len(arr), T_), rng.integers(0, S, T_)]
            net = tot - cost
            print("%5d col %7.0f €/jornada gasto %7d | %-8s | P(ganar) %.3f | P(neto>10k) %.3f | P(neto>50k) %.3f | mediana neto %8d | media neto %8d | P(perder>80%%) %.2f"
                  % (N, N * PRICE, cost, k, (net > 0).mean(), (net > 10000).mean(), (net > 50000).mean(), np.median(net), net.mean(), (tot < 0.2 * cost).mean()))


if __name__ == "__main__":
    main()
