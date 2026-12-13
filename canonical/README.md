# Canonical Prep

Interview prep app (all in English) for the Canonical engineering interview
(Senior Partner Sales Manager, GSI). Mobile PWA, no build step at runtime.

- **Listen**: every lesson plus a spoken "quick check", as one playlist. Plain
  `<audio>` + Media Session API, so it keeps playing with the screen locked or
  in other apps (lock-screen play/pause/skip). Position is remembered.
- **Lessons** ("videos"): slides synced to a pre-generated MP3, then a test.
- **Tests**: multiple choice; a wrong answer shows and speaks the explanation
  before the next question and is asked again at the end of the test.
- **Spaced repetition** (Leitner): wrong → back in 10 min; right → 1 h, 6 h,
  1 day, 3 days; mastered after 5 right in a row.
- **Readiness per area** from the answers, plus lessons watched.

Content lives in `tools/content/*.txt` (format documented in `tools/build.py`).
After editing, run `python3 canonical/tools/build.py` (needs `edge-tts` and
`ffmpeg`) to regenerate `content.json` and `audio/*.mp3`. Unchanged texts
reuse the local TTS cache.

Supabase (`tools/schema.sql`): `canonical_state` (one JSON state per profile,
synced across devices) and `canonical_answers` (log of every answer).
