// Notas de voz sobre cualquier pantalla de Ortografía10 (herramienta interna
// de Paco). Un cuadrado arriba: se pulsa, se marca con el dedo o el ratón un
// recuadro sobre lo que se quiere comentar y sale una ventana para grabar la
// nota. Se guarda en Supabase (tabla ortografia10_notas) con la pantalla, el
// recuadro, lo que había dentro, una captura y la grabación. Los hilos las
// leen con: python3 ortografia10/tools/notas.py
//
// Script clásico y autónomo: no depende de app.js ni de juego.js. En app/ y
// app2/ el cuadrado solo aparece en los dispositivos donde ya se ha usado
// (localStorage o10.notas = "1"), para que el público no lo vea.
(function () {
  "use strict";
  if (window.__o10notas) return; window.__o10notas = true;
  try { if (window.top !== window) return; } catch (e) { return; } // dentro de un marco (pruebas A/B) no hay cuadrado
  var C = window.ORTOGRAFIA10_CONFIG; if (!C) return;
  var yo = document.currentScript && document.currentScript.src;
  var BASE = yo ? yo.replace(/notas\.js.*$/, "") : "./";
  var lsGet = function (k) { try { return JSON.parse(localStorage.getItem("o10." + k)); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { localStorage.setItem("o10." + k, JSON.stringify(v)); } catch (e) {} };
  var publica = /\/ortografia10\/(app|app2)\//.test(location.pathname);
  var activo = lsGet("notas");
  if (activo === "0" || (publica && activo !== "1")) return;
  var DISP = lsGet("dev");
  if (!DISP) { DISP = Math.random().toString(36).slice(2, 10); lsSet("dev", DISP); }
  var MAX_SEG = 180;

  var css = document.createElement("style");
  css.textContent = [
    ".o10n, .o10n * { box-sizing: border-box; font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }",
    ".o10n-bt { position: fixed; top: calc(4px + env(safe-area-inset-top, 0px)); left: 50%; margin-left: -15px; width: 30px; height: 30px; padding: 0; background: #fff; border: 3px solid #000; outline: 2px solid #fff; cursor: pointer; z-index: 2147483000; }",
    ".o10n-capa { position: fixed; inset: 0; z-index: 2147483001; cursor: crosshair; touch-action: none; user-select: none; -webkit-user-select: none; }",
    ".o10n-guia { position: fixed; top: 0; left: 0; right: 0; background: #000; color: #fff; font-size: 16px; line-height: 1.3; padding: 10px 12px; padding-top: calc(10px + env(safe-area-inset-top, 0px)); display: flex; gap: 12px; align-items: center; justify-content: space-between; z-index: 2147483003; }",
    ".o10n-guia button { font: inherit; font-weight: 700; background: #fff; color: #000; border: 0; padding: 6px 12px; cursor: pointer; flex: none; }",
    ".o10n-rec { position: fixed; border: 3px dashed #000; outline: 2px solid #fff; background: rgba(255,255,255,.25); z-index: 2147483002; pointer-events: none; }",
    ".o10n-fondo { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 2147483004; display: flex; align-items: flex-end; justify-content: center; }",
    ".o10n-caja { background: #fff; color: #000; border: 3px solid #000; width: 100%; max-width: 30rem; max-height: 92vh; overflow: auto; padding: 16px; margin: 0 0 env(safe-area-inset-bottom, 0px); font-size: 16px; line-height: 1.4; }",
    "@media (min-width: 700px) { .o10n-fondo { align-items: center; } }",
    ".o10n-caja h2 { font-size: 22px; font-weight: 800; margin: 0 0 4px; }",
    ".o10n-caja p { margin: 0 0 10px; }",
    ".o10n-est { font-weight: 700; font-size: 18px; min-height: 1.4em; }",
    ".o10n-fila { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 12px; }",
    ".o10n-caja button { font: inherit; font-weight: 700; border: 2px solid #000; background: #fff; color: #000; padding: 10px 14px; cursor: pointer; flex: 1; min-width: 7rem; }",
    ".o10n-caja button.neg { background: #000; color: #fff; }",
    ".o10n-caja button:disabled { opacity: .35; cursor: default; }",
    ".o10n-caja audio { width: 100%; margin: 0 0 12px; display: block; }",
    ".o10n-caja textarea { width: 100%; font: inherit; border: 2px solid #000; padding: 8px; margin: 0 0 12px; background: #fff; color: #000; }",
    ".o10n-ab { display: flex; gap: 10px; align-items: flex-start; margin: 0 0 12px; border: 2px solid #000; padding: 10px; cursor: pointer; }",
    ".o10n-ab input { width: 22px; height: 22px; margin: 0; flex: none; accent-color: #000; }",
    ".o10n-aviso { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); background: #000; color: #fff; padding: 10px 16px; font-size: 16px; z-index: 2147483005; max-width: 90vw; text-align: center; }",
    ".o10n-aviso a { color: #fff; font-weight: 700; }"
  ].join("\n");
  document.head.appendChild(css);

  var el = function (tag, cls, html) { var e = document.createElement(tag); e.className = "o10n " + (cls || ""); if (html != null) e.innerHTML = html; return e; };
  var bt = el("button", "o10n-bt"); bt.type = "button"; bt.title = "Comentar algo de esta pantalla con una nota de voz"; bt.setAttribute("aria-label", bt.title);
  var poner = function () { if (document.body && !bt.isConnected) document.body.appendChild(bt); };
  if (document.body) poner(); else document.addEventListener("DOMContentLoaded", poner);
  // El cuadrado se puede arrastrar si tapa algo; recuerda dónde se dejó.
  var sitio = lsGet("notasXY"), mov = null;
  var coloca = function () { if (!sitio) return; bt.style.marginLeft = "0"; bt.style.left = Math.max(0, Math.min(innerWidth - 30, sitio.x * innerWidth)) + "px"; bt.style.top = Math.max(0, Math.min(innerHeight - 30, sitio.y)) + "px"; };
  coloca(); addEventListener("resize", coloca);
  bt.style.touchAction = "none";
  bt.addEventListener("pointerdown", function (e) { mov = { x: e.clientX, y: e.clientY, ido: false }; try { bt.setPointerCapture(e.pointerId); } catch (er) {} });
  bt.addEventListener("pointermove", function (e) {
    if (!mov) return;
    if (!mov.ido && Math.abs(e.clientX - mov.x) + Math.abs(e.clientY - mov.y) < 10) return;
    mov.ido = true; sitio = { x: (e.clientX - 15) / innerWidth, y: e.clientY - 15 }; coloca();
  });
  bt.addEventListener("pointerup", function () { if (mov && mov.ido) { lsSet("notasXY", sitio); mov.quieto = Date.now(); } });
  bt.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var ido = mov && mov.ido; mov = null; if (!ido) marcar(); });

  function aviso(html, ms) { var a = el("div", "o10n-aviso", html); document.body.appendChild(a); setTimeout(function () { a.remove(); }, ms || 3500); }

  // ---------------------------------------------------------------- recuadro
  function marcar() {
    lsSet("notas", "1");
    bt.style.display = "none";
    var capa = el("div", "o10n-capa"), guia = el("div", "o10n-guia", "<span>Marca con el dedo un recuadro sobre lo que quieres comentar, o toca una cosa.</span><button type='button'>Cancelar</button>"), rec = el("div", "o10n-rec");
    rec.style.display = "none";
    document.body.appendChild(capa); document.body.appendChild(rec); document.body.appendChild(guia);
    var x0 = 0, y0 = 0, bajando = false;
    var fin = function () { capa.remove(); guia.remove(); rec.remove(); bt.style.display = ""; };
    guia.querySelector("button").onclick = fin;
    var pinta = function (x, y) { var a = Math.min(x0, x), b = Math.min(y0, y); rec.style.display = ""; rec.style.left = a + "px"; rec.style.top = b + "px"; rec.style.width = Math.abs(x - x0) + "px"; rec.style.height = Math.abs(y - y0) + "px"; };
    capa.addEventListener("pointerdown", function (e) { e.preventDefault(); bajando = true; x0 = e.clientX; y0 = e.clientY; try { capa.setPointerCapture(e.pointerId); } catch (er) {} guia.style.display = "none"; });
    capa.addEventListener("pointermove", function (e) { if (bajando) pinta(e.clientX, e.clientY); });
    capa.addEventListener("pointercancel", function () { bajando = false; rec.style.display = "none"; guia.style.display = ""; });
    capa.addEventListener("pointerup", function (e) {
      if (!bajando) return; bajando = false;
      var z = { x: Math.min(x0, e.clientX), y: Math.min(y0, e.clientY), w: Math.abs(e.clientX - x0), h: Math.abs(e.clientY - y0) };
      capa.style.display = "none";
      if (z.w < 12 || z.h < 12) { // un toque: el recuadro es la cosa tocada
        var t = document.elementFromPoint(e.clientX, e.clientY);
        if (t && t !== document.body && t !== document.documentElement) { var r = t.getBoundingClientRect(); z = { x: Math.max(0, r.left), y: Math.max(0, r.top), w: Math.min(innerWidth, r.right) - Math.max(0, r.left), h: Math.min(innerHeight, r.bottom) - Math.max(0, r.top) }; }
        else z = { x: Math.max(0, e.clientX - 40), y: Math.max(0, e.clientY - 40), w: 80, h: 80 };
      }
      z = { x: Math.round(z.x), y: Math.round(z.y), w: Math.round(z.w), h: Math.round(z.h) };
      rec.style.display = ""; rec.style.left = z.x + "px"; rec.style.top = z.y + "px"; rec.style.width = z.w + "px"; rec.style.height = z.h + "px";
      var dentro = describir(z);
      capa.remove(); guia.remove();
      ventana(z, dentro, capturar(z), function () { rec.remove(); bt.style.display = ""; });
    });
  }

  // Qué hay dentro del recuadro: ruta de la cosa del centro y textos visibles.
  function ruta(e) {
    var p = [];
    for (var n = e, i = 0; n && n.nodeType === 1 && n !== document.documentElement && i < 6; n = n.parentElement, i++) {
      var s = n.tagName.toLowerCase(); if (n.id) s += "#" + n.id;
      var c = typeof n.className === "string" ? n.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).join(".") : ""; if (c) s += "." + c;
      p.unshift(s);
    }
    return p.join(" > ");
  }
  function describir(z) {
    var out = [], cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    try {
      var centro = document.elementFromPoint(cx, cy);
      if (centro) out.push("Centro: " + ruta(centro));
      if (centro && centro.tagName === "IFRAME") { // recuadro sobre un marco: qué hay dentro, en sus coordenadas
        try {
          var fr = centro.getBoundingClientRect(), doc = centro.contentDocument, tt = [];
          out.push("Marco: " + centro.contentWindow.location.href + " (recuadro dentro del marco: x " + Math.round(z.x - fr.left) + ", y " + Math.round(z.y - fr.top) + ", " + z.w + "x" + z.h + " de " + Math.round(fr.width) + " de ancho)");
          for (var a = 0; a < 4; a++) for (var b2 = 0; b2 < 4; b2++) {
            var q = doc.elementFromPoint(z.x - fr.left + (z.w * (a + .5)) / 4, z.y - fr.top + (z.h * (b2 + .5)) / 4);
            var qs = q ? (q.innerText || "").replace(/\s+/g, " ").trim().slice(0, 140) : "";
            if (qs && tt.indexOf(qs) < 0) tt.push(qs);
          }
          if (tt.length) out.push("Dentro del marco: " + tt.join(" | ").slice(0, 700));
        } catch (e2) {}
      }
      var vistos = [], textos = [];
      for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) {
        var t = document.elementFromPoint(z.x + (z.w * (i + .5)) / 5, z.y + (z.h * (j + .5)) / 5);
        if (!t || vistos.indexOf(t) >= 0) continue; vistos.push(t);
        var s = t.tagName === "CANVAS" ? "[lienzo de juego " + t.width + "x" + t.height + "]" : t.tagName === "IMG" ? "[imagen " + (t.alt || t.src.split("/").pop()) + "]" : (t.innerText || t.value || "").replace(/\s+/g, " ").trim().slice(0, 160);
        if (s && textos.indexOf(s) < 0) textos.push(s);
      }
      if (textos.length) out.push("Dentro: " + textos.join(" | ").slice(0, 900));
      var h = [].slice.call(document.querySelectorAll("h1, h2, .activa, .on, [aria-current], [aria-selected='true']")).filter(function (n) { var r = n.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && !n.closest(".o10n"); }).map(function (n) { return (n.innerText || "").replace(/\s+/g, " ").trim().slice(0, 60); }).filter(Boolean);
      if (h.length) out.push("En pantalla: " + h.slice(0, 8).join(" | "));
      var ctx = typeof window.O10_CONTEXTO === "function" ? window.O10_CONTEXTO() : null;
      if (ctx) out.unshift("Dónde: " + String(ctx).slice(0, 300));
    } catch (e) {}
    return out.join("\n");
  }

  // Captura de la pantalla con el recuadro dibujado. Si falla, la nota se
  // guarda igual: llevan la dirección, la zona y los textos.
  var cargaH2C = null;
  function capturar(z) {
    if (!cargaH2C) cargaH2C = new Promise(function (ok, mal) { if (window.html2canvas) return ok(); var s = document.createElement("script"); s.src = BASE + "vendor/html2canvas.min.js"; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
    var limite = new Promise(function (ok) { setTimeout(function () { ok(null); }, 12000); });
    var foto = cargaH2C.then(function () {
      var esc = Math.min(1, 1100 / innerWidth);
      return window.html2canvas(document.documentElement, { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight, scale: esc, logging: false, useCORS: true, backgroundColor: "#ffffff", ignoreElements: function (n) { return n.classList && n.classList.contains("o10n"); } })
        .then(function (cv) {
          var g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.lineWidth = 3; g.strokeStyle = "#ff0000"; g.strokeRect(z.x * esc, z.y * esc, z.w * esc, z.h * esc);
          return cv.toDataURL("image/jpeg", 0.55);
        });
    }).catch(function () { return null; });
    return Promise.race([foto, limite]);
  }

  // ---------------------------------------------------------------- ventana
  function ventana(z, dentro, foto, alCerrar) {
    var fondo = el("div", "o10n-fondo"), caja = el("div", "o10n-caja");
    caja.innerHTML = "<h2>Nota de voz</h2><p class='o10n-est'></p>" +
      "<div class='o10n-fila'><button type='button' class='neg' data-g></button></div><div data-au></div>" +
      "<label class='o10n-ab'><input type='checkbox' data-ab><span><b>Prueba A/B.</b> Quiero ver cómo está ahora y varias opciones para comparar y elegir.</span></label>" +
      "<textarea rows='2' data-tx placeholder='Si lo prefieres, escríbelo aquí'></textarea>" +
      "<div class='o10n-fila'><button type='button' data-x>Cancelar</button><button type='button' class='neg' data-ok>Guardar</button></div>";
    fondo.appendChild(caja); document.body.appendChild(fondo);
    var est = caja.querySelector(".o10n-est"), bg = caja.querySelector("[data-g]"), ok = caja.querySelector("[data-ok]"), au = caja.querySelector("[data-au]"), tx = caja.querySelector("[data-tx]");
    var mr = null, flujo = null, trozos = [], t0 = 0, reloj = null, audio = null, seg = 0, grabando = false;
    var mmss = function (s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
    var soltar = function () { clearInterval(reloj); if (flujo) flujo.getTracks().forEach(function (t) { t.stop(); }); flujo = null; };
    function parar() { if (mr && mr.state !== "inactive") mr.stop(); }
    function grabar() {
      if (!navigator.mediaDevices || !window.MediaRecorder) { est.textContent = "Este navegador no deja grabar. Escribe la nota."; bg.style.display = "none"; return; }
      audio = null; au.innerHTML = ""; est.textContent = "Pidiendo el micrófono…"; bg.disabled = true;
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        flujo = s; trozos = [];
        var tipo = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0];
        mr = new MediaRecorder(s, tipo ? { mimeType: tipo, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 });
        mr.ondataavailable = function (e) { if (e.data && e.data.size) trozos.push(e.data); };
        mr.onstop = function () {
          grabando = false; seg = Math.max(1, Math.round((Date.now() - t0) / 1000)); soltar();
          var blob = new Blob(trozos, { type: mr.mimeType || "audio/webm" }), fr = new FileReader();
          fr.onload = function () { audio = fr.result; au.innerHTML = "<audio controls src='" + audio + "'></audio>"; est.textContent = "Grabada: " + mmss(seg) + ". Escúchala si quieres y guarda."; bg.textContent = "Grabar otra vez"; bg.className = ""; bg.disabled = false; ok.disabled = false; };
          fr.readAsDataURL(blob);
        };
        mr.start(1000); t0 = Date.now(); grabando = true; bg.disabled = false; bg.textContent = "Parar"; bg.className = "neg"; ok.disabled = true;
        est.textContent = "Grabando… 0:00";
        reloj = setInterval(function () { var s2 = Math.round((Date.now() - t0) / 1000); est.textContent = "Grabando… " + mmss(s2); if (s2 >= MAX_SEG) parar(); }, 500);
      }).catch(function () { est.textContent = "No hay permiso para el micrófono. Dalo y pulsa «Grabar», o escribe la nota."; bg.textContent = "Grabar"; bg.disabled = false; });
    }
    bg.textContent = "Grabar"; bg.onclick = function () { grabando ? parar() : grabar(); };
    var cerrar = function () { if (mr) { mr.onstop = null; try { parar(); } catch (e) {} } soltar(); fondo.remove(); alCerrar(); };
    caja.querySelector("[data-x]").onclick = cerrar;
    ok.onclick = function () {
      var texto = tx.value.trim();
      if (!audio && !texto) { est.textContent = "Graba o escribe algo antes de guardar."; return; }
      ok.disabled = true; est.textContent = "Guardando…";
      foto.then(function (captura) {
        var titulo = document.title;
        var fila = { dispositivo: DISP, pagina: location.href.slice(0, 600), titulo: titulo.slice(0, 200), zona: { x: z.x, y: z.y, w: z.w, h: z.h, ancho: innerWidth, alto: innerHeight, sx: Math.round(scrollX), sy: Math.round(scrollY) }, elementos: dentro || null, ab: caja.querySelector("[data-ab]").checked, texto: texto || null, audio: audio, audio_seg: audio ? seg : null, captura: captura };
        return fetch(C.url + "/rest/v1/" + C.tablePrefix + "notas", { method: "POST", headers: { apikey: C.anonKey, Authorization: "Bearer " + C.anonKey, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(fila) });
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        cerrar(); aviso("Nota guardada. <a href='" + BASE + "notas.html'>Ver mis notas</a>", 5000);
      }).catch(function () { ok.disabled = false; est.textContent = "No se ha podido guardar. Comprueba la conexión y pulsa «Guardar» otra vez."; });
    };
    grabar(); // empieza a grabar al abrirse: menos toques
  }
})();
