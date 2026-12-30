"""Experimento (30-12-2026, 7ª pasada): día y hora del partido.
¿Cambia la ventaja de campo o la frecuencia del empate según cuándo se juega, más allá de lo
que dicen el modelo y las cuotas? Variables sin dirección (valen lo mismo para los dos
equipos), así que la corrección de 1 número mueve la ventaja del local y la de 2 además la X:
  entre_semana  martes, miércoles o jueves
  lun_vie       lunes o viernes
  finde         sábado o domingo (referencia; no se prueba)
  temprano      empieza antes de las 14:00 hora británica (15:00 en España)
  noche         empieza a las 19:30 hora británica o después (20:30 en España)
  navidad       del 20 de diciembre al 3 de enero
La hora (columna Time de football-data) solo existe desde 2019-20; el día, siempre.
Corrección de 1 o 2 números sobre base fija, igual que en motivacion_experimento.py."""
import os, warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta


def horas():
    h = {}
    for s in model.SEASONS:
        for d in model.DIVS:
            p = os.path.join(model.FD, f"{d}_{s}.csv")
            if not os.path.exists(p): continue
            x = pd.read_csv(p, encoding="latin-1", on_bad_lines="skip")
            if "Time" not in x: continue
            x = x.dropna(subset=["HomeTeam", "AwayTeam", "Time"])
            for ht, at, t in zip(x.HomeTeam.str.strip(), x.AwayTeam.str.strip(), x.Time.astype(str)):
                try:
                    hh, mm = t.split(":")[:2]; h[(d, s, ht, at)] = int(hh) + int(mm) / 60
                except ValueError:
                    pass
    return h


def feats(F):
    H = horas()
    hora = np.array([H.get(k, np.nan) for k in zip(F["div"], F.season, F.home, F.away)])
    dow = F.date.dt.dayofweek.to_numpy()
    md = (F.date.dt.month * 100 + F.date.dt.day).to_numpy()
    out = pd.DataFrame(index=F.index)
    out["hora"] = hora
    out["entre_semana"] = np.isin(dow, [1, 2, 3]).astype(float)
    out["lun_vie"] = np.isin(dow, [0, 4]).astype(float)
    out["temprano"] = np.where(np.isnan(hora), 0.0, (hora < 14).astype(float))
    out["noche"] = np.where(np.isnan(hora), 0.0, (hora >= 19.5).astype(float))
    out["navidad"] = ((md >= 1220) | (md <= 103)).astype(float)
    return out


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
    ok = F.bH.notna().to_numpy()
    V = ["entre_semana", "lun_vie", "temprano", "noche", "navidad"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; con hora: %d" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), int(F.hora[te_all].notna().sum())))
    pts_all = np.where(y == 0, 1, np.where(y == 1, .5, 0)); esp_all = (F.mH + .5 * F.mD).to_numpy()
    emp = (y == 1).astype(float); mD = F.mD.to_numpy()
    for v in V:
        m = te_all & (F[v].to_numpy() == 1)
        pts = pts_all[m]; n = m.sum()
        print("  %-12s n=%5d  resultado medio del local %.3f frente a %.3f según cuotas (±%.3f); empates %.3f frente a %.3f (±%.3f)"
              % (v, n, pts.mean(), esp_all[m].mean(), 1.96 * pts.std() / np.sqrt(n), emp[m].mean(), mD[m].mean(), 1.96 * emp[m].std() / np.sqrt(n)))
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
                    if sd < 1e-6: continue                      # sin datos de hora antes de esa temporada
                    w = ajusta(Pb[tr], x[tr] / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], x[te] / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-12s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
