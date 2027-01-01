"""Foto horaria de los onces PROBABLES de jornadaperfecta.com (segunda fuente de fútbol
fantasy, junto a futbolfantasy) en la tabla quiniela_jp. La web sobrescribe la previsión
con el once confirmado cuando se juega el partido (medido el 01-01-2027: el histórico no
sirve), así que la previsión solo existe mientras el partido no se ha jugado: hay que
guardarla foto a foto. Por jugador: slug, id de Biwenger, nombre, línea del campo,
porcentaje de titularidad (100 si no hay duda) y sus alternativas con su porcentaje.
Guarda por la API de gestión (tools/sb.py). Nunca se borra. Uso: python3 jp_foto.py"""
import re, json, time, urllib.request
import sb

UA = {"User-Agent": "Mozilla/5.0"}
LISTAS = {"laliga": "https://www.jornadaperfecta.com/onces-posibles/",
          "laliga2": "https://www.jornadaperfecta.com/segunda/onces-posibles/"}
W = "https://www.jornadaperfecta.com/pintar_alineacion.php?id_partido=%d&equipo=%s"


def baja(url, n=3):
    for k in range(n):
        try:
            time.sleep(0.6)
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read().decode("utf8", "ignore")
        except Exception:
            time.sleep(2 + 3 * k)
    return ""


def parse_lado(h):
    """Equipo y jugadores previstos de un lado del widget."""
    t = re.search(r"escudo-equipo-alineacion\"><img[^>]*title='([^']*)'", h)
    js = []
    # cada jugador es un bloque <div class='campo-fila linea-N'> ... hasta el siguiente
    trozos = re.split(r"<div class='campo-fila linea-(\d+)'>", h)
    for linea, bloque in zip(trozos[1::2], trozos[2::2]):
        m = re.search(r"<a class='player[^']*' href='[^']*/jugador/([^']*)'[^>]*>(<img[^>]*>)", bloque)
        if not m:
            continue
        im = m.group(2)
        b = re.search(r"/p/(\d+)\.png", im); n = re.search(r"alt='([^']*)'", im)
        pct = re.search(r"class='percent-budget'>(\d+)<", bloque)
        alts = [[a.strip(), int(p)] for a, p in re.findall(r"class='alternative'><span>([^<]*?)\s*(\d+)%</span>", bloque)]
        ult = re.findall(r"<span title='([^']*)' class='status-container", bloque)
        js.append({"slug": m.group(1), "bw": int(b.group(1)) if b else 0, "nombre": n.group(1) if n else "",
                   "linea": int(linea), "prob": int(pct.group(1)) if pct else 100, "alt": alts,
                   "ultimos": ["T" if u == "Titular" else "S" if "suplente" in u else "N" for u in ult]})
    return (t.group(1) if t else None), js


def main():
    n = 0
    for liga, url in LISTAS.items():
        ids = sorted({(int(i), s) for i, s in re.findall(r"/partido/(\d+)/([a-z0-9-]+)", baja(url))})
        if not ids:
            print("sin partidos en", url); continue
        for i, slug in ids:
            lados = {}
            for eq in ("local", "visitante"):
                equipo, js = parse_lado(baja(W % (i, eq)))
                lados[eq] = {"equipo": equipo, "jugadores": js}
            nl, nv = len(lados["local"]["jugadores"]), len(lados["visitante"]["jugadores"])
            if nl != 11 or nv != 11:
                print("aviso: once incompleto", i, slug, nl, nv)
            if nl + nv == 0:
                continue
            cuerpo = json.dumps({"liga": liga, "id_partido": i, "partido": slug, "lados": lados}, ensure_ascii=False)
            assert "$j$" not in cuerpo
            sb.sql("insert into public.quiniela_jp (liga, id_partido, partido, lados) select liga, id_partido, partido, lados "
                   "from json_populate_record(null::public.quiniela_jp, $j$" + cuerpo + "$j$::json)")
            n += 1
            dudas = sum(1 for l in lados.values() for j in l["jugadores"] if j["prob"] < 100)
            print(liga, i, slug, nl, "+", nv, "jugadores,", dudas, "con duda")
    print("partidos guardados:", n)


if __name__ == "__main__":
    main()
