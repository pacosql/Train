"""Modelo 1X2: variables previas al partido (Elo, forma, tiros, mercado) y
regresión logística multinomial. Todo se calcula partido a partido en orden
cronológico, así que cada predicción solo usa información anterior."""
import os, glob, time, urllib.request
from collections import defaultdict, deque
import numpy as np
import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
FD = os.path.join(HERE, ".cache", "fd")
DIVS = ["SP1", "SP2", "E0", "E1", "SC0"]
DIVNAME = {"SP1": "Primera", "SP2": "Segunda", "E0": "Premier League", "E1": "Championship", "SC0": "Premiership (Escocia)"}
SEASONS = [f"{y % 100:02d}{(y + 1) % 100:02d}" for y in range(2005, 2027)]
BASE = {"SP1": 1500, "E0": 1500, "SP2": 1380, "E1": 1380, "SC0": 1400}
OWN = ["elo", "abs_elo", "forma5", "goles10", "casa_fuera10", "tiros10", "descanso"]
MKT = ["merc_1_2", "merc_x"]


def download():
    os.makedirs(FD, exist_ok=True)
    faltan = []
    for s in SEASONS:
        for d in DIVS:
            p = os.path.join(FD, f"{d}_{s}.csv")
            if not os.path.exists(p) or s == SEASONS[-1]:
                for intento in range(4):
                    try:
                        urllib.request.urlretrieve(f"https://www.football-data.co.uk/mmz4281/{s}/{d}.csv", p + ".tmp")
                        os.replace(p + ".tmp", p)
                        break
                    except Exception as e:  # sin red: se usa lo que haya en caché
                        print("aviso: no se pudo bajar", d, s, e)
                        time.sleep(2 * (intento + 1))
                if not os.path.exists(p):
                    faltan.append(f"{d}_{s}")
    if faltan:  # el 30-12-2026 se publicó un data.json con 15 ficheros de menos sin que nadie lo viera
        raise SystemExit("faltan %d ficheros de football-data (%s): no se regenera data.json con datos a medias" % (len(faltan), ", ".join(faltan)))


def load():
    frames = []
    for s in SEASONS:
        for d in DIVS:
            p = os.path.join(FD, f"{d}_{s}.csv")
            if not os.path.exists(p):
                continue
            x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip")
            x = x.dropna(subset=["HomeTeam", "AwayTeam", "FTR", "Date"])
            o = pd.DataFrame({"div": d, "season": s, "home": x.HomeTeam.str.strip(), "away": x.AwayTeam.str.strip(),
                              "gh": x.FTHG.astype(int), "ga": x.FTAG.astype(int), "res": x.FTR})
            o["date"] = pd.to_datetime(x.Date, dayfirst=True, format="mixed")
            for a, b in (("HST", "sth"), ("AST", "sta")):
                o[b] = pd.to_numeric(x[a], errors="coerce") if a in x else np.nan
            for k in "HDA":
                col = next((c for c in (f"Avg{k}", f"BbAv{k}", f"B365{k}", f"PS{k}", f"BW{k}") if c in x), None)
                o["odd" + k] = np.nan
                for c in (f"Avg{k}", f"BbAv{k}", f"B365{k}", f"PS{k}", f"BW{k}", f"IW{k}"):
                    if c in x:
                        o["odd" + k] = o["odd" + k].fillna(pd.to_numeric(x[c], errors="coerce"))
            frames.append(o)
    df = pd.concat(frames, ignore_index=True).sort_values(["date", "div", "home"]).reset_index(drop=True)
    inv = 1 / df[["oddH", "oddD", "oddA"]]
    tot = inv.sum(axis=1, skipna=False)
    df["mH"], df["mD"], df["mA"] = inv.oddH / tot, inv.oddD / tot, inv.oddA / tot
    return df


class State:
    """Estado de cada equipo antes de un partido."""
    K, HFA = 20.0, 60.0

    def __init__(self):
        self.elo = {}
        self.hist = defaultdict(lambda: deque(maxlen=10))      # (puntos, dif. goles, dif. tiros a puerta)
        self.home = defaultdict(lambda: deque(maxlen=10))      # puntos en casa
        self.away = defaultdict(lambda: deque(maxlen=10))      # puntos fuera
        self.last = {}
        self.seen_div = set()

    def rating(self, team, div):
        if team not in self.elo:
            first = div not in self.seen_div
            self.elo[team] = BASE[div] - (0 if first else 60)
        return self.elo[team]

    @staticmethod
    def _mean(vals, default=0.0):
        vals = [v for v in vals if v is not None and not np.isnan(v)]
        return float(np.mean(vals)) if vals else default

    def features(self, home, away, div, date=None):
        rh, ra = self.rating(home, div), self.rating(away, div)
        hh, ha = list(self.hist[home]), list(self.hist[away])
        f = {"elo": (rh - ra) / 100.0}
        f["abs_elo"] = abs(f["elo"])
        f["forma5"] = self._mean([h[0] for h in hh[-5:]], 1.35) - self._mean([h[0] for h in ha[-5:]], 1.35)
        f["goles10"] = self._mean([h[1] for h in hh]) - self._mean([h[1] for h in ha])
        f["casa_fuera10"] = self._mean(self.home[home], 1.6) - self._mean(self.away[away], 1.1)
        f["tiros10"] = self._mean([h[2] for h in hh]) - self._mean([h[2] for h in ha])
        rest = 0.0
        if date is not None and home in self.last and away in self.last:
            dh = min((date - self.last[home]).days, 10)
            da = min((date - self.last[away]).days, 10)
            rest = float(dh - da)
        f["descanso"] = rest
        return f

    def update(self, r):
        self.seen_div.add(r.div)
        rh, ra = self.rating(r.home, r.div), self.rating(r.away, r.div)
        exp = 1 / (1 + 10 ** (-(rh + self.HFA - ra) / 400))
        s = 1.0 if r.gh > r.ga else 0.5 if r.gh == r.ga else 0.0
        gd = abs(r.gh - r.ga)
        mult = 1.0 if gd <= 1 else 1.5 if gd == 2 else 1.75 + (gd - 3) / 8
        d = self.K * mult * (s - exp)
        self.elo[r.home], self.elo[r.away] = rh + d, ra - d
        ph = 3 if r.gh > r.ga else 1 if r.gh == r.ga else 0
        pa = 3 if r.gh < r.ga else 1 if r.gh == r.ga else 0
        sd = r.sth - r.sta if not (np.isnan(r.sth) or np.isnan(r.sta)) else np.nan
        self.hist[r.home].append((ph, r.gh - r.ga, sd))
        self.hist[r.away].append((pa, r.ga - r.gh, -sd if not np.isnan(sd) else np.nan))
        self.home[r.home].append(ph)
        self.away[r.away].append(pa)
        self.last[r.home] = self.last[r.away] = r.date


def mkt_features(mh, md, ma):
    return {"merc_1_2": float(np.log(mh / ma)), "merc_x": float(np.log(md / (1 - md)))}


def build_features(df):
    st = State()
    rows = []
    for r in df.itertuples(index=False):
        f = st.features(r.home, r.away, r.div, r.date)
        if not np.isnan(r.mH):
            f.update(mkt_features(r.mH, r.mD, r.mA))
        else:
            f.update({"merc_1_2": np.nan, "merc_x": np.nan})
        rows.append(f)
        st.update(r)
    return pd.concat([df, pd.DataFrame(rows)], axis=1), st


def div_dummies(divs):
    return np.column_stack([(np.asarray(divs) == d).astype(float) for d in DIVS[1:]])


class Softmax:
    """Regresión logística multinomial con numpy (clases 1, X, 2)."""

    def __init__(self, l2=1e-3, iters=600, lr=0.05):
        self.l2, self.iters, self.lr = l2, iters, lr

    def fit(self, X, y):
        self.mu, self.sd = X.mean(0), X.std(0) + 1e-9
        Z = np.column_stack([(X - self.mu) / self.sd, np.ones(len(X))])
        Y = np.eye(3)[y]
        W = np.zeros((Z.shape[1], 3))
        m = np.zeros_like(W); v = np.zeros_like(W)
        for t in range(1, self.iters + 1):
            L = Z @ W
            L -= L.max(1, keepdims=True)
            P = np.exp(L); P /= P.sum(1, keepdims=True)
            G = Z.T @ (P - Y) / len(Z) + self.l2 * W
            m = 0.9 * m + 0.1 * G; v = 0.999 * v + 0.001 * G * G
            W -= self.lr * (m / (1 - 0.9 ** t)) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
        self.W = W
        return self

    def predict(self, X):
        Z = np.column_stack([(X - self.mu) / self.sd, np.ones(len(X))])
        L = Z @ self.W
        L -= L.max(1, keepdims=True)
        P = np.exp(L)
        return P / P.sum(1, keepdims=True)


def xmat(d, cols):
    return np.column_stack([d[cols].to_numpy(float), div_dummies(d["div"].to_numpy())])


def metrics(P, y):
    return {"n": int(len(y)), "acierto": float((P.argmax(1) == y).mean()),
            "logloss": float(-np.log(np.clip(P[np.arange(len(y)), y], 1e-12, 1)).mean())}
