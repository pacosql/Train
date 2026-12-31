"""Experimento (31-12-2026, 40ª pasada): VALOR DE MERCADO FANTASY de los jugadores.
Dato nuevo (`tools/mercado.py` → quiniela_mercado): valor diario de cada jugador de Primera
en LaLiga Fantasy, 2025-26 y 2026-27. Lo mueve la gente que ficha y vende en el juego, así
que reacciona en horas a lesiones, suplencias y rachas: es «fútbol fantasy» en estado puro.
Se usa siempre el valor del DÍA ANTERIOR al partido. Variables local − visitante:
  val_prev   log del valor esperado del once previsto (valor × prob. de titularidad aprendida)
  val_plant  log del valor de los 11 candidatos más caros (calidad de plantilla según la gente)
  val_tend   subida o bajada del valor del once previsto en los 7 días previos (señal de noticia)
  val_once   log del valor del once REAL (techo: al cerrar la quiniela no se conoce)
Corrección de 1 número (1↔2), solo Primera. Como solo hay dos temporadas con valores, la
validación es hacia delante por bloques de 40 partidos (peso aprendido solo con partidos
anteriores), empezando tras los 150 primeros. Se mide sobre el final, sobre el final con el
índice de producción, sobre cuotas y sobre el propio."""
import warnings; warnings.filterwarnings("ignore")
import json, os, re, urllib.request
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from correccion_experimento import aplica, ajusta

SUELO = 1e6  # jugador sin valor ese día (no está en el juego): valor mínimo


def mercado():
    cfg = open(os.path.join(os.path.dirname(model.HERE), "config.js")).read()
    key = re.search(r'"(eyJ[^"]+)"', cfg).group(1)
    out, off = [], 0
    while True:
        u = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_mercado?select=jugador_id,temporada,valores&order=jugador_id,temporada&limit=200&offset=%d" % off
        r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"apikey": key, "Authorization": "Bearer " + key}), timeout=120).read())
        out += r; off += 200
        if len(r) < 200: break
    mv = defaultdict(dict)
    for r in out:
        y0 = 2000 + int(r["temporada"][:2])
        for d, v in r["valores"].items():
            dd, mm = int(d[:2]), int(d[3:])
            mv[r["jugador_id"]]["%d-%02d-%02d" % (y0 if mm >= 7 else y0 + 1, mm, dd)] = v
    return mv


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ["bH", "bD", "bA", "oH", "oD", "oA"]: Fall[c] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
        Fall.loc[te, ["oH", "oD", "oA"]] = model.Softmax().fit(model.xmat(Fall[tr], model.OWN), yall[tr]).predict(model.xmat(Fall[te], model.OWN))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    o = onces().drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = puntos(); P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S = pasada(F, pm)

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; C["prob"] = np.nan
    for s in sorted(C.season.unique())[1:]:
        tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
        C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
    C = C[C.prob.notna()].copy()
    k = ["i", "side"]
    C["w"] = C.prob / C.groupby(k).prob.transform("sum")
    g = C.assign(wn=C.w * C.nota, wi=C.w * C.imp * 11).groupby(k)[["wn", "wi"]].sum()

    # índice de producción (nota prevista − impacto ausente), como en previsto_experimento
    names = ["nota_prev", "imp_prev"]
    V = np.full((len(F), 2), np.nan)
    for i, (a, b) in enumerate(S):
        if a is None or b is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
        v = [[g.wn[(i, sd)], d["hab_imp"] - g.wi[(i, sd)]] for sd, d in enumerate((a, b))]
        V[i] = np.array(v[0]) - np.array(v[1])
    F = pd.concat([F, pd.DataFrame(V, index=F.index, columns=names)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    oki = (F.bH.notna() & F[names].notna().all(axis=1)).to_numpy(); seas = sorted(F.season[oki].unique())
    for c in ["iH", "iD", "iA"]: F[c] = np.nan
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); Qi = Pb.copy()
    for s in seas[1:]:
        tr, te = oki & (F.season < s).to_numpy(), oki & (F.season == s).to_numpy()
        a, b = F.nota_prev.to_numpy(float), F.imp_prev.to_numpy(float)
        x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); sd = x[tr].std() + 1e-9
        Qi[te] = aplica(Pb[te], x[te] / sd, ajusta(Pb[tr], x[tr] / sd, y[tr], 1))
    F[["iH", "iD", "iA"]] = Qi

    # valor de mercado el día anterior y 8 días antes
    mv = mercado(); print("jugadores con valor de mercado:", len(mv))
    fecha = pd.to_datetime(F.date)
    d1 = (fecha - pd.Timedelta(days=1)).dt.strftime("%Y-%m-%d").to_numpy(); d8 = (fecha - pd.Timedelta(days=8)).dt.strftime("%Y-%m-%d").to_numpy()
    val = lambda p, d: mv.get(p, {}).get(d)
    sp1 = ((F["div"] == "SP1") & F.season.isin(["2526", "2627"])).to_numpy()
    MV = ["val_prev", "val_plant", "val_tend", "val_once"]
    W = np.full((len(F), 4), np.nan); cob = []
    Cg = {key: grp for key, grp in C[C.i.isin(np.where(sp1)[0])].groupby(k)}
    for i in np.where(sp1)[0]:
        a, b = S[i]
        if a is None or b is None or (i, 0) not in Cg or (i, 1) not in Cg: continue
        lado = []
        for sd, xi in ((0, F.tl[i]), (1, F.tv[i])):
            c = Cg[(i, sd)]
            v1 = np.array([val(p, d1[i]) or np.nan for p in c.p]); v8 = np.array([val(p, d8[i]) or np.nan for p in c.p])
            cob.append(np.isfinite(v1[np.argsort(-c.prob.to_numpy())[:11]]).mean())
            w = c.w.to_numpy() * 11
            prev = np.nansum(w * np.where(np.isfinite(v1), v1, SUELO))
            plant = np.sort(np.where(np.isfinite(v1), v1, SUELO))[-11:].sum()
            amb = np.isfinite(v1) & np.isfinite(v8)
            tend = np.log((w[amb] * v1[amb]).sum() / (w[amb] * v8[amb]).sum()) if amb.sum() >= 8 else np.nan
            once = sum((val(p, d1[i]) or SUELO) for p in xi)
            lado.append([np.log(prev), np.log(plant), tend, np.log(once)])
        W[i] = np.array(lado[0]) - np.array(lado[1])
    F = pd.concat([F, pd.DataFrame(W, index=F.index, columns=MV)], axis=1)
    ok = oki & sp1 & F[MV].notna().all(axis=1).to_numpy()
    print("Primera 2025-26 y 2026-27 con todo: %d partidos | cobertura de valor en los 11 más probables: %.3f" % (ok.sum(), np.mean(cob)))
    print("correlación:\n", F.loc[ok, MV + ["nota_prev", "elo"]].corr().round(2))

    idx = np.where(ok)[0]; idx = idx[np.argsort(fecha.to_numpy()[idx], kind="stable")]
    INI, PASO = 150, 40
    te_idx = idx[INI:]; Y = y[te_idx]
    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)
    BASES = {"final 5 ligas": ["bH", "bD", "bA"], "final + índice de producción": ["iH", "iD", "iA"],
             "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["oH", "oD", "oA"]}
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_idx], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_idx].argmax(1) == Y).mean(), lb.mean()))
        for v in MV:
            x = F[v].to_numpy(float); Q = Pb.copy(); ws = []
            for k0 in range(INI, len(idx), PASO):
                tr, te = idx[:k0], idx[k0:k0 + PASO]
                mu, sd = x[tr].mean() if v == "val_tend" else 0.0, x[tr].std() + 1e-9
                w = ajusta(Pb[tr], (x[tr] - mu) / sd, y[tr], 1); ws.append(w[0])
                Q[te] = aplica(Pb[te], (x[te] - mu) / sd, w)
            l = ll_each(Q[te_idx], Y); lo, hi = ic(lb - l)
            s27 = F.season.to_numpy()[te_idx] == "2627"
            print("  + %-9s %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f) | peso min %+.3f max %+.3f último %+.3f | 2025-26 %+.5f (n=%d) 2026-27 %+.5f (n=%d)"
                  % (v, (Q[te_idx].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, min(ws), max(ws), ws[-1],
                     (lb - l)[~s27].mean(), (~s27).sum(), (lb - l)[s27].mean(), s27.sum()))
