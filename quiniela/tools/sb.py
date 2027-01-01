"""Lectura de Supabase que no depende de la API REST.
Desde el 31-12-2026 la REST del proyecto compartido responde 402 (cuota de tráfico agotada).
La API de gestión ($SUPABASE_ACCESS_TOKEN, solo en el entorno de Claude Code) sigue viva.
Además guarda onces y notas en la carpeta compartida del proyecto para no volver a bajarlos
(12 MB) en cada pasada horaria: solo se bajan de nuevo cuando hay partidos nuevos."""
import os, json, gzip, urllib.request

API = "https://api.supabase.com/v1/projects/dzlhsdpgyxnjwudmrnul/database/query"
COMPARTIDA = "/mnt/project-files/quiniela/cache/"


def sql(q):
    tok = os.environ.get("SUPABASE_ACCESS_TOKEN")
    if not tok:
        raise RuntimeError("sin SUPABASE_ACCESS_TOKEN")
    req = urllib.request.Request(API, data=json.dumps({"query": q}).encode(), method="POST",
                                 headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json", "User-Agent": "curl/8"})
    return json.loads(urllib.request.urlopen(req, timeout=120).read())


def onces_y_puntos(baja_onces, baja_puntos):
    """Devuelve (filas de quiniela_onces, filas de quiniela_puntos) como listas de dicts.
    Usa la copia compartida si tiene los mismos partidos que la base; si no, baja (REST y,
    si falla, API de gestión) y la renueva."""
    f = os.path.join(COMPARTIDA, "onces_puntos.json.gz")
    n = None
    try:
        r = sql("select (select count(*) from quiniela_onces) o, (select count(*) from quiniela_puntos) p")[0]
        n = [r["o"], r["p"]]
    except Exception as e:
        print("aviso: no se pudo contar onces/puntos:", e)
    if os.path.exists(f):
        try:
            d = json.load(gzip.open(f, "rt"))
            if n is None or d["n"] == n:
                return d["onces"], d["puntos"]
        except Exception as e:
            print("aviso: copia compartida ilegible:", e)
    try:
        o, p = baja_onces(), baja_puntos()
    except Exception as e:
        print("aviso: REST no responde (%s); bajo por la API de gestión" % e)
        o = sql("select * from quiniela_onces order by partido_id")
        p, last = [], (0, -1)
        while True:
            r = sql("select partido_id, jugador_id, sofa, rpg, picas, marca from quiniela_puntos "
                    "where (partido_id, jugador_id) > (%d, %d) order by partido_id, jugador_id limit 20000" % last)
            p += r
            if len(r) < 20000: break
            last = (r[-1]["partido_id"], r[-1]["jugador_id"])
    try:
        os.makedirs(COMPARTIDA, exist_ok=True)
        json.dump({"n": [len(o), len(p)], "onces": o, "puntos": p}, gzip.open(f, "wt"))
    except Exception as e:
        print("aviso: no se pudo guardar la copia compartida:", e)
    return o, p
