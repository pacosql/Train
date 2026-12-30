"""Experimento (30-12-2026, 17ª pasada): el tiempo en el estadio a la hora del partido.
Pendiente 1b (petición de Paco). ¿Cambian la lluvia, el viento, el frío o el calor la ventaja
del local o la frecuencia del empate, más allá de lo que dicen el modelo y las cuotas?
Fuente: NASA POWER (reanálisis MERRA-2, horario, sin clave):
  https://power.larc.nasa.gov/api/temporal/hourly/point  (T2M, PRECTOTCORR, WS10M)
una petición por estadio y año (coordenadas de viaje_experimento.py), en .cache/meteo.
open-meteo (archivo) dio «Daily API request limit exceeded» tras 2 peticiones.
Ventana: las 3 horas desde el inicio (columna Time de football-data, hora británica ≈ UTC,
desde 2019-20); si no hay hora, de 12 a 20 UTC. Variables sin dirección:
  lluvia        log(1 + mm en la ventana, por hora)
  llueve        más de 0,5 mm/h de media
  viento        m/s de media
  ventoso       más de 7 m/s (25 km/h) de media
  frio          menos de 5 °C
  calor         más de 26 °C
  malo          llueve o ventoso
Se prueba como corrección sobre base fija: 1 número (ventaja del local), 2 (además la X) y
«x» (solo la X), igual que en horario_experimento.py y empate_experimento.py."""
import json, os, sys, time, urllib.request, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta
from empate_experimento import aplica_x, ajusta_x
from horario_experimento import horas
from viaje_experimento import C

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache", "meteo")
P = ("T2M", "PRECTOTCORR", "WS10M")
ANOS = range(2015, 2027)


def _una(k):
    la, lo, a = k
    p = os.path.join(D, "%.2f_%.2f_%d.json" % (la, lo, a))
    if os.path.exists(p): return
    u = ("https://power.larc.nasa.gov/api/temporal/hourly/point?parameters=%s&community=RE&longitude=%s&latitude=%s"
         "&start=%d0101&end=%d1231&format=JSON&time-standard=UTC" % (",".join(P), lo, la, a, a))
    for i in range(4):
        try:
            j = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=120).read())
            json.dump(j["properties"]["parameter"], open(p + ".tmp", "w")); os.replace(p + ".tmp", p); return
        except Exception as e:
            print("  error", la, lo, a, e, flush=True); time.sleep(10 * (i + 1))


def baja():
    from concurrent.futures import ThreadPoolExecutor
    os.makedirs(D, exist_ok=True)
    with ThreadPoolExecutor(5) as ex:
        list(ex.map(_una, [(la, lo, a) for la, lo in sorted(set(C.values())) for a in ANOS]))


_M = {}
def serie(la, lo, a):
    k = (la, lo, a)
    if k not in _M:
        p = os.path.join(D, "%.2f_%.2f_%d.json" % (la, lo, a))
        _M[k] = json.load(open(p)) if os.path.exists(p) else None
    return _M[k]


def feats(F):
    H = horas()
    rows = []
    for dv, s, h, a, d in zip(F["div"], F.season, F.home, F.away, F.date):
        r = {"temp": np.nan, "mm": np.nan, "ms": np.nan}
        m = serie(*C[h], d.year) if h in C else None
        if m:
            t = H.get((dv, s, h, a))
            hs = range(int(t), int(t) + 3) if t is not None else range(12, 20)
            ks = [(d + pd.Timedelta(hours=x)).strftime("%Y%m%d%H") for x in hs]
            for n, pr in zip(("temp", "mm", "ms"), P):
                v = [m[pr].get(k, -999) for k in ks if k[:4] == str(d.year)]
                v = [x for x in v if x > -900]
                if v: r[n] = float(np.mean(v))
        rows.append(r)
    o = pd.DataFrame(rows, index=F.index)
    o["con_tiempo"] = o.mm.notna() & o.ms.notna() & o.temp.notna()
    z = lambda c: c.fillna(False).astype(float)
    o["lluvia"] = np.log1p(o.mm.fillna(0)); o["llueve"] = z(o.mm > 0.5)
    o["viento"] = o.ms.fillna(o.ms.mean()); o["ventoso"] = z(o.ms > 7)
    o["frio"] = z(o.temp < 5); o["calor"] = z(o.temp > 26)
    o["malo"] = np.maximum(o.llueve, o.ventoso)
    return o


if __name__ == "__main__":
    if "--offline" not in sys.argv: baja()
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
    ok = F.bH.notna().to_numpy() & F.con_tiempo.to_numpy()
    V = ["lluvia", "llueve", "viento", "ventoso", "frio", "calor", "malo"]
    te0 = F.bH.notna().to_numpy() & F.season.isin(PRUEBA).to_numpy()
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d de %d con tiempo" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), te0.sum()))
    print("  por temporada:", " ".join("%s:%d/%d" % (s, (te_all & (F.season == s).to_numpy()).sum(), (te0 & (F.season == s).to_numpy()).sum()) for s in PRUEBA))
    pts_all = np.where(y == 0, 1, np.where(y == 1, .5, 0)); esp_all = (F.mH + .5 * F.mD).to_numpy()
    emp = (y == 1).astype(float); mD = F.mD.to_numpy()
    gol = (F.gh + F.ga).to_numpy(float) if "gh" in F else None
    for v in ["llueve", "ventoso", "frio", "calor", "malo"]:
        for val in (1, 0):
            m = te_all & (F[v].to_numpy() == val); n = m.sum(); pts = pts_all[m]
            print("  %-8s=%d n=%5d  local %.3f frente a %.3f según cuotas (±%.3f); empates %.3f frente a %.3f (±%.3f)%s"
                  % (v, val, n, pts.mean(), esp_all[m].mean(), 1.96 * pts.std() / np.sqrt(n), emp[m].mean(), mD[m].mean(),
                     1.96 * emp[m].std() / np.sqrt(n), "; goles %.2f" % np.nanmean(gol[m]) if gol is not None else ""))
    rng = np.random.default_rng(0)
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base       acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in (1, 2, "x"):
                Q = Pb.copy(); ws = []
                for s in PRUEBA:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    mu, sd = x[tr].mean(), x[tr].std()
                    if sd < 1e-6: continue
                    if k == "x":
                        w = ajusta_x(Pb[tr], (x[tr] - mu) / sd, y[tr]); ws.append(w); Q[te] = aplica_x(Pb[te], (x[te] - mu) / sd, w)
                    else:
                        w = ajusta(Pb[tr], (x[tr] - mu) / sd, y[tr], k); ws.append(w[0]); Q[te] = aplica(Pb[te], (x[te] - mu) / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-8s %sp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  peso por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
