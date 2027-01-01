"""Onces PROBABLES históricos de jornadaperfecta.com (fuente nueva, 01-01-2027).
El widget `pintar_alineacion.php?id_partido=<id>&equipo=local|visitante` sigue devolviendo,
para partidos ya jugados, el once que la web tenía previsto (no el real: acierta en torno al
85-90 % según ellos; lo medimos contra `quiniela_onces`). Los ids van por bloques de
competición y temporada (Primera, Premier, Segunda). Este script recorre un rango de ids,
salta la Premier y guarda por partido: equipos, fecha aproximada y los 11 previstos de cada lado
(slug de jornadaperfecta, nombre e id de Biwenger). Salida: /mnt/project-files/quiniela/cache/jp_onces.json.gz
Uso: python3 jp_onces.py [id_desde id_hasta]   (como mucho ~3 peticiones por segundo)"""
import re, sys, json, gzip, time, os, urllib.request
from concurrent.futures import ThreadPoolExecutor

SALIDA = "/mnt/project-files/quiniela/cache/jp_onces.json.gz"
W = "https://www.jornadaperfecta.com/pintar_alineacion.php?id_partido=%d&equipo=%s"
UA = {"User-Agent": "Mozilla/5.0"}


def baja(url, n=3):
    for k in range(n):
        try:
            time.sleep(0.6)
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read().decode("utf8", "ignore")
        except Exception as e:
            err = e; time.sleep(2 + 3 * k)
    return ""


def lado(i, eq):
    h = baja(W % (i, eq))
    t = re.search(r"escudo-equipo-alineacion\"><img[^>]*title='([^']*)'", h)
    l = re.search(r'enlace-iframe"><a class="btn" href="[^"]*/partido/\d+/([^"]*)"', h)
    js = []
    for m in re.finditer(r"<a class='player' href='[^']*/jugador/([^']*)'[^>]*>(<img[^>]*>)", h):
        im = m.group(2); b = re.search(r"/p/(\d+)\.png", im); n = re.search(r"alt='([^']*)'", im)
        js.append((m.group(1), b.group(1) if b else "0", n.group(1) if n else ""))
    return {"equipo": t.group(1) if t else None, "slug": l.group(1) if l else None,
            "once": [[a, int(b), c] for a, b, c in js]}


def fecha(i):
    h = baja("https://www.jornadaperfecta.com/partido/%d/x" % i)
    m = re.search(r'"startDate":"(\d{4}-\d{2}-\d{2})', h)
    return m.group(1) if m else None


INGLESES = ("manchester", "liverpool", "chelsea", "arsenal", "tottenham", "everton", "newcastle", "west ham", "aston villa",
            "wolverhampton", "brighton", "crystal palace", "brentford", "fulham", "bournemouth", "nottingham", "leicester",
            "leeds", "southampton", "burnley", "watford", "norwich", "luton", "sheffield", "ipswich", "sunderland", "west brom")

if __name__ == "__main__":
    a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (6900, 13560)
    d = json.load(gzip.open(SALIDA, "rt")) if os.path.exists(SALIDA) else {}
    ex = ThreadPoolExecutor(4)
    # 1) muestra cada 10 ids para saber qué tramos son de España
    muestra = list(range(a, b + 1, 10))
    loc = dict(zip(muestra, ex.map(lambda i: lado(i, "local"), muestra)))
    def esp(x): return bool(x["equipo"]) and not any(k in x["equipo"].lower() for k in INGLESES)
    ids = sorted({j for i in muestra if esp(loc[i]) for j in range(i - 9, i + 10) if a <= j <= b and str(j) not in d})
    print("muestra", len(muestra), "de España", sum(esp(loc[i]) for i in muestra), "ids por bajar", len(ids), flush=True)
    # 2) fecha de uno de cada 40 (para saber la temporada) y los dos lados de todos
    fs = [i for i in ids[::40]]
    fechas = dict(zip(fs, ex.map(fecha, fs)))
    def partido(i):
        l = loc[i] if i in loc else lado(i, "local")
        if not esp(l) or len(l["once"]) < 9: return i, None
        return i, {"local": l, "visitante": lado(i, "visitante")}
    for n, (i, p) in enumerate(ex.map(partido, ids)):
        if p:
            cerca = min(fechas, key=lambda f: abs(f - i)) if fechas else None
            d[str(i)] = {"fecha_aprox": fechas.get(cerca), "slug": p["local"]["slug"], "local": p["local"]["equipo"],
                         "visitante": p["visitante"]["equipo"], "once_local": p["local"]["once"], "once_visitante": p["visitante"]["once"]}
        if n % 500 == 499:
            print(n + 1, len(d), flush=True); json.dump(d, gzip.open("/tmp/jp/parcial.json.gz", "wt"))
    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    json.dump(d, gzip.open(SALIDA, "wt"))
    print("guardados", len(d), "partidos")
