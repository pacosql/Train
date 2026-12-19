# Severalnines Prep

Onboarding study app (all in English) for Paco's Partner Development Manager
role at Severalnines (starts 18 January 2027). Mobile PWA, same engine as
`canonical/`.

- **Concentric rings**: every area has lessons at level 1 (essentials), 2
  (working knowledge) and 3 (expert). "Listen to everything" plays all level-1
  lessons across areas, then level 2, then level 3, each followed by a spoken
  quick check. One-hour sessions are listed on the home page.
- **Background audio**: plain `<audio>` + Media Session API, keeps playing
  with the screen locked; lock-screen play/pause/skip; position synced.
- **Gym**: audio-only deep dives (stories, role plays, objection drill,
  program blueprint) plus a glossary track (`tools/content/gym/*.txt`).
- **Tests**: multiple choice, explanation spoken after a miss, Leitner spaced
  repetition, readiness per area and a "weakest areas" card.
- **Team / Videos / Links**: `media.json` (management photos from
  severalnines.com, podcast and webinar YouTube links, key pages).

Build: `pip install edge-tts`, then `python3 severalnines/tools/build.py` and
`python3 severalnines/tools/gym.py` (needs ffmpeg). TTS is cached in
`tools/.tts-cache` (not committed).

Supabase (`tools/schema.sql`): `severalnines_answers` (every answer: qid, area,
correct) and `severalnines_events` (lessons heard, positions), profile `paco`.
To find weak spots:

```sql
select area, count(*) n, round(100.0*avg(correct::int)) pct
from severalnines_answers where profile='paco' group by area order by pct;
```
