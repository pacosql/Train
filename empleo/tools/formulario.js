#!/usr/bin/env node
// Abre con un navegador la página de candidatura de una oferta de CUALQUIER portal y devuelve
// las preguntas del formulario (sin rellenar ni enviar nada).
//   PW=$(npm root -g)/playwright node empleo/tools/formulario.js <entrada.json> <salida.json>
// entrada: [{oferta_id, url}]  →  salida: [{oferta_id, url, url_form, estado, campos:[{id,label,tipo,requerido,opciones}]}]
// estado: ok | sin_formulario (pide cuenta, captcha, enlace caído…) | error
const { chromium } = require(process.env.PW || "playwright");
const fs = require("fs");

const APLICAR = /^(apply( now| for this (job|position|role))?|apply here|i'?m interested|solicitar( empleo)?|inscribirme|inscr[ií]bete|postular(me)?|aplicar( ahora)?|enviar candidatura|candidatar|jetzt bewerben|postuler|start (your )?application|apply with resume|apply manually|autofill with resume)$/i;

// Se ejecuta dentro de la página (y de cada iframe): lista los controles visibles con su pregunta.
function leer() {
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
  const limpia = (s) => (s || "").replace(/\s+/g, " ").replace(/[*✱]/g, "").trim().slice(0, 300);
  const etiqueta = (el) => {
    const t = [];
    if (el.labels && el.labels[0]) t.push(el.labels[0].innerText);
    if (el.getAttribute("aria-label")) t.push(el.getAttribute("aria-label"));
    const lb = el.getAttribute("aria-labelledby");
    if (lb) t.push(lb.split(/\s+/).map((i) => (document.getElementById(i) || {}).innerText || "").join(" "));
    const caja = el.closest('fieldset, [class*="field"], [class*="question"], [class*="form-group"], [class*="FormItem"], li');
    if (caja) { const l = caja.querySelector('legend, label, [class*="label"], [class*="Label"]'); if (l) t.push(l.innerText); }
    return limpia(t.find((x) => x && x.trim()) || el.placeholder || el.name || "");
  };
  const req = (el, caja) => el.required || el.getAttribute("aria-required") === "true" || /\*|✱|required|obligatori/i.test(((caja || el.closest("label, fieldset, div") || el).innerText || "").slice(0, 200));
  const out = [], hechos = new Set();
  // grupos de radio / checkbox
  const grupos = new Map();
  document.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach((i) => {
    let caja = i.closest('fieldset, [class*="field"], [class*="question"], [class*="form-group"], li') || i.parentElement;
    if (i.type === "radio" && i.name) { const todas = [...document.querySelectorAll(`input[type="radio"][name="${CSS.escape(i.name)}"]`)];
      while (caja.parentElement && todas.some((x) => !caja.contains(x))) caja = caja.parentElement; }
    if (!vis(caja)) return;
    if (!grupos.has(caja)) grupos.set(caja, []); grupos.get(caja).push(i);
  });
  for (const [caja, ins] of grupos) {
    const ops = ins.map((i) => limpia(((i.labels && i.labels[0]) || i.closest("label") || {}).innerText || i.value));
    const enc = [...caja.querySelectorAll('legend, label, [class*="label"], [class*="Label"], [class*="question"], p, div, span')]
      .find((e) => !e.querySelector("input") && e.innerText && e.innerText.trim() && !ops.includes(limpia(e.innerText)));
    const label = limpia((enc || {}).innerText) || ops[0];
    ins.forEach((i) => hechos.add(i));
    if (!label) continue;
    out.push({ id: ins[0].name || ins[0].id || label, label, tipo: ins.length === 1 ? "checkbox" : ins[0].type === "radio" ? "select" : "multi", requerido: req(ins[0], caja), opciones: ins.length === 1 ? [] : ops.slice(0, 40) });
  }
  document.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([type=checkbox]):not([type=submit]):not([type=button]):not([type=search]), textarea, select').forEach((el) => {
    if (hechos.has(el) || (!vis(el) && el.type !== "file") || el.disabled) return;
    const label = etiqueta(el);
    if (!label || /search|buscar|captcha|keyword|palabra clave/i.test(label)) return;
    const combo = el.getAttribute("role") === "combobox" || el.getAttribute("aria-autocomplete") === "list";
    out.push({ id: el.name || el.id || label, label, tipo: el.type === "file" ? "file" : el.tagName === "SELECT" || combo ? "select" : el.tagName === "TEXTAREA" ? "textarea" : "text",
      requerido: req(el), opciones: el.tagName === "SELECT" ? [...el.options].filter((o) => o.value).map((o) => limpia(o.text)).slice(0, 300) : [] });
  });
  return out;
}

// Camino directo al formulario en los portales que lo tienen en otra dirección.
function directa(u) {
  const b = u.split(/[?#]/)[0].replace(/\/+$/, "");
  if (/\.teamtailor\.com\/jobs\/\d+/.test(b)) return b + "/applications/new";
  if (/apply\.workable\.com\/[^/]+\/j\/[A-Z0-9]+$/i.test(b)) return b + "/apply/";
  if (/\.jobs\.personio\.(de|com)\/job\/\d+$/.test(b)) return b + "/apply";
  if (/\.recruitee\.com\/o\/[^/]+$/.test(b)) return b + "/c/new";
  const m = b.match(/jobs\.smartrecruiters\.com\/([^/]+)\/(\d+)/);
  if (m) return `https://jobs.smartrecruiters.com/oneclick-ui/company/${m[1]}/publication/${m[2]}`;
  return u;
}

async function campos(page) {
  let todos = [];
  for (const f of page.frames()) { try { todos = todos.concat(await f.evaluate(leer)); } catch {} }
  const vistos = new Set();
  return todos.filter((c) => { const k = c.id + "|" + c.label; if (vistos.has(k)) return false; vistos.add(k); return true; });
}
const esForm = (cs) => cs.length >= 3 && cs.some((c) => /e-?mail|correo/i.test(c.label + c.id)) || cs.some((c) => c.tipo === "file") && cs.length >= 3;

async function una(ctx, it) {
  const page = await ctx.newPage();
  const r = { oferta_id: it.oferta_id, url: it.url, url_form: null, estado: "sin_formulario", campos: [] };
  try {
    await page.goto(directa(it.url), { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(3500);
    // aceptar cookies si tapan
    for (const t of [/^(accept|aceptar|allow|agree|ok|got it)( all| todas| todo)?( cookies)?$/i]) { try { await page.getByRole("button", { name: t }).first().click({ timeout: 1500 }); } catch {} }
    let cs = await campos(page), p = page;
    for (let paso = 0; paso < 2 && !esForm(cs); paso++) {
      const cand = p.locator("a, button, [role=button]").filter({ hasText: APLICAR });
      const n = await cand.count();
      let ok = false;
      for (let i = 0; i < Math.min(n, 4) && !ok; i++) {
        const el = cand.nth(i);
        if (!(await el.isVisible().catch(() => false))) continue;
        const [nueva] = await Promise.all([ctx.waitForEvent("page", { timeout: 4000 }).catch(() => null), el.click({ timeout: 4000 }).catch(() => null)]);
        if (nueva) { p = nueva; await p.waitForLoadState("domcontentloaded").catch(() => {}); }
        await p.waitForTimeout(3500); ok = true;
      }
      if (!ok) break;
      cs = await campos(p);
    }
    r.url_form = p.url();
    if (esForm(cs)) { r.estado = "ok"; r.campos = cs; }
    else r.nota = /sign in|log ?in|create (an )?account|iniciar sesi[oó]n|crear cuenta/i.test(await p.locator("body").innerText().catch(() => "")) ? "pide cuenta" : "no se ve formulario";
    if (p !== page) await p.close().catch(() => {});
  } catch (e) { r.estado = "error"; r.nota = String(e.message).slice(0, 120); }
  await page.close().catch(() => {});
  return r;
}

(async () => {
  const items = JSON.parse(fs.readFileSync(process.argv[2]));
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
  // Un contexto por trabajador: así cada uno ve solo las pestañas que abre él.
  const nuevoCtx = () => b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1300, height: 1400 }, locale: "en-US",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36" });
  const out = []; let i = 0;
  const N = +(process.env.PARALELO || 4);
  // Tope por página: alguna web se queda colgada (p. ej. tras un clic) y bloqueaba la tanda entera > 9 min.
  const TOPE_MS = +(process.env.FORM_TOPE_MS || 90000);
  await Promise.all([...Array(N)].map(async () => {
    let ctx = await nuevoCtx();
    while (i < items.length) {
      const it = items[i++]; let t;
      const tarde = new Promise((res) => { t = setTimeout(() => res(null), TOPE_MS); });
      const r = await Promise.race([una(ctx, it), tarde]); clearTimeout(t);
      if (r) { out.push(r); continue; }
      out.push({ oferta_id: it.oferta_id, url: it.url, estado: "error", nota: `tiempo agotado (${TOPE_MS / 1000} s)` });
      ctx.close().catch(() => {}); ctx = await nuevoCtx();  // contexto nuevo: el colgado se abandona
    }
    await ctx.close().catch(() => {});
  }));
  fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
  const c = {}; out.forEach((r) => (c[r.estado] = (c[r.estado] || 0) + 1)); console.log(JSON.stringify(c));
  await Promise.race([b.close(), new Promise((res) => setTimeout(res, 10000))]);
  process.exit(0);
})();
