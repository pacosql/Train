// Habla con la base de datos de la app Empleo (clave anónima pública, la misma de la web).
const SB = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/";
const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6bGhzZHBneXhuand1ZG1ybnVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MzEzMjgsImV4cCI6MjEwNTAwNzMyOH0.B572twWEEJjnNr1SZDrUCHBG9VgIEo9RXyZXyszjhrM";
const H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
chrome.runtime.onInstalled.addListener((d) => { if (d.reason === "install") chrome.runtime.openOptionsPage(); });

chrome.runtime.onMessage.addListener((msg, _s, reply) => {
  (async () => {
    try {
      if (msg.type === "pack") {
        const r = await fetch(SB + "empleo_paquetes?select=oferta_id,estado,respuestas,preguntas,cv,nota&clave=eq." + encodeURIComponent(msg.clave) + "&order=lista_en.desc.nullslast&limit=1", { headers: H });
        const d = await r.json();
        reply({ ok: true, pack: d[0] || null });
      } else if (msg.type === "aplicada") {
        const now = new Date().toISOString();
        // Solo anota que el formulario se envió. «Aplicada» la pone la captura del correo de confirmación.
        await fetch(SB + "empleo_paquetes?oferta_id=eq." + msg.oferta_id, { method: "PATCH", headers: { ...H, Prefer: "return=minimal" },
          body: JSON.stringify({ estado: "enviada", enviada_en: now }) });
        reply({ ok: true });
      } else if (msg.type === "abrir") {
        // Solo formularios de los portales que sabemos rellenar; en segundo plano para no robar el foco.
        const ok = (msg.urls || []).filter((u) => /^https:\/\/((job-)?boards(\.eu)?\.greenhouse\.io|jobs\.ashbyhq\.com|jobs(\.eu)?\.lever\.co)\//.test(u)).slice(0, 15);
        for (const url of ok) await chrome.tabs.create({ url, active: false });
        reply({ ok: true, n: ok.length });
      } else if (msg.type === "opciones") {
        chrome.runtime.openOptionsPage(); reply({ ok: true });
      } else reply({ ok: false });
    } catch (e) { reply({ ok: false, error: String(e) }); }
  })();
  return true; // respuesta asíncrona
});
