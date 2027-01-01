"""Experimento (29-12-2026): ¿aporta algo saber quién es titular? Usa los onces REALES
(tabla quiniela_onces, futbolfantasy.com) como sustituto de las alineaciones probables:
es el techo de lo que puede dar una alineación probable perfecta. Variables por equipo,
calculadas solo con partidos anteriores:
  continuidad: media, sobre los 11 titulares, de la fracción de los últimos 8 partidos
               del equipo en que cada uno fue titular (once de gala = alto, rotación = bajo)
  ausentes:    suma de esa fracción para los habituales (>=60 %) que no salen de inicio
  calidad:     nota del once (media de un 'Elo de jugador' que sube o baja con el residuo
               del resultado frente a lo esperado) menos la nota del once habitual
Todas entran como diferencia local - visitante. Validación temporal por temporada."""
import json, sys, urllib.request, re, os, warnings
warnings.filterwarnings("ignore")
from collections import defaultdict, deque
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model

NOMBRES = {"Alavés": "Alaves", "Almería": "Almeria", "Athletic": "Ath Bilbao", "Atlético": "Ath Madrid", "Cádiz": "Cadiz",
           "Castellón": "Castellon", "Celta Fortuna": "Celta B", "Córdoba": "Cordoba", "Deportivo": "La Coruna",
           "Espanyol": "Espanol", "Leganés": "Leganes", "Málaga": "Malaga", "Mirandés": "Mirandes", "R. Ferrol": "Ferrol",
           "R. Sociedad B": "Sociedad B", "Racing": "Santander", "Rayo": "Vallecano", "Real Oviedo": "Oviedo",
           "Real Sociedad": "Sociedad", "Sporting": "Sp Gijon", "Alcorcón": "Alcorcon", "Cultural": "Cultural Leonesa", "CyD Leonesa": "Cultural Leonesa",
           "Cultural Leonesa": "Cultural Leonesa", "Villarreal B": "Villarreal B", "Amorebieta": "Amorebieta",
           "Lugo": "Lugo", "Ponferradina": "Ponferradina", "Ibiza": "Ibiza", "Fuenlabrada": "Fuenlabrada", "Real Zaragoza": "Zaragoza"}


def onces(filas=None):
    if filas is not None:
        o = pd.DataFrame(filas)
        o["home"] = o.local.map(lambda x: NOMBRES.get(x, x)); o["away"] = o.visitante.map(lambda x: NOMBRES.get(x, x))
        return o
    cfg = open(os.path.join(os.path.dirname(model.HERE), "config.js")).read()
    key = re.search(r'"(eyJ[^"]+)"', cfg).group(1)
    out, off = [], 0
    while True:
        u = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_onces?select=*&order=partido_id&limit=1000&offset=%d" % off
        r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"apikey": key, "Authorization": "Bearer " + key}), timeout=60).read())
        out += r; off += 1000
        if len(r) < 1000: break
    o = pd.DataFrame(out)
    o["home"] = o.local.map(lambda x: NOMBRES.get(x, x)); o["away"] = o.visitante.map(lambda x: NOMBRES.get(x, x))
    return o


def lineup_feats(F, N=8, KP=0.06):
    """F: partidos en orden cronológico con tl/tv (listas de ids o None) y p_exp (prob. esperada local, Elo)."""
    hist = defaultdict(lambda: deque(maxlen=N)); nota = defaultdict(float); rows = []
    def lado(team, xi):
        h = hist[team]
        if xi is None or len(h) < 4: return (np.nan, np.nan, np.nan)
        cnt = defaultdict(int)
        for m in h:
            for p in m: cnt[p] += 1
        rate = {p: c / len(h) for p, c in cnt.items()}
        cont = np.mean([rate.get(p, 0.0) for p in xi])
        aus = sum(r for p, r in rate.items() if r >= 0.6 and p not in xi)
        hab = sorted(rate, key=lambda p: -rate[p])[:11]
        cal = np.mean([nota[(team, p)] for p in xi]) - np.mean([nota[(team, p)] for p in hab])
        return (cont, aus, cal)
    for r in F.itertuples(index=False):
        tl = r.tl if isinstance(r.tl, list) else None; tv = r.tv if isinstance(r.tv, list) else None
        a, b = lado(r.home, tl), lado(r.away, tv)
        rows.append({"continuidad": a[0] - b[0], "ausentes": a[1] - b[1], "calidad": a[2] - b[2]})
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0
        if tl is not None:
            hist[r.home].append(tl)
            for p in tl: nota[(r.home, p)] += KP * (s - r.p_exp)
        if tv is not None:
            hist[r.away].append(tv)
            for p in tv: nota[(r.away, p)] -= KP * (s - r.p_exp)
    return pd.DataFrame(rows, index=F.index)


def ll_each(P, y): return -np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1))


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    F = F[F["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces()
    print("onces:", len(o), o.groupby(["temporada", "liga"]).size().to_dict())
    o = o.drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "goles_local", "goles_visitante", "fecha"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv"}), on=["season", "home", "away"], how="left")
    con = F.tl.notna()
    print("partidos con once:", int(con.sum()), "| marcador distinto:", int((con & ((F.gh != F.goles_local) | (F.ga != F.goles_visitante))).sum()))
    sin = set(o.home) - set(F.home)
    if sin: print("nombres sin casar:", sin)
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    F = pd.concat([F, lineup_feats(F)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    L = ["continuidad", "ausentes", "calidad"]
    ok = (F.mH.notna() & F[L].notna().all(axis=1)).to_numpy()
    seasons = sorted(F.season[ok].unique()); print("temporadas con variables:", seasons, "n:", int(ok.sum()))
    print(F.loc[ok, L].describe().round(3).to_string())
    BASES = {"cuotas": ["merc_1_2", "merc_x"], "propio": model.OWN, "final": model.OWN + model.MKT}
    res = defaultdict(list); ys = []
    for s in seasons[1:]:
        tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
        ys.append(y[te])
        for bn, bc in BASES.items():
            for nm, extra in [("base", [])] + [("+" + v, [v]) for v in L] + [("+las3", L)]:
                cols = bc + extra
                Xtr, Xte = F.loc[tr, cols].to_numpy(float), F.loc[te, cols].to_numpy(float)
                mu, sd = Xtr.mean(0), Xtr.std(0) + 1e-9
                m = LogisticRegression(C=0.3, max_iter=500).fit((Xtr - mu) / sd, y[tr])
                res[(bn, nm)].append(m.predict_proba((Xte - mu) / sd))
        res[("-", "casas tal cual")].append(F.loc[te, ["mH", "mD", "mA"]].to_numpy())
        print(s, "entrena", int(tr.sum()), "prueba", int(te.sum()))
    Y = np.concatenate(ys); rng = np.random.default_rng(0)
    for (bn, nm), Ps in res.items():
        P = np.vstack(Ps); l = ll_each(P, Y)
        line = "%-7s %-14s acierto %.4f  logloss %.4f" % (bn, nm, (P.argmax(1) == Y).mean(), l.mean())
        if nm != "base" and (bn, "base") in res:
            d = ll_each(np.vstack(res[(bn, "base")]), Y) - l
            bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
            line += "  mejora %+.4f (IC95 %+.4f a %+.4f)" % (d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5))
        print(line)
