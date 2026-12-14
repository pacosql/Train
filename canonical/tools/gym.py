#!/usr/bin/env python3
"""Build the audio-only "Gym" playlist: canonical/audio/gym/*.mp3 + canonical/gym.json.

Personalised from Paco's answers (exported to a JSON file: [{qid, last_ok, ever_wrong}]):
  1. Questions he missed (question, pause, answer, key terms, lesson explanation)
  2. Lessons he has not heard yet
  3. Spoken drill of the questions he has never been asked (question, pause, answer)
  4. Interview briefings (tools/content/gym/*.txt, audio-only narration)
  5. Glossary drill
Run: python3 canonical/tools/gym.py /tmp/paco_ans.json [--only N]
"""
import asyncio, json, os, re, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build  # noqa: E402

APP = build.APP
OUT = os.path.join(APP, "audio", "gym")
V_HOST, V_Q = build.VOICE_LESSON, build.VOICE_QUIZ


def load():
    return json.load(open(os.path.join(APP, "content.json"), encoding="utf-8"))


COLLECT = []  # first pass: only collect the texts, so they can be synthesised in parallel


async def clip(text, voice):
    if COLLECT is not None and isinstance(COLLECT, list) and MODE["collect"]:
        COLLECT.append((build.spoken(text), voice)); return "x.mp3"
    return await build.tts(build.spoken(text), voice)


MODE = {"collect": False}


async def question_block(q, lesson, with_lesson):
    parts = [await clip(q["q"], V_Q), 4.0]
    terms = " ".join(f"{t}: {d}" for t, d in q.get("terms", []))
    parts += [await clip(f"The answer: {q['options'][q['answer']]}. {q['why']}" + (f" Key terms. {terms}" if terms else ""), V_Q), 1.0]
    if with_lesson:
        sl = lesson["slides"][q.get("slide", 0)]
        parts += [await clip(f"From the lesson, {sl['title']}.", V_HOST), 0.4, await clip(sl["say"], V_HOST), 1.6]
    else:
        parts += [0.8]
    return parts


def briefings():
    """tools/content/gym/*.txt: '# Title' starts a track, paragraphs are narration."""
    out = []
    d = os.path.join(build.HERE, "content", "gym")
    if not os.path.isdir(d):
        return out
    for fn in sorted(os.listdir(d)):
        cur = None
        for raw in open(os.path.join(d, fn), encoding="utf-8"):
            line = raw.strip()
            if line.startswith("# "):
                cur = {"title": line[2:].strip(), "paras": []}
                out.append(cur)
            elif line and cur:
                cur["paras"].append(line)
    return out


async def main():
    ans = {a["qid"]: a for a in json.load(open(sys.argv[1]))}
    only = int(sys.argv[sys.argv.index("--only") + 1]) if "--only" in sys.argv else 99
    data = load()
    os.makedirs(OUT, exist_ok=True)
    lessons = [l for a in data["areas"] for l in a["lessons"]]
    area_of = {l["id"]: a for a in data["areas"] for l in a["lessons"]}
    qs = [(q, l) for l in lessons for q in l["questions"]]
    tracks = []

    async def make(tid, title, sub, parts):
        n = len(tracks) + 1
        intro = await clip(f"Track {n}. {title}.", V_HOST)
        if MODE["collect"]:
            tracks.append({"id": tid}); return
        path = os.path.join(OUT, f"{tid}.mp3")
        _, dur = build.concat([intro, 1.0] + parts, path)
        tracks.append({"id": tid, "title": title, "sub": sub, "src": f"audio/gym/{tid}.mp3", "dur": dur})
        print(n, tid, round(dur / 60, 1), "min", flush=True)

    # 1. Mistakes (last answer wrong, or ever wrong)
    missed = [(q, l) for q, l in qs if q["id"] in ans and (not ans[q["id"]]["last_ok"] or ans[q["id"]].get("ever_wrong"))]
    if missed:
        parts = [await clip("These are the questions you missed. For each one: the question, a pause to answer in your head, then the answer, the key terms, and the part of the lesson that explains it.", V_HOST), 1.0]
        for q, l in missed:
            parts += await question_block(q, l, True)
        await make("01-mistakes", "The questions you missed", f"{len(missed)} questions, with the lesson explanation", parts)
    if len(tracks) >= only: return finish(tracks)

    # 2. Lessons not heard yet
    heard = set(json.load(open(sys.argv[2]))) if len(sys.argv) > 2 and sys.argv[2].endswith(".json") else set()
    for l in lessons:
        if heard and l["id"] not in heard:
            await make(f"l-{l['id']}", f"Lesson: {l['title']}", area_of[l["id"]]["title"], [os.path.join(APP, "audio", l["id"] + ".mp3"), 1.0, os.path.join(APP, "audio", l["id"] + "-quiz.mp3")])

    # 3. New interview briefings alternating with drills of never-asked questions (about 16 per drill)
    fresh = [(q, l) for q, l in qs if q["id"] not in ans]
    groups, cur, cur_areas = [], [], []
    for q, l in fresh:
        cur.append((q, l))
        a = area_of[l["id"]]["title"]
        if a not in cur_areas: cur_areas.append(a)
        if len(cur) >= 16:
            groups.append((cur, cur_areas)); cur, cur_areas = [], []
    if cur: groups.append((cur, cur_areas))
    bs = briefings()
    for k in range(max(len(bs), len(groups))):
        if k < len(bs):
            parts = []
            for p in bs[k]["paras"]:
                parts += [await clip(p, V_HOST), 0.7]
            await make(f"b{k + 1:02d}", bs[k]["title"].replace("Briefing: ", ""), "Interview briefing (new)", parts)
        if k < len(groups):
            g, areas = groups[k]
            parts = [await clip("Questions you have not been asked yet. Answer in your head during the pause.", V_HOST), 0.8]
            for q, l in g:
                parts += await question_block(q, l, False)
            await make(f"drill-{k + 1}", f"Quiz: {', '.join(areas[:3])}{'…' if len(areas) > 3 else ''}", f"{len(g)} questions you haven't been asked", parts)

    # 5. Glossary
    parts = [await clip("Glossary. Every acronym and term, with what it means.", V_HOST), 0.8]
    for t, d in data.get("glossary", []):
        parts += [await clip(f"{t}. {d}", V_Q), 0.9]
    await make("glossary", "Glossary: every acronym", f"{len(data.get('glossary', []))} terms", parts)
    finish(tracks)


def finish(tracks):
    if MODE["collect"]: return
    with open(os.path.join(APP, "gym.json"), "w", encoding="utf-8") as f:
        json.dump({"tracks": tracks}, f, ensure_ascii=False)
    print(f"{len(tracks)} tracks, {sum(t['dur'] for t in tracks) / 3600:.2f} h")


async def run():
    MODE["collect"] = True
    await main()
    MODE["collect"] = False
    todo = list(dict.fromkeys(COLLECT))
    print("clips:", len(todo), flush=True)
    sem = asyncio.Semaphore(6)
    async def one(t, v):
        async with sem:
            return await build.tts(t, v)
    await asyncio.gather(*(one(t, v) for t, v in todo))
    print("tts done", flush=True)
    await main()


if __name__ == "__main__":
    asyncio.run(run())
