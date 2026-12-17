#!/usr/bin/env python3
"""Busca ofertas para la app Empleo y las deja listas para revisar.

Qué busca:
  - categoria "partner": Partner Program / Partner Management / Alliances /
    Channel / Ecosystem / Partner Enablement…
  - categoria "direccion": CTO y dirección técnica (VP/Head/Director of
    Engineering, Data, AI, Technology; Chief Data/AI Officer…)

Dónde (regla del usuario):
  - REMOTO que admita España: de cualquier empresa.
  - No remoto (España presencial/híbrido): solo empresas de Data & AI.

Fuentes:
  - Portales oficiales de las empresas de empleo/tools/empresas.json
    (APIs públicas de Greenhouse, Ashby, Lever, Workable, SmartRecruiters,
    Workday, Microsoft y Amazon).
  - LinkedIn (búsqueda pública, ubicación España) + ficha de cada oferta.
  - Bolsas de remoto: Remotive y Himalayas.

    python3 empleo/tools/buscar.py > /tmp/candidatas.json

Por partes (cada una < 10 min, para sesiones con límite de tiempo por comando):
    SIN_LINKEDIN=1 python3 empleo/tools/buscar.py > /tmp/c_portales.json
    for i in $(seq 1 32); do
      SIN_PORTALES=1 SIN_REMOTIVE=1 SIN_HIMALAYAS=1 LINKEDIN_LOTE=$i/32 \
        python3 empleo/tools/buscar.py > /tmp/c_li_$i.json
    done

Exploración (rondas extra hasta llegar a 35 nuevas):
    EXPLORAR=1 python3 empleo/tools/buscar.py > /tmp/r/c_exp_1.json
    ENCAJE_PARCIAL=1 EXPLORAR=1 python3 empleo/tools/buscar.py > /tmp/r/c_par_1.json   # tras 2 h

Imprime un array JSON. Cada candidata trae `enlaces` (enlace 1 = portal
oficial cuando existe, luego LinkedIn/agregadores), `modalidad`,
`remoto_claro`, `categoria`, `empresa_data_ai` y un extracto de la
descripción. No escribe en Supabase (eso lo hace la rutina tras revisar).
"""
import html
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
_CFG = open(os.path.join(HERE, "..", "config.js")).read()
SB_KEY = re.search(r'eyJ[^"]*', _CFG).group(0)
SB_URL = re.search(r"https://[a-z0-9]*\.supabase\.co", _CFG).group(0)


def _empresas():
    """Lista de compañías: la tabla empleo_empresas de Supabase es la fuente de
    verdad (la rutina añade ahí sin necesidad de hacer push); empresas.json es
    la copia de respaldo si Supabase no responde."""
    try:
        cfg = open(os.path.join(HERE, "..", "config.js")).read()
        key = re.search(r'eyJ[^"]*', cfg).group(0)
        url = re.search(r"https://[a-z0-9]*\.supabase\.co", cfg).group(0)
        # PostgREST devuelve como mucho 1000 filas por petición: hay que paginar
        # (con más de 1000 compañías, el resto se quedaba sin consultar).
        rows, off = [], 0
        while True:
            req = urllib.request.Request(url + "/rest/v1/empleo_empresas?select=nombre,sector,data_ai,top,ats,ats_token,portal_url"
                                         f"&activa=eq.true&order=nombre&limit=1000&offset={off}",
                                         headers={"apikey": key, "Authorization": "Bearer " + key})
            with urllib.request.urlopen(req, timeout=30) as r:
                page = json.load(r)
            rows += page
            if len(page) < 1000:
                break
            off += 1000
        if rows:
            return rows
    except Exception as ex:
        print(f"[aviso] empresas desde Supabase: {ex}; uso empresas.json", file=sys.stderr)
    return json.load(open(os.path.join(HERE, "empresas.json")))


EMPRESAS = _empresas()
if os.environ.get("SOLO_EMPRESAS"):  # p. ej. SOLO_EMPRESAS="Tinybird,EDB": solo esos portales
    _solo = {x.strip().lower() for x in os.environ["SOLO_EMPRESAS"].split(",")}
    EMPRESAS = [e for e in EMPRESAS if e["nombre"].lower() in _solo]

if os.environ.get("PORTALES_LOTE"):  # "i/n": solo el lote i de n de las compañías (cada orden < 10 min)
    _i, _n = map(int, os.environ["PORTALES_LOTE"].split("/"))
    EMPRESAS = EMPRESAS[_i - 1::_n]

PARTNER = re.compile(r"partner|alliance|alianzas|responsable de canal|gerente de canal|director de canal|channel|ecosystem|reseller|\bGSI\b|system integrator|\bISV\b", re.I)
PARTNER_NO = re.compile(r"business partner|people partner|hr partner|talent|recruit|\bHR\b|finance partner|payroll|design partner|accountant|counsel|legal|engineer\b|developer|scientist|\bSDR\b|sales development rep|marketing channels?|growth marketing|channel sales representative|product manager|funding|membership|client partner|partner funding|delivery partner|partner site|partner operations analyst|people operations|customer success partner|client success partner|care partner|junior partner|m&a|language|resource partner|customer care|coordinator|influencer|creator|omnichannel|technical lead|health partnership|student|physicist|product success|sales partner –|staffing|sponsorship|care representative|partner success manager ii", re.I)
LEAD = re.compile(r"\bCTO\b|chief technology|chief (data|ai|artificial intelligence|digital|product and technology|information) officer|\bCDO\b|\bCAIO\b|\bVP\b.{0,20}(engineering|technology|data|ai|machine learning|platform)|vice president.{0,20}(engineering|technology|data|ai)|head of (product )?(engineering|technology|data|ai|artificial intelligence|machine learning|ml|platform|r&d)|(engineering|technology|data|ai) director|director.{0,40}(engineering|technology|data|ai\b|machine learning|platform)|director de (tecnolog|ingenier|datos|ia\b)|director t[eé]cnico|responsable de (tecnolog|ingenier|datos)", re.I)
LEAD_NO = re.compile(r"intern|becari|junior|assistant|recruit|talent|account executive|sales engineer|data ?center|facilities|construction|operations", re.I)
SPAIN = re.compile(r"spain|españa|espana|madrid|barcelona|valencia|m[aá]laga|sevilla|seville|bilbao|zaragoza|alicante|iberia|\bESP\b", re.I)
EUROPE = re.compile(r"emea|europe|european union|\beu\b|southern europe|iberia|cet\b|anywhere|worldwide|global", re.I)
REMOTE = re.compile(r"remote|remoto|teletrabajo|en remoto|work from home|distributed|home[- ]based|home office", re.I)
FULL_REMOTE_ES = re.compile(r"(remote|remoto|teletrabajo)[^.\n]{0,40}(spain|españa|espana)|(spain|españa)[^.\n]{0,30}(remote|remoto)|100\s?% (remote|remoto)|fully remote|full[- ]remote|remote[- ]first|teletrabajo total|remoto total", re.I)
HYBRID = re.compile(r"hybrid|híbrid|hibrid", re.I)
ONSITE = re.compile(r"on[- ]?site|in[- ]office|presencial", re.I)

DEVREL = re.compile(r"developer relations|devrel|developer advocate|advocate|evangelist|developer experience|developer community|community (manager|lead).{0,20}(developer|technical)|developer marketing|technical community", re.I)
ARQ = re.compile(r"solutions? architect|solution engineer|solutions engineer|sales engineer|customer engineer|pre-?sales|solutions? consultant|value (engineer|consultant)|technology specialist|consultor de soluciones|field cto|forward[- ]deployed|technical account manager|cloud solution architect|ai architect|technical specialist|solution specialist.{0,30}(technical|architect)|arquitecto de soluciones|ingeniero de preventa|preventa|deployment (strategist|engineer)|customer architect|arquitecto (de )?(ia|inteligencia artificial|cloud)", re.I)
SALES = re.compile(r"account executive|client partner|director of sales|account manager|account director|enterprise sales|strategic account|sales (director|manager|executive|lead|specialist)|business development (manager|director|lead|executive)|director of business development|go[- ]to[- ]market|\bGTM\b|country (manager|lead|director)|territory manager|client director|commercial (director|lead|manager)|director comercial|ejecutivo de cuentas|gerente de cuentas|digital (solution|sales)|solution (area )?specialist|specialist.{0,20}(sales|azure|ai|cloud|data)|industry (lead|director|executive)|head of sales|vp.{0,10}sales|sales leader|sales representative|adoption (lead|manager|specialist)", re.I)
EXEC = re.compile(r"country (manager|lead|director|head|general manager)|general manager|managing director|director general|"
                  r"directora? general|\bCEO\b|chief executive|\bCOO\b|chief operating|\bCRO\b|chief revenue|chief commercial|"
                  r"\bCCO\b|chief business|chief growth|chief customer|chief sales|\bCMO\b|chief marketing|chief strategy|"
                  r"\bpresident\b|\b(s?vp|evp|avp)\b|vice[- ]president|head of (sales|revenue|gtm|go[- ]to[- ]market|business|growth|"
                  r"commercial|emea|europe|iberia|spain|southern europe|international|expansion|enterprise|market)|"
                  r"head of .{0,25}(spain|iberia|españa|southern europe|emea)|(regional|area|sales|commercial|business|country|"
                  r"market|enterprise) director|director,? (sales|commercial|business|emea|iberia|spain)|"
                  r"director (comercial|general|de ventas|de negocio|de desarrollo de negocio|de expansión)|"
                  r"responsable de (ventas|negocio|expansión)|(market|launch|expansion) lead", re.I)
EXEC_NO = re.compile(r"intern|becari|junior|assistant|asistente|chief of staff|people|\bHR\b|human resources|talent|recruit|"
                     r"finance|financial|\bCFO\b|legal|counsel|accounting|payroll|procurement|facilities|data ?center|"
                     r"construction|security officer|\bCISO\b|compliance|tax|treasury|engineer|engineering|technology|"
                     r"product|design|\bIT\b|research|clinical|medical|nurse|student", re.I)
NEW_NO = re.compile(r"intern|becari|junior|graduate|trainee|\bSDR\b|\bBDR\b|sales development|inside sales|sales operations|sales ops|deal desk|enablement specialist|recruit|talent|support engineer|customer support|software engineer|site reliability|data center|technician|payroll|accounts? (payable|receivable)|finance", re.I)
TOP_NAMES = set()

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36"}
DATA_AI_NAMES = {e["nombre"].lower() for e in EMPRESAS if e["data_ai"]}
TOP_NAMES = {e["nombre"].lower() for e in EMPRESAS if e.get("top")}
DATA_AI_HINT = re.compile(r"\bAI\b|artificial intelligence|inteligencia artificial|machine learning|\bdata\b|datos|analytics|\bLLM|genai|cloud", re.I)


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def get(url, data=None, headers=None, raw=False, tries=3):
    h = {**UA, "Accept": "text/html" if raw else "application/json"}
    h.update(headers or {})
    for i in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers=h)
            with urllib.request.urlopen(req, timeout=30) as r:
                b = r.read().decode("utf-8", "replace")
                return b if raw else json.loads(b)
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and i < tries - 1:
                time.sleep(min(5 * (i + 1), 12) if tries <= 3 else 1.5 * (i + 1))
                continue
            raise


def text(s, n=4000):
    s = re.sub(r"<[^>]+>", " ", html.unescape(html.unescape(s or "")))
    return re.sub(r"\s+", " ", s).strip()[:n]


def categoria(title):
    """partner | direccion | ejecutivo | devrel | arquitecto | sales (o None)."""
    if LEAD.search(title) and not LEAD_NO.search(title):
        return "direccion"
    if re.search(r"partner solutions? architect|partner (sales|technical) (engineer|architect)", title, re.I):
        return "partner"
    if PARTNER.search(title) and not PARTNER_NO.search(title):
        return "partner"
    if EXEC.search(title) and not EXEC_NO.search(title):
        return "ejecutivo"
    if NEW_NO.search(title):
        return None
    if DEVREL.search(title):
        return "devrel"
    if ARQ.search(title):
        return "arquitecto"
    if SALES.search(title):
        return "sales"
    return None


def modalidad(loc, desc, workplace=None):
    w = (workplace or "").lower()
    blob = f"{loc} {desc}"
    if w in ("remote",) or re.search(r"remote|remoto", loc, re.I):
        return "remoto"
    if w == "hybrid" or HYBRID.search(loc):
        return "hibrido"
    if FULL_REMOTE_ES.search(desc):
        return "remoto"
    if (EUROPE.search(loc) or SPAIN.search(loc)) and REMOTE.search(desc) and not HYBRID.search(desc):
        return "remoto"
    if HYBRID.search(desc):
        return "hibrido"
    if w in ("onsite", "on-site") or ONSITE.search(loc):
        return "presencial"
    return "desconocido"


def evaluar(o):
    """Decide si la candidata cumple la regla y rellena modalidad/flags."""
    cat = categoria(o["puesto"])
    if not cat:
        return None
    loc, desc = o.get("ubicacion", ""), o.get("descripcion", "")
    mod = modalidad(loc, desc, o.get("workplace"))
    in_spain = bool(SPAIN.search(loc))
    remote_eu = mod == "remoto" and (in_spain or EUROPE.search(loc) or SPAIN.search(desc[:3000]))
    data_ai = o.get("empresa_data_ai")
    if data_ai is None:
        data_ai = o["empresa"].lower() in DATA_AI_NAMES
    top = o.get("empresa_top")
    if top is None:
        top = o["empresa"].lower() in TOP_NAMES
    if cat in ("partner", "direccion", "ejecutivo"):
        # Remoto que admita España: cualquier empresa. En España no remoto: solo Data & AI.
        ok = remote_eu or (in_spain and data_ai)
    else:
        # Sales / Solution Architect / DevRel: en las TOP todo lo de España + remoto;
        # en el resto de Data & AI, solo remoto que admita España.
        ok = (top and (in_spain or remote_eu)) or (data_ai and remote_eu)
    if not ok:
        return None
    o.update(categoria=cat, modalidad=mod, empresa_data_ai=bool(data_ai), empresa_top=bool(top),
             remoto_claro=bool(mod == "remoto" and (in_spain or re.search(r"spain|españa", desc, re.I))
                               and (REMOTE.search(loc) or REMOTE.search(o["puesto"]) or FULL_REMOTE_ES.search(desc)
                                    or (o.get("workplace") or "").lower() == "remote")))
    return o


# ENCAJE_PARCIAL=1: además de las que cumplen la regla, devuelve las que casi
# la cumplen, marcadas encaje="parcial" con el motivo. `guardar.py insertar`
# solo las admite tras 2 h de rutina y hasta completar 35 nuevas.
PARCIAL = bool(os.environ.get("ENCAJE_PARCIAL"))
AFIN = re.compile(r"business development|bizdev|strategic (accounts?|initiatives)|go[- ]to[- ]market|\bGTM\b|"
                  r"customer success (director|lead|head)|head of customer success|technical account manager|"
                  r"solutions? consultant|pre-?sales|product (lead|director|manager).{0,20}\b(AI|ML|data|platform)\b|"
                  r"director de (negocio|expansi[oó]n|innovaci[oó]n|operaciones)|desarrollo de negocio|"
                  r"head of (growth|operations|revenue|expansion)|account director|key account", re.I)
TECH = re.compile(r"software|saas|cloud|internet|information technology|IT services|computer|tech|digital|cyber|"
                  r"semiconductor|telecom|data|\bAI\b|inteligencia artificial|machine learning|plataforma", re.I)
SENIOR = re.compile(r"manager|director|head|lead|principal|senior|sr\.?|VP|vice|chief|responsable|jefe|gerente", re.I)
AFIN_NO = re.compile(r"\b(intern|internship|becari|junior|jr\.?|SDR|BDR|assistant|asistente|trainee|graduate|representative|specialist|associate)\b", re.I)


def evaluar_parcial(o):
    """Casi-encajes: puesto del perfil fuera de la regla de empresa, o puesto afín en España/remoto."""
    t = o["puesto"]
    if AFIN_NO.search(t):
        return None
    cat = categoria(t)
    loc, desc = o.get("ubicacion", ""), o.get("descripcion", "")
    mod = modalidad(loc, desc, o.get("workplace"))
    in_spain = bool(SPAIN.search(loc))
    remote_eu = mod == "remoto" and (in_spain or EUROPE.search(loc) or SPAIN.search(desc[:3000]))
    if not (in_spain or remote_eu):
        return None  # nunca ubicaciones incompatibles con España
    data_ai = bool(o.get("empresa_data_ai")) or o["empresa"].lower() in DATA_AI_NAMES
    tech = data_ai or bool(TECH.search(o.get("industria", "") + " " + o["empresa"] + " " + desc[:1500]))
    if not tech:
        return None  # parcial sí, pero siempre empresa tecnológica
    if cat in ("partner", "direccion", "ejecutivo"):
        motivo = "Empresa tecnológica fuera de Data & AI, en España sin remoto"
    elif cat:
        if not (data_ai and SENIOR.search(t)):
            return None
        motivo = "Empresa Data & AI (no Top AI) y no es remoto"
    elif AFIN.search(t) and SENIOR.search(t):
        cat = "ejecutivo" if re.search(r"director|head|VP|vice", t, re.I) else (
            "arquitecto" if re.search(r"technical|consultant|pre-?sales|product", t, re.I) else "sales")
        motivo = "Puesto afín a tu perfil (" + AFIN.search(t).group(0) + ")"
    else:
        return None
    o.update(categoria=cat, modalidad=mod, empresa_data_ai=bool(o.get("empresa_data_ai")),
             empresa_top=bool(o.get("empresa_top")), encaje="parcial", encaje_motivo=motivo,
             remoto_claro=bool(mod == "remoto" and in_spain))
    return o


# ---------- portales oficiales ----------

def greenhouse(e):
    out = []
    for j in get(f"https://boards-api.greenhouse.io/v1/boards/{e['ats_token']}/jobs?content=true")["jobs"]:
        if not categoria(j["title"]):
            continue
        loc = (j.get("location") or {}).get("name", "")
        loc += " / " + " / ".join(o.get("name", "") for o in j.get("offices", []))
        out.append(dict(puesto=j["title"], ubicacion=loc.strip(" /"), url=j["absolute_url"],
                        fecha=(j.get("first_published") or j.get("updated_at") or "")[:10],
                        descripcion=text(j.get("content"))))
    return out


def ashby(e):
    out = []
    for j in get(f"https://api.ashbyhq.com/posting-api/job-board/{e['ats_token']}")["jobs"]:
        if not categoria(j["title"]):
            continue
        locs = [j.get("location", "")] + [s.get("location", "") for s in j.get("secondaryLocations", [])]
        loc = " / ".join(filter(None, locs))
        wp = "remote" if j.get("isRemote") or j.get("workplaceType") == "Remote" else (j.get("workplaceType") or "")
        out.append(dict(puesto=j["title"], ubicacion=loc, url=j["jobUrl"], workplace=wp,
                        fecha=(j.get("publishedAt") or "")[:10],
                        descripcion=text(j.get("descriptionPlain") or j.get("descriptionHtml"))))
    return out


def lever(e):
    out = []
    for j in get(f"https://api.lever.co/v0/postings/{e['ats_token']}?mode=json"):
        if not categoria(j["text"]):
            continue
        c = j.get("categories", {})
        loc = " / ".join(c.get("allLocations") or [c.get("location", "")])
        out.append(dict(puesto=j["text"], ubicacion=loc, url=j["hostedUrl"], workplace=j.get("workplaceType"),
                        fecha=time.strftime("%Y-%m-%d", time.gmtime(j.get("createdAt", 0) / 1000)),
                        descripcion=text(j.get("descriptionPlain"))))
    return out


def workable(e):
    out = []
    d = get(f"https://apply.workable.com/api/v1/widget/accounts/{e['ats_token']}")
    for j in d.get("jobs", []):
        if not categoria(j["title"]):
            continue
        loc = ", ".join(filter(None, [j.get("city"), j.get("state"), j.get("country")]))
        out.append(dict(puesto=j["title"], ubicacion=loc, url=j.get("shortlink") or j.get("url"),
                        workplace="remote" if j.get("telecommuting") else "", fecha=j.get("published_on")))
    return out


def rippling(e):
    out = []
    for j in get(f"https://api.rippling.com/platform/api/ats/v1/board/{e['ats_token']}/jobs"):
        if not categoria(j["name"]):
            continue
        loc = (j.get("workLocation") or {}).get("label", "")
        out.append(dict(puesto=j["name"], ubicacion=loc, url=j["url"],
                        workplace="remote" if re.search(r"remote", loc + j["name"], re.I) else ""))
    return out


def smartrecruiters(e):
    out = []
    for q in ("partner", "alliance", "channel", "CTO", "head of", "director", "VP"):
        d = get(f"https://api.smartrecruiters.com/v1/companies/{e['ats_token']}/postings?limit=100&q={urllib.parse.quote(q)}")
        for j in d.get("content", []):
            if not categoria(j["name"]):
                continue
            l = j.get("location", {})
            loc = ", ".join(filter(None, [l.get("city"), l.get("country")])) + (" (Remote)" if l.get("remote") else "")
            out.append(dict(puesto=j["name"], ubicacion=loc,
                            url=f"https://jobs.smartrecruiters.com/{e['ats_token']}/{j['id']}",
                            workplace="remote" if l.get("remote") else ("hybrid" if l.get("hybrid") else ""),
                            fecha=(j.get("releasedDate") or "")[:10]))
    return out


def workday(e):
    host, site = e["ats_token"].split("/", 1)
    api = f"https://{host}/wday/cxs/{host.split('.')[0]}/{site}"
    out, seen = [], set()
    qs = ["partner Spain", "partner EMEA", "partner remote", "alliances", "channel Spain", "channel EMEA",
          "ecosystem", "CTO", "head of engineering", "director engineering Spain", "head of data", "VP engineering"]
    if e.get("top"):
        qs += ["Spain", "Madrid", "Barcelona", "Spain Remote", "solutions architect", "developer relations",
               "developer advocate", "account manager Spain", "sales Spain", "sales EMEA remote", "architect EMEA remote", "country manager", "general manager Spain", "head of sales Spain"]
    t0 = time.time()
    tope = float(os.environ.get("WORKDAY_MAX", "180"))  # s por empresa: con 429 en bucle un Workday bloqueaba el lote > 10 min
    for q in qs:
        if time.time() - t0 > tope:
            log(f"[aviso] {e['nombre']}: Workday corta por tiempo ({int(tope)} s)")
            break
        body = json.dumps({"appliedFacets": {}, "limit": 20, "offset": 0, "searchText": q}).encode()
        # Workday responde 429 de forma intermitente: una búsqueda fallida no
        # debe tirar todo el portal (antes se perdía la empresa entera).
        try:
            posts = get(api + "/jobs", body, {"Content-Type": "application/json"}, tries=6).get("jobPostings", [])
        except Exception as ex:
            fallos = locals().get("fallos", 0) + 1
            if fallos > len(qs) // 2:
                raise
            continue
        for j in posts:
            url = f"https://{host}/{site}{j.get('externalPath', '')}"
            if url in seen or not categoria(j.get("title", "")):
                continue
            seen.add(url)
            loc = j.get("locationsText", "") + " " + j["externalPath"].split("/")[2]
            desc = ""
            if time.time() - t0 < tope + 60 and (re.match(r"\d+ Locations", j.get("locationsText", "")) or SPAIN.search(loc) or REMOTE.search(loc)):
                try:
                    info = get(api + j["externalPath"], tries=5).get("jobPostingInfo", {})
                    loc = " / ".join([info.get("location", "")] + info.get("additionalLocations", []))
                    desc = text(info.get("jobDescription"))
                except Exception:
                    pass
            out.append(dict(puesto=j["title"], ubicacion=loc, url=url, descripcion=desc,
                            fecha_txt=j.get("postedOn")))
    return out


def eightfold(e):
    """Portales Eightfold (Microsoft, Qualcomm…): ats_token = "host|dominio".
    Lee todas las ofertas con ubicación España paginando, más búsquedas remotas."""
    host, dom = (e["ats_token"].split("|") + [""])[:2] if "|" in (e["ats_token"] or "") else \
        ("apply.careers.microsoft.com", "microsoft.com")
    out, seen = [], set()
    for q, loc in [("", "Spain"), ("remote", "Europe"), ("partner", "Europe"), ("developer relations", "Europe")]:
        for start in range(0, 600, 10):
            d = None
            for i in range(5):
                try:
                    d = get(f"https://{host}/api/pcsx/search?domain={dom}&query={urllib.parse.quote(q)}&location={loc}&start={start}&sort_by=timestamp")
                    break
                except Exception:
                    time.sleep(15 * (i + 1))
            if not d:
                log(f"[aviso] {e['nombre']}: sin respuesta en {q!r} start={start}")
                break
            pos = d.get("data", {}).get("positions", [])
            if not pos:
                break
            for j in pos:
                if j["id"] in seen or not categoria(j["name"]):
                    continue
                seen.add(j["id"])
                locs = " / ".join(j.get("locations", []))
                if loc != "Spain" and not SPAIN.search(locs) and "remote" not in (j.get("workLocationOption") or "").lower():
                    continue
                out.append(dict(puesto=j["name"], ubicacion=locs, url=f"https://{host}" + j["positionUrl"],
                                workplace=j.get("workLocationOption"),
                                fecha=time.strftime("%Y-%m-%d", time.gmtime(j["postedTs"]))))
            time.sleep(2.5)
            if loc != "Spain" and start >= 50:
                break
    return out


def microsoft(e):
    return eightfold(e)


def google(e):
    """Google Careers: los datos van incrustados en la página (AF_initDataCallback ds:1)."""
    out = []
    for page in range(1, 40):
        s = get(f"https://www.google.com/about/careers/applications/jobs/results/?location=Spain&page={page}", raw=True)
        i = s.find("AF_initDataCallback({key: 'ds:1'")
        if i < 0:
            break
        j = s.find("data:", i) + 5
        d = json.loads(s[j:s.find(", sideChannel", j)])
        jobs = d[0] or []
        for x in jobs:
            title = x[1]
            if not categoria(title):
                continue
            locs = " / ".join(l[0] for l in (x[9] or []))
            remote = bool(x[16] == 1 or "remote" in json.dumps(x[18]).lower())
            slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
            out.append(dict(puesto=title, ubicacion=locs + (" (Remote)" if remote else ""),
                            url=f"https://www.google.com/about/careers/applications/jobs/results/{x[0]}-{slug}",
                            workplace="remote" if remote else "",
                            fecha=time.strftime("%Y-%m-%d", time.gmtime((x[12] or [0])[0])),
                            descripcion=text((x[10] or [None, ""])[1]) + " " + text((x[3] or [None, ""])[1])))
        if len(jobs) < 20:
            break
        time.sleep(1)
    return out


def amazon(e):
    out = []
    for off in range(0, 1000, 100):
        d = get(f"https://www.amazon.jobs/en/search.json?result_limit=100&offset={off}&country=ESP"
                "&business_category%5B%5D=amazon-web-services")
        jobs = d.get("jobs", [])
        for j in jobs:
            if not categoria(j["title"]):
                continue
            out.append(dict(puesto=j["title"], ubicacion=(j.get("normalized_location") or j.get("location", "")) + ", Spain",
                            url="https://www.amazon.jobs" + j["job_path"], fecha_txt=j.get("posted_date"),
                            descripcion=text(j.get("description"))))
        if off + 100 >= (d.get("hits") or 0):
            break
    return out


HANDLERS = dict(google=google, eightfold=eightfold, greenhouse=greenhouse, ashby=ashby, lever=lever, workable=workable,
                smartrecruiters=smartrecruiters, workday=workday, microsoft=microsoft, amazon=amazon, rippling=rippling)


def portales():
    def run(e):
        f = HANDLERS.get(e["ats"])
        if not f:
            return []
        try:
            res = f(e)
        except Exception as ex:
            log(f"[aviso] {e['nombre']}: {ex}")
            return []
        for o in res:
            o.update(empresa=e["nombre"], empresa_data_ai=e["data_ai"], empresa_top=bool(e.get("top")), sector=e["sector"],
                     fuente=f"portal oficial {e['nombre']}")
        return res
    with ThreadPoolExecutor(12) as ex:
        return [o for r in ex.map(run, EMPRESAS) for o in r]


# ---------- LinkedIn (búsqueda pública) ----------

LI_QUERIES = [
    "partner manager", "partner development manager", "partner program", "partnerships manager",
    "alliances manager", "alliance director", "channel manager", "channel partner", "ecosystem manager",
    "partner enablement", "partner success", "head of partnerships", "director of partnerships",
    "CTO", "chief technology officer", "VP engineering", "head of engineering", "director of engineering",
    "head of data", "head of AI", "chief data officer", "head of machine learning", "director de tecnología",
    "partner manager remote", "CTO remote", "head of engineering remote", "partnerships remote",
    "responsable de partners", "gerente de canal", "director de alianzas", "director técnico",
    "responsable de alianzas", "jefe de ingeniería", "director de ingeniería", "channel account manager",
    "partner account manager", "partner sales", "alliances", "VP of engineering", "fractional CTO",
    "head of data science", "director de datos", "head of platform",
    "solutions architect", "solution architect AI", "solution consultant", "solutions consultant", "value engineer", "developer relations", "developer advocate", "evangelist",
    "sales engineer", "customer engineer", "presales AI", "preventa", "enterprise account executive AI",
    "account executive cloud", "field CTO",
    "country manager", "general manager", "managing director", "director general", "director comercial",
    "head of sales", "VP sales", "head of EMEA", "head of Iberia", "CEO", "COO", "chief revenue officer",
    "country manager remote", "general manager remote",
]
LI_REMOTE_EU = ["partner manager", "partnerships", "alliances", "channel manager", "CTO",
                "head of engineering", "VP engineering", "director of engineering", "head of data", "head of AI",
                "solutions architect", "solution consultant", "developer relations", "developer advocate", "sales engineer",
                "country manager", "general manager", "head of sales", "VP sales", "managing director"]


def _li_conocidas():
    """IDs de LinkedIn de todas las ofertas ya guardadas (enlace 1 o cualquier enlace)."""
    ids, off = set(), 0
    try:
        while True:
            req = urllib.request.Request(f"{SB_URL}/rest/v1/empleo_ofertas?select=url,enlaces&order=id&limit=1000&offset={off}",
                                         headers={"apikey": SB_KEY, "Authorization": f"Bearer {SB_KEY}"})
            rows = json.load(urllib.request.urlopen(req, timeout=30))
            for r in rows:
                for u in [r.get("url")] + [e.get("url") for e in (r.get("enlaces") or []) if isinstance(e, dict)]:
                    m = re.search(r"linkedin\.com/jobs/view/[^?#]*?(\d+)/?(?:[?#]|$)", u or "")
                    if m:
                        ids.add(m.group(1))
            if len(rows) < 1000:
                break
            off += 1000
    except Exception as ex:
        log("[aviso] ofertas conocidas de LinkedIn", ex)
    return ids


def linkedin(busquedas=None, max_pag=400):
    found = {}
    if busquedas is None:
        busquedas = [(q, {"location": "Spain"}) for q in LI_QUERIES] + \
                    [(q, {"location": "European Union", "f_WT": "2"}) for q in LI_REMOTE_EU]
        # LINKEDIN_LOTE="i/n": solo el lote i de n (para que cada ejecución dure < 10 min).
        lote = os.environ.get("LINKEDIN_LOTE")
        if lote:
            i, n = map(int, lote.split("/"))
            busquedas = busquedas[i - 1::n]
    # LINKEDIN_LIMITE=<seg>: tope de tiempo. Cuando LinkedIn responde 429 a
    # menudo un lote puede pasar de 10 min y perderse entero; con el tope se
    # dejan de pedir listados al 45 % del tiempo y fichas al 100 %, y se
    # devuelve lo leído hasta entonces (las ofertas sin ficha se descartan).
    limite = float(os.environ.get("LINKEDIN_LIMITE", 0))
    # LINKEDIN_RECIENTES=<seg>: solo ofertas publicadas en los últimos <seg>
    # segundos (filtro f_TPR de LinkedIn; 604800 = una semana). Los listados
    # quedan mucho más cortos y en una rutina diaria caben todas las consultas
    # del lote antes del tope de tiempo, en vez de solo la primera.
    recientes = os.environ.get("LINKEDIN_RECIENTES")
    if recientes:
        busquedas = [(q, {**extra, "f_TPR": "r" + recientes, "sortBy": "DD"}) for q, extra in busquedas]
    # LINKEDIN_MAX_PAG=<n>: tope de páginas (de 10) por consulta, para que una
    # sola consulta muy larga no se coma el tiempo de las demás del lote.
    if os.environ.get("LINKEDIN_MAX_PAG"):
        max_pag = int(os.environ["LINKEDIN_MAX_PAG"]) * 10
    t0 = time.time()
    fuera = lambda frac=1.0: bool(limite) and time.time() - t0 > limite * frac
    for q, extra in busquedas:
        vacias = 0
        for start in range(0, max_pag, 10):
            if fuera(0.45):
                log("[li] tope de tiempo en listados:", q, start)
                break
            try:
                s = get("https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?"
                        + urllib.parse.urlencode({"keywords": q, "start": start, **extra}), raw=True)
            except Exception as ex:
                log("[aviso] LinkedIn", q, start, ex)
                time.sleep(20)
                continue
            cards = s.split("<li>")[1:]
            if not cards:
                break
            nuevos = 0
            for c in cards:
                t = re.search(r'base-search-card__title">\s*(.*?)\s*<', c, re.S)
                co = re.search(r'base-search-card__subtitle">.*?>\s*(.*?)\s*<', c, re.S)
                l = re.search(r'job-search-card__location">\s*(.*?)\s*<', c, re.S)
                u = re.search(r'href="(https://[a-z]+\.linkedin\.com/jobs/view/[^"?]*)', c)
                d = re.search(r'datetime="([^"]*)"', c)
                if not (t and co and u):
                    continue
                title = html.unescape(t.group(1))
                if not (categoria(title) or (PARCIAL and AFIN.search(title))):
                    continue
                jid = re.search(r"(\d+)$", u.group(1)).group(1)
                if jid in found:
                    continue
                nuevos += 1
                found[jid] = dict(puesto=title, empresa=html.unescape(co.group(1)).strip(),
                                  ubicacion=html.unescape(l.group(1)).strip() if l else "",
                                  url=u.group(1).replace("es.linkedin.com", "www.linkedin.com"),
                                  fecha=d.group(1) if d else None, fuente="LinkedIn", jid=jid,
                                  consulta=f"{q} @ {extra.get('location', '')}{' remoto' if extra.get('f_WT') == '2' else ''}")
            # corta cuando varias páginas seguidas no aportan títulos válidos nuevos
            vacias = vacias + 1 if not nuevos else 0
            if vacias >= 4:
                break
            time.sleep(1.2)
    # Las ofertas de LinkedIn que ya están en empleo_ofertas no aportan nada nuevo
    # (insertar solo volvería a fusionar el mismo enlace): no se leen sus fichas,
    # que es lo que más tarda. SIN_SALTAR_CONOCIDAS=1 lo desactiva.
    if not os.environ.get("SIN_SALTAR_CONOCIDAS"):
        conocidas = _li_conocidas()
        antes = len(found)
        found = {j: o for j, o in found.items() if j not in conocidas}
        log(f"[li] {antes - len(found)} ya conocidas (sin leer ficha)")
    log(f"[li] {len(found)} ofertas en listados; leyendo fichas…")

    def ficha(o):
        if fuera():
            o["_sin_ficha"] = True
            return o
        try:
            s = get(f"https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/{o['jid']}", raw=True)
        except Exception:
            time.sleep(8)
            try:
                s = get(f"https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/{o['jid']}", raw=True)
            except Exception:
                return o
        m = re.search(r'show-more-less-html__markup[^>]*>(.*?)</div>', s, re.S)
        o["descripcion"] = text(m.group(1)) if m else ""
        ind = re.findall(r'description__job-criteria-subheader">\s*Industries\s*</h3>\s*<span[^>]*>(.*?)</span>', s, re.S)
        o["industria"] = text(ind[0]) if ind else ""
        ext = re.search(r'"(https?://[^"]+)"[^>]*>\s*<[^>]*>\s*Apply', s)
        if ext and "linkedin.com" not in ext.group(1):
            o["url_externa"] = html.unescape(ext.group(1))
        time.sleep(0.6)
        return o

    with ThreadPoolExecutor(int(os.environ.get("FICHAS_HILOS", 6))) as ex:
        res = list(ex.map(ficha, found.values()))
    if limite:
        n = len(res)
        res = [o for o in res if not o.pop("_sin_ficha", False)]
        if n - len(res):
            log(f"[li] tope de tiempo: {n - len(res)} fichas sin leer (descartadas)")
    for o in res:
        o["empresa_data_ai"] = (o["empresa"].lower() in DATA_AI_NAMES
                                or bool(DATA_AI_HINT.search(o.get("industria", "") + " " + o["empresa"])))
    return res


# ---------- exploración aleatoria ----------
# EXPLORAR=1: cada ejecución prueba ~14 búsquedas nuevas al azar (sinónimos de
# los perfiles x ciudades/zonas x filtros), evitando las ya probadas en los
# últimos 14 días y repitiendo más las que en el pasado trajeron ofertas nuevas.
# Lo que rinde cada búsqueda lo apunta `guardar.py insertar` en empleo_busquedas.

EXP_TITULOS = [
    "strategic partnerships", "partner ecosystem", "technology partner manager", "ISV partner manager",
    "GSI alliances", "SI partner manager", "cloud alliances", "AWS partner", "Microsoft partner manager",
    "partner marketing manager", "channel sales director", "distribution manager", "reseller manager",
    "business development director AI", "business development manager cloud", "head of business development",
    "GTM lead", "go to market manager", "AI sales", "AI account executive", "enterprise sales director",
    "sales director Iberia", "sales manager Spain", "regional sales manager EMEA", "regional director",
    "solutions engineer", "principal solutions architect", "cloud architect presales", "AI architect",
    "technical account manager", "customer engineer AI", "pre-sales engineer", "forward deployed engineer",
    "solutions consultant AI", "field engineer AI", "head of solutions engineering",
    "developer advocate AI", "developer relations engineer", "head of developer relations", "community lead developer",
    "technical evangelist", "developer experience lead",
    "chief AI officer", "head of AI engineering", "VP technology", "director de tecnología IA", "director de datos e IA",
    "director de innovación", "head of technology", "engineering director", "VP data", "head of analytics",
    "country lead Spain", "country director", "head of Spain", "director de negocio", "director de expansión",
    "director de desarrollo de negocio", "responsable de alianzas estratégicas", "responsable de canal",
    "gerente de alianzas", "director de ventas", "jefe de ventas", "director de preventa", "arquitecto de soluciones",
    "general manager Iberia", "VP EMEA", "head of southern Europe", "managing director Spain",
]
EXP_ZONAS = [
    {"location": "Spain"}, {"location": "Madrid"}, {"location": "Barcelona"}, {"location": "Valencia"},
    {"location": "Málaga"}, {"location": "Bilbao"}, {"location": "Sevilla"},
    {"location": "Spain", "f_WT": "2"}, {"location": "European Union", "f_WT": "2"},
    {"location": "EMEA", "f_WT": "2"}, {"location": "Europe", "f_WT": "2"},
]
EXP_FILTROS = [{}, {"f_TPR": "r604800"}, {"f_TPR": "r2592000"}, {"sortBy": "DD"}, {"f_E": "5"}, {"f_E": "4"}]


def explorar():
    import random
    rnd = random.Random(os.environ.get("EXPLORAR_SEMILLA") or time.time())
    hechas, rinden = set(), {}
    try:
        desde = time.strftime("%Y-%m-%d", time.gmtime(time.time() - 14 * 86400))
        req = urllib.request.Request(f"{SB_URL}/rest/v1/empleo_busquedas?select=consulta,nuevas&created_at=gte.{desde}",
                                     headers={"apikey": SB_KEY, "Authorization": f"Bearer {SB_KEY}"})
        for r in json.load(urllib.request.urlopen(req, timeout=30)):
            hechas.add(r["consulta"])
            q = r["consulta"].split(" @ ")[0]
            rinden[q] = rinden.get(q, 0) + (r["nuevas"] or 0)
    except Exception as ex:
        log("[aviso] historial de búsquedas", ex)
    titulos = EXP_TITULOS + LI_QUERIES
    # Lo que más enseña es a qué aplica el usuario (🎯 Aplicar, 🔍 En detalle, ✅ Aplicado):
    # cada búsqueda que trajo una de esas, o cuyo título se parece al puesto, pesa mucho más.
    # Descartar NO penaliza (a menudo descarta porque ya aplicó a esa empresa o va a aplicar a otra).
    interes = {}
    try:
        req = urllib.request.Request(f"{SB_URL}/rest/v1/empleo_ofertas?select=puesto,consulta"
                                     "&decision=in.(aplicar,aplicar_detalle,aplicada)&limit=5000",
                                     headers={"apikey": SB_KEY, "Authorization": f"Bearer {SB_KEY}"})
        for r in json.load(urllib.request.urlopen(req, timeout=30)):
            if r.get("consulta"):
                q = r["consulta"].split(" @ ")[0]
                interes[q] = interes.get(q, 0) + 2
            pto = r["puesto"] or ""
            for t in titulos:
                if re.search(r"\b" + re.escape(t) + r"\b", pto, re.I):
                    interes[t] = interes.get(t, 0) + 1
    except Exception as ex:
        log("[aviso] ofertas de interés", ex)
    pesos = [1 + 3 * min(rinden.get(t, 0), 5) + 4 * min(interes.get(t, 0), 10) for t in titulos]
    log("[explorar] más peso por tus candidaturas:", ", ".join(f"{t} ({n})" for t, n in sorted(interes.items(), key=lambda x: -x[1])[:10]))
    elegidas, intentos = [], 0
    while len(elegidas) < int(os.environ.get("EXPLORAR_N", "14")) and intentos < 500:
        intentos += 1
        q = rnd.choices(titulos, pesos)[0]
        z = dict(rnd.choice(EXP_ZONAS), **rnd.choice(EXP_FILTROS))
        clave = f"{q} @ {z.get('location', '')}{' remoto' if z.get('f_WT') == '2' else ''}"
        if clave in hechas and rnd.random() < 0.85:
            continue
        hechas.add(clave)
        elegidas.append((q, z))
    log("[explorar]", "; ".join(f"{q} @ {z}" for q, z in elegidas))
    res = linkedin(elegidas, max_pag=150)
    for o in res:
        o["fuente_exploracion"] = True
    return res


# ---------- bolsas de remoto ----------

def remotive():
    out = []
    for q in ("partner", "alliances", "channel", "CTO", "head of engineering", "VP engineering", "head of data",
              "solutions architect", "developer relations", "developer advocate", "sales engineer",
              "country manager", "general manager", "head of sales"):
        try:
            d = get("https://remotive.com/api/remote-jobs?search=" + urllib.parse.quote(q))
        except Exception as ex:
            log("[aviso] Remotive", ex)
            continue
        for j in d.get("jobs", []):
            loc = j.get("candidate_required_location", "")
            if not (SPAIN.search(loc) or EUROPE.search(loc)):
                continue
            out.append(dict(puesto=j["title"], empresa=j["company_name"], ubicacion=f"Remoto ({loc})",
                            url=j["url"], workplace="remote", fecha=(j.get("publication_date") or "")[:10],
                            descripcion=text(j.get("description")), fuente="Remotive"))
    return out


def himalayas():
    out = []
    for q in ("partner", "partnerships", "alliances", "channel", "ecosystem", "CTO", "chief technology",
              "head of engineering", "VP engineering", "director of engineering", "head of data", "head of AI",
              "solutions architect", "developer relations", "developer advocate", "evangelist", "sales engineer",
              "country manager", "general manager", "head of sales", "VP sales", "managing director"):
        try:
            jobs = []
            for off in range(0, 300, 20):
                d = get(f"https://himalayas.app/jobs/api/search?country=ES&page={off // 20 + 1}&q=" + urllib.parse.quote(q))
                jobs += d.get("jobs", [])
                if off + 20 >= d.get("totalCount", 0):
                    break
                time.sleep(0.5)
        except Exception as ex:
            log("[aviso] Himalayas", ex)
            continue
        for j in jobs:
            locs = ", ".join(j.get("locationRestrictions") or []) or "Worldwide"
            out.append(dict(puesto=j["title"], empresa=j.get("companyName", ""), ubicacion=f"Remoto ({locs})",
                            url=j.get("applicationLink") or j.get("guid"), workplace="remote",
                            fecha=time.strftime("%Y-%m-%d", time.gmtime(j.get("pubDate", 0))) if j.get("pubDate") else None,
                            descripcion=text(j.get("description")), fuente="Himalayas"))
    return out


# ---------- más bolsas (feeds públicos) ----------

# ---------- barrido rotatorio de portales que no vigilamos ----------

def barrido():
    """BARRIDO_LOTE=i/n: recorre la parte i de n de empleo/tools/portales_extra.json (miles de portales
    Greenhouse/Ashby/Lever válidos de empresas que no están en empleo_empresas). Las empresas en las
    que aparezca una oferta del perfil se añaden solas a empleo_empresas para vigilarlas a diario."""
    lote = os.environ.get("BARRIDO_LOTE")
    if not lote:
        return []
    i, n = map(int, lote.split("/"))
    try:
        extra = json.load(open(os.path.join(HERE, "portales_extra.json")))[i - 1::n]
    except Exception as ex:
        log("[aviso] barrido", ex)
        return []
    ya = {(e.get("ats_token") or "").lower() for e in EMPRESAS}
    H = {"greenhouse": greenhouse, "ashby": ashby, "lever": lever}
    PORTAL = {"greenhouse": "https://job-boards.greenhouse.io/{}", "ashby": "https://jobs.ashbyhq.com/{}", "lever": "https://jobs.lever.co/{}"}

    def una(x):
        if x["slug"] in ya:
            return []
        nombre = x["slug"].replace("-", " ").title()
        try:
            res = H[x["ats"]]({"ats_token": x["slug"], "nombre": nombre, "top": False})
        except Exception:
            return []
        ok = []
        for o in res:
            o.update(empresa=nombre, empresa_data_ai=True, empresa_top=False, sector="SaaS / tecnología",
                     fuente=f"portal oficial {nombre}", consulta="barrido de portales")
            if evaluar(dict(o)):
                ok.append(o)
        if 0 < len(ok) <= 15:
            try:
                fila = dict(nombre=nombre, ats=x["ats"], ats_token=x["slug"], portal_url=PORTAL[x["ats"]].format(x["slug"]),
                            sector="SaaS / tecnología", data_ai=True, top=False, activa=True, notas="barrido rotatorio de portales")
                req = urllib.request.Request(f"{SB_URL}/rest/v1/empleo_empresas?on_conflict=nombre", data=json.dumps(fila).encode(), method="POST",
                                             headers={"apikey": SB_KEY, "Authorization": f"Bearer {SB_KEY}", "Content-Type": "application/json",
                                                      "Prefer": "resolution=ignore-duplicates,return=minimal"})
                urllib.request.urlopen(req, timeout=30)
            except Exception as ex:
                log("[aviso] alta de empresa", nombre, ex)
            return ok
        return []

    with ThreadPoolExecutor(16) as ex:
        return [o for r in ex.map(una, extra) for o in r]


# ---------- más bolsas (nov 2026): Workable global, Manfred, 4dayweek, Tecnoempleo ----------

BOLSA_Q = ("partner manager", "partnerships", "alliances", "channel manager", "ecosystem", "account executive",
           "sales director", "head of sales", "business development director", "solutions architect",
           "solutions engineer", "sales engineer", "solution consultant", "presales", "forward deployed",
           "developer advocate", "developer relations", "CTO", "head of engineering", "director of engineering",
           "head of data", "head of AI", "country manager", "general manager", "managing director", "VP sales")


def workable_global():
    """Buscador público de Workable: ofertas en España (remotas o no) de TODAS las empresas que usan Workable."""
    out, vistos = [], set()
    for q in BOLSA_Q:
        token = ""
        for _ in range(3):
            try:
                d = get("https://jobs.workable.com/api/v1/jobs?location=Spain&query=" + urllib.parse.quote(q)
                        + ("&pageToken=" + urllib.parse.quote(token) if token else ""))
            except Exception as ex:
                log("[aviso] Workable", q, ex)
                break
            for j in d.get("jobs", []):
                if j["id"] in vistos or not categoria(j.get("title", "")):
                    continue
                vistos.add(j["id"])
                locs = [l for l in j.get("locations") or [] if l != "TELECOMMUTE"]
                rem = j.get("workplace") == "remote"
                out.append(dict(puesto=j["title"], empresa=(j.get("company") or {}).get("title", ""),
                                ubicacion=("Remoto (" + ", ".join(locs) + ")") if rem else ", ".join(locs),
                                url=j["url"], workplace=j.get("workplace") or "", fecha=(j.get("created") or "")[:10],
                                descripcion=text((j.get("description") or "") + " " + (j.get("requirementsSection") or "")),
                                fuente="Workable", consulta=f"workable: {q}"))
            token = d.get("nextPageToken") or ""
            if not token:
                break
            time.sleep(0.5)
    return out


def manfred():
    """Manfred (getmanfred.com): ofertas tech en España con sueldo publicado."""
    out = []
    try:
        d = get("https://www.getmanfred.com/api/v2/public/offers?lang=ES")
    except Exception as ex:
        log("[aviso] Manfred", ex)
        return out
    for j in d:
        if j.get("status") != "ACTIVE" or not categoria(j.get("position", "")):
            continue
        pct = j.get("remotePercentage") or 0
        locs = ", ".join(j.get("locations") or []) or "España"
        o = dict(puesto=j["position"], empresa=(j.get("company") or {}).get("name", "Manfred"),
                 ubicacion=f"Remoto (España)" if pct >= 100 else locs, workplace="remote" if pct >= 100 else "hybrid" if pct else "",
                 url=f"https://www.getmanfred.com/ofertas-empleo/{j['id']}/{j['slug']}", fecha=(j.get("updatedAt") or "")[:10],
                 descripcion="Spain. " + " ".join(j.get("highlights") or []) if isinstance(j.get("highlights"), list) else "Spain",
                 fuente="Manfred", consulta="manfred")
        if j.get("salaryFrom") and (j.get("currency") or "€") in ("€", "EUR"):
            lo, hi = int(j["salaryFrom"]), int(j.get("salaryTo") or j["salaryFrom"])
            o.update(sueldo=f"{round(lo / 1000)}–{round(hi / 1000)}K €" if hi > lo else f"{round(lo / 1000)}K €", sueldo_min_eur=lo, sueldo_max_eur=hi)
        out.append(o)
    return out


def cuatrodias():
    """4dayweek.io: empresas con semana de 4 días o buen equilibrio; solo remoto que admita Europa/España."""
    out = []
    for page in range(1, 9):
        try:
            d = get(f"https://4dayweek.io/api?page={page}")
        except Exception as ex:
            log("[aviso] 4dayweek", ex)
            break
        for j in d.get("jobs", []):
            loc = j.get("location_original") or ""
            cont = j.get("location_continent") or ""
            if not categoria(j.get("title", "")) or not (SPAIN.search(loc) or (j.get("is_remote") and (cont == "Europe" or EUROPE.search(loc) or not j.get("location_country")))):
                continue
            out.append(dict(puesto=j["title"], empresa=j.get("company_name", ""), ubicacion=f"Remoto ({loc or cont or 'Worldwide'})" if j.get("is_remote") else loc,
                            url=j["url"], workplace="remote" if j.get("is_remote") else "",
                            fecha=time.strftime("%Y-%m-%d", time.gmtime(int(j["posted"]))) if str(j.get("posted", "")).isdigit() else None,
                            descripcion=text(j.get("description")), fuente="4dayweek", consulta="4dayweek"))
        if not d.get("has_more"):
            break
    return out


def tecnoempleo():
    """Tecnoempleo (RSS por palabra clave): mercado español; muchas ofertas no salen en LinkedIn."""
    out, vistos = [], set()
    for q in ("partner", "alianzas", "canal", "preventa", "arquitecto soluciones", "director tecnologia", "CTO",
              "director comercial", "account executive", "desarrollo de negocio", "head of", "country manager"):
        try:
            x = get("https://www.tecnoempleo.com/alertas-empleo-rss.php?te=" + urllib.parse.quote(q) + "&pr=,", raw=True)
        except Exception as ex:
            log("[aviso] Tecnoempleo", q, ex)
            continue
        for it in re.findall(r"<item>(.*?)</item>", x, re.S):
            c = lambda tag: html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", (re.search(rf"<{tag}>(.*?)</{tag}>", it, re.S) or [None, ""])[1])).strip()
            titulo, link, desc = c("title"), c("link"), c("description")
            if not link or link in vistos or not categoria(titulo):
                continue
            vistos.add(link)
            emp = re.search(r"Empresa:</b>(?:&nbsp;|\s)*([^<]+)", desc)
            prov = re.search(r"Provincia:</b>(?:&nbsp;|\s)*([^<]+)", desc)
            lugar = (prov.group(1).strip() if prov else "")
            rem = bool(re.search(r"remoto|teletrabajo", lugar + " " + titulo, re.I))
            out.append(dict(puesto=titulo, empresa=(emp.group(1).strip() if emp else "Tecnoempleo"),
                            ubicacion=f"Remoto (Spain)" if rem else f"{lugar}, Spain", url=link,
                            workplace="remote" if rem else "hybrid" if re.search(r"h[ií]brido", lugar, re.I) else "",
                            descripcion="Spain. " + text(desc), fuente="Tecnoempleo", consulta=f"tecnoempleo: {q}"))
    return out


def _geo(loc):
    """Ubicación normalizada para bolsas de remoto: solo si admite España/Europa/mundo."""
    return bool(SPAIN.search(loc) or EUROPE.search(loc))


def remoteok():
    out = []
    try:
        d = get("https://remoteok.com/api")
    except Exception as ex:
        log("[aviso] RemoteOK", ex)
        return out
    for j in d:
        if not isinstance(j, dict) or not j.get("position"):
            continue
        loc = j.get("location") or "Worldwide"
        out.append(dict(puesto=j["position"], empresa=j.get("company", ""), ubicacion=f"Remoto ({loc})",
                        url=j.get("url") or j.get("apply_url"), workplace="remote", fecha=(j.get("date") or "")[:10],
                        descripcion=text(j.get("description")), fuente="RemoteOK"))
    return [o for o in out if _geo(o["ubicacion"]) or SPAIN.search(o["descripcion"][:3000])]


def weworkremotely():
    import xml.etree.ElementTree as ET
    out = []
    feeds = ["remote-jobs", "categories/remote-sales-and-marketing-jobs", "categories/remote-management-and-finance-jobs",
             "categories/remote-devops-sysadmin-jobs", "categories/remote-back-end-programming-jobs",
             "categories/remote-customer-support-jobs", "categories/all-other-remote-jobs"]
    for f in feeds:
        try:
            root = ET.fromstring(get(f"https://weworkremotely.com/{f}.rss", raw=True).encode())
        except Exception as ex:
            log("[aviso] WWR", f, ex)
            continue
        for it in root.iter("item"):
            g = lambda t: (it.findtext(t) or "").strip()
            title = g("title")
            emp, _, puesto = title.partition(": ")
            region = g("region") or g("country") or "Worldwide"
            out.append(dict(puesto=puesto or title, empresa=emp if puesto else "", ubicacion=f"Remoto ({region})",
                            url=g("link"), workplace="remote", fecha=None,
                            descripcion=text(g("description")), fuente="We Work Remotely"))
    return [o for o in out if o["empresa"] and (_geo(o["ubicacion"]) or SPAIN.search(o["descripcion"][:3000]))]


def workingnomads():
    out = []
    try:
        d = get("https://www.workingnomads.com/api/exposed_jobs/")
    except Exception as ex:
        log("[aviso] WorkingNomads", ex)
        return out
    for j in d:
        loc = j.get("location") or "Worldwide"
        out.append(dict(puesto=j["title"], empresa=j.get("company_name", ""), ubicacion=f"Remoto ({loc})",
                        url=j["url"], workplace="remote", fecha=(j.get("pub_date") or "")[:10],
                        descripcion=text(j.get("description")), fuente="Working Nomads"))
    return [o for o in out if _geo(o["ubicacion"]) or SPAIN.search(o["descripcion"][:3000])]


def jobicy():
    out = []
    for geo in ("spain", "europe", "emea", "anywhere"):
        try:
            d = get(f"https://jobicy.com/api/v2/remote-jobs?count=100&geo={geo}")
        except Exception as ex:
            log("[aviso] Jobicy", geo, ex)
            continue
        for j in d.get("jobs", []):
            out.append(dict(puesto=html.unescape(j["jobTitle"]), empresa=html.unescape(j.get("companyName", "")),
                            ubicacion=f"Remoto ({j.get('jobGeo') or geo})", url=j["url"], workplace="remote",
                            fecha=(j.get("pubDate") or "")[:10], descripcion=text(j.get("jobDescription")), fuente="Jobicy"))
    return out


def arbeitnow():
    out = []
    for page in range(1, 6):
        try:
            d = get(f"https://www.arbeitnow.com/api/job-board-api?page={page}")
        except Exception as ex:
            log("[aviso] Arbeitnow", ex)
            break
        for j in d.get("data", []):
            rem = bool(j.get("remote"))
            loc = j.get("location") or ""
            out.append(dict(puesto=j["title"], empresa=j.get("company_name", ""),
                            ubicacion=("Remoto (Europe)" if rem and not loc else (f"Remoto ({loc})" if rem else loc)),
                            url=j["url"], workplace="remote" if rem else None,
                            fecha=time.strftime("%Y-%m-%d", time.gmtime(int(j["created_at"]))) if j.get("created_at") else None,
                            descripcion=text(j.get("description")), fuente="Arbeitnow"))
        time.sleep(0.5)
    return [o for o in out if o["workplace"] == "remote" or SPAIN.search(o["ubicacion"])]


def hackernews():
    """Hilo mensual 'Ask HN: Who is hiring?': comentarios que mencionan remoto + Europa/España."""
    out = []
    try:
        h = get("https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=6")
        ids = [x["objectID"] for x in h["hits"] if "who is hiring" in x["title"].lower()][:2]
        for sid in ids:
            for page in range(0, 6):
                d = get(f"https://hn.algolia.com/api/v1/search?tags=comment,story_{sid}&hitsPerPage=200&page={page}")
                for c in d.get("hits", []):
                    t = text(c.get("comment_text"), 3000)
                    first = t.split("|")
                    if len(first) < 3 or c.get("parent_id") != int(sid):
                        continue
                    if not (REMOTE.search(t[:600]) and (SPAIN.search(t) or EUROPE.search(t[:600]))):
                        continue
                    out.append(dict(puesto=first[1].strip()[:140] if len(first) > 2 else t[:100],
                                    empresa=first[0].strip()[:80], ubicacion=f"Remoto ({first[2].strip()[:60]})",
                                    url=f"https://news.ycombinator.com/item?id={c['objectID']}", workplace="remote",
                                    fecha=(c.get("created_at") or "")[:10], descripcion=t, fuente="Hacker News"))
                if page + 1 >= d.get("nbPages", 0):
                    break
    except Exception as ex:
        log("[aviso] HN", ex)
    return out


def portales_web():
    """Portales sin ATS estándar (ats == "web"): adaptadores propios en portales_web.py."""
    sys.path.insert(0, HERE)
    import portales_web as pw
    return pw.web(EMPRESAS)


# ---------- unir ----------

def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def main():
    cands = []
    for nombre, f in (("explorar", explorar), ("portales", portales), ("portales_web", portales_web), ("remotive", remotive), ("himalayas", himalayas), ("remoteok", remoteok),
                          ("weworkremotely", weworkremotely), ("workingnomads", workingnomads), ("jobicy", jobicy),
                          ("arbeitnow", arbeitnow), ("hackernews", hackernews), ("workable_global", workable_global), ("manfred", manfred),
                          ("cuatrodias", cuatrodias), ("tecnoempleo", tecnoempleo), ("barrido", barrido), ("linkedin", linkedin)):
        # EXPLORAR=1 ejecuta solo la exploración aleatoria; sin él, todo menos la exploración.
        if bool(os.environ.get("EXPLORAR")) != (nombre == "explorar") or os.environ.get("SIN_" + nombre.upper()):
            continue
        t = time.time()
        r = f()
        log(f"[{nombre}] {len(r)} con título válido ({time.time() - t:.0f}s)")
        cands += r

    if os.environ.get("RAW_OUT"):
        json.dump(cands, open(os.environ["RAW_OUT"], "w"), ensure_ascii=False)
    ok = [o for o in (evaluar(dict(o)) or (PARCIAL and evaluar_parcial(dict(o))) for o in cands) if o]
    # Fusiona la misma oferta vista en varios sitios -> varios enlaces.
    merged = {}
    for o in sorted(ok, key=lambda o: 0 if o["fuente"].startswith("portal") else 1):
        k = norm(o["empresa"])[:12] + "|" + norm(o["puesto"])[:40]
        link = {"label": o["fuente"], "url": o["url"]}
        if k in merged:
            m = merged[k]
            if link["url"] not in [x["url"] for x in m["enlaces"]]:
                m["enlaces"].append(link)
            if m["modalidad"] == "desconocido" and o["modalidad"] != "desconocido":
                m["modalidad"] = o["modalidad"]
            m["remoto_claro"] = m["remoto_claro"] or o["remoto_claro"]
            continue
        o["enlaces"] = [link]
        if o.get("url_externa"):
            o["enlaces"].append({"label": "Web del empleador", "url": o["url_externa"]})
        merged[k] = o
    res = list(merged.values())
    for o in res:
        o["descripcion"] = (o.get("descripcion") or "")[:1500]
        for k in ("jid", "workplace", "url_externa", "fuente_exploracion", "industria"):
            o.pop(k, None)
    json.dump(res, sys.stdout, ensure_ascii=False, indent=1)
    log(f"[ok] {len(res)} candidatas ({sum(o['modalidad'] == 'remoto' for o in res)} remotas)")


if __name__ == "__main__":
    main()
