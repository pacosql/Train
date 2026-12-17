// Empleo Autofill — rellena el formulario de candidatura que tienes abierto.
// 1) datos personales y CV: los que guardaste en la extensión (solo en tu Chrome);
// 2) preguntas de la oferta: el "paquete" que preparó la app Empleo (por id de campo o por etiqueta).
// Nunca pulsa Submit. Cuando envías tú, marca la oferta como aplicada en la app.
(() => {
  if (window.__empleoAutofill) return;
  window.__empleoAutofill = true;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const bg = (msg) => new Promise((ok) => { try { chrome.runtime.sendMessage(msg, (r) => ok(r || {})); } catch { ok({}); } });

  // ---------- qué oferta es ----------
  function clave() {
    const u = location.href;
    let m;
    if (/greenhouse\.io/.test(location.hostname)) {
      m = u.match(/\/jobs\/(\d+)/) || u.match(/[?&]token=(\d+)/) || u.match(/[?&]gh_jid=(\d+)/);
      return m ? "gh:" + m[1] : null;
    }
    if (/ashbyhq\.com/.test(location.hostname)) { m = u.match(/\/([0-9a-f]{8}-[0-9a-f-]{27})/); return m ? "ash:" + m[1] : null; }
    if (/lever\.co/.test(location.hostname)) { m = u.match(/\/([0-9a-f]{8}-[0-9a-f-]{27})/); return m ? "lev:" + m[1] : null; }
    return null;
  }

  // ---------- escribir en campos (también React) ----------
  function setValue(el, v) {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus();
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
  }
  const DEMO = "__demo__:";
  // Respuestas demográficas que el usuario guardó en «Mis datos» (solo en su Chrome). Vacío = prefiero no decirlo.
  const demo = (valor, tabla) => {
    const v = norm(valor);
    if (!v) return DECLINA;
    const fila = tabla.find((f) => f.some((x) => norm(x) === v)) || [];
    return DEMO + [valor, ...fila].join("||");
  };
  const D_GENERO = [["Man", "Male", "Hombre", "Cisgender man", "Cis man", "Masculino"], ["Woman", "Female", "Mujer", "Cisgender woman", "Cis woman", "Femenino"], ["Non-binary", "Nonbinary", "No binario"]];
  const D_RAZA = [["White or European", "White", "European", "Caucasian", "White (not Hispanic or Latino)", "Blanco", "Blanco o europeo"], ["Hispanic or Latino", "Hispanic", "Latino", "Hispanic/Latino", "Hispano o latino"]];
  const D_ORIENT = [["Heterosexual", "Straight", "Heterosexual / Straight", "Straight / Heterosexual", "Heterosexual or straight"], ["Gay", "Gay or lesbian", "Homosexual"], ["Bisexual"]];
  const D_SINO = [["No"], ["Yes", "Sí", "Si"]];
  const D_DISC = [["No", "No, I do not have a disability", "No, I don't have a disability", "I do not have a disability", "No, I do not have a disability and have not had one in the past"], ["Yes", "Yes, I have a disability"]];
  const D_VET = [["No", "I am not a veteran", "I am not a protected veteran", "Not a veteran", "No, I am not a veteran or active member", "I am not a veteran or active member"], ["Yes", "I am a veteran"]];
  const DECLINA = "__declina__";   // preguntas demográficas: "prefiero no contestar"
  const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  function mejor(opciones, respuesta, texto = (o) => o.textContent) {
    if (typeof respuesta === "string" && respuesta.startsWith(DEMO)) {   // demográficas: la opción que diga lo mismo (sin confundir Man con Woman); si no hay, «prefiero no decirlo»
      for (const alt of respuesta.slice(DEMO.length).split("||").map(norm).filter(Boolean)) {
        const o = opciones.find((x) => norm(texto(x)) === alt) || opciones.find((x) => norm(texto(x)).startsWith(alt + " "));
        if (o) return o;
      }
      respuesta = DECLINA;
    }
    if (respuesta === DECLINA) return opciones.find((o) => /declin|prefer not|not wish|don t wish|do not wish|not to (answer|say|disclose|identify)|no deseo|prefiero no/.test(norm(texto(o)))) || null;
    const r = norm(respuesta);
    if (!r) return null;
    return opciones.find((o) => norm(texto(o)) === r) || opciones.find((o) => norm(texto(o)).startsWith(r)) ||
      opciones.find((o) => r.startsWith(norm(texto(o))) && norm(texto(o)).length > 1) || opciones.find((o) => norm(texto(o)).includes(r)) || null;
  }

  // Etiqueta (pregunta) de un control.
  function etiqueta(el) {
    const t = [];
    if (el.labels && el.labels[0]) t.push(el.labels[0].innerText);
    if (el.getAttribute("aria-label")) t.push(el.getAttribute("aria-label"));
    const lb = el.getAttribute("aria-labelledby");
    if (lb) t.push(lb.split(/\s+/).map((i) => (document.getElementById(i) || {}).innerText || "").join(" "));
    const caja = el.closest('.application-question, .application-field, [class*="fieldEntry"], [class*="field-wrapper"], .field, .select, fieldset, li, [class*="form-group"], [class*="FormItem"], [class*="question"], [class*="field"]');
    if (caja) { const l = caja.querySelector('label, legend, .application-label, [class*="question-label"], [class*="label"], [class*="Label"]'); if (l) t.push(l.innerText); }
    return (t.find((x) => x && x.trim()) || el.placeholder || el.name || "").replace(/\s+/g, " ").replace(/[*✱]/g, "").trim();
  }

  // ---------- respuestas ----------
  let perfil = {}, cvs = {}, pack = null;
  const LOCAL = [
    // Demográficas primero: sus enunciados son largos y contienen palabras como «States» que confunden a las reglas de abajo.
    [/transgender|transgenero/, () => demo(perfil.d_trans, D_SINO)],
    [/veteran|armed forces|military status/, () => demo(perfil.d_veterano, D_VET)],
    [/disabilit|discapacidad|chronic condition/, () => demo(perfil.d_discapacidad, D_DISC)],
    [/sexual orientation|orientacion sexual/, () => demo(perfil.d_orientacion, D_ORIENT)],
    [/hispanic|latino/, () => demo(perfil.d_hispano, D_SINO)],
    [/(^| )(race|racial|ethnicity|ethnic|etnia)( |$)/, () => demo(perfil.d_raza, D_RAZA)],
    [/gender|^sex$|sexo|genero/, () => demo(perfil.d_genero, D_GENERO)],
    [/first and last name|first last name|^full name|name and surname/, () => `${perfil.first} ${perfil.last}`],
    [/^(legal )?first name|^nombre$|given name/, () => perfil.first],
    [/last name|surname|family name|apellido/, () => perfil.last],
    [/preferred (first )?name|nombre preferido/, () => perfil.preferred || perfil.first],
    [/legal name|full legal/, () => perfil.legal || `${perfil.first} ${perfil.last}`],
    [/^(full )?name$|^your name|nombre completo|nombre y apellidos/, () => `${perfil.first} ${perfil.last}`],
    [/e ?mail|correo/, () => perfil.email],
    [/phone|telefono|mobile|movil/, () => perfil.phone],
    [/linkedin/, () => perfil.linkedin],
    [/address line 2/, () => null],
    [/address|direccion/, () => perfil.address],
    [/postal|zip/, () => perfil.postal],
    [/city county province|state|province|provincia|region/, () => perfil.region || perfil.city],
    [/^city|ciudad|town/, () => perfil.city],
    [/country|pais/, () => perfil.country],
    [/current location|^location|where are you (based|located)|ubicacion/, () => [perfil.city, perfil.country].filter(Boolean).join(", ")],
    [/current company|current employer|empresa actual|^company$|^org/, () => perfil.company],
    [/current (job )?title|puesto actual/, () => perfil.title],
    [/website|portfolio|other url|pagina web/, () => perfil.website],
    [/salary|compensation|salario|sueldo|retribu/, () => perfil.salario],
    [/pronoun|pronombre/, () => "He/Him"],
    [/communit(y|ies) do you belong|lgbt|(^| )age( range| group)?$|^what is your age|edad/, () => DECLINA],
  ];
  // Siempre igual, en cualquier formulario (lo pidió el usuario): autorizado a trabajar = Sí, patrocinio/visado = No.
  const SIEMPRE = [
    [/sponsor|visa|immigration (case|status)|work permit sponsorship|patrocin/, "No"],
    [/(authori[sz]ed|eligible|legally (able|permitted)|right) to work|work (lawfully|legally)|autorizad[oa] para trabajar|permiso de trabajo/, "Yes"],
  ];
  function respuestaPara(el, lab) {
    const nl0 = norm(lab);
    // Solo tienes permiso en la UE y EE. UU.: si la pregunta es de otro país (Reino Unido, Canadá…), decide el paquete.
    if (!/\b(uk|united kingdom|britain|canada|australia|switzerland|swiss|israel|india|singapore|japan)\b/.test(nl0))
      for (const [re, v] of SIEMPRE) if (re.test(nl0)) return v;
    const rs = (pack && pack.respuestas) || [];
    const ids = [el.id, el.name, el.getAttribute("data-field-path")].filter(Boolean);
    let r = rs.find((x) => ids.includes(x.id) || ids.some((i) => i && x.id && i.includes(x.id)));
    const nl = norm(lab);
    if (!r && nl) r = rs.find((x) => norm(x.label) === nl) || rs.find((x) => norm(x.label).length > 12 && (nl.startsWith(norm(x.label).slice(0, 60)) || norm(x.label).startsWith(nl.slice(0, 60))));
    if (r && r.respuesta != null && r.respuesta !== "") return String(r.respuesta).replace(/\{\{salario\}\}/g, perfil.salario || "");
    // Sin respuesta preparada (o en blanco): prueba con tus datos locales.
    for (const [re, f] of LOCAL) if (re.test(nl)) return f() || null;
    return null;
  }

  // ---------- CV ----------
  async function adjuntar(input) {
    const cv = cvs[(pack && pack.cv) || "partner"] || cvs.partner;
    if (!cv) return false;
    const bin = await (await fetch(cv.data)).blob();
    const dt = new DataTransfer();
    dt.items.add(new File([bin], cv.name, { type: cv.type || "application/pdf" }));
    input.files = dt.files;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  // ---------- desplegables tipo "combobox" (Greenhouse nuevo, Ashby) ----------
  const raton = (el) => ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach((t) =>
    el.dispatchEvent(new (t.startsWith("pointer") ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window, button: 0 })));
  async function elegirCombo(input, respuesta) {
    const ctl = input.closest('[class*="select__control"], [class*="control"]') || input;
    const lista = () => [...document.querySelectorAll('[class*="select__option"], [role="listbox"] [role="option"]')].filter(visible);
    input.focus(); raton(ctl);
    await sleep(350);
    for (let i = 0; i < 2 && !lista().length; i++) { raton(ctl); await sleep(400); }   // a veces el primer clic solo da el foco
    if (!lista().length) { input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", code: "ArrowDown", keyCode: 40, bubbles: true })); await sleep(300); }
    let op = mejor(lista(), respuesta);
    if (!op) {                                   // listas largas o de búsqueda (país, ciudad): escribir para filtrar
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      setter.call(input, String(respuesta).slice(0, 40)); input.dispatchEvent(new Event("input", { bubbles: true }));
      await sleep(1100);
      const esLugar = /locat|city|ubicaci|based|where (are|will) you/i.test(etiqueta(input));
      op = mejor(lista(), respuesta) || (lista().length && esLugar ? lista()[0] : null);
      if (!op && esLugar && perfil.city) {       // buscador de ciudades: «Murcia, Spain (remote)» no da resultados; la ciudad sola sí
        setter.call(input, perfil.city); input.dispatchEvent(new Event("input", { bubbles: true }));
        await sleep(1500);
        op = mejor(lista(), perfil.city) || lista()[0] || null;
      }
    }
    if (!op) { input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true })); input.blur(); return false; }
    raton(op);
    await sleep(200);
    if (document.querySelector('[class*="select__menu"]')) { input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true })); input.blur(); }
    return true;
  }

  // ---------- rellenar ----------
  async function rellenar() {
    const hechos = new Set(), faltan = [];
    let n = 0;
    const marca = (el, ok) => { const c = el.closest('.application-question, [class*="fieldEntry"], [class*="field-wrapper"], .field, fieldset, li') || el; c.style.outline = ok ? "" : "2px solid #f2b840"; c.style.outlineOffset = "3px"; };
    const requerido = (el, lab) => el.required || el.getAttribute("aria-required") === "true" || /\*|✱|required/i.test((el.closest("label, fieldset, li, div") || el).innerText.slice(0, 300)) && !!lab;

    // 1) archivos (CV)
    let nf = 0;
    for (const f of document.querySelectorAll('input[type="file"]')) {
      // En otros portales el campo del CV no siempre dice «resume»: el primer archivo que no sea carta/foto es el CV.
      if (!clave() && nf++ === 0 && !f.files.length && !/cover|carta|letter|photo|foto|picture|avatar|anschreiben/i.test(etiqueta(f) + f.id + f.name)) { if (await adjuntar(f)) n++; continue; }
      const lab = etiqueta(f) + " " + (f.id || "") + " " + (f.name || "") + " " + ((f.closest('[class*="fieldEntry"], .application-question, .field, div') || {}).innerText || "").slice(0, 80);
      if (/cover/i.test(lab) && !/resume|cv/i.test(f.id + f.name)) continue;
      if (/resume|cv|curr[ií]cul/i.test(lab) && !f.files.length) { if (await adjuntar(f)) n++; else faltan.push("CV (súbelo en las opciones de la extensión)"); }
    }

    // 2) grupos de radio / checkbox y botones Sí/No
    const grupos = new Map();
    document.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach((i) => {
      let caja = i.closest('fieldset, .application-question, [class*="fieldEntry"], [class*="field-wrapper"], .field, li');
      if (i.type === "radio" && i.name && caja) {                       // radios sueltas (una por <li>): sube hasta que estén todas las del grupo
        const todas = document.querySelectorAll(`input[type="radio"][name="${CSS.escape(i.name)}"]`);
        while (caja.parentElement && [...todas].some((x) => !caja.contains(x))) caja = caja.parentElement;
      }
      if (caja && visible(caja)) { if (!grupos.has(caja)) grupos.set(caja, []); grupos.get(caja).push(i); }
    });
    for (const [caja, ins] of grupos) {
      // Enunciado del grupo: el primer texto que no sea una de sus opciones.
      const opc = new Set(ins.map((i) => ((i.closest("label") || {}).innerText || "").trim()));
      const encab = [...caja.querySelectorAll('legend, label, .application-label, [class*="label"], [class*="question"], div, p')]
        .find((e) => !e.querySelector("input") && e.innerText && e.innerText.trim() && !opc.has(e.innerText.trim()));
      const lab = ((encab || {}).innerText || "").replace(/\s+/g, " ").replace(/[*✱]/g, "").trim();
      if (ins.some((i) => i.checked)) { ins.forEach((i) => hechos.add(i)); continue; }
      if (ins.length === 1 && ins[0].type === "checkbox") {            // casilla suelta (consentimiento…)
        const r = respuestaPara(ins[0], etiqueta(ins[0]) || lab);
        if (r && /^(yes|si|true|i agree|acepto|x)/i.test(norm(r))) { ins[0].click(); n++; }
        hechos.add(ins[0]); continue;
      }
      // Ashby: «¿aceptas SMS sobre tu candidatura?» (va pegado al teléfono): sí.
      const r = ins[0].name === "communicationConsent" ? "Yes" : respuestaPara(ins[0], lab);
      ins.forEach((i) => hechos.add(i));
      if (!r) { if (lab) { faltan.push(lab); marca(ins[0], false); } continue; }
      const partes = ins[0].type === "checkbox" ? String(r).split(/\s*[;|]\s*/) : [r];
      let ok = false;
      for (const p of partes) { const op = mejor(ins, p, (i) => (i.labels && i.labels[0] ? i.labels[0].innerText : i.value)); if (op) { op.click(); ok = true; } }
      if (ok) { n++; marca(ins[0], true); } else { faltan.push(lab); marca(ins[0], false); }
    }
    for (const caja of document.querySelectorAll('[class*="yesno"]')) {   // Ashby: botones Yes / No
      const bs = [...caja.querySelectorAll(":scope > button")];
      if (bs.length < 2) continue;                                        // es uno de los botones, no la caja
      const cont = caja.closest('[class*="fieldEntry"]') || caja.parentElement;
      const lab = ((cont.querySelector("label") || {}).innerText || "").trim();
      const r = respuestaPara(caja, lab);
      const b = r && mejor(bs, /^(yes|si|true)/i.test(norm(r)) ? "Yes" : /^(no|false)/i.test(norm(r)) ? "No" : r);
      const activo = (x) => x.getAttribute("aria-pressed") === "true" || /active|selected|checked/i.test(x.className);
      if (b) { if (!activo(b)) { b.click(); n++; } marca(caja, true); }
      else if (bs.some(activo)) marca(caja, true);
      else if (lab) { faltan.push(lab); marca(caja, false); }
    }

    // 3) texto, selects y desplegables
    const campos = [...document.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=radio]):not([type=checkbox]):not([type=submit]):not([type=button]), textarea, select')]
      .filter((e) => visible(e) && !e.disabled && !e.readOnly || e.getAttribute("role") === "combobox");
    for (const el of campos) {
      if (hechos.has(el) || el.closest("#empleo-autofill")) continue;
      const lab = etiqueta(el);
      if (!lab || /search|buscar|captcha/i.test(lab)) continue;
      const combo = el.getAttribute("role") === "combobox" || el.getAttribute("aria-autocomplete") === "list";
      const yaTiene = combo ? !!(el.closest('[class*="select__control"], [class*="control"]') || el.parentElement.parentElement || el.parentElement).querySelector('[class*="single-value"], [class*="multi-value"]') || !!el.value : !!el.value && el.tagName !== "SELECT" || el.tagName === "SELECT" && el.selectedIndex > 0;
      if (yaTiene) continue;
      const r = respuestaPara(el, lab);
      if (!r) { if (requerido(el, lab)) { faltan.push(lab); marca(el, false); } continue; }
      let ok = false;
      if (el.tagName === "SELECT") {
        const ops = [...el.options].filter((o) => o.value);
        // «What is your location?» con una lista de países: vale el país.
        const op = mejor(ops, r) || (/location|country|based|reside|pais|ubicacion/.test(norm(lab)) && perfil.country ? mejor(ops, perfil.country) : null);
        if (op) { setValue(el, op.value); ok = true; }
      } else if (/location-input/.test(el.className + " " + el.id)) {     // Lever: ubicación con sugerencias
        el.focus(); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(el, perfil.city || r); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new KeyboardEvent("keyup", { key: "a", bubbles: true }));
        for (let i = 0; i < 8 && !document.querySelector(".dropdown-location"); i++) await sleep(300);
        const d = document.querySelector(".dropdown-location"); if (d) { raton(d); ok = true; } else { setter.call(el, r); ok = !!el.value; }
      } else if (combo) ok = await elegirCombo(el, r);
      else if (r !== DECLINA && !String(r).startsWith(DEMO)) { setValue(el, r); ok = true; }
      else continue;
      if (ok) { n++; marca(el, true); } else { faltan.push(lab); marca(el, false); }
    }
    return { n, faltan: [...new Set(faltan.map((f) => f.slice(0, 70)))] };
  }

  // ---------- aviso en pantalla ----------
  function aviso(html, color = "#43d391") {
    if (window.top !== window && !document.querySelector("form")) return;
    let b = document.getElementById("empleo-autofill");
    if (!b) {
      b = document.createElement("div"); b.id = "empleo-autofill";
      b.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:2147483647;max-width:340px;background:#12161c;color:#f4f5f7;font:13px/1.4 -apple-system,Segoe UI,Roboto,sans-serif;border-radius:12px;padding:11px 13px;box-shadow:0 8px 30px rgba(0,0,0,.45)";
      document.documentElement.appendChild(b);
    }
    b.style.border = "2px solid " + color;
    b.innerHTML = html;
    const again = b.querySelector("[data-again]"); if (again) again.onclick = () => ejecutar(true);
    const cerrar = b.querySelector("[data-x]"); if (cerrar) cerrar.onclick = () => b.remove();
  }

  // Detecta la pantalla de «candidatura enviada». La oferta se recuerda en la pestaña (sessionStorage)
  // porque Greenhouse y Lever cambian de página al enviar y ahí ya no hay formulario.
  let enviado = false, vigilando = false;
  const CONF = /thank you for (applying|your application)|thanks for (applying|your application)|application (has been |was )?(successfully )?(submitted|received|sent)|(we('ve| have)|hemos) (received|recibido) (your|tu|su) (application|candidatura|solicitud)|gracias por (tu|su) (candidatura|solicitud)|your application has been|successfully (applied|submitted)/i;
  const recordada = () => { try { return sessionStorage.getItem("empleoAutofill"); } catch { return null; } };
  function vigilarEnvio() {
    if (vigilando) return; vigilando = true;
    const t = setInterval(() => {
      if (enviado) return clearInterval(t);
      const id = (pack && pack.oferta_id) || recordada();
      if (!id) return;
      const hayForm = !!document.querySelector('input[type="email"], input[name="email"], input#email');
      const txt = (document.body.innerText || "").slice(0, 4000);
      if ((CONF.test(txt) && !hayForm) || /\/(confirmation|thanks)(\b|\/)/.test(location.pathname)) {
        enviado = true; clearInterval(t);
        try { sessionStorage.removeItem("empleoAutofill"); } catch {}
        bg({ type: "aplicada", oferta_id: id }).then(() => aviso("📨 <b>Candidatura enviada.</b> En la app queda como «Enviada»; pasará a Aplicada cuando subas la captura del correo de confirmación.<br><a data-x style='color:#9aa3ad;cursor:pointer'>cerrar</a>"));
      }
    }, 1500);
  }

  async function ejecutar(manual) {
    const st = await chrome.storage.local.get(["perfil", "cvs"]);
    perfil = st.perfil || {}; cvs = st.cvs || {};
    if (!perfil.email) return aviso("💼 <b>Empleo Autofill:</b> faltan tus datos. Pulsa el icono de la extensión, rellénalos una vez y recarga esta página.", "#f2b840");
    const k = clave();
    if (k && !pack) pack = ((await bg({ type: "pack", clave: k })).pack) || null;
    if (!k && !pack) {                                   // otro portal: solo si la pestaña se abrió desde la app
      const r = await bg({ type: "packTab" });
      if (!r.oferta_id) return;
      pack = r.pack && r.pack.oferta_id ? r.pack : { oferta_id: r.oferta_id === "manual" ? null : r.oferta_id, estado: "sin", respuestas: [] };
    }
    if (pack && pack.oferta_id) { try { sessionStorage.setItem("empleoAutofill", pack.oferta_id); } catch {} }
    if (!manual && (pack || recordada())) vigilarEnvio();
    // esperar a que el formulario exista (las páginas cargan por partes)
    const generico = !k;
    const SEL = generico ? 'input[type="email"], input[type="tel"], input[type="file"], textarea, input[name*="email" i], input[name*="name" i]'
      : 'input[type="email"], input[name="email"], input#email, input[name*="email" i]';
    // En otros portales el formulario puede tardar (hay que pulsar «Apply», crear cuenta, pasar de página…): se espera hasta 10 min.
    for (let i = 0; i < (generico ? 1200 : 30) && !document.querySelector(SEL); i++) await sleep(500);
    if (!document.querySelector(SEL)) return;
    await sleep(600);
    let res = await rellenar();
    await sleep(700);
    const res2 = await rellenar();                       // segunda pasada: campos que aparecen al contestar otros
    res = { n: res.n + res2.n, faltan: res2.faltan };
    const listo = pack && pack.estado === "lista";
    aviso(`💼 <b>Empleo Autofill</b> <span style="color:#9aa3ad">v${chrome.runtime.getManifest().version}</span> · ${res.n} campos rellenados${listo ? "" : "<br><span style='color:#f2b840'>Sin respuestas preparadas para esta oferta: solo he puesto tus datos y el CV.</span>"}` +
      (res.faltan.length ? `<br><b style="color:#f2b840">Revisa ${res.faltan.length} en amarillo:</b><br>· ${res.faltan.slice(0, 6).map((f) => f.replace(/</g, "&lt;")).join("<br>· ")}` : "<br>Todo relleno.") +
      (listo && pack.nota ? `<br><span style="color:#f2b840">⚠️ ${String(pack.nota).replace(/</g, "&lt;")}</span>` : "") +
      `<br><b>Revisa y pulsa Submit tú.</b><br><a data-again style="color:#6ea8ff;cursor:pointer">Rellenar otra vez</a> · <a data-x style="color:#9aa3ad;cursor:pointer">cerrar</a>`,
      res.faltan.length || (listo && pack.nota) ? "#f2b840" : "#43d391");
    if (!manual) vigilarEnvio();
    // Formularios por pasos (Workday y similares): cuando aparecen campos nuevos, se rellenan también.
    if (generico && !manual && !window.__empleoPasos) {
      window.__empleoPasos = true;
      const cuenta = () => document.querySelectorAll("input:not([type=hidden]), textarea, select").length;
      let antes = cuenta();
      setInterval(() => { const n = cuenta(); if (n !== antes && !enviado) { antes = n; setTimeout(() => ejecutar(true), 800); } }, 3000);
    }
  }
  // El icono de la extensión pide rellenar otra vez (p. ej. tras aceptar cookies o pulsar «Apply»).
  window.__empleoRellenar = () => ejecutar(true);
  ejecutar(false);
})();
