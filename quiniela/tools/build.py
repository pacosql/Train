"""Genera quiniela/data.json: modelo, variables de entrada con su fuente,
simulación jornada a jornada de esta temporada y pronóstico de la próxima.

Uso:  python3 quiniela/tools/build.py            (baja datos nuevos y recalcula)
      python3 quiniela/tools/build.py --offline  (usa solo la caché)
"""
import json, os, sys, datetime, urllib.request
import numpy as np, pandas as pd
from model import (download, load, build_features, Softmax, xmat, metrics, mkt_features,
                   OWN, MKT, DIVS, DIVNAME, SEASONS, HERE)
import slates

PRICE = 0.75
SHARE = {"p15": 0.075, "14": 0.16, "13": 0.075, "12": 0.075, "11": 0.075, "10": 0.09}
CUR = SEASONS[-1]
Q2FD = {  # nombre en quiniela15 -> nombre en football-data.co.uk
    "Alavés": "Alaves", "Athletic": "Ath Bilbao", "At. Madrid": "Ath Madrid", "Barcelona": "Barcelona", "Betis": "Betis",
    "Celta": "Celta", "Elche": "Elche", "Espanyol": "Espanol", "Getafe": "Getafe", "Deportivo": "La Coruna",
    "Levante": "Levante", "Málaga": "Malaga", "Osasuna": "Osasuna", "Real Madrid": "Real Madrid",
    "R. Santander": "Santander", "Sevilla": "Sevilla", "R. Sociedad": "Sociedad", "Valencia": "Valencia",
    "Rayo": "Vallecano", "Villarreal": "Villarreal", "Albacete": "Albacete", "Almería": "Almeria", "Andorra": "Andorra",
    "Burgos": "Burgos", "Cádiz": "Cadiz", "Castellón": "Castellon", "Celta Fortuna": "Celta B", "Ceuta": "Ceuta",
    "Córdoba": "Cordoba", "Eibar": "Eibar", "Eldense": "Eldense", "Girona": "Girona", "Granada": "Granada",
    "Las Palmas": "Las Palmas", "Leganés": "Leganes", "Mallorca": "Mallorca", "Real Oviedo": "Oviedo",
    "Sabadell": "Sabadell", "R. Sociedad B": "Sociedad B", "Sporting Gijón": "Sp Gijon", "Tenerife": "Tenerife",
    "Valladolid": "Valladolid", "Arsenal": "Arsenal", "Aston Villa FC": "Aston Villa", "Bournemouth": "Bournemouth",
    "Brentford": "Brentford", "Brighton": "Brighton", "Chelsea": "Chelsea", "Coventry": "Coventry",
    "Crystal Palace": "Crystal Palace", "Everton FC": "Everton", "Fulham": "Fulham", "Hull City AFC": "Hull",
    "Ipswich Town": "Ipswich", "Leeds": "Leeds", "Liverpool": "Liverpool", "Man. City": "Man City",
    "Man. United": "Man United", "Newcastle": "Newcastle", "Nottingham Forest": "Nott'm Forest",
    "Sunderland AFC": "Sunderland", "Tottenham": "Tottenham", "Aberdeen FC": "Aberdeen", "Celtic": "Celtic",
    "Dundee": "Dundee", "Dundee United": "Dundee United", "Falkirk FC": "Falkirk", "Hearts": "Hearts",
    "Hibernian": "Hibernian", "Kilmarnock FC": "Kilmarnock", "Motherwell": "Motherwell", "Glasgow Rangers": "Rangers",
    "St Johnstone": "St Johnstone", "Saint Mirren FC": "St Mirren",
}
SIGN = "1X2"
APU_K = 1.10    # exponente de calibración del % APU (se recalcula en main con football-data anterior a la temporada)
LAE_POW = 0.85   # los apostantes cargan de más al favorito: se suaviza cuando es la única referencia


def norm(p, power=1.0):
    p = np.maximum(np.asarray(p, float), 0.5) ** power
    return p / p.sum()


def fetch_slates():
    os.makedirs(slates.CACHE, exist_ok=True)
    def get(url, path):
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/120"})
        open(path, "wb").write(urllib.request.urlopen(req, timeout=40).read())
    try:
        get("https://www.quiniela15.com/pronostico-quiniela", os.path.join(slates.CACHE, "next.html"))
        nxt = slates.parse_next()["jornada"]
        for j in range(1, nxt):
            p = os.path.join(slates.CACHE, f"{j}.html")
            if not os.path.exists(p) or j >= nxt - 2:
                get(f"https://www.quiniela15.com/resultados-quiniela/{j}?season=20{CUR[:2]}", p)
    except Exception as e:
        print("aviso: no se pudieron actualizar las jornadas:", e)


def enumerate_cols(P):
    """log-probabilidad de las 3^n columnas (el partido 0 es el dígito más significativo)."""
    lp = np.zeros(1)
    for p in P:
        lp = (lp[:, None] + np.log(p)[None, :]).ravel()
    return lp


def enumerate_hits(truth):
    h = np.zeros(1, dtype=np.int8)
    for t in truth:
        v = np.zeros(3, dtype=np.int8); v[t] = 1
        h = (h[:, None] + v[None, :]).ravel()
    return h


def hit_dist(q):
    """Distribución del nº de aciertos de una columna cuyos signos aciertan con prob. q (S×n)."""
    S, n = q.shape
    d = np.zeros((S, n + 1)); d[:, 0] = 1
    for i in range(n):
        nd = d * (1 - q[:, i:i + 1])
        nd[:, 1:] += d[:, :-1] * q[:, i:i + 1]
        d = nd
    return d


def greedy_multiple(P, max_cols):
    """Boleto múltiple (dobles y triples) que más probabilidad de 14 cubre con max_cols columnas."""
    order = [list(np.argsort(-p)) for p in P]
    k = [1] * len(P)
    cols = 1
    while True:
        best = None
        for i, p in enumerate(P):
            if k[i] == 3:
                continue
            cov = sum(p[order[i][:k[i]]]); cov2 = sum(p[order[i][:k[i] + 1]])
            mult = (k[i] + 1) / k[i]
            if cols * mult > max_cols + 1e-9:
                continue
            score = np.log(cov2 / cov) / np.log(mult)
            if best is None or score > best[0]:
                best = (score, i, mult)
        if best is None:
            break
        k[best[1]] += 1; cols = round(cols * best[2])
    return [sorted(order[i][:k[i]]) for i in range(len(P))], cols


def simulate_ticket(P, L, sets, rec, sims=40000, seed=7):
    """Monte Carlo: reparte resultados según el modelo y calcula lo que cobraría el boleto."""
    rng = np.random.default_rng(seed)
    P, L = np.asarray(P), np.asarray(L)
    n = len(P)
    truth = np.stack([rng.choice(3, size=sims, p=P[i] / P[i].sum()) for i in range(n)], axis=1)
    q = np.stack([L[i][truth[:, i]] for i in range(n)], axis=1)
    lam = hit_dist(q) * (rec / PRICE)                       # acertantes esperados por nº de aciertos
    cnt = np.zeros((sims, n + 1)); cnt[:, 0] = 1            # columnas del boleto con h aciertos
    cols = 1
    for i in range(n):
        size = len(sets[i]); cols *= size
        a = np.isin(truth[:, i], sets[i]).astype(float)[:, None]
        nd = cnt * (size - a)
        nd[:, 1:] += cnt[:, :-1] * a
        cnt = nd
    pay = np.zeros(sims)
    for k in (10, 11, 12, 13, 14):
        others = rng.poisson(lam[:, k])
        ours = cnt[:, k]
        per = SHARE[str(k)] * rec / np.maximum(others + ours, 1)
        if k == 10:
            per = np.where(per < 1.5, 0.0, per)
        pay += ours * per
    cost = cols * PRICE
    return {"columnas": int(cols), "coste": cost, "p14": float((cnt[:, 14] > 0).mean()),
            "p_premio": float((pay > 0).mean()), "p_recuperar": float((pay >= cost).mean()),
            "p_doblar": float((pay >= 2 * cost).mean()), "retorno": float(pay.mean() / cost),
            "mediana": float(np.median(pay)), "p90": float(np.quantile(pay, 0.9))}


def ev14_cols(P, L, rec):
    """Valor esperado (solo categoría de 14) de cada una de las 3^14 columnas."""
    lp, ll = enumerate_cols(P), enumerate_cols(L)
    lam = rec / PRICE * np.exp(ll)                          # otros acertantes esperados
    share = np.where(lam > 1e-6, (1 - np.exp(-lam)) / np.maximum(lam, 1e-12), 1.0)   # E[1/(1+W)]
    return lp, np.exp(lp) * SHARE["14"] * rec * share


def decode(idx, n=14):
    idx = np.asarray(idx)
    return np.stack([(idx // 3 ** (n - 1 - k)) % 3 for k in range(n)], axis=1)


def simulate_columns(Ptruth, L, cols, rec, sims=20000, seed=11):
    """Monte Carlo para un conjunto cualquiera de columnas (N×14)."""
    rng = np.random.default_rng(seed)
    Pt, L = np.asarray(Ptruth), np.asarray(L)
    n = len(Pt)
    truth = np.stack([rng.choice(3, size=sims, p=Pt[i] / Pt[i].sum()) for i in range(n)], axis=1)
    q = np.stack([L[i][truth[:, i]] for i in range(n)], axis=1)
    lam = hit_dist(q) * (rec / PRICE)
    cnt = np.zeros((sims, n + 1))
    cols8 = cols.astype(np.int8); truth8 = truth.astype(np.int8)
    for a in range(0, sims, 2000):
        h = (truth8[a:a + 2000, None, :] == cols8[None, :, :]).sum(2)
        for k in range(10, n + 1):
            cnt[a:a + 2000, k] = (h == k).sum(1)
    pay = np.zeros(sims)
    for k in (10, 11, 12, 13, 14):
        others = rng.poisson(lam[:, k]); ours = cnt[:, k]
        per = SHARE[str(k)] * rec / np.maximum(others + ours, 1)
        if k == 10:
            per = np.where(per < 1.5, 0.0, per)
        pay += ours * per
    cost = len(cols) * PRICE
    return {"columnas": int(len(cols)), "coste": cost, "p14": float((cnt[:, 14] > 0).mean()),
            "p_premio": float((pay > 0).mean()), "p_recuperar": float((pay >= cost).mean()),
            "p_doblar": float((pay >= 2 * cost).mean()), "retorno": float(pay.mean() / cost),
            "mediana": float(np.median(pay))}


FF_ALIAS = {"At. Madrid": "atletico", "R. Sociedad": "real-sociedad", "R. Santander": "racing", "Sporting Gijón": "sporting",
            "R. Sociedad B": "r-sociedad-b", "R. Zaragoza": "zaragoza"}


def ff_slug(name):
    import unicodedata
    if name in FF_ALIAS:
        return FF_ALIAS[name]
    t = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    return t.replace(".", "").replace(" ", "-")


def load_lineups(offline):
    """Última foto de cada partido en quiniela_alineaciones (fútbol fantasy)."""
    import re as _re
    cache = os.path.join(HERE, ".cache", "alineaciones.json")
    if not offline:
        try:
            key = _re.search(r'"(eyJ[^"]+)"', open(os.path.join(os.path.dirname(HERE), "config.js")).read()).group(1)
            url = ("https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_alineaciones"
                   "?select=partido,capturado_at,jugadores&order=capturado_at.desc&limit=60")
            req = urllib.request.Request(url, headers={"apikey": key, "Authorization": "Bearer " + key})
            open(cache, "wb").write(urllib.request.urlopen(req, timeout=40).read())
        except Exception as e:
            try:   # la REST no responde (402 por cuota): misma consulta por la API de gestión
                import sb
                rows = sb.sql("select partido, capturado_at, jugadores from quiniela_alineaciones order by capturado_at desc limit 60")
                json.dump(rows, open(cache, "w"))
            except Exception as e2:
                print("aviso: no se pudieron leer las alineaciones:", e, "/", e2)
    if not os.path.exists(cache):
        return {}
    out = {}
    for r in json.load(open(cache)):
        out.setdefault(r["partido"].split("-", 1)[1], r)     # la primera es la más reciente
    return out


def team_fantasy(players, side):
    """Variables fantasy de un equipo: fuerza del once probable frente a su mejor once."""
    ps = [p for p in players if p["lado"] == side and p.get("pts_comunio") is not None and p.get("prob") is not None]
    tit = [p for p in ps if p["once"] == "titular"]
    if len(tit) < 9:
        return None
    maxpj = max((p["pj"] or 0) for p in ps) or 1
    hab = sorted([p for p in ps if (p["pj"] or 0) >= 0.4 * maxpj], key=lambda p: -p["pts_comunio"])
    mejor = np.mean([p["pts_comunio"] for p in hab[:11]]) if len(hab) >= 11 else None
    w = np.array([p["prob"] for p in ps]) / 100.0
    esperado = float((w * np.array([p["pts_comunio"] for p in ps])).sum() / w.sum())
    con_puntos = any(p["pts_comunio"] for p in ps)
    if not con_puntos:   # en Segunda la web no da puntos: las "estrellas" son los que más goles y partidos llevan
        hab = sorted(ps, key=lambda p: (-(p.get("goles") or 0), -(p["pj"] or 0)))
        mejor = None
    estrellas = hab[:3]
    return {"once": round(float(np.mean([p["pts_comunio"] for p in tit])), 2) if con_puntos else None,
            "esperado": round(esperado, 2) if con_puntos else None,
            "mejor": round(float(mejor), 2) if mejor else None,
            "disponibilidad": round(esperado / mejor, 3) if mejor else None,
            "dudas": int(sum(1 for p in tit if p["prob"] <= 60)),
            "tocados": int(sum(1 for p in tit if (p.get("lesion") or -1) > 0)),
            "estrellas_prob": [int(p["prob"]) for p in estrellas],
            "prob_media_once": round(float(np.mean([p["prob"] for p in tit])), 1)}


ESTADIOS = {  # coordenadas aproximadas del estadio del equipo local
    "Alavés": (42.837, -2.688), "Athletic": (43.264, -2.949), "At. Madrid": (40.436, -3.599), "Barcelona": (41.381, 2.123),
    "Betis": (37.357, -5.982), "Celta": (42.212, -8.740), "Elche": (38.267, -0.663), "Espanyol": (41.348, 2.076),
    "Getafe": (40.326, -3.715), "Deportivo": (43.369, -8.417), "Levante": (39.495, -0.364), "Málaga": (36.734, -4.426),
    "Osasuna": (42.797, -1.637), "Real Madrid": (40.453, -3.688), "R. Santander": (43.476, -3.793), "Sevilla": (37.384, -5.971),
    "R. Sociedad": (43.301, -1.974), "Valencia": (39.475, -0.358), "Rayo": (40.392, -3.659), "Villarreal": (39.944, -0.104),
    "Albacete": (38.981, -1.852), "Almería": (36.840, -2.435), "Andorra": (42.507, 1.521), "Burgos": (42.343, -3.681),
    "Cádiz": (36.503, -6.273), "Castellón": (39.997, -0.050), "Celta Fortuna": (42.212, -8.740), "Ceuta": (35.889, -5.319),
    "Córdoba": (37.872, -4.764), "Eibar": (43.182, -2.476), "Eldense": (38.478, -0.797), "Girona": (41.961, 2.829),
    "Granada": (37.153, -3.596), "Las Palmas": (28.100, -15.457), "Leganés": (40.340, -3.761), "Mallorca": (39.590, 2.630),
    "Real Oviedo": (43.361, -5.870), "Sabadell": (41.553, 2.097), "R. Sociedad B": (43.301, -1.974), "Sporting Gijón": (43.536, -5.637),
    "Tenerife": (28.463, -16.261), "Valladolid": (41.644, -4.761),
}
MESES = {"ene": 1, "feb": 2, "mar": 3, "abr": 4, "may": 5, "jun": 6, "jul": 7, "ago": 8, "sep": 9, "oct": 10, "nov": 11, "dic": 12}


def kickoff_utc(cuando):
    """'sábado 2 ene 14:00h' (hora peninsular) -> datetime UTC."""
    import re as _re
    from zoneinfo import ZoneInfo
    m = _re.search(r"(\d+) (\w{3}) (\d+):(\d+)h", cuando or "")
    if not m or m.group(2) not in MESES:
        return None
    now = datetime.datetime.now(ZoneInfo("Europe/Madrid"))
    dt = datetime.datetime(now.year, MESES[m.group(2)], int(m.group(1)), int(m.group(3)), int(m.group(4)), tzinfo=ZoneInfo("Europe/Madrid"))
    if dt < now - datetime.timedelta(days=30):
        dt = dt.replace(year=now.year + 1)
    return dt.astimezone(datetime.timezone.utc)


def weather(local, cuando):
    """Previsión a la hora del partido en el estadio (api.met.no, servicio meteorológico noruego)."""
    ko = kickoff_utc(cuando)
    if local not in ESTADIOS or ko is None:
        return None
    lat, lon = ESTADIOS[local]
    req = urllib.request.Request(f"https://api.met.no/weatherapi/locationforecast/2.0/compact?lat={lat}&lon={lon}",
                                 headers={"User-Agent": "quiniela-app/1.0 github.com"})
    ts = json.loads(urllib.request.urlopen(req, timeout=40).read())["properties"]["timeseries"]
    best = min(ts, key=lambda t: abs((datetime.datetime.fromisoformat(t["time"].replace("Z", "+00:00")) - ko).total_seconds()))
    if abs((datetime.datetime.fromisoformat(best["time"].replace("Z", "+00:00")) - ko).total_seconds()) > 4 * 3600:
        return None
    det = best["data"]["instant"]["details"]
    nxt = best["data"].get("next_1_hours") or best["data"].get("next_6_hours") or {}
    horas = 1 if "next_1_hours" in best["data"] else 6
    mm = nxt.get("details", {}).get("precipitation_amount")
    return {"temp": round(det.get("air_temperature", 0)), "viento": round(det.get("wind_speed", 0) * 3.6),
            "lluvia": mm, "lluvia_horas": horas, "simbolo": nxt.get("summary", {}).get("symbol_code", "")}


def main():
    if "--offline" not in sys.argv:
        download(); fetch_slates()
    df = load()
    F, state = build_features(df)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    ok = F.mH.notna().to_numpy() & (F.season >= "0607").to_numpy()

    # ---------- validación temporada a temporada (entrena solo con el pasado) ----------
    val = []
    for s in SEASONS[-8:]:
        tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
        row = {"temporada": f"20{s[:2]}-{s[2:]}", "n": int(te.sum()), "siempre1": float((y[te] == 0).mean())}
        for name, cols in (("propio", OWN), ("mezcla", OWN + MKT)):
            m = Softmax().fit(xmat(F[tr], cols), y[tr])
            P = m.predict(xmat(F[te], cols))
            row[name] = metrics(P, y[te])
            pre = "o" if name == "propio" else "p"
            F.loc[te, [pre + "H", pre + "D", pre + "A"]] = P
        row["mercado"] = metrics(F.loc[te, ["mH", "mD", "mA"]].to_numpy(), y[te])
        val.append(row)
    te = F.pH.notna().to_numpy()
    by_div = []
    for d in DIVS:
        k = te & (F["div"] == d).to_numpy()
        by_div.append({"liga": DIVNAME[d], "n": int(k.sum()), "siempre1": float((y[k] == 0).mean()),
                       "propio": float((F.loc[k, ["oH", "oD", "oA"]].to_numpy().argmax(1) == y[k]).mean()),
                       "mercado": float((F.loc[k, ["mH", "mD", "mA"]].to_numpy().argmax(1) == y[k]).mean()),
                       "mezcla": float((F.loc[k, ["pH", "pD", "pA"]].to_numpy().argmax(1) == y[k]).mean())})
    # calibración de la mezcla
    Pall, yall = F.loc[te, ["pH", "pD", "pA"]].to_numpy(), y[te]
    conf, hit = Pall.max(1), Pall.argmax(1) == yall
    calib = []
    for lo, hi in ((0.33, 0.4), (0.4, 0.45), (0.45, 0.5), (0.5, 0.6), (0.6, 0.7), (0.7, 1.01)):
        k = (conf >= lo) & (conf < hi)
        calib.append({"tramo": f"{int(lo*100)}–{min(int(hi*100),100)}%", "n": int(k.sum()),
                      "previsto": float(conf[k].mean()), "real": float(hit[k].mean())})

    # modelos finales: entrenados con todo lo anterior a esta temporada
    tr = ok & (F.season < CUR).to_numpy()
    m_own = Softmax().fit(xmat(F[tr], OWN), y[tr])
    m_mix = Softmax().fit(xmat(F[tr], OWN + MKT), y[tr])
    cur = F[F.season == CUR]
    lookup = {(r.home, r.away): r for r in cur.itertuples()}
    # Sesgo favorito-tapado: la cuota sin margen se queda corta con los favoritos. Exponente k
    # (p^k renormalizado) aprendido con las cuotas de temporadas anteriores; se aplica al % APU
    # de quiniela15. Validado el 30-12-2026 (tools/calibracion_apu.py).
    global APU_K
    Mtr, ytr = F.loc[tr, ["mH", "mD", "mA"]].to_numpy(float), y[tr]
    def _llk(k):
        Q = Mtr ** k; Q /= Q.sum(1, keepdims=True)
        return -np.log(Q[np.arange(len(ytr)), ytr]).mean()
    APU_K = float(min(np.arange(0.90, 1.3001, 0.005), key=_llk))
    print("exponente de calibración de la cuota (k): %.3f" % APU_K)

    # ---------- simulación de las jornadas de esta temporada ----------
    nxt = slates.parse_next()
    budgets = [2, 16, 64, 128, 256, 512, 1024, 2048, 4096]
    totals = {s: {n: {"gasto": 0.0, "premios": 0.0, "j_con_premio": 0, "max": 0} for n in budgets} for s in ("probable", "valor")}
    jornadas, src_count = [], {"modelo": 0, "casas": 0, "apostantes": 0}
    single = {"modelo": [], "apostantes": [], "casas": []}
    for j in range(1, nxt["jornada"]):
        sl = slates.parse_result(j)
        rows = [r for r in sl["rows"] if r["n"] <= 14 and "sign" in r]
        if len(rows) != 14:
            print("jornada", j, "incompleta, se salta"); continue
        P, L, parts, dates = [], [], [], []
        for r in rows:
            lae = norm(r["lae"])
            apu = norm(r["apu"], APU_K) if r["apu"] else None
            fd = lookup.get((Q2FD.get(r["home"]), Q2FD.get(r["away"])))
            if fd is not None and r["sorteado"]:
                fd = None
            if fd is not None and (fd.gh, fd.ga) != (r["gh"], r["ga"]):
                fd = None   # mismo cruce pero otro partido (p. ej. Copa)
            if fd is not None and not np.isnan(fd.mH):
                p = np.array([fd.pH, fd.pD, fd.pA]) if not np.isnan(fd.pH) else np.array([fd.mH, fd.mD, fd.mA])
                src = "modelo"; dates.append(fd.date)
            elif apu is not None:
                p, src = apu, "casas"
            else:
                p, src = norm(r["lae"], LAE_POW), "apostantes"
            src_count[src] += 1
            t = SIGN.index(r["sign"])
            P.append(p); L.append(lae)
            parts.append({"n": r["n"], "local": r["home"], "visitante": r["away"], "goles": f'{r["gh"]}-{r["ga"]}',
                          "signo": r["sign"], "sorteado": r["sorteado"], "p": [round(float(x), 3) for x in p],
                          "lae": r["lae"], "fuente": src, "pick": SIGN[int(p.argmax())], "ok": bool(p.argmax() == t)})
            single["modelo"].append(p.argmax() == t)
            single["apostantes"].append(np.argmax(r["lae"]) == t)
            if r["apu"]:
                single["casas"].append(np.argmax(r["apu"]) == t)
        truth = [SIGN.index(r["sign"]) for r in rows]
        lp, hits = enumerate_cols(P), enumerate_hits(truth)
        ll = enumerate_cols(L)
        order_prob = np.argsort(-lp, kind="stable")
        rank = np.empty(len(lp), dtype=np.int64); rank[order_prob] = np.arange(1, len(lp) + 1)
        need = {str(k): int(rank[hits >= k].min()) for k in (10, 11, 12, 13, 14)}
        pz = sl["premios"]
        rec = None
        for k in ("13", "12", "11", "14", "10"):
            if k in pz and pz[k][0] > 0 and pz[k][1] > 0:
                rec = pz[k][0] * pz[k][1] / SHARE[k]; break
        prize = {}
        for k in (10, 11, 12, 13, 14):
            n_w, eur = pz.get(str(k), [0, 0.0])
            prize[k] = eur if n_w > 0 else (SHARE[str(k)] * rec if rec and k >= 13 else 0.0)
        order_ev = np.argsort(-ev14_cols(P, L, rec)[1], kind="stable")[:max(budgets)] if rec else order_prob
        strat = {}
        for sname in ("probable", "valor"):
            strat[sname] = {}
            for n in budgets:
                if sname == "probable":
                    idx = order_prob[:n]
                else:  # las n columnas con mayor valor esperado: probables según el modelo y poco jugadas
                    idx = order_ev[:n]
                h = hits[idx]
                win = float(sum((h == k).sum() * prize[k] for k in prize))
                strat[sname][str(n)] = {"max": int(h.max()), "premio": round(win, 2)}
                T = totals[sname][n]
                T["gasto"] += n * PRICE; T["premios"] += win; T["j_con_premio"] += int(win > 0); T["max"] = max(T["max"], int(h.max()))
        fecha = max(dates).strftime("%Y-%m-%d") if dates else None
        jornadas.append({"jornada": j, "comp": sl["comp"], "fecha": fecha, "aciertos": int(sum(p["ok"] for p in parts)),
                         "aciertos_lae": int(sum(np.argmax(r["lae"]) == SIGN.index(r["sign"]) for r in rows)),
                         "partidos": parts, "premios": {k: v for k, v in pz.items()}, "recaudacion": round(rec) if rec else None,
                         "columnas_para": need, "coste_para": {k: round(v * PRICE, 2) for k, v in need.items()},
                         "premio14": prize[14], "estrategias": strat,
                         "fuentes": {s: sum(1 for p in parts if p["fuente"] == s) for s in src_count}})
    resumen = {s: [{"columnas": n, "euros_jornada": n * PRICE, "gasto": round(T["gasto"], 2), "premios": round(T["premios"], 2),
                    "neto": round(T["premios"] - T["gasto"], 2), "jornadas_con_premio": T["j_con_premio"], "max": T["max"]}
                   for n, T in totals[s].items()] for s in totals}

    # ---------- próxima jornada ----------
    prox = []
    for r in nxt["rows"]:
        h, a = Q2FD.get(r["home"]), Q2FD.get(r["away"])
        d = {"n": r["n"], "local": r["home"], "visitante": r["away"], "cuando": r["cuando"], "lae": r["lae"], "apu": r["apu"]}
        if r["n"] <= 14:
            div = None
            if h in state.elo and a in state.elo:
                last = cur[(cur.home == h) | (cur.away == h)]
                div = last["div"].iloc[-1] if len(last) else None
            apu = norm(r["apu"], APU_K) if r["apu"] else None
            if div is not None:
                f = state.features(h, a, div)
                X1 = pd.DataFrame([{**f, "div": div}])
                po = m_own.predict(xmat(X1, OWN))[0]
                d["propio"] = [round(float(x), 3) for x in po]
                d["vars"] = {k: round(v, 2) for k, v in f.items()}
                d["elo"] = [round(state.elo[h]), round(state.elo[a])]
                if apu is not None:
                    X2 = pd.DataFrame([{**f, **mkt_features(*apu), "div": div}])
                    p = m_mix.predict(xmat(X2, OWN + MKT))[0]; d["fuente"] = "modelo"
                else:
                    p = po; d["fuente"] = "modelo (sin mercado)"
            elif apu is not None:
                p = apu; d["fuente"] = "casas"
            elif r["lae"]:
                p = norm(r["lae"], LAE_POW); d["fuente"] = "apostantes"
            else:
                # la web aún no da ni % de casas ni de apostantes (p. ej. Copa recién abierta): sin información
                p = np.ones(3) / 3; d["fuente"] = "sin datos todavía (a partes iguales)"
            d["p"] = [round(float(x), 3) for x in p]
            d["pick"] = SIGN[int(np.argmax(p))]
        prox.append(d)

    # ---------- «quién juega»: once previsto (nota e impacto × probabilidad de titularidad) ----------
    # Validado el 31-12-2026 (tools/previsto_experimento.py). Inclina el 1 frente al 2 en los
    # partidos de Primera y Segunda que van con el modelo; si faltan datos, no toca nada.
    qj_info = None
    try:
        import quienjuega
        pares = [(Q2FD.get(d["local"]), Q2FD.get(d["visitante"])) for d in prox if d.get("fuente") == "modelo"]
        qj, qj_info = quienjuega.calcula(F, pares, "--offline" in sys.argv)
        for d in prox:
            q = qj.get((Q2FD.get(d["local"]), Q2FD.get(d["visitante"])))
            if q is None or d.get("fuente") != "modelo":
                continue
            p0 = np.array(d["p"]); p = quienjuega.ajustar(p0, q)
            d["quien_juega"] = {"indice": round(q["z"], 2), "p_antes": d["p"], "nota": q["nota"], "falta": q["falta"], "ultimo": q["ultimo"]}
            d["p"] = [round(float(x), 3) for x in p]
            d["pick"] = SIGN[int(np.argmax(p))]
        print("quién juega: %d partidos ajustados; peso %.3f aprendido con %d partidos (log loss %.4f -> %.4f dentro de muestra)"
              % (sum(1 for d in prox if "quien_juega" in d), qj_info["peso"], qj_info["n"], qj_info["ll_antes"], qj_info["ll_despues"]))
    except Exception as e:
        print("aviso: sin ajuste de quién juega:", repr(e))

    # ---------- fútbol fantasy: once probable de cada equipo (informativo, aún sin validar) ----------
    lineups = load_lineups("--offline" in sys.argv)
    n_ff = 0
    for d in prox:
        snap = lineups.get(ff_slug(d["local"]) + "-" + ff_slug(d["visitante"]))
        if not snap:
            continue
        fl, fv = team_fantasy(snap["jugadores"], "local"), team_fantasy(snap["jugadores"], "visitante")
        if fl and fv:
            d["fantasy"] = {"local": fl, "visitante": fv, "capturado": snap["capturado_at"][:16].replace("T", " ")}
            n_ff += 1
    print("partidos de la próxima jornada con alineación probable:", n_ff)
    wcache = os.path.join(HERE, ".cache", "tiempo.json")
    wprev = json.load(open(wcache)) if os.path.exists(wcache) else {}
    for d in prox:
        k = f'{nxt["jornada"]}-{d["n"]}'
        if "--offline" not in sys.argv:
            try:
                w = weather(d["local"], d["cuando"])
                if w:
                    wprev[k] = w
            except Exception as e:
                print("aviso: sin previsión para", d["local"], e)
        if k in wprev:
            d["tiempo"] = wprev[k]
    json.dump(wprev, open(wcache, "w"))

    # ---------- plan para la próxima jornada: cuánto jugar y qué probabilidad de recuperarlo ----------
    liga = [x["recaudacion"] for x in jornadas if x["recaudacion"] and x["comp"].startswith("La Liga")]
    rec_next = float(np.median(liga)) if liga else 1.5e6
    Pn = [np.array(d["p"]) for d in prox if d["n"] <= 14]
    Ln = [norm(d["lae"]) if d["lae"] else np.array(d["p"]) for d in prox if d["n"] <= 14]  # sin % de apostantes: sin ventaja ni desventaja
    plan = []
    for n in (2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096):
        sets, cols = greedy_multiple(Pn, n)
        r = simulate_ticket(Pn, Ln, sets, rec_next)
        r["signos"] = ["".join(SIGN[k] for k in s_) for s_ in sets]
        r["dobles"] = sum(len(s_) == 2 for s_ in sets); r["triples"] = sum(len(s_) == 3 for s_ in sets)
        plan.append(r)
    lpn, evn = ev14_cols(Pn, Ln, rec_next)
    order_n = np.argsort(-evn, kind="stable")
    Pmix = [(a + b) / 2 for a, b in zip(Pn, Ln)]            # por si el modelo solo tiene razón a medias
    plan_valor = []
    for n in (8, 16, 32, 64, 128, 256, 512, 1024):
        cols = decode(order_n[:n])
        ns = 200000 if n <= 256 else 60000
        r = simulate_columns(Pn, Ln, cols, rec_next, sims=ns)
        r["retorno_prudente"] = simulate_columns(Pmix, Ln, cols, rec_next, sims=ns, seed=12)["retorno"]
        plan_valor.append(r)
    cols_valor = ["".join(SIGN[k] for k in c) for c in decode(order_n[:1024])]
    n_pos = int((evn / PRICE > 1).sum())
    # comprobación del estimador de premios con las jornadas ya jugadas
    chk = []
    for x in jornadas:
        if not x["recaudacion"] or "14" not in x["premios"]:
            continue
        q = np.array([[norm(p_["lae"])[SIGN.index(p_["signo"])] for p_ in x["partidos"]]])
        chk.append((x["jornada"], float(hit_dist(q)[0, 14] * x["recaudacion"] / PRICE), x["premios"]["14"][0],
                    float(hit_dist(q)[0, 10] * x["recaudacion"] / PRICE), x["premios"]["10"][0]))
    print("estimador de acertantes (jornada, 14 previstos, 14 reales, 10 previstos, 10 reales):")
    for c in chk: print("  ", c[0], round(c[1], 1), c[2], round(c[3]), c[4])

    # ---------- variables de entrada y su fuente ----------
    FDU = "football-data.co.uk (CSV por liga y temporada)"
    Q15 = "quiniela15.com (página de cada jornada)"
    n_all = len(F)
    def cov(col): return round(float(F[col].notna().mean()), 3)
    variables = [
        {"grupo": "Resultado (lo que se predice)", "nombre": "Signo 1X2", "desc": "Resultado final del partido.", "fuente": FDU, "campos": "FTR, FTHG, FTAG", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "Fuerza de los equipos", "nombre": "Diferencia de Elo", "desc": "Puntuación Elo propia de cada equipo (local menos visitante, en cientos de puntos). Se actualiza tras cada partido según el resultado y la diferencia de goles.", "fuente": "Calculada a partir de los resultados de " + FDU, "campos": "elo", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "Fuerza de los equipos", "nombre": "Igualdad del partido", "desc": "Valor absoluto de la diferencia de Elo; ayuda a estimar el empate.", "fuente": "Calculada (Elo)", "campos": "abs_elo", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "Forma reciente", "nombre": "Forma últimos 5", "desc": "Puntos por partido en los últimos 5 partidos de liga (local menos visitante).", "fuente": "Calculada a partir de " + FDU, "campos": "forma5", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "Forma reciente", "nombre": "Diferencia de goles últimos 10", "desc": "Goles a favor menos en contra por partido en los últimos 10.", "fuente": "Calculada a partir de " + FDU, "campos": "goles10", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "Forma reciente", "nombre": "Casa / fuera últimos 10", "desc": "Puntos por partido del local en casa menos los del visitante fuera.", "fuente": "Calculada a partir de " + FDU, "campos": "casa_fuera10", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "Juego", "nombre": "Tiros a puerta últimos 10", "desc": "Tiros a puerta a favor menos en contra por partido.", "fuente": FDU, "campos": "HST, AST", "cobertura": cov("sth"), "estado": "parcial: en Segunda solo hay tiros en parte de las temporadas"},
        {"grupo": "Calendario", "nombre": "Descanso", "desc": "Días desde el último partido de liga (local menos visitante, máximo 10).", "fuente": "Calculada a partir de las fechas de " + FDU, "campos": "descanso", "cobertura": 1.0, "estado": "parcial: no cuenta Copa ni Europa"},
        {"grupo": "Calendario", "nombre": "Liga", "desc": "Primera, Segunda, Premier, Championship o Premiership escocesa.", "fuente": FDU, "campos": "Div", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "Mercado", "nombre": "Cuotas de las casas de apuestas", "desc": "Probabilidad 1X2 que se deduce de la cuota media de las casas antes del partido, quitando su margen. Recoge lesiones, alineaciones y noticias. Para la próxima jornada, el %% de casas (APU) se eleva a %.2f y se renormaliza, porque tal cual se queda corto con los favoritos y largo con las sorpresas." % APU_K, "fuente": FDU + "; para la próxima jornada, columna APU de " + Q15, "campos": "AvgH/AvgD/AvgA (o BbAv, B365)", "cobertura": cov("mH"), "estado": "limpia"},
        {"grupo": "La Quiniela", "nombre": "Partidos y signos de cada jornada", "desc": "Los 14 partidos + pleno al 15 de cada jornada de esta temporada y su resultado.", "fuente": Q15, "campos": f"{len(jornadas)} jornadas", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "La Quiniela", "nombre": "% de apostantes (LAE)", "desc": "Qué porcentaje de las apuestas selladas lleva cada signo. Sirve para saber qué columnas están muy jugadas.", "fuente": Q15 + ", que lo toma de Loterías y Apuestas del Estado", "campos": "LAE 1/X/2", "cobertura": 1.0, "estado": "limpia"},
        {"grupo": "La Quiniela", "nombre": "Premios y acertantes", "desc": "Acertantes y premio por categoría (10 a 14 y pleno al 15) de cada jornada.", "fuente": Q15 + " (escrutinio oficial de Loterías)", "campos": "premios", "cobertura": round(sum(1 for x in jornadas if x["premios"]) / max(len(jornadas), 1), 3), "estado": "limpia"},
        {"grupo": "Fútbol fantasy", "nombre": "Probabilidad de titularidad de cada jugador", "desc": "Once probable de cada equipo de Primera y Segunda, con la probabilidad de que juegue cada jugador, sus puntos fantasy por partido y si está lesionado. Se guarda una foto cada hora para construir un histórico propio.", "fuente": "futbolfantasy.com (posibles alineaciones), guardado en la tabla quiniela_alineaciones", "campos": "prob, pts_comunio, lesion", "cobertura": 0.0, "estado": "parcial: histórico desde el 29-12-2026; todavía no entra en el modelo porque no hay jornadas suficientes para validarla"},
        {"grupo": "Fútbol fantasy", "nombre": "Quién juega: once previsto (nota e impacto × probabilidad de titularidad)", "desc": "Por equipo de Primera y Segunda, solo con partidos anteriores: probabilidad de titularidad de cada jugador (titular en los dos últimos partidos, veces en los ocho últimos, convocado), nota Sofascore reciente e impacto de cada jugador. Índice = nota esperada del once menos impacto que se queda fuera, local menos visitante. Inclina el 1 frente al 2 en la próxima jornada. Validado el 31-12-2026: baja el error 0,0011 en 2.715 partidos.", "fuente": "futbolfantasy.com (onces reales y notas de cada partido), tablas quiniela_onces y quiniela_puntos", "campos": "titulares, suplentes, sofa", "cobertura": 0.0, "estado": "limpia; en el modelo desde el 31-12-2026 (solo Primera y Segunda)"},
        {"grupo": "Fútbol fantasy", "nombre": "Onces reales de cada partido jugado", "desc": "Quién fue titular en cada partido de Primera (desde 2022-23) y de Segunda (desde 2023-24): 3.195 partidos. Sirve para medir cuánto pesa que falten los titulares habituales. Probado el 29-12-2026 como variable (continuidad del once, habituales ausentes, calidad del once): no mejora al modelo ni a las cuotas, así que no entra.", "fuente": "futbolfantasy.com (página de cada partido), guardado en la tabla quiniela_onces", "campos": "titulares_local, titulares_visitante", "cobertura": 0.0, "estado": "limpia; fuera del modelo porque no mejora la validación"},
        {"grupo": "Última hora", "nombre": "Tiempo a la hora del partido", "desc": "Temperatura, lluvia y viento previstos en el estadio del equipo local a la hora del partido. Se actualiza cada hora.", "fuente": "api.met.no (servicio meteorológico de Noruega, previsión mundial gratuita)", "campos": "temp, lluvia, viento", "cobertura": 0.0, "estado": "parcial: solo previsión de la próxima jornada; todavía no entra en el modelo porque falta el histórico de tiempo para validarla"},
    ]
    pendientes = [
        {"nombre": "Histórico de alineaciones probables", "nota": "No existe público. Lo estamos construyendo desde el 29-12-2026 con una foto cada hora; mientras tanto, lesiones y alineaciones entran de forma indirecta a través de las cuotas."},
        {"nombre": "Cansancio por Champions, Europa League o Copa entre semana", "nota": "Pendiente: hace falta el calendario histórico de esos partidos para medir su efecto. Con los de esta temporada hay muy pocos casos."},
        {"nombre": "Goles esperados (xG)", "nota": "Understat no deja descargar desde aquí; se usan medias de goles y tiros como sustituto."},
        {"nombre": "Partidos de Champions, Europa League, Copa, selecciones y liga femenina", "nota": "Sin histórico propio: en esos partidos se usa la probabilidad de las casas de apuestas (o, si no la hay, la de los apostantes suavizada)."},
        {"nombre": "Web de Loterías y Apuestas del Estado", "nota": "Bloquea las descargas automáticas; los datos oficiales se leen a través de quiniela15.com."},
    ]
    coefs = [{"variable": c, "peso_1": round(float(m_mix.W[i, 0] - m_mix.W[i, 1]), 3), "peso_2": round(float(m_mix.W[i, 2] - m_mix.W[i, 1]), 3)}
             for i, c in enumerate(OWN + MKT)]
    out = {
        "generado": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "precio": PRICE,
        "datos": {"partidos": n_all, "desde": str(F.date.min().date()), "hasta": str(F.date.max().date()),
                  "por_liga": [{"liga": DIVNAME[d], "partidos": int((F["div"] == d).sum())} for d in DIVS]},
        "validacion": val, "por_liga": by_div, "calibracion": calib, "coeficientes": coefs,
        "variables": variables, "pendientes": pendientes,
        "simulacion": {"jornadas": jornadas, "resumen": resumen, "presupuestos": budgets,
                       "fuentes": src_count,
                       "acierto_signo": {k: {"n": len(v), "acierto": float(np.mean(v))} for k, v in single.items()}},
        "proxima": {"plan": plan, "plan_valor": plan_valor, "columnas_valor": cols_valor, "columnas_ev_positivo": n_pos, "recaudacion_estimada": round(rec_next), "jornada": nxt["jornada"], "bote": nxt["bote"], "cierre": nxt["cierre"], "comp": nxt["comp"], "partidos": prox},
    }
    path = os.path.join(os.path.dirname(HERE), "data.json")
    json.dump(out, open(path, "w"), ensure_ascii=False, separators=(",", ":"))
    print("escrito", path, os.path.getsize(path) // 1024, "KB")
    return out


if __name__ == "__main__":
    o = main()
    s = o["simulacion"]
    print("fuentes", s["fuentes"], s["acierto_signo"])
    for jn in s["jornadas"]:
        print(jn["jornada"], jn["fecha"], jn["comp"][:30], "| aciertos", jn["aciertos"], "lae", jn["aciertos_lae"], "| col. para 14:", jn["columnas_para"]["14"], "para 10:", jn["columnas_para"]["10"], "| premio14", jn["premio14"], jn["fuentes"])
    for k, v in s["resumen"].items():
        print(k)
        for r in v: print("  ", r)
    print("recaudación estimada", o["proxima"]["recaudacion_estimada"])
    for r in o["proxima"]["plan"]: print({k: (round(v, 4) if isinstance(v, float) else v) for k, v in r.items() if k != "signos"}, " ".join(r["signos"]))
    print("valor: columnas con valor esperado > coste:", o["proxima"]["columnas_ev_positivo"])
    for r in o["proxima"]["plan_valor"]: print({k: (round(v, 4) if isinstance(v, float) else v) for k, v in r.items()})
    for p in o["proxima"]["partidos"]: print(p["n"], p["local"], p["visitante"], p.get("p"), p.get("propio"), p.get("lae"), p.get("fuente"))
