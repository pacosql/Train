"""Guarda en quiniela_mercado el valor de mercado diario de cada jugador en LaLiga Fantasy
(solo Primera) y sus lesiones con fecha, de la página de analítica de futbolfantasy.com
(`/analytics/laliga-fantasy/mercado/detalle/<id>`). Cada página trae la temporada en curso
y la anterior, día a día desde el 1 de julio. El valor lo mueve la gente que ficha y vende
en el juego: reacciona en horas a lesiones, suplencias y rachas.
Jugadores: los que salen en quiniela_onces de Primera en las dos últimas temporadas.
Como mucho ~3 páginas por segundo. Necesita SUPABASE_ACCESS_TOKEN.
Uso: python3 mercado.py [máximo de jugadores]"""
import json, re, sys, time
from concurrent.futures import ThreadPoolExecutor
from onces import get, sql

URL = "https://www.futbolfantasy.com/analytics/laliga-fantasy/mercado/detalle/%d"


def parse_mercado(html):
    """Devuelve (actual, anterior, lesiones): dos dicts {"dd/mm": valor} y una lista de
    [temporada_anterior(bool), texto]."""
    act = {d: int(v) for d, v in re.findall(r'player_chartjs\.push\(\{date:\s*"(\d\d/\d\d)",\s*value:\s*(\d+)\}\)', html)}
    m = re.search(r"player_chartjs_prev = (\[.*?\]);", html, re.S)
    ant = {}
    if m:
        ant = {r["date"]: int(r["value"]) for r in json.loads(m.group(1)) if r.get("value")}
    les = [[a == "true", t] for a, t in
           re.findall(r'\(days == -1 && (true|false)\)\)(?:(?!days == -1).)*?alert\("([^"]+)"\)', html, re.S)]
    return act, ant, les


def main():
    mx = int(sys.argv[1]) if len(sys.argv) > 1 else 10 ** 9
    sql("create table if not exists public.quiniela_mercado (jugador_id int not null, temporada text not null, "
        "valores jsonb not null, lesiones jsonb, actualizado_at timestamptz default now(), primary key (jugador_id, temporada)); "
        "alter table public.quiniela_mercado enable row level security; "
        "do $$ begin create policy \"allow anon read\" on public.quiniela_mercado for select to anon using (true); exception when duplicate_object then null; end $$;")
    ts = sorted({r["temporada"] for r in sql("select distinct temporada from quiniela_onces where liga = 'laliga'")})[-2:]
    ids = [r["j"] for r in sql(
        "select distinct j from (select unnest(titulares_local || titulares_visitante || suplentes_local || suplentes_visitante) j "
        "from quiniela_onces where liga = 'laliga' and temporada in ('%s','%s')) t where j > 0 order by j" % tuple(ts))][:mx]
    print("jugadores", len(ids), "temporadas", ts, flush=True)

    def one(j):
        for k in range(3):
            try:
                return j, parse_mercado(get(URL % j))
            except Exception as e:
                err = e; time.sleep(5)
        print("fallo", j, err, flush=True)
        return j, None

    n = vac = 0
    with ThreadPoolExecutor(3) as ex:
        for k in range(0, len(ids), 30):
            t0 = time.time(); vals = []
            for j, r in ex.map(one, ids[k:k + 30]):
                if r is None: continue
                act, ant, les = r
                if not act and not ant: vac += 1
                for temp, d, prev in ((ts[-1], act, False), (ts[0], ant, True)):
                    if d:
                        lj = json.dumps([t for a, t in les if a == prev], ensure_ascii=False).replace("'", "''")
                        vals.append("(%d,'%s','%s'::jsonb,'%s'::jsonb,now())" % (j, temp, json.dumps(d), lj))
                n += 1
            if vals:
                sql("insert into quiniela_mercado (jugador_id, temporada, valores, lesiones, actualizado_at) values " + ",".join(vals) +
                    " on conflict (jugador_id, temporada) do update set valores = excluded.valores, lesiones = excluded.lesiones, actualizado_at = now()")
            print(k + 30, "de", len(ids), flush=True)
            time.sleep(max(0, 10 - (time.time() - t0)))
    print("fin: %d jugadores, %d sin valores" % (n, vac))


if __name__ == "__main__":
    main()
