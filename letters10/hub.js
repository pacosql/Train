// Letters10 — the workbench: play, rate exercise types and games, read the rules, vote on ideas and quotes, find a name.
import { esc, ls, toast, TYPES, TYPE, RULES, AREAS, WORDS, make, nextType, ask, record, grades, streak, examMistakes, today, votes, voteHTML, hookVotes, loadVotes, flush, setFocus, ruleHTML } from "./engine.js";
import { GAMES, GAME } from "./games.js";
import { IDEAS, CATS, QUOTES, cite } from "./content.js";
import { names, loadNames } from "./names.js";

const $ = document.getElementById("main");
const TABS = [["play", "Play"], ["types", "Exercises"], ["games", "Games"], ["rules", "Rules"], ["grade", "Grade"], ["ideas", "Ideas"], ["quotes", "Quotes"], ["name", "Buscar nombre"]];
let tab = ls.get("tab", "play"), stopGame = null, token = 0;
const VIEWS = { play: home, types, games, rules, grade, ideas, quotes, name: () => names($) };
function go(t) { token++; stopGame && stopGame(); stopGame = null; setFocus(null); tab = t; ls.set("tab", t); document.querySelectorAll("nav.tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === t)); VIEWS[t](); scrollTo(0, 0); }
document.querySelector("nav.tabs").innerHTML = TABS.map(([id, n]) => `<button data-t="${id}">${n}</button>`).join("");
document.querySelectorAll("nav.tabs button").forEach((b) => (b.onclick = () => go(b.dataset.t)));
const fmt = (g) => (g == null ? "—" : g.toFixed(2));

// ---------- Play
function home() {
  const g = grades(), ex = examMistakes(), days = ls.get("days", {});
  $.innerHTML = `<h2>Ten questions</h2><p class="sub">A mixed round of ten. The types you like come up more often; the ones you do not like never appear.</p>
    <div class="score"><div><small>Today</small><b>${days[today()] || 0}</b><span>answers</span></div><div><small>Your grade</small><b>${fmt(g.global)}<i> / 10</i></b><span>${g.global == null ? "Answer five in one area" : "Average of your areas"}</span></div>
    <div><small>In a two-page exam essay</small><b>${ex == null ? "—" : ex}</b><span>${ex == null ? "Not enough answers yet" : "mistakes, at today's level"}</span></div><div><small>Streak</small><b>${streak()}</b><span>days in a row</span></div></div>
    <button class="btn neg wide" id="go">Play ten</button>`;
  $.querySelector("#go").onclick = () => round();
}
function round(forced = null, n = 10, rule = null) {
  let i = 0, right = 0, last = null; const marks = []; setFocus(rule);
  const turn = () => {
    if (i >= n) return summary();
    const id = forced || nextType(last, rule ? ["choose", "rightwrong", "odd", "gap", "apostrophe", "onetwo", "plural", "suffix", "capital", "comma", "letter", "spot"] : null); last = id; const q = make(id);
    $.innerHTML = `<div class="bar"><button class="link" id="quit">Close</button><div class="prog"><i style="width:${(i / n) * 100}%"></i></div><span>${i + 1} of ${n}</span></div><p class="meta">${esc(TYPE[q.type].name)}</p><div id="q"></div><div id="after"></div>`;
    $.querySelector("#quit").onclick = () => go(tab);
    const stop = ask($.querySelector("#q"), q, (ok) => {
      record(q, ok, "play"); if (ok) right++; marks.push(ok); i++;
      const a = $.querySelector("#after"); a.innerHTML = `<button class="btn neg wide" id="nx">${i >= n ? "See the result" : "Next"}</button><p class="meta" style="margin-top:14px">Do you like this kind of question?</p>${voteHTML("type:" + q.type)}`;
      const hook = () => hookVotes(a, () => { a.querySelector(".votes").outerHTML = voteHTML("type:" + q.type); hook(); }); hook();
      a.querySelector("#nx").onclick = turn;
    });
    stopGame = stop;
  };
  const summary = () => {
    setFocus(null); const sq = marks.map((m) => (m ? "■" : "□")).join("");
    $.innerHTML = `<h2>${right} out of ${n}</h2><div class="squares">${sq}</div><p class="sub">${right === n ? "A perfect round." : right >= n * 0.7 ? "A good round." : "The rules you missed are in Rules."}</p><div class="fila"><button class="btn neg" id="again">Play again</button><button class="btn" id="share">Share the result</button><button class="btn" id="back">Back</button></div>`;
    $.querySelector("#again").onclick = () => round(forced, n, rule); $.querySelector("#back").onclick = () => go(tab);
    $.querySelector("#share").onclick = async () => { const text = `Letters10: ${right}/${n}\n${sq}\n${location.href.split("?")[0]}`; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast("Copied"); } } catch (e) {} };
  };
  turn();
}

// ---------- Exercises
function types() {
  const v = votes();
  $.innerHTML = `<h2>Exercises</h2><p class="sub">${TYPES.length} kinds of question. Try each one and say whether you like it.</p>` + TYPES.map((t) => { const x = v["type:" + t.id] || 0; return `<div class="card${x > 0 ? " like" : x < 0 ? " dislike" : ""}"><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p>${t.audio ? '<p class="meta">Audio trial. It only joins the mixed rounds if you like it.</p>' : ""}<p class="meta">Idea from: ${esc(t.from)}</p><div class="fila"><button class="btn small" data-try="${t.id}">Try three</button></div>${voteHTML("type:" + t.id)}</div>`; }).join("");
  $.querySelectorAll("[data-try]").forEach((b) => (b.onclick = () => round(b.dataset.try, 3)));
  hookVotes($, types);
}

// ---------- Games
function games() {
  const v = votes();
  $.innerHTML = `<h2>Games</h2><p class="sub">${GAMES.length} arcade games with a record to beat.</p>` + GAMES.map((g) => { const x = v["game:" + g.id] || 0; return `<div class="card${x > 0 ? " like" : x < 0 ? " dislike" : ""}"><div class="rowhead" data-play="${g.id}"><h3>${esc(g.name)}</h3><span class="meta">Record ${ls.get("rec." + g.id, 0)}</span></div><p>${esc(g.desc)}</p><div class="fila"><button class="btn small neg" data-play="${g.id}">Play</button></div>${voteHTML("game:" + g.id)}</div>`; }).join("");
  $.querySelectorAll("[data-play]").forEach((b) => (b.onclick = () => playGame(b.dataset.play)));
  hookVotes($, games);
}
function playGame(id) {
  const g = GAME[id], mine = ++token;
  $.innerHTML = `<div class="bar"><button class="link" id="quit">Close</button><b>${esc(g.name)}</b></div><div id="g"></div>`;
  $.querySelector("#quit").onclick = () => go("games");
  stopGame = g.start($.querySelector("#g"), (score) => {
    if (mine !== token) return; // the player already left this game
    stopGame = null; const rec = ls.get("rec." + id, 0), isRec = score > rec; if (isRec) ls.set("rec." + id, score);
    $.innerHTML = `<h2>${esc(g.name)}: ${score}</h2><p class="sub">${isRec ? "A new record." : `Your record is ${rec}.`}</p><div class="fila"><button class="btn neg" id="again">Play again</button><button class="btn" id="back">Back to games</button></div><p class="meta" style="margin-top:14px">Do you like this game?</p>${voteHTML("game:" + id)}`;
    $.querySelector("#again").onclick = () => playGame(id); $.querySelector("#back").onclick = () => go("games");
    const hook = () => hookVotes($, () => { $.querySelector(".votes").outerHTML = voteHTML("game:" + id); hook(); }); hook();
  });
}

// ---------- Rules
let openRule = null, areaFilter = null;
function rules() {
  const ids = Object.keys(RULES).filter((r) => !areaFilter || RULES[r][0] === areaFilter);
  $.innerHTML = `<h2>Rules</h2><p class="sub">${Object.keys(RULES).length} rules with examples and a trick for each.</p><div class="chips"><button class="chip${!areaFilter ? " on" : ""}" data-a="">All</button>${Object.entries(AREAS).map(([a, n]) => `<button class="chip${areaFilter === a ? " on" : ""}" data-a="${a}">${esc(n)}</button>`).join("")}</div>` +
    ids.map((r) => { const [a, n, rule, tip, ex, watch] = RULES[r]; const nw = WORDS.filter((w) => w.r === r); return `<div class="card"><div class="rowhead" data-r="${r}"><h3>${esc(n)}</h3><span class="meta">${esc(AREAS[a])}</span></div>${openRule === r ? `<p>${esc(rule)}</p><p><i>${esc(tip)}</i></p><p><b>Examples:</b> ${ex.map(esc).join(", ")}.</p>${watch ? `<p><b>Watch out:</b> ${esc(watch)}</p>` : ""}${nw.length ? `<p class="meta">${nw.length} words in the app, such as ${nw.slice(0, 6).map((w) => esc(w.w)).join(", ")}.</p>` : ""}<button class="btn small neg" data-pr="${r}">Practise this rule</button>` : ""}</div>`; }).join("");
  $.querySelectorAll(".chip").forEach((b) => (b.onclick = () => { areaFilter = b.dataset.a || null; rules(); }));
  $.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { openRule = openRule === b.dataset.r ? null : b.dataset.r; rules(); }));
  $.querySelectorAll("[data-pr]").forEach((b) => (b.onclick = () => round(null, 5, b.dataset.pr)));
}

// ---------- Grade
function grade() {
  const g = grades();
  $.innerHTML = `<h2>Your grade: ${fmt(g.global)}</h2><p class="sub">A grade out of ten for each area, from your last forty answers in it. The overall grade is the average of the areas with five answers or more.</p><table class="tbl">${Object.entries(AREAS).map(([a, n]) => `<tr><td>${esc(n)}${g.areas[a].n && g.areas[a].n < 5 ? " (provisional)" : ""}</td><td>${fmt(g.areas[a].g)}</td></tr>`).join("")}</table>`;
}

// ---------- Ideas
let ideaCat = null, openIdea = null;
function ideas() {
  const v = votes(); const list = IDEAS.filter((i) => !ideaCat || i.cat === ideaCat).sort((a, b) => b.pt - a.pt);
  $.innerHTML = `<h2>Ideas</h2><p class="sub">${IDEAS.length} ideas for the English market, ranked by potential before launch. The ranking is a judgement, not a measurement.</p><div class="chips"><button class="chip${!ideaCat ? " on" : ""}" data-c="">All</button>${Object.entries(CATS).map(([c, n]) => `<button class="chip${ideaCat === c ? " on" : ""}" data-c="${c}">${n}</button>`).join("")}</div>` +
    list.map((i) => { const x = v["idea:" + i.id] || 0; return `<div class="card${x > 0 ? " like" : x < 0 ? " dislike" : ""}"><div class="rowhead" data-i="${i.id}"><h3>${esc(i.t)}</h3><b class="pts">${i.pt}</b></div><p class="meta">${CATS[i.cat]}</p><p>${esc(i.d)}</p>${openIdea === i.id ? `<ol class="steps">${i.s.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}${voteHTML("idea:" + i.id)}</div>`; }).join("");
  $.querySelectorAll(".chip").forEach((b) => (b.onclick = () => { ideaCat = b.dataset.c || null; ideas(); }));
  $.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { openIdea = openIdea === b.dataset.i ? null : b.dataset.i; ideas(); }));
  hookVotes($, ideas);
}

// ---------- Quotes
let qf = "pend";
function quotes() {
  const v = votes(); const val = (q) => v["quote:" + q.id] || 0;
  const groups = { pend: QUOTES.filter((q) => !val(q)), like: QUOTES.filter((q) => val(q) > 0), no: QUOTES.filter((q) => val(q) < 0) }; const labels = { pend: "To rate", like: "Liked", no: "Not for me" };
  $.innerHTML = `<h2>Quotes</h2><p class="sub">${QUOTES.length} quotes about words, reading and spelling, each with its source. The ones you like become the quote of the day.</p><div class="chips">${Object.keys(groups).map((k) => `<button class="chip${qf === k ? " on" : ""}" data-f="${k}">${labels[k]} ${groups[k].length}</button>`).join("")}</div>` +
    (groups[qf].map((q) => `<div class="card"><blockquote>“${esc(q.q)}”</blockquote>${cite(q)}${voteHTML("quote:" + q.id)}</div>`).join("") || '<p class="sub">Nothing here yet.</p>');
  $.querySelectorAll(".chip").forEach((b) => (b.onclick = () => { qf = b.dataset.f; quotes(); }));
  hookVotes($, quotes);
}

go(VIEWS[tab] ? tab : "play");
flush();
Promise.all([loadVotes(), loadNames()]).then(() => { if (["types", "games", "ideas", "quotes", "name"].includes(tab) && !document.querySelector("#q, #g")) VIEWS[tab](); });
