# Letters10 — English spelling, ten a day

The English counterpart of [`ortografia10/`](../ortografia10): same idea, same
black and white newspaper look, with English spelling content written by hand.
«Letters10» is a working name; the tab «Buscar nombre» is there to choose the
real one.

- **URL:** https://pacosql.github.io/Train/letters10/ (workbench) and
  https://pacosql.github.io/Train/letters10/app/ (the app)
- **Supabase prefix:** `letters10_` · **cache:** `letters10-*`

## Files

| File | What it holds |
|---|---|
| `data.js` | Content: 12 areas, 51 rules, about 1,100 words with their usual misspellings, 190 gap sentences, signs, messages, plurals, endings, capitals, homophone meanings, arguments, tricks |
| `engine.js` | Storage, Supabase queue, votes, grade, the 35 question generators (`GEN`), the renderer (`ask`) and the device voice (`speak`) |
| `games.js` | 16 arcade games |
| `content.js` | 32 ideas and 50 quotes with their sources |
| `names.js`, `names-data.js` | «Buscar nombre»: candidates, scoring criterion and the .com check |
| `hub.js`, `index.html` | The workbench: Play, Exercises, Games, Rules, Grade, Ideas, Quotes, Buscar nombre |
| `app/` | The app: daily challenge, Train, Rules, Short videos, settings |
| `app2/` | The same `app/app.js` with `window.L10_V2`: duels by link (`?d=<code>`, tables `letters10_duels` and `letters10_duel_plays`) and the ranking of the week |
| `tables.sql` | `letters10_votes`, `letters10_answers`, `letters10_users`, `letters10_daily`, `letters10_names`, `letters10_duels`, `letters10_duel_plays` |

## Content rules

- Words spelled differently in British and American English never appear in
  right/wrong questions (see `NOT_NEUTRAL` in `data.js`). They live in the
  types «British or American?» and «Are both correct?».
- A real word, or a spelling that some dictionary accepts, is never offered as
  a wrong answer (see `NOT_WRONG`).
- Vocabulary and punctuation terms lean British (full stop, film, at the
  weekend), following the market study, which puts England first.
- No icons, no emojis, no colour. A wrong answer is hatched and struck through.
- The app is silent. Two audio trials («Listen and choose», «Spelling bee») use
  the device's own English voice and only join the mixed rounds if they get a
  like in Exercises.

## Votes

One table for everything: `letters10_votes.item` is `type:<id>`, `game:<id>`,
`idea:<id>`, `quote:q<n>` or `name:<domain>`; `value` is 1 to 5 (stars), -1
(not for me) or 0 (vote removed). The last vote of each item wins, whatever
the device. Device `claude00` is Claude's test device and is ignored.

## Buscar nombre

The .com status in `names-data.js` was read from the registry (Verisign RDAP:
404 means free) on 10 December 2026. The page can check again live from the
browser, try any name, and suggest new combinations. The trademark notes are
web searches, not a search of the trademark offices.

## Not ported yet from Ortografía10

Recording a short video to share, the idea mock-ups, practice rivals and the
class, school and town rankings of `ortografia10/app2/`, and the exercise types and arcades that got
a thumbs-down in Spanish (guess-the-word puzzles, typing, slow puzzles).
