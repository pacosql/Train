"""Guarda una foto de las alineaciones probables de futbolfantasy.com (probabilidad de
titularidad de cada jugador, puntos fantasy por partido y lesiones) en la tabla
quiniela_alineaciones. No hay histórico público de alineaciones probables, así que
lo construimos nosotros: una foto por pasada de la rutina."""
import re, json, sys, time, urllib.request

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
SB = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_alineaciones"
LIGAS = {"laliga": "https://www.futbolfantasy.com/laliga/posibles-alineaciones",
         "laliga2": "https://www.futbolfantasy.com/laliga2/posibles-alineaciones"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read().decode("utf-8", "replace")


def anon_key():
    import os
    cfg = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config.js")).read()
    return re.search(r'"(eyJ[^"]+)"', cfg).group(1)


def parse_match(html):
    """Lista de jugadores con lado (local/visitante), si sale en el once y su probabilidad."""
    marks = [(m.start(), m.group(1)) for m in re.finditer(r'class="[^"]*(?:alineacion_superwrapper|match-p11-side)[^"]*?\b(?:row-)?(local|visitante)\b', html)]
    out = []
    for m in re.finditer(r'<div class="jugador_(\d+)([^"]*)"[^>]*?data-onceFF="([^"]*)"[^>]*>\s*<a class="camiseta[^>]*>', html, re.S):
        tag = m.group(0)
        side = None
        for pos, s in marks:
            if pos < m.start():
                side = s
            else:
                break
        def attr(name, cast=float):
            a = re.search(name + r'="([^"]*)"', tag)
            try:
                return cast(a.group(1).rstrip("%")) if a else None
            except ValueError:
                return None
        out.append({"id": int(m.group(1)), "lado": side, "once": m.group(3), "pos": m.group(2).strip().split(" ")[0],
                    "prob": attr("data-probabilidad"), "pj": attr("data-totalPartidosJugados"),
                    "goles": attr("data-totalGoles"), "pts_comunio": attr("data-totalPuntosComunioPartido"),
                    "nota_cope": attr("data-totalNotaCopePartido"), "lesion": attr("data-lesion")})
    return out


def pendientes(liga):
    """Páginas de partido con foto en los últimos 6 días (la jornada en curso). Las ya jugadas
    se descartan luego porque su página deja de traer probabilidades. Lee por la API de gestión."""
    import os
    tok = os.environ.get("SUPABASE_ACCESS_TOKEN")
    if not tok:
        return []
    q = ("select distinct url from quiniela_alineaciones where liga = '%s' and capturado_at > now() - interval '6 days' "
         "and split_part(partido, '-', 1)::int not in (select partido_id from quiniela_onces) order by 1" % liga)
    try:
        req = urllib.request.Request("https://api.supabase.com/v1/projects/dzlhsdpgyxnjwudmrnul/database/query",
                                     data=json.dumps({"query": q}).encode(), method="POST",
                                     headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json", "User-Agent": "curl/8"})
        return [r["url"] for r in json.loads(urllib.request.urlopen(req, timeout=60).read())]
    except Exception as e:
        print("no se pudieron leer los partidos pendientes:", e)
        return []


def main():
    key = anon_key()
    n = 0
    for liga, url in LIGAS.items():
        found = re.findall(r'href="(https://www\.futbolfantasy\.com/partidos/(\d+)-[^"]+)"', get(url))
        if not found:
            print("sin partidos en", url); continue
        # la página enlaza también otras ligas: nos quedamos con el bloque de ids de esta liga
        # (el del primer enlace) y, dentro de él, con la última jornada publicada
        first = int(found[0][1])
        links = sorted({(l, int(i)) for l, i in found if abs(int(i) - first) < 60}, key=lambda x: x[1])
        per_round = 10 if liga == "laliga" else 11
        actuales = [link for link, _ in links[-per_round:]]
        # futbolfantasy pasa la página a la jornada siguiente en cuanto empieza la actual: los
        # partidos aún sin jugar de la jornada en curso se siguen fotografiando por su página
        for link in pendientes(liga):
            if link not in actuales:
                actuales.append(link)
        for link in actuales:
            try:
                players = parse_match(get(link))
            except Exception as e:
                print("fallo", link, e); continue
            if not players:
                print("sin jugadores", link); continue
            if not any(p["prob"] is not None for p in players):
                print("ya empezado o jugado, sin foto", link.rsplit("/", 1)[1]); continue
            body = json.dumps({"liga": liga, "partido": link.rsplit("/", 1)[1], "url": link, "jugadores": players}).encode()
            req = urllib.request.Request(SB, data=body, method="POST", headers={"apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json"})
            urllib.request.urlopen(req, timeout=40)
            n += 1
            print(liga, link.rsplit("/", 1)[1], len(players), "jugadores,", sum(1 for p in players if p["once"] == "titular"), "titulares")
            time.sleep(1)
    print("partidos guardados:", n)


if __name__ == "__main__":
    main()
