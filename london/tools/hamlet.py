#!/usr/bin/env python3
"""Hamlet tab: tools/hamlet.txt -> hamlet.json (the reading) + audio/x-hamlet.mp3 (Spanish narration, mono).

Run: python3 london/tools/hamlet.py   (needs edge-tts and ffprobe)
"""
import asyncio, json, os, re, ssl, subprocess, sys
from pathlib import Path
import edge_tts, edge_tts.communicate as comm

ROOT = Path(__file__).resolve().parent.parent
VOICE = sys.argv[1] if len(sys.argv) > 1 else "es-ES-AlvaroNeural"
OUT = ROOT / "audio" / "x-hamlet.mp3"

ca = Path.home() / ".ccr" / "ca-bundle.crt"  # cloud container proxy CA, if there is one
if ca.exists():
    comm._SSL_CTX = ssl.create_default_context(cafile=str(ca))

sections = []
for block in re.split(r"\n\s*\n", (ROOT / "tools" / "hamlet.txt").read_text().strip()):
    block = " ".join(block.split())
    if block.startswith("# "):
        emoji, title = block[2:].split(" ", 1)
        sections.append({"emoji": emoji, "h": title, "p": []})
    else:
        sections[-1]["p"].append(block)

spoken = "\n\n".join(s["h"] + ".\n\n" + "\n\n".join(s["p"]) for s in sections)
words = len(spoken.split())

async def main():
    c = edge_tts.Communicate(spoken, VOICE, rate="-3%", proxy=os.environ.get("HTTPS_PROXY"))
    await c.save(str(OUT))
asyncio.run(main())

dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(OUT)]).decode())
(ROOT / "hamlet.json").write_text(json.dumps({
    "title": "Hamlet Hail to the Thief", "audio": "audio/x-hamlet.mp3", "dur": round(dur), "read": max(1, round(words / 185)),
    "sections": sections}, ensure_ascii=False, indent=1) + "\n")
print(f"{words} words, read {round(words / 185)} min, audio {dur / 60:.1f} min, {OUT.stat().st_size // 1024} KB")
