"""Lee las jornadas de La Quiniela (partidos, signos, % de apostantes LAE,
% de casas de apuestas APU y premios) de las páginas guardadas de quiniela15.com."""
import re, html, os

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, ".cache", "q15")
NUM = r"\((\d+\.\d)\)"


def _text(path):
    s = open(path, encoding="utf-8", errors="replace").read()
    s = re.sub(r"(?s)<(script|style).*?</\1>", "", s)
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)))


def _pcts(key, rest):
    m = re.search(key + r":? (\d+)% \|? ?(\d+)% \|? ?(\d+)%", rest)
    return [int(x) for x in m.groups()] if m else None


def parse_result(j):
    t = _text(os.path.join(CACHE, f"{j}.html"))
    comp = re.search(r"con partidos de ([^.]+)\.", t)
    i = t.find("Sis. Usu. 1 X 2")
    body = t[i + 15:]
    k = body.find("Premios de La Quiniela")
    prem = body[k:k + 700] if k > 0 else ""
    rows = []
    for c in body.split("Directo de ")[:-1]:
        m = re.search(r"(?:^| )(\d{1,2}) (\D.*?) " + NUM + r" - (.+?) " + NUM + " ", c)
        if not m:
            continue
        rest = c[m.end():]
        d = {"n": int(m.group(1)), "home": m.group(2).strip(), "away": m.group(4).strip()}
        if d["n"] == 15:
            g = re.match(r"\s*(\d+)\s*-\s*(\d+)", rest)
            if g:
                d["gh"], d["ga"] = int(g.group(1)), int(g.group(2))
            rows.append(d)
            continue
        g = re.match(r"\s*(\d+)\s*-\s*(\d+)(\*)?\s+(?:\* sorteado )?([1X2])", rest)
        if g:
            d["gh"], d["ga"], d["sign"] = int(g.group(1)), int(g.group(2)), g.group(4)
            d["sorteado"] = bool(g.group(3))
        d["lae"], d["apu"] = _pcts("LAE", rest), _pcts("APU", rest)
        rows.append(d)
    pz = {}
    for lab, key in (("Pleno al 15", "p15"), ("14 Aciertos.", "14"), ("13 Aciertos.", "13"),
                     ("12 Aciertos.", "12"), ("11 Aciertos.", "11"), ("10 Aciertos.", "10")):
        mm = re.search(lab + r" ([\d.]+) ([\d.]+,\d\d) €", prem)
        if mm:
            pz[key] = [int(mm.group(1).replace(".", "")), float(mm.group(2).replace(".", "").replace(",", "."))]
    return {"jornada": j, "comp": comp.group(1) if comp else "", "rows": rows, "premios": pz}


def parse_next():
    t = _text(os.path.join(CACHE, "next.html"))
    j = int(re.search(r"Pronóstico Quiniela Jornada (\d+)", t).group(1))
    bote = re.search(r"Bote: ([\d.]+) €", t)
    cierre = re.search(r"Cierre: ([^.]+?) \.", t)
    comp = re.search(r"con partidos de ([^.]+)\.", t)
    body = t[t.find("COLUMNA BASE"):]
    rows = []
    for m in re.finditer(r" (\d{1,2}) (\D.*?) " + NUM + r" (.+?) " + NUM + r" (.*?)(?:Análisis )", body):
        rest = m.group(6)
        d = {"n": int(m.group(1)), "home": re.sub(r"^(?:[1X2] )+", "", m.group(2).strip()), "away": m.group(4).strip(),
             "lae": _pcts("LAE", rest), "apu": _pcts("APU", rest)}
        w = re.search(r"(lunes|martes|miércoles|jueves|viernes|sábado|domingo) (\d+ \w+ \d+:\d+h)", rest)
        d["cuando"] = (w.group(1) + " " + w.group(2)) if w else ""
        rows.append(d)
    return {"jornada": j, "bote": bote.group(1) if bote else None, "cierre": cierre.group(1) if cierre else "",
            "comp": comp.group(1) if comp else "", "rows": rows}


if __name__ == "__main__":
    names = set()
    for j in range(1, 33):
        r = parse_result(j)
        ok = [x for x in r["rows"] if x["n"] < 15]
        bad = [x["n"] for x in ok if "sign" not in x or not x["lae"]]
        noapu = [x["n"] for x in ok if not x["apu"]]
        print(j, len(r["rows"]), r["comp"][:45], "| bad", bad, "noapu", noapu, "sort", [x["n"] for x in ok if x.get("sorteado")], r["premios"].get("14"))
        if "Liga" in r["comp"] or "Segunda" in r["comp"] or "Premier" in r["comp"]:
            for x in ok: names.add(x["home"]); names.add(x["away"])
    n = parse_next(); print(n["jornada"], n["bote"], n["cierre"], len(n["rows"]), n["rows"][0], n["rows"][-1])
    print(sorted(names))
