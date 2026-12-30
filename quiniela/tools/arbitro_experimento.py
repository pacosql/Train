"""Experimento (30-12-2026, 10ª pasada): el árbitro.
¿Hay árbitros con los que el local rinde más (o hay más empates) de lo que dicen las cuotas?
football-data trae la columna Referee solo en Inglaterra y Escocia (E0, E1, SC0), así que la
prueba se hace con esas tres ligas; en España no hay dato. Variables por partido, calculadas
solo con los partidos ANTERIORES del mismo árbitro y encogidas con n/(n+K), K=30:
  arb_local  resultado medio del local (1 / 0,5 / 0) menos lo esperado por cuotas
  arb_x      frecuencia de empate menos la probabilidad de empate de las cuotas
  arb_tarj   tarjetas por partido del árbitro menos la media de su liga hasta entonces
  arb_sesgo  tarjetas al visitante menos al local, frente a la media de su liga
Son variables sin dirección: 1 número mueve la ventaja del local y 2 además la X.
Corrección de 1 o 2 números sobre base fija, igual que en horario_experimento.py."""
import os, re, warnings; warnings.filterwarnings("ignore")
from collections import defaultdict
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta

K = 30


def norm(r):
    """'M Dean', 'Dean, M.', 'Mike Dean' -> 'dean m' (apellido + inicial)."""
    r = re.sub(r"[^A-Za-z, ]", "", str(r)).strip()
    if not r or r.lower() == "nan": return None
    if "," in r:
        ap, nom = [t.strip() for t in r.split(",", 1)]
    else:
        t = r.split()
        if len(t) == 1: return t[0].lower()
        nom, ap = t[0], t[-1]
    return (ap + " " + nom[:1]).lower().strip()


def arbitros():
    a = {}
    for s in model.SEASONS:
        for d in model.DIVS:
            p = os.path.join(model.FD, f"{d}_{s}.csv")
            if not os.path.exists(p): continue
            x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip")
            if "Referee" not in x: continue
            x = x.dropna(subset=["HomeTeam", "AwayTeam"])
            num = lambda c: pd.to_numeric(x[c], errors="coerce") if c in x else pd.Series(np.nan, index=x.index)
            th = num("HY") + num("HR"); ta = num("AY") + num("AR")
            for ht, at, r, h, v in zip(x.HomeTeam.str.strip(), x.AwayTeam.str.strip(), x.Referee, th, ta):
                n = norm(r)
                if n: a[(d, s, ht, at)] = (n, h, v)
    return a


def feats(F):
    A = arbitros()
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    pts = np.where(y == 0, 1, np.where(y == 1, .5, 0)); esp = (F.mH + .5 * F.mD).to_numpy(); mD = F.mD.to_numpy()
    n = len(F); out = {c: np.zeros(n) for c in ("arb_local", "arb_x", "arb_tarj", "arb_sesgo")}
    con = np.zeros(n); prev = np.zeros(n)
    R = defaultdict(lambda: [0, 0.0, 0.0, 0, 0.0, 0.0])      # n con cuota, suma res local, suma res X, n tarjetas, suma tarj, suma sesgo
    L = defaultdict(lambda: [0, 0.0, 0.0])                    # liga: n, tarjetas, sesgo
    orden = np.argsort(F.date.to_numpy(), kind="stable")
    keys = list(zip(F["div"], F.season, F.home, F.away)); fechas = F.date.to_numpy()
    i = 0
    while i < n:                                             # por días: lo del mismo día no se ve
        j = i
        while j < n and fechas[orden[j]] == fechas[orden[i]]: j += 1
        dia = orden[i:j]
        for t in dia:
            a = A.get(keys[t])
            if not a: continue
            r = R[a[0]]; l = L[keys[t][0]]; con[t] = 1; prev[t] = r[0]
            out["arb_local"][t] = r[1] / (r[0] + K); out["arb_x"][t] = r[2] / (r[0] + K)
            if l[0] > 50:
                out["arb_tarj"][t] = (r[4] - r[3] * l[1] / l[0]) / (r[3] + K)
                out["arb_sesgo"][t] = (r[5] - r[3] * l[2] / l[0]) / (r[3] + K)
        for t in dia:
            a = A.get(keys[t])
            if not a: continue
            r = R[a[0]]; l = L[keys[t][0]]
            if not np.isnan(esp[t]):
                r[0] += 1; r[1] += pts[t] - esp[t]; r[2] += (y[t] == 1) - mD[t]
            if not (np.isnan(a[1]) or np.isnan(a[2])):
                r[3] += 1; r[4] += a[1] + a[2]; r[5] += a[2] - a[1]
                l[0] += 1; l[1] += a[1] + a[2]; l[2] += a[2] - a[1]
        i = j
    o = pd.DataFrame(out, index=F.index); o["con_arb"] = con; o["arb_prev"] = prev
    return o


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    F = pd.concat([F, feats(F)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    cols = model.OWN + model.MKT; okm = F.mH.notna().to_numpy()
    S = ["1516", "1617", "1718", "1819", "1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    PRUEBA = S[-8:]
    for c in ("bH", "bD", "bA", "pH", "pD", "pA"): F[c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        F.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        F.loc[te, ["pH", "pD", "pA"]] = model.Softmax().fit(model.xmat(F[tr], model.OWN), y[tr]).predict(model.xmat(F[te], model.OWN))
    arb = F.con_arb.to_numpy() == 1
    ok = F.bH.notna().to_numpy() & arb                       # solo partidos con árbitro conocido
    V = ["arb_local", "arb_x", "arb_tarj", "arb_sesgo"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos con árbitro por liga:", F[arb].groupby("div").size().to_dict(), "| árbitros distintos:", len({a[0] for a in arbitros().values()}))
    print("partidos de prueba (%s a %s) con árbitro: %d; con 30+ partidos previos del árbitro: %d"
          % (PRUEBA[0], PRUEBA[-1], te_all.sum(), int((F.arb_prev[te_all] >= 30).sum())))
    pts_all = np.where(y == 0, 1, np.where(y == 1, .5, 0)); esp_all = (F.mH + .5 * F.mD).to_numpy()
    emp = (y == 1).astype(float); mD = F.mD.to_numpy()
    for v, tgt, ref, nom in (("arb_local", pts_all, esp_all, "resultado medio del local"), ("arb_x", emp, mD, "empates")):
        x = F[v].to_numpy(); q1, q9 = np.quantile(x[te_all], [.1, .9])
        for et, m in (("10 %% más bajo", te_all & (x <= q1)), ("10 %% más alto", te_all & (x >= q9))):
            print(("  %-9s " + et + "  n=%5d  %s %.3f frente a %.3f según cuotas (±%.3f)")
                  % (v, m.sum(), nom, tgt[m].mean(), ref[m].mean(), 1.96 * tgt[m].std() / np.sqrt(m.sum())))
    rng = np.random.default_rng(0)
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base       acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in PRUEBA:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    sd = x[tr].std()
                    if sd < 1e-6: continue
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-10s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
