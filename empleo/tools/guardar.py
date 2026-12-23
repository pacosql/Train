#!/usr/bin/env python3
"""Guarda candidatas en Supabase (empleo_ofertas) y revalida las activas.

    python3 empleo/tools/guardar.py insertar /tmp/candidatas.json
    python3 empleo/tools/guardar.py revalidar
    python3 empleo/tools/guardar.py cuenta     # nuevas de esta rutina vs. objetivo de 35

insertar: ignora las que ya existen (misma URL en cualquiera de sus enlaces,
o misma empresa + puesto) y a las existentes les añade los enlaces nuevos.
Las nuevas entran con decision=pendiente, encontrado_en/verificada_en=hoy.
Si una candidata no trae `resumen`, se guarda un extracto de la descripción.

revalidar: abre el enlace 1 de cada oferta activa; si da 404/410 o redirige
a una página de error/listado, la marca activa=false; si carga, pone
verificada_en=hoy. Imprime un resumen por stderr.
"""
import datetime
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = open(os.path.join(HERE, "..", "config.js")).read()
KEY = re.search(r'eyJ[^"]*', CFG).group(0)
URL = re.search(r"https://[a-z0-9]*\.supabase\.co", CFG).group(0)
try:
    from zoneinfo import ZoneInfo
    HOY = datetime.datetime.now(ZoneInfo("Europe/Madrid")).date().isoformat()
except Exception:
    HOY = datetime.date.today().isoformat()
OBJETIVO = 35          # nuevas mínimas por rutina
ESPERA_PARCIAL = 7200  # segundos de rutina antes de admitir ofertas de encaje parcial
INICIO_F = "/tmp/r/inicio"
COLS = ("empresa", "puesto", "ubicacion", "modalidad", "remoto_claro", "url", "fuente", "sector", "area",
        "seniority", "resumen", "fecha_publicacion", "etiquetas", "enlaces", "categoria", "empresa_data_ai", "empresa_top", "empleados", "sueldo", "sueldo_min_eur", "sueldo_max_eur", "confianza", "confianza_nota", "actividad", "actividad2", "encaje", "encaje_motivo", "consulta")


def api(method, path, body=None, prefer="return=representation"):
    # PostgREST devuelve como mucho 1000 filas por consulta: los GET sin limit se paginan.
    if method == "GET" and "limit=" not in path:
        q = path if "order=" in path else path + ("&" if "?" in path else "?") + "order=id"
        out, off = [], 0
        while True:
            page = _api(method, f"{q}&limit=1000&offset={off}")
            out += page
            if len(page) < 1000:
                return out
            off += 1000
    return _api(method, path, body, prefer)


def _api(method, path, body=None, prefer="return=representation"):
    req = urllib.request.Request(f"{URL}/rest/v1/{path}", method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"apikey": KEY, "Authorization": f"Bearer {KEY}",
                                          "Content-Type": "application/json", "Prefer": prefer})
    with urllib.request.urlopen(req, timeout=60) as r:
        t = r.read().decode()
        return json.loads(t) if t else None


def norm(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


def nurl(u):
    """URL comparable: sin esquema, idioma de Workday, parámetros utm ni barra final."""
    u = re.sub(r"^https?://(www\.)?", "", u or "").split("#")[0]
    u = re.sub(r"[?&]utm_[^&]*", "", u).rstrip("/?&")
    return re.sub(r"/[a-z]{2}-[A-Z]{2}/", "/", u).lower()


_LUGAR = r"(remote|remoto|hybrid|h[ií]brido|spain|españa|madrid|barcelona|emea|europe|eu|anywhere|worldwide|home[ -]based|m/f/d|m/w/d|f/m/d|h/m|en|in|or|o|y|and|,|/|-|\s)+"


def _pto(s):
    """Puesto comparable: quita solo paréntesis y sufijos de ubicación/modalidad ("(Remote)", "| Spain | Remote")."""
    s = (s or "").lower()
    s = re.sub(r"\(\s*" + _LUGAR + r"\)", " ", s)
    s = re.sub(r"(\s[|–-]\s*" + _LUGAR + r")+$", " ", s)
    return norm(s)


def misma(a_emp, a_pto, b_emp, b_pto):
    """Misma empresa (una empieza como la otra: "Siena" / "Siena AI") y mismo puesto (igual salvo ubicación)."""
    ea, eb = norm(a_emp), norm(b_emp)
    c, l = sorted((ea, eb), key=len)
    if not c or not (ea == eb or (len(c) >= 4 and l.startswith(c))):
        return False
    pa, pb = _pto(a_pto), _pto(b_pto)
    return len(pa) >= 6 and pa == pb


RANGO_DECISION = ["aplicada", "aplicar_detalle", "aplicar", "revisar", "high", "medium", "low", "pendiente", "no_gusta"]


def duplicados(aplicar=True):
    """Misma oferta repetida (activas): deja una (la de decisión más avanzada; si empatan, la más antigua),
    le pasa los enlaces de las otras y desactiva las demás con la etiqueta 'duplicada'."""
    rows = api("GET", "empleo_ofertas?select=id,empresa,puesto,decision,enlaces,url,created_at,etiquetas,aplicada_en,nota,resultado"
                      "&activa=eq.true&order=created_at")
    grupos, usado = [], set()
    for i, a in enumerate(rows):
        if a["id"] in usado:
            continue
        g = [a]
        for b in rows[i + 1:]:
            if b["id"] not in usado and misma(a["empresa"], a["puesto"], b["empresa"], b["puesto"]):
                g.append(b); usado.add(b["id"])
        if len(g) > 1:
            grupos.append(g)
    n = 0
    for g in grupos:
        g.sort(key=lambda r: (RANGO_DECISION.index(r["decision"]) if r["decision"] in RANGO_DECISION else 99, r["created_at"]))
        k, otras = g[0], g[1:]
        print(f"{k['empresa']} — {k['puesto']} [{k['decision']}] ← " + "; ".join(f"{o['empresa']} — {o['puesto']} [{o['decision']}]" for o in otras), file=sys.stderr)
        if not aplicar:
            continue
        enl = list(k.get("enlaces") or [{"label": "Oferta", "url": k["url"]}])
        have = {nurl(l["url"]) for l in enl}
        patch = {}
        for o in otras:
            for l in (o.get("enlaces") or [{"label": "Oferta", "url": o["url"]}]):
                if nurl(l["url"]) not in have:
                    enl.append(l); have.add(nurl(l["url"]))
            if o.get("nota") and not k.get("nota"):
                patch["nota"] = k["nota"] = o["nota"]
            if o.get("resultado") and not k.get("resultado"):
                patch["resultado"] = k["resultado"] = o["resultado"]
            api("PATCH", f"empleo_ofertas?id=eq.{o['id']}", {"activa": False, "etiquetas": sorted(set((o.get("etiquetas") or []) + ["duplicada"]))}, "return=minimal")
            n += 1
        patch["enlaces"] = enl
        api("PATCH", f"empleo_ofertas?id=eq.{k['id']}", patch, "return=minimal")
    print(json.dumps({"grupos": len(grupos), "desactivadas": n}))


def inicio():
    """Momento (epoch) en que empezó la rutina: $RUTINA_INICIO o /tmp/r/inicio."""
    try:
        return float(os.environ.get("RUTINA_INICIO") or open(INICIO_F).read().strip())
    except Exception:
        return None


def cuenta():
    """Cuántas nuevas lleva la rutina, cuánto tiempo y si ya puede admitir parciales."""
    t0 = inicio()
    if not t0:
        print(json.dumps({"error": f"sin inicio: ejecuta  mkdir -p /tmp/r && date +%s > {INICIO_F}"}))
        return None
    desde = datetime.datetime.fromtimestamp(t0, datetime.timezone.utc).isoformat()
    rows = api("GET", "empleo_ofertas?select=encaje,activa&created_at=gte." + urllib.parse.quote(desde))
    vivas = [r for r in rows if r["activa"]]
    c = {"minutos": round((datetime.datetime.now().timestamp() - t0) / 60),
         "nuevas": len(vivas), "completas": sum(r["encaje"] != "parcial" for r in vivas),
         "parciales": sum(r["encaje"] == "parcial" for r in vivas), "descartadas": len(rows) - len(vivas)}
    c["faltan"] = max(0, OBJETIVO - c["nuevas"])
    c["parciales_permitidas"] = c["minutos"] * 60 >= ESPERA_PARCIAL
    print(json.dumps(c))
    return c


def _apuntar_busquedas(cands, nuevas_ids):
    """Rendimiento de cada búsqueda (consulta) en empleo_busquedas, para que la exploración aprenda."""
    por = {}
    for c in cands:
        q = c.get("consulta")
        if not q:
            continue
        d = por.setdefault(q, {"consulta": q, "ubicacion": q.split(" @ ")[-1], "fuente": c.get("fuente") or "LinkedIn",
                               "candidatas": 0, "nuevas": 0})
        d["candidatas"] += 1
        d["nuevas"] += id(c) in nuevas_ids
    if por:
        api("POST", "empleo_busquedas", list(por.values()), "return=minimal")


OTRO_IDIOMA = re.compile(r"\b(german|french|italian|dutch|portuguese|polish|swedish|norwegian|danish|finnish|nordic|czech|turkish|"
                         r"hebrew|arabic|japanese|russian|greek|romanian|hungarian)[- ]?(speak(ing|er)|native|fluent)|"
                         r"\b(dach|nordics|benelux|french market|italian market|german market)\b|"
                         r"\b(alem[aá]n|franc[eé]s|italiano|neerland[eé]s|portugu[eé]s)\s+(nativo|fluido|imprescindible)", re.I)


def insertar(*paths):
    cands = [c for p in paths for c in json.load(open(p))]
    # Encaje parcial: solo tras ESPERA_PARCIAL de rutina y solo hasta llegar a OBJETIVO nuevas.
    parciales = [c for c in cands if c.get("encaje") == "parcial"]
    cupo = 0
    if parciales:
        with open(os.devnull, "w") as dn:
            so, sys.stdout = sys.stdout, dn
            try:
                c = cuenta()
            finally:
                sys.stdout = so
        if c and c["parciales_permitidas"]:
            cupo = c["faltan"]
        print(f"[parcial] {len(parciales)} candidatas de encaje parcial; cupo {cupo}"
              + ("" if c and c["parciales_permitidas"] else " (aún no han pasado 2 h de rutina)"), file=sys.stderr)
        # las completas primero; de las parciales, antes las remotas
        cands.sort(key=lambda c: (c.get("encaje") == "parcial", c.get("modalidad") != "remoto", not c.get("remoto_claro")))
    rows = api("GET", "empleo_ofertas?select=id,empresa,puesto,url,enlaces")
    by_url = {}
    for r in rows:
        for l in (r.get("enlaces") or []) + [{"url": r["url"]}]:
            by_url[nurl(l["url"])] = r
    nuevas, ampliadas = [], 0
    for c in cands:
        # El usuario solo habla español e inglés: fuera las que piden otro idioma ya en el título.
        if OTRO_IDIOMA.search(c.get("puesto") or ""):
            print(f"[idioma] {c.get('empresa')} | {c.get('puesto')}", file=sys.stderr)
            continue
        enl = c.get("enlaces") or [{"label": c.get("fuente", "Oferta"), "url": c["url"]}]
        ex = next((by_url[nurl(l["url"])] for l in enl if nurl(l["url"]) in by_url), None) \
            or next((r for r in rows if misma(r["empresa"], r["puesto"], c["empresa"], c["puesto"])), None)
        if ex:
            have = {nurl(l["url"]) for l in ex.get("enlaces") or []} | {nurl(ex["url"])}
            extra = [l for l in enl if nurl(l["url"]) not in have]
            if extra:
                ex["enlaces"] = (ex.get("enlaces") or []) + extra
                if ex.get("id"):
                    api("PATCH", f"empleo_ofertas?id=eq.{ex['id']}", {"enlaces": ex["enlaces"]}, "return=minimal")
                    ampliadas += 1
            continue
        if c.get("encaje") == "parcial" and cupo <= 0:
            continue
        cupo -= 1  # las completas de este mismo lote también cuentan para llegar a 35
        row = {k: c.get(k) for k in COLS if c.get(k) is not None}
        row["url"] = enl[0]["url"]
        row["enlaces"] = enl
        row["fuente"] = enl[0].get("label")
        if not row.get("resumen"):
            row["resumen"] = (c.get("descripcion") or "")[:280] or None
        if c.get("fecha") and re.match(r"\d{4}-\d{2}-\d{2}$", c["fecha"]):
            row.setdefault("fecha_publicacion", c["fecha"])
        row.update(encontrado_en=HOY, verificada_en=HOY, decision="pendiente", activa=True,
                   etiquetas=row.get("etiquetas") or [])
        c["_nueva"] = True
        row["encaje"] = c.get("encaje") or "completo"
        nuevas.append(row)
        rows.append(row)
        for l in enl:
            by_url[nurl(l["url"])] = row
    sys.path.insert(0, HERE)
    from sueldo import sueldo_oferta
    for r, c in zip(nuevas, [c for c in cands if c.get("_nueva")]):
        if not r.get("sueldo_min_eur"):
            sd = sueldo_oferta([l["url"] for l in r["enlaces"]], r.get("empresa"), c.get("descripcion") or "")
            if sd:
                r.update(sd)
    emps = {e["nombre"].lower(): e for e in api("GET", "empleo_empresas?select=nombre,empleados,confianza,confianza_nota,actividad,actividad2,top,data_ai")}
    for r in nuevas:
        e = emps.get((r.get("empresa") or "").lower()) or {}
        r["empleados"] = r.get("empleados") or e.get("empleados")
        r["confianza"] = r.get("confianza") or e.get("confianza")
        r["confianza_nota"] = r.get("confianza_nota") or e.get("confianza_nota")
        r["actividad"] = r.get("actividad") or e.get("actividad")
        r["actividad2"] = r.get("actividad2") or e.get("actividad2")
        if e:  # la empresa ya está vigilada: su marca ⭐ Top / Data & AI manda sobre la de la candidata
            r["empresa_top"] = bool(e.get("top"))
            if e.get("data_ai") is not None:
                r["empresa_data_ai"] = bool(e["data_ai"])
    keys = set(COLS) | {"encontrado_en", "verificada_en", "decision", "activa"}
    nuevas = [{k: r.get(k) for k in keys} for r in nuevas]
    for r in nuevas:
        r["etiquetas"] = r["etiquetas"] or []
        r["remoto_claro"] = bool(r["remoto_claro"])
        r["empresa_data_ai"] = r["empresa_data_ai"] if r["empresa_data_ai"] is not None else True
        r["categoria"] = r["categoria"] or "partner"
        r["empresa_top"] = bool(r.get("empresa_top"))
        r["modalidad"] = r["modalidad"] or "desconocido"
        r["encaje"] = r["encaje"] or "completo"
    for i in range(0, len(nuevas), 100):
        try:
            api("POST", "empleo_ofertas", nuevas[i:i + 100], "return=minimal")
        except urllib.error.HTTPError as ex:
            if ex.code != 409:
                raise
            for r in nuevas[i:i + 100]:  # URL duplicada dentro del lote o ya existente: saltar solo esa
                try:
                    api("POST", "empleo_ofertas", [r], "return=minimal")
                except urllib.error.HTTPError as ex2:
                    if ex2.code != 409:
                        raise
                    print("[dup] omitida", r.get("empresa"), "|", r.get("puesto"), file=sys.stderr)
    try:
        _apuntar_busquedas(cands, {id(c) for c in cands if c.get("_nueva")})
    except Exception as ex:
        print("[aviso] empleo_busquedas:", ex, file=sys.stderr)
    print(json.dumps({"nuevas": len(nuevas), "parciales": sum(r["encaje"] == "parcial" for r in nuevas),
                      "ampliadas": ampliadas}))


UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36"}
CERRADA = re.compile(r"no longer accepting applications|no longer available|this job (is|has) (closed|expired)|job (has )?expired|"
                     r"position (has been )?(filled|closed)|job not found|page not found|posting (is )?closed|"
                     r"ya no (está|esta) disponible|oferta (cerrada|caducada)|vacante cerrada", re.I)
_cache = {}


def _http(url, accept="application/json"):
    """(código, url_final, cuerpo) sin lanzar excepciones."""
    try:
        out = subprocess.run(["curl", "-sL", "-m", "30", "-A", UA["User-Agent"], "-H", f"Accept: {accept}",
                              "-w", "\n%{http_code} %{url_effective}", url], capture_output=True, text=True).stdout
        body, meta = out.rsplit("\n", 1)
        code, eff = meta.split(" ", 1)
        return int(code), eff, body
    except Exception:
        return 0, url, ""


def _json(url):
    code, _, body = _http(url)
    try:
        return code, json.loads(body)
    except Exception:
        return code, None


def _gh_token(empresa):
    if "gh" not in _cache:
        _cache["gh"] = {e["nombre"].lower(): e["ats_token"] for e in
                        api("GET", "empleo_empresas?select=nombre,ats,ats_token&ats=eq.greenhouse")}
    return _cache["gh"].get((empresa or "").lower())


def estado(url, empresa=None):
    """True = viva, False = cerrada, None = no concluyente. Usa la API de cada portal."""
    h = re.sub(r"^https?://", "", url).split("/")[0].lower()
    m = re.search(r"greenhouse\.io/([^/]+)/jobs/(\d+)", url) or None
    gh_id = re.search(r"[?&]gh_jid=(\d+)", url)
    if m or gh_id:
        tok, jid = (m.group(1), m.group(2)) if m else (_gh_token(empresa) or h.split(".")[-2], gh_id.group(1))
        code, _, _ = _http(f"https://boards-api.greenhouse.io/v1/boards/{tok}/jobs/{jid}")
        return True if code == 200 else False if code == 404 else None
    m = re.search(r"ats\.rippling\.com/([^/]+)/jobs/([0-9a-f-]{36})", url)
    if m:
        org, jid = m.groups()
        if ("rip", org) not in _cache:
            code, d = _json(f"https://api.rippling.com/platform/api/ats/v1/board/{org}/jobs")
            _cache[("rip", org)] = {j["uuid"] for j in d} if code == 200 and isinstance(d, list) else None
        ids = _cache[("rip", org)]
        return None if ids is None else jid in ids
    m = re.search(r"jobs\.ashbyhq\.com/([^/]+)/([0-9a-f-]{36})", url)
    if m:
        org, jid = m.groups()
        if ("ash", org) not in _cache:
            code, d = _json(f"https://api.ashbyhq.com/posting-api/job-board/{org}")
            _cache[("ash", org)] = {j["id"] for j in d.get("jobs", [])} if d else None
        ids = _cache[("ash", org)]
        return None if ids is None else jid in ids
    m = re.search(r"jobs(\.eu)?\.lever\.co/([^/]+)/([0-9a-f-]{36})", url)
    if m:
        eu, org, jid = m.groups()
        code, _, _ = _http(f"https://api{'.eu' if eu else ''}.lever.co/v0/postings/{org}/{jid}")
        return True if code == 200 else False if code == 404 else None
    m = re.search(r"([a-z0-9-]+)\.(wd\d+)\.myworkdayjobs\.com/(?:[a-z]{2}-[A-Z]{2}/)?([^/]+)(/job/.+?)(?:[?#]|$)", url)
    if m:
        ten, wd, site, path = m.groups()
        # Lo más fiable: buscar la referencia (p. ej. JR357442) en el buscador del propio portal.
        ref = re.search(r"_([A-Za-z]*-?\d{4,}[A-Za-z0-9]*)(?:-\d+)?$", path)
        if ref:
            try:
                out = subprocess.run(["curl", "-s", "-m", "30", "-X", "POST", "-A", UA["User-Agent"],
                                      "-H", "Content-Type: application/json", "-H", "Accept: application/json",
                                      f"https://{ten}.{wd}.myworkdayjobs.com/wday/cxs/{ten}/{site}/jobs",
                                      "-d", json.dumps({"appliedFacets": {}, "limit": 20, "offset": 0, "searchText": ref.group(1)})],
                                     capture_output=True, text=True).stdout
                d = json.loads(out)
                if "total" in d:
                    return any(ref.group(1).lower() in j.get("externalPath", "").lower() for j in d.get("jobPostings", []))
            except Exception:
                pass
        code, d = _json(f"https://{ten}.{wd}.myworkdayjobs.com/wday/cxs/{ten}/{site}{path}")
        if code == 200 and d and d.get("jobPostingInfo"):
            return bool(d["jobPostingInfo"].get("canApply", True))
        return False if code in (404, 410) or (code == 200 and d is not None) else None
    m = re.search(r"smartrecruiters\.com/([^/]+)/(\d+)", url)
    if m:
        code, d = _json(f"https://api.smartrecruiters.com/v1/companies/{m.group(1)}/postings/{m.group(2)}")
        return True if code == 200 and d and d.get("active", True) else False if code in (200, 404) else None
    m = re.search(r"apply\.careers\.microsoft\.com/careers/job/(\d+)", url)
    if m:
        code, d = _json(f"https://apply.careers.microsoft.com/api/pcsx/position_details?position_id={m.group(1)}&domain=microsoft.com&hl=en")
        st = (d or {}).get("status")
        return True if st == 200 else False if st == 404 else None
    m = re.search(r"linkedin\.com/jobs/view/(?:[^/]*?-)?(\d+)", url)
    if m:
        code, eff, body = _http(f"https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/{m.group(1)}", "text/html")
        if code in (404, 410):
            return False
        if code == 200:
            return not (re.search(r"closed-job|No longer accepting applications", body, re.I))
        return None
    if "himalayas.app" in h:
        slug = url.rstrip("/").split("/")[-1]
        code, d = _json("https://himalayas.app/jobs/api/search?q=" + urllib.parse.quote(slug.replace("-", " ")[:80]))
        if not d:
            return None
        return any(slug in (j.get("guid") or "") or slug in (j.get("applicationLink") or "") for j in d.get("jobs", []))
    code, eff, body = _http(url, "text/html")
    if code in (404, 410) or re.search(r"expired|not[-_]found|/404|error=true|closed", eff, re.I):
        return False
    if code == 200:
        txt = re.sub(r"<[^>]+>", " ", body)[:200000]
        return False if CERRADA.search(txt) else True
    return None


def revalidar():
    """Comprueba TODOS los enlaces de cada oferta activa con la API de su portal.
    Enlace oficial (o el único) cerrado -> oferta desactivada (las aplicadas solo se etiquetan).
    Enlaces de agregadores cerrados -> se quitan de la oferta."""
    from concurrent.futures import ThreadPoolExecutor
    rows = api("GET", "empleo_ofertas?select=id,empresa,puesto,url,enlaces,decision,etiquetas&activa=eq.true")
    res = {"vivas": 0, "desactivadas": 0, "enlaces_quitados": 0, "sin_concluir": 0, "aplicadas_cerradas": 0}

    def una(r):
        enl = r.get("enlaces") or [{"label": "Oferta", "url": r["url"]}]
        est = [estado(l["url"], r["empresa"]) for l in enl]
        oficiales = [i for i, l in enumerate(enl) if "oficial" in (l.get("label") or "").lower()] or [0]
        principal = [est[i] for i in oficiales]
        if any(e is True for e in principal) or (all(e is None for e in principal) and any(e is True for e in est)):
            vivos = [l for l, e in zip(enl, est) if e is not False]
            patch = {"verificada_en": HOY}
            if len(vivos) != len(enl):
                patch.update(enlaces=vivos, url=vivos[0]["url"], fuente=vivos[0].get("label"))
                res["enlaces_quitados"] += len(enl) - len(vivos)
            api("PATCH", f"empleo_ofertas?id=eq.{r['id']}", patch, "return=minimal")
            res["vivas"] += 1
        elif all(e is False for e in principal) or all(e is False for e in est):
            if r["decision"] == "aplicada":
                et = list(dict.fromkeys((r.get("etiquetas") or []) + ["oferta cerrada"]))
                api("PATCH", f"empleo_ofertas?id=eq.{r['id']}", {"etiquetas": et}, "return=minimal")
                res["aplicadas_cerradas"] += 1
            else:
                api("PATCH", f"empleo_ofertas?id=eq.{r['id']}", {"activa": False}, "return=minimal")
                res["desactivadas"] += 1
                print(f"[cerrada] {r['empresa']} | {r['puesto']}", file=sys.stderr)
        else:
            res["sin_concluir"] += 1
            print(f"[duda] {r['empresa']} | {r['puesto']} | {est} | {[l['url'] for l in enl]}", file=sys.stderr)

    def segura(r):
        try:
            una(r)
        except Exception as e:  # fallo de red puntual: no tumbar toda la revalidación
            res["sin_concluir"] += 1
            print(f"[error] {r['empresa']} | {r['puesto']} | {e}", file=sys.stderr)

    with ThreadPoolExecutor(8) as ex:
        list(ex.map(segura, rows))
    print(json.dumps(res))


def para_resumir(path):
    """Exporta las ofertas activas que aún no ha revisado una IA (resumen en español,
    modalidad confirmada, empleados) para que la rutina las complete."""
    rows = api("GET", "empleo_ofertas?select=id,empresa,puesto,ubicacion,modalidad,remoto_claro,resumen,empleados,"
                      "categoria,url,enlaces&activa=eq.true&revisada_ia=eq.false")
    out = [{k: r[k] for k in ("id", "empresa", "puesto", "ubicacion", "modalidad", "remoto_claro", "resumen",
                              "empleados", "categoria")} | {"url": (r["enlaces"] or [{"url": r["url"]}])[0]["url"]}
           for r in rows]
    json.dump(out, open(path, "w"), ensure_ascii=False, indent=0)
    print(json.dumps({"para_resumir": len(out)}))


def aplicar_resumenes(*paths):
    """Aplica [{id, resumen, modalidad?, remoto_claro?, activa?, empleados?}] y marca revisada_ia."""
    ok_emp = {"1-50", "51-200", "201-1K", "1K-5K", "5K-10K", "10K-50K", "50K+"}
    n = 0
    for p in paths:
        for r in json.load(open(p)):
            patch = {k: r[k] for k in ("resumen", "modalidad", "remoto_claro", "activa") if r.get(k) is not None}
            if r.get("empleados") in ok_emp:
                patch["empleados"] = r["empleados"]
            patch["revisada_ia"] = True
            api("PATCH", f"empleo_ofertas?id=eq.{r['id']}", patch, "return=minimal")
            n += 1
    print(json.dumps({"aplicados": n}))


def limpiar_regla():
    """Retira (activa=false) las PENDIENTES que, con la modalidad ya confirmada, no cumplen la regla:
    no remotas -> partner/direccion/ejecutivo solo si Data & AI; sales/arquitecto/devrel solo si Top AI."""
    rows = api("GET", "empleo_ofertas?select=id,empresa,puesto,modalidad,categoria,empresa_data_ai,empresa_top,etiquetas"
                      "&activa=eq.true&decision=eq.pendiente&modalidad=in.(hibrido,presencial)&encaje=eq.completo")
    n = 0
    for r in rows:
        if {"lista del usuario", "visto en LinkedIn"} & set(r.get("etiquetas") or []):
            continue  # las eligió el usuario (listas 📋 / marcador): la regla no las retira
        bad = not r["empresa_data_ai"] if r["categoria"] in ("partner", "direccion", "ejecutivo") else not r["empresa_top"]
        if bad:
            api("PATCH", f"empleo_ofertas?id=eq.{r['id']}", {"activa": False}, "return=minimal")
            n += 1
    print(json.dumps({"retiradas_por_regla": n}))


# ---------- Capturas del correo (caja 📥 de la tabla rápida) ----------

def capturas(dirpath):
    """Descarga las capturas pendientes a <dir>/captura_<id>.jpg para que la rutina las lea."""
    import base64
    os.makedirs(dirpath, exist_ok=True)
    rows = api("GET", "empleo_capturas?select=id,created_at,imagen&procesada=eq.false&order=created_at")
    out = []
    for r in rows:
        f = os.path.join(dirpath, f"captura_{r['id']}.jpg")
        open(f, "wb").write(base64.b64decode(r["imagen"].split(",", 1)[1]))
        out.append({"id": r["id"], "subida": r["created_at"], "archivo": f})
    print(json.dumps(out, ensure_ascii=False, indent=1))


def _palabras(s):
    return {w for w in re.findall(r"[a-z0-9]+", (s or "").lower()) if len(w) > 2 or w in ("ai", "ml", "eu", "uk")}


def _misma_empresa(a, b):
    a, b = norm(a), norm(b)
    if not a or not b:
        return False
    c, l = sorted((a, b), key=len)
    return a == b or (len(c) >= 4 and l.startswith(c))


def correos(path):
    """Aplica lo leído en las capturas: [{empresa, puesto?, fecha (ISO, hora de Madrid), tipo, nota?}]
    tipo: aplicada | rechazada | entrevista | oferta. Busca la oferta de esa empresa (por puesto, o la única
    candidata); si no la encuentra con seguridad, lo guarda en empleo_candidaturas por empresa."""
    items = json.load(open(path))
    rows = api("GET", "empleo_ofertas?select=id,empresa,puesto,decision,aplicada_en,resultado,activa")
    log = []
    for it in items:
        emp, pto, tipo = it["empresa"], it.get("puesto") or "", it["tipo"]
        fecha = it["fecha"] if "T" in it["fecha"] else it["fecha"] + "T12:00:00"
        if not re.search(r"[+-]\d\d:\d\d$|Z$", fecha):
            fecha += "+01:00" if fecha[5:7] in ("11", "12", "01", "02", "03") or (fecha[5:7] == "10" and fecha[8:10] >= "26") else "+02:00"
        de_emp = [r for r in rows if _misma_empresa(r["empresa"], emp)]
        cand = []
        if pto:
            pw = _palabras(pto)
            score = lambda r: len(pw & _palabras(r["puesto"])) / max(1, len(pw | _palabras(r["puesto"])))
            mejores = sorted(de_emp, key=score, reverse=True)
            if mejores and score(mejores[0]) >= 0.5 and (len(mejores) == 1 or score(mejores[0]) > score(mejores[1])):
                cand = [mejores[0]]
        else:
            pool = [r for r in de_emp if (r["decision"] in ("aplicar", "aplicar_detalle") if tipo == "aplicada" else r["decision"] == "aplicada")]
            if len(pool) == 1:
                cand = pool
            elif tipo == "aplicada" and not pool:
                # Sin ninguna marcada «Aplicar»: si la empresa solo tiene UNA oferta abierta sin clasificar, es esa.
                pend = [r for r in de_emp if r["decision"] == "pendiente" and r.get("activa") is not False]
                if len(pend) == 1:
                    cand = pend
        if cand:
            o = cand[0]
            if tipo == "aplicada":
                patch = {"decision": "aplicada", "aplicada_en": o["aplicada_en"] or fecha, "decidido_en": fecha}
            else:
                patch = {"resultado": tipo, "resultado_en": fecha, "resultado_nota": it.get("nota")}
                if o["decision"] != "aplicada":
                    patch.update(decision="aplicada", aplicada_en=o["aplicada_en"] or fecha)
            api("PATCH", f"empleo_ofertas?id=eq.{o['id']}", patch, "return=minimal")
            o.update(patch)
            log.append(f"{tipo}: {o['empresa']} — {o['puesto']}")
        else:
            api("POST", "empleo_candidaturas", {"empresa": emp, "fecha": fecha[:10], "puesto": pto or None,
                                                "fuente": "captura de correo", "resultado": None if tipo == "aplicada" else tipo,
                                                "nota": it.get("nota")}, "return=minimal")
            log.append(f"{tipo} (sin oferta concreta): {emp}{' — ' + pto if pto else ''}")
    print("\n".join(log))
    return log


def captura_hecha(cid, resultado):
    api("PATCH", f"empleo_capturas?id=eq.{cid}", {"procesada": True, "procesada_en": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                                                   "resultado": resultado, "imagen": "data:image/jpeg;base64,"}, "return=minimal")


if __name__ == "__main__":
    {"insertar": lambda: insertar(*sys.argv[2:]), "revalidar": revalidar,
     "para_resumir": lambda: para_resumir(sys.argv[2]), "aplicar_resumenes": lambda: aplicar_resumenes(*sys.argv[2:]),
     "limpiar_regla": limpiar_regla, "cuenta": cuenta, "duplicados": lambda: duplicados(sys.argv[2:] != ["--ver"]),
     "capturas": lambda: capturas(sys.argv[2]), "correos": lambda: correos(sys.argv[2]),
     "captura_hecha": lambda: captura_hecha(sys.argv[2], sys.argv[3])}[sys.argv[1]]()
