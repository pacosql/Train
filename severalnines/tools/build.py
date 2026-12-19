#!/usr/bin/env python3
"""Build severalnines/content.json and the MP3s from tools/content/*.txt.

Format of the content files:
  @area id | Title | emoji
  @lesson [1] Title          level 1 (essentials), 2 (working knowledge) or 3 (expert)
  = Slide title
  * bullet shown on screen
  narration lines (spoken)
  @q Question
  + correct option
  - wrong option
  ! explanation (shown and spoken after a wrong answer)

Audio (needs edge-tts and ffmpeg; cached by text hash in tools/.tts-cache):
  audio/<lessonId>.mp3      one file per lesson, slides concatenated, with cue times
  audio/<lessonId>-quiz.mp3 spoken quick check (question, pause, answer, explanation)
  audio/<qid>.mp3           explanation for wrong answers
Run: python3 severalnines/tools/build.py [--no-audio]
"""
import asyncio, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
CACHE = os.path.join(HERE, ".tts-cache")
AUDIO = os.path.join(APP, "audio")
VOICE_LESSON = "en-US-AndrewNeural"
VOICE_QUIZ = "en-US-AvaNeural"


def parse():
    areas, area, lesson, slide, q = [], None, None, None, None
    for fn in sorted(os.listdir(os.path.join(HERE, "content"))):
        if not fn.endswith(".txt"):
            continue
        for raw in open(os.path.join(HERE, "content", fn), encoding="utf-8"):
            line = raw.strip()
            if not line:
                continue
            if line.startswith("@area "):
                aid, title, emoji = [x.strip() for x in line[6:].split("|")]
                area = {"id": aid, "title": title, "emoji": emoji, "lessons": []}
                areas.append(area)
                lesson = slide = q = None
            elif line.startswith("@lesson "):
                n = len(area["lessons"]) + 1
                m = re.match(r"\[(\d)\]\s*(.*)", line[8:].strip())
                lvl, title = (int(m.group(1)), m.group(2)) if m else (1, line[8:].strip())
                lesson = {"id": f"{area['id']}-{n}", "title": title, "level": lvl, "slides": [], "questions": []}
                area["lessons"].append(lesson)
                slide = q = None
            elif line.startswith("= "):
                slide = {"title": line[2:].strip(), "bullets": [], "say": ""}
                lesson["slides"].append(slide)
                q = None
            elif line.startswith("@q "):
                n = len(lesson["questions"]) + 1
                q = {"id": f"{lesson['id']}-q{n}", "q": line[3:].strip(), "options": [], "answer": 0, "why": ""}
                lesson["questions"].append(q)
                slide = None
            elif q is not None and line[:2] in ("+ ", "- "):
                if line[0] == "+":
                    q["answer"] = len(q["options"])
                q["options"].append(line[2:].strip())
            elif q is not None and line.startswith("! "):
                q["why"] = line[2:].strip()
            elif slide is not None and line.startswith("* "):
                slide["bullets"].append(line[2:].strip())
            elif slide is not None:
                slide["say"] = (slide["say"] + " " + line).strip()
            else:
                raise SystemExit(f"{fn}: unexpected line: {line}")
    for a in areas:
        for l in a["lessons"]:
            for qq in l["questions"]:
                assert len(qq["options"]) == 4 and qq["why"], qq["id"]
            for s in l["slides"]:
                assert s["say"], (l["id"], s["title"])
    return areas


STOP = set("the a an and or of to in on for is are it its with as by be that this what which how when you your do does not from at can".split())


def words(t):
    return {w for w in re.findall(r"[a-z0-9]+", t.lower()) if w not in STOP and len(w) > 2}


def load_glossary():
    g = []
    for line in open(os.path.join(HERE, "glossary.txt"), encoding="utf-8"):
        if line.strip() and not line.startswith("#"):
            t, d = [x.strip() for x in line.split("|", 1)]
            g.append((t, d))
    return g


def add_terms(areas):
    """Jargon used in each question, with a plain definition, for the explanation after a miss."""
    g = load_glossary()
    for a in areas:
        for l in a["lessons"]:
            for q in l["questions"]:
                key = q["options"][q["answer"]] + " " + q["why"]
                every = q["q"] + " " + " ".join(q["options"]) + " " + q["why"]
                found = []
                for t, d in g:
                    flags = 0 if any(c.isupper() for c in t) else re.I
                    pat = r"(?<![A-Za-z])" + re.escape(t) + r"s?(?![A-Za-z])"
                    if re.search(pat, every, flags):
                        found.append((0 if re.search(pat, key, flags) else 1, t, d))
                found.sort(key=lambda x: x[0])
                q["terms"] = [[t, d] for _, t, d in found[:5]]


def link_slides(areas):
    """For each question, the slide of its lesson that explains it best (word overlap)."""
    for a in areas:
        for l in a["lessons"]:
            sw = [words(s["title"] + " " + " ".join(s["bullets"]) + " " + s["say"]) for s in l["slides"]]
            for q in l["questions"]:
                qw = words(q["q"] + " " + q["options"][q["answer"]] + " " + q["why"])
                q["slide"] = max(range(len(sw)), key=lambda i: (len(qw & sw[i]), -i))


def spoken(t):
    # Make on-screen notation read naturally.
    t = t.replace("+", " plus ").replace("&", " and ").replace("/", " or ")
    return re.sub(r"\s+", " ", t).strip()


async def tts(text, voice, rate="+0%"):
    key = hashlib.sha1(f"{voice}|{rate}|{text}".encode()).hexdigest()[:16]
    path = os.path.join(CACHE, key + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return path
    import edge_tts
    for attempt in range(5):
        try:
            c = edge_tts.Communicate(text, voice, rate=rate, proxy=os.environ.get("HTTPS_PROXY"))
            await c.save(path + ".tmp")
            os.replace(path + ".tmp", path)
            return path
        except Exception as e:  # network hiccups
            print("retry", attempt, e, file=sys.stderr)
            await asyncio.sleep(2 + attempt * 3)
    raise SystemExit("TTS failed: " + text[:60])


def duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path])
    return float(out.strip())


def concat(parts, out):
    """parts: list of mp3 paths or float seconds of silence. Returns start time of each part."""
    inputs, filters, starts, t = [], [], [], 0.0
    for i, p in enumerate(parts):
        starts.append(round(t, 2))
        if isinstance(p, float):
            inputs += ["-f", "lavfi", "-t", str(p), "-i", "anullsrc=r=24000:cl=mono"]
            t += p
        else:
            inputs += ["-i", p]
            t += duration(p)
    n = len(parts)
    fil = "".join(f"[{i}:a]aresample=24000,aformat=channel_layouts=mono[a{i}];" for i in range(n))
    fil += "".join(f"[a{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1[out]"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", fil, "-map", "[out]",
                    "-ac", "1", "-ar", "24000", "-b:a", "32k", out], check=True)
    return starts, round(duration(out), 2)


async def build_audio(areas):
    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(AUDIO, exist_ok=True)
    sem = asyncio.Semaphore(6)

    async def one(text, voice):
        async with sem:
            return await tts(text, voice)

    jobs = {}
    for a in areas:
        for l in a["lessons"]:
            jobs[("t", l["id"])] = one(f"{l['title']}.", VOICE_LESSON)
            for i, s in enumerate(l["slides"]):
                jobs[("s", l["id"], i)] = one(spoken(s["say"]), VOICE_LESSON)
            for q in l["questions"]:
                jobs[("q", q["id"])] = one(spoken(q["q"]), VOICE_QUIZ)
                jobs[("a", q["id"])] = one(spoken(f"The answer: {q['options'][q['answer']]}. {q['why']}"), VOICE_QUIZ)
                terms = " ".join(f"{t}: {d}" for t, d in q.get("terms", []))
                jobs[("w", q["id"])] = one(spoken(f"The right answer is: {q['options'][q['answer']]}. {q['why']}" + (f" Key terms. {terms}" if terms else "")), VOICE_QUIZ)
    jobs[("intro",)] = one("Quick check. Try to answer each question before you hear the answer.", VOICE_QUIZ)
    keys = list(jobs)
    res = await asyncio.gather(*jobs.values())
    got = dict(zip(keys, res))
    print("tts clips:", len(got))

    total = 0.0
    for a in areas:
        for l in a["lessons"]:
            parts = [got[("t", l["id"])], 0.6]
            for i in range(len(l["slides"])):
                parts += [got[("s", l["id"], i)], 0.9]
            starts, dur = concat(parts, os.path.join(AUDIO, l["id"] + ".mp3"))
            l["cues"] = [starts[2 + 2 * i] for i in range(len(l["slides"]))]
            l["cues"][0] = 0.0
            l["dur"] = dur
            qparts = [got[("intro",)], 0.8]
            for q in l["questions"]:
                qparts += [got[("q", q["id"])], 4.0, got[("a", q["id"])], 1.5]
            qstarts, qdur = concat(qparts, os.path.join(AUDIO, l["id"] + "-quiz.mp3"))
            l["quizCues"] = [qstarts[2 + 4 * i] for i in range(len(l["questions"]))]
            l["quizDur"] = qdur
            for q in l["questions"]:
                out = os.path.join(AUDIO, q["id"] + ".mp3")
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", got[("w", q["id"])], "-ac", "1",
                                "-ar", "24000", "-b:a", "32k", out], check=True)
                q["whyDur"] = round(duration(out), 2)
            total += dur + qdur
            print(l["id"], round(dur), "s +", round(qdur), "s quiz")
    print(f"total listening: {total/3600:.2f} h")


def main():
    areas = parse()
    link_slides(areas)
    add_terms(areas)
    if "--no-audio" not in sys.argv:
        asyncio.run(build_audio(areas))
    nq = sum(len(l["questions"]) for a in areas for l in a["lessons"])
    nl = sum(len(a["lessons"]) for a in areas)
    with open(os.path.join(APP, "content.json"), "w", encoding="utf-8") as f:
        json.dump({"areas": areas, "glossary": [[t, d] for t, d in load_glossary() if any(c.isupper() for c in t)]}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(areas)} areas, {nl} lessons, {nq} questions")


if __name__ == "__main__":
    main()
