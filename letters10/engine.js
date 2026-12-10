// Letters10 — shared engine: storage, sync, question generators and renderer.
import { AREAS, RULES, WORDS, GAPS, SIGNS, BOTH, UKUS, COMMAS, SAME, PLURALS, SUFFIX, CAPS, SILENT, MEANING, MESSAGES, ARGUE, TRIPLE, TRICKS, SHORT, PAST, TRUEFALSE, DEFINE } from "./data.js";
export { AREAS, RULES, WORDS };

export const CFG = window.LETTERS10_CONFIG;
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const ls = {
  get(k, d) { try { const v = localStorage.getItem("l10." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("l10." + k, JSON.stringify(v)); } catch (e) {} },
};
export function toast(t) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
  el.textContent = t; el.className = "on"; clearTimeout(toast.t); toast.t = setTimeout(() => (el.className = ""), 2200);
}

// ---------- random (can be seeded so that everyone gets the same daily challenge)
let rand = Math.random;
export function seed(n) { let a = n >>> 0; rand = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function unseed() { rand = Math.random; }
export const rnd = (n) => Math.floor(rand() * n);
export const pick = (a) => a[rnd(a.length)];
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- device, queue and Supabase
export let DEVICE = ls.get("dev", null);
if (!DEVICE) { DEVICE = Math.random().toString(36).slice(2, 10); ls.set("dev", DEVICE); }
export const TEST_DEVICES = new Set(["claude00"]);
const H = { apikey: CFG.anonKey, Authorization: `Bearer ${CFG.anonKey}`, "Content-Type": "application/json" };
export const T = (n) => `${CFG.url}/rest/v1/${CFG.tablePrefix}${n}`;
export async function dbGet(table, query) { const r = await fetch(`${T(table)}?${query}`, { headers: H }); if (!r.ok) throw new Error(r.status); return r.json(); }
export async function dbPost(table, row) { const r = await fetch(T(table), { method: "POST", headers: { ...H, Prefer: "return=representation" }, body: JSON.stringify(row) }); if (!r.ok) throw new Error(r.status); return r.json(); }
export function enqueue(table, row) { const q = ls.get("queue", []); q.push({ table, row }); ls.set("queue", q.slice(-500)); flush(); }
let flushing = false;
export async function flush() {
  if (flushing) return; flushing = true;
  try {
    let q = ls.get("queue", []);
    while (q.length) {
      const { table, row } = q[0];
      const r = await fetch(T(table), { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(row) });
      if (!r.ok && r.status !== 400 && r.status !== 409) break; // keep it for later, unless the row itself is bad
      q = ls.get("queue", []).slice(1); ls.set("queue", q);
    }
  } catch (e) {} finally { flushing = false; }
}
addEventListener("online", flush);

// ---------- votes (types, games, ideas, quotes and names share one table)
export const votes = () => ls.get("votes", {});
export function vote(id, value) { const v = votes(); v[id] = value; ls.set("votes", v); enqueue("votes", { device: DEVICE, item: id, value }); }
export async function loadVotes() {
  try {
    const rows = await dbGet("votes", "select=device,item,value,created_at&order=created_at.desc&limit=3000");
    const last = {};
    for (const r of rows) if (!TEST_DEVICES.has(r.device) && !(r.item in last)) last[r.item] = r.value;
    const pending = new Set(ls.get("queue", []).filter((q) => q.table === "votes").map((q) => q.row.item));
    const v = votes(); for (const k in last) if (!pending.has(k)) v[k] = last[k];
    ls.set("votes", v); return true;
  } catch (e) { return false; }
}
export function voteHTML(id) {
  const v = votes()[id] || 0;
  return `<div class="votes" data-vote="${esc(id)}"><button class="vt${v > 0 ? " on" : ""}" data-v="3">I like it</button><button class="vt${v < 0 ? " on" : ""}" data-v="-1">Not for me</button>${v > 0 ? `<span class="stars">${[1, 2, 3, 4, 5].map((n) => `<button class="${n <= v ? "on" : ""}" data-v="${n}" aria-label="${n} of 5">${n <= v ? "★" : "☆"}</button>`).join("")}</span>` : ""}</div>`;
}
export function hookVotes(root, after) {
  root.querySelectorAll("[data-vote] button").forEach((b) => (b.onclick = (e) => {
    e.stopPropagation();
    const id = b.closest("[data-vote]").dataset.vote, val = +b.dataset.v, cur = votes()[id] || 0;
    vote(id, (b.classList.contains("vt") && ((val > 0 && cur > 0) || (val < 0 && cur < 0))) ? 0 : val);
    after && after(id);
  }));
}

// ---------- answers, history and grade
export function record(q, ok, mode, user = null) {
  const area = q.rule && RULES[q.rule] ? RULES[q.rule][0] : null;
  const h = ls.get("hist", []); h.push({ a: area, r: q.rule || null, ok: ok ? 1 : 0, t: Date.now(), y: q.type }); ls.set("hist", h.slice(-800));
  if (q.word) { let m = ls.get("miss", []).filter((w) => w !== q.word); if (!ok) m.push(q.word); ls.set("miss", m.slice(-60)); }
  const days = ls.get("days", {}); const d = today(); days[d] = (days[d] || 0) + 1; ls.set("days", days);
  enqueue("answers", { device: DEVICE, username: user, type: q.type, area, rule: q.rule || null, ok: !!ok, mode });
}
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function grades(hist = ls.get("hist", [])) {
  const out = {}; let sum = 0, n = 0;
  for (const a in AREAS) {
    const rows = hist.filter((x) => x.a === a).slice(-40);
    const g = rows.length ? (10 * rows.filter((x) => x.ok).length) / rows.length : null;
    out[a] = { g, n: rows.length }; if (rows.length >= 5) { sum += g; n++; }
  }
  return { areas: out, global: n ? sum / n : null };
}
export function streak() {
  const days = ls.get("days", {}); let n = 0; const d = new Date();
  if (!days[today(d)]) d.setDate(d.getDate() - 1);
  while (days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
// Mistakes you would make in a two-page exam essay (about 600 words): one word in six is a word you could get wrong.
export function examMistakes(hist = ls.get("hist", [])) { const rows = hist.slice(-100); if (rows.length < 10) return null; return Math.round((1 - rows.filter((x) => x.ok).length / rows.length) * 6 * 600 / 100); }

// ---------- question generators
const byRule = {}; for (const w of WORDS) (byRule[w.r] ||= []).push(w);
const byWord = new Map(WORDS.map((w) => [w.w.toLowerCase(), w]));
let level = 0; // 0 = any, otherwise max difficulty
export const setLevel = (n) => (level = n);
let focus = null; // a rule id or area id to practise
export const setFocus = (f) => (focus = f);
const inFocus = (r) => !focus || r === focus || (RULES[r] && RULES[r][0] === focus);
function word(f = () => true) {
  const pool = WORDS.filter((w) => inFocus(w.r) && (!level || w.d <= level) && f(w));
  return pick(pool.length ? pool : WORDS.filter(f));
}
const pool = (list, r = (x) => x.r) => { const p = list.filter((x) => inFocus(r(x))); return p.length ? p : list; };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const says = (w) => `The right spelling is “${w}”.`;
const ops = (type, rule, prompt, list, right, extra = {}) => { const o = shuffle(list); return { type, rule, kind: "ops", prompt, ops: o, ok: o.indexOf(right), ...extra }; };
function fill(g, w) { return g.s.replace("___", w); }
function sentenceTokens(g, w) { // the filled gap stays one token, even if it has a space
  const [a, b] = g.s.split("___"); const t = [...a.trim().split(" ").filter(Boolean)]; const i = t.length; t.push(w); const rest = b.trim();
  if (rest) { if (/^[.,!?;:]/.test(rest)) { const parts = rest.split(" "); t[i] += parts[0]; t.push(...parts.slice(1)); } else t.push(...rest.split(" ")); }
  return { tokens: t.filter(Boolean), i };
}
const ENDS = [["ible", "able"], ["ance", "ence"], ["ant", "ent"], ["tion", "sion"], ["ary", "ery", "ory"], ["er", "or", "ar"]];

export const GEN = {
  choose() { const w = word(); const list = [w.w, ...shuffle(w.alts).slice(0, 2)]; return ops("choose", w.r, "Which one is spelled correctly?", list, w.w, { word: w.w, why: says(w.w), big: true }); },
  rightwrong() { const w = word(); const good = rnd(2) === 0; const shown = good ? w.w : pick(w.alts); return { type: "rightwrong", rule: w.r, kind: "ops", prompt: "Right or wrong?", show: shown, ops: ["Right", "Wrong"], ok: good ? 0 : 1, cols: 2, word: w.w, why: says(w.w) }; },
  odd() { const bad = word(); const others = []; while (others.length < 3) { const w = word((x) => x.w !== bad.w); if (!others.includes(w.w)) others.push(w.w); } const wrong = pick(bad.alts); return ops("odd", bad.r, "One of these words is misspelled. Which one?", [wrong, ...others], wrong, { word: bad.w, why: says(bad.w), cols: 2, big: true }); },
  gap(f = (g) => g.r.startsWith("hom"), type = "gap", prompt = "Choose the word that fits.") { const g = pick(pool(GAPS.filter(f))); return ops(type, g.r, prompt, [g.ok, ...g.bad], g.ok, { sentence: esc(g.s).replace("___", '<span class="gap"></span>'), why: `“${fill(g, g.ok)}”` }); },
  apostrophe() { return GEN.gap((g) => g.r.startsWith("apo"), "apostrophe", "Where does the apostrophe go, if anywhere?"); },
  onetwo() { return GEN.gap((g) => g.r.startsWith("one"), "onetwo", "One word or two?"); },
  spot() {
    const g = pick(pool(GAPS)); const clean = rnd(5) === 0; const { tokens, i } = sentenceTokens(g, clean ? g.ok : pick(g.bad));
    return { type: "spot", rule: g.r, kind: "tap", prompt: "Tap the mistake. If the sentence is fine, say so.", tokens, bad: clean ? -1 : i, none: "No mistake", why: clean ? "The sentence is correct." : `It should be “${fill(g, g.ok)}”` };
  },
  sign() { const s = pick(pool(SIGNS)); const tokens = s.t.split(" "); return { type: "sign", rule: s.r, kind: "tap", look: "sign", prompt: "This sign has a mistake. Tap it.", tokens, bad: tokens.findIndex((t) => t.replace(/[.,!?:]/g, "") === s.bad), why: `It should say ${s.ok}.` }; },
  message() { const m = pick(pool(MESSAGES, (x) => x[4])); const tokens = m[1].split(" "); return { type: "message", rule: m[4] || null, kind: "tap", look: "msg", from: m[0], prompt: "Is there a mistake in this message? Tap it, or say it is fine.", tokens, bad: m[2] ? tokens.findIndex((t) => t.replace(/[.,!?:]/g, "") === m[2]) : -1, none: "It is fine", why: m[2] ? `It should be “${m[3]}”.` : "The message is correct." }; },
  why() { const w = word(); const others = shuffle(Object.keys(RULES).filter((r) => RULES[r][0] !== RULES[w.r][0])).slice(0, 2); return ops("why", w.r, "Which rule explains this spelling?", [w.r, ...others].map((r) => RULES[r][1]), RULES[w.r][1], { show: w.w, word: w.w }); },
  both() { const b = pick(BOTH); return { type: "both", rule: null, kind: "ops", prompt: "Which is correct?", ops: [b[0], b[1], "Both are correct"], ok: b[2], why: b[3], big: true }; },
  ukus() { const p = pick(UKUS); const uk = rnd(2) === 0; return ops("ukus", null, uk ? "Which is the British spelling?" : "Which is the American spelling?", p, uk ? p[0] : p[1], { cols: 2, big: true, why: `British: ${p[0]}. American: ${p[1]}. Both are correct in their own country.` }); },
  comma() { const c = pick(pool(COMMAS)); return ops("comma", c.r, "Which sentence is right?", c.ops, c.ops[0], { note: c.q, why: c.why, long: true }); },
  same() { const s = pick(SAME); return { type: "same", rule: null, kind: "ops", prompt: "Do both say the same thing, and are both correct?", pair: [s[0], s[1]], ops: ["Yes", "No"], ok: s[2] ? 0 : 1, cols: 2, why: s[3] }; },
  autocorrect() { const g = pick(pool(GAPS.filter((x) => /^(hom|one)/.test(x.r)))); const typedRight = rnd(2) === 0; const typed = typedRight ? g.ok : pick(g.bad); const sug = typedRight ? pick(g.bad) : g.ok; return { type: "autocorrect", rule: g.r, kind: "ops", prompt: `Autocorrect wants to change the underlined word to “${sug}”.`, sentence: esc(g.s).replace("___", `<u>${esc(typed)}</u>`), ops: ["Accept the change", "Ignore it"], ok: typedRight ? 1 : 0, cols: 2, why: `“${fill(g, g.ok)}”` }; },
  plural() { const p = pick(pool(PLURALS)); return ops("plural", p.r, "What is the plural?", [p.p, ...p.bad], p.p, { show: p.s, why: `One ${p.s}, two ${p.p}.`, big: true }); },
  suffix() { const s = pick(pool(SUFFIX)); return ops("suffix", s.r, "Add the ending.", [s.ok, ...s.bad], s.ok, { show: `${s.b} + ${s.e}`, word: s.ok, why: `${s.b} + ${s.e} = ${s.ok}.`, big: true }); },
  capital() { const c = pick(pool(CAPS, (x) => x[2])); return ops("capital", c[2], "Which one uses capital letters correctly?", [c[0], c[1]], c[0], { why: c[3], long: true }); },
  silent() { const s = pick(SILENT); const rule = "aeiou".includes(s[0][s[1]]) ? "sil.other" : s[0][s[1]] === "b" ? "sil.b" : "kw".includes(s[0][s[1]].toLowerCase()) && s[1] === 0 ? "sil.kw" : "sil.other"; return { type: "silent", rule, kind: "tap", look: "letters", prompt: "One consonant in this word is silent. Tap it.", tokens: s[0].split(""), bad: s[1], why: `The ${s[0][s[1]]} in “${s[0]}” is silent.` }; },
  letter() {
    for (let n = 0; n < 200; n++) {
      const w = word(); const set = ENDS.find((e) => e.some((x) => w.w.endsWith(x))); const ie = /ie|ei/.exec(w.w);
      if (RULES[w.r][0] === "ie" && ie) return ops("letter", w.r, "Fill in the missing letters.", ["ie", "ei"], ie[0], { show: w.w.slice(0, ie.index) + "__" + w.w.slice(ie.index + 2), word: w.w, why: says(w.w), cols: 2, big: true, fixed: true });
      if (RULES[w.r][0] === "end" && set && ["end.able", "end.ance", "end.tion", "end.ary", "end.er"].includes(w.r)) { const e = set.find((x) => w.w.endsWith(x)); return ops("letter", w.r, "Fill in the missing letters.", set.map((x) => "-" + x), "-" + e, { show: w.w.slice(0, -e.length) + "_".repeat(e.length), word: w.w, why: says(w.w), cols: set.length, big: true, fixed: true }); }
    }
    return GEN.choose();
  },
  triple() { const t = pick(pool(TRIPLE, (x) => x[3])); return ops("triple", t[3], "Only one of these sentences is perfect. Which?", t.slice(0, 3), t[0], { long: true, why: `“${t[0]}”` }); },
  series() { const mk = (bad) => { const ws = []; while (ws.length < 3) { const w = word(); if (!ws.find((x) => x.w === w.w)) ws.push(w); } const k = bad ? rnd(3) : -1; return { text: ws.map((w, i) => (i === k ? pick(w.alts) : w.w)).join(", "), ws, k }; }; const good = mk(false), a = mk(true), b = mk(true); return ops("series", good.ws[0].r, "Which list has no mistakes?", [good.text, a.text, b.text], good.text, { long: true, why: `Misspelled in the others: ${[a, b].map((s) => "“" + s.ws[s.k].w + "”").join(" and ")}.` }); },
  grid() { const n = 2 + rnd(3); const ws = []; while (ws.length < 9) { const w = word(); if (!ws.find((x) => x.w === w.w)) ws.push(w); } const badIdx = new Set(shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n)); return { type: "grid", rule: ws[[...badIdx][0]].r, kind: "multi", prompt: `Tap the ${n} misspelled words.`, items: ws.map((w, i) => ({ t: badIdx.has(i) ? pick(w.alts) : w.w, bad: badIdx.has(i), w: w.w })), why: "" }; },
  meaning() { const m = pick(MEANING); const first = rnd(2) === 0; return ops("meaning", "hom.pairs", "Which word means this?", [m[0], m[2]], first ? m[0] : m[2], { note: first ? m[1] : m[3], cols: 2, big: true, why: `${cap(m[0])}: ${m[1]}. ${cap(m[2])}: ${m[3]}.` }); },
  argue() { const a = pick(ARGUE); return { type: "argue", rule: a[5] || null, kind: "ops", prompt: "Who is right?", note: a[0], ops: [a[1], a[2]], ok: a[3], long: true, chat: true, why: a[4] }; },
  trick() { const t = pick(TRICKS.filter((x) => byWord.has(x[0]))); const w = byWord.get(t[0]); return ops("trick", w.r, "Use the trick. Which spelling is right?", [w.w, ...w.alts.slice(0, 2)], w.w, { note: t[1].replace(new RegExp(t[0], "gi"), "this word"), word: w.w, why: `${t[1]}`, big: true }); },
  quick() { const w = word((x) => x.d >= 2); return ops("quick", w.r, "Quick. Which one is right?", [w.w, pick(w.alts)], w.w, { cols: 2, time: 6, word: w.w, why: says(w.w), big: true }); },
  shortform() { const s = pick(SHORT); return ops("shortform", "apo.contr", "What is the short form?", s.slice(1), s[1], { show: s[0], why: `${cap(s[0])} becomes ${s[1]}.`, big: true }); },
  past() { const p = pick(PAST); return ops("past", null, "Yesterday I…", p.slice(1), p[1], { show: "to " + p[0], why: `The past of ${p[0]} is ${p[1]}.`, big: true }); },
  double() { const s = pick(SUFFIX.filter((x) => x.r === "suf.double")); const doubled = s.ok.length > s.b.length + s.e.length; return { type: "double", rule: "suf.double", kind: "ops", prompt: "Do you double the last letter?", show: `${s.b} + ${s.e}`, ops: ["Double it", "Do not double it"], ok: doubled ? 0 : 1, cols: 2, word: s.ok, why: `${s.b} + ${s.e} = ${s.ok}.` }; },
  truefalse() { const t = pick(pool(TRUEFALSE, (x) => x[3])); return { type: "truefalse", rule: t[3], kind: "ops", prompt: "True or false?", note: t[0], ops: ["True", "False"], ok: t[1] ? 0 : 1, cols: 2, why: t[2] }; },
  define() { const d = pick(DEFINE); return ops("define", "trk.words", "Which word is it, and how is it spelled?", d.slice(1), d[1], { note: d[0] + ".", why: says(d[1]), big: true }); },
  // Audio trials: the word is spoken by the device's own English voice.
  listen() { if (!canSpeak()) return { ...GEN.choose(), type: "listen" }; const w = word((x) => /^[a-z]+$/.test(x.w)); return ops("listen", w.r, "Listen. Which spelling is right?", [w.w, ...shuffle(w.alts).slice(0, 2)], w.w, { say: w.w, word: w.w, why: says(w.w), big: true }); },
  bee() { if (!canSpeak()) return { ...GEN.choose(), type: "bee" }; const w = word((x) => /^[a-z]+$/.test(x.w)); return { type: "bee", rule: w.r, kind: "type", prompt: "Spelling bee. Listen and type the word.", say: w.w, answer: w.w, word: w.w, why: says(w.w) }; },
  review() { const m = ls.get("miss", []).map((x) => byWord.get(x.toLowerCase())).filter(Boolean); if (!m.length) return { ...GEN.choose(), type: "review" }; const w = pick(m); return ops("review", w.r, "You missed this one before. Which is right?", [w.w, ...shuffle(w.alts).slice(0, 2)], w.w, { word: w.w, why: says(w.w), big: true }); },
};

export const canSpeak = () => typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
export function speak(text, slow = false) {
  if (!canSpeak()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const vs = speechSynthesis.getVoices();
  const v = vs.find((x) => x.lang === "en-GB" && /Google|Natural|Daniel|Kate|Serena/.test(x.name)) || vs.find((x) => x.lang === "en-GB") || vs.find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v; u.lang = v ? v.lang : "en-GB"; u.rate = slow ? 0.6 : 0.9; speechSynthesis.speak(u);
}
if (canSpeak()) speechSynthesis.getVoices(); // some browsers load the voice list on first request

export const TYPES = [
  ["choose", "How is it spelled?", "Two or three spellings of the same word. Only one exists.", "Instagram quizzes"],
  ["rightwrong", "Right or wrong?", "One word on the screen. Decide in a second whether it is spelled correctly.", "Instagram polls"],
  ["odd", "The odd one out", "Four words, one of them misspelled.", "Instagram quizzes"],
  ["gap", "Fill the gap", "Their, there or they're? Choose the word the sentence needs.", "Classic homophone drills"],
  ["apostrophe", "Where does the apostrophe go?", "Dogs, dog's or dogs'? Possession, short forms and plain plurals.", "The greengrocer's apostrophe"],
  ["onetwo", "One word or two?", "A lot, as well, every day or everyday.", "Common exam mistakes"],
  ["spot", "Spot the mistake", "A real-life sentence. Tap the wrong word, or say there is none.", "Projet Voltaire"],
  ["sign", "The sign with a mistake", "Shop signs, menus and notices with one mistake to find.", "Photos of real signs"],
  ["message", "Text, email or chat", "A message from your date, your boss or your group. Is it fine?", "Dating-app red flags"],
  ["why", "Which rule is it?", "You see the word. Choose the rule that explains its spelling.", "Projet Voltaire"],
  ["both", "Are both correct?", "Learnt or learned? Sometimes one is wrong, and sometimes both are right.", "Dictionary usage notes"],
  ["ukus", "British or American?", "Colour or color? Both are right, in different countries.", "Transatlantic arguments"],
  ["comma", "The comma that saves lives", "“Let's eat, Grandma.” Choose the sentence that says what you mean.", "A classic meme"],
  ["same", "Is it the same?", "Two sentences that differ by one mark or one letter.", "Punctuation posts"],
  ["autocorrect", "Autocorrect", "Your phone wants to change a word. Accept or ignore?", "Everyday life"],
  ["plural", "What is the plural?", "Potatoes, photos, knives and criteria.", "School spelling lists"],
  ["suffix", "Add the ending", "Begin + ing. Do you double, drop or change a letter?", "School spelling rules"],
  ["capital", "Capital letters", "Monday, spring, French, history: which need a capital?", "GCSE marking guides"],
  ["silent", "The silent letter", "Tap the letter that nobody pronounces.", "Spelling bees"],
  ["letter", "Fill in the letters", "ie or ei? -able or -ible? -ance or -ence?", "Classic drills"],
  ["triple", "The perfect sentence", "Three sentences with traps. Only one is perfect.", "Spelling competitions"],
  ["series", "The clean list", "Three lists of three words. Only one has no mistakes.", "Language olympiads"],
  ["grid", "Circle the wrong ones", "Nine words. Find every misspelled one.", "Spelling competitions"],
  ["meaning", "Which word means this?", "Stationary or stationery? Match the word to its meaning.", "Spelling bee vocabulary rounds"],
  ["argue", "Who is right?", "Two friends argue about spelling. Pick a side.", "Group chats"],
  ["trick", "The trick", "A memory trick first, then the word.", "Teachers' mnemonics"],
  ["quick", "Quick and hard", "Six seconds and a hard word.", "Merriam-Webster quizzes"],
  ["shortform", "The short form", "Will not becomes won't. Where does the apostrophe go?", "School grammar"],
  ["past", "Yesterday I…", "Paid or payed? The past forms people misspell.", "Common exam mistakes"],
  ["double", "Double or not?", "Begin + ing. Decide only one thing: do you double the letter?", "School spelling rules"],
  ["truefalse", "True or false?", "A statement about spelling. Decide quickly.", "Quiz shows"],
  ["define", "Definition first", "You get the meaning; you choose the word, correctly spelled.", "Spelling bee vocabulary rounds"],
  ["listen", "Listen and choose", "With sound. You hear the word and choose its spelling.", "Spelling bees", 1],
  ["bee", "Spelling bee", "With sound. You hear the word and type it, letter by letter.", "The American spelling bee", 1],
  ["review", "Your own mistakes", "The words you got wrong come back until you get them right.", "Spaced repetition"],
].map(([id, name, desc, from, audio]) => ({ id, name, desc, from, audio: !!audio }));
export const TYPE = Object.fromEntries(TYPES.map((t) => [t.id, t]));
export function make(id) { for (let i = 0; i < 20; i++) { const q = GEN[id](); if (q && (q.kind !== "ops" || q.ok >= 0) && (q.kind !== "tap" || q.bad >= -1)) return q; } return GEN.choose(); }

// Next type for a round: liked types come up more often, disliked ones never.
const WEIGHT = { 1: 1.5, 2: 2, 3: 3, 4: 4.5, 5: 6 };
export function nextType(last, allowed = null) {
  const v = votes(); const list = TYPES.filter((t) => t.id !== last && (v["type:" + t.id] || 0) >= (t.audio ? 1 : 0) && (!allowed || allowed.includes(t.id)));
  const src = list.length ? list : TYPES; const w = src.map((t) => WEIGHT[v["type:" + t.id]] || 1);
  let r = rand() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < src.length; i++) { r -= w[i]; if (r <= 0) return src[i].id; }
  return src[0].id;
}

// ---------- renderer
export function ruleHTML(r) { if (!r || !RULES[r]) return ""; const [, n, rule, tip] = RULES[r]; return `<div class="rule"><b>${esc(n)}</b><p>${esc(rule)}</p>${tip ? `<p class="tip">${esc(tip)}</p>` : ""}</div>`; }
export function ask(el, q, done) {
  let answered = false, timer = null;
  const head = `<p class="prompt">${esc(q.prompt)}</p>`;
  let body = "";
  if (q.note) body += `<p class="note">${esc(q.note)}</p>`;
  if (q.say) body += `<div class="fila"><button class="btn" id="say">Hear the word</button><button class="btn" id="slow">Slowly</button></div>`;
  if (q.kind === "type") body += `<div class="tryname"><input id="typed" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Type the word"><button class="btn neg" id="check">Check</button></div>`;
  if (q.show) body += `<div class="word">${esc(q.show)}</div>`;
  if (q.sentence) body += `<p class="sentence">${q.sentence}</p>`;
  if (q.pair) body += `<div class="pair"><p>${esc(q.pair[0])}</p><p>${esc(q.pair[1])}</p></div>`;
  if (q.kind === "ops") body += `<div class="ops${q.cols ? " c" + q.cols : ""}${q.long ? " long" : ""}${q.big && !q.long ? " big" : ""}">${q.ops.map((o, i) => `<button class="op" data-i="${i}">${q.chat ? `<small>${i ? "Sam" : "Alex"}</small>` : ""}${esc(o)}</button>`).join("")}</div>`;
  if (q.kind === "tap") {
    const toks = q.tokens.map((t, i) => `<button class="tok" data-i="${i}">${esc(t)}</button>`).join(q.look === "letters" ? "" : " ");
    body += q.look === "sign" ? `<div class="sign">${toks}</div>` : q.look === "msg" ? `<div class="msg"><small>${esc(q.from)}</small><p>${toks}</p></div>` : q.look === "letters" ? `<div class="letters">${toks}</div>` : `<p class="sentence taps">${toks}</p>`;
    if (q.none) body += `<div class="ops"><button class="op" data-i="-1">${esc(q.none)}</button></div>`;
  }
  if (q.kind === "multi") body += `<div class="grid">${q.items.map((it, i) => `<button class="cell" data-i="${i}">${esc(it.t)}</button>`).join("")}</div><button class="btn neg wide" id="check">Check</button>`;
  el.innerHTML = `${q.time ? '<div class="fuse"><i></i></div>' : ""}${head}${body}<div class="fb" hidden></div>`;
  const finish = (ok, mark) => {
    if (answered) return; answered = true; clearTimeout(timer); mark && mark();
    const fb = el.querySelector(".fb"); fb.hidden = false;
    fb.innerHTML = `<h3>${ok ? "Correct" : "Not quite"}</h3>${q.why ? `<p>${esc(q.why)}</p>` : ""}${ruleHTML(q.rule)}`;
    done(ok);
  };
  if (q.kind === "ops") el.querySelectorAll(".op").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; finish(i === q.ok, () => { el.querySelectorAll(".op").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add("ok"); }); if (i !== q.ok) b.classList.add("bad"); }); }));
  if (q.kind === "tap") el.querySelectorAll(".tok, .op").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; finish(i === q.bad, () => { el.querySelectorAll(".tok, .op").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.bad) x.classList.add("ok"); }); if (i !== q.bad) b.classList.add("bad"); }); }));
  if (q.kind === "multi") {
    el.querySelectorAll(".cell").forEach((b) => (b.onclick = () => !answered && b.classList.toggle("sel")));
    el.querySelector("#check").onclick = () => { const cells = [...el.querySelectorAll(".cell")]; const ok = cells.every((c, i) => c.classList.contains("sel") === q.items[i].bad); q.why = "Misspelled: " + q.items.filter((x) => x.bad).map((x) => `${x.t} (${x.w})`).join(", ") + "."; finish(ok, () => { cells.forEach((c, i) => { c.disabled = true; if (q.items[i].bad) c.classList.add("ok"); else if (c.classList.contains("sel")) c.classList.add("bad"); c.classList.remove("sel"); }); el.querySelector("#check").remove(); }); };
  }
  if (q.say) { el.querySelector("#say").onclick = () => speak(q.say); el.querySelector("#slow").onclick = () => speak(q.say, true); setTimeout(() => !answered && speak(q.say), 350); }
  if (q.kind === "type") { const inp = el.querySelector("#typed"); const go = () => { const v = inp.value.trim().toLowerCase(); if (!v) return; const ok = v === q.answer.toLowerCase(); if (!ok) q.why = `You typed “${v}”. ${says(q.answer)}`; finish(ok, () => { inp.disabled = true; el.querySelector("#check").remove(); }); }; el.querySelector("#check").onclick = go; inp.onkeydown = (ev) => ev.key === "Enter" && go(); inp.focus(); }
  if (q.time) { const bar = el.querySelector(".fuse i"); bar.style.transition = `width ${q.time}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => (bar.style.width = "0%"))); timer = setTimeout(() => finish(false, () => el.querySelectorAll(".op").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add("ok"); })), q.time * 1000); }
  return () => clearTimeout(timer);
}

// A right/wrong stream for the arcade games: {shown, good, w}
export function item(maxD = 3) { const w = word((x) => x.d <= maxD); const good = rnd(2) === 0; return { shown: good ? w.w : pick(w.alts), good, w }; }
export function duo(maxD = 3) { const w = word((x) => x.d <= maxD); const bad = pick(w.alts); const left = rnd(2) === 0; return { a: left ? w.w : bad, b: left ? bad : w.w, ok: left ? 0 : 1, w }; }
export function sorter() { // a word and the basket it belongs to
  const kind = rnd(3);
  if (kind === 0) { const w = pick(WORDS.filter((x) => RULES[x.r][0] === "ie" && /ie|ei/.test(x.w))); const m = /ie|ei/.exec(w.w); return { show: w.w.slice(0, m.index) + "__" + w.w.slice(m.index + 2), bins: ["ie", "ei"], ok: m[0] === "ie" ? 0 : 1, w }; }
  if (kind === 1) { const w = pick(byRule["end.able"]); return { show: w.w.slice(0, -4) + "____", bins: ["-able", "-ible"], ok: w.w.endsWith("able") ? 0 : 1, w }; }
  const w = pick(byRule["end.ance"].filter((x) => /(ance|ence)$/.test(x.w))); return { show: w.w.slice(0, -4) + "____", bins: ["-ance", "-ence"], ok: w.w.endsWith("ance") ? 0 : 1, w };
}
