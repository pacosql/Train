"""Resto de la pendiente 6: boletos que se pueden sellar a mano (múltiples y reducidas)
frente a las «columnas de valor» sueltas de la app, con premios reales.

Las columnas de valor de la app son n columnas sueltas (las de mayor valor esperado del 14):
hay que sellarlas una a una. Aquí se mide si con el mismo dinero se cobra lo mismo o más con
un boleto que se rellena de una vez:
  - múltiple directo con d dobles (2^d columnas), eligiendo partidos y signos para que la suma
    del valor esperado del 14 de todas sus columnas sea máxima («múltiple de valor»);
  - el múltiple de toda la vida: dobles donde más sube la probabilidad de acertar los 14
    («múltiple clásico»);
  - reducidas al 13: 4 triples en 9 columnas y 7 dobles en 16 columnas (códigos perfectos de
    Hamming: garantizan 13 si el 14 está en el desarrollo completo; la tabla oficial de
    Loterías es equivalente salvo el orden, aquí no se ha podido cotejar casilla a casilla).

No usa Supabase. Necesita .cache/q15_2024, .cache/q15_2025 y .cache/q15
(quiniela15 /resultados-quiniela/N?season=AAAA)."""
import io, contextlib, itertools, numpy as np
import contraste
from build import enumerate_hits, ev14_cols, SHARE, PRICE

N = 14


def idx_of(sets):
    """Índices (en la enumeración de 3^14) de todas las columnas del boleto múltiple."""
    i = np.zeros(1, dtype=np.int64)
    for s in sets:
        i = (i[:, None] * 3 + np.asarray(s, dtype=np.int64)[None, :]).ravel()
    return i


def decode(i):
    return [(int(i) // 3 ** (N - 1 - k)) % 3 for k in range(N)]


SUBSETS = {1: [(0,), (1,), (2,)], 2: [(0, 1), (0, 2), (1, 2)], 3: [(0, 1, 2)]}


def multiple(v, start, sizes_target):
    """Boleto múltiple (producto de signos por partido) que maximiza la suma de v.
    sizes_target: cuántos partidos con 2 signos y cuántos con 3, p. ej. {2: 6, 3: 0}.
    Voraz desde la mejor columna y luego mejora local (cambiar signos y permutar qué partido
    lleva el doble/triple) hasta que no sube."""
    sets = [(s,) for s in start]
    val = lambda ss: float(v[idx_of(ss)].sum())
    for size in (2, 3):
        for _ in range(sizes_target.get(size, 0) + (sizes_target.get(3, 0) if size == 2 else 0)):
            best = None
            for k in range(N):
                if len(sets[k]) != size - 1:
                    continue
                for sub in SUBSETS[size]:
                    if not set(sets[k]) <= set(sub):
                        continue
                    t = sets[:k] + [sub] + sets[k + 1:]
                    x = val(t)
                    if best is None or x > best[0]:
                        best = (x, t)
            sets = best[1]
    cur = val(sets)
    for _ in range(6):
        mejor = False
        for k in range(N):                                   # otros signos en el mismo partido
            for sub in SUBSETS[len(sets[k])]:
                t = sets[:k] + [sub] + sets[k + 1:]
                x = val(t)
                if x > cur * (1 + 1e-12):
                    sets, cur, mejor = t, x, True
        for a in range(N):                                   # pasar el doble/triple a otro partido
            for b in range(N):
                if len(sets[a]) <= len(sets[b]):
                    continue
                for sa in SUBSETS[len(sets[b])]:
                    for sb in SUBSETS[len(sets[a])]:
                        t = list(sets); t[a], t[b] = sa, sb
                        x = val(t)
                        if x > cur * (1 + 1e-12):
                            sets, cur, mejor = t, x, True
                            break
                    else:
                        continue
                    break
        if not mejor:
            break
    return sets


def clasico(P, sizes_target):
    """Múltiple que maximiza la probabilidad de acertar los 14 (separable: voraz exacto por cocientes)."""
    P = np.asarray(P)
    order = np.argsort(-P, axis=1)
    sets = [[int(order[k, 0])] for k in range(N)]
    pasos = [3] * sizes_target.get(3, 0) + [2] * sizes_target.get(2, 0)
    # primero los triples en los partidos donde más suma cubrir todo; luego los dobles
    libres = set(range(N))
    for size in pasos:
        k = max(libres, key=lambda k: P[k, order[k, :size]].sum() / P[k, order[k, 0]])
        sets[k] = [int(x) for x in order[k, :size]]
        libres.discard(k)
    return [tuple(sorted(s)) for s in sets]


HAM3 = [(a, b, (a + b) % 3, (a + 2 * b) % 3) for a in range(3) for b in range(3)]                       # 9 palabras, radio 1
HAM2 = [(d1, d2, d3, d4, (d1 + d2 + d4) % 2, (d1 + d3 + d4) % 2, (d2 + d3 + d4) % 2)
        for d1, d2, d3, d4 in itertools.product((0, 1), repeat=4)]                                       # 16 palabras, radio 1


def reducida(sets, base):
    """Columnas de la reducida al 13 sobre un múltiple de 4 triples o de 7 dobles.
    La columna base (palabra cero del código) siempre está incluida."""
    multi = [k for k in range(N) if len(sets[k]) > 1]
    code = HAM3 if len(sets[multi[0]]) == 3 else HAM2
    assert len(multi) == len(code[0])
    cols = []
    for w in code:
        c = [s[0] for s in sets]
        for k, bit in zip(multi, w):
            alt = [base[k]] + [s for s in sets[k] if s != base[k]]      # el signo base es el «0» del código
            c[k] = alt[bit]
        cols.append(sum(c[k] * 3 ** (N - 1 - k) for k in range(N)))
    return np.array(cols, dtype=np.int64)


def top(v, n):
    i = np.argpartition(-v, n * 4)[:n * 4]
    return i[np.lexsort((i, -v[i]))][:n]


def main():
    with contextlib.redirect_stdout(io.StringIO()):
        jornadas = contraste.main()
    print("jornadas con los 14 partidos cubiertos y premios reales:", len(jornadas))
    # nombre -> (nº de columnas, estrategia)
    planes = []
    for d in (4, 6, 8, 10):
        n = 2 ** d
        planes += [(n, "sueltas de valor (app)", ("sueltas", n)), (n, f"múltiple de valor {d} dobles", ("mv", {2: d})),
                   (n, f"múltiple clásico {d} dobles", ("mc", {2: d}))]
    planes += [(9, "sueltas de valor (app)", ("sueltas", 9)), (9, "reducida 4 triples, de valor", ("rv", {3: 4})),
               (9, "reducida 4 triples, clásica", ("rc", {3: 4})), (9, "múltiple de valor 2 triples", ("mv", {3: 2})),
               (16, "reducida 7 dobles, de valor", ("rv", {2: 7})), (16, "reducida 7 dobles, clásica", ("rc", {2: 7}))]
    pay = {(n, s): [] for n, s, _ in planes}; exp = {(n, s): [] for n, s, _ in planes}
    maxh = {(n, s): 0 for n, s, _ in planes}; cat = {(n, s): {k: 0.0 for k in (10, 11, 12, 13, 14)} for n, s, _ in planes}
    solape = {(n, s): [] for n, s, _ in planes}
    for season, j, P, L, T, pz, rec in jornadas:
        P = [np.asarray(x, float) / np.sum(x) for x in P]
        lp, e14 = ev14_cols(P, L, rec)
        hits = enumerate_hits(T)
        prize = {k: (pz[str(k)][1] if str(k) in pz and pz[str(k)][0] > 0 else (SHARE[str(k)] * rec if k >= 13 else 0)) for k in (10, 11, 12, 13, 14)}
        best = decode(top(e14, 1)[0]); prob = [int(np.argmax(p)) for p in P]
        cache = {}
        for n, s, (kind, arg) in planes:
            key = (kind, str(arg))
            if key not in cache:
                if kind == "sueltas": idx = top(e14, arg)
                elif kind == "mv": idx = idx_of(multiple(e14, best, arg))
                elif kind == "mc": idx = idx_of(clasico(P, arg))
                elif kind == "rv": idx = reducida(multiple(e14, best, arg), best)
                elif kind == "rc": idx = reducida(clasico(P, arg), prob)
                cache[key] = idx
            idx = cache[key]
            assert len(idx) == n == len(set(idx.tolist())), (n, s, len(idx))
            h = hits[idx]
            pay[(n, s)].append(float(sum((h == k).sum() * prize[k] for k in prize)))
            for k in prize: cat[(n, s)][k] += float((h == k).sum() * prize[k])
            exp[(n, s)].append(float(e14[idx].sum()))
            maxh[(n, s)] = max(maxh[(n, s)], int(h.max()))
            solape[(n, s)].append(len(set(idx.tolist()) & set(top(e14, n).tolist())) / n)
    rng = np.random.default_rng(3)
    J = len(jornadas)
    for n in sorted({n for n, _, _ in planes}):
        cost = n * PRICE
        print(f"\n{n} columnas ({cost:.2f} € por jornada, {cost * J:.0f} € en las {J} jornadas)")
        ref = np.array(pay[(n, "sueltas de valor (app)")])
        for m, s, _ in planes:
            if m != n: continue
            a = np.array(pay[(n, s)])
            b = np.array([a[rng.integers(0, J, J)].mean() for _ in range(4000)]) / cost
            srt = np.sort(a)
            print("  %-30s vuelve REAL %.2f (IC95 %.2f a %.2f) | valor del 14 según modelo %.2f | jornadas con premio %d | máx aciertos %d | sin su mejor jornada %.2f | comparte con las sueltas %.0f%% | por categoría %s"
                  % (s, a.mean() / cost, np.percentile(b, 2.5), np.percentile(b, 97.5), np.mean(exp[(n, s)]) / cost, int((a > 0).sum()),
                     maxh[(n, s)], srt[:-1].sum() / (cost * (J - 1)), 100 * np.mean(solape[(n, s)]), {k: round(v) for k, v in cat[(n, s)].items()}))
            if s != "sueltas de valor (app)":
                d = a - ref
                b = np.array([d[rng.integers(0, J, J)].mean() for _ in range(4000)]) / cost
                print("      − sueltas de valor: %+.2f € por euro (IC95 %+.2f a %+.2f); jornadas en que gana %d, pierde %d"
                      % (d.mean() / cost, np.percentile(b, 2.5), np.percentile(b, 97.5), int((d > 0).sum()), int((d < 0).sum())))


if __name__ == "__main__":
    main()
