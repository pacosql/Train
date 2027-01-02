#!/usr/bin/env python3
"""Ejecuta SQL en el Supabase compartido (solo tablas atlanta_*).

  python3 atlanta/tools/db.py "select ..."      o      python3 atlanta/tools/db.py -f archivo.sql
  python3 atlanta/tools/db.py exporta    regenera atlanta/datos.json (la copia de ruta, reservas y
                                         consejos que usa la app cuando el servidor no responde)
Necesita $SUPABASE_ACCESS_TOKEN. Reintenta los 502 intermitentes.
"""
import json, os, sys, time, urllib.request, urllib.error

REF = "dzlhsdpgyxnjwudmrnul"


def sql(q):
    tok = os.environ.get("SUPABASE_ACCESS_TOKEN")
    if not tok:
        sys.exit("Falta SUPABASE_ACCESS_TOKEN en el entorno: pídeselo a Paco.")
    for i in range(4):
        r = urllib.request.Request(
            f"https://api.supabase.com/v1/projects/{REF}/database/query",
            data=json.dumps({"query": q}).encode(),
            headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json", "User-Agent": "curl/8"},
        )
        try:
            return json.load(urllib.request.urlopen(r))
        except urllib.error.HTTPError as e:
            if e.code in (502, 503, 504) and i < 3:
                time.sleep(3 * (i + 1)); continue
            sys.exit(f"HTTP {e.code}: {e.read().decode()[:600]}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] == "exporta":
        d = {t: sql(f"select * from public.atlanta_{t} order by {o}") for t, o in (("etapas", "orden"), ("reservas", "orden"), ("consejos", "id desc"))}
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "datos.json"), "w") as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
        sys.exit(0)
    q = open(a[1]).read() if a[0] == "-f" else a[0]
    print(json.dumps(sql(q), ensure_ascii=False, indent=1))
