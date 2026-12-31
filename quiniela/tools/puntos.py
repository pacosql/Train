"""Guarda en quiniela_puntos la nota de cada jugador en cada partido de quiniela_onces:
nota Sofascore, puntos fantasy (sistema de futbolfantasy, Comunio y LaLiga Fantasy),
picas de As y estrellas de Marca. Sale de la tabla de estadísticas de la página de cada
partido en futbolfantasy.com. Solo baja los partidos que aún no están en la tabla
(como mucho un partido por segundo). Necesita SUPABASE_ACCESS_TOKEN.
Uso: python3 puntos.py [máximo de páginas]"""
import re, sys, time
from concurrent.futures import ThreadPoolExecutor
from onces import get, sql


def num(s):
    s = re.sub(r"<[^>]+>", "", s).strip().replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return None


def parse_puntos(html):
    out = {}
    for ch in html.split('<tr class="plegado')[1:]:
        ch = ch.split('<tr class="desglose"')[0]
        i = re.search(r"jugadores/ficha/(\d+)\.", ch)
        if not i or 'class="name"' not in ch:
            continue
        td = lambda c: (re.search(r'<td class="%s[^"]*">(.*?)</td>' % c, ch, re.S) or [None, ""])[1]
        pt = lambda c: (lambda m: num(m.group(1)) if m else None)(
            re.search(r'columna_puntos[^"]*\b%s\s[^"]*">(.*?)</span>' % c, ch, re.S))
        out[int(i.group(1))] = {"sofa": num(td("sofascore")), "rpg": pt("futbolfantasy-rpg"), "comunio": pt("comunio"),
                                "laliga": pt("laliga-fantasy"), "picas": td("picas").count("<img"), "marca": td("marca").count("★")}
    return out


def lit(v):
    return "null" if v is None else repr(round(v, 2))


def main():
    mx = int(sys.argv[1]) if len(sys.argv) > 1 else 10 ** 9
    sql("create table if not exists public.quiniela_puntos (partido_id int not null, jugador_id int not null, "
        "sofa real, rpg real, comunio real, laliga real, picas smallint, marca smallint, primary key (partido_id, jugador_id)); "
        "alter table public.quiniela_puntos enable row level security; "
        "do $$ begin create policy \"allow anon read\" on public.quiniela_puntos for select to anon using (true); exception when duplicate_object then null; end $$;")
    hechos = {r["partido_id"] for r in sql("select distinct partido_id from quiniela_puntos")}
    todo = [m for m in sql("select partido_id, slug from quiniela_onces order by partido_id desc") if m["partido_id"] not in hechos][:mx]
    print("por bajar", len(todo), flush=True)

    def one(m):
        for k in range(3):
            try:
                return m["partido_id"], parse_puntos(get("https://www.futbolfantasy.com/partidos/" + m["slug"]))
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
                    vac += 1; got = {0: {}}
                n += 1
                for j, d in got.items():
                    rows.append("(%d,%d,%s)" % (pid, j, ",".join(lit(d.get(c)) for c in ("sofa", "rpg", "comunio", "laliga", "picas", "marca"))))
            if rows:
                sql("insert into quiniela_puntos (partido_id, jugador_id, sofa, rpg, comunio, laliga, picas, marca) values %s on conflict do nothing" % ",".join(rows))
            print(k + 30, "páginas,", n, "guardadas,", vac, "sin tabla", flush=True)
            time.sleep(max(0, 30 - (time.time() - t0)))
    print("fin:", n, "partidos,", vac, "sin tabla")


if __name__ == "__main__":
    main()
