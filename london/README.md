# London

Trip guide (all in English) for Paco and Marga's London trip, 27–31 December
2026. Mobile PWA, no build step at runtime.

- **Swipe / Browse**: 128 places in 11 categories (museums, modern art,
  musicals, events, views, restaurants, pubs, shopping, books, landmarks,
  markets). Each person (Paco or Marga) likes or skips; a place both like is a
  match. Grid or list, search, filters.
- **Map**: every place as a pin; tap any point (or "near me") for the closest
  cool things with walking minutes.
- **Listen**: 13 narrated stories about London plus a short audio story per
  place. Plain `<audio>` + Media Session, so it keeps playing with the screen
  locked. Stories can also be watched as slide "videos" with subtitles.
- **Plan**: suggested route for the five days, what to book, and your own likes.
- Each place: photos (still frames of its YouTube video, linked not copied),
  the video itself, practical tip for those dates, website, directions.

Content: `tools/content/*.txt` (places), `tools/stories.txt`, `tools/plan.json`.
Build: `pip install edge-tts`, then `python3 london/tools/build.py` (needs
ffmpeg) regenerates `content.json` and `audio/*.mp3`. Network results are
cached in `tools/.cache` (not committed).

Supabase (`tools/schema.sql`): `london_votes` (profile, place_id, vote) and
`london_state` (listening progress per profile).
