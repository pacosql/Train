# London

Trip guide (all in English) for Paco and Marga's London trip, 27–31 December
2026. Mobile PWA, no build step at runtime.

- **Swipe / Browse**: 167 places in 12 categories (museums, modern art,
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

## Round 2 (26 Dec)

- `tools/hours.txt`: opening hours for 27–31 Dec and price of every place (`ok` = confirmed in a published source, `?` = not confirmed).
- `tools/events.json`: concerts and shows per night. `tools/trip.json`: hotel, airport transfers, walks from the hotel.
- `tools/photos.json`: photo spots (classic / cool), how to get the shot, Commons search query and Instagram tag.
- Photos come from Wikipedia and Wikimedia Commons, fetched in the visitor's browser (the build container is blocked there), with video stills as fallback.
- Offline: "Download everything" on the Today tab stores audio (`london-audio-v1`), photos and map tiles (`london-img-v1`) with the Cache API; `sw.js` serves them, including byte ranges for audio. YouTube videos need a connection.
