// Letters10 — the app: daily challenge, training, rules and short videos.
import { esc, ls, toast, RULES, AREAS, WORDS, make, ask, record, grades, streak, examMistakes, today, seed, unseed, setFocus, flush, dbGet, dbPost, enqueue, votes, loadVotes, pick, DEVICE } from "../engine.js";
import { GAPS, PLURALS, SUFFIX } from "../data.js";
import { QUOTES, cite } from "../content.js";

const $ = document.getElementById("main"), $who = document.getElementById("who");
let user = ls.get("app.user", null), stop = null;
const V2 = !!window.L10_V2; // app2/: the same app plus duels by link and the weekly ranking
const fmt = (g, d = 1) => (g == null ? "—" : g.toFixed(d));
const DAY0 = Date.UTC(2026, 11, 10); // challenge No. 1
const dayNo = () => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5) + 1; };
const dailyDone = () => ls.get("app.daily", {})[today()] || null;
function clean() { stop && stop(); stop = null; setFocus(null); unseed(); scrollTo(0, 0); }

// ---------- user and settings
function header() { $who.innerHTML = user ? `Hello, <b id="me">${esc(user)}</b>` : ""; const me = document.getElementById("me"); if (me) me.onclick = settings; }
function askName() {
  clean(); $.innerHTML = `<h2>What is your name?</h2><p class="sub">Only a first name. It appears in the day's ranking.</p><div class="tryname"><input id="nm" maxlength="20" autocomplete="given-name" placeholder="Your name"><button class="btn neg" id="ok">Start</button></div>`;
  const go = () => { const n = $.querySelector("#nm").value.trim().replace(/\s+/g, " "); if (!n) return; user = n; ls.set("app.user", n); enqueue("users", { name: n, device: DEVICE }); header(); home(); };
  $.querySelector("#ok").onclick = go; $.querySelector("#nm").onkeydown = (e) => e.key === "Enter" && go();
}
function settings() {
  clean(); const dark = document.documentElement.classList.contains("dark");
  $.innerHTML = `<h2>Settings</h2><div class="menu"><button id="mode"><h3>${dark ? "Light mode" : "Dark mode"}</h3><p>Switch to ${dark ? "black on white" : "white on black"}.</p></button><button id="chg"><h3>Change player</h3><p>You are playing as ${esc(user)}.</p></button><button id="back"><h3>Back</h3></button></div>`;
  $.querySelector("#mode").onclick = () => { const d = document.documentElement.classList.toggle("dark"); ls.set("app.mode", d ? "dark" : "light"); settings(); };
  $.querySelector("#chg").onclick = askName; $.querySelector("#back").onclick = home;
}

// ---------- home
function quoteOfDay() { const v = votes(); const liked = QUOTES.filter((q) => (v["quote:" + q.id] || 0) > 0); const list = liked.length ? liked : QUOTES.slice(0, 12); return list[dayNo() % list.length]; }
function home() {
  clean(); if (!user) return askName(); header();
  const g = grades(), ex = examMistakes(), d = dailyDone(), st = streak(), q = quoteOfDay();
  const hist = ls.get("hist", []), wk = Date.now() - 7 * 864e5, before = grades(hist.filter((x) => x.t < wk)).global, diff = g.global != null && before != null ? g.global - before : null;
  $.innerHTML = `<div class="score">
      <div><small>Daily challenge</small><b>${d ? d.right : "—"}<i> / 10</i></b><span>${d ? `<button class="link" id="sh">Share</button>` : `<button class="link" id="dl">Play now</button>`}</span></div>
      <div><small>Your grade today</small><b>${fmt(g.global)}<i> / 10</i></b><span>${g.global == null ? "Answer five in one area" : diff == null ? "From your latest answers" : diff >= 0 ? `Up ${diff.toFixed(1)} this week` : `Down ${Math.abs(diff).toFixed(1)} this week`}</span></div>
      <div><small>In a two-page exam essay</small><b>${ex == null ? "—" : ex}</b><span>${ex == null ? "Not enough answers yet" : `mistake${ex === 1 ? "" : "s"}, at today's level`}</span></div>
      <div><small>Streak</small><b>${st}</b><span>day${st === 1 ? "" : "s"} in a row</span></div>
    </div>
    <p style="text-align:right"><button class="link" id="prog">See your progress</button></p>
    <div class="menu">
      <button id="m-daily"><h3>${d ? "Share the daily challenge" : "Daily challenge"}</h3><p>${d ? `Challenge No. ${dayNo()} is done. A new one arrives tomorrow.` : "Ten timed questions, the same for everyone."}</p></button>
      <button id="m-train"><h3>Train</h3><p>Adaptive method. Questions and explanations.</p></button>
      <button id="m-rules"><h3>Rules</h3><p>${Object.keys(RULES).length} rules with examples and tricks.</p></button>
      <button id="m-videos"><h3>Short videos</h3><p>To learn without effort, while you rest.</p></button>
      ${V2 ? `<button id="m-duel"><h3>Challenge a friend</h3><p>Ten questions and a link. Your friend plays without signing up.</p></button><button id="m-week"><h3>Ranking of the week</h3><p>Points from the daily challenge, plus 300 for each day played.</p></button>` : ""}
    </div>
    <div class="daily"><div><small>Quote of the day</small><blockquote>“${esc(q.q)}”</blockquote>${cite(q)}<p style="margin-top:14px"><b>Letters10</b> honours those who write English well.</p></div></div>`;
  const on = (id, f) => { const b = $.querySelector(id); if (b) b.onclick = f; };
  on("#m-daily", () => (d ? dailyResult(d) : daily())); on("#dl", daily); on("#sh", () => share(d)); on("#m-train", () => train()); on("#m-rules", () => rules()); on("#m-videos", videos); on("#prog", progress); on("#m-duel", () => duelMenu()); on("#m-week", week);
}

// ---------- daily challenge: ten questions, the same for everyone, 120 seconds
const DAILY_TYPES = ["choose", "gap", "odd", "apostrophe", "rightwrong", "onetwo", "plural", "suffix", "letter", "choose"];
function daily() {
  clean(); seed(20261210 + dayNo() * 7919); const qs = DAILY_TYPES.map((t) => make(t)); unseed();
  let i = 0, right = 0, left = 120; const marks = [];
  const tick = setInterval(() => { left--; const c = document.getElementById("clock"); if (c) c.textContent = left + " s"; if (left <= 0) finish(); }, 1000);
  stop = () => clearInterval(tick);
  const finish = () => { clearInterval(tick); stop = null; while (marks.length < 10) marks.push(false); const res = { right, secs: Math.max(0, left), pts: right * 100 + Math.max(0, left) * 3, marks: marks.map((m) => (m ? 1 : 0)).join(""), n: dayNo() };
    const all = ls.get("app.daily", {}); if (!all[today()]) { all[today()] = res; ls.set("app.daily", all); enqueue("daily", { username: user, device: DEVICE, day: today(), points: res.pts, right_answers: right, seconds_left: res.secs, marks: res.marks }); }
    dailyResult(all[today()]); };
  const turn = () => {
    if (i >= 10) return finish(); const q = qs[i];
    $.innerHTML = `<div class="bar"><button class="link" id="quit">Close</button><div class="prog"><i style="width:${i * 10}%"></i></div><span id="clock">${left} s</span></div><div id="q"></div>`;
    $.querySelector("#quit").onclick = () => { if (confirm("If you leave now, the challenge counts as it stands. Leave?")) finish(); };
    ask($.querySelector("#q"), q, (ok) => { record(q, ok, "daily", user); marks.push(ok); if (ok) right++; i++; setTimeout(turn, ok ? 500 : 1600); });
  };
  turn();
}
const squares = (m) => [...m].map((c) => (c === "1" ? "■" : "□")).join("");
async function dailyResult(d) {
  clean(); flush();
  $.innerHTML = `<h2>Challenge No. ${d.n}: ${d.right} out of 10</h2><div class="squares">${squares(d.marks)}</div><p class="sub">${d.pts} points: 100 for each right answer and 3 for each second left (${d.secs}).</p><div class="fila"><button class="btn neg" id="sh">Share</button><button class="btn" id="back">Back</button></div><h3 style="margin-top:22px">Today's ranking</h3><div id="rank"><p class="meta">Loading</p></div>`;
  $.querySelector("#sh").onclick = () => share(d); $.querySelector("#back").onclick = home;
  try { const rows = await dbGet("daily", `select=username,points,right_answers,created_at&day=eq.${today()}&order=created_at.asc&limit=500`); const first = new Map(); for (const r of rows) if (!first.has(r.username)) first.set(r.username, r);
    const list = [...first.values()].sort((a, b) => b.points - a.points); const box = document.getElementById("rank"); if (box) box.innerHTML = `<table class="tbl">${list.slice(0, 20).map((r, k) => `<tr><td>${k + 1}. ${r.username === user ? `<b>${esc(r.username)}</b>` : esc(r.username)} (${r.right_answers} of 10)</td><td>${r.points}</td></tr>`).join("")}</table>`;
  } catch (e) { const box = document.getElementById("rank"); if (box) box.innerHTML = '<p class="meta">The ranking needs a connection.</p>'; }
}
async function share(d) {
  const url = location.href.split("?")[0].replace(/app\/?$/, "app/"), text = `Letters10 No. ${d.n}: ${d.right}/10\n${squares(d.marks)}\n${url}`;
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const x = c.getContext("2d"); try { await document.fonts.load('800 100px "P10"'); } catch (e) {}
  x.fillStyle = "#fff"; x.fillRect(0, 0, 1080, 1920); x.fillStyle = "#000"; x.font = '800 96px "P10", sans-serif'; x.fillText("Letters10", 90, 220); x.fillRect(90, 270, 900, 4); x.fillRect(90, 284, 900, 4);
  x.font = '600 56px "P10", sans-serif'; x.fillText(`Daily challenge No. ${d.n}`, 90, 640); x.font = '800 380px "P10", sans-serif'; x.fillText(String(d.right), 90, 1010); const w = x.measureText(String(d.right)).width; x.font = '600 120px "P10", sans-serif'; x.fillText("/ 10", 120 + w, 1010);
  [...d.marks].forEach((m, k) => { const px = 90 + k * 90; x.lineWidth = 6; x.strokeRect(px, 1120, 72, 72); if (m === "1") x.fillRect(px, 1120, 72, 72); });
  x.font = '600 52px "P10", sans-serif'; x.fillText("Can you beat me?", 90, 1380); x.fillRect(90, 1700, 900, 4); x.font = '600 44px "P10", sans-serif'; x.fillText("Ten a day. Ten out of ten.", 90, 1780);
  try { const blob = await new Promise((r) => c.toBlob(r, "image/png")); const file = new File([blob], "letters10.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text }); else if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast("Result copied"); }
  } catch (e) {}
}

// ---------- train: sets of ten, more of what you get wrong
const AREA_TYPES = { hom: ["gap", "gap", "spot", "meaning", "autocorrect"], apo: ["apostrophe"], dbl: ["choose", "rightwrong", "odd"], ie: ["choose", "letter", "rightwrong"], sil: ["choose", "silent", "rightwrong"], end: ["choose", "letter", "odd"], suf: ["suffix", "choose"], plu: ["plural"], one: ["onetwo"], cap: ["capital"], pun: ["comma"], trk: ["choose", "rightwrong", "odd"] };
function pickArea() { const g = grades().areas; const ids = Object.keys(AREAS); const w = ids.map((a) => (g[a].n < 5 ? 6 : 1 + (10 - g[a].g))); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; } return ids[0]; }
function train(rule = null) {
  clean(); let i = 0, right = 0; const before = grades().global;
  const turn = () => {
    if (i >= 10) { setFocus(null); const after = grades().global; $.innerHTML = `<h2>${right} out of 10</h2><p class="sub">${after == null ? "Keep going to get your grade." : `Your grade is now ${after.toFixed(2)}${before != null ? ` (${after >= before ? "up" : "down"} ${Math.abs(after - before).toFixed(2)})` : ""}.`}</p><div class="fila"><button class="btn neg" id="again">Ten more</button><button class="btn" id="back">Back</button></div>`; $.querySelector("#again").onclick = () => train(rule); $.querySelector("#back").onclick = home; return; }
    const area = rule ? RULES[rule][0] : pickArea(); setFocus(rule || area); const q = make(pick(AREA_TYPES[area]));
    $.innerHTML = `<div class="bar"><button class="link" id="quit">Back</button><div class="prog"><i style="width:${i * 10}%"></i></div><span>${i + 1} of 10</span></div><div id="q"></div><div id="after"></div>`;
    $.querySelector("#quit").onclick = home;
    const cancel = ask($.querySelector("#q"), q, (ok) => {
      record(q, ok, "train", user); if (ok) right++; i++; const secs = ok ? 4 : 8;
      $.querySelector("#after").innerHTML = `<button class="btn neg wide next" id="nx">Next<i></i></button>`; const b = $.querySelector("#nx"), bar = b.querySelector("i"); bar.style.transition = `transform ${secs}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => (bar.style.transform = "scaleX(0)")));
      const t = setTimeout(turn, secs * 1000); stop = () => clearTimeout(t); b.onclick = () => { clearTimeout(t); turn(); };
    });
    stop = cancel;
  };
  turn();
}

// ---------- rules
let openRule = null;
function rules() {
  clean(); const h = ls.get("hist", []);
  $.innerHTML = `<div class="bar"><button class="link" id="quit">Back</button></div><h2>Rules</h2>` + Object.entries(AREAS).map(([a, n]) => `<h3 style="margin:22px 0 0;border-bottom:2px solid #000;padding-bottom:6px">${esc(n)}</h3>` + Object.keys(RULES).filter((r) => RULES[r][0] === a).map((r) => { const [, name, rule, tip, ex, watch] = RULES[r]; const rows = h.filter((x) => x.r === r); const acc = rows.length ? Math.round((100 * rows.filter((x) => x.ok).length) / rows.length) : null;
    return `<div class="card"><div class="rowhead" data-r="${r}"><b>${esc(name)}</b><span class="meta">${acc == null ? "" : acc + "% right"}</span></div>${openRule === r ? `<p style="margin-top:8px">${esc(rule)}</p><p><i>${esc(tip)}</i></p><p><b>Examples:</b> ${ex.map(esc).join(", ")}.</p>${watch ? `<p><b>Watch out:</b> ${esc(watch)}</p>` : ""}<div class="fila"><button class="btn small neg" data-pr="${r}">Practise</button><button class="btn small" data-vd="${r}">Watch the video</button></div>` : ""}</div>`; }).join("")).join("");
  $.querySelector("#quit").onclick = home;
  $.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { const y = scrollY; openRule = openRule === b.dataset.r ? null : b.dataset.r; rules(); scrollTo(0, y); }));
  $.querySelectorAll("[data-pr]").forEach((b) => (b.onclick = () => train(b.dataset.pr))); $.querySelectorAll("[data-vd]").forEach((b) => (b.onclick = () => reel([b.dataset.vd], 0)));
}

// ---------- progress
function progress() {
  clean(); const g = grades();
  $.innerHTML = `<div class="bar"><button class="link" id="quit">Back</button></div><h2>Your grade: ${fmt(g.global, 2)}</h2><p class="sub">One grade out of ten for each area, from your last forty answers in it.</p><table class="tbl">${Object.entries(AREAS).map(([a, n]) => `<tr><td>${esc(n)}${g.areas[a].n && g.areas[a].n < 5 ? " (provisional)" : ""}</td><td>${fmt(g.areas[a].g, 2)}</td></tr>`).join("")}</table>`;
  $.querySelector("#quit").onclick = home;
}

// ---------- short videos: silent slides that play on their own, one rule each
function slides(r) {
  const [a, name, rule, tip, ex, watch] = RULES[r]; const ws = WORDS.filter((w) => w.r === r), gs = GAPS.filter((g) => g.r === r), pl = PLURALS.filter((p) => p.r === r), su = SUFFIX.filter((s) => s.r === r);
  const s = []; let hook = null;
  if (ws.length) { const w = pick(ws); hook = [w.alts[0], w.w]; } else if (gs.length) { const g = pick(gs); hook = [g.s.replace("___", g.bad[0]), g.s.replace("___", g.ok)]; } else if (pl.length) { const p = pick(pl); hook = [p.bad[0], p.p]; } else if (su.length) { const x = pick(su); hook = [x.bad[0], x.ok]; }
  if (hook) { const flip = Math.random() < 0.5; const pair = flip ? [hook[1], hook[0]] : hook; s.push(`<small>Which one is right?</small><div class="big">${esc(pair[0])}</div><div class="big">${esc(pair[1])}</div>`); s.push(`<small>The right one</small><div class="big struck">${esc(hook[0])}</div><div class="big">${esc(hook[1])}</div>`); }
  s.push(`<small>${esc(AREAS[a])}</small><h2>${esc(name)}</h2><p>${esc(rule)}</p>`);
  s.push(`<small>Examples</small>${ex.slice(0, 4).map((e) => `<div class="big" style="font-size:34px">${esc(e)}</div>`).join("")}`);
  if (watch) s.push(`<small>Watch out</small><p>${esc(watch)}</p>`);
  s.push(`<small>The trick</small><p>${esc(tip)}</p>`);
  return s;
}
function videos() {
  clean(); const g = grades().areas; const order = Object.keys(RULES).sort((x, y) => (g[RULES[x][0]].g ?? 5) - (g[RULES[y][0]].g ?? 5));
  $.innerHTML = `<div class="bar"><button class="link" id="quit">Back</button></div><h2>Short videos</h2><p class="sub">Silent, a few seconds each. They play one after another: lie back and watch.</p><button class="btn neg wide" id="start">Start watching at your level</button>` + Object.entries(AREAS).map(([a, n]) => `<h3 style="margin:22px 0 0;border-bottom:2px solid #000;padding-bottom:6px">${esc(n)}</h3><div class="menu">` + Object.keys(RULES).filter((r) => RULES[r][0] === a).map((r) => `<button data-v="${r}"><b>${esc(RULES[r][1])}</b></button>`).join("") + "</div>").join("");
  $.querySelector("#quit").onclick = home; $.querySelector("#start").onclick = () => reel(order, 0);
  const all = Object.keys(RULES); $.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => reel(all, all.indexOf(b.dataset.v))));
}
function reel(list, idx) {
  clean(); const el = document.createElement("div"); el.className = "reel"; document.body.appendChild(el);
  const SEC = 4.2; let r = list[idx], sl = slides(r), k = 0, t0 = 0, acc = 0, paused = false, raf = null, y0 = null;
  const close = () => { cancelAnimationFrame(raf); el.remove(); stop = null; };
  const load = (i) => { idx = (i + list.length) % list.length; r = list[idx]; sl = slides(r); k = 0; acc = 0; t0 = performance.now(); draw(); };
  const draw = () => { el.querySelector(".slide").outerHTML = `<div class="slide">${sl[k]}</div>`; el.querySelector("#rn").textContent = `${idx + 1} of ${list.length}`; };
  el.innerHTML = `<div class="rbar"><i></i></div><div class="rtop"><span id="rn"></span><button id="rx">Close</button></div><div class="slide"></div><div class="rfoot"><button class="btn" id="rp">Practise this</button><button class="btn neg" id="rnext">Next video</button></div>`;
  const frame = (now) => { if (!paused) { const total = sl.length * SEC * 1000, e = acc + (now - t0); el.querySelector(".rbar i").style.width = Math.min(100, (e / total) * 100) + "%"; const nk = Math.min(sl.length - 1, Math.floor(e / (SEC * 1000))); if (nk !== k) { k = nk; draw(); } if (e >= total) return load(idx + 1), (raf = requestAnimationFrame(frame)); } raf = requestAnimationFrame(frame); };
  el.querySelector("#rx").onclick = (e) => { e.stopPropagation(); close(); };
  el.querySelector("#rnext").onclick = (e) => { e.stopPropagation(); load(idx + 1); };
  el.querySelector("#rp").onclick = (e) => { e.stopPropagation(); close(); train(r); };
  el.onclick = () => { paused = !paused; if (paused) acc += performance.now() - t0; else t0 = performance.now(); }; // tap to pause
  el.ontouchstart = (e) => (y0 = e.touches[0].clientY); el.ontouchend = (e) => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(dy) > 70) { load(idx + (dy < 0 ? 1 : -1)); e.preventDefault(); } };
  stop = close; t0 = performance.now(); draw(); raf = requestAnimationFrame(frame);
}

// ---------- App 2: duels by link
const code6 = () => Array.from({ length: 6 }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]).join("");
const duelUrl = (c) => location.href.split("?")[0] + "?d=" + c;
const myDuels = () => ls.get("app.duels", {});
function duelQuestions(sd) { seed(sd); const qs = DAILY_TYPES.map((t) => make(t)); unseed(); return qs; }
function duelMenu() {
  clean(); const mine = Object.entries(myDuels()).sort((a, b) => b[1].t - a[1].t).slice(0, 15);
  $.innerHTML = `<div class="bar"><button class="link" id="quit">Back</button></div><h2>Challenge a friend</h2><p class="sub">Play ten questions. Then send the link: your friend gets the same ten and sees your score first.</p><button class="btn neg wide" id="new">Start a duel</button>${mine.length ? `<h3 style="margin-top:24px">Your duels</h3><div class="menu">${mine.map(([c, d]) => `<button data-c="${c}"><b>${d.right} out of 10</b> <span class="meta">${new Date(d.t).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}${d.vs ? `, against ${esc(d.vs)}` : ""}</span></button>`).join("")}</div>` : ""}`;
  $.querySelector("#quit").onclick = home; $.querySelector("#new").onclick = () => { if (!user) return askName(); const c = code6(), sd = Math.floor(Math.random() * 2e9); enqueue("duels", { code: c, seed: sd, creator: user }); playDuel({ code: c, seed: sd, creator: user }, []); };
  $.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => openDuel(b.dataset.c)));
}
function playDuel(duel, plays) {
  clean(); const qs = duelQuestions(duel.seed); let i = 0, right = 0; const marks = [], t0 = Date.now(); const rival = plays.slice().sort((a, b) => b.right_answers - a.right_answers)[0];
  const finish = (name) => { const secs = Math.round((Date.now() - t0) / 1000), m = marks.map((x) => (x ? 1 : 0)).join(""); const all = myDuels(); all[duel.code] = { right, t: Date.now(), vs: rival ? rival.username : null }; ls.set("app.duels", all);
    dbPost("duel_plays", { code: duel.code, username: name, device: DEVICE, right_answers: right, seconds: secs, marks: m }).catch(() => enqueue("duel_plays", { code: duel.code, username: name, device: DEVICE, right_answers: right, seconds: secs, marks: m })).finally(() => openDuel(duel.code)); };
  const end = () => { if (user) return finish(user); $.innerHTML = `<h2>${right} out of 10</h2><p class="sub">Your name for the scoreboard.</p><div class="tryname"><input id="nm" maxlength="20" placeholder="Your name"><button class="btn neg" id="ok">See who won</button></div>`; const go = () => { const n = $.querySelector("#nm").value.trim(); if (!n) return; user = n; ls.set("app.user", n); enqueue("users", { name: n, device: DEVICE }); header(); finish(n); }; $.querySelector("#ok").onclick = go; $.querySelector("#nm").onkeydown = (e) => e.key === "Enter" && go(); };
  const turn = () => { if (i >= 10) return end(); const q = qs[i];
    $.innerHTML = `${i === 0 && rival ? `<h2>${esc(rival.username)} challenges you</h2><p class="sub">${esc(rival.username)} scored ${rival.right_answers} out of 10. Same ten questions. The first one is below.</p>` : ""}<div class="bar"><div class="prog"><i style="width:${i * 10}%"></i></div><span>${i + 1} of 10</span></div>${rival && i ? `<p class="meta">${esc(rival.username)}: <span class="squares" style="font-size:16px">${squares(rival.marks.slice(0, i))}</span></p>` : ""}<div id="q"></div>`;
    ask($.querySelector("#q"), q, (ok) => { record(q, ok, "duel", user); marks.push(ok); if (ok) right++; i++; setTimeout(turn, ok ? 600 : 1800); }); };
  turn();
}
async function openDuel(c) {
  clean(); $.innerHTML = `<p class="meta">Loading the duel</p>`;
  let duel, plays; try { [duel] = await dbGet("duels", `select=code,seed,creator&code=eq.${c}&limit=1`); plays = await dbGet("duel_plays", `select=username,right_answers,seconds,marks,created_at&code=eq.${c}&order=created_at.asc&limit=200`); } catch (e) { $.innerHTML = `<h2>No connection</h2><p class="sub">A duel needs the internet.</p><button class="btn" id="b">Back</button>`; $.querySelector("#b").onclick = home; return; }
  if (!duel) { $.innerHTML = `<h2>This duel does not exist</h2><button class="btn" id="b">Back</button>`; $.querySelector("#b").onclick = home; return; }
  if (!myDuels()[c]) return playDuel(duel, plays);
  const rank = plays.slice().sort((a, b) => b.right_answers - a.right_answers || a.seconds - b.seconds); const me = rank.find((r) => r.username === user), top = rank[0];
  const title = rank.length < 2 ? "Your duel is ready" : top && me && top.username === me.username ? "You are winning" : `${esc(top.username)} is winning`;
  $.innerHTML = `<h2>${title}</h2><table class="tbl">${rank.map((r, k) => `<tr><td>${k + 1}. ${r.username === user ? `<b>${esc(r.username)}</b>` : esc(r.username)} <span class="squares" style="font-size:14px;letter-spacing:1px">${squares(r.marks || "")}</span></td><td>${r.right_answers} of 10, ${r.seconds} s</td></tr>`).join("")}</table><p class="sub">${rank.length < 2 ? "Nobody else has played yet. Send the link." : "Anyone with the link joins this scoreboard."}</p><div class="fila"><button class="btn neg" id="send">Send the link</button><button class="btn" id="re">Rematch with ten new questions</button><button class="btn" id="b">Back</button></div>`;
  $.querySelector("#b").onclick = home;
  $.querySelector("#send").onclick = async () => { const text = `${user} scored ${me ? me.right_answers : "?"} out of 10 on Letters10. Can you do better? ${duelUrl(c)}`; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast("Link copied"); } } catch (e) {} };
  $.querySelector("#re").onclick = () => { const n = code6(), sd = Math.floor(Math.random() * 2e9); enqueue("duels", { code: n, seed: sd, creator: user }); playDuel({ code: n, seed: sd, creator: user }, []); };
}
// ---------- App 2: ranking of the week
async function week() {
  clean(); const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const mon = today(d);
  $.innerHTML = `<div class="bar"><button class="link" id="quit">Back</button></div><h2>Ranking of the week</h2><p class="sub">Points from each day's challenge, plus 300 for every day played. It starts again on Monday.</p><div id="rank"><p class="meta">Loading</p></div>`; $.querySelector("#quit").onclick = home;
  try { const rows = await dbGet("daily", `select=username,day,points,created_at&day=gte.${mon}&order=created_at.asc&limit=2000`); const seen = new Set(), tot = {};
    for (const r of rows) { const k = r.username + "|" + r.day; if (seen.has(k)) continue; seen.add(k); (tot[r.username] ||= { p: 0, n: 0 }); tot[r.username].p += r.points + 300; tot[r.username].n++; }
    const list = Object.entries(tot).sort((a, b) => b[1].p - a[1].p); const box = document.getElementById("rank"); if (box) box.innerHTML = list.length ? `<table class="tbl">${list.slice(0, 50).map(([n, v], k) => `<tr><td>${k + 1}. ${n === user ? `<b>${esc(n)}</b>` : esc(n)} (${v.n} day${v.n === 1 ? "" : "s"})</td><td>${v.p}</td></tr>`).join("")}</table>` : '<p class="sub">Nobody has played this week yet.</p>';
  } catch (e) { const box = document.getElementById("rank"); if (box) box.innerHTML = '<p class="meta">The ranking needs a connection.</p>'; }
}

const D = new URLSearchParams(location.search).get("d");
if (V2 && D && /^[a-z0-9]{6}$/.test(D)) { header(); openDuel(D); } else home();
flush(); loadVotes();
