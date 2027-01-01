"""Experimento (01-01-2027, rutina id 69): ONCES PROBABLES HISTÓRICOS de jornadaperfecta.com.
Hasta hoy el índice «quién juega» usa una probabilidad de titularidad APRENDIDA de los onces
anteriores, porque no teníamos histórico de alineaciones probables (la foto horaria de
futbolfantasy empezó el 29-12-2026). Fuente nueva: el widget de jornadaperfecta conserva el
once que tenía previsto para cada partido ya jugado (`tools/jp_onces.py`). Es la opinión de un
cronista con las noticias de la semana (lesiones, sanciones, rotaciones): justo lo que Paco
pide modelar.

Se compara, sobre los mismos partidos y con el mismo índice de producción:
  prod : probabilidad aprendida (producción)
  jp   : 1 si jornadaperfecta lo da de titular, 0 si no
  mix  : logística con las variables de producción + «jp lo da de titular», aprendida solo
         con temporadas anteriores
Los jugadores de jornadaperfecta se casan con los de futbolfantasy por NOMBRE dentro del
equipo (y, para los apodos que no casan, por coincidencia de partidos: se mide aparte la
versión solo-nombre para comprobar que ese remiendo no cuela información del once real).
AVISO de calendario: el once guardado es el ÚLTIMO previsto antes del partido; la quiniela se
sella antes (sábado a mediodía), así que para los partidos del domingo hay una pequeña ventaja
de información que en la vida real no tendríamos del todo."""

import warnings; warnings.filterwarnings("ignore")
import gzip, json, re, sys, unicodedata, difflib
from collections import defaultdict
import numpy as np, pandas as pd
from scipy.optimize import minimize, linear_sum_assignment
from sklearn.linear_model import LogisticRegression
import model
from onces_experimento import onces, ll_each
from indice_experimento import puntos
from previsto_experimento import pasada
from correccion_experimento import T

CACHE = "/mnt/project-files/quiniela/cache/"
EQ = {"Rayo Vallecano": "Rayo", "Burgos CF": "Burgos", "FC Andorra": "Andorra", "FC Cartagena": "Cartagena",
      "Mirandes": "Mirandés", "Racing Ferrol": "R. Ferrol", "Racing de Ferrol": "R. Ferrol", "Cultural Leonesa": "CyD Leonesa",
      "Real Sociedad B": "R. Sociedad B", "Villarreal B": "Villarreal B", "Oviedo": "Real Oviedo", "Sporting de Gijón": "Sporting",
      "Racing de Santander": "Racing", "Racing Santander": "Racing", "Atlético de Madrid": "Atlético", "Athletic Club": "Athletic",
      "SD Amorebieta": "Amorebieta", "Cádiz CF": "Cádiz", "FC Villarreal B": "Villarreal B", "Real Valladolid": "Valladolid", "Amorebieta": "Amorebieta", "UD Ibiza": "Ibiza", "SD Ponferradina": "Ponferradina"}


def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return [t for t in re.split(r"[^a-z0-9]+", s) if t]


def parecido(jp_slug, jp_nombre, ff_slug):
    a = set(norm(jp_slug)) | set(norm(jp_nombre)); b = norm(ff_slug)
    a1 = norm(jp_slug) or norm(jp_nombre)
    if not a1 or not b: return 0.0
    cont = sum(t in b for t in a1) / len(a1)                       # todas las palabras del apodo están en el nombre largo
    rat = difflib.SequenceMatcher(None, "".join(a1), "".join(b)).ratio()
    return max(cont * (0.75 + 0.25 * min(1, len("".join(a1)) / 5)), rat)


def casa(JP, O, nombres, solo_nombre):
    """Devuelve {(partido_id, lado)} -> lista de ids de futbolfantasy previstos, y el recuento de cómo casó cada hueco."""
    porteam_jp = defaultdict(lambda: defaultdict(set)); porteam_ff = defaultdict(lambda: defaultdict(set)); nom = {}
    for pid, (jl, jv, o) in JP.items():
        for team, once in ((o["local"], jl), (o["visitante"], jv)):
            for sl, _, nm in once: porteam_jp[team][sl].add(pid); nom[sl] = nm
    for o in O:
        for team, tit, sup in ((o["local"], o["titulares_local"], o["suplentes_local"]), (o["visitante"], o["titulares_visitante"], o["suplentes_visitante"])):
            for p in tit: porteam_ff[team][p].add(o["partido_id"])
            for p in (sup or []): porteam_ff[team][p]
    mapa = {}; como = {}
    for team, js in porteam_jp.items():
        S = list(js); Fp = [p for p in porteam_ff[team]]
        if not Fp: continue
        N = np.array([[parecido(s, nom[s], nombres.get(str(p), "")) for p in Fp] for s in S])
        J = np.array([[len(js[s] & porteam_ff[team][p]) / max(1, len(js[s] | porteam_ff[team][p])) for p in Fp] for s in S])
        r, c = linear_sum_assignment(-N)
        libres_s, usados = set(range(len(S))), set()
        for a, b in zip(r, c):
            if N[a, b] >= 0.72: mapa[(team, S[a])] = Fp[b]; como[(team, S[a])] = "nombre"; libres_s.discard(a); usados.add(b)
        if not solo_nombre and libres_s:
            ls = sorted(libres_s); lp = [b for b in range(len(Fp)) if b not in usados]
            if lp:
                Sc = J[np.ix_(ls, lp)] + 0.5 * N[np.ix_(ls, lp)]
                r2, c2 = linear_sum_assignment(-Sc)
                for a, b in zip(r2, c2):
                    if J[ls[a], lp[b]] >= 0.5 and len(js[S[ls[a]]]) >= 4: mapa[(team, S[ls[a]])] = Fp[lp[b]]; como[(team, S[ls[a]])] = "partidos"
    out = {}; cnt = defaultdict(int)
    for pid, (jl, jv, o) in JP.items():
        for side, (team, once) in enumerate(((o["local"], jl), (o["visitante"], jv))):
            ids = []
            for sl, _, _ in once:
                cnt[como.get((team, sl), "sin casar")] += 1
                if (team, sl) in mapa: ids.append(mapa[(team, sl)])
            out[(pid, side)] = ids
    return out, dict(cnt)


if __name__ == "__main__":
    df = model.load()
    Fall, _ = model.build_features(df)
    yall = Fall.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    for c in ["bH", "bD", "bA"]: Fall[c] = np.nan
    cols = model.OWN + model.MKT; okm = Fall.mH.notna().to_numpy()
    for s in ["2122", "2223", "2324", "2425", "2526", "2627"]:
        tr = okm & (Fall.season < s).to_numpy(); te = okm & (Fall.season == s).to_numpy()
        Fall.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(Fall[tr], cols), yall[tr]).predict(model.xmat(Fall[te], cols))
    F = Fall[Fall["div"].isin(["SP1", "SP2"])].reset_index(drop=True)
    import sb
    fo, fp = sb.onces_y_puntos(lambda: onces().drop(columns=["home", "away"]).to_dict("records"), lambda: puntos().to_dict("records"))
    o = onces(fo).drop_duplicates(["temporada", "home", "away"])
    F = F.merge(o[["temporada", "home", "away", "titulares_local", "titulares_visitante", "suplentes_local", "suplentes_visitante", "partido_id"]]
                .rename(columns={"temporada": "season", "titulares_local": "tl", "titulares_visitante": "tv", "suplentes_local": "sl", "suplentes_visitante": "sv"}),
                on=["season", "home", "away"], how="left")
    F["p_exp"] = 1 / (1 + 10 ** (-(F.elo * 100 + 60) / 400))
    P = pd.DataFrame(fp); P = P[(P.jugador_id > 0) & P.sofa.notna()]
    pm = defaultdict(dict)
    for r in P.itertuples(index=False): pm[r.partido_id][r.jugador_id] = r.sofa
    S = pasada(F, pm)

    # --- jornadaperfecta: casar partidos (temporada, local, visitante) y jugadores ---
    jp = json.load(gzip.open(sys.argv[1] if len(sys.argv) > 1 else CACHE + "jp_onces.json.gz", "rt")); nombres = json.load(open(CACHE + "ff_nombres.json"))
    def temp(f): a = int(f[:4]) - (int(f[5:7]) < 7); return "%02d%02d" % (a % 100, (a + 1) % 100)
    clave = defaultdict(dict)
    for x in fo: clave[(x["local"], x["visitante"])][x["temporada"]] = x
    JP = {}; sin = defaultdict(int)
    for i, v in jp.items():
        if not v.get("fecha_aprox") or not v["local"] or not v["visitante"]: sin["sin fecha o equipo"] += 1; continue
        l, vi = EQ.get(v["local"], v["local"]), EQ.get(v["visitante"], v["visitante"]); t = temp(v["fecha_aprox"])
        cand = clave.get((l, vi), {})
        dd = lambda x: abs((pd.Timestamp(x["fecha"]) - pd.Timestamp(v["fecha_aprox"])).days)
        x = min(cand.values(), key=dd) if cand else None
        if x is not None and dd(x) > 120: x = None
        if x is None: sin["%s|%s" % (v["local"], v["visitante"]) if (l, vi) not in clave else "temporada"] += 1; continue
        if len(v["once_local"]) < 10 or len(v["once_visitante"]) < 10: sin["once incompleto"] += 1; continue
        JP[x["partido_id"]] = (v["once_local"], v["once_visitante"], x)
    print("partidos de jornadaperfecta:", len(jp), "casados con onces reales:", len(JP))
    print("  sin casar:", sorted(sin.items(), key=lambda kv: -kv[1])[:25])

    rows = []
    for i, (a, b) in enumerate(S):
        for side, d in enumerate((a, b)):
            if d is None: continue
            for c in d["cand"]: rows.append((i, side, F.season[i]) + c)
    C0 = pd.DataFrame(rows, columns=["i", "side", "season", "p", "s1", "s2", "r8", "c1", "c2", "nota", "imp", "tit"])
    XC = ["s1", "s2", "r8", "c1", "c2"]; k = ["i", "side"]
    pid = F.partido_id.to_numpy()
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    rng = np.random.default_rng(0)
    def ic(d):
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
        return np.percentile(bs, 2.5), np.percentile(bs, 97.5)

    def aplica(Pb, x, w):
        L = np.log(Pb) + (x * w)[:, None] * T[None, :]; L -= L.max(1, keepdims=True); Q = np.exp(L); return Q / Q.sum(1, keepdims=True)
    def ajusta(Pb, x, yy, l2=1e-3):
        return minimize(lambda w: ll_each(aplica(Pb, x, w[0]), yy).mean() + l2 * w[0] ** 2, np.zeros(1), method="BFGS").x[0]

    for etiqueta, solo in (("nombre + coincidencia de partidos", False), ("SOLO NOMBRE", True)):
        print("\n================ casado de jugadores: %s ================" % etiqueta)
        prev, cnt = casa(JP, fo, nombres, solo); tot = sum(cnt.values())
        print("huecos del once previsto:", {a: "%.1f %%" % (100 * b / tot) for a, b in cnt.items()})
        C = C0.copy()
        jpset = {}
        for i in range(len(F)):
            for sd in (0, 1):
                ids = prev.get((pid[i], sd)) if pid[i] == pid[i] else None
                if ids is not None and len(ids) >= 9: jpset[(i, sd)] = set(ids)
        C["hay"] = [(a, b) in jpset for a, b in zip(C.i, C.side)]
        C["jp"] = [float(p in jpset.get((a, b), ())) for a, b, p in zip(C.i, C.side, C.p)]
        fuera = np.mean([len(v - set(C0.p[(C0.i == a) & (C0.side == b)])) for (a, b), v in list(jpset.items())[:400]])
        print("lados con once previsto de jp: %d; previstos que no estaban entre los candidatos (media por once, muestra): %.2f" % (len(jpset), fuera))
        seasons = sorted(C.season.unique()); C["prob"] = np.nan; C["mix"] = np.nan
        for s in seasons[1:]:
            tr, te = (C.season < s).to_numpy(), (C.season == s).to_numpy()
            C.loc[te, "prob"] = LogisticRegression(C=10, max_iter=500).fit(C.loc[tr, XC], C.loc[tr, "tit"]).predict_proba(C.loc[te, XC])[:, 1]
            trj = tr & C.hay.to_numpy()
            if trj.sum() > 5000:
                m = LogisticRegression(C=10, max_iter=500).fit(C.loc[trj, XC + ["jp"]], C.loc[trj, "tit"])
                C.loc[te, "mix"] = m.predict_proba(C.loc[te, XC + ["jp"]])[:, 1]
                print("  mezcla para %s: coeficientes %s (último = jp)" % (s, np.round(m.coef_[0], 2)))
        C = C[C.prob.notna()].copy()
        # ¿quién acierta mejor el once? (solo lados con jp)
        H = C[C.hay & C.mix.notna()]
        def ll(p, t): p = np.clip(p, 1e-6, 1 - 1e-6); return -(t * np.log(p) + (1 - t) * np.log(1 - p)).mean()
        a11 = lambda col: H.sort_values(col, ascending=False).groupby(k).head(11).tit.mean()
        print("  acierto de titulares (lados con jp, %d lados): jp %.1f %% de sus previstos salen | 11 más probables aprendida %.1f %% | mezcla %.1f %%"
              % (H.groupby(k).ngroups, 100 * H.tit[H.jp == 1].mean(), 100 * a11("prob"), 100 * a11("mix")))
        hh = H[H.jp == 1].groupby(k).tit.agg(["sum", "count"]); fal = (hh["count"] - hh["sum"]).clip(upper=4).value_counts(normalize=True).sort_index()
        print("  ¿ES PREVISIÓN O ES EL ONCE CONFIRMADO? fallos por once previsto (0,1,2,3,4+):", {int(a): "%.1f %%" % (100 * b) for a, b in fal.items()})
        print("  log loss de titularidad: aprendida %.4f | mezcla %.4f" % (ll(H.prob, H.tit), ll(H.mix, H.tit)))
        print("  por temporada, %% de previstos de jp que salen:", {s: round(100 * float(H.tit[(H.jp == 1) & (H.season == s)].mean()), 1) for s in sorted(H.season.unique())})

        def variables(col):
            c = C[C[col].notna()].copy()
            c["w"] = c[col] / c.groupby(k)[col].transform("sum").replace(0, np.nan)
            g = c.assign(wn=c.w * c.nota, wi=c.w * c.imp * 11).groupby(k)[["wn", "wi"]].sum(min_count=1)
            a = np.full(len(F), np.nan); b = np.full(len(F), np.nan)
            for i, (sa, sb_) in enumerate(S):
                if sa is None or sb_ is None or (i, 0) not in g.index or (i, 1) not in g.index: continue
                a[i] = g.wn[(i, 0)] - g.wn[(i, 1)]
                b[i] = (sa["hab_imp"] - g.wi[(i, 0)]) - (sb_["hab_imp"] - g.wi[(i, 1)])
            return a, b
        V = {"prod": variables("prob")}
        C["jpp"] = np.where(C.hay, C.jp, np.nan); V["jp"] = variables("jpp")
        C["mixp"] = np.where(C.hay, C.mix, np.nan); V["mix"] = variables("mixp")
        hay2 = np.array([(i, 0) in jpset and (i, 1) in jpset for i in range(len(F))])
        base_ok = F.bH.notna().to_numpy() & ~np.isnan(V["prod"][0])
        com = base_ok & hay2 & ~np.isnan(V["jp"][0]) & ~np.isnan(V["mix"][0])
        seas = sorted(F.season[com].unique())
        print("  partidos con todo: %d, temporadas %s" % (com.sum(), {s: int((com & (F.season == s).to_numpy()).sum()) for s in seas}))
        Pb = F[["bH", "bD", "bA"]].to_numpy(float)

        def corre(nombre, ok_tr, test):
            a, b = V[nombre]; Q = Pb.copy(); ws = []
            for s in test:
                tr, te = ok_tr & (F.season < s).to_numpy(), com & (F.season == s).to_numpy()
                x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); x = x / (x[tr].std() + 1e-9)
                w = ajusta(Pb[tr], x[tr], y[tr]); ws.append(w); Q[te] = aplica(Pb[te], x[te], w)
            return Q, ws

        test = seas[1:]   # la primera temporada con jp solo sirve para aprender
        te_all = com & F.season.isin(test).to_numpy(); Y = y[te_all]; lb = ll_each(Pb[te_all], Y)
        print("  prueba en %s, n=%d. Final sin índice: %.2f %% / %.5f" % (test, len(Y), 100 * (Pb[te_all].argmax(1) == Y).mean(), lb.mean()))
        Qp, wp = corre("prod", base_ok, test); lp = ll_each(Qp[te_all], Y); lo, hi = ic(lb - lp)
        print("  índice de producción (peso aprendido como en producción): %.2f %% / %.5f  mejora sobre el final %+.5f (IC95 %+.5f a %+.5f) pesos %s"
              % (100 * (Qp[te_all].argmax(1) == Y).mean(), lp.mean(), (lb - lp).mean(), lo, hi, " ".join("%+.3f" % w for w in wp)))
        for nombre in ("jp", "mix"):
            Q, ws = corre(nombre, com, test); l = ll_each(Q[te_all], Y); lo, hi = ic(lp - l); lo2, hi2 = ic(lb - l)
            por = {s: round(float((lp[(F.season[te_all] == s).to_numpy()] - l[(F.season[te_all] == s).to_numpy()]).mean()), 5) for s in test}
            lig = {lg: round(float((lp[(F["div"][te_all] == lg).to_numpy()] - l[(F["div"][te_all] == lg).to_numpy()]).mean()), 5) for lg in ("SP1", "SP2")}
            print("  índice con titularidad «%s»: %.2f %% / %.5f  sobre el final %+.5f (IC95 %+.5f a %+.5f) | FRENTE A PRODUCCIÓN %+.5f (IC95 %+.5f a %+.5f) | pesos %s | por temp %s | por liga %s"
                  % (nombre, 100 * (Q[te_all].argmax(1) == Y).mean(), l.mean(), (lb - l).mean(), lo2, hi2, (lp - l).mean(), lo, hi,
                     " ".join("%+.3f" % w for w in ws), por, lig))
            # mismo peso que producción (sin reaprender): aísla el efecto de cambiar solo la titularidad
            a, b = V[nombre]; Q2 = Pb.copy()
            for s, w in zip(test, wp):
                tr, te = com & (F.season < s).to_numpy(), com & (F.season == s).to_numpy()
                x = a / (a[tr].std() + 1e-9) - b / (b[tr].std() + 1e-9); x = x / (x[tr].std() + 1e-9); Q2[te] = aplica(Pb[te], x[te], w)
            l2 = ll_each(Q2[te_all], Y); lo, hi = ic(lp - l2)
            print("      con el peso de producción: %.2f %% / %.5f  frente a producción %+.5f (IC95 %+.5f a %+.5f)" % (100 * (Q2[te_all].argmax(1) == Y).mean(), l2.mean(), (lp - l2).mean(), lo, hi))
