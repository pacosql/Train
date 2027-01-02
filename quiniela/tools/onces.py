"""Baja los onces reales (quién fue titular) de los partidos ya jugados de Primera y
Segunda desde futbolfantasy.com y los guarda en la tabla quiniela_onces. Solo baja los
partidos que aún no están en la tabla. Necesita SUPABASE_ACCESS_TOKEN en el entorno.
Uso: python3 onces.py [año_calendario ...]   (sin argumentos: temporada en curso)
El año del calendario es el de final de temporada: 2025 = temporada 2024/25."""
import gzip, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from alineaciones import parse_match, UA

API = "https://api.supabase.com/v1/projects/dzlhsdpgyxnjwudmrnul/database/query"
MESES = {m: i + 1 for i, m in enumerate("enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split())}
LIGAS = {"laliga": "LaLiga", "laliga2": "LaLiga 2"}


def get(url):
    req = urllib.request.Request(url, headers={**UA, "Accept-Encoding": "gzip"})
    r = urllib.request.urlopen(req, timeout=60)
    b = r.read()
    if r.headers.get("Content-Encoding") == "gzip":
        b = gzip.decompress(b)
    return b.decode("utf-8", "replace")


def sql(q):
    req = urllib.request.Request(API, data=json.dumps({"query": q}).encode(), method="POST",
                                 headers={"Authorization": "Bearer " + os.environ["SUPABASE_ACCESS_TOKEN"],
                                          "Content-Type": "application/json", "User-Agent": "curl/8"})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())


def parse(html, pid, slug):
    t = re.search(r"<title>\s*(.+?) (\d+)-(\d+) (.+?) - (LaLiga(?: 2| Hypermotion| SmartBank)?) (\d{4})/(\d{2}) ", html)
    if not t:
        return None  # sin jugar o de otra competición
    d = re.search(r"(\d{1,2}) de (\w+) del (\d{4}) a las", html)
    fecha = "%s-%02d-%02d" % (d.group(3), MESES[d.group(2).lower()], int(d.group(1))) if d and d.group(2).lower() in MESES else None
    pl = parse_match(html)
    side = lambda lado, once: [p["id"] for p in pl if p["lado"] == lado and p["once"] == once]
    tl, tv = side("local", "titular"), side("visitante", "titular")
    if len(tl) != 11 or len(tv) != 11:
        return None
    return {"partido_id": pid, "liga": "laliga" if t.group(5) == "LaLiga" else "laliga2",
            "temporada": t.group(6)[2:] + t.group(7), "slug": slug, "fecha": fecha,
            "local": t.group(1).strip(), "visitante": t.group(4).strip(),
            "goles_local": int(t.group(2)), "goles_visitante": int(t.group(3)),
            "titulares_local": tl, "titulares_visitante": tv,
            "suplentes_local": side("local", "suplente"), "suplentes_visitante": side("visitante", "suplente")}


def lit(v):
    if v is None:
        return "null"
    if isinstance(v, list):
        return "'{" + ",".join(map(str, v)) + "}'"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def guardar(rows):
    cols = list(rows[0])
    vals = ",".join("(" + ",".join(lit(r[c]) for c in cols) + ")" for r in rows)
    sql("insert into quiniela_onces (%s) values %s on conflict (partido_id) do nothing" % (",".join(cols), vals))


def main():
    years = sys.argv[1:] or [""]
    hechos = {r["partido_id"] for r in sql("select partido_id from quiniela_onces")}
    links = {}
    for liga in LIGAS:
        cals = {y: {int(i): s for i, s in re.findall(r"/partidos/(\d+)-([a-z0-9-]+)", get("https://www.futbolfantasy.com/%s/calendario%s" % (liga, "/" + y if y else "")))} for y in years}
        for y, c in cals.items():
            links.update(c)
    # páginas ya vistas sin once (partido sin jugar o sin datos): se vuelven a mirar una vez al día, no cada hora
    sql("create table if not exists public.quiniela_onces_vistas (partido_id int primary key, visto_at timestamptz not null default now()); "
        "alter table public.quiniela_onces_vistas enable row level security;")
    recientes = {r["partido_id"] for r in sql("select partido_id from quiniela_onces_vistas where visto_at > now() - interval '20 hours'")}
    # los de la jornada en curso (con foto de alineaciones estos días) se miran en cada pasada: su once real
    # hace falta cuanto antes para medir las fotos
    encurso = {r["partido_id"] for r in sql("select distinct split_part(partido, '-', 1)::int as partido_id from quiniela_alineaciones "
                                            "where capturado_at > now() - interval '6 days'")}
    recientes -= encurso
    todo = sorted(i for i in links if i not in hechos and i not in recientes)
    print("enlaces", len(links), "por bajar", len(todo), "(vistas hoy sin once: %d)" % len(recientes))

    def one(i):
        try:
            return parse(get("https://www.futbolfantasy.com/partidos/%d-%s" % (i, links[i])), i, "%d-%s" % (i, links[i]))
        except Exception as e:
            print("fallo", i, e)
            return None

    n = 0
    with ThreadPoolExecutor(4) as ex:
        for k in range(0, len(todo), 80):
            res = list(ex.map(one, todo[k:k + 80]))
            rows = [r for r in res if r]
            vacias = [i for i, r in zip(todo[k:k + 80], res) if not r]
            if vacias:
                sql("insert into quiniela_onces_vistas (partido_id) values %s on conflict (partido_id) do update set visto_at = now()"
                    % ",".join("(%d)" % i for i in vacias))
            if rows:
                guardar(rows)
                n += len(rows)
            print(k + 80, "vistos,", n, "guardados", flush=True)


if __name__ == "__main__":
    main()
