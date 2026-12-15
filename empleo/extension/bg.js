// Habla con la base de datos de la app Empleo (clave anónima pública, la misma de la web).
const SB = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/";
const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6bGhzZHBneXhuand1ZG1ybnVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MzEzMjgsImV4cCI6MjEwNTAwNzMyOH0.B572twWEEJjnNr1SZDrUCHBG9VgIEo9RXyZXyszjhrM";
const H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };

// Icono: en una página web rellena el formulario que tengas abierto (cualquier portal); en otra cosa abre «Mis datos».
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || !/^https?:/.test(tab.url || "") || /pacosql\.github\.io\/Train\/empleo/.test(tab.url)) return chrome.runtime.openOptionsPage();
  const k = "t" + tab.id, ya = (await chrome.storage.session.get(k))[k];
  if (!ya) await chrome.storage.session.set({ [k]: "manual" });
  // Si ya está cargado en la página, rellena otra vez; si no, se carga (y rellena al cargar).
  let ya2 = false;
  try { const r = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: () => { if (window.__empleoRellenar) { window.__empleoRellenar(); return true; } return false; } }); ya2 = r.some((x) => x.result); } catch (e) {}
  if (!ya2) try { await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ["content.js"] }); } catch (e) {}
});
chrome.contextMenus && chrome.runtime.onInstalled.addListener(() => {
  try { chrome.contextMenus.create({ id: "datos", title: "Mis datos y CV", contexts: ["action"] }); } catch (e) {}
});
chrome.contextMenus && chrome.contextMenus.onClicked.addListener((i) => { if (i.menuItemId === "datos") chrome.runtime.openOptionsPage(); });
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
      } else if (msg.type === "abrir1") {
        // Abre UNA oferta desde la app y recuerda qué oferta es esa pestaña: así se puede rellenar en cualquier portal.
        if (!/^https?:\/\//.test(msg.url || "")) return reply({ ok: false });
        const tab = await chrome.tabs.create({ url: msg.url, active: true });
        await chrome.storage.session.set({ ["t" + tab.id]: msg.oferta_id });
        reply({ ok: true });
      } else if (msg.type === "packTab") {
        const id = _s.tab && (await chrome.storage.session.get("t" + _s.tab.id))["t" + _s.tab.id];
        if (!id) return reply({ ok: true, pack: null });
        if (id === "manual") return reply({ ok: true, oferta_id: "manual", pack: null });
        const r = await fetch(SB + "empleo_paquetes?select=oferta_id,estado,respuestas,preguntas,cv,nota&oferta_id=eq." + encodeURIComponent(id), { headers: H });
        const d = await r.json();
        reply({ ok: true, oferta_id: id, pack: d[0] || null });
      } else if (msg.type === "opciones") {
        chrome.runtime.openOptionsPage(); reply({ ok: true });
      } else reply({ ok: false });
    } catch (e) { reply({ ok: false, error: String(e) }); }
  })();
  return true; // respuesta asíncrona
});

// Pestañas abiertas desde la app (y las que estas abran: «Apply» suele abrir otra): al cargar, se les inyecta el rellenador.
chrome.tabs.onCreated.addListener(async (tab) => {
  if (tab.openerTabId == null) return;
  const k = "t" + tab.openerTabId, v = (await chrome.storage.session.get(k))[k];
  if (v) await chrome.storage.session.set({ ["t" + tab.id]: v });
});
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info.status !== "complete") return;
  const k = "t" + tabId;
  if (!(await chrome.storage.session.get(k))[k]) return;
  try { await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, files: ["content.js"] }); } catch (e) {}
});
chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove("t" + tabId));
