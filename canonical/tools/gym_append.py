#!/usr/bin/env python3
"""Append audio-only tracks to the Gym playlist without touching the existing ones.

Input: text files with '# Title' per track; 'Q: ...' lines are read by the interviewer voice followed by a
pause to think; other lines are the model answer / narration.
Run: python3 canonical/tools/gym_append.py canonical/tools/content/gym-extra/01-conceptual.txt [...]
"""
import asyncio, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build  # noqa: E402

APP = build.APP
OUT = os.path.join(APP, "audio", "gym")


def tracks_in(path):
    out, cur = [], None
    for raw in open(path, encoding="utf-8"):
        line = raw.strip()
        if line.startswith("# "):
            cur = {"title": line[2:].strip(), "paras": []}; out.append(cur)
        elif line and cur:
            cur["paras"].append(line)
    return out


async def main(files):
    gym = json.load(open(os.path.join(APP, "gym.json"), encoding="utf-8"))
    tracks = gym["tracks"]
    specs = [t for f in files for t in tracks_in(f)]
    have = {t["id"] for t in tracks}
    texts = []
    plan = []
    for k, t in enumerate(specs):
        tid = "c-" + "".join(ch for ch in t["title"].lower() if ch.isalnum())[:24]
        if tid in have:
            continue
        n = len(tracks) + len(plan) + 1
        items = [(f"Track {n}. {t['title']}.", build.VOICE_LESSON), 1.0]
        for p in t["paras"]:
            if p.startswith("Q: "):
                items += [(p[3:], build.VOICE_QUIZ), 3.5]
            else:
                items += [(p, build.VOICE_LESSON), 0.7]
        items.append(1.0)
        plan.append((tid, t["title"], items))
        texts += [x for x in items if isinstance(x, tuple)]
    sem = asyncio.Semaphore(6)

    async def one(t, v):
        async with sem:
            return await build.tts(build.spoken(t), v)
    todo = list(dict.fromkeys(texts))
    print("clips:", len(todo), flush=True)
    paths = dict(zip(todo, await asyncio.gather(*(one(t, v) for t, v in todo))))
    for tid, title, items in plan:
        parts = [paths[x] if isinstance(x, tuple) else x for x in items]
        _, dur = build.concat(parts, os.path.join(OUT, tid + ".mp3"))
        tracks.append({"id": tid, "title": title, "sub": "Conceptual questions (new)", "src": f"audio/gym/{tid}.mp3", "dur": dur})
        print(len(tracks), tid, round(dur / 60, 1), "min", flush=True)
    with open(os.path.join(APP, "gym.json"), "w", encoding="utf-8") as f:
        json.dump(gym, f, ensure_ascii=False)
    print(f"{len(tracks)} tracks, {sum(t['dur'] for t in tracks) / 3600:.2f} h")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))
