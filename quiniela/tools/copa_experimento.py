"""Experimento (31-12-2026, 42ª pasada apuntada): ¿pesa haber jugado la COPA DEL REY entre semana?
Era lo que faltaba del pendiente 1c (Europa se probó el 30-12 sin Copa). Calendario de la
Copa de 2017-18 a 2026-27 sacado de las fichas de partido de Wikipedia en inglés
(«<año>–<año> Copa del Rey», action=raw; una ficha por partido con fecha y equipos).
Variables por equipo antes de cada partido de liga (Primera y Segunda), local − visitante:
  copa_antes    jugó Copa en los 4 días anteriores
  copa_fuera    ... y fue fuera de casa
  copa_despues  juega Copa en los 4 días siguientes (posibles rotaciones)
  semana_antes  jugó Copa O Europa en los 4 días anteriores
  descanso_c    días desde su último partido de liga, Copa o Europa (tope 10)
Corrección de 1 o 2 números sobre base fija, validación temporada a temporada, como
europa_experimento.py, pero solo con partidos españoles."""
import os, re, glob, time, urllib.request, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
import europa_experimento as eu
from europa_experimento import ll_each, aplica, ajusta

HERE = os.path.dirname(os.path.abspath(__file__))
CP = os.path.join(HERE, ".cache", "copa")
MAPA = {"Athletic Bilbao": "Ath Bilbao", "Real Sociedad": "Sociedad", "Real Betis": "Betis", "Atlético Madrid": "Ath Madrid",
        "Rayo Vallecano": "Vallecano", "Leganés": "Leganes", "Espanyol": "Espanol", "Alavés": "Alaves", "Sporting Gijón": "Sp Gijon",
        "Celta Vigo": "Celta", "Cádiz": "Cadiz", "Almería": "Almeria", "Mirandés": "Mirandes", "UD Logroñés": "Logrones",
        "Málaga": "Malaga", "Racing Santander": "Santander", "Deportivo La Coruña": "La Coruna", "Deportivo A Coruña": "La Coruna",
        "Castellón": "Castellon", "Córdoba": "Cordoba", "Alcorcón": "Alcorcon", "Gimnàstic": "Gimnastic", "Racing Ferrol": "Ferrol",
        "Extremadura": "Extremadura UD", "Real Oviedo": "Oviedo", "Real Zaragoza": "Zaragoza", "Real Valladolid": "Valladolid",
        "Reus": "Reus Deportiu", "Lorca": "Lorca"}
MES = {m: i + 1 for i, m in enumerate("January February March April May June July August September October November December".split())}


def baja():
    os.makedirs(CP, exist_ok=True)
    for y in range(2017, 2027):
        p = os.path.join(CP, "%d.txt" % y)
        if os.path.exists(p) and y < 2026: continue
        u = "https://en.wikipedia.org/w/index.php?title=%d%%E2%%80%%93%02d_Copa_del_Rey&action=raw" % (y, (y + 1) % 100)
        try:
            open(p, "wb").write(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "quiniela-research/1.0"}), timeout=30).read())
            time.sleep(2)
        except Exception as e: print("aviso: no se pudo bajar", y, e)


def nombre(s):
    s = re.sub(r"\{\{[^}]*\}\}", "", s).replace("'''", "")
    m = re.search(r"\[\[([^\]|]*)(?:\|([^\]]*))?\]\]", s)
    n = (m.group(2) or m.group(1)).strip() if m else s.strip()
    return MAPA.get(n, n)


def fecha(s):
    m = re.search(r"[Ss]tart date\|(\d{4})\|(\d{1,2})\|(\d{1,2})", s)
    if m: return pd.Timestamp(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    m = re.search(r"(\d{1,2})\s+([A-Z][a-z]+)\s+(\d{4})", s)
    if m and m.group(2) in MES: return pd.Timestamp(int(m.group(3)), MES[m.group(2)], int(m.group(1)))
    return None


def calendario():
    cal = {}; n = 0; sin = 0
    for f in sorted(glob.glob(os.path.join(CP, "*.txt"))):
        for b in re.split(r"\{\{\s*[Ff]ootball\s?box[^\n|]*", open(f, encoding="utf8").read())[1:]:
            d = re.search(r"\|\s*date\s*=\s*([^\n]+)", b); a = re.search(r"\|\s*team1\s*=\s*([^\n]+)", b); c = re.search(r"\|\s*team2\s*=\s*([^\n]+)", b)
            dt = fecha(d.group(1)) if d else None
            if not (dt is not None and a and c): sin += 1; continue
            n += 1
            for t, fuera in ((nombre(a.group(1)), 0), (nombre(c.group(1)), 1)): cal.setdefault(t, []).append((dt, fuera))
    print("partidos de Copa con fecha: %d (sin fecha o equipos: %d)" % (n, sin))
    return {t: sorted(set(v)) for t, v in cal.items()}


if __name__ == "__main__":
    baja(); eu.baja()
    cc = calendario(); ce = eu.calendario()
    df = model.load()
    esp = sorted(set(df[df["div"].isin(["SP1", "SP2"]) & (df.season >= "1718")].home))
    print("equipos de liga sin ningún partido de Copa encontrado:", [t for t in esp if t not in cc])
    todo = {t: sorted(set(cc.get(t, []) + ce.get(t, []))) for t in set(cc) | set(ce)}
    F, _ = model.build_features(df)
    a = eu.feats(df, cc).rename(columns={"eur_antes": "copa_antes", "eur_fuera": "copa_fuera", "eur_despues": "copa_despues", "descanso_t": "descanso_copa", "alguno": "alguno_c"})
    b = eu.feats(df, todo).rename(columns={"eur_antes": "semana_antes", "descanso_t": "descanso_c"})[["semana_antes", "descanso_c"]]
    F = pd.concat([F, a, b], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    cols = model.OWN + model.MKT; okm = F.mH.notna().to_numpy()
    S = ["1718", "1819", "1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    for c in ("bH", "bD", "bA", "pH", "pD", "pA"): F[c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        F.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        F.loc[te, ["pH", "pD", "pA"]] = model.Softmax().fit(model.xmat(F[tr], model.OWN), y[tr]).predict(model.xmat(F[te], model.OWN))
    ok = (F.bH.notna() & F["div"].isin(["SP1", "SP2"])).to_numpy()
    V = ["copa_antes", "copa_fuera", "copa_despues", "semana_antes", "descanso_c"]
    te_all = ok & (F.season > S[0]).to_numpy(); Y = y[te_all]
    print("partidos de prueba españoles (%s a %s): %d; con algún equipo con Copa a ≤4 días: %d" % (S[1], S[-1], te_all.sum(), int(F.alguno_c[te_all].sum())))
    for v in V[:4]:
        print("  %-12s local sí/visitante no: %d   visitante sí/local no: %d" % (v, int((F[v][te_all] > 0).sum()), int((F[v][te_all] < 0).sum())))
        for nm, m in (("local", F[v] > 0), ("visitante", F[v] < 0)):
            m = (m.to_numpy() & te_all)
            real = (y[m] == (0 if nm == "local" else 2)).mean(); esp_ = F.loc[m, "mH" if nm == "local" else "mA"].mean()
            print("     solo el %-9s: gana %.1f %% frente a %.1f %% según cuotas (n=%d, ±%.1f)" % (nm, 100 * real, 100 * esp_, m.sum(), 196 * np.sqrt(real * (1 - real) / m.sum())))
    rng = np.random.default_rng(0)
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base  acierto %.4f  logloss %.5f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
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
                print("  +%-12s %dp  acierto %.4f  logloss %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a_ for a_ in ws)))
