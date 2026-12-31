#!/usr/bin/env python3
"""Hamlet tab: tools/hamlet*.txt and radiohead*.txt -> hamlet.json (the reading) + audio/x-hamlet*.mp3 (Spanish, mono).

In the text files: "# 🎭 Title" starts a section; a paragraph starting with "@ " is spoken but not shown
(the asides and questions to Margarita); "[pausa]" is two seconds of silence.

Run: python3 london/tools/hamlet.py   (needs edge-tts and ffmpeg)
"""
import asyncio, json, os, re, ssl, subprocess, sys, tempfile
from pathlib import Path
import edge_tts, edge_tts.communicate as comm

ROOT = Path(__file__).resolve().parent.parent
VOICE = sys.argv[1] if len(sys.argv) > 1 else "es-ES-AlvaroNeural"
PARTS = [("radiohead1.txt", "x-radiohead1", "Radiohead 1 · Lo esencial", "Para la cena: la banda en diez ideas"),
         ("radiohead2.txt", "x-radiohead2", "Radiohead 2 · Disco a disco", "Los nueve discos y una historia de cada uno"),
         ("radiohead3.txt", "x-radiohead3", "Radiohead 3 · Anécdotas", "Personas, curiosidades, opiniones y la chuleta final"),
         ("hamlet3.txt", "x-hamlet3", "Hamlet · Cómo se hizo", "De dónde salió la obra que vimos en el Barbican"),
         ("hamlet.txt", "x-hamlet1", "Hamlet · La historia", "Lo imprescindible antes de entrar"),
         ("hamlet2.txt", "x-hamlet2", "Hamlet · Nivel avanzado", "Lo que hay debajo"),]
ONLY = os.environ.get("ONLY")  # build just this key's mp3 (to run several at once); then run again without it
PAUSE = 1.0  # the voice leaves about a second of its own, so the gap is two

ca = Path.home() / ".ccr" / "ca-bundle.crt"  # cloud container proxy CA, if there is one
if ca.exists():
    comm._SSL_CTX = ssl.create_default_context(cafile=str(ca))

async def say(text, out):
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, VOICE, rate="-3%", proxy=os.environ.get("HTTPS_PROXY")).save(str(out))
            return
        except Exception:
            if attempt == 3: raise
            await asyncio.sleep(2 + 3 * attempt)

def build(src, key):
    sections, spoken = [], []
    for block in re.split(r"\n\s*\n", (ROOT / "tools" / src).read_text().strip()):
        block = " ".join(block.split())
        if block.startswith("# "):
            emoji, title = block[2:].split(" ", 1)
            sections.append({"emoji": emoji, "h": title, "p": []}); spoken.append(title + ".")
        elif block.startswith("@ "):
            spoken.append(block[2:])
        else:
            sections[-1]["p"].append(block); spoken.append(block)
    chunks = [c.strip() for c in "\n\n".join(spoken).split("[pausa]")]
    out = ROOT / "audio" / f"{key}.mp3"
    if ONLY and ONLY != key: return {}
    # an mp3 that is already there is kept (delete it, or rename the key, to make it again)
    if not out.exists():
      with tempfile.TemporaryDirectory() as d:
          d = Path(d)
          async def all_():
              sem = asyncio.Semaphore(3)
              async def one(i, c):
                  async with sem: await say(c, d / f"c{i}.mp3")
              await asyncio.gather(*(one(i, c) for i, c in enumerate(chunks)))
          asyncio.run(all_())
          cmd, n = ["ffmpeg", "-v", "error", "-y"], 0
          for i in range(len(chunks)):
              cmd += ["-i", str(d / f"c{i}.mp3")]; n += 1
              if i < len(chunks) - 1:
                  cmd += ["-f", "lavfi", "-t", str(PAUSE), "-i", "anullsrc=r=24000:cl=mono"]; n += 1
          cmd += ["-filter_complex", "".join(f"[{i}:a]" for i in range(n)) + f"concat=n={n}:v=0:a=1[a]", "-map", "[a]",
                  "-ac", "1", "-ar", "24000", "-b:a", "48k", str(out)]
          subprocess.check_call(cmd)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)]).decode())
    words = sum(len(p.split()) for s in sections for p in s["p"])
    print(f"{key}: {len(chunks) - 1} pauses, read {words} words, audio {dur / 60:.1f} min, {out.stat().st_size // 1024} KB")
    return {"k": key, "audio": f"audio/{key}.mp3", "dur": round(dur), "read": max(1, round(words / 185)), "sections": sections}

parts = []
for src, key, title, sub in PARTS:
    parts.append({"title": title, "sub": sub, **build(src, key)})
if ONLY: sys.exit()
(ROOT / "hamlet.json").write_text(json.dumps({"title": "Hamlet Hail to the Thief", "parts": parts}, ensure_ascii=False, indent=1) + "\n")
