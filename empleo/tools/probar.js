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
  const items = JSON.parse(fs.readFileSync(process.argv[2])); const out = []; let i = 0;
  const una = async (it) => {
    const r = { oferta_id: it.oferta_id, ok: false, n: 0, faltan: [], cv: false };
    let p;
    try {
      if (it.ats === "web") {            // otros portales: como el botón «Abrir» de la app (la extensión recuerda la pestaña)
        const id = await sw.evaluate(async ([url, oid]) => { const t = await chrome.tabs.create({ url: "about:blank" }); await chrome.storage.session.set({ ["t" + t.id]: oid }); await chrome.tabs.update(t.id, { url }); return t.id; }, [it.url, it.oferta_id]);
        for (let k = 0; k < 40 && !p; k++) { p = ctx.pages().find((x) => x.url().split("#")[0].startsWith(it.url.split("#")[0].slice(0, 40))); if (!p) await new Promise((s) => setTimeout(s, 500)); }
        if (!p) throw new Error("no se abrió la pestaña");
      } else { p = await ctx.newPage(); await p.goto(it.url, { waitUntil: "domcontentloaded", timeout: 60000 }); }
      await p.waitForSelector("#empleo-autofill", { timeout: 45000 });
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
