#!/usr/bin/env node
// Ensayo general: abre cada formulario preparado con la extensión Empleo Autofill cargada y un perfil FALSO,
// y apunta qué se rellena y qué queda en amarillo. NUNCA envía nada (no pulsa Submit).
//   PW=$(npm root -g)/playwright node empleo/tools/probar.js <entrada.json> <salida.json>
// entrada: [{oferta_id, url, ats}] → salida: [{oferta_id, ok, n, faltan:[...], cv, error}]
const { chromium } = require(process.env.PW || "playwright"); const fs = require("fs"); const path = require("path");
(async () => {
  const ext = path.join(__dirname, "..", "extension");
  const dir = fs.mkdtempSync("/tmp/empleo-prueba-");
  const ctx = await chromium.launchPersistentContext(dir, { channel: "chromium", headless: true, ignoreHTTPSErrors: true,
    proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined, viewport: { width: 1300, height: 1500 },
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, "--ignore-certificate-errors"] });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker", { timeout: 20000 });
  const pdf = "data:application/pdf;base64," + Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF").toString("base64");
  await sw.evaluate(async (pdf) => chrome.storage.local.set({ perfil: { first: "Testo", last: "Pruebas", preferred: "Testo", legal: "Testo Pruebas", email: "testo.pruebas@example.com", phone: "+34 600 000 000",
    linkedin: "https://www.linkedin.com/in/testo", website: "https://example.com", address: "Calle Falsa 1", postal: "30001", city: "Murcia", region: "Murcia", country: "Spain", company: "Acme", title: "Tester", salario: "100000" },
    cvs: { partner: { name: "CV-prueba.pdf", type: "application/pdf", data: pdf } } }), pdf);
  const items = JSON.parse(fs.readFileSync(process.argv[2])); const out = []; let i = 0; const usadas = new Set();
  const una = async (it) => {
    const r = { oferta_id: it.oferta_id, ok: false, n: 0, faltan: [], cv: false };
    let p;
    try {
      // Igual que el botón «Abrir» de la app: la extensión abre la pestaña y recuerda de qué oferta es.
      const antes = new Set(ctx.pages());
      await sw.evaluate(async ([url, oid]) => { const t = await chrome.tabs.create({ url: "about:blank" }); await chrome.storage.session.set({ ["t" + t.id]: oid }); await chrome.tabs.update(t.id, { url }); }, [it.url, it.oferta_id]);
      const host = (u) => { try { return new URL(u).host; } catch { return ""; } };
      for (let k = 0; k < 60 && !p; k++) { p = ctx.pages().find((x) => !antes.has(x) && !usadas.has(x) && x.url() !== "about:blank"); if (!p) await new Promise((s) => setTimeout(s, 500)); }
      if (!p) throw new Error("no se abrió la pestaña");
      usadas.add(p);
      // el aviso puede estar en la página o dentro de un iframe (Greenhouse incrustado en la web de la empresa)
      let marco = null;
      for (let k = 0; k < 90 && !marco; k++) { for (const f of p.frames()) { if (await f.locator("#empleo-autofill").count().catch(() => 0)) { marco = f; break; } } if (!marco) await p.waitForTimeout(500); }
      if (!marco) throw new Error("no apareció el aviso de la extensión");
      r.url_final = p.url();
      const P0 = p; p = marco; p.close = () => P0.close();
      await p.waitForTimeout(7000);
      const t = await p.locator("#empleo-autofill").innerText();
      r.n = +((t.match(/(\d+) campos rellenados/) || [])[1] || 0);
      r.faltan = await p.evaluate(() => [...document.querySelectorAll("*")].filter((e) => e.style && e.style.outline && e.style.outline.includes("242, 184, 64") && !e.closest("#empleo-autofill"))
        .map((e) => ((e.querySelector("label, legend") || e).innerText || "").replace(/\s+/g, " ").trim().slice(0, 140)));
      r.cv = /CV-prueba/.test(await p.locator("body").innerText()) || await p.evaluate(() => [...document.querySelectorAll("input[type=file]")].some((f) => f.files.length));
      r.sinPack = /Sin respuestas preparadas/.test(t);
      r.ok = true;
    } catch (e) { r.error = String(e.message).split("\n")[0].slice(0, 100); try { r.cerrada = /no longer|not found|404|closed|isn.t available|no longer accepting/i.test(await p.locator("body").innerText()); } catch {} }
    try { await p.close(); } catch {}
    return r;
  };
  await Promise.all([...Array(+(process.env.PARALELO || 4))].map(async () => { while (i < items.length) { const it = items[i++]; out.push(await una(it)); if (out.length % 20 === 0) fs.writeFileSync(process.argv[3], JSON.stringify(out)); } }));
  fs.writeFileSync(process.argv[3], JSON.stringify(out));
  console.log(JSON.stringify({ probadas: out.length, ok: out.filter((r) => r.ok).length, limpias: out.filter((r) => r.ok && !r.faltan.length).length, sinCv: out.filter((r) => r.ok && !r.cv).length, error: out.filter((r) => !r.ok).length }));
  await ctx.close();
})();
