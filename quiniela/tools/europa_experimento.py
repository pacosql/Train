"""Experimento (30-12-2026): ¿pesa haber jugado en Europa entre semana? (pendiente 1c)
Calendario de Champions (2017-18 en adelante), Europa League (2019-20 en adelante) y
Conference League (2024-25 en adelante) de fixturedownload.com/feed/json/<competición>-<año>
(solo fase de grupos/liga y eliminatorias; sin previas, sin Copa del Rey, y faltan las
Conference de 2021-22 a 2023-24). Variables por equipo antes de cada partido de liga:
  eur_antes   jugó en Europa en los 4 días anteriores
  eur_fuera   ... y ese partido fue fuera de casa (viaje)
  eur_despues juega en Europa en los 4 días siguientes (posibles rotaciones)
  descanso_t  días desde su último partido de liga O de Europa (tope 10)
Todas como local − visitante. Igual que en correccion_experimento.py: la base (modelo final
de producción entrenado con las 5 ligas, o las cuotas tal cual) se deja fija y solo se
aprende 1 número (inclina 1 frente a 2) o 2 (además mueve la X) con temporadas anteriores."""
import os, json, glob, bisect, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from scipy.optimize import minimize
import model

HERE = os.path.dirname(os.path.abspath(__file__))
EU = os.path.join(HERE, ".cache", "europa")
COMPS = {"champions-league": range(2017, 2027), "europa-league": range(2019, 2027), "conference-league": range(2024, 2027)}
MAPA = {"Athletic Club": "Ath Bilbao", "Atleti": "Ath Madrid", "Atlético": "Ath Madrid", "Atlético Madrid": "Ath Madrid",
        "Atlético de Madrid": "Ath Madrid", "Real Betis": "Betis", "Espanyol": "Espanol", "Rayo Vallecano": "Vallecano",
        "Real Sociedad": "Sociedad", "Man Utd": "Man United", "Man. United": "Man United", "Manchester United": "Man United",
        "Man. City": "Man City", "Manchester City": "Man City", "Tottenham Hotspur": "Tottenham"}
T = np.array([1.0, 0.0, -1.0]); D = np.array([0.0, 1.0, 0.0])


def baja():
    import urllib.request
    os.makedirs(EU, exist_ok=True)
    for c, years in COMPS.items():
        for y in years:
            p = os.path.join(EU, f"{c}-{y}.json")
            if not os.path.exists(p) or y == max(years):
                try:
                    rq = urllib.request.Request(f"https://fixturedownload.com/feed/json/{c}-{y}", headers={"User-Agent": "curl/8"})
                    open(p, "wb").write(urllib.request.urlopen(rq, timeout=30).read())
                except Exception as e:
                    print("aviso: no se pudo bajar", c, y, e)


def calendario():
    """equipo (nombre football-data) -> lista ordenada de (fecha, fue_fuera)."""
    cal = {}
    for f in glob.glob(os.path.join(EU, "*.json")):
        for x in json.load(open(f)):
            d = pd.Timestamp(x["DateUtc"][:10])
            for t, fuera in ((x["HomeTeam"], 0), (x["AwayTeam"], 1)):
                cal.setdefault(MAPA.get(t, t), []).append((d, fuera))
    return {t: sorted(set(v)) for t, v in cal.items()}


def feats(df, cal, dias=4):
    last = {}; rows = []
    for r in df.itertuples(index=False):
        f = {}
        for lado, t in (("h", r.home), ("a", r.away)):
            c = cal.get(t, []); i = bisect.bisect_left(c, (r.date, -1))
            antes = c[i - 1] if i > 0 else None
            j = bisect.bisect_right(c, (r.date, 9)); desp = c[j] if j < len(c) else None
            da = (r.date - antes[0]).days if antes else 99
            f["antes_" + lado] = float(1 <= da <= dias)
            f["fuera_" + lado] = float(1 <= da <= dias and antes[1] == 1)
            f["desp_" + lado] = float(desp is not None and 1 <= (desp[0] - r.date).days <= dias)
            dl = (r.date - last[t]).days if t in last else 10
            f["desc_" + lado] = float(min(dl, da, 10))
        rows.append({"eur_antes": f["antes_h"] - f["antes_a"], "eur_fuera": f["fuera_h"] - f["fuera_a"],
                     "eur_despues": f["desp_h"] - f["desp_a"], "descanso_t": f["desc_h"] - f["desc_a"],
                     "alguno": float(f["antes_h"] + f["antes_a"] + f["desp_h"] + f["desp_a"] > 0)})
        last[r.home] = last[r.away] = r.date
    return pd.DataFrame(rows)


def ll_each(P, y):
    return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


def aplica(P, x, w):
    L = np.log(P) + x[:, None] * (w[0] * T + (w[1] if len(w) > 1 else 0.0) * D)[None, :]
    L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def ajusta(P, x, y, k, l2=1e-3):
    f = lambda w: ll_each(aplica(P, x, w), y).mean() + l2 * (w ** 2).sum()
    return minimize(f, np.zeros(k), method="BFGS").x


if __name__ == "__main__":
    baja()
    df = model.load()
    F, _ = model.build_features(df)
    F = pd.concat([F, feats(df, calendario())], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    cols = model.OWN + model.MKT; okm = F.mH.notna().to_numpy()
    S = ["1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]   # temporadas con Champions y Europa League
    for c in ("bH", "bD", "bA", "pH", "pD", "pA"): F[c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        F.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        F.loc[te, ["pH", "pD", "pA"]] = model.Softmax().fit(model.xmat(F[tr], model.OWN), y[tr]).predict(model.xmat(F[te], model.OWN))
    ok = F.bH.notna().to_numpy()
    V = ["eur_antes", "eur_fuera", "eur_despues", "descanso_t"]
    te_all = ok & (F.season > S[0]).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; con algún equipo con Europa a ≤4 días: %d" % (S[1], S[-1], te_all.sum(), int(F.alguno[te_all].sum())))
    for v in V[:3]:
        print("  %-11s local sí/visitante no: %d   visitante sí/local no: %d" % (v, int((F[v][te_all] > 0).sum()), int((F[v][te_all] < 0).sum())))
    # lectura directa: ¿rinde peor de lo que dicen las cuotas el equipo que viene de Europa?
    for v in V[:3]:
        for nm, m in (("local", F[v] > 0), ("visitante", F[v] < 0)):
            m = (m & ok).to_numpy()
            real = (y[m] == (0 if nm == "local" else 2)).mean(); esp = F.loc[m, "mH" if nm == "local" else "mA"].mean()
            se = np.sqrt(real * (1 - real) / m.sum())
            print("  %-11s solo el %-9s: gana %.1f %% frente a %.1f %% según cuotas (n=%d, ±%.1f)" % (v, nm, 100 * real, 100 * esp, m.sum(), 196 * se))
    rng = np.random.default_rng(0)
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base         acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in S[1:]:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-11s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
