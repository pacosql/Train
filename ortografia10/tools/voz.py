#!/usr/bin/env python3
"""Genera los MP3 de voz de los vídeos cortos de app/ (voz es-ES-Chirp3-HD-Leda).

Uso: O10_TTS_TOKEN=... python3 tools/voz.py textos.json
  textos.json = [[clave, texto], ...] sacado de app/reels.js (escenas + limpiaVoz/claveVoz).
Llama a la Edge Function ortografia10-tts (cerrada con token; el token NO va al repo).
Escribe app/voz/<clave>.mp3 y app/voz/indice.json. Solo pide los que faltan.
"""
import json, os, sys, urllib.request, concurrent.futures as cf

AQUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.join(AQUI, "..", "app", "voz")
CFG = open(os.path.join(AQUI, "..", "config.js")).read()
ANON = CFG.split('anonKey:')[1].split('"')[1] if 'anonKey:' in CFG else None
URL = "https://dzlhsdpgyxnjwudmrnul.supabase.co/functions/v1/ortografia10-tts"
VOZ, VEL = "es-ES-Chirp3-HD-Leda", 0.9

def clave(t):  # igual que claveVoz() en app/reels.js
    h = 2166136261
    for ch in t: h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    n, b36, s = len(t.encode("utf-16-le")) // 2, "0123456789abcdefghijklmnopqrstuvwxyz", ""
    while True:
        s = b36[n % 36] + s; n //= 36
        if not n: break
    return f"{h:08x}{s}"

def pide(k, t, token):
    dest = os.path.join(DEST, k + ".mp3")
    if os.path.exists(dest): return k, "ya"
    req = urllib.request.Request(URL, data=json.dumps({"text": t, "voice": VOZ, "rate": VEL}).encode(), method="POST",
        headers={"Content-Type": "application/json", "apikey": ANON, "Authorization": "Bearer " + ANON, "x-o10-token": token})
    with urllib.request.urlopen(req, timeout=60) as r: data = r.read()
    open(dest, "wb").write(data); return k, "ok"

def main():
    token = os.environ["O10_TTS_TOKEN"]
    textos = json.load(open(sys.argv[1]))
    os.makedirs(DEST, exist_ok=True)
    for k, t in textos: assert clave(t) == k, (k, clave(t), t)
    fallos = []
    with cf.ThreadPoolExecutor(int(os.environ.get("HILOS", "1"))) as ex:
        futs = {ex.submit(pide, k, t, token): k for k, t in textos}
        for i, fu in enumerate(cf.as_completed(futs), 1):
            try: fu.result()
            except Exception as e: fallos.append((futs[fu], str(e)))
            if i % 50 == 0: print(i, "de", len(textos), flush=True)
    hay = sorted(f[:-4] for f in os.listdir(DEST) if f.endswith(".mp3"))
    json.dump(hay, open(os.path.join(DEST, "indice.json"), "w"))
    print("hechos", len(hay), "fallos", len(fallos), fallos[:3])

if __name__ == "__main__": main()
