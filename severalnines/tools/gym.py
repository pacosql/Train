#!/usr/bin/env python3
"""Build the audio-only "Gym" playlist: severalnines/audio/gym/*.mp3 + severalnines/gym.json.

Content: tools/content/gym/*.txt
  # Track title
  > subtitle (optional)
  paragraphs = narration (one paragraph per line)
Plus a final glossary track built from tools/glossary.txt.
Run after build.py: python3 severalnines/tools/gym.py
"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build  # noqa: E402

OUT = os.path.join(build.APP, "audio", "gym")


def tracks():
    out = []
    d = os.path.join(build.HERE, "content", "gym")
    for fn in sorted(os.listdir(d)):
        cur = None
        for raw in open(os.path.join(d, fn), encoding="utf-8"):
            line = raw.strip()
            if line.startswith("# "):
                cur = {"id": f"{fn[:-4]}-{len([t for t in out if t['id'].startswith(fn[:-4])]) + 1}", "title": line[2:].strip(), "sub": "", "paras": []}
                out.append(cur)
            elif line.startswith("> ") and cur:
                cur["sub"] = line[2:].strip()
            elif line and cur:
                cur["paras"].append(line)
    g = [(t, d) for t, d in build.load_glossary()]
    out.append({"id": "zz-glossary", "title": "Glossary: every term and acronym", "sub": f"{len(g)} terms, read slowly",
                "paras": ["Glossary. Every term and acronym in this course, with what it means. Say the definition in your head before you hear it."] + [f"{t}. {d}" for t, d in g]})
    return out


async def main():
    os.makedirs(OUT, exist_ok=True)
    ts = tracks()
    sem = asyncio.Semaphore(6)

    async def one(text):
        async with sem:
            return await build.tts(build.spoken(text), build.VOICE_LESSON)
    clips = await asyncio.gather(*[asyncio.gather(*[one(f"{t['title']}.")] + [one(p) for p in t["paras"]]) for t in ts])
    res = []
    for t, c in zip(ts, clips):
        parts = [c[0], 1.0]
        for x in c[1:]:
            parts += [x, 0.8]
        _, dur = build.concat(parts, os.path.join(OUT, t["id"] + ".mp3"))
        res.append({"id": t["id"], "title": t["title"], "sub": t["sub"], "src": f"audio/gym/{t['id']}.mp3", "dur": dur})
        print(t["id"], round(dur / 60, 1), "min", flush=True)
    json.dump({"tracks": res}, open(os.path.join(build.APP, "gym.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{len(res)} tracks, {sum(r['dur'] for r in res) / 3600:.2f} h")


if __name__ == "__main__":
    asyncio.run(main())
