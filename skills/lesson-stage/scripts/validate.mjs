#!/usr/bin/env node
// Validate a lesson-stage course.js: structure, references, translations and diagram layout.
// Usage: node validate.mjs path/to/course.js
// Exit code 1 when there are errors. Warnings point at layout problems you will see in the browser.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const file = process.argv[2];
if (!file) { console.error('usage: node validate.mjs path/to/course.js'); process.exit(2); }

const LessonKit = {
  N: (x, y, l, s, k, w) => ({ x, y, l, s, k, w }),
  pre: t => '<pre><code>' + String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</code></pre>',
  tbl: (h, rows) => '<div class="tw"><table><tr>' + h.map(c => '<th>' + c + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>',
};
const sandbox = { window: {}, LessonKit, console };
sandbox.window.LessonKit = LessonKit;
try {
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: path.basename(file) });
} catch (e) {
  console.error('✖ course.js does not run: ' + e.message); process.exit(1);
}
const C = sandbox.window.COURSE;
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);
const grouped = new Map(); // layout warnings repeated across steps are reported once with their step list
const gwarn = (where, step, msg) => { const k = where + '|' + msg; if (!grouped.has(k)) grouped.set(k, { where, msg, steps: [] }); grouped.get(k).steps.push(step); };
if (!C) { console.error('✖ course.js must assign window.COURSE'); process.exit(1); }

const KINDS = new Set(['client', 'api', 'db', 'ext', 'exchange', 'queue', 'log', 'consumer', 'dlq', 'bin', 'note',
  'service', 'worker', 'router', 'hub', 'store', 'actor', 'buffer', 'stream', 'sink']);
const ALIAS = { service: 'api', worker: 'consumer', router: 'exchange', hub: 'exchange', store: 'db', actor: 'client', buffer: 'queue', stream: 'log', sink: 'bin' };
const COLORS = new Set(['req', 'res', 'evt', 'err']);
const TAGS = new Set([undefined, 'PROBLEM', 'IDEA', 'FIX', 'DEMO', 'RECAP']);
const ID = /^[a-z0-9][a-z0-9-]*$/;
const kindOf = nd => ALIAS[nd.k] || nd.k;
const size = nd => { const k = kindOf(nd); const w = nd.w || (k === 'log' ? 290 : k === 'queue' || k === 'exchange' ? 190 : 150); const h = k === 'queue' ? 80 : k === 'log' ? 86 : k === 'exchange' ? 70 : nd.s ? 64 : 52; return [w, h]; };
const LABEL_PX = 10.3, SUB_PX = 7.9, EDGE_PX = 8.2, PILL_PX = 9.6; // JetBrains Mono ≈0.6em per char

if (!Array.isArray(C.modules) || !C.modules.length) err('modules must be a non-empty array');
if (!C.lessons || typeof C.lessons !== 'object') err('lessons must be an object keyed by lesson id');
const modules = C.modules || [], L = C.lessons || {}, pages = C.pages || [];
const order = modules.flatMap(m => m.ls || []);
const seen = new Set();
for (const m of modules) {
  if (!m.id || !m.t || !Array.isArray(m.ls)) err(`module ${JSON.stringify(m.id)} needs id, t and ls[]`);
  for (const id of m.ls || []) {
    if (!L[id]) err(`module ${m.id} lists unknown lesson "${id}"`);
    if (seen.has(id)) err(`lesson "${id}" is listed in more than one module`);
    seen.add(id);
  }
}
for (const id of Object.keys(L)) {
  if (!seen.has(id)) warn(`lesson "${id}" is not listed in any module, so it can't be reached`);
  if (!ID.test(id)) err(`lesson id "${id}" must be lowercase letters, digits and hyphens (it is used as the URL hash)`);
}
for (const p of pages) {
  if (!p.id || !ID.test(p.id)) err(`page id ${JSON.stringify(p.id)} must be lowercase letters, digits and hyphens`);
  if (L[p.id]) err(`page id "${p.id}" collides with a lesson id`);
  if (p.id === 'learn') err('page id "learn" is reserved');
  if (!Array.isArray(p.cards)) err(`page "${p.id}" needs cards[]`);
  for (const c of p.cards || []) if (c.lesson && !L[c.lesson]) err(`page "${p.id}" card "${c.t}" links unknown lesson "${c.lesson}"`);
}

function resolve(l, over) {
  let on = null, e = [], q = {}, m = (l.M || []).map(() => '—');
  return l.s.map((s0, i) => {
    const st = { ...s0, ...((over && over.s && over.s[i]) || {}) };
    if ('on' in st) on = st.on; if (st.e) e = st.e; if (st.q) q = { ...q, ...st.q }; if (st.m) m = st.m;
    return { ...st, on: new Set(on || Object.keys(l.n)), e, q, m, f: st.f || [], bad: st.bad || [], i };
  });
}

function checkLayout(id, l, steps, where, pillsOnly) {
  for (const st of steps) {
    const at = `${where}lesson "${id}"`, step = st.i + 1;
    const vis = [...st.on].filter(n => l.n[n]);
    for (let a = 0; a < vis.length; a++) for (let b = a + 1; b < vis.length; b++) {
      const A = l.n[vis[a]], B = l.n[vis[b]]; const [aw, ah] = size(A), [bw, bh] = size(B);
      if (Math.abs(A.x - B.x) < (aw + bw) / 2 + 16 && Math.abs(A.y - B.y) < (ah + bh) / 2 + 16)
        if (!pillsOnly) gwarn(at, step, `nodes "${vis[a]}" and "${vis[b]}" overlap or touch`);
    }
    for (const [a, b, lab] of st.e) {
      if (!lab || !l.n[a] || !l.n[b] || !st.on.has(a) || !st.on.has(b)) continue;
      const A = l.n[a], B = l.n[b]; const [aw, ah] = size(A), [bw, bh] = size(B); const dx = B.x - A.x, dy = B.y - A.y;
      const clip = (w, h) => Math.min(w / 2 / Math.abs(dx || 1e-6), h / 2 / Math.abs(dy || 1e-6));
      const free = Math.hypot(dx, dy) * (1 - clip(aw + 12, ah + 12) - clip(bw + 12, bh + 12));
      const need = String(lab).length * EDGE_PX * Math.max(Math.abs(dx), 1) / Math.max(Math.hypot(dx, dy), 1) + 12;
      if (!pillsOnly && Math.abs(dy) < Math.abs(dx) * 0.6 && free < need) gwarn(at, step, `edge label "${lab}" (${a}→${b}) needs ~${Math.round(need)}px but the gap is ${Math.round(free)}px; move the nodes apart or shorten the label`);
    }
    if (st.pill) {
      const pw = Math.min(940, String(st.pill).length * PILL_PX + 56);
      for (const n of vis) { const nd = l.n[n]; const [w, h] = size(nd);
        if (nd.y - h / 2 < 58 && Math.abs(nd.x - 500) < w / 2 + pw / 2) gwarn(at, step, `pill "${st.pill}" collides with node "${n}" (keep nodes under the pill at y ≥ ${Math.ceil(58 + h / 2)})`); }
      if (pw >= 940) gwarn(at, step, `pill text is too long to fit; keep it under ~90 characters`);
    }
  }
}

for (const id of order) {
  const l = L[id]; if (!l) continue;
  if (!l.t || !l.d) err(`lesson "${id}" needs t (title) and d (one-line description)`);
  if (!l.n || !Object.keys(l.n).length) { err(`lesson "${id}" needs nodes in n`); continue; }
  if (!Array.isArray(l.s) || !l.s.length) { err(`lesson "${id}" needs steps in s`); continue; }
  if (l.s.length > 10) warn(`lesson "${id}" has ${l.s.length} steps; 5 to 9 reads best, consider splitting`);
  for (const [nid, nd] of Object.entries(l.n)) {
    if (!KINDS.has(nd.k)) err(`lesson "${id}" node "${nid}" has unknown kind "${nd.k}"`);
    if (!(nd.x >= 0 && nd.x <= 1000 && nd.y >= 0 && nd.y <= 560)) err(`lesson "${id}" node "${nid}" is outside the 1000×560 canvas`);
    const [w, h] = size(nd), k = kindOf(nd);
    if (nd.x - w / 2 < 0 || nd.x + w / 2 > 1000 || nd.y - h / 2 < 0 || nd.y + h / 2 > 560) warn(`lesson "${id}" node "${nid}" is clipped by the canvas edge`);
    const room = k === 'exchange' ? w - 44 : w - 22;
    if (String(nd.l).length * LABEL_PX > room) warn(`lesson "${id}" node "${nid}": label "${nd.l}" is wider than the node; set w ≥ ${Math.ceil(String(nd.l).length * LABEL_PX + (w - room))}`);
    if (nd.s && k !== 'queue' && String(nd.s).length * SUB_PX > room) warn(`lesson "${id}" node "${nid}": sub "${nd.s}" is wider than the node`);
  }
  const steps = resolve(l);
  for (const st of steps) {
    const tag = `lesson "${id}" step ${st.i + 1}`;
    if (!st.s || !st.t) err(`${tag} needs s (short label) and t (title)`);
    if (st.s && st.s.length > 16) warn(`${tag}: short label "${st.s}" is long for the step track; keep it to 1–2 words`);
    if (!TAGS.has(st.g)) err(`${tag}: g must be one of PROBLEM, IDEA, FIX, DEMO, RECAP (or omitted)`);
    for (const n of st.on) if (!l.n[n]) err(`${tag}: on lists unknown node "${n}"`);
    for (const [a, b] of st.e) { if (!l.n[a] || !l.n[b]) err(`${tag}: edge ${a}→${b} uses an unknown node`); else if (!st.on.has(a) || !st.on.has(b)) warn(`${tag}: edge ${a}→${b} touches a hidden node and won't be drawn`); }
    for (const f of st.f) { const [a, b, c, d] = f;
      if (!l.n[a] || !l.n[b]) err(`${tag}: flow ${a}→${b} uses an unknown node`);
      else if (!st.on.has(a) || !st.on.has(b)) warn(`${tag}: flow ${a}→${b} travels to or from a hidden node`);
      if (!COLORS.has(c)) err(`${tag}: flow ${a}→${b} colour "${c}" must be req, res, evt or err`);
      if (d != null && !(d >= 0)) err(`${tag}: flow ${a}→${b} delay must be a number ≥ 0`); }
    for (const n of st.bad) if (!l.n[n]) err(`${tag}: bad lists unknown node "${n}"`);
    for (const n of Object.keys(st.q)) if (!l.n[n]) err(`${tag}: q counts unknown node "${n}"`);
    if ((l.M || []).length !== st.m.length) err(`${tag}: m has ${st.m.length} values but M has ${(l.M || []).length} labels`);
  }
  checkLayout(id, l, steps, '');
}

for (const [lang, x] of Object.entries(C.i18n || {})) {
  if (!(C.langs || []).includes(lang)) warn(`i18n.${lang} exists but "${lang}" is not in langs, so nobody can switch to it`);
  for (const mid of Object.keys(x.modules || {})) if (!modules.find(m => m.id === mid)) err(`i18n.${lang}.modules has unknown module "${mid}"`);
  for (const [id, o] of Object.entries(x.lessons || {})) {
    const l = L[id]; if (!l) { err(`i18n.${lang}.lessons has unknown lesson "${id}"`); continue; }
    if (o.s && o.s.length > l.s.length) err(`i18n.${lang} lesson "${id}" has ${o.s.length} step overrides but the lesson has ${l.s.length} steps`);
    if (o.M && o.M.length !== (l.M || []).length) err(`i18n.${lang} lesson "${id}": M has ${o.M.length} labels, expected ${(l.M || []).length}`);
    if (o.learn && o.learn.length !== (l.learn || []).length) warn(`i18n.${lang} lesson "${id}": learn has ${o.learn.length} items, base has ${(l.learn || []).length}`);
    if (o.s && o.s.length < l.s.length) warn(`i18n.${lang} lesson "${id}": only ${o.s.length} of ${l.s.length} steps translated`);
    const steps = resolve(l, o);
    for (const st of steps) if ((l.M || []).length !== st.m.length) err(`i18n.${lang} lesson "${id}" step ${st.i + 1}: m length mismatch`);
    checkLayout(id, l, steps, `i18n.${lang} `, true);
  }
  for (const [pid, po] of Object.entries(x.pages || {})) {
    const p = pages.find(q => q.id === pid); if (!p) { err(`i18n.${lang}.pages has unknown page "${pid}"`); continue; }
    if (po.cards && po.cards.length > p.cards.length) err(`i18n.${lang} page "${pid}" has more cards than the base page`);
  }
}
for (const l of C.langs || []) if (l !== (C.lang || C.langs[0]) && !(C.i18n || {})[l]) warn(`langs lists "${l}" but i18n.${l} is missing; the UI will switch but content stays in the base language`);

const span = a => a.reduce((o, n) => { const last = o[o.length - 1]; if (last && n === last[1] + 1) last[1] = n; else o.push([n, n]); return o; }, []).map(([x, y]) => x === y ? x : `${x}–${y}`).join(', ');
for (const g of grouped.values()) warn(`${g.where} step${g.steps.length > 1 ? 's' : ''} ${span(g.steps)}: ${g.msg}`);
const nSteps = order.reduce((a, id) => a + (L[id]?.s?.length || 0), 0);
for (const w of warns) console.log('⚠ ' + w);
for (const e of errors) console.log('✖ ' + e);
console.log(`\n${errors.length ? '✖' : '✔'} ${modules.length} modules · ${order.length} lessons · ${nSteps} steps · ${pages.length} pages · langs ${(C.langs || [C.lang || 'en']).join(', ')} — ${errors.length} errors, ${warns.length} warnings`);
process.exit(errors.length ? 1 : 0);
