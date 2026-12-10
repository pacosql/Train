// Letters10 — arcade games. Each game: start(el, end) → returns a cleanup function; end(score) finishes it.
import { esc, item, duo, sorter, GEN, rnd, pick, shuffle, WORDS, setLevel } from "./engine.js";
import { GAPS } from "./data.js";

const hearts = (n) => "●".repeat(Math.max(0, n)) + "○".repeat(Math.max(0, 3 - n));
function shell(el, extra = "") { el.innerHTML = `<div class="hud"><span id="g-l"></span><span id="g-s">0</span><span id="g-t"></span></div><div class="fuse"><i id="g-f"></i></div><div id="g-a" class="arena">${extra}</div>`; return { a: el.querySelector("#g-a"), set(k, v) { el.querySelector("#g-" + k).textContent = v; }, fuse(sec) { const f = el.querySelector("#g-f"); f.style.transition = "none"; f.style.width = "100%"; void f.offsetWidth; f.style.transition = `width ${sec}s linear`; f.style.width = "0%"; } }; }
const flash = (el, ok) => { el.classList.remove("hit", "miss"); void el.offsetWidth; el.classList.add(ok ? "hit" : "miss"); };

// A generic "answer before the fuse burns" loop used by several games.
function loop(el, end, { lives = 3, time = () => 5, next, render, score = (s) => s + 1, total = 0, onWrong }) {
  const ui = shell(el); let s = 0, l = lives, t = null, cur = null, n = 0, dead = false, left = total, clock = null;
  const draw = () => { ui.set("l", lives === Infinity ? "" : hearts(l)); ui.set("s", s); };
  const over = () => { dead = true; clearTimeout(t); clearInterval(clock); end(s); };
  const answer = (ok) => { if (dead) return; clearTimeout(t); flash(ui.a, ok); if (ok) s = score(s, n); else { l--; onWrong && onWrong(cur); } draw(); if (l <= 0) return setTimeout(over, 350); n++; setTimeout(step, ok ? 120 : 600); };
  function step() { if (dead) return; cur = next(n); render(ui.a, cur, answer); if (!total) { const sec = time(n); ui.fuse(sec); t = setTimeout(() => answer(false), sec * 1000); } }
  if (total) { ui.fuse(total); ui.set("t", total + " s"); clock = setInterval(() => { left--; ui.set("t", left + " s"); if (left <= 0) over(); }, 1000); }
  draw(); step();
  return () => { dead = true; clearTimeout(t); clearInterval(clock); };
}
const two = (a, labels, cb) => { a.querySelectorAll("button").forEach((b, i) => (b.onclick = () => cb(i))); };
const renderItem = (a, it, answer) => { a.innerHTML = `<div class="word">${esc(it.shown)}</div><div class="ops c2"><button class="op">Right</button><button class="op">Wrong</button></div>`; two(a, 0, (i) => answer((i === 0) === it.good)); };
const renderDuo = (a, d, answer) => { a.innerHTML = `<div class="ops c2 big tall"><button class="op">${esc(d.a)}</button><button class="op">${esc(d.b)}</button></div>`; two(a, 0, (i) => answer(i === d.ok)); };

export const GAMES = [
  { id: "survival", name: "Survival", desc: "Right or wrong, faster and faster. Three lives.", from: "Arcade classics",
    start: (el, end) => loop(el, end, { time: (n) => Math.max(1.4, 5 - n * 0.15), next: (n) => item(n < 6 ? 1 : n < 14 ? 2 : 3), render: renderItem }) },
  { id: "sudden", name: "Sudden death", desc: "Two spellings. One mistake and it is over.", from: "Penalty shoot-outs",
    start: (el, end) => loop(el, end, { lives: 1, time: (n) => Math.max(1.8, 4.5 - n * 0.1), next: (n) => duo(n < 5 ? 1 : n < 12 ? 2 : 3), render: renderDuo }) },
  { id: "sixty", name: "Sixty seconds", desc: "As many as you can in a minute. Streaks multiply your points.", from: "Quiz shows",
    start(el, end) { let combo = 0; return loop(el, end, { lives: Infinity, total: 60, next: () => duo(3), render: renderDuo, score: (s) => { combo++; return s + (combo >= 6 ? 3 : combo >= 3 ? 2 : 1); }, onWrong: () => (combo = 0) }); } },
  { id: "baskets", name: "Two baskets", desc: "ie or ei? -able or -ible? Drop each word into the right basket.", from: "Sorting games",
    start: (el, end) => loop(el, end, { time: (n) => Math.max(1.8, 5 - n * 0.12), next: () => sorter(), render: (a, q, answer) => { a.innerHTML = `<div class="word fall">${esc(q.show)}</div><div class="ops c2 big"><button class="op">${q.bins[0]}</button><button class="op">${q.bins[1]}</button></div>`; two(a, 0, (i) => answer(i === q.ok)); } }) },
  { id: "bomb", name: "Cut the wire", desc: "Four words, one misspelled. Cut it before the fuse burns out.", from: "Action films",
    start: (el, end) => loop(el, end, { lives: 1, time: (n) => Math.max(3, 9 - n * 0.4), next: () => GEN.odd(), render: (a, q, answer) => { a.innerHTML = `<div class="ops c2 big">${q.ops.map((o) => `<button class="op">${esc(o)}</button>`).join("")}</div>`; two(a, 0, (i) => answer(i === q.ok)); } }) },
  { id: "tower", name: "The tower", desc: "Each right answer adds a floor. Each mistake knocks three down. Forty-five seconds.", from: "Stacking games",
    start(el, end) { let h = 0; const stop = loop(el, (s) => end(h), { lives: Infinity, total: 45, next: () => item(3), render: (a, it, answer) => { a.innerHTML = `<div class="tower">${"<i></i>".repeat(Math.min(h, 30))}</div><p class="note">${h} floors</p><div class="word">${esc(it.shown)}</div><div class="ops c2"><button class="op">Right</button><button class="op">Wrong</button></div>`; two(a, 0, (i) => { const ok = (i === 0) === it.good; h = ok ? h + 1 : Math.max(0, h - 3); answer(ok); }); }, score: () => h }); return stop; } },
  { id: "ladder", name: "The ladder", desc: "Eight rungs, each worth double. Bank your points or risk them.", from: "Quiz shows",
    start(el, end) {
      const pts = [10, 20, 40, 80, 150, 300, 600, 1000]; let rung = 0, dead = false; const ui = shell(el); ui.set("l", "");
      const step = () => { if (dead) return; ui.set("s", rung ? pts[rung - 1] : 0); ui.set("t", `Rung ${rung + 1} of 8`); setLevel(rung < 3 ? 1 : rung < 6 ? 2 : 0); const q = rung < 6 ? GEN.choose() : GEN.odd(); setLevel(0);
        ui.a.innerHTML = `<p class="note">For ${pts[rung]} points${rung >= 4 ? ". Rung 4 is safe: you keep 80 if you fall." : ""}</p><div class="ops big">${q.ops.map((o) => `<button class="op">${esc(o)}</button>`).join("")}</div>${rung ? `<button class="btn wide" id="bank">Bank ${pts[rung - 1]} points and stop</button>` : ""}`;
        ui.a.querySelectorAll(".op").forEach((b, i) => (b.onclick = () => { if (i === q.ok) { rung++; flash(ui.a, true); if (rung === 8) { dead = true; return end(1000); } setTimeout(step, 250); } else { dead = true; flash(ui.a, false); setTimeout(() => end(rung >= 4 ? 80 : 0), 500); } }));
        const bank = ui.a.querySelector("#bank"); if (bank) bank.onclick = () => { dead = true; end(pts[rung - 1]); }; };
      step(); return () => (dead = true);
    } },
  { id: "race", name: "Race the Typo", desc: "First to twelve wins. The Typo never stops walking.", from: "Racing games",
    start(el, end) {
      const ui = shell(el); let me = 0, it = 0, dead = false, d = null; ui.set("l", "");
      const draw = () => { ui.set("s", `${me} to ${it}`); ui.a.querySelector(".track").innerHTML = `<div><small>You</small><i style="width:${me / 12 * 100}%"></i></div><div><small>The Typo</small><i class="h" style="width:${it / 12 * 100}%"></i></div>`; };
      const fin = () => { dead = true; clearInterval(tm); end(me >= 12 ? 12 - it + 1 : 0); };
      ui.a.innerHTML = `<div class="track"></div><div id="q"></div>`;
      const step = () => { d = duo(me < 4 ? 1 : me < 8 ? 2 : 3); renderDuo(ui.a.querySelector("#q"), d, (ok) => { if (dead) return; if (ok) me++; else it++; draw(); if (me >= 12 || it >= 12) return fin(); step(); }); };
      const tm = setInterval(() => { if (dead) return; it++; draw(); if (it >= 12) fin(); }, 2300);
      draw(); step(); return () => { dead = true; clearInterval(tm); };
    } },
  { id: "rain", name: "Word rain", desc: "Words fall. Tap the misspelled ones before they land, and leave the good ones alone.", from: "Arcade classics",
    start(el, end) {
      const ui = shell(el, ""); ui.a.classList.add("sky"); let s = 0, l = 3, dead = false, n = 0, to = null; const draw = () => { ui.set("l", hearts(l)); ui.set("s", s); };
      const lose = () => { l--; draw(); flash(ui.a, false); if (l <= 0 && !dead) { dead = true; clearTimeout(to); setTimeout(() => end(s), 300); } };
      const drop = () => { if (dead) return; const it = item(n < 8 ? 1 : n < 20 ? 2 : 3); const b = document.createElement("button"); b.className = "drop"; b.textContent = it.shown; const dur = Math.max(3.2, 7 - n * 0.1); b.style.left = 4 + rnd(56) + "%"; b.style.animationDuration = dur + "s"; ui.a.appendChild(b);
        b.onclick = () => { if (dead || b.dataset.x) return; b.dataset.x = 1; if (it.good) { b.classList.add("bad"); lose(); } else { s++; draw(); b.classList.add("pop"); } setTimeout(() => b.remove(), 250); };
        b.onanimationend = (e) => { if (e.animationName !== "drop" || b.dataset.x) return; b.remove(); if (!it.good) lose(); };
        n++; to = setTimeout(drop, Math.max(700, 1700 - n * 30)); };
      draw(); drop(); return () => { dead = true; clearTimeout(to); };
    } },
  { id: "swipe", name: "Swipe", desc: "Swipe right if it is spelled correctly, left if it is not. Thirty seconds.", from: "Dating apps",
    start(el, end) {
      const stop = loop(el, end, { lives: Infinity, total: 30, next: () => item(3), render: (a, it, answer) => {
        a.innerHTML = `<div class="card"><div class="word">${esc(it.shown)}</div></div><div class="ops c2"><button class="op">Wrong</button><button class="op">Right</button></div>`; two(a, 0, (i) => answer((i === 1) === it.good));
        const c = a.querySelector(".card"); let x0 = null, dx = 0;
        c.onpointerdown = (e) => { x0 = e.clientX; c.setPointerCapture(e.pointerId); };
        c.onpointermove = (e) => { if (x0 == null) return; dx = e.clientX - x0; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; };
        c.onpointerup = () => { if (x0 == null) return; x0 = null; if (Math.abs(dx) > 60) answer((dx > 0) === it.good); else c.style.transform = ""; };
      }, score: (s) => s + 1 });
      return stop;
    } },
  { id: "boss", name: "The boss", desc: "Six words, some misspelled. Every one you find hits the boss. Three hearts.", from: "Video game bosses",
    start(el, end) {
      const ui = shell(el); let hp = 12, l = 3, s = 0, dead = false;
      const draw = () => { ui.set("l", hearts(l)); ui.set("s", s); ui.set("t", "Boss " + "■".repeat(hp) + "□".repeat(12 - hp)); };
      const wave = () => { if (dead) return; const ws = shuffle(WORDS).slice(0, 6); const k = 2 + rnd(2); const bad = new Set(shuffle([0, 1, 2, 3, 4, 5]).slice(0, k)); let leftBad = k;
        ui.a.innerHTML = `<div class="grid g2">${ws.map((w, i) => `<button class="cell">${esc(bad.has(i) ? pick(w.alts) : w.w)}</button>`).join("")}</div>`;
        ui.a.querySelectorAll(".cell").forEach((b, i) => (b.onclick = () => { if (dead || b.disabled) return; b.disabled = true; if (bad.has(i)) { b.classList.add("ok"); hp--; s++; leftBad--; } else { b.classList.add("bad"); l--; } draw(); if (hp <= 0 || l <= 0) { dead = true; return setTimeout(() => end(s + (hp <= 0 ? l * 5 : 0)), 400); } if (!leftBad) setTimeout(wave, 350); })); };
      draw(); wave(); return () => (dead = true);
    } },
  { id: "tictactoe", name: "Three in a row", desc: "Answer correctly to place your mark. Get it wrong and the Typo plays instead.", from: "Board games",
    start(el, end) {
      const ui = shell(el); ui.set("l", "You are X"); const b = Array(9).fill(""); let dead = false; const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      const win = (m) => L.some((l) => l.every((i) => b[i] === m)); const free = () => b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      const bot = () => { const f = free(); if (!f.length) return; const try1 = (m) => f.find((i) => { b[i] = m; const w = win(m); b[i] = ""; return w; }); const i = try1("O") ?? try1("X") ?? (b[4] ? pick(f) : 4); b[i] = "O"; };
      const check = () => { if (win("X")) return fin(3); if (win("O")) return fin(0); if (!free().length) return fin(1); return false; };
      const fin = (s) => { dead = true; board(); setTimeout(() => end(s), 600); return true; };
      const board = (ask) => { ui.a.innerHTML = `<div class="ttt">${b.map((v, i) => `<button data-i="${i}" ${v || ask ? "disabled" : ""}>${v}</button>`).join("")}</div><div id="q">${ask ? "" : '<p class="note">Choose a square.</p>'}</div>`; ui.a.querySelectorAll(".ttt button").forEach((x) => (x.onclick = () => turn(+x.dataset.i))); };
      const turn = (i) => { if (dead) return; board(true); const d = duo(3); renderDuo(ui.a.querySelector("#q"), d, (ok) => { if (ok) b[i] = "X"; if (check()) return; bot(); if (check()) return; board(); }); };
      board(); return () => (dead = true);
    } },
  { id: "theirs", name: "Their, there, they're", desc: "Sentences with a gap, against the clock. Three lives.", from: "The internet's favourite mistake",
    start: (el, end) => loop(el, end, { time: (n) => Math.max(2.5, 7 - n * 0.2), next: () => { const g = pick(GAPS.filter((x) => x.r.startsWith("hom"))); const o = shuffle([g.ok, ...g.bad]); return { g, o }; }, render: (a, q, answer) => { a.innerHTML = `<p class="sentence">${esc(q.g.s).replace("___", '<span class="gap"></span>')}</p><div class="ops c${q.o.length} big">${q.o.map((x) => `<button class="op">${esc(x)}</button>`).join("")}</div>`; two(a, 0, (i) => answer(q.o[i] === q.g.ok)); } }) },
  { id: "spotone", name: "Find the one", desc: "Nine words, exactly one misspelled. Find as many as you can in forty seconds.", from: "Hidden-object games",
    start: (el, end) => loop(el, end, { lives: Infinity, total: 40, next: () => { const ws = shuffle(WORDS).slice(0, 9); const k = rnd(9); return { ws, k, bad: pick(ws[k].alts) }; }, render: (a, q, answer) => { a.innerHTML = `<div class="grid">${q.ws.map((w, i) => `<button class="cell">${esc(i === q.k ? q.bad : w.w)}</button>`).join("")}</div>`; two(a, 0, (i) => answer(i === q.k)); } }) },
  { id: "perfect", name: "Perfect ten", desc: "Ten in a row with no mistakes. Your score is the time you have left.", from: "Speed runs",
    start(el, end) { const ui = shell(el); let n = 0, left = 40, dead = false; ui.set("l", ""); ui.fuse(40); const tm = setInterval(() => { left--; ui.set("t", left + " s"); if (left <= 0) fin(0); }, 1000); const fin = (s) => { if (dead) return; dead = true; clearInterval(tm); end(s); };
      const step = () => { ui.set("s", `${n} of 10`); renderDuo(ui.a, duo(n < 4 ? 2 : 3), (ok) => { if (dead) return; if (!ok) { flash(ui.a, false); return setTimeout(() => fin(0), 400); } n++; if (n === 10) return fin(left); step(); }); };
      step(); return () => { dead = true; clearInterval(tm); }; } },
  { id: "doubleup", name: "Double or nothing", desc: "Every right answer doubles your points. Bank them whenever you like; one mistake loses what is not banked.", from: "Game shows",
    start(el, end) { const ui = shell(el); let pot = 0, bank = 0, turns = 12, dead = false; ui.set("l", "");
      const step = () => { if (dead) return; if (turns <= 0) { dead = true; return end(bank + pot); } ui.set("s", bank); ui.set("t", `${turns} left`); const d = duo(pot >= 80 ? 3 : 2);
        ui.a.innerHTML = `<p class="note">At stake: ${pot}. Banked: ${bank}.</p><div id="q"></div>${pot ? `<button class="btn wide" id="bank">Bank ${pot} points</button>` : ""}`;
        renderDuo(ui.a.querySelector("#q"), d, (ok) => { if (dead) return; turns--; if (ok) { pot = pot ? pot * 2 : 10; flash(ui.a, true); } else { pot = 0; flash(ui.a, false); } setTimeout(step, ok ? 150 : 500); });
        const b = ui.a.querySelector("#bank"); if (b) b.onclick = () => { bank += pot; pot = 0; step(); }; };
      step(); return () => (dead = true); } },
];
export const GAME = Object.fromEntries(GAMES.map((g) => [g.id, g]));
