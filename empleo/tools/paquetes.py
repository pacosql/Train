#!/usr/bin/env python3
"""Paquetes de candidatura: las preguntas reales del formulario de cada oferta que el
usuario ha marcado 🎯 Aplicar / 🔍 En detalle, con sus respuestas ya escritas. La extensión
de Chrome "Empleo Autofill" (empleo/extension/) los vuelca en el formulario al abrirlo;
el usuario revisa y pulsa Submit.

    python3 empleo/tools/paquetes.py preguntas /tmp/r/paq.json [N] # lee los formularios → para responder
                                                                  # (N = además, las N pendientes más nuevas)
    python3 empleo/tools/paquetes.py web /tmp/r/paqw.json [N]      # lo mismo en otros portales, con un navegador
    python3 empleo/tools/paquetes.py aplicar /tmp/r/paq_out*.json # [{oferta_id, respuestas:[{id,respuesta}], nota}]
    python3 empleo/tools/paquetes.py perfil                       # el perfil profesional con el que responder
    python3 empleo/tools/paquetes.py estado

Portales: Greenhouse, Ashby y Lever (los demás quedan 'sin_soporte': Simplify / a mano).
Los datos de contacto (nombre, email, teléfono, dirección, LinkedIn, CV) NO se guardan aquí:
los pone la extensión desde el ordenador del usuario (preguntas con "local": true).
En una respuesta se puede usar {{salario}}: la extensión lo sustituye por la expectativa
salarial que el usuario tenga configurada.
"""
import html
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guardar as g  # noqa: E402

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36"
# Preguntas que rellena la extensión con los datos locales del usuario.
LOCAL = re.compile(r"^(first|last|full|preferred|legal)?\s*name\b|^name$|nombre|apellido|e-?mail|correo|phone|tel[eé]fono|mobile|"
                   r"resume|\bcv\b|curr[ií]culum|linkedin|address|direcci[oó]n|postal|zip code|^city|ciudad|github|twitter|"
                   r"portfolio|website|other website|^location|current location|pronouns", re.I)


TOPE = int(os.environ.get("PAQ_TOPE", "60"))  # formularios por pasada


def _http(url, data=None):
    cmd = ["curl", "-sL", "-m", "30", "-A", UA, "-H", "Accept: application/json, text/html"]
    if data is not None:
        cmd += ["-X", "POST", "-H", "Content-Type: application/json", "-d", json.dumps(data)]
    try:
        return subprocess.run(cmd + [url], capture_output=True, text=True).stdout
    except Exception:
        return ""


def _txt(s, n=3000):
    s = html.unescape(html.unescape(s or ""))
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()[:n]


def portal(url):
    """(ats, org, id, clave, url_apply) o None si el portal no está soportado."""
    u = url or ""
    m = re.search(r"greenhouse\.io/(?:embed/job_app\?for=)?([^/&?]+)/jobs/(\d+)", u)
    if m:
        return "greenhouse", m.group(1), m.group(2), f"gh:{m.group(2)}", u.split("?")[0]
    m = re.search(r"jobs\.ashbyhq\.com/([^/?]+)/([0-9a-f-]{36})", u)
    if m:
        return "ashby", m.group(1), m.group(2), f"ash:{m.group(2)}", f"https://jobs.ashbyhq.com/{m.group(1)}/{m.group(2)}/application"
    m = re.search(r"jobs\.(eu\.)?lever\.co/([^/?]+)/([0-9a-f-]{36})", u)
    if m:
        return "lever", m.group(2), m.group(3), f"lev:{m.group(3)}", f"https://jobs.{m.group(1) or ''}lever.co/{m.group(2)}/{m.group(3)}/apply"
    return None


def _q(i, label, tipo, req, opciones=None):
    label = _txt(label, 400)
    return {"id": i, "label": label, "tipo": tipo, "requerido": bool(req), "opciones": opciones or [],
            "local": es_local(label, tipo)}


def es_local(label, tipo):
    """Dato de contacto que pone la extensión. Las preguntas de opciones o con frase larga
    («Please confirm that your resume/CV is in English») NO lo son: hay que responderlas."""
    if tipo == "file":
        return True
    if tipo in ("select", "multi", "bool", "radio", "checkbox") or len(label.split()) > 6:
        return False
    return bool(LOCAL.search(label))


def leer_greenhouse(org, jid):
    d = json.loads(_http(f"https://boards-api.greenhouse.io/v1/boards/{org}/jobs/{jid}?questions=true") or "{}")
    if not d.get("questions"):
        return None, ""
    T = {"input_text": "text", "textarea": "textarea", "multi_value_single_select": "select",
         "multi_value_multi_select": "multi", "input_file": "file", "input_hidden": "hidden"}
    qs = []
    for q in d["questions"] + (d.get("location_questions") or []):
        f = q["fields"][0]
        if T.get(f["type"], "text") == "hidden":
            continue
        qs.append(_q(f["name"], q["label"], T.get(f["type"], "text"), q.get("required"), [v["label"] for v in f.get("values") or []]))
    return qs, _txt(d.get("content"))


def leer_ashby(org, jid):
    q = ("query ApiJobPosting($o: String!, $j: String!) { jobPosting(organizationHostedJobsPageName: $o, jobPostingId: $j) "
         "{ id title descriptionHtml applicationForm { sections { title fieldEntries { id isRequired field } } } } }")
    try:
        d = json.loads(_http("https://jobs.ashbyhq.com/api/non-user-graphql?op=ApiJobPosting",
                             {"operationName": "ApiJobPosting", "variables": {"o": org, "j": jid}, "query": q}))["data"]["jobPosting"]
    except Exception:
        return None, ""
    if not d:
        return None, ""
    T = {"String": "text", "Email": "text", "Phone": "text", "LongText": "textarea", "Boolean": "bool", "ValueSelect": "select",
         "MultiValueSelect": "multi", "File": "file", "Number": "text", "Date": "text", "Location": "text", "SocialLink": "text", "Url": "text"}
    qs = []
    for s in d["applicationForm"]["sections"]:
        for e in s["fieldEntries"]:
            f = e["field"]
            ops = [o.get("label") for o in f.get("selectableValues") or []]
            qs.append(_q(f["path"], f.get("title") or f.get("humanReadablePath"), T.get(f.get("type"), "text"), e.get("isRequired"),
                         ops or (["Yes", "No"] if f.get("type") == "Boolean" else [])))
    return qs, _txt(d.get("descriptionHtml"))


def leer_lever(url_apply):
    h = _http(url_apply)
    if "application-form" not in h and "cards[" not in h:
        return None, ""
    qs = [_q("name", "Full name", "text", True), _q("email", "Email", "text", True), _q("phone", "Phone", "text", False),
          _q("resume", "Resume/CV", "file", True)]
    for tag in re.findall(r'<input[^>]*\[baseTemplate\][^>]*>', h):
        m = re.search(r'name="cards\[([^\]]+)\]', tag)
        v = re.search(r'value="([^"]*)"', tag)
        try:
            if not m:
                continue
            card = json.loads(html.unescape(v.group(1)))
        except Exception:
            continue
        for i, f in enumerate(card.get("fields") or []):
            T = {"multiple-choice": "select", "multiple-select": "multi", "dropdown": "select", "textarea": "textarea", "text": "text"}
            qs.append(_q(f"cards[{m.group(1)}][field{i}]", f.get("text"), T.get(f.get("type"), "text"), f.get("required"),
                         [o.get("text") for o in f.get("options") or []]))
    d = re.search(r'<meta[^>]+property="og:description"[^>]+content="([^"]*)"', h)
    return qs, _txt(d.group(1) if d else "")


def preguntas(path, pendientes=0):
    """Marcadas (aplicar / en detalle) siempre. Con pendientes=N, además las N pendientes más recientes de
    portales soportados: así, cuando el usuario marque una, su formulario ya está listo al momento."""
    campos = "select=id,empresa,puesto,ubicacion,resumen,url_empresa,url,actividad2,decision,encontrado_en,url_ats&activa=eq.true"
    ofs = g.api("GET", f"empleo_ofertas?{campos}&decision=in.(aplicar,aplicar_detalle)")
    if pendientes:
        pend = [o for o in g.api("GET", f"empleo_ofertas?{campos}&decision=eq.pendiente&encaje=eq.completo")
                if portal(o.get("url_ats")) or portal(o["url_empresa"]) or portal(o["url"])]
        ya_ = {p["oferta_id"] for p in g.api("GET", "empleo_paquetes?select=oferta_id&estado=eq.lista&order=oferta_id")}
        pend = [o for o in pend if o["id"] not in ya_]
        ofs += sorted(pend, key=lambda o: (bool(portal(o.get("url_ats"))), o.get("encontrado_en") or ""), reverse=True)[:pendientes]
    ya = {p["oferta_id"]: p for p in g.api("GET", "empleo_paquetes?select=oferta_id,estado,ats&order=oferta_id")}
    out, c = [], {"para_responder": 0, "sin_soporte": 0, "ya_listas": 0, "error": 0}
    for o in ofs:
        if ya.get(o["id"], {}).get("estado") in ("lista", "enviada"):
            c["ya_listas"] += 1
            continue
        if len(out) >= TOPE:
            break
        p = portal(o.get("url_ats")) or portal(o["url_empresa"]) or portal(o["url"])
        base = {"oferta_id": o["id"]}
        if not p and ya.get(o["id"], {}).get("ats") == "web":
            continue                                   # otro portal: lo lleva `paquetes.py web`
        if not p:
            g.api("POST", "empleo_paquetes?on_conflict=oferta_id", dict(base, clave="-", ats="otro", estado="sin_soporte",
                  nota="Portal no soportado todavía: usar Simplify o a mano"), "resolution=merge-duplicates,return=minimal")
            c["sin_soporte"] += 1
            continue
        ats, org, jid, clave, url_apply = p
        qs, desc = leer_greenhouse(org, jid) if ats == "greenhouse" else leer_ashby(org, jid) if ats == "ashby" else leer_lever(url_apply)
        if not qs:
            g.api("POST", "empleo_paquetes?on_conflict=oferta_id", dict(base, clave=clave, ats=ats, url_apply=url_apply, estado="error",
                  nota="No se pudo leer el formulario (¿oferta cerrada?)"), "resolution=merge-duplicates,return=minimal")
            c["error"] += 1
            continue
        g.api("POST", "empleo_paquetes?on_conflict=oferta_id", dict(base, clave=clave, ats=ats, url_apply=url_apply, preguntas=qs,
              estado="preguntas", nota=None), "resolution=merge-duplicates,return=minimal")
        out.append({"oferta_id": o["id"], "empresa": o["empresa"], "que_hace": o.get("actividad2"), "puesto": o["puesto"],
                    "ubicacion": o["ubicacion"], "resumen": o["resumen"], "descripcion": desc,
                    "preguntas": [q for q in qs if not q["local"]]})
        c["para_responder"] += 1
        time.sleep(0.3)
    json.dump(out, open(path, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(c))


NO_WEB = re.compile(r"linkedin\.|myworkday|workable\.com|smartrecruiters|google\.com|amazon\.|ibm\.com|oraclecloud|successfactors|icims|"
                    r"weworkremotely|himalayas|arbeitnow|builtin\.com|indeed\.|glassdoor|infojobs|tecnoempleo")


def web(path, pendientes=0):
    """Otros portales (Personio, Teamtailor, Recruitee, BambooHR, Rippling, webs propias…): un navegador abre la
    página de candidatura y lee las preguntas (empleo/tools/formulario.js). Marcadas siempre; con pendientes=N,
    además las N pendientes más recientes. Cada oferta se mira una sola vez (queda ats='web')."""
    campos = "select=id,empresa,puesto,ubicacion,resumen,url_empresa,url,url_ats,actividad2,decision,encontrado_en&activa=eq.true"
    ya = {p["oferta_id"]: p for p in g.api("GET", "empleo_paquetes?select=oferta_id,estado,ats&order=oferta_id")}
    vale = lambda o: not (portal(o.get("url_ats")) or portal(o["url_empresa"]) or portal(o["url"])) \
        and ya.get(o["id"], {}).get("ats") != "web" and not NO_WEB.search(o["url_empresa"] or o["url"] or "")
    ofs = [o for o in g.api("GET", f"empleo_ofertas?{campos}&decision=in.(aplicar,aplicar_detalle)") if vale(o)]
    if pendientes:
        pend = [o for o in g.api("GET", f"empleo_ofertas?{campos}&decision=eq.pendiente&encaje=eq.completo") if vale(o)]
        ofs += sorted(pend, key=lambda o: o.get("encontrado_en") or "", reverse=True)[:pendientes]
    ofs = ofs[:TOPE]
    aqui = os.path.dirname(os.path.abspath(__file__))
    pw = os.environ.get("PW") or subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip() + "/playwright"
    out, c = [], {"para_responder": 0, "sin_formulario": 0}
    for i in range(0, len(ofs), 16):                    # tandas cortas: cada una tarda pocos minutos
        lote = ofs[i:i + 16]
        fin, fout = f"{path}.in{i}.json", f"{path}.out{i}.json"
        json.dump([{"oferta_id": o["id"], "url": o["url_empresa"] or o["url"]} for o in lote], open(fin, "w"))
        subprocess.run(["node", os.path.join(aqui, "formulario.js"), fin, fout], env=dict(os.environ, PW=pw), timeout=540, capture_output=True)
        res = {r["oferta_id"]: r for r in (json.load(open(fout)) if os.path.exists(fout) else [])}
        for o in lote:
            r = res.get(o["id"]) or {"estado": "error"}
            base = {"oferta_id": o["id"], "clave": "web:" + o["id"], "ats": "web", "url_apply": r.get("url_form") or o["url_empresa"] or o["url"]}
            if r["estado"] != "ok":
                g.api("POST", "empleo_paquetes?on_conflict=oferta_id", dict(base, estado="sin_soporte",
                      nota="No se pudo leer el formulario por adelantado" + (f" ({r['nota']})" if r.get("nota") else "")),
                      "resolution=merge-duplicates,return=minimal")
                c["sin_formulario"] += 1
                continue
            qs = [_q(q["id"], q["label"], q["tipo"], q["requerido"], q["opciones"]) for q in r["campos"]]
            g.api("POST", "empleo_paquetes?on_conflict=oferta_id", dict(base, preguntas=qs, estado="preguntas", nota=None),
                  "resolution=merge-duplicates,return=minimal")
            out.append({"oferta_id": o["id"], "empresa": o["empresa"], "que_hace": o.get("actividad2"), "puesto": o["puesto"],
                        "ubicacion": o["ubicacion"], "resumen": o["resumen"], "descripcion": "",
                        "preguntas": [q for q in qs if not q["local"]]})
            c["para_responder"] += 1
    json.dump(out, open(path, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(c))


def sin_responder(path, trozo=12):
    """Vuelca en <path>_<n>.json (trozos de `trozo` ofertas) los formularios ya leídos que siguen sin respuestas."""
    ps = g.api("GET", "empleo_paquetes?select=oferta_id,preguntas&estado=eq.preguntas&order=oferta_id")
    ofs = {}
    ids = [p["oferta_id"] for p in ps]
    for i in range(0, len(ids), 80):
        for o in g.api("GET", "empleo_ofertas?select=id,empresa,puesto,ubicacion,resumen,actividad2,activa&id=in.(" + ",".join(ids[i:i + 80]) + ")"):
            ofs[o["id"]] = o
    out = []
    for p in ps:
        o = ofs.get(p["oferta_id"])
        if not o or not o["activa"]:
            continue
        out.append({"oferta_id": o["id"], "empresa": o["empresa"], "que_hace": o.get("actividad2"), "puesto": o["puesto"],
                    "ubicacion": o["ubicacion"], "resumen": o["resumen"],
                    "preguntas": [q for q in p["preguntas"] or [] if not q.get("local")]})
    n = 0
    for i in range(0, len(out), trozo):
        json.dump(out[i:i + trozo], open(f"{path}_{n}.json", "w"), ensure_ascii=False, indent=1)
        n += 1
    print(json.dumps({"ofertas": len(out), "archivos": n, "preguntas": sum(len(x["preguntas"]) for x in out)}))


def aplicar(*paths):
    n = 0
    for p in paths:
        for d in json.load(open(p)):
            g.api("PATCH", f"empleo_paquetes?oferta_id=eq.{d['oferta_id']}", {
                "respuestas": d.get("respuestas") or [], "cv": d.get("cv"), "nota": d.get("nota"), "estado": "lista",
                "lista_en": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, "return=minimal")
            n += 1
    print(json.dumps({"paquetes_listos": n}))


def perfil():
    r = g.api("GET", "empleo_perfil?select=texto&id=eq.1")
    print(r[0]["texto"] if r else "(sin perfil: créalo en empleo_perfil)")


def estado():
    import collections
    print(json.dumps(collections.Counter(p["estado"] for p in g.api("GET", "empleo_paquetes?select=estado&order=oferta_id"))))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "preguntas":
        preguntas(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 0)
    elif cmd == "web":
        web(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 0)
    elif cmd == "sin_responder":
        sin_responder(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 12)
    elif cmd == "aplicar":
        aplicar(*sys.argv[2:])
    elif cmd == "perfil":
        perfil()
    elif cmd == "estado":
        estado()
    else:
        print(__doc__)
