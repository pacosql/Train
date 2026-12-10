# Interview Coach 💬

PWA (no build), all in English, to prepare and deliver spoken answers to
interview questions.

- **Interview mode** (`#/interview`, default): open it in the browser
  during an online interview. Type to filter, ↑/↓ + Enter or click a
  question, and the latest version of its answer opens full screen in
  big text (A−/A+ to resize, Esc to go back), with a ▶ player at the
  bottom for the latest Google voice MP3 generated in Builder.
- **Builder** (`#/builder`): add/edit/reorder/archive questions, write
  answers (every save is a new version; any old version can be
  restored), download a **🔊 Google voice MP3** of the current
  answer (Google Cloud Text-to-Speech through the shared `readaloud-tts`
  Edge Function; file named after the question — it is also saved with
  the question, and Interview mode shows a ▶ player under the answer with
  the latest MP3), open **🕘 Version history** (all questions or one, with
  “Changes vs vN” highlighting what changed), record yourself reading the current version, and leave
  feedback. Feedback stays *pending* until Claude processes it in a
  Claude Code session and writes a new version — see
  [`RUTINA.md`](./RUTINA.md).

URL: `https://<user>.github.io/Train/interview/`

## Data

See [`tools/schema.sql`](./tools/schema.sql). Tables `interview_questions`,
`interview_versions`, `interview_recordings`, `interview_feedback`
(RLS on, anon read/write on these tables only) and Storage bucket
`interview` for the audio (`<question_id>/<timestamp>.webm|m4a`).
`tools/db.py` runs SQL through the Management API.
