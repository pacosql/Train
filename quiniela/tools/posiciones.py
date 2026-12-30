"""Guarda en quiniela_posiciones la posición (Portero, Defensa, Mediocampista, Delantero)
de cada jugador que ha sido titular en algún partido de quiniela_onces. La posición sale
de la tabla de estadísticas de las páginas de partido de futbolfantasy.com. Para no bajar
las ~3.600 páginas (2 MB cada una) elige en cada paso el partido con más titulares aún sin
posición, hasta que ninguna página aporta al menos MIN jugadores nuevos.
Necesita SUPABASE_ACCESS_TOKEN. Uso: python3 posiciones.py [MIN=1]"""
import re, sys, time
from onces import get, sql

POS = {"Portero", "Defensa", "Mediocampista", "Delantero"}


def parse_pos(html):
    out = {}
    for m in re.finditer(r'<td class="name"\s+data-posicion-[a-z0-9-]+="([^"]*)"(.*?)</td>', html, re.S):
        i = re.search(r"jugadores/ficha/(\d+)\.", m.group(2)) or re.search(r'/jugadores/[^"]*?(\d+)"', m.group(2))
        p = m.group(1).strip()
        if i and p in POS:
            out[int(i.group(1))] = p
    return out


def main():
    mn = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    sql("create table if not exists public.quiniela_posiciones (jugador_id int primary key, posicion text not null); "
        "alter table public.quiniela_posiciones enable row level security; "
        "do $$ begin create policy \"allow anon read\" on public.quiniela_posiciones for select to anon using (true); exception when duplicate_object then null; end $$;")
    pos = {r["jugador_id"]: r["posicion"] for r in sql("select jugador_id, posicion from quiniela_posiciones")}
    ms = sql("select partido_id, slug, titulares_local || titulares_visitante as t from quiniela_onces")
    falta = {m["partido_id"]: set(m["t"]) - set(pos) for m in ms}
    slug = {m["partido_id"]: m["slug"] for m in ms}
    print("jugadores titulares:", len(set().union(*[set(m["t"]) for m in ms])), "con posición:", len(pos))
    n = 0; nuevos = {}
    while True:
        pid = max(falta, key=lambda k: len(falta[k]))
        if len(falta[pid]) < mn:
            break
        try:
            got = parse_pos(get("https://www.futbolfantasy.com/partidos/" + slug[pid]))
        except Exception as e:
            print("fallo", pid, e); got = {}
        falta.pop(pid)
        add = {k: v for k, v in got.items() if k not in pos}
        pos.update(add); nuevos.update(add)
        for k in falta:
            falta[k] -= set(add)
        n += 1
        if len(nuevos) >= 200 or (n % 20 == 0 and nuevos):
            sql("insert into quiniela_posiciones (jugador_id, posicion) values %s on conflict do nothing"
                % ",".join("(%d,'%s')" % kv for kv in nuevos.items()))
            nuevos = {}
        if n % 20 == 0:
            print(n, "páginas,", len(pos), "con posición, quedan", len(set().union(*falta.values())), flush=True)
        time.sleep(1)
    if nuevos:
        sql("insert into quiniela_posiciones (jugador_id, posicion) values %s on conflict do nothing"
            % ",".join("(%d,'%s')" % kv for kv in nuevos.items()))
    print("fin:", n, "páginas,", len(pos), "con posición, sin posición", len(set().union(*falta.values())) if falta else 0)


if __name__ == "__main__":
    main()
