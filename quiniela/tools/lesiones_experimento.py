"""Experimento (31-12-2026, 41ª pasada): HISTORIAL DE LESIONES CON FECHA (quiniela_mercado).
futbolfantasy guarda por jugador de Primera el inicio y el fin de cada lesión de 2025-26 y
2026-27. Para cada partido se mira solo lo sabido el DÍA ANTERIOR: lesión abierta (inicio
<= d-1 y sin fin hasta d-1; la fecha de fin futura no se usa) y vueltas recientes (fin en los
14 días previos tras 21 o más días de baja). Variables local - visitante:
  idx_les    índice de producción recalculado poniendo a 0 la prob. de titularidad de los lesionados
  les_imp    prob. de titularidad aprendida x impacto de los lesionados (lo que la prob. no sabe)
  les_prob   suma de prob. de titularidad aprendida de los lesionados
  les_n      número de lesionados entre los candidatos
  vuelta     suma de prob. de los que acaban de volver de una baja larga (falta de ritmo)
  dias       días de baja acumulados en los 60 días previos, ponderados por prob. (plantilla castigada)
Solo Primera, dos temporadas; validación hacia delante por bloques de 40 partidos tras los
150 primeros, como en mercado_experimento."""
import warnings; warnings.filterwarnings("ignore")
import json, os, re, urllib.request, datetime as dt
from collections import defaultdict
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from correccion_experimento import aplica, ajusta


def lesiones():
    """{jugador: [(inicio, fin o None)]} con fechas date."""
    cfg = open(os.path.join(os.path.dirname(model.HERE), "config.js")).read()
    key = re.search(r'"(eyJ[^"]+)"', cfg).group(1)
    out, off = [], 0
    while True:
        u = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_mercado?select=jugador_id,temporada,lesiones&order=jugador_id,temporada&limit=500&offset=%d" % off
        r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"apikey": key, "Authorization": "Bearer " + key}), timeout=120).read())
        out += r; off += 500
        if len(r) < 500: break
    L = defaultdict(list); tipos = defaultdict(int)
    for r in out:
        y0 = 2000 + int(r["temporada"][:2]); ini, fin = defaultdict(list), defaultdict(list)
        for t in r["lesiones"] or []:
            m = re.match(r"(Inicio|Fin) Lesi\S+ (\d\d)/(\d\d) : (.*)", t)
            if not m: continue
            mm = int(m.group(3)); d = dt.date(y0 if mm >= 7 else y0 + 1, mm, int(m.group(2)))
            (ini if m.group(1) == "Inicio" else fin)[m.group(4).strip()].append(d)
        for nom, ds in ini.items():
            fs = sorted(fin.get(nom, []))
            for d in sorted(ds):
                f = next((x for x in fs if x >= d), None)
                if f is not None: fs.remove(f)
                L[r["jugador_id"]].append((d, f, nom)); tipos[nom] += 1
    return L, tipos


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
    for c in ["n0", "i0", "n1", "i1"]: F[c] = np.nan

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


    L, tipos = lesiones(); print("jugadores con lesiones:", len(L), "| lesiones:", sum(len(v) for v in L.values()))
    print("más frecuentes:", sorted(tipos.items(), key=lambda t: -t[1])[:8])
    fecha = pd.to_datetime(F.date); fd = [x.date() for x in fecha]
    sp1 = ((F["div"] == "SP1") & F.season.isin(["2526", "2627"])).to_numpy()
    def estado(p, d):
        """(lesionado el día d-1, vuelve de baja larga, días de baja en 60 días) con lo sabido en d-1."""
        d1 = d - dt.timedelta(days=1); les = vu = 0; dias = 0
        for a, f, nom in L.get(p, ()):
            if a > d1: continue
            if nom == "Injerto capilar": continue
            ab = f is None or f > d1
            if ab and (d1 - a).days <= 300: les = 1
            fin = d1 if ab else f
            if not ab and (d1 - f).days <= 14 and (f - a).days >= 21: vu = 1
            lo = max(a, d1 - dt.timedelta(days=60))
            if fin > lo: dias += (fin - lo).days
        return les, vu, min(dias, 60)
    MV = ["idx_les", "les_imp", "les_prob", "les_n", "vuelta", "dias"]
    W = np.full((len(F), len(MV)), np.nan); IDX0 = np.full(len(F), np.nan)
    Cg = {key: grp for key, grp in C[C.i.isin(np.where(sp1)[0])].groupby(k)}
    tit_les = []; nles = []
    for i in np.where(sp1)[0]:
        a, b = S[i]
        if a is None or b is None or (i, 0) not in Cg or (i, 1) not in Cg: continue
        lado = []; l0 = []
        for sd, d in enumerate((a, b)):
            c = Cg[(i, sd)]
            e = np.array([estado(p, fd[i]) for p in c.p]); les, vu, dias = e[:, 0], e[:, 1], e[:, 2]
            tit_les += list(zip(les, c.tit, c.prob)); nles.append(les.sum())
            pr = c.prob.to_numpy(); nota = c.nota.to_numpy(); imp = c.imp.to_numpy()
            p2 = pr * (1 - les); w2 = p2 / p2.sum(); w0 = pr / pr.sum()
            l0.append([(w0 * nota).sum(), d["hab_imp"] - (w0 * imp * 11).sum()])
            lado.append([(w2 * nota).sum(), d["hab_imp"] - (w2 * imp * 11).sum(), (pr * imp * les).sum(), (pr * les).sum(), les.sum(), (pr * vu).sum(), (pr * dias).sum()])
        l0 = np.array(l0[0]) - np.array(l0[1]); l = np.array(lado[0]) - np.array(lado[1])
        IDX0[i] = 0; W[i, 2:] = l[3:]; W[i, 1] = l[2]
        F.loc[i, ["n0", "i0", "n1", "i1"]] = [l0[0], l0[1], l[0], l[1]]
    F = pd.concat([F, pd.DataFrame(W, index=F.index, columns=MV)], axis=1)
    T = pd.DataFrame(tit_les, columns=["les", "tit", "prob"])
    print("candidatos-partido: %d | lesionados el día antes: %d (%.1f%%) | salen de titulares: lesionados %.3f (prob. aprendida %.3f) frente a sanos %.3f (%.3f) | lesionados por equipo-partido %.2f"
          % (len(T), T.les.sum(), 100 * T.les.mean(), T.tit[T.les == 1].mean(), T.prob[T.les == 1].mean(), T.tit[T.les == 0].mean(), T.prob[T.les == 0].mean(), np.mean(nles)))
    ok = oki & sp1 & F[MV[1:]].notna().all(axis=1).to_numpy() & F.n0.notna().to_numpy()
    idx = np.where(ok)[0]; idx = idx[np.argsort(fecha.to_numpy()[idx], kind="stable")]
    print("Primera 2025-26 y 2026-27 con todo: %d partidos" % ok.sum())
    print("correlación:\n", F.loc[ok, MV[1:] + ["nota_prev", "elo"]].corr().round(2))
    INI, PASO = 150, 40
    te_idx = idx[INI:]; Y = y[te_idx]
    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)
    s27 = F.season.to_numpy()[te_idx] == "2627"
    def informe(nom, lb, l, ws, Q):
        lo, hi = ic(lb - l)
        print("  %-22s %.4f / %.5f  mejora %+.5f (IC95 %+.5f a %+.5f) | peso min %+.3f max %+.3f último %+.3f | 2025-26 %+.5f (n=%d) 2026-27 %+.5f (n=%d)"
              % (nom, (Q[te_idx].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo, hi, min(ws), max(ws), ws[-1],
                 (lb - l)[~s27].mean(), (~s27).sum(), (lb - l)[s27].mean(), s27.sum()))
    def camina(Pb, x, centra=False):
        Q = Pb.copy(); ws = []
        for k0 in range(INI, len(idx), PASO):
            tr, te = idx[:k0], idx[k0:k0 + PASO]
            mu = x[tr].mean() if centra else 0.0; sd = x[tr].std() + 1e-9
            w = ajusta(Pb[tr], (x[tr] - mu) / sd, y[tr], 1); ws.append(w[0])
            Q[te] = aplica(Pb[te], (x[te] - mu) / sd, w)
        return Q, ws
    # 1) índice con y sin lesionados, mismo procedimiento (peso por bloques sobre el final de 5 ligas)
    Pb = F[["bH", "bD", "bA"]].to_numpy(float); lb = ll_each(Pb[te_idx], Y)
    print("\nA) final 5 ligas  n=%d  base %.4f / %.5f" % (len(Y), (Pb[te_idx].argmax(1) == Y).mean(), lb.mean()))
    def indice(n, im):
        a, b = F[n].to_numpy(float), F[im].to_numpy(float)
        return a / (a[idx[:INI]].std() + 1e-9) - b / (b[idx[:INI]].std() + 1e-9)
    Q0, w0 = camina(Pb, indice("n0", "i0")); l0 = ll_each(Q0[te_idx], Y); informe("+ índice (como hoy)", lb, l0, w0, Q0)
    Q1, w1 = camina(Pb, indice("n1", "i1")); l1 = ll_each(Q1[te_idx], Y); informe("+ índice sin lesionados", lb, l1, w1, Q1)
    lo, hi = ic(l0 - l1); print("  índice sin lesionados frente a índice de hoy: %+.5f (IC95 %+.5f a %+.5f)" % ((l0 - l1).mean(), lo, hi))
    # 2) variables sueltas sobre el final con índice de producción, sobre cuotas y sobre el final
    BASES = {"B) final + índice de producción": ["iH", "iD", "iA"], "C) final 5 ligas": ["bH", "bD", "bA"], "D) cuotas tal cual": ["mH", "mD", "mA"]}
    for bn, bc in BASES.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_idx], Y)
        print("\n%s  n=%d  base %.4f / %.5f" % (bn, len(Y), (Pb[te_idx].argmax(1) == Y).mean(), lb.mean()))
        for v in MV[1:]:
            Q, ws = camina(Pb, F[v].to_numpy(float)); informe("+ " + v, lb, ll_each(Q[te_idx], Y), ws, Q)
