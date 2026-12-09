#!/usr/bin/env python3
"""Destapa el portal real (Greenhouse, Lever, Ashby) que hay detrás de las ofertas cuya página
está en la web propia de la empresa, para que `paquetes.py` pueda prepararles el formulario.
Guarda la URL del portal en `empleo_ofertas.url_ats` (solo si el puesto coincide).

    python3 empleo/tools/destapar.py [--todas]     # por defecto solo las que aún no se han mirado
"""
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guardar as g  # noqa: E402
import paquetes as p  # noqa: E402

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36"
OTROS = re.compile(r"linkedin\.|myworkday|smartrecruiters|teamtailor|workable|personio|bamboohr|recruitee|icims|oraclecloud|"
                   r"successfactors|rippling|weworkremotely|himalayas|arbeitnow|builtin\.com|indeed\.|glassdoor|infojobs|tecnoempleo")


def _get(url, t=20):
    try:
        return subprocess.run(["curl", "-sL", "-m", str(t), "-A", UA, url], capture_output=True, text=True, errors="replace").stdout
    except Exception:
        return ""


def _pal(s):
    return {w for w in re.findall(r"[a-z0-9]+", (s or "").lower()) if len(w) > 2}


def _parecido(a, b):
    A, B = _pal(a), _pal(b)
    return len(A & B) / max(1, len(A | B))


def _titulo(ats, org, jid):
    try:
        if ats == "gh":
            return json.loads(_get(f"https://boards-api.greenhouse.io/v1/boards/{org}/jobs/{jid}", 15) or "{}").get("title")
        if ats == "lev":
            for host in ("api.lever.co", "api.eu.lever.co"):
                d = json.loads(_get(f"https://{host}/v0/postings/{org}/{jid}?mode=json", 15) or "{}")
                if d.get("text"):
                    return d["text"]
        if ats == "ash":
            d = json.loads(_get(f"https://api.ashbyhq.com/posting-api/job-board/{org}", 20) or "{}")
            return next((j["title"] for j in d.get("jobs", []) if j["id"] == jid), None)
    except Exception:
        return None


def buscar(o):
    """→ url del portal, o None."""
    url = o["url_empresa"] or o["url"]
    h = _get(url)
    cands = []
    gh_jid = re.search(r"[?&]gh_jid=(\d+)", url)
    orgs = re.findall(r"greenhouse\.io/embed/job_(?:app|board)(?:/js)?\?(?:[^\"'<> ]*&(?:amp;)?)?for=([\w-]+)", h) + \
        re.findall(r"(?:job-boards|boards)(?:\.eu)?\.greenhouse\.io/([\w-]+)", h)
    orgs = [x for x in dict.fromkeys(orgs) if x not in ("embed", "v1")]
    if gh_jid:
        cands += [("gh", org, gh_jid.group(1)) for org in orgs]
    cands += [("gh", a, b) for a, b in re.findall(r"greenhouse\.io/(?:embed/job_app\?(?:[^\"'<> ]*&(?:amp;)?)?for=)?([\w-]+)(?:/jobs/|[^\"'<> ]*?token=)(\d{6,})", h)]
    cands += [("lev", a, b) for a, b in re.findall(r"jobs\.(?:eu\.)?lever\.co/([\w.-]+)/([0-9a-f]{8}-[0-9a-f-]{27})", h + " " + url)]
    cands += [("ash", a, b) for a, b in re.findall(r"jobs\.ashbyhq\.com/([\w.%-]+)/([0-9a-f]{8}-[0-9a-f-]{27})", h + " " + url)]
    aj = re.search(r"[?&]ashby_jid=([0-9a-f-]{36})", url)
    if aj:
        cands += [("ash", a, aj.group(1)) for a in re.findall(r"jobs\.ashbyhq\.com/([\w.%-]+)", h)]
    for ats, org, jid in list(dict.fromkeys(cands))[:8]:
        t = _titulo(ats, org, jid)
        if t and _parecido(t, o["puesto"]) >= 0.6:
            return {"gh": f"https://job-boards.greenhouse.io/{org}/jobs/{jid}", "lev": f"https://jobs.lever.co/{org}/{jid}",
                    "ash": f"https://jobs.ashbyhq.com/{org}/{jid}"}[ats]
    return None


def main(todas=False):
    rows = g.api("GET", "empleo_ofertas?select=id,empresa,puesto,url,url_empresa,url_ats&activa=eq.true"
                        "&decision=in.(pendiente,aplicar,aplicar_detalle)")
    pend = [o for o in rows if not (p.portal(o["url_empresa"]) or p.portal(o["url"]))
            and (todas or o["url_ats"] is None) and not OTROS.search(o["url_empresa"] or o["url"] or "")]

    def una(o):
        u = buscar(o)
        # "-" = mirada y sin portal detrás (para no repetirla cada noche)
        g.api("PATCH", f"empleo_ofertas?id=eq.{o['id']}", {"url_ats": u or "-"}, "return=minimal")
        if u:
            print(f"[destapada] {o['empresa']} | {o['puesto'][:50]} → {u}", file=sys.stderr)
        return bool(u)

    r = list(ThreadPoolExecutor(8).map(una, pend))
    print(json.dumps({"miradas": len(r), "destapadas": sum(r)}))


if __name__ == "__main__":
    main("--todas" in sys.argv)
