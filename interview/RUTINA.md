# Interview — processing pending feedback

The app has no AI key: feedback written in **Builder** stays *pending*
until Claude processes it in a Claude Code session. When the user says
something like "process the interview feedback" / "procesa el feedback":

1. List pending feedback (needs `$SUPABASE_ACCESS_TOKEN`):

   ```bash
   python3 interview/tools/db.py -f interview/tools/pending.sql
   ```

2. For each item, rewrite `latest_body` applying the feedback. Rules:
   - English, spoken style: short sentences, natural, easy to read aloud
     in a live online interview. No bullet lists unless asked; aim for
     ~45–90 seconds of speech unless the feedback says otherwise.
   - Keep the user's facts. Never invent employers, numbers or stories;
     if the feedback asks for something you don't know, leave a clear
     `[placeholder]` and say so in `reply`.
   - Consider all pending feedback for the same question together and
     produce one new version.

3. Write the new version and close the feedback in one statement
   (dollar-quote the texts to avoid escaping problems):

   ```sql
   with nv as (
     insert into interview_versions (question_id, version, body, source, note)
     select '<question_id>', coalesce(max(version),0)+1, $b$<new body>$b$, 'claude', $n$<short note of what changed>$n$
     from interview_versions where question_id = '<question_id>'
     returning id)
   update interview_feedback set status='done', processed_at=now(),
     reply=$r$<one or two lines to the user>$r$, result_version_id=(select id from nv)
   where id in ('<feedback_id>', ...);
   ```

4. Report to the user which questions got a new version. Nothing to
   deploy: the app reads the data live.
