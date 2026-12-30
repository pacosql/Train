"""Baja los ONCES PROBABLES de la previa de futbolfantasy.com de los partidos antiguos de
los que la web no guarda el once real (Segunda 2021-22, 2022-23 y parte de 2023-24): la
página se quedó en «Previa y posibles alineaciones» con los 22 titulares previstos, sin
probabilidad por jugador. Es el único histórico de alineaciones probables que existe.
Los guarda en la tabla quiniela_previas. Uso: python3 previas.py 2022 2023 2024"""
import re, sys
from concurrent.futures import ThreadPoolExecutor
from alineaciones import parse_match
from onces import get, sql, lit, MESES


def parse(html, pid, slug):
    t = re.search(r"<title>\s*(.+?) - (.+?)\. Previa y posibles alineaciones - (LaLiga(?: 2| Hypermotion| SmartBank)?) (\d{4})/(\d{2}) ", html)
    if not t:
        return None
    d = re.search(r"(\d{1,2}) de (\w+) del (\d{4}) a las", html)
    fecha = "%s-%02d-%02d" % (d.group(3), MESES[d.group(2).lower()], int(d.group(1))) if d and d.group(2).lower() in MESES else None
    pl = parse_match(html)
    side = lambda lado: [p["id"] for p in pl if p["lado"] == lado and p["once"] == "titular"]
    tl, tv = side("local"), side("visitante")
    if len(tl) != 11 or len(tv) != 11:
        return None
    return {"partido_id": pid, "liga": "laliga" if t.group(3) == "LaLiga" else "laliga2",
            "temporada": t.group(4)[2:] + t.group(5), "slug": slug, "fecha": fecha,
            "local": t.group(1).strip(), "visitante": t.group(2).strip(),
            "titulares_local": tl, "titulares_visitante": tv}


def main():
    sql("create table if not exists public.quiniela_previas (partido_id integer primary key, liga text, temporada text, slug text, fecha date, "
        "local text, visitante text, titulares_local integer[], titulares_visitante integer[], creado_at timestamptz default now()); "
        "alter table public.quiniela_previas enable row level security; "
        "do $$ begin create policy \"allow anon read\" on public.quiniela_previas for select to anon using (true); exception when duplicate_object then null; end $$;")
    hechos = {r["partido_id"] for r in sql("select partido_id from quiniela_onces union select partido_id from quiniela_previas")}
    links = {}
    for y in sys.argv[1:]:
        for liga in ("laliga", "laliga2"):
            c = {int(i): s for i, s in re.findall(r"/partidos/(\d+)-([a-z0-9-]+)", get("https://www.futbolfantasy.com/%s/calendario/%s" % (liga, y)))}
            # el calendario enlaza también la jornada en curso de otras ligas: fuera los ids muy alejados
            med = sorted(c)[len(c) // 2]
            links.update({i: s for i, s in c.items() if abs(i - med) < 2500})
    todo = sorted(i for i in links if i not in hechos)
    print("enlaces", len(links), "por bajar", len(todo), flush=True)

    def one(i):
        try:
            return parse(get("https://www.futbolfantasy.com/partidos/%d-%s" % (i, links[i])), i, "%d-%s" % (i, links[i]))
        except Exception as e:
            print("fallo", i, e); return None

    n = 0
    with ThreadPoolExecutor(4) as ex:
        for k in range(0, len(todo), 80):
            rows = [r for r in ex.map(one, todo[k:k + 80]) if r]
            if rows:
                cols = list(rows[0])
                sql("insert into quiniela_previas (%s) values %s on conflict (partido_id) do nothing"
                    % (",".join(cols), ",".join("(" + ",".join(lit(r[c]) for c in cols) + ")" for r in rows)))
                n += len(rows)
            print(k + 80, "vistos,", n, "guardados", flush=True)


if __name__ == "__main__":
    main()
