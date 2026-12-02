// Ortografía 10 · Reels: «vídeos» verticales (9:16) hechos con HTML, CSS y
// JS, uno por ficha, generados con su material:
//   gancho (¿cuál está bien?) → la regla palabra a palabra → la letra que
//   cambia (flip) o la palabra sílaba a sílaba → más ejemplos → ojo con las
//   excepciones → truco → tu turno (pregunta) → practicar esta ficha.
// La versión corta (al fallar en Practicar) empieza con tu fallo y va directa
// a regla, ejemplo y truco (~15 s). Con voz del navegador (es-ES) si se deja
// el 🔊; cada escena dura lo que tarda en leerse.
//
// Controles: tocar a la derecha = siguiente escena, a la izquierda = anterior,
// mantener pulsado = pausa, ⏭ = siguiente, ✕ / Esc = cerrar.

let actual = null;
const HAB = {
  "ACE.CLASIFICA": { gancho: "¿Aguda, llana o esdrújula?", palabras: ["camión", "árbol", "música"] },
  "ACE.TONICA": { gancho: "¿Dónde suena más fuerte?", palabras: ["reloj", "lápiz", "teléfono"] },
  "ACE.SILABAS": { gancho: "mur-cié-la-go", palabras: ["murciélago", "casa", "estrella"] },
  "ACE.DIPTONGO": { gancho: "ciu-dad · pa-ís", palabras: ["ciudad", "país", "buey"] },
};

// Diferencia entre la palabra bien escrita y una mal escrita: prefijo y sufijo comunes.
function diff(w, alt) {
  let a = 0; while (a < w.length && a < alt.length && w[a] === alt[a]) a++;
  let b = 0; while (b < w.length - a && b < alt.length - a && w[w.length - 1 - b] === alt[alt.length - 1 - b]) b++;
  return { pre: w.slice(0, a), ws: w.slice(a, w.length - b), as: alt.slice(a, alt.length - b), suf: w.slice(w.length - b) };
}
const palabras = (t, e, d0 = 0.25, paso = 0.08) => t.split(/\s+/).filter(Boolean).map((x, i) => `<span class="w" style="animation-delay:${(d0 + i * paso).toFixed(2)}s">${e(x)}</span>`).join("");
const durLectura = (t, base = 1400) => base + String(t).split(/\s+/).length * 330;

export function ganchoHTML(f, c) {
  const e = c.esc;
  if (HAB[f.id]) return e(HAB[f.id].gancho);
  if (f.pals.length) { const p = c.pal(f.pals[0]); return `<s>${e(p.alts[0])}</s><br>${e(p.w)}`; }
  const m = (f.man.hueco || [])[0];
  if (m && m.o.join("").length < 22) return e(m.o.join(" / ")) + "?";
  const k = (f.man.caza || []).find((x) => x.mal);
  if (k) return `<s>${e(k.mal)}</s><br>${e(k.bien)}`;
  const t = f.titulo.split(/[(:]/)[0].trim();
  return e(t.length > 34 ? t.slice(0, 32) + "…" : t);
}

// ------------------------------------------------------------ escenas
function escenas(f, c, o) {
  const e = c.esc, S = c.S, A = c.AREA[f.area];
  const ps = f.pals.slice(0, 14).map(c.pal).filter((p) => p.alts[0]);
  const out = [];

  // 1 · Gancho
  if (o.fallo && o.fallo.bien) {
    const corto = (s) => String(s || "").length <= 26;
    const cl = corto(o.fallo.bien) && corto(o.fallo.mal) ? "t" : "m";
    out.push({
      html: `<div class="k">Antes has fallado…</div><div class="vs">${o.fallo.mal ? `<div class="${cl} tacha" style="--d:.9s">${e(o.fallo.mal)}</div>` : ""}<div class="${cl} buena" style="--d:1.4s">${e(o.fallo.bien)}</div></div><div class="s pop" style="animation-delay:2s">Vamos a verlo en 15 segundos.</div>`,
      voz: "Has fallado esta. Vamos a verlo en quince segundos.", dur: 3800,
    });
  } else if (HAB[f.id]) {
    out.push({ html: `<div class="k">${e(A.e)} ${e(A.n)}</div><div class="t pop">${e(HAB[f.id].gancho)}</div><div class="s pop" style="animation-delay:.8s">En 30 segundos lo sabes.</div>`, voz: HAB[f.id].gancho.includes("-") ? "¿Cómo se separa en sílabas?" : HAB[f.id].gancho, dur: 3000 });
  } else if (ps.length) {
    const p = c.pick(ps.slice(0, 6)), alt = p.alts[0], arriba = Math.random() < 0.5;
    const mal = `<div class="t tacha" style="--d:2.2s">${e(alt)}</div>`, bien = `<div class="t buena" style="--d:2.4s">${e(p.w)}</div>`;
    out.push({ html: `<div class="k">¿Cuál está bien?</div><div class="vs">${arriba ? mal + bien : bien + mal}</div>`, voz: "¿Cuál de las dos está bien escrita? Fíjate bien…", dur: 3800 });
  } else {
    const m = (f.man.hueco || [])[0] || (f.man.eligeM || [])[0] || (f.man.frase || [])[0];
    const k = (f.man.caza || []).find((x) => x.mal);
    if (m && m.o) {
      const ops = m.o.map((x, i) => `<div class="${m.o.join("").length < 30 ? "t" : "m"} ${i === m.a ? "buena" : "tacha"}" style="--d:${i === m.a ? 2.6 : 2.3}s">${e(x)}</div>`).join("");
      out.push({ html: `<div class="k">¿Cuál va?</div><div class="m">${palabras(m.q || "", e)}</div><div class="vs">${ops}</div>`, voz: (m.q || "").replace("___", "…") + " ¿Cuál va?", dur: 4600 });
    } else if (k) {
      out.push({ html: `<div class="k">¿Ves la falta?</div><div class="m">${palabras(k.q, e)}</div><div class="vs"><div class="t tacha" style="--d:2.4s">${e(k.mal)}</div><div class="t buena" style="--d:2.8s">${e(k.bien)}</div></div>`, voz: "¿Ves la falta?", dur: 4400 });
    } else {
      out.push({ html: `<div class="emoji-g pop">${e(A.e)}</div><div class="t pop" style="animation-delay:.3s">${e(f.titulo)}</div>`, voz: f.titulo, dur: 3000 });
    }
  }

  // 2 · La regla
  out.push({ html: `<div class="k">📇 La regla</div><div class="m" style="${f.regla.length > 150 ? "font-size:20px" : ""}">${palabras(f.regla, e, 0.2, 0.09)}</div>`, voz: f.regla, dur: durLectura(f.regla) });

  // 3 · Demostración
  if (HAB[f.id] || (!o.corto && /^ACE\.(AGUDA|LLANA|ESDRU)/.test(f.id) && ps.length)) {
    const ws = HAB[f.id] ? HAB[f.id].palabras : [ps[0].w];
    for (const w of o.corto ? ws.slice(0, 1) : ws) out.push(escSilabas(w, f, S, e));
  } else if (ps.length) {
    const tres = ps.slice(0, 3);
    out.push({
      html: `<div class="k">Así se escribe</div><div class="lista-e">${tres.map((p, i) => {
        const d = diff(p.w, p.alts[0]), del = 0.5 + i * 1.1;
        return `<div style="animation-delay:${(0.2 + i * 1.1).toFixed(2)}s">${e(d.pre)}<span class="flip" style="--d:${del + 0.5}s"><span class="a">${e(d.as || "·")}</span><span class="b">${e(d.ws || "·")}</span></span>${e(d.suf)}</div>`;
      }).join("")}</div>`,
      voz: tres.map((p) => p.w).join(". ") + ".", dur: 1600 + tres.length * 1200,
    });
    if (!o.corto && ps.length > 4) {
      const mas = ps.slice(3, 8);
      out.push({
        claro: true,
        html: `<div class="k">Más ejemplos</div><div class="lista-e">${mas.map((p, i) => { const d = diff(p.w, p.alts[0]); return `<div style="animation-delay:${(0.2 + i * 0.5).toFixed(2)}s">${e(d.pre)}<mark>${e(d.ws || "")}</mark>${e(d.suf)}</div>`; }).join("")}</div>`,
        voz: mas.map((p) => p.w).join(", ") + ".", dur: 1400 + mas.length * 650,
      });
    }
  } else {
    const fr = [...(f.man.hueco || []).slice(0, 3).map((m) => [m.q.split("___")[0], m.o[m.a], m.q.split("___")[1] || ""]), ...(f.man.caza || []).filter((m) => m.mal).slice(0, 2).map((m) => { const i = m.q.indexOf(m.mal); return [m.q.slice(0, i), m.bien, m.q.slice(i + m.mal.length)]; })].slice(0, o.corto ? 1 : 2);
    if (fr.length) out.push({
      claro: true,
      html: `<div class="k">En frases</div>${fr.map(([a, b, z], i) => `<div class="m pop" style="animation-delay:${0.2 + i * 1.6}s">${e(a)}<mark style="background:#000;color:#fff;padding:0 4px;border-radius:6px">${e(b)}</mark>${e(z)}</div>`).join("")}`,
      voz: fr.map((x) => x.join("")).join(" "), dur: 1500 + fr.reduce((s, x) => s + x.join("").split(/\s+/).length * 330, 0),
    });
  }

  // 4 · Ojo
  if (!o.corto && f.exc.length) {
    const t = f.exc.slice(0, 2).join(" ");
    out.push({ html: `<div class="k">⚠️ Ojo</div><div class="m">${palabras(t, e)}</div>`, voz: "Ojo. " + t, dur: durLectura(t) });
  }

  // 5 · Truco
  if (f.truco) out.push({ claro: true, html: `<div class="k">💡 Truco</div><div class="${f.truco.length > 70 ? "m" : "t"} pop">${e(f.truco)}</div>`, voz: "Truco: " + f.truco, dur: durLectura(f.truco, 1800) });

  // 6 · Tu turno
  if (!o.corto) {
    const prefer = ["clase", "elige", "hueco", "bienmal", "eligeM", "diptongo", "separa"];
    let q = null;
    for (const fmt of prefer) if (!q && f.formatos.includes(fmt)) { q = c.generar(f.id, { formato: fmt }); if (q && (q.k !== "op" || q.ops.join(" ").length > 90)) q = null; }
    if (q) out.push(escQuiz(q, e));
  }

  // 7 · Fin
  out.push({ fin: true, html: `<div class="k">📇 Ficha · ${e(A.e)} ${e(A.n)}</div><div class="m">${e(f.titulo)}</div>`, voz: f.formatos.length ? "Ahora, practica esta ficha." : "", dur: 3500 });
  return out;
}

function escSilabas(w, f, S, e) {
  const a = S.analizar(w), sil = a.silabas, n = sil.length;
  const g = f.id === "ACE.DIPTONGO" ? S.gruposVocalicos(w)[0] : null;
  const desde = sil.map((_, i) => n - i);
  const tipo = n === 1 ? "monosílaba" : a.tipo;
  const regla = f.id === "ACE.SILABAS" ? `${n} sílabas` : g ? `«${g.grupo}»: ${g.clase}` : tipo === "aguda" ? (a.pide ? "termina en vocal, n o s → tilde" : "no termina en vocal, n ni s → sin tilde")
    : tipo === "llana" ? (a.pide || a.conTilde ? "no termina en vocal, n ni s → tilde" : "termina en vocal, n o s → sin tilde") : tipo === "monosílaba" ? "sin tilde" : "siempre con tilde";
  const dT = 0.3 + n * 0.35;
  const verTon = f.id !== "ACE.SILABAS" && !g;
  return {
    html: `<div class="k">Sílaba a sílaba</div><div class="t pop">${e(w)}</div>
      <div class="silsr">${sil.map((s, i) => `<span class="${verTon && i === a.tonica ? "ton" : ""}" style="animation-delay:${(0.3 + i * 0.35).toFixed(2)}s">${e(s)}</span>`).join("")}</div>
      ${verTon ? `<div class="cuenta">${desde.map((d, i) => `<span style="animation-delay:${(dT + 0.3 + (n - 1 - i) * 0.3).toFixed(2)}s">${d}ª ←</span>`).join("")}</div>` : ""}
      <div class="tipo-r" style="animation-delay:${(dT + 1.4).toFixed(2)}s">${g ? e(g.clase.toUpperCase()) : f.id === "ACE.SILABAS" ? `${n} SÍLABAS` : e(tipo.toUpperCase())}</div>
      <div class="s pop" style="animation-delay:${(dT + 1.9).toFixed(2)}s">${e(regla)}</div>`,
    voz: g ? `${w}. ${sil.join(", ")}. ${g.grupo}: ${g.clase}.` : f.id === "ACE.SILABAS" ? `${w}: ${sil.join(", ")}. ${n} sílabas.` : `${w}. ${sil.join(", ")}. Suena fuerte ${sil[a.tonica]}: es ${tipo}, ${regla.replace("→", ",")}.`,
    dur: 2600 + n * 600,
  };
}

function escQuiz(q, e) {
  return {
    interactivo: true,
    html: `<div class="k">🫵 Tu turno</div><div class="m">${e(q.enun)}</div>${q.palabra ? `<div class="t">${q.palabra}</div>` : ""}${q.frase ? `<div class="s">${q.frase}</div>` : ""}
      <div class="rq" style="${q.ops.length === 3 && q.ops.join("").length < 30 ? "grid-template-columns:1fr 1fr 1fr" : ""}">${q.ops.map((x, i) => `<button data-i="${i}" style="${q.ops.length === 3 && q.ops.join("").length < 30 ? "font-size:17px;padding:14px 4px" : ""}">${e(x)}</button>`).join("")}</div><div class="s" id="rq-s"></div>`,
    voz: q.enun.replace(/[🎯🪧]/gu, ""), dur: 999999,
    montar(el, api) {
      el.querySelectorAll(".rq button").forEach((b) => b.onclick = (ev) => {
        ev.stopPropagation();
        const ok = +b.dataset.i === q.ok;
        el.querySelectorAll(".rq button").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add("ok"); });
        if (!ok) b.classList.add("mal");
        el.querySelector("#rq-s").textContent = ok ? "¡Bien! 🎉" : `Era: ${q.bien}`;
        api.hablar(ok ? "¡Bien!" : `No. Era: ${q.bien}`);
        setTimeout(() => api.seguir(), ok ? 1300 : 2600);
      });
    },
  };
}

// ------------------------------------------------------------ reproductor
let vozES = null;
function voz() {
  if (vozES || !("speechSynthesis" in window)) return vozES;
  const vs = speechSynthesis.getVoices();
  vozES = vs.find((v) => v.lang === "es-ES" && /google|natural|premium|enhanced/i.test(v.name)) || vs.find((v) => v.lang === "es-ES") || vs.find((v) => v.lang && v.lang.startsWith("es")) || null;
  return vozES;
}
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => { vozES = null; voz(); };

export function abrirReel(f, c, o = {}) {
  if (actual) actual.cerrar(true);
  const e = c.esc, A = c.AREA[f.area];
  const sc = escenas(f, c, o);
  const sig = o.lista && o.idx != null && o.idx + 1 < o.lista.length ? o.lista[o.idx + 1] : null;
  const root = document.createElement("div");
  root.className = "rp";
  root.innerHTML = `<div class="rp-st">
    <div class="rp-bars">${sc.map(() => "<span><i></i></span>").join("")}</div>
    <div class="rp-top"><span class="marca">Orto-<br>grafía<br>10</span><span><button data-b="voz" aria-label="Voz">${o.voz !== false ? "🔊" : "🔇"}</button><button data-b="x" aria-label="Cerrar">✕</button></span></div>
    <div class="rp-esc"></div>
    <div class="rp-tap"><div data-t="-1"></div><div data-t="1"></div></div>
    <div class="rp-pie"><span><b>${e(f.titulo)}</b>${e(A.e)} ${e(A.n)}${o.corto ? " · reel corto" : ""}${o.lista ? ` · ${o.idx + 1}/${o.lista.length}` : ""}</span><span class="acc">${f.formatos.length ? `<button data-b="prac" aria-label="Practicar">🎯</button>` : ""}<button data-b="sig" aria-label="Siguiente">⏭</button></span></div>
  </div>`;
  document.body.appendChild(root);
  document.body.style.overflow = "hidden";
  const st = root.querySelector(".rp-st"), cont = root.querySelector(".rp-esc"), tap = root.querySelector(".rp-tap");
  const bars = [...root.querySelectorAll(".rp-bars i")];
  let i = -1, t = 0, pausa = false, hablado = true, vozOn = o.voz !== false, raf = 0, ult = 0, cerrado = false;

  const hablar = (txt) => {
    hablado = true;
    if (!vozOn || !txt || !("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt.replace(/[«»]/g, "").replace(/→/g, ","));
      u.lang = "es-ES"; u.rate = 1.05; const v = voz(); if (v) u.voice = v;
      hablado = false;
      u.onend = u.onerror = () => { hablado = true; };
      speechSynthesis.speak(u);
    } catch { hablado = true; }
  };
  const ir = (k) => {
    if (k >= sc.length) { if (sig) return o.onOtro(sig, { lista: o.lista, idx: o.idx + 1, voz: vozOn }); i = sc.length - 1; t = sc[i].dur; return; }
    k = Math.max(0, k);
    i = k; t = 0;
    const s = sc[i];
    bars.forEach((b, j) => { b.style.width = j < i ? "100%" : "0"; });
    cont.innerHTML = `<div class="esc ${s.claro ? "blanca" : ""}">${s.html}${s.fin ? finBotones() : ""}</div>`;
    st.classList.toggle("claro", !!s.claro);
    tap.style.display = s.interactivo || (s.fin && !sig) ? "none" : "";
    const el = cont.firstElementChild;
    if (s.montar) s.montar(el, { seguir: () => ir(i + 1), hablar });
    if (s.fin) montarFin(el);
    hablar(s.voz);
  };
  const finBotones = () => `<div class="fin-b" style="margin-top:10px">
      ${f.formatos.length ? `<button data-b="prac">🎯 Practicar esta ficha</button>` : ""}
      ${sig ? `<button data-b="sig" class="sec">Siguiente reel →</button>` : ""}
      <button data-b="otra" class="sec">↺ Verlo otra vez</button>
      ${o.corto || o.lista ? `<button data-b="ficha" class="sec">📇 Ver la ficha completa</button>` : ""}
    </div>`;
  const montarFin = (el) => el.querySelectorAll("[data-b]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); boton(b.dataset.b); });
  function boton(b) {
    if (b === "x") return cerrar();
    if (b === "voz") { vozOn = !vozOn; root.querySelector('[data-b="voz"]').textContent = vozOn ? "🔊" : "🔇"; if (!vozOn && "speechSynthesis" in window) speechSynthesis.cancel(); hablado = true; if (o.onVoz) o.onVoz(vozOn); return; }
    if (b === "prac") { cerrar(); return o.onPracticar && o.onPracticar(f.id); }
    if (b === "ficha") { cerrar(); return o.onFicha && o.onFicha(f.id); }
    if (b === "otra") return ir(0);
    if (b === "sig") { if (sig) return o.onOtro(sig, { lista: o.lista, idx: o.idx + 1, voz: vozOn }); if (i < sc.length - 1) return ir(i + 1); return cerrar(); }
  }
  root.querySelectorAll(".rp-top [data-b], .rp-pie [data-b]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); boton(b.dataset.b); });

  // Tocar: izquierda = atrás, derecha = adelante; mantener = pausa.
  let hold = null, porHold = false;
  tap.addEventListener("pointerdown", (ev) => {
    porHold = false;
    hold = setTimeout(() => { porHold = true; pausa = true; if ("speechSynthesis" in window) speechSynthesis.pause(); }, 260);
  });
  tap.addEventListener("pointerup", (ev) => {
    clearTimeout(hold);
    if (porHold) { pausa = false; if ("speechSynthesis" in window) speechSynthesis.resume(); return; }
    const d = +ev.target.dataset.t || 1;
    ir(i + d);
  });
  tap.addEventListener("pointercancel", () => { clearTimeout(hold); if (porHold) { pausa = false; if ("speechSynthesis" in window) speechSynthesis.resume(); } });
  const tecla = (ev) => {
    if (ev.key === "Escape") cerrar();
    else if (ev.key === "ArrowRight") ir(i + 1);
    else if (ev.key === "ArrowLeft") ir(i - 1);
    else if (ev.key === " ") { pausa = !pausa; ev.preventDefault(); }
  };
  document.addEventListener("keydown", tecla);
  const vis = () => { if (document.hidden) { pausa = true; if ("speechSynthesis" in window) speechSynthesis.cancel(); } else pausa = false; };
  document.addEventListener("visibilitychange", vis);

  const bucle = (ts) => {
    if (cerrado) return;
    const dt = ult ? Math.min(100, ts - ult) : 0; ult = ts;
    const s = sc[i];
    if (s && !pausa && !s.interactivo && !(s.fin && !sig)) {
      t += dt;
      bars[i].style.width = Math.min(100, (100 * t) / s.dur) + "%";
      if ((t >= s.dur && hablado) || t >= s.dur * 3) ir(i + 1);
    } else if (s && (s.interactivo || s.fin)) bars[i].style.width = "100%";
    raf = requestAnimationFrame(bucle);
  };
  function cerrar(silencio = false) {
    if (cerrado) return; cerrado = true;
    cancelAnimationFrame(raf); clearTimeout(hold);
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    document.removeEventListener("keydown", tecla);
    document.removeEventListener("visibilitychange", vis);
    root.remove(); if (!silencio) document.body.style.overflow = "";
    if (actual && actual.root === root) actual = null;
    if (!silencio && o.onCerrar) o.onCerrar();
  }
  actual = { root, cerrar };
  ir(0);
  raf = requestAnimationFrame(bucle);
  return actual;
}
