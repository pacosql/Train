"""Experimento (31-12-2026, pendiente 7): Elo propio para los partidos de Champions, Europa
League y Conference de la quiniela. Hoy esos partidos entran con el % de las casas (APU^1,10)
tal cual. Aquí: Elo solo con partidos europeos (fixturedownload.com, 2017-18 en adelante),
calculado siempre con los partidos anteriores, y un ajuste de un peso sobre APU^1,10 en la
dirección 1 frente a 2. Se aprende el peso con las jornadas reales de 2025-26 y se mide en las
de 2026-27 (validación temporal). El cruce quiniela15 <-> calendario va por marcador + parecido
del nombre dentro de la temporada."""
import os, glob, json, re, unicodedata, difflib
import numpy as np
import slates
from build import Q2FD, SIGN
from contraste import EXTRA
import europa_experimento as eu
MAP = {**Q2FD, **EXTRA}
T = np.array([1.0, 0.0, -1.0]); APU_K = 1.10

ALIAS = {"bayern": "bayern munich", "bayern munchen": "bayern munich", "b munich": "bayern munich", "paris": "psg",
         "paris saint germain": "psg", "atleti": "atletico madrid", "atletico": "atletico madrid", "atletico de madrid": "atletico madrid",
         "at madrid": "atletico madrid", "b dortmund": "dortmund", "borussia dortmund": "dortmund", "man united": "manchester united",
         "man utd": "manchester united", "man city": "manchester city", "inter milan": "inter", "internazionale": "inter",
         "oporto": "porto", "sporting lisboa": "sporting cp", "sporting": "sporting cp", "napoles": "napoli", "bolonia": "bologna",
         "friburgo": "freiburg", "estrasburgo": "strasbourg", "brujas": "club brugge", "leverkusen": "bayer leverkusen",
         "union st gilloise": "union sg", "union saint gilloise": "union sg", "crvena zvezda": "red star", "estrella roja": "red star",
         "tottenham hotspur": "tottenham", "lyon": "lyon", "olympique lyonnais": "lyon", "marseille": "marseille", "olympique de marseille": "marseille",
         "rayo": "rayo vallecano", "betis": "real betis", "r sociedad": "real sociedad", "athletic club": "athletic", "ath bilbao": "athletic",
         "ferencvarosi": "ferencvaros", "aek atenas": "aek athens", "aek": "aek athens", "gnk dinamo": "dinamo zagreb", "leipzig": "rb leipzig",
         "milan": "ac milan", "bodo glimt": "bodo/glimt", "viktoria plzen": "plzen", "copenhague": "copenhagen", "francfort": "frankfurt",
         "eintracht frankfurt": "frankfurt", "glasgow rangers": "rangers", "estambul basaksehir": "basaksehir", "olympiacos": "olympiakos",
         "salzburgo": "salzburg", "rb salzburg": "salzburg", "juventus": "juventus", "lazio": "lazio", "fc porto": "porto", "nottingham forest": "nottm forest"}


def norm(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"[.\-']", " ", t); t = re.sub(r"\b(fc|cf|fk|sk|sc|afc|1907|05|fsv)\b", " ", t); t = re.sub(r"\s+", " ", t).strip()
    return ALIAS.get(t, t)


def europeos():
    M = []
    for f in glob.glob(os.path.join(eu.EU, "*.json")):
        y = int(re.search(r"-(\d{4})\.json", f).group(1))
        for x in json.load(open(f)):
            if x["HomeTeamScore"] is None: continue
            M.append(dict(d=x["DateUtc"][:10], y=y, h=norm(x["HomeTeam"]), a=norm(x["AwayTeam"]), gh=int(x["HomeTeamScore"]), ga=int(x["AwayTeamScore"])))
    M.sort(key=lambda m: m["d"]); return M


def elo(M, K, HFA, start_new=1500.0, reg=1.0):
    """Añade a cada partido la diferencia de Elo previa (local + HFA - visitante) y nº de partidos previos del menos rodado."""
    R, N, ys = {}, {}, None
    for m in M:
        if ys is not None and m["y"] != ys and reg < 1:
            for t in R: R[t] = 1500 + reg * (R[t] - 1500)
        ys = m["y"]
        rh, ra = R.get(m["h"], start_new), R.get(m["a"], start_new)
        m["dif"] = (rh + HFA - ra) / 400.0; m["rod"] = min(N.get(m["h"], 0), N.get(m["a"], 0))
        e = 1 / (1 + 10 ** (-m["dif"])); s = 1.0 if m["gh"] > m["ga"] else 0.5 if m["gh"] == m["ga"] else 0.0
        g = 1 + 0.5 * np.log1p(abs(m["gh"] - m["ga"]))
        R[m["h"]] = rh + K * g * (s - e); R[m["a"]] = ra - K * g * (s - e)
        N[m["h"]] = N.get(m["h"], 0) + 1; N[m["a"]] = N.get(m["a"], 0) + 1


def cruza(M):
    """Partidos europeos de las jornadas reales con APU -> (temporada, signo, apu, partido del calendario)."""
    R, sin = [], 0
    for s, d, y in (("2526", "q15_2025", 2025), ("2627", "q15", 2026)):
        slates.CACHE = os.path.join(eu.HERE, ".cache", d); cand = [m for m in M if m["y"] == y]
        for j in range(1, 90):
            if not os.path.exists(os.path.join(slates.CACHE, f"{j}.html")): continue
            try: sl = slates.parse_result(j)
            except Exception: continue
            if "UEFA" not in sl["comp"]: continue
            for r in sl["rows"]:
                if r["n"] > 14 or "sign" not in r or not r.get("apu") or r.get("sorteado"): continue
                if r["home"] in MAP and r["away"] in MAP: continue
                if "(F)" in r["home"] + r["away"] or "Femenino" in r["home"] + r["away"]: continue
                h, a = norm(r["home"]), norm(r["away"]); best, bs = None, 0
                for m in cand:
                    if (m["gh"], m["ga"]) != (r["gh"], r["ga"]): continue
                    sh = difflib.SequenceMatcher(None, h, m["h"]).ratio(); sa = difflib.SequenceMatcher(None, a, m["a"]).ratio()
                    if min(sh, sa) >= 0.55 and sh + sa > bs: best, bs = m, sh + sa
                if best is None or bs < 1.45: sin += 1; continue
                ap = np.maximum(np.array(r["apu"], float), 0.5); ap /= ap.sum(); ap = ap ** APU_K; ap /= ap.sum()
                R.append(dict(s=s, t=SIGN.index(r["sign"]), p=ap, m=best, q=(r["home"], r["away"])))
    return R, sin


def aplica(P, x, w):
    L = np.log(P) + (w * x)[:, None] * T[None, :]; L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)


def main():
    eu.baja(); M = europeos(); print("partidos europeos con resultado: %d (%s a %s), equipos %d" % (len(M), M[0]["d"], M[-1]["d"], len({m["h"] for m in M} | {m["a"] for m in M})))
    R, sin = cruza(M); s = np.array([r["s"] for r in R]); t = np.array([r["t"] for r in R]); P = np.array([r["p"] for r in R])
    tr, te = s == "2526", s == "2627"
    print("partidos europeos de quiniela cruzados: %d (2025-26: %d, 2026-27: %d); sin cruzar %d" % (len(R), tr.sum(), te.sum(), sin))
    ll = lambda Q, m: -np.log(Q[m, t[m]])
    base = ll(P, te); print("base APU^1,10 en 2026-27: acierto %.4f  log loss %.5f | en 2025-26: %.4f  %.5f" % ((P[te].argmax(1) == t[te]).mean(), base.mean(), (P[tr].argmax(1) == t[tr]).mean(), ll(P, tr).mean()))
    rng = np.random.default_rng(0); W = np.round(np.arange(-1.5, 1.501, 0.05), 2)
    for K, HFA, reg in ((20, 60, 1.0), (30, 60, 1.0), (40, 60, 1.0), (30, 60, 0.8), (30, 100, 1.0)):
        elo(M, K, HFA, reg=reg); x = np.array([r["m"]["dif"] for r in R])
        # lo que dice la cuota en la misma escala, para usar la discrepancia Elo - cuota
        imp = np.log10(np.maximum(P[:, 0] + 0.5 * P[:, 1], 1e-6) / np.maximum(P[:, 2] + 0.5 * P[:, 1], 1e-6))
        for nm, v in (("Elo tal cual", x), ("Elo menos cuota", x - imp)):
            w = min(W, key=lambda w: ll(aplica(P, v, w), tr).mean())
            Q = aplica(P, v, w); dd = base - ll(Q, te); bs = [dd[rng.integers(0, len(dd), len(dd))].mean() for _ in range(4000)]
            print("  K=%d HFA=%d reg=%.1f %-16s peso %+.2f (mejora en 2025-26 %+.5f) -> 2026-27: acierto %.4f  log loss %.5f  mejora %+.5f (IC95 %+.5f a %+.5f)" % (
                K, HFA, reg, nm, w, (ll(P, tr) - ll(aplica(P, v, w), tr)).mean(), (Q[te].argmax(1) == t[te]).mean(), ll(Q, te).mean(), dd.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    # el Elo solo, sin cuotas (logística ordenada simple aprendida en todos los europeos anteriores a 2026-27)
    elo(M, 30, 60); x = np.array([r["m"]["dif"] for r in R])
    hist = [m for m in M if m["y"] < 2026 and m["rod"] >= 4]; xh = np.array([m["dif"] for m in hist]); yh = np.array([0 if m["gh"] > m["ga"] else 1 if m["gh"] == m["ga"] else 2 for m in hist])
    from sklearn.linear_model import LogisticRegression
    lr = LogisticRegression(C=10).fit(np.c_[xh, xh ** 2], yh); Q = lr.predict_proba(np.c_[x, x ** 2])
    print("Elo europeo solo (sin cuotas), 2026-27: acierto %.4f  log loss %.5f  (casas %.5f); entrenado con %d partidos" % ((Q[te].argmax(1) == t[te]).mean(), ll(Q, te).mean(), base.mean(), len(hist)))
    print("correlación Elo con lo que dice la cuota: %.3f" % np.corrcoef(x, np.log10((P[:, 0] + .5 * P[:, 1]) / (P[:, 2] + .5 * P[:, 1])))[0, 1])
    print("ejemplos de cruce:", [(r["q"], (r["m"]["h"], r["m"]["a"])) for r in R[::17]][:8])


if __name__ == "__main__":
    main()
