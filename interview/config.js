// Config for the "Interview" app. Shares the Supabase project with the
// other apps of this hosting; all its tables use the "interview_" prefix
// and its recordings live in the "interview" Storage bucket.
//
// The anon key is public by design (used in the browser) and protected
// by Row Level Security policies on each table.
window.INTERVIEW_CONFIG = {
  url: "https://dzlhsdpgyxnjwudmrnul.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6bGhzZHBneXhuand1ZG1ybnVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MzEzMjgsImV4cCI6MjEwNTAwNzMyOH0.B572twWEEJjnNr1SZDrUCHBG9VgIEo9RXyZXyszjhrM",
  tablePrefix: "interview_",
  bucket: "interview",
  // Google Text-to-Speech MP3s: the shared Edge Function deployed by Read
  // Aloud (readaloud/supabase/functions/readaloud-tts, key as Supabase secret).
  ttsFunction: "readaloud-tts",
};
