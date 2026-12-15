// Corre solo en la app Empleo: le dice a la página que la extensión está instalada
// y abre en pestañas los formularios que la página le pide (botón «Abrir las listas»).
(async () => {
  const s = await chrome.storage.local.get(["perfil", "cvs"]);
  const p = s.perfil || {}, cvs = s.cvs || {};
  const d = document.documentElement.dataset;
  d.empleoExt = chrome.runtime.getManifest().version;
  d.empleoExtDatos = p.first && p.email ? "1" : "0";
  d.empleoExtCv = Object.keys(cvs).some((k) => cvs[k] && cvs[k].data) ? "1" : "0";
  window.dispatchEvent(new Event("empleo-ext"));
  window.addEventListener("message", (e) => {
    if (e.source !== window || !e.data || e.data.empleo !== "abrir" || !Array.isArray(e.data.urls)) return;
    chrome.runtime.sendMessage({ type: "abrir", urls: e.data.urls }, (r) => window.postMessage({ empleo: "abiertas", n: (r && r.n) || 0 }, "*"));
  });
  window.addEventListener("message", (e) => {
    if (e.source === window && e.data && e.data.empleo === "abrir1")
      chrome.runtime.sendMessage({ type: "abrir1", url: e.data.url, oferta_id: e.data.oferta_id }, (r) => window.postMessage({ empleo: "abierta1", ok: !!(r && r.ok), id: e.data.id }, "*"));
  });
  window.addEventListener("message", (e) => {
    if (e.source === window && e.data && e.data.empleo === "opciones") chrome.runtime.sendMessage({ type: "opciones" });
  });
})();
