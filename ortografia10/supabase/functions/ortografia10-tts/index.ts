// Supabase Edge Function: ortografia10-tts
//
// Voz natural en español de España para los vídeos cortos de Ortografía10
// (app/reels.js). Usa Google Cloud Text-to-Speech con el mismo secreto
// GOOGLE_TTS_KEY que readaloud-tts (vive solo en Supabase, nunca en el repo).
//
// POST { text, voice?, rate? }  →  audio/mpeg
//
// Cerrada: solo responde a quien manda la cabecera x-o10-token con el token
// correcto. Aquí solo está su huella SHA-256; el token no está en el repo ni en
// la app (los audios se generan una vez, fuera de la app, y se suben como MP3).
const TOKEN_SHA256 = "e2f61129df6ccd52c0ac8e0924ff6df4c755cf1103ed2ebcb278965ed230d9f6";
async function sha256(t: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const MAX_TEXT = 600;
const VOICES = [
  "es-ES-Chirp3-HD-Kore", "es-ES-Chirp3-HD-Aoede", "es-ES-Chirp3-HD-Leda", "es-ES-Chirp3-HD-Zephyr",
  "es-ES-Chirp3-HD-Charon", "es-ES-Chirp3-HD-Puck", "es-ES-Chirp3-HD-Fenrir", "es-ES-Chirp3-HD-Orus",
  "es-ES-Neural2-A", "es-ES-Neural2-F", "es-ES-Neural2-G", "es-ES-Studio-C", "es-ES-Studio-F",
];
const cors = {
  "Access-Control-Allow-Origin": "https://pacosql.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-o10-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status: number) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if ((await sha256(req.headers.get("x-o10-token") || "")) !== TOKEN_SHA256) return json({ error: "forbidden" }, 403);
    const key = Deno.env.get("GOOGLE_TTS_KEY");
    if (!key) return json({ error: "missing Google key" }, 503);
    const { text, voice, rate } = await req.json();
    const t = String(text || "").trim();
    if (!t) return json({ error: "empty text" }, 400);
    if (t.length > MAX_TEXT) return json({ error: "text too long" }, 413);
    const v = VOICES.includes(voice) ? voice : VOICES[0];
    const r = Math.min(1.5, Math.max(0.7, Number(rate) || 0.9));
    const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: { text: t }, voice: { languageCode: "es-ES", name: v }, audioConfig: { audioEncoding: "MP3", speakingRate: r } }),
    });
    const d = await res.json();
    if (!res.ok) return json({ error: "Google: " + (d.error?.message || res.status) }, 502);
    const out = Uint8Array.from(atob(d.audioContent), (ch) => ch.charCodeAt(0));
    return new Response(out, { headers: { ...cors, "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000" } });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
