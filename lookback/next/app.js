{
'use strict';

// ---------------------------------------------------------------- helpers
const $ = (s, r) => (r || document).querySelector(s);
const SVGNS = 'http://www.w3.org/2000/svg';
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(3).forEach(c => { if (c == null || c === false) return; el.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return el;
}
function sv(tag, props, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  if (props) for (const k in props) { const v = props[k]; if (v == null || v === false) continue; el.setAttribute(k, v); }
  kids.flat(3).forEach(c => { if (c == null || c === false) return; el.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return el;
}
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const num = (v, d) => { if (typeof v === 'string') v = parseFloat(v); return Number.isFinite(v) ? v : d; };
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const oneOf = (v, list, d) => (list.indexOf(v) >= 0 ? v : d);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const safeUrl = u => typeof u === 'string' && /^https:\/\/[^\s]+$/i.test(u);
function hash(text) {
  const t = text.trim().replace(/\s+/g, ' ');
  let x = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
  return 'h' + x.toString(36) + '-' + t.length;
}

// ---------------------------------------------------------------- research data
const SH = window.LOOKBACK_SHARED || [], DM = window.LOOKBACK_DOMAINS || [], CR = window.LOOKBACK_CROSSINGS || [], PA = window.LOOKBACK_PATHS || {};
const EX = window.LOOKBACK_EXAMPLE;
const LANES = ['writing', 'music', 'markets', 'athletics'];
const TIDES = ['ai', 'crypto', 'conventional'];
const FIELD_NAME = { writing: 'Writing', music: 'Music', markets: 'Markets', athletics: 'Athletics', ai: 'AI', crypto: 'Crypto', conventional: 'The degree path', other: 'Other' };
const FIELDS = Object.keys(FIELD_NAME);
const FACTORS = ['temperament', 'class', 'culture', 'place', 'language', 'body', 'network', 'obligations', 'knowledge', 'persistence'];
const FACTOR_LABEL = { temperament: 'Temperament', class: 'Money and class', culture: 'Culture around you', place: 'Place', language: 'Language and reach', body: 'Body and age', network: 'Network', obligations: 'Obligations and health', knowledge: 'What you knew then', persistence: 'Persistence' };
const FACTOR_HELP = {
  temperament: 'risk appetite, patience with slow or no feedback, solitude vs crowds, how they react to losing, what they keep doing or drop',
  class: 'runway, savings they can risk, debt, family who depend on them or who could catch them, family money',
  culture: 'what the people around them reward or punish: family expectations, what counts as a real job, local status of the field',
  place: 'local scene and institutions, legal and payment access, currency, cost of living, where they actually were',
  language: 'which audiences they can reach in their own voice',
  body: 'physical capacity, injury, age windows, health of the body',
  network: 'people who could open a door: an editor, a producer, a coach, a trader',
  obligations: 'dependents, care duties, illness, a job they cannot drop',
  knowledge: 'what they had noticed and how deep they went at the time',
  persistence: 'how many attempts they made and how long they stayed with things'
};
const TRAITS = ['conscientiousness', 'risk appetite', 'openness', 'extraversion', 'agreeableness', 'steadiness under pressure', 'patience with slow feedback', 'need for novelty', 'tolerance for obscurity', 'competitiveness', 'physical durability'];
const SUIT_DOMAINS = ['writing', 'music', 'markets', 'athletics', 'ai', 'crypto', 'conventional'];
const VALUE_KEYS = ['money', 'freedom', 'craft', 'standing', 'health', 'people'];
const KINDS = ['did', 'noticed', 'dropped', 'considered'];
const CONF = ['low', 'medium', 'high'];
const NOW = clamp((() => { const d = new Date(); return d.getFullYear() + (d.getMonth() + (d.getDate() - 1) / 31) / 12; })(), 2026.5, 2027.2);

const BETS = [];
const BYID = {};
function addBet(b, kind, home, fields, extra) {
  const o = { id: b.id, title: b.title, a: b.open[0], z: b.open[1], kind, home, fields, extra: extra || [], bet: b, path: PA[b.id] || null, row: 0, x0: 0, y: 0, ruleY: 0 };
  BETS.push(o); BYID[o.id] = o;
}
SH.forEach(s => (s.bets || []).forEach(b => addBet(b, 'shared', s.id, [s.id], [])));
DM.forEach(d => (d.bets || []).forEach(b => addBet(b, 'domain', d.id, [d.id], [])));
CR.forEach(b => addBet(b, 'cross', (b.domains || ['writing'])[0], (b.domains || ['writing']).slice(), b.shared || []));
const IDS = BETS.map(b => b.id);
const IDSET = new Set(IDS);

// waves -> lane intensity
function interp(points, t) {
  if (!points || !points.length) return 0;
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    if (t <= points[i][0]) { const p = points[i - 1], q = points[i]; return p[1] + (q[1] - p[1]) * ((t - p[0]) / (q[0] - p[0] || 1)); }
  }
  return points[points.length - 1][1];
}
function laneWave(id) {
  const d = DM.find(x => x.id === id);
  const ws = (d && d.waves) || [];
  return t => ws.reduce((m, w) => Math.max(m, interp(w.points, t)), 0);
}
function tideWave(id) { const s = SH.find(x => x.id === id); return t => interp(s && s.points, t); }

// ---------------------------------------------------------------- layout (world units)
const Y0 = 2016, Y1 = 2028.3, XS = 118, X0 = 60, ROW = 5.5, ROWE = 32;
const tx = y => X0 + (y - Y0) * XS;
const WW = tx(Y1) + 24;
const LAYOUT = { lanes: {}, tides: {}, H: 0, bandTop: 0 };
let STRETCH = 1, lastKeys = new Set();
function doLayout(keys) {
  lastKeys = keys;
  const k = STRETCH, RE = ROWE * k, RO = ROW * k;
  let cur = 34;
  const pack = list => {
    list.sort((p, q) => p.a - q.a || p.z - q.z);
    const rows = [];
    list.forEach(b => {
      let r = rows.findIndex(end => end + 0.1 <= b.a);
      if (r < 0) { r = rows.length; rows.push(0); }
      rows[r] = b.z; b.row = r;
    });
    return rows.length;
  };
  const place = (id, list, thin) => {
    const ke = list.filter(b => keys.has(b.id)), ot = list.filter(b => !keys.has(b.id));
    const ne = pack(ke), no = pack(ot);
    const ruleY = cur + (thin ? 12 : 14) * k;
    ke.forEach(b => { b.ruleY = ruleY; b.y = ruleY + 16 * Math.sqrt(k) + b.row * RE; b.x0 = tx(b.a); });
    const base = ruleY + 16 * Math.sqrt(k) - 4 + ne * RE;
    ot.forEach(b => { b.ruleY = ruleY; b.y = base + b.row * RO; b.x0 = tx(b.a); });
    cur = base + Math.max(no, 1) * RO + 14 * k;
    return { id, ruleY, rows: ne + no, top: cur };
  };
  LANES.forEach(id => { LAYOUT.lanes[id] = place(id, BETS.filter(b => b.kind !== 'shared' && b.home === id), false); });
  LAYOUT.bandTop = cur + 2 * k; cur += 18 * k;
  TIDES.forEach(id => { LAYOUT.tides[id] = place(id, BETS.filter(b => b.kind === 'shared' && b.home === id), true); });
  LAYOUT.H = cur + 14;
}
doLayout(new Set());
const HOMEY = id => (LAYOUT.lanes[id] || LAYOUT.tides[id] || {}).ruleY;

// ---------------------------------------------------------------- store
const KEY = 'lookback.v3';
let store = { v: 3, text: '', readings: {}, lastKey: null };
try {
  const o = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (o && typeof o.text === 'string') {
    store.text = o.text;
    if (o.readings && typeof o.readings === 'object') for (const k in o.readings) { const r = normReading(o.readings[k], null); if (r) store.readings[k] = r; }
    store.lastKey = store.readings[o.lastKey] ? o.lastKey : null;
  }
} catch (e) { /* ignore */ }
let saveT = 0;
function saveNow() {
  clearTimeout(saveT);
  const keys = Object.keys(store.readings).sort((a, b) => (store.readings[b].at || 0) - (store.readings[a].at || 0));
  keys.slice(3).forEach(k => { if (k !== store.lastKey) delete store.readings[k]; });
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage full or blocked */ }
}
function saveSoon() { clearTimeout(saveT); saveT = setTimeout(saveNow, 250); }

// ---------------------------------------------------------------- reading: validation
function normText(t) {
  return t.toLowerCase().replace(/[‘’‚′`]/g, "'").replace(/[“”„]/g, '"').replace(/[–—]/g, '-').replace(/\s+/g, ' ');
}
function quoteChecker(text) {
  if (text == null) return () => true;
  const nt = normText(text);
  return q => {
    const parts = normText(q).split(/…|\.\.\./).map(p => p.trim().replace(/^["']+|["']+$/g, '').trim()).filter(p => p.length >= 6);
    return parts.length > 0 && parts.every(p => nt.indexOf(p) >= 0);
  };
}
function normQuotes(arr, ok, n) {
  return (Array.isArray(arr) ? arr : []).map(q => str(q, 240)).filter(q => q && ok(q)).slice(0, n);
}
function normSheet(raw, ok) {
  if (!raw || typeof raw !== 'object') return null;
  const tr = Array.isArray(raw.traits) ? raw.traits : [];
  const traits = TRAITS.map(name => {
    const t = tr.find(x => x && x.name === name) || {};
    const lv = num(t.level, NaN);
    return { name, level: Number.isFinite(lv) ? clamp(lv, 0, 1) : 0.5, confidence: Number.isFinite(lv) ? oneOf(t.confidence, CONF, 'low') : 'low', read: str(t.read, 300) || "Can't tell from the writing.", quotes: normQuotes(t.quotes, ok, 3) };
  });
  const sr = Array.isArray(raw.suits) ? raw.suits : [];
  const suits = SUIT_DOMAINS.map(d => {
    const x = sr.find(y => y && y.domain === d); if (!x) return null;
    const f = num(x.fit, NaN); if (!Number.isFinite(f)) return null;
    return { domain: d, fit: clamp(f, 0, 1), why: str(x.why, 360) };
  }).filter(Boolean);
  if (!tr.length && !suits.length) return null;
  return { archetype: str(raw.archetype, 60), traits, suits };
}
function normA(raw, text) {
  if (!raw || typeof raw !== 'object') throw new Error('The reader sent back something I could not use.');
  const ok = quoteChecker(text);
  const entries = (Array.isArray(raw.entries) ? raw.entries : []).map(e => {
    if (!e || typeof e !== 'object') return null;
    const year = num(e.year, NaN); const kind = oneOf(e.kind, KINDS, null);
    if (!Number.isFinite(year) || !kind) return null;
    const q = str(e.quote, 240);
    return { year: clamp(year, 2000, 2035), field: oneOf(e.field, FIELDS, 'other'), kind, pathId: IDSET.has(e.pathId) ? e.pathId : null, quote: q && ok(q) ? q : '' };
  }).filter(Boolean).slice(0, 140);
  const factors = {};
  FACTORS.forEach(f => {
    const r = (raw.factors && typeof raw.factors === 'object' && raw.factors[f]) || {};
    factors[f] = { read: str(r.read, 340) || "The writing doesn't say.", lean: clamp(num(r.lean, 0), -1, 1), confidence: oneOf(r.confidence, CONF, 'low'), quotes: normQuotes(r.quotes, ok, 3) };
  });
  const rv = (raw.values && typeof raw.values === 'object') ? raw.values : {};
  const values = { confidence: oneOf(rv.confidence, CONF, 'low'), quotes: normQuotes(rv.quotes, ok, 4) };
  VALUE_KEYS.forEach(k => { const n = num(rv[k], NaN); values[k] = Number.isFinite(n) ? clamp(n, 0, 1) : null; });
  const unknown = (Array.isArray(raw.unknown) ? raw.unknown : []).map(u => str(u, 260)).filter(Boolean).slice(0, 8);
  if (!entries.length && !Object.keys(raw.factors || {}).length) throw new Error('The reader found nothing in that writing to go on.');
  return { entries, factors, values, unknown, sheet: normSheet(raw.sheet, ok) };
}
function normPaths(raw, ids) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  ids.forEach(id => {
    const r = raw[id];
    if (!r || typeof r !== 'object') return;
    const open = num(r.open, NaN), worth = num(r.worth, NaN);
    if (!Number.isFinite(open) || !Number.isFinite(worth)) return;
    out[id] = {
      open: clamp(open, 0.03, 0.97), cost: clamp(num(r.cost, 0.5), 0, 1), odds: clamp(num(r.odds, 0.5), 0.02, 0.98), worth: clamp(worth, 0, 1),
      walked: oneOf(r.walked, ['yes', 'partly', 'no'], 'no'), why: str(r.why, 460),
      leans: (Array.isArray(r.leans) ? r.leans : []).filter(l => FACTORS.indexOf(l) >= 0 || TRAITS.indexOf(l) >= 0).filter((l, i, a) => a.indexOf(l) === i).slice(0, 4)
    };
  });
  return out;
}
function normReading(raw, text) {
  try {
    if (!raw || typeof raw !== 'object' || !raw.A) return null;
    const A = normA(raw.A, text);
    return { v: 3, at: num(raw.at, Date.now()), partial: !!raw.partial, A, paths: normPaths(raw.paths, IDS) };
  } catch (e) { return null; }
}
const EXAMPLE_READING = EX ? normReading(EX.reading, EX.text) : null;

// ---------------------------------------------------------------- reading: the model
let sample = null, sampleChecked = false, notGranted = false, busy = null, autoTried = false;
async function getSample() {
  if (sampleChecked) return sample;
  sampleChecked = true;
  try { if (window.claude && typeof window.claude.use === 'function') sample = (await window.claude.use('sample')) || null; } catch (e) { sample = null; }
  return sample;
}
const fieldsOf = b => b.fields.concat(b.extra).filter((f, i, a) => a.indexOf(f) === i);
const windowText = b => b.a.toFixed(1).replace(/\.0$/, '') + ' to ' + (b.z >= 2026.9 ? 'now' : b.z.toFixed(1).replace(/\.0$/, ''));
function promptA(text) {
  const t = text.length > 36000 ? text.slice(text.length - 36000) : text;
  const list = BETS.map(b => b.id + ' | ' + b.title + ' | ' + fieldsOf(b).join('/') + ' | ' + windowText(b)).join('\n');
  const fl = FACTORS.map(f => '- ' + f + ': ' + FACTOR_HELP[f]).join('\n');
  return [
    'You are reading one person\'s private notebook to understand their situation across 2016 to 2026. Later, each of 69 researched life paths will be judged for this person alone, not for the online average.',
    'Rules:',
    '- Everything is fuzzy. Nothing is a hard gate. Each factor only nudges how open a path was, what it cost, and the odds.',
    '- Use only what the writing says or clearly implies. Where it is silent, say so plainly, lower the confidence, and lean 0. Never invent facts, flatter, or give advice.',
    '- Every quote must be copied exactly from the notebook, short (under 25 words), and must be the person\'s own words.',
    '- Judge by process and by the person\'s own values, not by results or by what most people want.',
    '',
    'Return JSON only, with this shape:',
    '{"entries":[{"year":2019.5,"field":"music|writing|markets|athletics|ai|crypto|conventional|other","kind":"did|noticed|dropped|considered","pathId":"<id from the list below, or null>","quote":"<short exact quote>"}],',
    ' "factors":{"<factor>":{"read":"one plain sentence","lean":-1..1,"confidence":"low|medium|high","quotes":["..."]}},',
    ' "values":{"money":0..1,"freedom":0..1,"craft":0..1,"standing":0.. 1,"health":0..1,"people":0..1,"confidence":"low|medium|high","quotes":["..."]},',
    ' "unknown":["what the writing does not say that would matter most, plainly"],',
    ' "sheet":{"traits":[{"name":"<trait>","level":0..1,"confidence":"low|medium|high","quotes":["..."],"read":"one plain sentence"}],',
    '  "suits":[{"domain":"writing|music|markets|athletics|ai|crypto|conventional","fit":0..1,"why":"one sentence"}],',
    '  "archetype":"a short plain label, not flattering"}}',
    '',
    'entries: every dated thing the person did, noticed, dropped or considered. year is a decimal (mid-2019 = 2019.5). Link pathId only when it clearly matches one path below. Include noticed things they never acted on.',
    'factors: all ten of these. lean is how much this factor makes ambitious, uncertain paths in general easier or cheaper for this person (+1) or harder or costlier (-1), 0 if neutral or unknown.',
    fl,
    'values: how much each of money, freedom, craft (getting good at something), standing, health and people seems to matter to this person, 0 to 1, from how they write and what they keep or drop. Not a quiz. If unclear, say low confidence.',
    'sheet.traits: one entry for each of these 11 names: ' + TRAITS.join(', ') + '. level is 0..1 (0.5 is the middle). Infer levels from behaviour in the writing, meaning what they kept doing, what they dropped and when, more than from how they describe themselves. If the writing is silent, say "Can\'t tell", use confidence low and a level near 0.5. No trait is good or bad: different kinds of people suit different paths.',
    'sheet.suits: one entry per domain (writing, music, markets, athletics, ai, crypto, conventional). fit is how well this person\'s traits and situation match what that domain demands, 0..1, and why ties specific traits to what the domain demands, for example "Sprinting rewards daily discipline and staying unhurt; your writing shows neither comes easily unless you love it". sheet.archetype is a short plain label, not flattering, e.g. "restless risk-taker".',
    'unknown: up to 6 things you could not tell that would change the picture most.',
    '',
    'PATHS (id | title | fields | open window):',
    list,
    '',
    'NOTEBOOK:',
    '"""',
    t,
    '"""'
  ].join('\n');
}
const clip = (s, n) => (typeof s === 'string' ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : s);
function trimPath(b) {
  const p = b.path || {}, bt = b.bet;
  return {
    id: b.id, title: b.title, fields: fieldsOf(b), open: [b.a, b.z], who: clip(bt.who, 220), cost: clip(bt.cost, 240), baseRate: clip(bt.baseRate, 260),
    outcomes: bt.outcomes ? { low: clip(bt.outcomes.low, 160), typical: clip(bt.outcomes.typical, 160), high: clip(bt.outcomes.high, 160) } : undefined,
    takes: p.takes, leaves: clip(p.leaves, 220), for: clip(p.for, 280), needs: p.needs, placeNote: clip(p.placeNote, 280)
  };
}
function promptB(A, chunk) {
  const read = {
    factors: Object.fromEntries(FACTORS.map(f => [f, { read: A.factors[f].read, lean: A.factors[f].lean, confidence: A.factors[f].confidence, quotes: A.factors[f].quotes }])),
    values: A.values, unknown: A.unknown, sheet: A.sheet,
    entries: A.entries.map(e => ({ year: e.year, field: e.field, kind: e.kind, pathId: e.pathId, quote: e.quote }))
  };
  return [
    'You have already read one person\'s notebook. Below is that reading and the research for some life paths. For each path, judge it for THIS person, from their own situation and values, not for the online average.',
    'Rules:',
    '- Everything is fuzzy. No path is ever fully closed (open is never 0 or 1). Each factor only nudges open, cost and odds by degree.',
    '- open: how reachable the path really was for them then. cost: what the path would take from them, in their terms (money, years, body, ties, how reversible). odds: how likely they would keep at it long enough for luck to land, given their fit and the research base rate. worth: what it would give them by their own values, weighed against what it takes. A reward can be life-changing and still meaningless given what it costs them.',
    '- Where the writing is silent on what matters for a path, say so and keep the numbers near the research baseline (about 0.5 for open, and the research base rate for odds).',
    '- walked: "yes" if the entries show they did it, "partly" if a smaller version, else "no". An entry with the path\'s pathId is the best evidence.',
    '- The sheet gives traits and how well each domain suits this person. Let domain fit and the traits move each path\'s odds and cost (for example low patience with slow feedback lowers odds on slow crafts; low physical durability raises the cost of body-heavy paths). leans may name factors or traits.',
    '- why: one or two plain sentences naming the person\'s own situation. leans: up to 4 factor names that moved it most. Quote only the person\'s own words. No flattery, no advice voice.',
    '',
    'Return JSON only: {"<pathId>":{"open":0..1,"cost":0..1,"odds":0..1,"worth":0..1,"walked":"yes|partly|no","why":"...","leans":["factor",...]}} with one key for every path below.',
    'Names allowed in leans: ' + FACTORS.concat(TRAITS).join(', ') + '.',
    '',
    'THE READING:',
    JSON.stringify(read),
    '',
    'PATHS:',
    JSON.stringify(chunk.map(trimPath))
  ].join('\n');
}
function errCode(e) { return (e && (e.code || e.name)) || ''; }
function say(msg, ms) {
  const t = $('#toast'); clearTimeout(say.t);
  if (!msg) { t.hidden = true; return; }
  t.textContent = msg; t.hidden = false;
  if (ms) say.t = setTimeout(() => { t.hidden = true; }, ms);
}
async function runRead(auto) {
  if (busy) { busy.abort(); return; }
  const text = store.text.trim();
  if (!text) return;
  const s = await getSample();
  if (!s) { updateChrome(); return; }
  const ctl = new AbortController(); busy = ctl; updateChrome();
  const key = hash(text);
  const opts = { modelTier: 'default', signal: ctl.signal };
  try {
    say('reading… your notebook');
    const A = normA(await s.json(promptA(text), opts), text);
    if (ctl.signal.aborted) throw Object.assign(new Error('cancelled'), { code: 'aborted' });
    say('reading… 69 paths, three at a time');
    const per = Math.ceil(BETS.length / 3);
    const chunks = [0, 1, 2].map(i => BETS.slice(i * per, (i + 1) * per)).filter(c => c.length);
    const results = await Promise.allSettled(chunks.map(c => s.json(promptB(A, c), opts)));
    if (ctl.signal.aborted) throw Object.assign(new Error('cancelled'), { code: 'aborted' });
    let paths = {}, failed = null;
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') Object.assign(paths, normPaths(r.value, chunks[i].map(b => b.id)));
      else failed = failed || r.reason;
    });
    const n = Object.keys(paths).length;
    if (!n && failed) throw failed;
    store.readings[key] = { v: 3, at: Date.now(), partial: n < BETS.length, A, paths };
    store.lastKey = key; saveNow();
    say(n < BETS.length ? 'Read ' + n + ' of ' + BETS.length + ' paths. Press Read to try again.' : 'Read.', 3500);
  } catch (e) {
    const c = errCode(e);
    if (ctl.signal.aborted || c === 'aborted' || c === 'AbortError') say('Cancelled.', 2000);
    else if (c === 'not_granted') { notGranted = true; say('Reading isn’t switched on for this page.', 4500); }
    else if (c === 'rate_limited') say('The reader is busy right now. Try again in a little while.', 5000);
    else say('Couldn’t read that: ' + clip((e && e.message) || 'something went wrong', 120), 5000);
  } finally {
    busy = null; refreshView(true);
  }
}

// ---------------------------------------------------------------- view state
const state = { showExample: !store.text.trim() };
let view = null, noteKind = '', noteOff = false;
function computeView() {
  const t = store.text.trim();
  if (!t) return { reading: EXAMPLE_READING, label: 'Example', kind: 'example' };
  const k = hash(t);
  if (store.readings[k]) return { reading: store.readings[k], label: '', kind: 'own', key: k };
  const lk = store.readings[store.lastKey];
  if (lk) return { reading: lk, label: 'Earlier reading', kind: 'earlier', key: store.lastKey };
  return { reading: null, label: 'Not read yet', kind: 'none' };
}
function refreshView(force) {
  const nv = computeView();
  const changed = !view || nv.reading !== view.reading || nv.kind !== view.kind;
  view = nv;
  updateChrome();
  if (changed || force) { buildCanvas(); if (peekState) openPeek(peekState.kind, peekState.id, true); }
}
function updateChrome() {
  const tag = $('#tag');
  tag.textContent = view.label; tag.hidden = !view.label;
  const rb = $('#readBtn');
  rb.hidden = !sample || notGranted;
  const has = !!store.text.trim();
  rb.disabled = !busy && !has;
  rb.title = busy ? 'Cancel reading' : has ? 'Read the notebook' : 'Write something first';
  $('#readLbl').textContent = busy ? 'Cancel' : 'Read';
  const note = $('#note');
  let msg = '';
  if (view.kind === 'example') msg = 'Example paths for a made-up person. Write, then Read, to make them yours.';
  else if (view.kind === 'none') msg = sample && !notGranted ? 'Not read yet. Press Read to judge these for you.' : 'Reading isn’t available here, so these show the research only.';
  else if (view.kind === 'earlier') msg = 'From an earlier version of your notebook.' + (sample && !notGranted ? ' Press Read to refresh.' : '');
  else if (view.reading && view.reading.partial) msg = 'Only some paths were read. Press Read to try the rest.';
  if (view.kind !== noteKind) { noteKind = view.kind; noteOff = false; }
  $('#noteText').textContent = msg; note.hidden = !msg || noteOff;
  $('#exnote').hidden = !(state.showExample && !has);
  const ta = $('#text');
  const ex = state.showExample && !has;
  ta.readOnly = ex; ta.classList.toggle('example', ex);
}

// ---------------------------------------------------------------- canvas
const cvwrap = $('#cvwrap'), cv = $('#cv');
let world = null, glyphs = [], labs = [], ORDER = [], KEYORDER = [], vt = { x: 0, y: 24, s: 0.5 }, userMoved = false, justDragged = false, lastS = -1, selId = null, navList = null;
const FCOL = f => 'var(--' + (FIELD_NAME[f] ? f : 'other') + ')';
const SEG = e => (e.kind === 'dropped' || e.kind === 'noticed' || e.kind === 'considered' || e.kind === 'did');

function branchD(b, x1) {
  const x0 = b.x0, y0 = b.ruleY, y = b.y;
  x1 = Math.max(x1, x0 + 34);
  return 'M' + x0 + ',' + y0 + ' C' + (x0 + 14) + ',' + y0 + ' ' + (x0 + 6) + ',' + y + ' ' + (x0 + 28) + ',' + y + ' L' + x1 + ',' + y;
}
function ribbon(wave, x0, x1, y, base, amp) {
  const top = [], bot = [];
  for (let t = Y0; t <= Y1 - 0.2 + 1e-6; t += 0.1) {
    const w = base + amp * Math.min(1, wave(Math.min(t, 2026.9))); const x = tx(t);
    top.push(x.toFixed(1) + ',' + (y - w).toFixed(1)); bot.unshift(x.toFixed(1) + ',' + (y + w).toFixed(1));
  }
  return 'M' + top.join(' L') + ' L' + bot.join(' L') + ' Z';
}
function rec(id) { return view && view.reading && view.reading.paths[id]; }
const walkedBranch = id => { const r = rec(id); return !!r && (r.walked === 'yes' || r.walked === 'partly'); };

function buildCanvas() {
  const rd = view && view.reading;
  const omit = new Set(), keys = new Set();
  if (rd) {
    rd.A.entries.forEach(e => { if (e.pathId && (e.kind === 'noticed' || e.kind === 'considered') && rd.paths[e.pathId] && rd.paths[e.pathId].walked === 'no') omit.add(e.pathId); });
    Object.keys(rd.paths).sort((p, q) => rd.paths[q].worth - rd.paths[p].worth).slice(0, 10).forEach(id => keys.add(id));
    omit.forEach(id => keys.add(id));
  }
  doLayout(keys);
  cv.textContent = '';
  glyphs = []; labs = [];
  world = sv('g', { id: 'world' });
  const gl = (x, y, kids, cls) => { const g = sv('g', { class: 'gl' + (cls ? ' ' + cls : '') }, kids); g._x = x; g._y = y; glyphs.push(g); return g; };
  // grid + forward zone
  const grid = sv('g');
  grid.append(sv('rect', { class: 'ahead', x: tx(NOW), y: 0, width: WW - tx(NOW), height: LAYOUT.H }));
  for (let y = 2016; y <= 2027; y++) grid.append(sv('line', { class: 'grid', x1: tx(y), x2: tx(y), y1: 0, y2: LAYOUT.H, opacity: y % 5 === 0 ? 1 : 0.55 }));
  grid.append(sv('line', { class: 'nowline', x1: tx(NOW), x2: tx(NOW), y1: 0, y2: LAYOUT.H }));
  world.append(grid);
  // ribbons
  LANES.forEach(id => {
    const L = LAYOUT.lanes[id];
    world.append(sv('path', { class: 'rib', d: ribbon(laneWave(id), 0, 0, L.ruleY, 0.5, 2.6) }));
  });
  TIDES.forEach(id => {
    const L = LAYOUT.tides[id];
    world.append(sv('path', { class: 'rib tide', d: ribbon(tideWave(id), 0, 0, L.ruleY, 0.35, 1.5), style: 'fill:var(--' + id + ')' }));
  });
  // crossing connectors
  BETS.filter(b => b.kind === 'cross' && b.fields.length > 1).forEach(b => {
    const ys = b.fields.map(f => HOMEY(f)).filter(Boolean);
    world.append(sv('line', { class: 'connector', x1: b.x0, x2: b.x0, y1: Math.min.apply(null, ys), y2: Math.max.apply(null, ys) }));
    ys.forEach(y => world.append(sv('circle', { cx: b.x0, cy: y, r: 1.6, fill: 'var(--dim)', opacity: 0.7, class: 'sdot' })));
  });
  // branches, in time order (tab order)
  const order = BETS.slice().sort((p, q) => p.a - q.a || p.z - q.z || p.y - q.y);
  ORDER = order.map(b => b.id); KEYORDER = order.filter(b => keys.has(b.id)).map(b => b.id);
  const bg = sv('g'), labLayer = sv('g', { class: 'labs' });
  order.forEach(b => {
    const r = rec(b.id);
    const open = r ? r.open : 0.5, worth = r ? r.worth : 0.45, cost = r ? r.cost : 0.2;
    const endNow = Math.min(b.z, NOW);
    const x1 = tx(endNow);
    const d = branchD(b, x1);
    const dash = cost >= 0.7 ? '7 3' : cost >= 0.45 ? '14 2.5' : null;
    const label = b.title;
    const key = keys.has(b.id), tt = clamp(open * worth / 0.5, 0, 1);
    const op = !r ? 0.3 : key ? 0.55 + 0.45 * tt : 0.07 + 0.1 * tt, sw = !r ? 1.4 : key ? 1.2 + open * 2.4 : 0.6 + open * 0.5;
    const g = sv('g', { class: 'br' + (omit.has(b.id) ? ' omit' : '') + (key ? ' key' : ''), tabindex: 0, role: 'button', 'data-id': b.id,
      'aria-label': b.title + ', open ' + windowText(b) + (r ? ', ' + WORDS.open(r.open) + ' for you' : '') });
    if (omit.has(b.id)) g.append(sv('path', { class: 'halo', d, 'stroke-width': sw + 6 }));
    g.append(sv('title', null, b.title));
    g.append(sv('path', { class: 'ln', d, 'stroke-width': sw.toFixed(2), opacity: op.toFixed(2), 'stroke-dasharray': key || !r ? dash : null }));
    if (b.z > NOW + 0.02) g.append(sv('line', { class: 'fut', x1: x1, x2: tx(Math.min(b.z, Y1 - 0.2)), y1: b.y, y2: b.y }));
    g.append(sv('path', { class: 'hit', d }));
    const lab = sv('text', { class: 'lab', x: 0, y: -7 }, b.title);
    lab._b = b; lab._full = label; lab._w = Math.max(x1, b.x0 + 34) - (b.x0 + 30); lab._key = key;
    lab._pri = (omit.has(b.id) ? 3 : key ? 2 : 1) + (r ? r.worth : 0); b._x1 = Math.max(x1, b.x0 + 34);
    labs.push(lab);
    if (key) lab.classList.add('key');
    lab.dataset.id = b.id;
    const lg = gl(b.x0 + 30, b.y, lab); lg.dataset.id = b.id; labLayer.append(lg);
    const hov = on => lab.classList.toggle('hov', on || selId === b.id);
    g.addEventListener('mouseenter', () => hov(true)); g.addEventListener('mouseleave', () => hov(false));
    g.addEventListener('blur', () => hov(false));
    const wb = walkedBranch(b.id);
    g.append(gl(b.x0, b.ruleY, sv('circle', { r: wb ? 4 : 3, fill: FCOL(b.home), stroke: wb ? 'var(--ink)' : 'var(--bg)', 'stroke-width': wb ? 1.4 : 1 }), 'sdot'));
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openPeek('path', b.id); } });
    g.addEventListener('focus', () => { ensureVisible(b); hov(true); });
    if (b.id === selId) g.classList.add('sel');
    bg.append(g);
  });
  world.append(bg);
  // the walked line and entry marks
  if (rd) {
    const yFor = e => {
      const b = e.pathId && BYID[e.pathId];
      if (b) return b.y;
      const L = LAYOUT.lanes[e.field] || LAYOUT.tides[e.field];
      return L ? L.ruleY + 8 : null;
    };
    const ents = rd.A.entries.map(e => ({ e, x: tx(e.year), y: yFor(e) })).filter(o => o.y != null && o.x >= tx(Y0) - 20 && o.x <= tx(Y1));
    // walked: ink on the branch itself, from the first "did" to the cut or the end
    BETS.forEach(bt => {
      if (!walkedBranch(bt.id)) return;
      const mine = rd.A.entries.filter(e => e.pathId === bt.id);
      const dids = mine.filter(e => e.kind === 'did').map(e => e.year);
      const xs = dids.length ? tx(Math.max(bt.a, Math.min.apply(null, dids))) : bt.x0;
      const cuts = mine.filter(e => e.kind === 'dropped' && tx(e.year) >= xs).map(e => e.year);
      let xe = cuts.length ? tx(Math.min.apply(null, cuts)) : tx(Math.min(bt.z, NOW));
      xe = Math.max(xe, xs + 8);
      world.append(sv('path', { class: 'walk', d: xs <= bt.x0 + 30 ? branchD(bt, xe) : 'M' + xs + ',' + bt.y + ' L' + xe + ',' + bt.y }));
    });
    // switching fields: a quiet hairline at the year of the switch
    const laneOf = e => { const f = LAYOUT.lanes[e.field] || LAYOUT.tides[e.field] ? e.field : (e.pathId && BYID[e.pathId] ? BYID[e.pathId].home : null); return f; };
    const seq = rd.A.entries.filter(e => e.kind === 'did').sort((p, q) => p.year - q.year).map(e => ({ e, f: laneOf(e) })).filter(o => o.f);
    for (let i = 1; i < seq.length; i++) {
      if (seq[i].f === seq[i - 1].f) continue;
      const ya = (LAYOUT.lanes[seq[i - 1].f] || LAYOUT.tides[seq[i - 1].f]).ruleY, yb = (LAYOUT.lanes[seq[i].f] || LAYOUT.tides[seq[i].f]).ruleY, x = tx(seq[i].e.year);
      world.append(sv('line', { class: 'switch', x1: x, x2: x, y1: ya, y2: yb }));
    }
    const did = [];
    const eg = sv('g');
    ents.forEach(o => {
      const e = o.e;
      const kindWord = { did: 'Did', noticed: 'Noticed', dropped: 'Dropped', considered: 'Considered' }[e.kind];
      const t = sv('title', null, kindWord + ' · ' + Math.floor(e.year) + (e.quote ? ' · “' + e.quote + '”' : ''));
      let shape;
      if (e.kind === 'did') shape = sv('circle', { class: 'd', r: 2.6 });
      else if (e.kind === 'dropped') shape = sv('path', { class: 'cut', d: 'M-3.5,4 L3.5,-4' });
      else shape = sv('circle', { class: 'o' + (e.kind === 'considered' ? ' cons' : ''), r: 3.6 });
      const g = gl(o.x, o.y, [t, shape], 'en' + (e.pathId ? ' link' : ''));
      if (e.pathId) g.addEventListener('click', () => { if (!justDragged) openPeek('path', e.pathId); });
      eg.append(g);
    });
    world.append(eg);
  }
  world.append(labLayer);
  cv.append(world);
  buildChrome();
  lastS = -1;
  if (!userMoved) fit(); else applyView(true);
}
function buildChrome() {
  const L = $('#labels'); L.textContent = '';
  const S = view && view.reading && view.reading.A.sheet;
  const fitDot = id => { const x = S && S.suits.find(y => y.domain === id); return x ? h('b', { class: 'fit', title: 'Fit for you: ' + pick(x.fit, ['poor', 'weak', 'some', 'good', 'strong']), style: 'opacity:' + (0.25 + 0.75 * x.fit).toFixed(2) }) : null; };
  LANES.forEach(id => { const s = h('span', { 'data-y': LAYOUT.lanes[id].ruleY, style: '--c:var(--' + id + ')' }, h('i'), FIELD_NAME[id], fitDot(id)); L.append(s); });
  L.append(h('span', { class: 'tide', 'data-y': LAYOUT.bandTop, style: '--c:var(--dim)' }, 'Shared tides'));
  TIDES.forEach(id => L.append(h('span', { class: 'tide', 'data-y': LAYOUT.tides[id].ruleY, style: '--c:var(--' + id + ')' }, h('i'), FIELD_NAME[id], fitDot(id))));
  const R = $('#ruler'); R.textContent = '';
  for (let y = 2016; y <= 2026; y++) R.append(h('span', { 'data-t': y }, String(y)));
  R.append(h('span', { class: 'now', 'data-t': NOW }, 'now'));
  const lg = $('#legend'); lg.textContent = '';
  lg.append(h('span', null, '● did'), h('span', null, '━ walked'), h('span', null, '○ noticed'), h('span', null, '╱ dropped'), h('span', { class: 'hide-s' }, 'thicker = more open for you'), h('span', { class: 'hide-s' }, 'darker = worth more to you'), h('span', { class: 'hide-s' }, 'broken = costly for you'));
}
function ensureVisible(b) {
  const r = cvwrap.getBoundingClientRect();
  const sx = vt.x + b.x0 * vt.s, sy = vt.y + b.y * vt.s;
  if (sx < 24 || sx > r.width - 24 || sy < 40 || sy > r.height - 20) { vt.x += r.width / 2 - sx; vt.y += r.height / 2 - sy; userMoved = true; applyView(); }
}
function bottomChrome() {
  const r = cvwrap.getBoundingClientRect(); let top = r.bottom;
  ['#legend', '#note'].forEach(q => { const e = $(q); if (e && !e.hidden && e.offsetParent) top = Math.min(top, e.getBoundingClientRect().top); });
  return Math.max(0, r.bottom - top) + 8;
}
function size() { return { w: cvwrap.clientWidth, h: cvwrap.clientHeight }; }
function fitScale() { const z = size(); return clamp(Math.min((z.w - 24) / WW, (z.h - 36 - (z.w >= 600 ? bottomChrome() : 0)) / LAYOUT.H), 0.12, 1.4); }
let fitting = false, fitDepth = 0;
function fit() {
  const z = size(); if (!z.w || !z.h) return;
  let s = fitScale();
  if (z.w >= 600 && !fitting) {
    const avail = z.h - 36 - bottomChrome(), want = clamp(STRETCH * avail / (LAYOUT.H * s), 1, 2.4);
    if (Math.abs(want - STRETCH) > 0.03 && fitDepth < 3) { STRETCH = want; fitting = true; fitDepth++; try { buildCanvas(); } finally { fitting = false; } fit(); fitDepth = 0; return; }
  } else if (z.w < 600 && STRETCH !== 1 && !fitting) { STRETCH = 1; fitting = true; try { buildCanvas(); } finally { fitting = false; } return; }
  if (z.w < 600) { s = Math.max(s, 0.5); vt = { s, x: 8 - tx(2017.5) * s, y: 30 }; if (LAYOUT.H * s < z.h - 36) vt.y = 30 + (z.h - 36 - LAYOUT.H * s) / 2; }
  else vt = { s, x: (z.w - WW * s) / 2, y: 28 + Math.max(0, (z.h - 36 - bottomChrome() - LAYOUT.H * s) / 2) };
  userMoved = false; applyView(true);
}
function clampView() {
  const z = size();
  vt.s = clamp(vt.s, Math.max(0.1, fitScale() * 0.7), 4);
  vt.x = clamp(vt.x, z.w - 80 - WW * vt.s, 80);
  vt.y = clamp(vt.y, z.h - 80 - LAYOUT.H * vt.s, 40);
}
function applyView(force) {
  if (!world) return;
  clampView();
  world.setAttribute('transform', 'translate(' + vt.x.toFixed(2) + ' ' + vt.y.toFixed(2) + ') scale(' + vt.s.toFixed(4) + ')');
  if (force || vt.s !== lastS) {
    lastS = vt.s;
    const inv = 1 / vt.s;
    glyphs.forEach(g => g.setAttribute('transform', 'translate(' + g._x + ' ' + g._y + ') scale(' + inv.toFixed(4) + ')'));
    labs.forEach(l => { const px = l._w * vt.s - 6, n = Math.max(0, Math.floor(px / 6.6)); l.textContent = l._full.length <= n ? l._full : n >= 12 ? l._full.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : ''; });
    cv.classList.toggle('show-labels', vt.s >= 1.15);
    cv.classList.toggle('show-om', vt.s >= 0.2);
  }
  const R = $('#ruler').children;
  for (let i = 0; i < R.length; i++) R[i].style.left = (vt.x + tx(+R[i].dataset.t) * vt.s).toFixed(1) + 'px';
  const Ls = $('#labels').children;
  for (let i = 0; i < Ls.length; i++) { const y = vt.y + (+Ls[i].dataset.y) * vt.s - 21; Ls[i].style.top = y + 'px'; Ls[i].style.display = y < 26 ? 'none' : ''; }
  declutter();
}
const MCTX = document.createElement('canvas').getContext('2d'), TW = new Map();
function textW(t) {
  if (!TW.has(t)) { MCTX.font = '500 12.5px ' + getComputedStyle(document.body).fontFamily; TW.set(t, MCTX.measureText(t).width); }
  return TW.get(t);
}
// hide labels that would overlap on screen, keeping omissions and the highest-worth paths
function declutter() {
  const all = vt.s >= 1.15, om = vt.s >= 0.2, z = size();
  const placed = [], cr = cvwrap.getBoundingClientRect();
  const tags = [...document.querySelectorAll('#labels span')].filter(t => t.style.display !== 'none').map(t => { const r = t.getBoundingClientRect(); return { x: r.left - cr.left - 4, y: r.top - cr.top - 2, w: r.width + 8, h: r.height + 4 }; });
  const hit = (x, y, w, hh, list) => list.some(o => x < o.x + o.w && o.x < x + w && y < o.y + o.h && o.y < y + hh);
  labs.slice().sort((p, q) => q._pri - p._pri).forEach(l => {
    const b = l._b, shown = all || (om && l._key);
    let clash = false;
    if (shown && l.textContent) {
      const x0s = vt.x + (b.x0 + 30) * vt.s, sh = clamp(8 - x0s, 0, Math.max(0, l._w * vt.s - 60));
      l.setAttribute('x', sh.toFixed(1));
      const x = x0s + sh, y = vt.y + b.y * vt.s - 22, w = textW(l.textContent) + 10, hh = 19;
      if (x + w > -200 && x < z.w + 200 && y + hh > -50 && y < z.h + 50) {
        let xx = x;
        const tg = tags.find(o => xx < o.x + o.w && o.x < xx + w && y < o.y + o.h && o.y < y + hh);
        if (tg) { const nx = tg.x + tg.w + 4, extra = nx - xx; if (sh + extra <= Math.max(0, l._w * vt.s - 40)) { xx = nx; l.setAttribute('x', (sh + extra).toFixed(1)); } }
        clash = hit(xx, y, w, hh, tags) || hit(xx, y, w, hh, placed);
        if (!clash) placed.push({ x: xx, y, w, h: hh });
      }
    }
    l.classList.toggle('clash', clash);
  });
}
// nearest branch to a screen point, so taps don't need to land on a hairline
function nearestBranch(px, py, tol) {
  const wx = (px - vt.x) / vt.s, wy = (py - vt.y) / vt.s;
  const segD = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; const t = L ? clamp(((wx - ax) * dx + (wy - ay) * dy) / L, 0, 1) : 0; return Math.hypot(wx - ax - t * dx, wy - ay - t * dy); };
  const keyset = new Set(KEYORDER), all = vt.s >= 1.15;
  let best = null, bd = Infinity;
  BETS.forEach(b => {
    if (b._x1 == null) return;
    let d = Math.min(segD(b.x0, b.ruleY, b.x0 + 28, b.y), segD(b.x0 + 28, b.y, b._x1, b.y)) * vt.s;
    if (!all && keyset.size && !keyset.has(b.id)) d = d * 2.5 + 10;
    if (d < bd) { bd = d; best = b; }
  });
  return bd <= tol ? best : null;
}
function zoomAt(f, px, py) {
  const z = size(); if (px == null) { px = z.w / 2; py = z.h / 2; }
  const ns = clamp(vt.s * f, Math.max(0.1, fitScale() * 0.7), 4), k = ns / vt.s;
  vt.x = px - (px - vt.x) * k; vt.y = py - (py - vt.y) * k; vt.s = ns; userMoved = true; applyView();
}
// pointer handling
{
  const ptrs = new Map(); let drag = null, pinch = null, lastPtr = 'mouse';
  const dist = () => { const a = [...ptrs.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); };
  const mid = () => { const a = [...ptrs.values()], r = cvwrap.getBoundingClientRect(); return { x: (a[0].x + a[1].x) / 2 - r.left, y: (a[0].y + a[1].y) / 2 - r.top }; };
  cv.addEventListener('click', e => {
    if (justDragged || (e.target.closest && e.target.closest('.en.link'))) return;
    const hitL = e.target.closest && e.target.closest('.lab');
    if (hitL && hitL.dataset.id) { openPeek('path', hitL.dataset.id); return; }
    const hitG = e.target.closest && e.target.closest('.br');
    if (hitG && (hitG.classList.contains('key') || lastPtr === 'mouse' || vt.s >= 1.15)) { openPeek('path', hitG.dataset.id); return; }
    const r = cvwrap.getBoundingClientRect();
    const b = nearestBranch(e.clientX - r.left, e.clientY - r.top, lastPtr === 'mouse' ? 10 : 24);
    if (b) openPeek('path', b.id);
  });
  cv.addEventListener('pointerdown', e => {
    lastPtr = e.pointerType;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, vx: vt.x, vy: vt.y, id: e.pointerId, on: false };
    else if (ptrs.size === 2) { drag = null; pinch = { d: dist() || 1 }; }
  });
  cv.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size >= 2) {
      const d = dist(), m = mid(); zoomAt(d / pinch.d, m.x, m.y); pinch.d = d; justDragged = true; return;
    }
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on && Math.hypot(dx, dy) > 5) { drag.on = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } cv.classList.add('drag'); }
      if (drag.on) { vt.x = drag.vx + dx; vt.y = drag.vy + dy; userMoved = true; justDragged = true; applyView(); }
    }
  });
  const up = e => {
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (drag && e.pointerId === drag.id) { drag = null; cv.classList.remove('drag'); }
    if (!ptrs.size) setTimeout(() => { justDragged = false; }, 60);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    const r = cvwrap.getBoundingClientRect(), k = e.deltaMode === 1 ? 16 : 1;
    zoomAt(Math.exp(-e.deltaY * k * (e.ctrlKey ? 0.01 : 0.0016)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  cvwrap.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('button.act')) return;
    const st = 60; let used = true;
    if (e.key === '+' || e.key === '=') zoomAt(1.25); else if (e.key === '-') zoomAt(0.8); else if (e.key === '0') fit();
    else if (e.key === 'ArrowLeft') { vt.x += st; userMoved = true; applyView(); } else if (e.key === 'ArrowRight') { vt.x -= st; userMoved = true; applyView(); }
    else if (e.key === 'ArrowUp') { vt.y += st; userMoved = true; applyView(); } else if (e.key === 'ArrowDown') { vt.y -= st; userMoved = true; applyView(); }
    else used = false;
    if (used) e.preventDefault();
  });
}
document.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => {
  const z = b.dataset.z; if (z === 'in') zoomAt(1.3); else if (z === 'out') zoomAt(1 / 1.3); else fit();
}));
if (window.ResizeObserver) new ResizeObserver(() => { if (!world) return; if (!userMoved) fit(); else applyView(true); }).observe(cvwrap);

// ---------------------------------------------------------------- words
const pick = (v, list) => list[clamp(Math.floor(v * 5), 0, 4)];
const WORDS = {
  open: v => pick(v, ['hardly', 'narrowly', 'partly', 'fairly', 'wide']),
  cost: v => pick(v, ['light for you', 'modest for you', 'real for you', 'heavy for you', 'steep for you']),
  odds: v => pick(v, ['slim', 'low', 'middling', 'decent', 'good']),
  worth: v => pick(v, ['little to you', 'some to you', 'a fair amount to you', 'a lot to you', 'a great deal to you'])
};
const dots = v => h('span', { class: 'dots', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(i => h('i', { class: i <= clamp(Math.floor(v * 5), 0, 4) ? 'on' : '' })));
const BODY = ['none', 'light', 'real', 'heavy'], TIES = ['none', 'light', 'real', 'heavy'], REV = ['no way back', 'hard to undo', 'mostly undoable', 'easy to undo'];
const rng = (a, unit, fmt) => {
  if (!Array.isArray(a) || a.length < 2 || a.some(x => typeof x !== 'number')) return null;
  const f = fmt || (x => String(x));
  return a[0] === a[1] ? f(a[0]) + unit : f(a[0]) + ' to ' + f(a[1]) + unit;
};
const money = x => '$' + Math.round(x).toLocaleString('en-US');
const LEANWORD = l => l > 0.5 ? 'eases most paths' : l > 0.15 ? 'helps a little' : l < -0.5 ? 'narrows most paths' : l < -0.15 ? 'weighs a little' : 'mostly neutral';

// ---------------------------------------------------------------- peek
const peek = $('#peek'), peekBody = $('#peekbody');
let peekState = null, lastFocus = null;
function srcLink(u) {
  let label = u; try { const x = new URL(u); label = x.hostname.replace(/^www\./, '') + (x.pathname.length > 1 ? clip(x.pathname, 38) : ''); } catch (e) { /* keep */ }
  return h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, label);
}
function quoteBlock(q) { return h('blockquote', null, '“' + q + '”'); }
function factorBlock(A, f, small) {
  const F = A.factors[f]; if (!F) return null;
  return h('div', { class: 'fac' },
    h('div', null, h('b', null, FACTOR_LABEL[f]), ' · ', LEANWORD(F.lean), h('span', { class: 'conf' }, F.confidence === 'low' ? 'unclear from the writing' : F.confidence + ' confidence')),
    h('div', null, F.read), F.quotes.map(quoteBlock));
}
function peekPath(id, keep) {
  const b = BYID[id]; if (!b) return;
  const r = rec(id), P = b.path, bt = b.bet, A = view && view.reading && view.reading.A;
  const f = fieldsOf(b);
  const nodes = [];
  nodes.push(h('h2', null, b.title));
  nodes.push(h('div', { class: 'meta' }, h('span', null, 'Open ' + windowText(b).replace(' to ', ' – ')), f.map(x => h('span', { class: 'fd', style: '--c:var(--' + x + ')' }, h('i'), FIELD_NAME[x] || x))));
  nodes.push(h('h3', null, 'For you', h('small', null, 'read from your notebook · fuzzy')));
  if (view && view.kind === 'example') nodes.push(h('p', { class: 'muted' }, 'This is the example notebook’s reading, for a made-up person.'));
  if (r) {
    nodes.push(h('div', { class: 'rows' },
      [['Open', 'open'], ['Cost', 'cost'], ['Odds', 'odds'], ['Worth', 'worth']].map(([k, key]) => h('div', { class: 'row' }, h('span', { class: 'k' }, k), dots(r[key]), h('span', null, WORDS[key](r[key]))))));
    if (r.why) nodes.push(h('p', { class: 'why' }, r.why));
    nodes.push(h('p', { class: 'muted' }, r.walked === 'yes' ? 'The notebook says you walked this.' : r.walked === 'partly' ? 'The notebook says you walked a smaller version of this.' : 'Nothing in the notebook says you walked this.'));
    const ents = A ? A.entries.filter(e => e.pathId === id && e.quote) : [];
    if (ents.length) {
      nodes.push(h('h3', null, 'In your notebook'));
      ents.forEach(e => nodes.push(h('div', { class: 'fac' }, h('div', null, h('b', null, cap({ did: 'did', noticed: 'noticed', dropped: 'dropped', considered: 'considered' }[e.kind])), ' · ' + Math.floor(e.year)), quoteBlock(e.quote))));
    }
    if (A && r.leans.length) {
      nodes.push(h('h3', null, 'What moved it'));
      r.leans.forEach(l => nodes.push(A.factors[l] ? factorBlock(A, l) : traitBlock(A, l)));
      if (r.leans.every(l => (A.factors[l] || traitOf(A, l) || { confidence: 'low' }).confidence === 'low')) nodes.push(h('p', { class: 'muted' }, 'Your writing is thin on what matters most here, so this stays close to the research baseline.'));
    }
  } else {
    nodes.push(h('p', { class: 'muted' }, view && view.kind === 'none' && sample && !notGranted ? 'Not read yet. Press Read and this path will be judged for you.' : 'No reading for this path yet, so only the research below applies.'));
  }
  if (P) {
    const t = P.takes || {};
    nodes.push(h('h3', null, 'What it takes'));
    const kv = [];
    const add = (k, v) => { if (v) { kv.push(h('dt', null, k)); kv.push(h('dd', null, v)); } };
    add('Hours a week', rng(t.hoursWeek, ''));
    add('Years', rng(t.years, ''));
    add('Money', rng(t.money, '', money));
    add('Body', typeof t.body === 'number' ? BODY[clamp(t.body, 0, 3)] : null);
    add('Ties', typeof t.ties === 'number' ? TIES[clamp(t.ties, 0, 3)] : null);
    add('Reversible', typeof t.reversible === 'number' ? REV[clamp(t.reversible, 0, 3)] : null);
    add('Gives up', t.forgoes);
    if (kv.length) nodes.push(h('dl', { class: 'kv' }, kv));
    if (P.leaves) { nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'Leaves you with. '), P.leaves)); }
    if (P.for) { nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'For. '), P.for)); }
    if (P.placeNote) nodes.push(h('p', { class: 'muted' }, 'Place: ' + P.placeNote));
  }
  nodes.push(h('h3', null, 'Known then'));
  if (bt.evidenceThen) nodes.push(h('p', null, bt.evidenceThen));
  if (bt.who) nodes.push(h('p', { class: 'muted' }, 'Who it suits: ' + bt.who));
  if (bt.cost) nodes.push(h('p', { class: 'muted' }, 'Cost in the research: ' + bt.cost));
  if (bt.baseRate) nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'Base rate. '), bt.baseRate));
  if (bt.outcomes) nodes.push(h('dl', { class: 'kv' }, [['Low', bt.outcomes.low], ['Typical', bt.outcomes.typical], ['High', bt.outcomes.high]].filter(x => x[1]).map(x => [h('dt', null, x[0]), h('dd', null, x[1])])));
  const srcs = [].concat((P && P.sources) || [], bt.sources || []).filter(safeUrl).filter((u, i, a) => a.indexOf(u) === i);
  if (srcs.length) { nodes.push(h('h3', null, 'Sources')); nodes.push(h('ul', { class: 'src' }, srcs.map(u => h('li', null, srcLink(u))))); }
  nodes.push(h('p', { class: 'muted', style: 'margin-top:14px' }, 'Research confidence: ' + (bt.confidence || 'unknown') + (P && P.confidence ? ' (process notes: ' + P.confidence + ')' : '') + '.'));
  show(nodes, keep);
}
function traitOf(A, name) { return A.sheet && A.sheet.traits.find(t => t.name === name); }
function traitBlock(A, name) {
  const t = traitOf(A, name); if (!t) return null;
  return h('div', { class: 'fac' }, h('div', null, h('b', null, cap(t.name)), ' \u00b7 ' + TRAITWORD(t.level), h('span', { class: 'conf' }, t.confidence === 'low' ? 'unclear from the writing' : t.confidence + ' confidence')), h('div', null, t.read), t.quotes.map(quoteBlock));
}
const TRAITWORD = v => v < 0.2 ? 'very low' : v < 0.4 ? 'lowish' : v < 0.6 ? 'middling' : v < 0.8 ? 'fairly high' : 'high';
function peekCharacter(keep) {
  const rd = view && view.reading, S = rd && rd.A.sheet, nodes = [h('h2', null, 'Character')];
  if (!S) {
    nodes.push(h('p', { class: 'muted' }, rd ? 'This reading has no character sheet. Press Read again to add one.' : 'Nothing has been read yet. Write in the notebook and press Read, and a sheet of how you tend to work will appear here, with your own words as the evidence.'));
    return show(nodes, keep);
  }
  nodes.push(h('p', { class: 'muted' }, (view.kind === 'example' ? 'The example notebook\u2019s sheet, for a made-up person. ' : 'Inferred from what you kept doing and what you dropped. ') + 'No trait is good or bad: different people suit different paths. To correct it, write more.'));
  if (S.archetype) nodes.push(h('p', { class: 'why', style: 'font-size:17px;margin:14px 0 4px' }, S.archetype));
  nodes.push(h('h3', null, 'Traits', h('small', null, 'tap one for the words behind it')));
  S.traits.forEach(t => nodes.push(h('details', { class: 'trait' },
    h('summary', null, h('span', { class: 'tn' }, cap(t.name)), h('span', { class: 'bar', role: 'img', 'aria-label': TRAITWORD(t.level) + ', ' + t.confidence + ' confidence' }, h('i', { style: 'width:' + Math.round(t.level * 100) + '%' })), h('span', { class: 'tc' }, t.confidence === 'low' ? 'unsure' : t.confidence)),
    h('div', { class: 'tb' }, h('div', null, cap(TRAITWORD(t.level)) + '. ' + t.read), t.quotes.length ? t.quotes.map(quoteBlock) : h('div', { class: 'muted' }, 'No words of yours to point to.')))));
  nodes.push(h('h3', null, 'What suits you', h('small', null, 'strongest first')));
  S.suits.slice().sort((a, b) => b.fit - a.fit).forEach(x => nodes.push(h('div', { class: 'fac' },
    h('div', { class: 'row', style: 'grid-template-columns:110px 62px 1fr' }, h('b', { style: 'font-weight:500;display:inline-flex;align-items:center;gap:6px' }, h('span', { class: 'fd', style: '--c:var(--' + x.domain + ')' }, h('i')), FIELD_NAME[x.domain] || x.domain), dots(x.fit), h('span', null, pick(x.fit, ['poor fit', 'weak fit', 'some fit', 'good fit', 'strong fit']))),
    x.why ? h('div', null, x.why) : null)));
  show(nodes, keep);
}
function peekReading(keep) {
  const rd = view && view.reading, nodes = [h('h2', null, 'How it reads you')];
  if (!rd) {
    nodes.push(h('p', { class: 'muted' }, 'Nothing has been read yet. Write in the notebook and press Read. Everything it infers will show up here, with your own words as the evidence.'));
    return show(nodes, keep);
  }
  const A = rd.A;
  nodes.push(h('p', { class: 'muted' }, view.kind === 'example' ? 'This is the reading of the example notebook, a made-up person.' : 'Read from your notebook. Nothing here is a form: if something is wrong, write more and read again.'));
  nodes.push(h('h3', null, 'Your situation'));
  FACTORS.forEach(f => nodes.push(factorBlock(A, f)));
  nodes.push(h('h3', null, 'What seems to matter to you', h('small', null, A.values.confidence + ' confidence')));
  const vw = v => v == null ? 'can’t tell' : v < 0.2 ? 'hardly there' : v < 0.4 ? 'some' : v < 0.6 ? 'matters' : v < 0.8 ? 'matters a lot' : 'comes first';
  nodes.push(h('div', { class: 'rows' }, VALUE_KEYS.map(k => h('div', { class: 'row' }, h('span', { class: 'k' }, cap(k)), A.values[k] == null ? h('span') : dots(A.values[k]), h('span', null, vw(A.values[k]))))));
  A.values.quotes.forEach(q => nodes.push(quoteBlock(q)));
  if (A.unknown.length) {
    nodes.push(h('h3', null, 'What it can’t tell', h('small', null, 'write about these and it reads you better')));
    nodes.push(h('ul', null, A.unknown.map(u => h('li', null, u))));
  }
  const n = Object.keys(rd.paths).length;
  nodes.push(h('p', { class: 'muted', style: 'margin-top:18px' }, A.entries.length + ' dated things found in the writing. ' + n + ' of ' + BETS.length + ' paths judged.'));
  show(nodes, keep);
}
function show(nodes, keep) {
  const top = keep ? peekBody.scrollTop : 0;
  peekBody.textContent = ''; peekBody.append.apply(peekBody, nodes.filter(Boolean)); peekBody.scrollTop = top;
}
function openPeek(kind, id, keep) {
  if (!keep) lastFocus = document.activeElement;
  peekState = { kind, id };
  if (kind === 'path') peekPath(id, keep); else if (kind === 'character') peekCharacter(keep); else peekReading(keep);
  peek.hidden = false;
  peek.setAttribute('aria-label', kind === 'path' ? (BYID[id] || {}).title || 'Path' : kind === 'character' ? 'Character' : 'How it reads you');
  $('#howBtn').setAttribute('aria-pressed', String(kind === 'how'));
  selId = kind === 'path' ? id : null;
  cv.querySelectorAll('.br').forEach(g => g.classList.toggle('sel', g.dataset.id === selId));
  labs.forEach(l => l.classList.toggle('hov', l.dataset.id === selId));
  const nav = $('#peeknav'); nav.hidden = kind !== 'path';
  if (kind === 'path') {
    if (!navList || !navList.includes(id)) navList = KEYORDER.includes(id) ? KEYORDER : ORDER;
    const list = navList, i = list.indexOf(id);
    $('#peekCount').textContent = (i + 1) + ' of ' + list.length + (list === KEYORDER ? ' marked' : '');
    $('#peekPrev').disabled = i <= 0; $('#peekNext').disabled = i < 0 || i >= list.length - 1;
  }
  if (!keep) $('#peekClose').focus({ preventScroll: true });
}
function stepPeek(dir) {
  if (!peekState || peekState.kind !== 'path') return;
  const id = peekState.id, list = navList || ORDER, n = list[list.indexOf(id) + dir];
  if (n) { openPeek('path', n, false); const b = BYID[n]; if (b && b.x0 != null) ensureVisible(b); $(dir < 0 ? '#peekPrev' : '#peekNext').focus({ preventScroll: true }); }
}
function closePeek() {
  if (peek.hidden) return;
  const was = selId && BYID[selId];
  peek.hidden = true; peekState = null; selId = null; navList = null;
  if (was && was.x0 != null) { const z = size(); vt.x = z.w / 2 - (was.x0 + 60) * vt.s; vt.y = z.h / 2 - was.y * vt.s; userMoved = true; applyView(); }
  $('#howBtn').setAttribute('aria-pressed', 'false');
  cv.querySelectorAll('.br.sel').forEach(g => g.classList.remove('sel'));
  labs.forEach(l => l.classList.remove('hov'));
  if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
$('#peekClose').addEventListener('click', closePeek);
$('#peekPrev').addEventListener('click', () => stepPeek(-1));
$('#peekNext').addEventListener('click', () => stepPeek(1));
$('#charBtn').addEventListener('click', () => { if (peekState && peekState.kind === 'character') closePeek(); else openPeek('character'); });
$('#howBtn').addEventListener('click', () => { if (peekState && peekState.kind === 'how') closePeek(); else openPeek('how'); });

// ---------------------------------------------------------------- notebook UI
const ta = $('#text');
function autosize() { ta.style.height = 'auto'; ta.style.height = Math.max(260, ta.scrollHeight + 2) + 'px'; }
function paintText() {
  const ex = state.showExample && !store.text.trim();
  ta.value = ex && EX ? EX.text : store.text;
  autosize();
}
ta.addEventListener('input', () => {
  if (ta.readOnly) return;
  store.text = ta.value; autosize(); saveSoon(); refreshView(false);
});
$('#startOwn').addEventListener('click', () => { state.showExample = false; store.text = ''; ta.value = ''; paintText(); refreshView(true); ta.focus(); });
window.addEventListener('resize', autosize);
$('#readBtn').addEventListener('click', () => runRead(false));
$('#noteX').addEventListener('click', () => { noteOff = true; $('#note').hidden = true; if (!userMoved) fit(); });

// tabs
function showTab(name) {
  $('#main').dataset.tab = name;
  $('#tabNb').setAttribute('aria-selected', String(name === 'notebook'));
  $('#tabPaths').setAttribute('aria-selected', String(name === 'paths'));
  if (name === 'paths') requestAnimationFrame(() => { if (!userMoved) fit(); else applyView(true); });
}
document.querySelectorAll('#tabs [data-tab]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

// menu
const menu = $('#menu'), more = $('#moreBtn');
let clearArmed = false;
function setMenu(open) {
  menu.hidden = !open; more.setAttribute('aria-expanded', String(open));
  if (!open) { clearArmed = false; menu.querySelector('[data-m="clear"]').textContent = 'Clear notebook'; }
}
more.addEventListener('click', e => { e.stopPropagation(); setMenu(menu.hidden); if (!menu.hidden) menu.querySelector('button').focus(); });
document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== more) setMenu(false); });
let themeMode = 'auto';
try { themeMode = localStorage.getItem('lookback.theme') || 'auto'; } catch (e) { /* ignore */ }
function applyTheme() {
  if (themeMode === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', themeMode);
  menu.querySelector('[data-m="theme"]').textContent = 'Theme: ' + themeMode;
}
menu.addEventListener('click', e => {
  const m = e.target.closest('button') && e.target.closest('button').dataset.m; if (!m) return;
  if (m === 'theme') { themeMode = themeMode === 'auto' ? 'light' : themeMode === 'light' ? 'dark' : 'auto'; try { localStorage.setItem('lookback.theme', themeMode); } catch (x) { /* ignore */ } applyTheme(); return; }
  if (m === 'export') {
    const blob = new Blob([JSON.stringify(store, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'lookback-v3.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setMenu(false); return;
  }
  if (m === 'import') { $('#file').click(); setMenu(false); return; }
  if (m === 'clear') {
    if (!clearArmed) { clearArmed = true; e.target.textContent = 'Really clear everything?'; return; }
    store = { v: 3, text: '', readings: {}, lastKey: null }; saveNow(); state.showExample = true; paintText(); setMenu(false); refreshView(true); say('Cleared.', 1800);
  }
});
$('#file').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f) return;
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const o = JSON.parse(String(fr.result));
      if (!o || typeof o.text !== 'string') throw new Error('not a notebook');
      const ns = { v: 3, text: o.text.slice(0, 200000), readings: {}, lastKey: null };
      if (o.readings && typeof o.readings === 'object') for (const k in o.readings) { const r = normReading(o.readings[k], null); if (r) ns.readings[k] = r; }
      ns.lastKey = ns.readings[o.lastKey] ? o.lastKey : null;
      store = ns; saveNow(); state.showExample = !store.text.trim(); paintText(); refreshView(true); say('Imported.', 2000);
    } catch (x) { say('That file isn’t a Lookback notebook.', 3500); }
  };
  fr.readAsText(f);
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!menu.hidden) { setMenu(false); more.focus(); return; }
  if (!peek.hidden) { e.preventDefault(); closePeek(); }
});

// ---------------------------------------------------------------- start
applyTheme();
paintText();
view = computeView();
buildCanvas();
refreshView(true);
getSample().then(s => {
  updateChrome();
  if (s && !autoTried && store.text.trim() && !store.readings[hash(store.text.trim())]) { autoTried = true; runRead(true); }
});

// small hook for testing
window.__lookback = { fit, openPeek, closePeek, showTab, get view() { return view; } };
}
