#!/usr/bin/env python3
"""Notas de voz y escritas de Paco sobre el viaje a Atlanta (pestaña Notas).

  python3 atlanta/tools/notas.py              notas pendientes (pasa a texto las grabaciones)
  python3 atlanta/tools/notas.py todas        también las ya procesadas
  python3 atlanta/tools/notas.py hecha 12 "Qué se ha hecho con la nota, en una o dos frases."

Necesita $SUPABASE_ACCESS_TOKEN (el audio no se lee con la anon key). La primera
vez instala faster-whisper. Deja el audio en /tmp/atlnotas/. Qué hacer con cada
nota: atlanta/RUTINA.md.
"""
import base64, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from db import sql

DIR = "/tmp/atlnotas"
_modelo = None


def lit(s):
    return "'" + str(s).replace("'", "''") + "'"


def transcribir(ruta):
    global _modelo
    if _modelo is None:
        try:
            from faster_whisper import WhisperModel
        except ImportError:
            subprocess.run([sys.executable, "-m", "pip", "install", "-q", "faster-whisper"], check=True)
            from faster_whisper import WhisperModel
        _modelo = WhisperModel("small", device="cpu", compute_type="int8")
    import numpy as np
    crudo = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", ruta, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                           check=True, capture_output=True).stdout
    onda = np.frombuffer(crudo, np.int16).astype(np.float32) / 32768.0
    trozos, _ = _modelo.transcribe(onda, language="es", vad_filter=True,
                                   initial_prompt="Nota de voz de Paco sobre el viaje a Atlanta, Charlotte, Washington, Filadelfia y Nueva York con las niñas.")
    return " ".join(t.text.strip() for t in trozos).strip()


def listar(todas):
    os.makedirs(DIR, exist_ok=True)
    filas = sql("select id, created_at at time zone 'Europe/Madrid' as cuando, texto, audio_seg, transcripcion, estado, respuesta, "
                "audio is not null as tiene_audio from public.atlanta_notas " + ("" if todas else "where estado <> 'hecha' ") + "order by id")
    if not filas:
        print("No hay notas pendientes.")
        return
    for x in filas:
        aud = None
        if x["tiene_audio"] and not x["transcripcion"]:
            cab, b64 = sql(f"select audio from public.atlanta_notas where id = {x['id']}")[0]["audio"].split(",", 1)
            aud = f"{DIR}/nota{x['id']}." + ("mp4" if "mp4" in cab else "webm")
            with open(aud, "wb") as f:
                f.write(base64.b64decode(b64))
            try:
                x["transcripcion"] = transcribir(aud) or "(no se entiende nada en la grabación)"
                sql(f"update public.atlanta_notas set transcripcion = {lit(x['transcripcion'])} where id = {x['id']}")
            except Exception as e:
                print(f"  [no se pudo pasar a texto la nota {x['id']}: {e}]")
        print(f"=== Nota {x['id']} [{x['estado']}]  {str(x['cuando'])[:16]}")
        if x["transcripcion"]:
            print(f"VOZ ({x['audio_seg']} s): {x['transcripcion']}")
        if x["texto"]:
            print(f"ESCRITO: {x['texto']}")
        if aud:
            print(f"Audio: {aud}")
        if x["respuesta"]:
            print(f"Respuesta: {x['respuesta']}")
        print()
    print("La voz a texto puede tener erratas (sobre todo en nombres propios): interprétalas.")
    print("Al terminar cada nota: notas.py hecha N \"qué se hizo\".")


def main():
    a = sys.argv[1:]
    if a[:1] == ["hecha"] and len(a) >= 3 and a[1].isdigit():
        sql(f"update public.atlanta_notas set estado = 'hecha', respuesta = {lit(a[2])}, atendida_at = now() where id = {a[1]}")
        print(f"Nota {a[1]}: hecha.")
    elif not a or a == ["todas"]:
        listar(bool(a))
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
