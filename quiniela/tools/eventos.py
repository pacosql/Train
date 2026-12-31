"""Guarda en quiniela_eventos lo que hizo cada jugador en cada partido de quiniela_onces:
eventos (goles, asistencias, tarjetas, penaltis...; texto con los rótulos de la web
separados por «|») y minutos jugados cuando la página los trae. Sale de la tabla de
estadísticas de la página de cada partido en futbolfantasy.com. Solo baja los partidos
que aún no están en la tabla (como mucho un partido por segundo). Necesita
SUPABASE_ACCESS_TOKEN.
Uso: python3 eventos.py [máximo de páginas]"""
import re, sys, time
from concurrent.futures import ThreadPoolExecutor
from onces import get, sql


def parse_eventos(html):
    out = {}
    for ch in html.split('<tr class="plegado')[1:]:
        i = re.search(r"jugadores/ficha/(\d+)\.", ch)
        if not i or 'class="name"' not in ch or int(i.group(1)) in out:
            continue  # la tabla sale dos veces en la página: vale la primera
        cab = ch.split('<tr class="desglose"')[0]
        ev = re.search(r'<td class="events">(.*?)</td>', cab, re.S)
        evs = re.findall(r'data-tooltip="([^"]+)"', ev.group(1)) if ev else []
        m = re.search(r"(\d+)\s+Minutos jugados", ch)
        out[int(i.group(1))] = {"ev": "|".join(evs) or None, "min": int(m.group(1)) if m else None}
    return out


def main():
    mx = int(sys.argv[1]) if len(sys.argv) > 1 else 10 ** 9
    sql("create table if not exists public.quiniela_eventos (partido_id int not null, jugador_id int not null, "
        "ev text, minutos smallint, primary key (partido_id, jugador_id)); "
        "alter table public.quiniela_eventos enable row level security; "
        "do $$ begin create policy \"allow anon read\" on public.quiniela_eventos for select to anon using (true); exception when duplicate_object then null; end $$;")
    hechos = {r["partido_id"] for r in sql("select distinct partido_id from quiniela_eventos")}
    todo = [m for m in sql("select partido_id, slug from quiniela_onces order by partido_id desc") if m["partido_id"] not in hechos][:mx]
    print("por bajar", len(todo), flush=True)

    def one(m):
        for k in range(3):
            try:
                return m["partido_id"], parse_eventos(get("https://www.futbolfantasy.com/partidos/" + m["slug"]))
            except Exception as e:
                err = e; time.sleep(5)
        print("fallo", m["slug"], err, flush=True)
        return m["partido_id"], None

    n = vac = 0
    with ThreadPoolExecutor(3) as ex:
        for k in range(0, len(todo), 30):
            t0 = time.time()
            rows = []
            for pid, got in ex.map(one, todo[k:k + 30]):
                if got is None:
                    continue
                if not got:  # página sin tabla: fila centinela para no volver a bajarla
                    vac += 1; got = {0: {"ev": None, "min": None}}
                n += 1
                for j, d in got.items():
                    rows.append("(%d,%d,%s,%s)" % (pid, j, "null" if not d["ev"] else "'" + d["ev"].replace("'", "''") + "'",
                                                   "null" if d["min"] is None else d["min"]))
            if rows:
                sql("insert into quiniela_eventos (partido_id, jugador_id, ev, minutos) values %s on conflict do nothing" % ",".join(rows))
            print(k + 30, "páginas,", n, "guardadas,", vac, "sin tabla", flush=True)
            time.sleep(max(0, 30 - (time.time() - t0)))
    print("fin:", n, "partidos,", vac, "sin tabla")


if __name__ == "__main__":
    main()
