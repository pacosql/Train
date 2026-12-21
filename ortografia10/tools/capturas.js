// Miniaturas de los juegos para la lista de la pestaña Juegos (ortografia10/capturas/<id>.jpg).
//
// Uso, desde la raíz del repositorio y con un servidor local en marcha
// (python3 -m http.server 8765):
//   node ortografia10/tools/capturas.js            todas las versiones
//   node ortografia10/tools/capturas.js vuelo9 …   solo esas versiones
// Abre cada versión en un móvil de 390 px, la deja jugar unos segundos, guarda una
// captura pequeña (195 px de ancho, JPEG) y reescribe capturas/lista.js con los ids
// que tienen captura. Hay que ejecutarlo al crear una versión nueva. No sube nada a
// Supabase: las peticiones se bloquean.
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "..", "capturas"), URL0 = process.env.O10_URL || "http://localhost:8765/ortografia10/";
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 0.5, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const p = await ctx.newPage();
  await p.goto(URL0 + "?juegos=x"); await p.waitForTimeout(1200);
  const todo = await p.evaluate(async () => { const m = await import("./juegos.js?capturas"); return m.FAMILIAS.flatMap((f) => f.vers.map((j) => [f.id, j.id])); });
  const pedir = process.argv.slice(2), lista = pedir.length ? todo.filter((x) => pedir.includes(x[1])) : todo;
  for (const [fam, id] of lista) {
    try {
      await p.goto(URL0 + "?juegos=" + fam); await p.waitForTimeout(700);
      await p.click(`[data-jj="${id}"]`); await p.waitForTimeout(300); if (await p.$(`[data-modo="competicion"]`)) await p.click(`[data-modo="competicion"]`); await p.waitForSelector(".jz", { timeout: 5000 }); await p.waitForTimeout(2200);
      const z = await p.$(".jz"), r = await z.boundingBox();
      await p.mouse.click(r.x + r.width / 2, r.y + r.height * 0.45); await p.waitForTimeout(1500);
      const caja = (await p.$(".jz")) ? await p.evaluateHandle(() => document.querySelector(".jz").parentElement) : null;
      if (!caja) { console.log("sin captura", id); continue; }
      await caja.asElement().screenshot({ path: path.join(DIR, id + ".jpg"), type: "jpeg", quality: 60 });
      console.log("ok", id);
    } catch (e) { console.log("fallo", id, e.message.split("\n")[0]); }
  }
  const ids = fs.readdirSync(DIR).filter((f) => f.endsWith(".jpg")).map((f) => f.slice(0, -4)).filter((id) => todo.some((x) => x[1] === id)).sort();
  fs.writeFileSync(path.join(DIR, "lista.js"), "// Generado por tools/capturas.js: versiones que tienen miniatura en esta carpeta.\nexport const CAPTURAS = new Set(" + JSON.stringify(ids) + ");\n");
  console.log(ids.length, "capturas");
  await b.close();
})();
