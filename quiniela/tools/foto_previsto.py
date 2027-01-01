"""¿Quién acierta mejor el once: la probabilidad de titularidad APRENDIDA del histórico (la que
usa el índice de «quién juega» en producción) o la de la FOTO de fútbol fantasy
(futbolfantasy.com, tabla quiniela_alineaciones)?  (01-01-2027, rutina id 72)

El índice no se puede validar contra el 1X2 con las fotos hasta tener 8-10 jornadas, pero
«quién sale de titular» sí se puede medir con UNA sola jornada: son unos 900 jugadores.
Este script se lanza en cada pasada, DESPUÉS de build.py (lee `.cache/quienjuega_prox.pkl`):

 1. Guarda en `quiniela_previsto` la probabilidad aprendida de cada jugador para los partidos
    aún no jugados (una fila por partido; se pisa mientras no se juegue, porque después del
    partido el histórico ya lo incluye y la previsión «de antes» se perdería).
 2. Descriptivo de la próxima jornada: cuánto se parecen las dos probabilidades y cuánto
    movería el índice y el 1 usar la de la foto.
 3. Evaluación, cuando el once real ya está en `quiniela_onces`: log loss, Brier y aciertos
    del once (los 11 más probables) de la aprendida, de la primera foto y de la última foto
    ANTERIOR al día del partido (corte prudente: las fotos del mismo día no se usan porque
    no guardamos la hora exacta del partido y la web enseña el once real al empezar).
Solo escribe por la API de gestión. No toca el modelo."""
import os, json, pickle, sys
import numpy as np
import sb
from quienjuega import PROX, aplica

DDL = """create table if not exists public.quiniela_previsto (
  partido_id integer primary key, partido text, local text, visitante text,
  actualizado_at timestamptz default now(), previsto jsonb);
alter table public.quiniela_previsto enable row level security;
do $$ begin if not exists (select 1 from pg_policies where tablename='quiniela_previsto' and policyname='allow anon read')
 then create policy "allow anon read" on public.quiniela_previsto for select to anon using (true); end if; end $$;"""


def lados(jug):
    """foto -> {lado: {id: prob 0..1}} (sin probabilidad = 0)."""
    out = {"local": {}, "visitante": {}}
    for j in jug:
        if j.get("lado") in out and j.get("id"):
            out[j["lado"]][int(j["id"])] = max(0.0, float(j.get("prob") or 0)) / 100.0
    return out


def medidas(p, y):
    """p, y: arrays por jugador de un lado. Devuelve (log loss medio, Brier medio, aciertos del once)."""
    q = np.clip(p, 0.02, 0.98)
    ll = -(y * np.log(q) + (1 - y) * np.log(1 - q)).mean()
    top = np.argsort(-p, kind="stable")[:11]
    return float(ll), float(((p - y) ** 2).mean()), int(y[top].sum())


def evalua(casos):
    """casos: [(nombre, {id: prob aprendida}, {id: prob foto primera}, {id: prob foto última}, set titulares reales)]"""
    acc = {k: [] for k in ("aprendida", "primera foto", "última foto", "mezcla 50/50")}
    for _, ap, f1, f2, real in casos:
        ids = sorted(set(ap) | set(f1) | set(f2) | set(real))
        y = np.array([float(i in real) for i in ids])
        v = {"aprendida": np.array([ap.get(i, 0.0) for i in ids]), "primera foto": np.array([f1.get(i, 0.0) for i in ids]),
             "última foto": np.array([f2.get(i, 0.0) for i in ids])}
        v["mezcla 50/50"] = (v["aprendida"] + v["última foto"]) / 2
        for k in acc: acc[k].append(medidas(v[k], y))
    return {k: (float(np.mean([a[0] for a in r])), float(np.mean([a[1] for a in r])), float(np.mean([a[2] for a in r])), len(r)) for k, r in acc.items() if r}


def indice(det_par, probs, info):
    """índice de producción con otras probabilidades: probs = [{id: prob} local, {id: prob} visitante]."""
    v = []
    for det, pr in zip(det_par, probs):
        nota = {j[0]: j[2] for j in det["jug"]}; imp = {j[0]: j[3] for j in det["jug"]}
        ids = [i for i, q in pr.items() if q > 0]
        w = np.array([pr[i] for i in ids]); w = w / w.sum()
        n_ = float((w * np.array([nota.get(i, 0.0) for i in ids])).sum())
        i_ = float(11 * (w * np.array([imp.get(i, 0.0) for i in ids])).sum())
        v.append((n_, det["hab_imp"] - i_))
    return ((v[0][0] - v[1][0]) / info["sn"] - (v[0][1] - v[1][1]) / info["si"]) / info["sd"]


def main():
    res, info = pickle.load(open(PROX, "rb"))
    sb.sql(DDL)
    jugados = {r["partido_id"]: r for r in sb.sql(
        "select partido_id, fecha, titulares_local, titulares_visitante from quiniela_onces where fecha >= '2026-12-29'")}
    ult = sb.sql("select distinct on (partido) partido, capturado_at, jugadores from quiniela_alineaciones order by partido, capturado_at desc")
    pend = [r for r in ult if int(r["partido"].split("-")[0]) not in jugados]

    # ---- 1 y 2: partidos sin jugar ----
    filas = []; comp = []
    for r in pend:
        L = lados(r["jugadores"]); mejor = None
        for par, q in res.items():   # el partido se reconoce por los jugadores, no por el nombre
            a = {j[0] for j in q["det"][0]["jug"]}; b = {j[0] for j in q["det"][1]["jug"]}
            s = len(a & set(L["local"])) + len(b & set(L["visitante"]))
            if mejor is None or s > mejor[0]: mejor = (s, par, q)
        if mejor is None or mejor[0] < 16: continue
        _, par, q = mejor
        ap = [{j[0]: j[1] for j in d["jug"]} for d in q["det"]]
        filas.append((int(r["partido"].split("-")[0]), r["partido"], par[0], par[1], {"local": ap[0], "visitante": ap[1]}))
        fo = [L["local"], L["visitante"]]
        cor = []; comun = []; dif = []
        for a, f in zip(ap, fo):
            ids = sorted(set(a) | set(f))
            x = np.array([a.get(i, 0.0) for i in ids]); y = np.array([f.get(i, 0.0) for i in ids])
            cor.append(np.corrcoef(x, y)[0, 1]); dif.append(np.abs(x - y).mean())
            comun.append(len(set(np.array(ids)[np.argsort(-x, kind="stable")[:11]]) & set(np.array(ids)[np.argsort(-y, kind="stable")[:11]])))
        z1 = indice(q["det"], fo, info)
        comp.append((par, q["z"], z1, q["peso"], np.mean(cor), np.mean(comun), np.mean(dif)))
    for pid, slug, h, a, prev in filas:
        body = json.dumps(prev)
        assert "$j$" not in body and "'" not in (slug + h + a)
        sb.sql("insert into public.quiniela_previsto (partido_id, partido, local, visitante, previsto) values (%d, '%s', '%s', '%s', $j$%s$j$::jsonb) "
               "on conflict (partido_id) do update set previsto = excluded.previsto, actualizado_at = now()" % (pid, slug, h, a, body))
    print("previsión aprendida guardada en quiniela_previsto: %d partidos sin jugar (de %d con foto)" % (len(filas), len(pend)))
    if comp:
        print("\nPróxima jornada: probabilidad aprendida frente a la última foto de futbolfantasy")
        print("%-28s %8s %8s %7s %6s %6s" % ("partido", "índ.prod", "índ.foto", "Δ 1 pp", "corr", "11 com"))
        dp = []
        for par, z0, z1, w, cor, com, dif in sorted(comp, key=lambda c: -abs(c[2] - c[1])):
            base = np.array([[0.45, 0.27, 0.28]])   # partido tipo: solo para traducir el índice a puntos del 1
            d1 = 100 * (aplica(base, np.array([z1]), np.array([w]))[0][0] - aplica(base, np.array([z0]), np.array([w]))[0][0]); dp.append(abs(d1))
            print("%-28s %8.2f %8.2f %+7.2f %6.2f %6.1f" % ((par[0] + "-" + par[1])[:28], z0, z1, d1, cor, com))
        z0 = np.array([c[1] for c in comp]); z1 = np.array([c[2] for c in comp])
        print("partidos %d · correlación entre los dos índices %.3f · |Δ índice| medio %.2f · |Δ 1| medio %.2f pp, máximo %.2f pp"
              % (len(comp), np.corrcoef(z0, z1)[0, 1], np.abs(z1 - z0).mean(), np.mean(dp), np.max(dp)))
        print("por jugador: correlación media %.3f · jugadores comunes en los dos onces más probables %.1f de 11 · diferencia media %.3f"
              % (np.mean([c[4] for c in comp]), np.mean([c[5] for c in comp]), np.mean([c[6] for c in comp])))

    # ---- 3: partidos ya jugados con previsión guardada ----
    prev = {r["partido_id"]: r for r in sb.sql("select partido_id, partido, previsto from quiniela_previsto")}
    ya = [p for p in prev if p in jugados]
    casos = []
    for pid in ya:
        f = str(jugados[pid]["fecha"])[:10]
        fotos = sb.sql("(select capturado_at, jugadores from quiniela_alineaciones where partido = '%s' and capturado_at < '%s' order by capturado_at asc limit 1) "
                       "union all (select capturado_at, jugadores from quiniela_alineaciones where partido = '%s' and capturado_at < '%s' order by capturado_at desc limit 1)"
                       % (prev[pid]["partido"], f, prev[pid]["partido"], f))
        if len(fotos) < 2: continue
        F1, F2 = lados(fotos[0]["jugadores"]), lados(fotos[1]["jugadores"])
        for lado, col in (("local", "titulares_local"), ("visitante", "titulares_visitante")):
            real = set(jugados[pid][col] or [])
            if len(real) != 11: continue
            ap = {int(k): v for k, v in prev[pid]["previsto"][lado].items()}
            casos.append((prev[pid]["partido"] + " " + lado, ap, F1[lado], F2[lado], real))
    print("\nEvaluación con onces reales: %d equipos-partido" % len(casos))
    if casos:
        for k, (ll, br, ac, n) in evalua(casos).items():
            print("  %-13s log loss %.4f · Brier %.4f · aciertos del once %.2f de 11" % (k, ll, br, ac))
        a = np.array([medidas(np.array([c[1].get(i, 0.0) for i in sorted(set(c[1]) | set(c[2]) | set(c[3]) | c[4])]),
                              np.array([float(i in c[4]) for i in sorted(set(c[1]) | set(c[2]) | set(c[3]) | c[4])]))[0] for c in casos])
        b = np.array([medidas(np.array([c[3].get(i, 0.0) for i in sorted(set(c[1]) | set(c[2]) | set(c[3]) | c[4])]),
                              np.array([float(i in c[4]) for i in sorted(set(c[1]) | set(c[2]) | set(c[3]) | c[4])]))[0] for c in casos])
        d = a - b; rng = np.random.default_rng(3)
        bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(4000)]
        print("  ganancia de la última foto sobre la aprendida (log loss): %+.4f (IC95 %+.4f a %+.4f)" % (d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5)))
    else:
        print("  (todavía no se ha jugado ningún partido con previsión guardada)")


if __name__ == "__main__":
    main()
