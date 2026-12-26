#!/usr/bin/env python3
"""Build london/content.json, img/*.jpg and audio/*.mp3.

Sources: tools/content/*.txt (places), tools/hours.txt (opening hours for
27-31 December and prices), tools/stories.txt (audio stories with slides),
tools/plan.json (day plan), tools/trip.json (hotel and walks from it),
tools/events.json (concerts by day).

Places format:
  @cat id | Title | emoji
  @p id | Name | Area | lat,lng | price | Wikipedia_title (reference only)
  b: one-line blurb        u: website        t: practical tip
  s: Label=Wiki_title; ... (things you will see; each gets its own video and still)
  y: YouTube search override      fav: paco (pre-liked favourite)
  free text = the story (shown and spoken)
Stories format:
  @story id | Title | emoji
  = Slide title | place-id or wiki:Title
  narration

Photos: the app asks Wikipedia for the lead photo of each Wikipedia_title at
run time (in the visitor's browser) and falls back to still frames of the
YouTube video found here for each place (linked, not copied). Needs: pip install edge-tts, ffmpeg. Network results (videos, speech) are cached in tools/.cache so a rebuild only fetches what changed.
Run: python3 london/tools/build.py [--no-audio] [--no-media]
"""
import asyncio, hashlib, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
CACHE = os.path.join(HERE, ".cache")
AUDIO = os.path.join(APP, "audio")
VOICE_PLACE = "en-GB-SoniaNeural"
VOICE_STORY = "en-GB-RyanNeural"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"


def slug(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")


def parse_places():
    cats, places, p = [], [], None
    for fn in sorted(os.listdir(os.path.join(HERE, "content"))):
        for raw in open(os.path.join(HERE, "content", fn), encoding="utf-8"):
            line = raw.strip()
            if not line:
                continue
            if line.startswith("@cat "):
                cid, title, emoji = [x.strip() for x in line[5:].split("|")]
                if cid not in [c["id"] for c in cats]:
                    cats.append({"id": cid, "title": title, "emoji": emoji})
                cur, p = cid, None
            elif line.startswith("@p "):
                pid, name, area, ll, price, wiki = [x.strip() for x in line[3:].split("|")]
                lat, lng = [float(x) for x in ll.split(",")]
                p = {"id": pid, "name": name, "cat": cur, "area": area, "lat": lat, "lng": lng,
                     "price": price, "wiki": wiki, "blurb": "", "url": "", "tip": "", "see": [], "say": ""}
                places.append(p)
            elif line.startswith("b: "):
                p["blurb"] = line[3:]
            elif line.startswith("u: "):
                p["url"] = line[3:]
            elif line.startswith("t: "):
                p["tip"] = line[3:]
            elif line.startswith("y: "):
                p["yq"] = line[3:]
            elif line.startswith("fav: "):
                p["fav"] = line[5:]
            elif line.startswith("s: "):
                for part in line[3:].split(";"):
                    label, wiki = part.rsplit("=", 1)
                    p["see"].append({"label": label.strip(), "wiki": wiki.strip()})
            else:
                p["say"] = (p["say"] + " " + line).strip()
    ids = [p["id"] for p in places]
    assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
    # Opening hours for 27-31 December and the price of every place: tools/hours.txt
    hours = {}
    for raw in open(os.path.join(HERE, "hours.txt"), encoding="utf-8"):
        if raw.strip() and not raw.startswith("#"):
            c = [x.strip() for x in raw.split("|")]
            assert len(c) == 8, raw
            hours[c[0]] = {"open": c[1:6], "cost": c[6], "ok": c[7] == "ok"}
    assert not set(hours) - set(ids), set(hours) - set(ids)
    for p in places:
        assert p["blurb"] and p["say"] and p["url"], p["id"]
        assert p["id"] in hours, "no hours line for " + p["id"]
        p.update(hours[p["id"]])
    return cats, places


def parse_stories():
    stories, s = [], None
    for raw in open(os.path.join(HERE, "stories.txt"), encoding="utf-8"):
        line = raw.strip()
        if not line:
            continue
        if line.startswith("@story "):
            sid, title, emoji = [x.strip() for x in line[7:].split("|")]
            s = {"id": sid, "title": title, "emoji": emoji, "slides": []}
            stories.append(s)
        elif line.startswith("= "):
            title, ref = [x.strip() for x in line[2:].split("|")]
            s["slides"].append({"title": title, "ref": ref, "say": ""})
        else:
            s["slides"][-1]["say"] = (s["slides"][-1]["say"] + " " + line).strip()
    return stories


def get(url, binary=False, tries=4):
    for a in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-GB,en;q=0.9"})
            data = urllib.request.urlopen(req, timeout=40).read()
            return data if binary else data.decode("utf-8", "replace")
        except Exception as e:
            err = e
            time.sleep(3 + 5 * a)
    print("  fetch failed:", url[:90], err, file=sys.stderr)
    return None


def load(name):
    path = os.path.join(CACHE, name)
    return json.load(open(path)) if os.path.exists(path) else {}


def save(name, data):
    json.dump(data, open(os.path.join(CACHE, name), "w"), ensure_ascii=False, indent=0)


def youtube(jobs):
    """jobs: {key: search query}. One embeddable YouTube video per key (first sensible search
    result), plus which still-frame size exists for it. Cached in .cache/yt.json."""
    cache = load("yt.json")
    for key, q in jobs.items():
        if key in cache and cache[key].get("q", q) == q and (not cache[key] or "res" in cache[key]):
            continue
        found = cache.get(key) if cache.get(key, {}).get("q") == q else None
        if not found:
            found = {}
            html = get("https://www.youtube.com/results?search_query=" + urllib.parse.quote_plus(q)) or ""
            m = re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S)
            if m:
                def walk(o):
                    if isinstance(o, dict):
                        if "videoRenderer" in o:
                            yield o["videoRenderer"]
                        for v in o.values():
                            yield from walk(v)
                    elif isinstance(o, list):
                        for v in o:
                            yield from walk(v)
                for v in walk(json.loads(m.group(1))):
                    length = v.get("lengthText", {}).get("simpleText", "")
                    parts = [int(x) for x in length.split(":")] if length else []
                    secs = sum(x * 60 ** i for i, x in enumerate(reversed(parts)))
                    if not 45 <= secs <= 1500:
                        continue
                    title = "".join(r.get("text", "") for r in v.get("title", {}).get("runs", []))
                    if get("https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote("https://www.youtube.com/watch?v=" + v["videoId"]), tries=1):
                        found = {"id": v["videoId"], "title": title, "q": q}
                        break
            time.sleep(1.5)
        if found:
            # Still frames taken from the video itself: maxres1..3 when the upload is HD, else sd1..3.
            found["res"] = "maxres" if get(f"https://i.ytimg.com/vi/{found['id']}/maxres2.jpg", binary=True, tries=1) else "sd"
        cache[key] = found
        save("yt.json", cache)
        print("  yt", key, "->", found.get("title", "NONE")[:70], found.get("res", ""), flush=True)
    return cache


def still(v, n):
    return f"https://i.ytimg.com/vi/{v['id']}/{v.get('res', 'sd')}{n}.jpg" if v else ""


def spoken(t):
    t = t.replace("&", " and ").replace("£", " pounds ").replace("¾", " and three quarters")
    return re.sub(r"\s+", " ", t).strip()


async def tts(text, voice):
    key = hashlib.sha1(f"{voice}|{text}".encode()).hexdigest()[:16]
    path = os.path.join(CACHE, key + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return path
    import edge_tts
    for attempt in range(6):
        try:
            c = edge_tts.Communicate(text, voice, rate="-4%", proxy=os.environ.get("HTTPS_PROXY"))
            await c.save(path + ".tmp")
            os.replace(path + ".tmp", path)
            return path
        except Exception as e:
            print("retry", attempt, e, file=sys.stderr)
            await asyncio.sleep(2 + attempt * 4)
    raise SystemExit("TTS failed: " + text[:60])


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).strip())


def concat(parts, out):
    inputs, starts, t = [], [], 0.0
    for p in parts:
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
                    "-ac", "1", "-ar", "24000", "-b:a", "40k", out], check=True)
    return starts, round(duration(out), 2)


async def build_audio(places, stories):
    os.makedirs(AUDIO, exist_ok=True)
    sem = asyncio.Semaphore(6)

    async def one(text, voice):
        async with sem:
            return await tts(spoken(text), voice)

    jobs = {}
    for p in places:
        jobs[("p", p["id"])] = one(f"{p['name']}. {p['area']}. {p['say']}", VOICE_PLACE)
    for s in stories:
        jobs[("t", s["id"])] = one(s["title"] + ".", VOICE_STORY)
        for i, sl in enumerate(s["slides"]):
            jobs[("s", s["id"], i)] = one(sl["say"], VOICE_STORY)
    keys = list(jobs)
    got = dict(zip(keys, await asyncio.gather(*jobs.values())))
    total = 0.0
    for p in places:
        _, p["dur"] = concat([got[("p", p["id"])], 0.7], os.path.join(AUDIO, "p-" + p["id"] + ".mp3"))
        total += p["dur"]
    for s in stories:
        parts = [got[("t", s["id"])], 0.7]
        for i in range(len(s["slides"])):
            parts += [got[("s", s["id"], i)], 0.9]
        starts, s["dur"] = concat(parts, os.path.join(AUDIO, "s-" + s["id"] + ".mp3"))
        for i, sl in enumerate(s["slides"]):
            sl["cue"] = 0.0 if i == 0 else starts[2 + 2 * i]
        total += s["dur"]
        print(" story", s["id"], round(s["dur"]), "s")
    print(f"total listening: {total/60:.0f} min")


def main():
    os.makedirs(CACHE, exist_ok=True)
    cats, places = parse_places()
    stories = parse_stories()
    plan = json.load(open(os.path.join(HERE, "plan.json")))
    trip = json.load(open(os.path.join(HERE, "trip.json")))
    events = json.load(open(os.path.join(HERE, "events.json")))
    ids = {p["id"] for p in places}
    for w in trip["walks"]:
        for _, pid in w["stops"]:
            assert pid in ids, pid
    for e in events:
        assert e.get("where") or e["venue"] in ids, e
    for d in plan:
        for _, pid in d["stops"]:
            assert pid in ids, pid
    # Photo spots: tools/photos.json marks places (classic or cool) and says how to take the shot.
    photos = {x["id"]: x for x in json.load(open(os.path.join(HERE, "photos.json")))}
    assert not set(photos) - ids, set(photos) - ids
    for p in places:
        assert p["cat"] != "photo" or p["id"] in photos, p["id"]
        if p["id"] in photos:
            x = photos[p["id"]]
            p["photo"] = {"kind": x["kind"], "shot": x["shot"], "q": x["q"], "tag": x["tag"]}
    media = "--no-media" not in sys.argv

    # Photos are still frames of the YouTube video found for each place, each highlight
    # ("what you will see") and each story slide; the app links them, nothing is copied.
    jobs = {}
    for p in places:
        jobs[p["id"]] = p.pop("yq", None) or f"{p['name']} London"
        for s in p["see"]:
            jobs[p["id"] + "--" + slug(s["label"])] = f"{s['label']} {p['name']}"
    for s in stories:
        for sl in s["slides"]:
            if sl["ref"].startswith("wiki:"):
                jobs["story-" + slug(sl["ref"][5:])] = sl["ref"][5:].replace("_", " ").replace(",", "") + " history"
    yt = youtube(jobs) if media else load("yt.json")
    for p in places:
        v = yt.get(p["id"]) or {}
        p["yt"], p["ytq"] = v.get("id", ""), jobs[p["id"]]
        p["img"] = still(v, 2)
        p["shots"] = [still(v, 1), still(v, 3)] if v else []
        see = []
        for s in p["see"]:
            sv = yt.get(p["id"] + "--" + slug(s["label"])) or {}
            if sv:
                see.append({"label": s["label"], "img": still(sv, 2), "yt": sv["id"], "wiki": s["wiki"].split("#")[0]})
        p["see"] = see
        p["wiki"] = p["wiki"].split("#")[0]
    byid = {p["id"]: p for p in places}
    for s in stories:
        for sl in s["slides"]:
            ref = sl.pop("ref")
            if ref.startswith("wiki:"):
                sl["img"] = still(yt.get("story-" + slug(ref[5:])) or {}, 2)
                sl["wiki"] = ref[5:]
            else:
                sl["img"] = byid[ref]["img"]
                sl["place"] = ref
    if "--no-audio" not in sys.argv:
        asyncio.run(build_audio(places, stories))
    else:
        old = json.load(open(os.path.join(APP, "content.json"))) if os.path.exists(os.path.join(APP, "content.json")) else {}
        od = {p["id"]: p.get("dur", 0) for p in old.get("places", [])}
        for p in places:
            p["dur"] = od.get(p["id"], 0)
        os_ = {s["id"]: s for s in old.get("stories", [])}
        for s in stories:
            o = os_.get(s["id"], {})
            s["dur"] = o.get("dur", 0)
            for i, sl in enumerate(s["slides"]):
                sl["cue"] = (o.get("slides") or [{}] * 99)[i].get("cue", 0) if i < len(o.get("slides", [])) else 0

    with open(os.path.join(APP, "content.json"), "w", encoding="utf-8") as f:
        json.dump({"cats": cats, "places": places, "stories": stories, "plan": plan, "hotel": trip["hotel"], "travel": trip["travel"], "walks": trip["walks"], "events": events}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(cats)} categories, {len(places)} places, {len(stories)} stories, {len(events)} events")


if __name__ == "__main__":
    main()
