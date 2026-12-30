"""Experimento (30-12-2026, 23ª pasada): CAMBIO DE ENTRENADOR (idea creativa de Paco).
¿Rinde un equipo por encima de lo que dicen las cuotas en los primeros partidos tras
cambiar de entrenador a mitad de temporada («efecto entrenador nuevo»)?
Fuente: tabla «Managerial changes» de la página de cada temporada en la Wikipedia inglesa
(`index.php?title=<temporada>&action=render`; la API da 429 desde aquí, esta vía responde
con pausas). 5 ligas, 2015-16 a 2026-27, en `.cache/entrenadores`. Se usa la fecha en que
el banquillo queda vacante (despido o dimisión), solo si es anterior al partido y no es de
pretemporada. Variables local − visitante:
  ent3:    el equipo ha jugado menos de 3 partidos de liga desde la vacante
  ent6:    menos de 6
  ent_dec: exp(−partidos desde la vacante / 5)
  ent_temp: ha cambiado de entrenador en algún momento de esta temporada
Corrección de 1 número (inclina 1 frente a 2) o 2 (además mueve la X) sobre base fija."""
import warnings; warnings.filterwarnings("ignore")
import io, os, re, time, difflib, unicodedata, urllib.request, urllib.parse
from collections import defaultdict
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache", "entrenadores")
LIGAS = {"SP1": "La Liga", "SP2": "Segunda División", "E0": "Premier League", "E1": "EFL Championship", "SC0": "Scottish Premiership"}
MANUAL = {"Leeds United": "Leeds", "Wolverhampton Wanderers": "Wolves", "Queens Park Rangers": "QPR", "Stoke City": "Stoke",
          "Heart of Midlothian": "Hearts", "Reus": "Reus Deportiu"}


def baja():
    os.makedirs(DIR, exist_ok=True)
    for y in range(2015, 2027):
        for d, n in LIGAS.items():
            if d == "E1" and y == 2015: n = "Football League Championship"
            f = os.path.join(DIR, "%s_%02d%02d.html" % (d, y % 100, (y + 1) % 100))
            if os.path.exists(f) and os.path.getsize(f) > 20000: continue
            t = "%d–%02d %s" % (y, (y + 1) % 100, n)
            u = "https://en.wikipedia.org/w/index.php?title=" + urllib.parse.quote(t.replace(" ", "_")) + "&action=render"
            for i in range(5):
                try:
                    b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "QuinielaResearch/1.0 (python-urllib)"}), timeout=30).read()
                    if len(b) > 20000: open(f, "wb").write(b); break
                except Exception as e: print("reintento", t, e)
                time.sleep(15 * (i + 1))
            time.sleep(4)


def norm(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"\s+", " ", s).strip()


def cambios(df):
    """(div, temporada, equipo football-data, fecha de la vacante), solo dentro de temporada."""
    rows = []
    for f in sorted(os.listdir(DIR)):
        dv, s = f[:-5].split("_")
        teams = sorted(set(df[(df["div"] == dv) & (df.season == s)].home))
        if not teams: continue
        for t in pd.read_html(io.StringIO(open(os.path.join(DIR, f), encoding="utf8").read())):
            cl = [(" ".join(map(str, x)) if isinstance(x, tuple) else str(x)).lower() for x in t.columns]
            if not (any("vacancy" in x for x in cl) and any("team" in x or "club" in x for x in cl)): continue
            ti = [i for i, x in enumerate(cl) if "team" in x or "club" in x][0]
            vi = [i for i, x in enumerate(cl) if "vacancy" in x][0]
            pi = [i for i, x in enumerate(cl) if "position" in x or "table" in x]
            for r in t.itertuples(index=False):
                nom = re.sub(r"\[.*?\]", "", str(r[ti])).strip()
                fecha = pd.to_datetime(re.sub(r"\[.*?\]", "", str(r[vi])).strip(), errors="coerce", dayfirst=True)
                if pd.isna(fecha) or (pi and "season" in str(r[pi[0]]).lower()): continue
                if nom in MANUAL: eq, ratio = MANUAL[nom], 1.0
                else:
                    eq = max(teams, key=lambda x: difflib.SequenceMatcher(None, norm(nom), norm(x)).ratio())
                    ratio = difflib.SequenceMatcher(None, norm(nom), norm(eq)).ratio()
                if eq not in teams or ratio < 0.5: continue
                rows.append((dv, s, nom, eq, fecha))
    return pd.DataFrame(rows, columns=["div", "season", "wiki", "equipo", "fecha"]).drop_duplicates(["div", "season", "equipo", "fecha"])


def feats(F, C):
    vac = defaultdict(list)
    for r in C.itertuples(index=False): vac[(r.season, r.equipo)].append(r.fecha)
    ini = {}; fechas = defaultdict(list); rows = []
    def lado(t, s, d):
        k = (s, t); ini.setdefault(k, d)
        v = [x for x in vac.get(k, ()) if ini[k] <= x < d]      # vacante ya dentro de la temporada y antes del partido
        if not v: return (0.0, 0.0, 0.0, 0.0)
        n = sum(1 for x in fechas[k] if x > max(v))             # partidos de liga jugados desde la última vacante
        return (float(n < 3), float(n < 6), float(np.exp(-n / 5.0)), 1.0)
    for r in F.itertuples(index=False):
        a, b = lado(r.home, r.season, r.date), lado(r.away, r.season, r.date)
        rows.append({"ent3": a[0] - b[0], "ent6": a[1] - b[1], "ent_dec": a[2] - b[2], "ent_temp": a[3] - b[3]})
        fechas[(r.season, r.home)].append(r.date); fechas[(r.season, r.away)].append(r.date)
    return pd.DataFrame(rows, index=F.index)


if __name__ == "__main__":
    baja()
    df = model.load()
    F, _ = model.build_features(df)
    F["date"] = pd.to_datetime(F["date"])
    C = cambios(F)
    print("cambios dentro de temporada leídos: %d" % len(C))
    print("emparejamientos de nombre:", "; ".join("%s=%s" % x for x in sorted(set(zip(C.wiki, C.equipo))) if x[0] != x[1]))
    F = pd.concat([F, feats(F, C)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    cols = model.OWN + model.MKT; okm = F.mH.notna().to_numpy()
    S = ["1516", "1617", "1718", "1819", "1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    PRUEBA = S[-8:]
    for c in ("bH", "bD", "bA", "pH", "pD", "pA"): F[c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        F.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        F.loc[te, ["pH", "pD", "pA"]] = model.Softmax().fit(model.xmat(F[tr], model.OWN), y[tr]).predict(model.xmat(F[te], model.OWN))
    ok = F.bH.notna().to_numpy()
    V = ["ent3", "ent6", "ent_dec", "ent_temp"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; distinta de cero: %s" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), {v: int((F[v][te_all] != 0).sum()) for v in V}))
    def lectura(nm, m):
        m = (m & te_all); pts = np.where(y[m] == 0, 1, np.where(y[m] == 1, .5, 0))
        esp = (F.mH[m] + .5 * F.mD[m]); se = pts.std() / np.sqrt(m.sum())
        print("  %-46s resultado medio del local %.3f frente a %.3f según cuotas (n=%d, ±%.3f)" % (nm, pts.mean(), esp.mean(), m.sum(), 1.96 * se))
    for v in ("ent3", "ent6", "ent_temp"):
        lectura("local " + v + ", visitante no", (F[v] > 0).to_numpy()); lectura("visitante " + v + ", local no", (F[v] < 0).to_numpy())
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
                    sd = x[tr].std() + 1e-9
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-9s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
