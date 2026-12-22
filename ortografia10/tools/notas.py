#!/usr/bin/env python3
"""Notas de voz de Paco y elecciones de las pruebas A/B (Ortografía10).

Paco marca un recuadro en cualquier pantalla y graba una nota (notas.js). Todo
hilo que trabaje en Ortografía10 debe mirar si hay notas nuevas ANTES de
empezar y cada vez que él pida algo:

  python3 ortografia10/tools/notas.py              notas sin terminar (pasa a texto las grabaciones)
  python3 ortografia10/tools/notas.py todas        también las hechas
  python3 ortografia10/tools/notas.py vista 12     la nota 12 está leída y en marcha
  python3 ortografia10/tools/notas.py hecha 12 "Qué se ha hecho, en una o dos frases."
  python3 ortografia10/tools/notas.py ab           qué opción ha elegido en cada prueba A/B

Necesita $SUPABASE_ACCESS_TOKEN (las notas no se leen con la anon key). La
primera vez instala faster-whisper para pasar la voz a texto. Deja la captura
de cada nota (con el recuadro en rojo) y el audio en /tmp/o10notas/ para
abrirlos con Read. Las notas con «A/B testing» piden una prueba en ab.js.
"""
import base64, json, os, re, subprocess, sys, urllib.request

REF = "dzlhsdpgyxnjwudmrnul"
DIR = "/tmp/o10notas"


def sql(q):
    tok = os.environ.get("SUPABASE_ACCESS_TOKEN")
    if not tok:
        sys.exit("Falta SUPABASE_ACCESS_TOKEN en el entorno: pídeselo a Paco.")
    r = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{REF}/database/query",
        data=json.dumps({"query": q}).encode(),
        headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json", "User-Agent": "curl/8"},
    )
    return json.load(urllib.request.urlopen(r))


def lit(s):
    return "'" + str(s).replace("'", "''") + "'"


def guardar(dataurl, ruta_sin_ext):
    cab, b64 = dataurl.split(",", 1)
    ext = "jpg" if "jpeg" in cab else "mp4" if "mp4" in cab else "webm" if "webm" in cab else "bin"
    ruta = f"{ruta_sin_ext}.{ext}"
    with open(ruta, "wb") as f:
        f.write(base64.b64decode(b64))
    return ruta


_modelo = None


def transcribir(ruta):
    global _modelo
    if _modelo is None:
        try:
            from faster_whisper import WhisperModel
        except ImportError:
            subprocess.run([sys.executable, "-m", "pip", "install", "-q", "faster-whisper"], check=True)
            from faster_whisper import WhisperModel
        _modelo = WhisperModel("small", device="cpu", compute_type="int8")
    # Se decodifica con ffmpeg (el lector propio de faster-whisper falla con algunas versiones de av).
    import numpy as np
    crudo = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", ruta, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                           check=True, capture_output=True).stdout
    onda = np.frombuffer(crudo, np.int16).astype(np.float32) / 32768.0
    trozos, _ = _modelo.transcribe(onda, language="es", vad_filter=True,
                                   initial_prompt="Nota de voz de Paco sobre la aplicación Ortografía10. A/B testing.")
    return " ".join(t.text.strip() for t in trozos).strip()


AB = re.compile(r"\ba\s*[/y-]?\s*b\s*test|\bab\s*test|prueba\s+a\s*/?\s*b", re.I)


def listar(todas):
    os.makedirs(DIR, exist_ok=True)
    filas = sql("select id, created_at at time zone 'Europe/Madrid' as cuando, dispositivo, pagina, titulo, zona, elementos, ab, texto, audio_seg, "
                "transcripcion, estado, respuesta, audio is not null as tiene_audio, captura is not null as tiene_captura "
                "from public.ortografia10_notas " + ("" if todas else "where estado <> 'hecha' ") + "order by id")
    if not filas:
        print("No hay notas de voz pendientes.")
        return
    for x in filas:
        base = f"{DIR}/nota{x['id']}"
        cap = aud = None
        if x["tiene_audio"] or x["tiene_captura"]:
            m = sql(f"select audio, captura from public.ortografia10_notas where id = {x['id']}")[0]
            if m["captura"]:
                cap = guardar(m["captura"], base)
            if m["audio"]:
                aud = guardar(m["audio"], base + "-voz")
        if aud and not x["transcripcion"]:
            try:
                x["transcripcion"] = transcribir(aud) or "(no se entiende nada en la grabación)"
            except Exception as e:  # la nota se enseña igual
                print(f"  [no se pudo pasar a texto la nota {x['id']}: {e}]")
            if x["transcripcion"]:
                ab = bool(AB.search(x["transcripcion"])) or x["ab"]
                sql(f"update public.ortografia10_notas set transcripcion = {lit(x['transcripcion'])}, ab = {str(ab).lower()} where id = {x['id']}")
                x["ab"] = ab
        z = x["zona"] or {}
        print(f"=== Nota {x['id']} [{x['estado']}]{' [PIDE A/B TESTING]' if x['ab'] else ''}  {str(x['cuando'])[:16]}  dispositivo {x['dispositivo']}")
        print(f"Pantalla: {x['pagina']}  ({x['titulo']})")
        if z:
            print(f"Recuadro: x {z.get('x')}, y {z.get('y')}, {z.get('w')}x{z.get('h')} en pantalla de {z.get('ancho')}x{z.get('alto')}, desplazada {z.get('sy')}")
        if x["elementos"]:
            print(x["elementos"])
        if x["transcripcion"]:
            print(f"VOZ ({x['audio_seg']} s): {x['transcripcion']}")
        if x["texto"]:
            print(f"ESCRITO: {x['texto']}")
        if cap:
            print(f"Captura: {cap}")
        if aud:
            print(f"Audio: {aud}")
        if x["respuesta"]:
            print(f"Respuesta: {x['respuesta']}")
        print()
    print("La voz a texto puede tener erratas: interprétalas y dile a Paco la lectura hecha.")
    print("Al empezar una nota: notas.py vista N. Al terminarla: notas.py hecha N \"qué se hizo\".")


def main():
    a = sys.argv[1:]
    if a[:1] == ["ab"]:
        filas = sql("select prueba, elegida, dispositivo, created_at at time zone 'Europe/Madrid' as cuando from public.ortografia10_ab order by id")
        res = {}
        for x in filas:  # vale lo último: elección, descartes y «recuperadas»
            r = res.setdefault(x["prueba"], {"elegida": None, "fuera": [], "cuando": None})
            e = x["elegida"]
            if e.startswith("descartada:"):
                k = e[11:]
                r["fuera"] = [y for y in r["fuera"] if y != k] + [k]
                if r["elegida"] == k:
                    r["elegida"] = None
            elif e == "recuperadas":
                r["fuera"] = []
            elif e.startswith("publicada:"):
                r["publicada"] = e[10:]
            elif e.startswith("gusta:"):
                r["gusta"] = [y for y in r.get("gusta", []) if y != e[6:]] + [e[6:]]
            elif e.startswith("nogusta:"):
                r["gusta"] = [y for y in r.get("gusta", []) if y != e[8:]]
            else:
                r["elegida"] = e
            r["cuando"] = str(x["cuando"])[:16]
        for p, r in res.items():
            print(f"{p}: elegida {r['elegida'] or 'ninguna'}; descartadas {', '.join(r['fuera']) or 'ninguna'}  (último cambio {r['cuando']})" + (f"\n  publicada {r.get('publicada', 'ninguna')}; le gustan {', '.join(r.get('gusta', [])) or 'ninguna'}" if "publicada" in r or "gusta" in r else ""))
        print("Aplica lo elegido que falte y pon aplicada: \"X\" en la prueba de ab.js.")
        if not filas:
            print("Todavía no ha elegido en ninguna prueba.")
    elif a[:1] in (["vista"], ["hecha"]) and len(a) >= 2 and a[1].isdigit():
        resp = f", respuesta = {lit(a[2])}" if len(a) > 2 else ""
        sql(f"update public.ortografia10_notas set estado = {lit(a[0])}{resp}, atendida_at = now() where id = {a[1]}")
        print(f"Nota {a[1]}: {a[0]}.")
    elif not a or a == ["todas"]:
        listar(bool(a))
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
