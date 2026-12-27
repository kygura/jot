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
// fields the person wrote about that are not among the researched ones: they get their own lanes, per reading
let XL = [];
const fname = id => FIELD_NAME[id] || (XL.find(x => x.id === id) || {}).name || cap(String(id).replace(/-/g, ' '));
const fcol = id => { if (FIELD_NAME[id]) return 'var(--' + id + ')'; const i = XL.findIndex(x => x.id === id); return i >= 0 ? 'var(--x' + (i % 6) + ')' : 'var(--other)'; };
const laneIds = () => LANES.concat(XL.map(x => x.id));
const slug = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '');
const FACTOR_SHORT = { temperament: 'temper', class: 'money', culture: 'culture', place: 'moved', language: 'language', body: 'body', network: 'network', obligations: 'duties', knowledge: 'learned', persistence: 'stuck with it' };
const PLACE_KINDS = ['big city', 'mid-size city', 'town', 'rural'];
const DAY = 86400000;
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
// each quality's two ends, low then high: neither end is better
const POLES = { 'conscientiousness': ['loose', 'thorough'], 'risk appetite': ['cautious', 'bold'], 'openness': ['set in ways', 'curious'], 'extraversion': ['private', 'outgoing'], 'agreeableness': ['blunt', 'accommodating'], 'steadiness under pressure': ['rattled', 'steady'], 'patience with slow feedback': ['needs it fast', 'can wait years'], 'need for novelty': ['likes the familiar', 'restless'], 'tolerance for obscurity': ['needs an audience', 'fine unseen'], 'competitiveness': ['self-paced', 'competitive'], 'physical durability': ['fragile', 'hardy'] };
const TRAITS = ['conscientiousness', 'risk appetite', 'openness', 'extraversion', 'agreeableness', 'steadiness under pressure', 'patience with slow feedback', 'need for novelty', 'tolerance for obscurity', 'competitiveness', 'physical durability'];
const SUIT_DOMAINS = ['writing', 'music', 'markets', 'athletics', 'ai', 'crypto', 'conventional'];
const VALUE_KEYS = ['money', 'freedom', 'craft', 'standing', 'health', 'people'];
const KINDS = ['did', 'noticed', 'dropped', 'considered'];
const CONF = ['low', 'medium', 'high'];
const yearOf = ms => { const d = new Date(ms); return d.getFullYear() + (d.getMonth() + (d.getDate() - 1) / 31) / 12; };
// today, as a year with a fraction. Everything that says "now", and every span of years on the page, follows it.
const NOW = yearOf(Date.now()), YEAR = Math.floor(NOW), FAR = YEAR + 9;
// A window with no end yet was open when somebody last looked: the research, a reading, a refresh. `seen` is that day.
const CHECKED = yearOf(Date.parse(window.LOOKBACK_CHECKED));
const openAt = (z, seen) => z >= seen - 0.1;
const upTo = seen => (NOW - seen <= 1 ? 'now' : 'at least ' + MON[Math.min(11, Math.floor((seen % 1) * 12))] + ' ' + Math.floor(seen));

const STATIC_BETS = [];
let BETS = [];
let BYID = {};
function mkBet(b, kind, home, fields, extra, path, more) {
  const seen = more && more.exAt ? yearOf(more.exAt) : CHECKED, on = openAt(b.open[1], seen);
  return Object.assign({ id: b.id, title: b.title, a: b.open[0], z: on ? Math.max(b.open[1], NOW) : b.open[1], on, seen, kind, home, fields, extra: extra || [], bet: b, path: path || null, upd: null, row: 0, x0: 0, y: 0, ruleY: 0 }, more || {});
}
SH.forEach(s => (s.bets || []).forEach(b => STATIC_BETS.push(mkBet(b, 'shared', s.id, [s.id], [], PA[b.id]))));
DM.forEach(d => (d.bets || []).forEach(b => STATIC_BETS.push(mkBet(b, 'domain', d.id, [d.id], [], PA[b.id]))));
CR.forEach(b => STATIC_BETS.push(mkBet(b, 'cross', (b.domains || ['writing'])[0], (b.domains || ['writing']).slice(), b.shared || [], PA[b.id])));
const IDS = STATIC_BETS.map(b => b.id);
const IDSET = new Set(IDS);
BETS = STATIC_BETS.slice(); STATIC_BETS.forEach(b => { BYID[b.id] = b; });

// waves -> lane intensity. The figures are fetched when the page opens (/api/waves); until then, or where a source
// didn't answer, a lane is a plain line.
let WAVES = null, wavesErr = '';
function interp(points, t) {
  if (!points || !points.length || t < points[0][0] - 0.1) return 0;
  const end = points[points.length - 1][0]; if (t > Math.min(NOW, end + 0.35)) return 0; // nothing is known after the last figure
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    if (t <= points[i][0]) { const p = points[i - 1], q = points[i]; return p[1] + (q[1] - p[1]) * ((t - p[0]) / (q[0] - p[0] || 1)); }
  }
  return points[points.length - 1][1];
}
function laneWave(id) {
  const ws = (WAVES || []).filter(w => w.lane === id);
  return t => ws.reduce((m, w) => Math.max(m, interp(w.points, t)), 0);
}

// ---------------------------------------------------------------- layout (world units)
const Y0 = 2016, Y1 = YEAR + 2.3, XS = 118, X0 = 60, ROW = 5.5, ROWE = 32;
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
  LAYOUT.lanes = {};
  laneIds().forEach(id => { LAYOUT.lanes[id] = place(id, BETS.filter(b => b.kind !== 'shared' && b.home === id), false); });
  LAYOUT.bandTop = cur + 2 * k; cur += 30 * k;
  TIDES.forEach(id => { LAYOUT.tides[id] = place(id, BETS.filter(b => b.kind === 'shared' && b.home === id), true); });
  LAYOUT.H = cur + 14;
}
doLayout(new Set());
const HOMEY = id => (LAYOUT.lanes[id] || LAYOUT.tides[id] || {}).ruleY;

// ---------------------------------------------------------------- dates, spans, conditions
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON = MONTHS.map(m => m.slice(0, 3));
const dayIdx = (y, m, d) => Math.round(Date.UTC(y, m, d) / DAY);
const idxDate = i => new Date(i * DAY);
const idxIso = i => idxDate(i).toISOString().slice(0, 10);
function isoIdx(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === 'string' ? s : '');
  if (!m) return NaN;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), d = new Date(t);
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? Math.round(t / DAY) : NaN;
}
// a day as a year with a fraction, the unit the canvas and the reading use
function idxYear(i) {
  const y = idxDate(i).getUTCFullYear(), a = dayIdx(y, 0, 1), z = dayIdx(y + 1, 0, 1);
  return y + (i - a) / (z - a);
}
const dowMon = i => (idxDate(i).getUTCDay() + 6) % 7;
const TODAY_I = (() => { const n = new Date(); return dayIdx(n.getFullYear(), n.getMonth(), n.getDate()); })();
const CAL_Y0 = 2016, CAL_Y1 = YEAR;
const monthStartI = (y, m) => dayIdx(y, m, 1), monthEndI = (y, m) => dayIdx(y, m + 1, 1) - 1;
const dayText = (i, yr) => { const d = idxDate(i); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + (yr ? ' ' + d.getUTCFullYear() : ''); };
function rangeText(a, b) {
  const A = idxDate(a), B = idxDate(b);
  if (a === b) return dayText(a, true);
  if (A.getUTCFullYear() === B.getUTCFullYear()) return dayText(a, false) + ' – ' + dayText(b, true);
  return dayText(a, true) + ' – ' + dayText(b, true);
}
// "3 weeks in March 2020": the length said at the zoom it is felt in
function lengthText(a, b) {
  const n = b - a + 1, A = idxDate(a), B = idxDate(b);
  const sameM = A.getUTCFullYear() === B.getUTCFullYear() && A.getUTCMonth() === B.getUTCMonth();
  const whole = A.getUTCDate() === 1 && idxDate(b + 1).getUTCDate() === 1;
  const my = d => MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  const plural = (k, w) => k + ' ' + w + (k === 1 ? '' : 's');
  if (whole && sameM) return my(A);
  if (whole) return A.getUTCFullYear() === B.getUTCFullYear() ? MONTHS[A.getUTCMonth()] + ' to ' + my(B) : my(A) + ' to ' + my(B);
  if (n === 1) return dayText(a, true);
  const where = sameM ? ' in ' + my(A) : ' from ' + dayText(a, true);
  if (n < 7) return plural(n, 'day') + where;
  if (n < 84) return plural(Math.max(1, Math.round(n / 7)), 'week') + where;
  return plural(Math.max(1, Math.round(n / 30.44)), 'month') + ' from ' + my(A);
}
// Moments of known market dislocation. A starting set, checked by hand; the model's own conditions come on top of it.
const CONDITIONS = [
  { from: '2016-06-24', to: '2016-06-24', fields: ['markets'], note: 'Brexit vote shock: the UK voted to leave the EU, and sterling and stock markets fell sharply.', src: 'https://en.wikipedia.org/wiki/2016_United_Kingdom_European_Union_membership_referendum' },
  { from: '2018-02-05', to: '2018-02-05', fields: ['markets'], note: '“Volmageddon”: the VIX more than doubled in a day and short-volatility products collapsed.', src: 'https://en.wikipedia.org/wiki/List_of_stock_market_crashes_and_bear_markets' },
  { from: '2018-12-24', to: '2018-12-24', fields: ['markets'], note: 'Christmas Eve low: US stocks hit the bottom of the fourth-quarter selloff, then rebounded.', src: 'https://en.wikipedia.org/wiki/List_of_stock_market_crashes_and_bear_markets' },
  { from: '2020-02-24', to: '2020-03-23', fields: ['markets', 'crypto'], note: 'COVID crash: US stocks fell by about a third in a month to a low on 23 March; bitcoin halved in two days in mid-March.', src: 'https://en.wikipedia.org/wiki/2020_stock_market_crash' },
  { from: '2021-01-25', to: '2021-02-02', fields: ['markets'], note: 'GameStop squeeze: retail buying forced short sellers out and the stock spiked, until brokers restricted buying.', src: 'https://en.wikipedia.org/wiki/GameStop_short_squeeze' },
  { from: '2021-05-19', to: '2021-05-19', fields: ['crypto'], note: 'Crypto crash: bitcoin fell by nearly a third at the low in a day, as leveraged positions were liquidated.', src: 'https://en.wikipedia.org/wiki/History_of_bitcoin' },
  { from: '2022-05-07', to: '2022-05-13', fields: ['crypto'], note: 'Terra/LUNA collapse: the TerraUSD stablecoin lost its peg and LUNA fell to almost nothing within days.', src: 'https://en.wikipedia.org/wiki/Terra_(blockchain)' },
  { from: '2022-11-08', to: '2022-11-11', fields: ['crypto'], note: 'FTX collapse: the exchange halted withdrawals and filed for bankruptcy, and crypto prices fell sharply.', src: 'https://en.wikipedia.org/wiki/Collapse_of_FTX' },
  { from: '2023-03-10', to: '2023-03-13', fields: ['markets', 'crypto'], note: 'SVB failure: Silicon Valley Bank was shut by regulators, bank stocks fell hard, and the USDC stablecoin briefly lost its peg.', src: 'https://en.wikipedia.org/wiki/Collapse_of_Silicon_Valley_Bank' },
  { from: '2024-08-05', to: '2024-08-05', fields: ['markets', 'crypto'], note: 'Yen carry unwind: the yen jumped and Japanese stocks fell about 12% in a day, with a sharp but short-lived spike in volatility worldwide.', src: 'https://www.bis.org/publ/qtrpdf/r_qt2409.htm' },
  { from: '2025-04-02', to: '2025-04-09', fields: ['markets', 'crypto'], note: 'Tariff selloff: new US tariffs announced on 2 April hit stocks for a week, until a pause on 9 April sent them sharply higher.', src: 'https://en.wikipedia.org/wiki/2025_stock_market_crash' }
].map(c => Object.assign({ a: isoIdx(c.from), b: isoIdx(c.to) }, c));
const condsIn = (a, b) => CONDITIONS.filter(c => c.a <= b && c.b >= a);
const spanHash = sp => hash(sp.from + '|' + sp.to + '|' + sp.text);
function normSpans(arr) {
  const out = [];
  (Array.isArray(arr) ? arr : []).forEach(x => {
    if (!x || typeof x !== 'object' || out.length >= 300) return;
    const a = isoIdx(x.from), b = isoIdx(x.to), text = str(x.text, 4000), id = typeof x.id === 'string' && /^[\w.-]{1,40}$/.test(x.id) ? x.id : null;
    if (!id || !text || !Number.isFinite(a) || !Number.isFinite(b) || b < a || out.some(o => o.id === id)) return;
    out.push({ id, from: idxIso(a), to: idxIso(b), text, at: num(x.at, 0) });
  });
  return out.sort((p, q) => p.from < q.from ? -1 : p.from > q.from ? 1 : p.at - q.at);
}
const EX_SPANS = EX && EX.spans ? normSpans(EX.spans) : [];

// ---------------------------------------------------------------- store
const KEY = 'lookback.v4';
let store = { v: 4, text: '', readings: {}, lastKey: null, research: null, spans: [] };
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
const urls = (arr, n) => (Array.isArray(arr) ? arr : []).map(u => str(u, 300)).filter(safeUrl).filter((u, i, a) => a.indexOf(u) === i).slice(0, n || 6);
const unit = v => { const n = num(v, NaN); return Number.isFinite(n) ? clamp(n, 0, 1) : null; };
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
  return { archetype: str(raw.archetype, 60), temperament: str(raw.temperament, 60), profile: str(raw.profile, 900), traits, suits };
}
function normPeriods(arr, ok) {
  return (Array.isArray(arr) ? arr : []).map(p => {
    if (!p || typeof p !== 'object') return null;
    const from = num(p.from, NaN), to = num(p.to, NaN), lean = num(p.lean, NaN);
    if (!Number.isFinite(from) || !Number.isFinite(to) || !Number.isFinite(lean) || to <= from) return null;
    return { from: clamp(from, 2000, FAR), to: clamp(to, 2000, FAR), lean: clamp(lean, -1, 1), label: str(p.label, 18), read: str(p.read, 260), quotes: normQuotes(p.quotes, ok, 2) };
  }).filter(Boolean).sort((a, b) => a.from - b.from).slice(0, 6);
}
function normPlaces(arr, ok) {
  return (Array.isArray(arr) ? arr : []).map(p => {
    if (!p || typeof p !== 'object') return null;
    const where = str(p.where, 80), from = num(p.from, NaN), to = num(p.to, NaN);
    if (!where || !Number.isFinite(from) || !Number.isFinite(to)) return null;
    const f = clamp(from, 2000, FAR), t = clamp(Math.max(to, from + 0.1), 2000, FAR), q = normQuotes(p.quotes, ok, 3);
    return { from: f, to: t, where, key: slug(where) || 'place', kind: oneOf(p.kind, PLACE_KINDS, null), quotes: q, confidence: q.length ? oneOf(p.confidence, CONF, 'low') : 'low' };
  }).filter(Boolean).sort((a, b) => a.from - b.from).slice(0, 6);
}
function normTakes(t) {
  if (!t || typeof t !== 'object') return {};
  const r = a => (Array.isArray(a) && a.length >= 2 && Number.isFinite(num(a[0], NaN)) && Number.isFinite(num(a[1], NaN)) ? [Math.max(0, num(a[0], 0)), Math.max(num(a[0], 0), num(a[1], 0))] : undefined);
  const q = v => { const n = num(v, NaN); return Number.isFinite(n) ? clamp(Math.round(n), 0, 3) : undefined; };
  return { hoursWeek: r(t.hoursWeek), years: r(t.years), money: r(t.money), body: q(t.body), ties: q(t.ties), reversible: q(t.reversible), forgoes: str(t.forgoes, 220) || undefined };
}
// the same fields a researched bet carries
function normResearched(x) {
  if (!x || typeof x !== 'object') return null;
  const o = x.outcomes && typeof x.outcomes === 'object' ? x.outcomes : {};
  const r = { who: str(x.who, 260), cost: str(x.cost, 280), evidenceThen: str(x.evidenceThen, 440), baseRate: str(x.baseRate, 320), outcomes: { low: str(o.low, 220), typical: str(o.typical, 220), high: str(o.high, 220) },
    takes: normTakes(x.takes), leaves: str(x.leaves, 300), for: str(x.for, 340), sources: urls(x.sources, 6), confidence: oneOf(x.confidence, CONF, 'low') };
  return r.who || r.cost || r.evidenceThen || r.baseRate || r.leaves ? r : null;
}
// `at` is when the window was read, in ms: one that ran to that day had no end yet, whatever the date is now
function normWindow(open, at) {
  const a = num(Array.isArray(open) ? open[0] : NaN, NaN), z = num(Array.isArray(open) ? open[1] : NaN, NaN);
  if (!Number.isFinite(a) || !Number.isFinite(z)) return null;
  const seen = yearOf(at || Date.now()), A0 = clamp(a, Y0, seen + 0.55), Z0 = clamp(Math.max(z, A0 + 0.3), A0 + 0.3, seen + 0.95);
  return [A0, openAt(z, seen) ? Math.max(Z0, seen) : Z0];
}
function normA(raw, text, at) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('The reader sent back something I could not use.');
  const ok = quoteChecker(text), miss = [];
  // fields outside the researched seven, each with the person's own words
  const exf = [];
  (Array.isArray(raw.extraFields) ? raw.extraFields : []).forEach(f => {
    if (!f || typeof f !== 'object') return;
    const name = str(f.name, 30), id = slug(f.id) || slug(name), q = normQuotes(f.quotes, ok, 3);
    if (!name || !id || FIELD_NAME[id] || exf.some(x => x.id === id) || !q.length) return;
    exf.push({ id, name, quotes: q });
  });
  exf.length = Math.min(exf.length, 6);
  const fieldOk = id => id !== 'other' && (!!FIELD_NAME[id] || exf.some(x => x.id === id));
  const xp = [];
  (Array.isArray(raw.extraPaths) ? raw.extraPaths : []).forEach(p => {
    if (!p || typeof p !== 'object') return;
    const title = str(p.title, 90), win = normWindow(p.open, at), q = normQuotes(p.quotes, ok, 3);
    if (!title || !fieldOk(p.field) || !win || !q.length) return;
    let id = /^x-[a-z0-9-]{2,40}$/.test(p.id || '') ? p.id : 'x-' + (slug(title) || 'path');
    for (let n = 2; IDSET.has(id) || xp.some(x => x.id === id); n++) id = id.replace(/-\d+$/, '') + '-' + n;
    xp.push({ id, title, field: p.field, open: win, kind: oneOf(p.kind, KINDS, 'considered'), quotes: q });
  });
  xp.length = Math.min(xp.length, 8);
  const pathOk = id => IDSET.has(id) || xp.some(x => x.id === id);
  const entries = (Array.isArray(raw.entries) ? raw.entries : []).map(e => {
    if (!e || typeof e !== 'object') return null;
    const year = num(e.year, NaN); const kind = oneOf(e.kind, KINDS, null);
    if (!Number.isFinite(year) || !kind) return null;
    const q = str(e.quote, 240);
    return { year: clamp(year, 2000, FAR), field: fieldOk(e.field) ? e.field : 'other', kind, pathId: pathOk(e.pathId) ? e.pathId : null, quote: q && ok(q) ? q : '' };
  }).filter(Boolean).slice(0, 140);
  const factors = {}, rf = raw.factors && typeof raw.factors === 'object' ? raw.factors : null;
  FACTORS.forEach(f => {
    const has = !!(rf && rf[f] && typeof rf[f] === 'object'), r = has ? rf[f] : {};
    if (!has) miss.push(f);
    factors[f] = { read: str(r.read, 340) || (has ? "The writing doesn't say." : 'Not read.'), lean: clamp(num(r.lean, 0), -1, 1), confidence: oneOf(r.confidence, CONF, 'low'), quotes: normQuotes(r.quotes, ok, 3), periods: normPeriods(r.periods, ok), nr: !has };
  });
  const rv = (raw.values && typeof raw.values === 'object') ? raw.values : {};
  const values = { confidence: oneOf(rv.confidence, CONF, 'low'), quotes: normQuotes(rv.quotes, ok, 4) };
  VALUE_KEYS.forEach(k => { const n = num(rv[k], NaN); values[k] = Number.isFinite(n) ? clamp(n, 0, 1) : null; });
  const unknown = (Array.isArray(raw.unknown) ? raw.unknown : []).map(u => str(u, 260)).filter(Boolean).slice(0, 8);
  if (!entries.length && !rf) throw new Error('The reader found nothing in that writing to go on.');
  const sheet = normSheet(raw.sheet, ok);
  if (!sheet) miss.push('sheet');
  if (!Array.isArray(raw.places)) miss.push('places');
  return { entries, factors, values, unknown, sheet, places: normPlaces(raw.places, ok), extraFields: exf, extraPaths: xp, miss };
}
function normPaths(raw, ids) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  (ids || Object.keys(raw).filter(k => /^[\w.-]{1,60}$/.test(k))).forEach(id => {
    const r = raw[id];
    if (!r || typeof r !== 'object') return;
    const open = num(r.open, NaN), worth = num(r.worth, NaN);
    if (!Number.isFinite(open) || !Number.isFinite(worth)) return;
    out[id] = {
      open: clamp(open, 0.03, 0.97), cost: clamp(num(r.cost, 0.5), 0, 1), odds: clamp(num(r.odds, 0.5), 0.02, 0.98), worth: clamp(worth, 0, 1),
      walked: oneOf(r.walked, ['yes', 'partly', 'no'], 'no'), why: str(r.why, 460),
      leans: (Array.isArray(r.leans) ? r.leans : []).filter(l => FACTORS.indexOf(l) >= 0 || TRAITS.indexOf(l) >= 0).filter((l, i, a) => a.indexOf(l) === i).slice(0, 4),
      regret: oneOf(r.regret, ['real', 'felt', 'none'], null), regretWhy: str(r.regretWhy, 240), firstMonth: str(r.firstMonth, 280)
    };
  });
  return out;
}
// which skipped paths cost, and which only feel as if they did: the model's word, else derived from the numbers
function deriveRegret(r, noticed) {
  if (r.walked !== 'no' || r.worth < 0.3) return 'none';
  if (!noticed && r.worth < 0.5) return 'none';
  if (r.open >= 0.5 && r.worth >= 0.5 && r.odds >= 0.35 && r.cost <= 0.55 && noticed) return 'real';
  return 'felt';
}
function regretLine(r, noticed, cat) {
  if (cat === 'real') return 'It was open to you, worth a lot to you, with decent odds and a cost you could carry, and you had seen it.';
  if (cat !== 'felt') return '';
  if (r.odds < 0.25) return 'The odds for you were slim, so most of the loss is the picture of the high end.';
  if (r.cost > 0.6) return 'It would have cost the things you value most.';
  if (!noticed) return 'Nothing in the notebook shows you could have known of it from where you stood.';
  if (r.open < 0.3) return 'It was only narrowly open to you then.';
  return 'It looks like a miss, but it was worth less to you than it seems.';
}
function noticedSet(A) { const s = new Set(); A.entries.forEach(e => { if (e.pathId) s.add(e.pathId); }); A.extraPaths.forEach(p => s.add(p.id)); return s; }
function finishRegret(paths, A) {
  const nt = noticedSet(A);
  Object.keys(paths).forEach(id => {
    const r = paths[id], n = nt.has(id);
    if (r.walked !== 'no') r.regret = 'none';
    else if (!r.regret) r.regret = deriveRegret(r, n);
    if (r.regret === 'none') r.regretWhy = '';
    else if (!r.regretWhy) r.regretWhy = regretLine(r, n, r.regret);
  });
  return paths;
}
function normL(raw, pl, wanted) {
  const fo = raw && typeof raw === 'object' && raw.fields && typeof raw.fields === 'object' ? raw.fields : null;
  if (!fo) throw new Error('No local read came back.');
  const fields = {};
  wanted.forEach(f => {
    const x = fo[f]; if (!x || typeof x !== 'object') return;
    const sc = unit(x.scene), mk = unit(x.market), re = unit(x.reach), ac = unit(x.access), read = str(x.read, 440);
    if (!read && sc == null && mk == null && re == null && ac == null) return;
    const yr = Array.isArray(x.years) ? [num(x.years[0], pl.from), num(x.years[1], pl.to)] : [pl.from, pl.to];
    fields[f] = {
      years: yr[1] > yr[0] ? yr : [pl.from, pl.to], scene: sc, market: mk, reach: re, access: ac, read: read || 'Not much to say.',
      events: (Array.isArray(x.events) ? x.events : []).map(e => { const t = num(e && e.t, NaN), tt = str(e && e.text, 220); return Number.isFinite(t) && tt ? { t: clamp(t, 1990, FAR), text: tt } : null; }).filter(Boolean).sort((a, b) => a.t - b.t).slice(0, 5),
      sources: urls(x.sources, 5), confidence: oneOf(x.confidence, CONF, 'low')
    };
  });
  if (!Object.keys(fields).length) throw new Error('No local read came back.');
  return { where: pl.where, key: pl.key, from: pl.from, to: pl.to, spans: pl.spans || [[pl.from, pl.to]], fields };
}
// researched extra paths: own ones (matched by id) and a few siblings in the same field
function normR(raw, own, field, room) {
  if (!raw || typeof raw !== 'object') throw new Error('No research came back.');
  const res = {}, sibs = [];
  (Array.isArray(raw.paths) ? raw.paths : []).forEach(x => { if (x && own.some(p => p.id === x.id)) { const r = normResearched(x); if (r) res[x.id] = r; } });
  (Array.isArray(raw.siblings) ? raw.siblings : []).forEach(x => {
    if (!x || sibs.length >= Math.min(3, room)) return;
    const title = str(x.title, 90), win = normWindow(x.open), r = normResearched(x);
    if (!title || !win || !r) return;
    sibs.push(Object.assign({ title, field, open: win }, r));
  });
  if (!Object.keys(res).length && !sibs.length) throw new Error('No research came back.');
  return { res, sibs };
}
function normC(raw) {
  const t = typeof raw === 'string' ? raw : raw && typeof raw === 'object' ? raw.closure : '';
  const text = str(t, 700);
  if (!text) throw new Error('No closing read came back.');
  return { text, at: Date.now() };
}
function normResearch(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const items = {};
  if (raw.items && typeof raw.items === 'object') for (const id in raw.items) {
    const x = raw.items[id]; if (!x || typeof x !== 'object') continue;
    const o = x.outcomes && typeof x.outcomes === 'object' ? x.outcomes : {};
    const it = { evidence: str(x.evidence, 460), baseRate: str(x.baseRate, 320), outcomes: { low: str(o.low, 220), typical: str(o.typical, 220), high: str(o.high, 220) }, sources: urls(x.sources, 6), confidence: oneOf(x.confidence, CONF, 'low'), at: num(x.at, num(raw.at, NaN)) };
    if (it.evidence || it.baseRate || it.outcomes.typical) items[id] = it;
  }
  const newPaths = (Array.isArray(raw.newPaths) ? raw.newPaths : []).map(x => {
    if (!x || typeof x !== 'object') return null;
    const title = str(x.title, 90), win = normWindow(x.open, x.at || raw.at), r = normResearched(x), id = /^n-[a-z0-9-]{2,40}$/.test(x.id || '') ? x.id : null;
    if (!title || !win || !r || !id || !/^[a-z0-9-]{2,24}$/.test(x.field || '') || x.field === 'other') return null;
    return Object.assign({ id, title, field: x.field, open: win, at: num(x.at, num(raw.at, NaN)) }, r);
  }).filter(Boolean).slice(0, 6);
  const at = num(raw.at, NaN);
  return Number.isFinite(at) ? { at, items, newPaths, sources: urls(raw.sources, 8) } : null;
}
// call D: one judgement per calendar span. Quotes must be exact substrings of the span's own words.
const D_STATES = ['dislocation', 'trend', 'chop', 'quiet', 'other'];
const anyPathId = id => /^[\w.-]{1,60}$/.test(id);
function normJ(x, text, known) {
  if (!x || typeof x !== 'object') return null;
  const kind = str(x.kind, 30).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 3).join(' '), read = str(x.read, 460);
  if (!kind && !read) return null;
  const quotes = (Array.isArray(x.quotes) ? x.quotes : []).map(v => str(v, 240)).filter((v, i, a) => v.length >= 3 && (text == null || text.indexOf(v) >= 0) && a.indexOf(v) === i).slice(0, 3);
  const conditions = (Array.isArray(x.conditions) ? x.conditions : []).map(c => {
    if (!c || typeof c !== 'object') return null;
    const field = slug(c.field), rd = str(c.read, 360);
    return field && rd ? { field, state: oneOf(c.state, D_STATES, 'other'), read: rd, sources: urls(c.sources, 4) } : null;
  }).filter(Boolean).slice(0, 4);
  const seen = {};
  const effects = (Array.isArray(x.effects) ? x.effects : []).map(e => {
    if (!e || typeof e !== 'object' || typeof e.pathId !== 'string' || !known(e.pathId) || seen[e.pathId]) return null;
    const lean = num(e.lean, NaN); if (!Number.isFinite(lean)) return null;
    seen[e.pathId] = 1;
    return { pathId: e.pathId, lean: clamp(lean, -1, 1), why: str(e.why, 260) };
  }).filter(Boolean).sort((p, q) => Math.abs(q.lean) - Math.abs(p.lean)).slice(0, 6);
  const place = str(x.place, 80);
  return { kind: kind || 'span', place: place && !/^(null|none|unknown|n\/a)$/i.test(place) ? place : null, read, quotes, conditions, effects };
}
// list: [{id, text}] asked about; known: path id -> bool. Spans the model skipped or garbled are simply absent.
function normD(raw, list, known) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const root = raw.spans && typeof raw.spans === 'object' && !Array.isArray(raw.spans) ? raw.spans : raw;
  (list || []).forEach(sp => { const j = normJ(root[sp.id], sp.text, known || anyPathId); if (j) out[sp.id] = j; });
  return out;
}
function normSpanJ(raw) {
  const out = {};
  if (raw && typeof raw === 'object') for (const id in raw) {
    if (!/^[\w.-]{1,40}$/.test(id)) continue;
    const j = normJ(raw[id], null, anyPathId);
    if (j) out[id] = Object.assign(j, { h: str(raw[id].h, 40), at: num(raw[id].at, 0) });
  }
  return out;
}
function normSteps(st) {
  const o = {};
  if (st && typeof st === 'object') for (const k in st) { const v = st[k]; if (v && typeof v === 'object' && /^[A-Za-z]:?[\w.-]{0,40}$/.test(k)) o[k] = { ok: !!v.ok, ids: Array.isArray(v.ids) ? v.ids.filter(i => typeof i === 'string').slice(0, 60) : undefined, field: typeof v.field === 'string' ? v.field : undefined, place: typeof v.place === 'string' ? v.place : undefined }; }
  return o;
}
function normReading(raw, text) {
  try {
    if (!raw || typeof raw !== 'object' || !raw.A) return null;
    const A = normA(raw.A, text, num(raw.at, 0));
    const local = {};
    if (raw.local && typeof raw.local === 'object') for (const k in raw.local) {
      const v = raw.local[k]; if (!v || typeof v !== 'object' || !v.fields) continue;
      try { local[k] = normL(v, { where: str(v.where, 80), key: k, from: num(v.from, 2016), to: num(v.to, NOW), spans: Array.isArray(v.spans) ? v.spans : null }, Object.keys(v.fields)); } catch (e) { /* skip */ }
    }
    const extra = {};
    if (raw.extra && typeof raw.extra === 'object') for (const id in raw.extra) {
      const x = raw.extra[id]; if (!x || typeof x !== 'object') continue;
      const r = normResearched(x); if (!r) continue;
      const e = Object.assign({ at: num(x.at, Date.now()) }, r);
      if (x.sib) { const win = normWindow(x.open, e.at), title = str(x.title, 90); if (!win || !title || !fieldKnown(A, x.field)) continue; Object.assign(e, { sib: true, title, field: x.field, open: win }); }
      extra[id] = e;
    }
    const paths = finishRegret(normPaths(raw.paths, null), A);
    const c = raw.closure && typeof raw.closure === 'object' ? str(raw.closure.text, 700) : '';
    return { v: 4, at: num(raw.at, Date.now()), partial: !!raw.partial, A, paths, local, extra, closure: c ? { text: c, at: num(raw.closure.at, Date.now()) } : null, steps: normSteps(raw.steps), spanJ: normSpanJ(raw.spanJ) };
  } catch (e) { return null; }
}
function fieldKnown(A, f) { return f !== 'other' && (!!FIELD_NAME[f] || A.extraFields.some(x => x.id === f)); }
const EXAMPLE_READING = EX ? normReading(EX.reading, EX.text) : null;
if (EXAMPLE_READING) EX_SPANS.forEach(sp => { const j = EXAMPLE_READING.spanJ[sp.id]; if (j) j.h = spanHash(sp); });
// load what was saved (after every normaliser and helper above exists)
try {
  const o = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('lookback.v3') || 'null');
  if (o && typeof o.text === 'string') {
    store.text = o.text;
    if (o.readings && typeof o.readings === 'object') for (const k in o.readings) { const r = normReading(o.readings[k], null); if (r) store.readings[k] = r; }
    store.lastKey = store.readings[o.lastKey] ? o.lastKey : null;
    store.research = normResearch(o.research);
    store.spans = normSpans(o.spans);
  }
} catch (e) { /* ignore */ }

// ---------------------------------------------------------------- reading: context (extra paths, places, periods)
let sample = null, mcp = null, sampleChecked = false, notGranted = false, busy = null, autoTried = false;
async function getSample() {
  if (sampleChecked) return sample;
  sampleChecked = true;
  try { if (window.claude && typeof window.claude.use === 'function') sample = (await window.claude.use('sample')) || null; } catch (e) { sample = null; }
  if (sample) { try { mcp = (await window.claude.use('mcp')) || null; } catch (e) { mcp = null; } }
  return sample;
}
const searchTool = {
  name: 'web_search',
  description: 'Search the web for dated events, figures and sources. Returns text from the top results.',
  inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'A description of the ideal page' } }, required: ['query'] },
  async execute(input) {
    const r = await mcp.callTool('Exa', 'web_search_exa', { query: String((input && input.query) || '').slice(0, 400), numResults: 5 });
    const p = r && (r.payload != null ? r.payload : r);
    return (typeof p === 'string' ? p : JSON.stringify(p)).slice(0, 7000);
  }
};
const callOpts = (ctl, researching) => researching ? Object.assign({ modelTier: 'complex', signal: ctl.signal }, mcp ? { tools: [searchTool] } : {}) : { modelTier: 'default', signal: ctl.signal };
const fieldsOf = b => b.fields.concat(b.extra).filter((f, i, a) => a.indexOf(f) === i);
const lastSeen = b => (b.upd ? yearOf(b.upd.at) : b.seen);
// how far a path is drawn solid: to today, or to the day it was last looked at when that is over a year ago
const knownTo = b => (b.on && NOW - lastSeen(b) > 1 ? Math.max(lastSeen(b), b.a) : Math.min(b.z, NOW));
const windowText = b => b.a.toFixed(1).replace(/\.0$/, '') + ' to ' + (b.on ? upTo(lastSeen(b)) : b.z.toFixed(1).replace(/\.0$/, ''));
const clip = (s, n) => (typeof s === 'string' ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : s);
const r1 = n => Math.round(n * 10) / 10, r2 = n => Math.round(n * 100) / 100;
// years in a reading: the ones that ran to the day it was made
const readAt = () => (view && view.reading ? yearOf(view.reading.at) : NOW);
const yrText = t => (openAt(t, readAt()) ? upTo(readAt()) : String(r1(t)).replace(/\.0$/, ''));
const stillOpen = b => b.on || b.z >= NOW - 0.1;

function mkExtra(x) {
  const bet = { id: x.id, title: x.title, open: x.open, who: x.who || '', cost: x.cost || '', evidenceThen: x.evidenceThen || '', baseRate: x.baseRate || '', outcomes: x.outcomes || null, sources: x.sources || [], confidence: x.confidence || 'low' };
  const path = { takes: x.takes || {}, leaves: x.leaves || '', for: x.for || '', sources: [], confidence: x.confidence || 'low' };
  const tide = TIDES.indexOf(x.field) >= 0;
  return mkBet(bet, tide ? 'shared' : 'domain', x.field, [x.field], [], path, { ex: true, exAt: x.at || null, exKind: x.kind || null, exQuotes: x.quotes || [], sib: !!x.sib, nw: !!x.nw, researched: !!(x.who || x.baseRate || x.evidenceThen) });
}
// the paths and lanes this reading adds to the researched 69
function setCtx(rd) {
  const A = rd && rd.A, R = store.research;
  XL = A ? A.extraFields.map(f => ({ id: f.id, name: f.name })) : [];
  STATIC_BETS.forEach(b => { b.upd = R && R.items[b.id] ? R.items[b.id] : null; b.updAt = b.upd ? b.upd.at : null; });
  BETS = STATIC_BETS.slice();
  const ex = [];
  if (A) {
    A.extraPaths.forEach(p => ex.push(Object.assign({ at: rd.at }, p, rd.extra[p.id] || {})));
    Object.keys(rd.extra).forEach(id => { const e = rd.extra[id]; if (e.sib && !ex.some(x => x.id === id)) ex.push(Object.assign({ id }, e)); });
  }
  if (R) R.newPaths.forEach(p => { if (laneIds().indexOf(p.field) >= 0 || TIDES.indexOf(p.field) >= 0) ex.push(Object.assign({ at: R.at }, p, { nw: true })); });
  ex.forEach(x => { if (!IDSET.has(x.id) && !BETS.some(b => b.id === x.id)) BETS.push(mkExtra(x)); });
  BYID = {}; BETS.forEach(b => { BYID[b.id] = b; });
}
function distinctPlaces(A) {
  const m = new Map();
  A.places.forEach(p => { const e = m.get(p.key); if (e) { e.from = Math.min(e.from, p.from); e.to = Math.max(e.to, p.to); e.spans.push([p.from, p.to]); } else m.set(p.key, { key: p.key, where: p.where, kind: p.kind, from: p.from, to: p.to, spans: [[p.from, p.to]], quotes: p.quotes }); });
  return [...m.values()];
}
function touchedFields(A) {
  const s = new Set();
  A.entries.forEach(e => { const f = e.field !== 'other' ? e.field : (e.pathId && BYID[e.pathId] ? BYID[e.pathId].home : null); if (f) s.add(f); });
  A.extraFields.forEach(f => s.add(f.id));
  const l = laneIds().concat(TIDES).filter(f => s.has(f));
  return (l.length ? l : LANES.slice()).slice(0, 10);
}
// places in effect during [a, z], most overlap first
function placesFor(rd, a, z) {
  const zz = Math.min(z, NOW), m = new Map();
  (rd.A.places || []).forEach(p => { const ov = Math.min(p.to, zz) - Math.max(p.from, a); if (ov > 0) m.set(p.key, (m.get(p.key) || 0) + ov); });
  return [...m.entries()].sort((p, q) => q[1] - p[1]).map(x => x[0]);
}
const placeByKey = (rd, key) => distinctPlaces(rd.A).find(p => p.key === key);
function localFor(rd, key, b) {
  const L = rd.local && rd.local[key]; if (!L) return null;
  const f = [b.home].concat(b.fields).find(x => L.fields[x]);
  return f ? { L, f, F: L.fields[f] } : null;
}
function nowPlace(rd) { const p = rd && rd.A.places.slice().sort((x, y) => y.to - x.to || y.from - x.from)[0]; return p && p.to >= yearOf(rd.at || Date.now()) - 1.5 ? p : null; }
// factor leans in effect during a window: periods weighted by overlap, the overall lean where no period covers
function leansIn(A, a, z) {
  const zz = Math.max(a + 0.05, Math.min(z, NOW)), out = {};
  FACTORS.forEach(f => {
    const F = A.factors[f]; if (!F.periods.length) return;
    let sw = 0, w = 0;
    F.periods.forEach(p => { const ov = Math.min(p.to, zz) - Math.max(p.from, a); if (ov > 0) { sw += ov * p.lean; w += ov; } });
    const gap = (zz - a) - w;
    if (gap > 0.02) { sw += gap * F.lean; w += gap; }
    if (w > 0) out[f] = sw / w;
  });
  return out;
}

// ---------------------------------------------------------------- reading: the prompts
const NB_LIMIT = 24500;
const touchedLine = e => Math.floor(e.year) + ' ' + e.field + ' ' + e.kind + ': "' + clip(e.quote, 90) + '"';
function promptA(text) {
  const list = BETS.filter(b => !b.ex).map(b => b.id + ' | ' + b.title + ' | ' + fieldsOf(b).join('/') + ' | ' + windowText(b)).join('\n');
  const fl = FACTORS.map(f => '- ' + f + ': ' + FACTOR_HELP[f]).join('\n');
  const head = [
    'Return JSON only: no prose, no code fences. Shape:',
    '{"entries":[{"year":2019.5,"field":"music|writing|markets|athletics|ai|crypto|conventional|other|<an extraFields id>","kind":"did|noticed|dropped|considered","pathId":"<id from PATHS, an extraPaths id, or null>","quote":"<short exact quote>"}],',
    ' "factors":{"<factor>":{"read":"one plain sentence","lean":-1..1,"confidence":"low|medium|high","quotes":["..."],"periods":[{"from":2016,"to":2019.5,"label":"moved","lean":-1..1,"read":"one sentence","quotes":["..."]}]}},',
    ' "values":{"money":0..1,"freedom":0..1,"craft":0..1,"standing":0..1,"health":0..1,"people":0..1,"confidence":"low|medium|high","quotes":["..."]},',
    ' "unknown":["what the writing does not say that would matter most"],',
    ' "places":[{"from":2016,"to":2021,"where":"city or town, region, country","kind":"big city|mid-size city|town|rural","quotes":["..."],"confidence":"low|medium|high"}],',
    ' "extraFields":[{"id":"short-slug","name":"Cooking","quotes":["..."]}],',
    ' "extraPaths":[{"id":"x-short-slug","title":"...","field":"<a field id or an extraFields id>","open":[2019,2024],"kind":"did|noticed|considered|dropped","quotes":["..."]}],',
    ' "sheet":{"traits":[{"name":"<trait>","level":0..1,"confidence":"low|medium|high","quotes":["..."],"read":"one plain sentence"}],"suits":[{"domain":"writing|music|markets|athletics|ai|crypto|conventional","fit":0..1,"why":"one sentence"}],"archetype":"short plain label, not flattering","temperament":"two to four plain words","profile":"three or four plain sentences"}}',
    '',
    'Rules:',
    '- You are reading one person\'s private notebook (' + Y0 + ' to ' + YEAR + '). Later, each of many life paths is judged for this person alone, not for the online average.',
    '- Everything is fuzzy; nothing is a hard gate. Use only what the writing says or clearly implies. Where it is silent say so, lower the confidence, lean 0. Never invent facts, flatter, or advise.',
    '- Every quote is copied exactly from the notebook, under 25 words, the person\'s own words.',
    '- Judge by process and by the person\'s own values, not by results or what most people want.',
    '- entries: every dated thing they did, noticed, dropped or considered (year decimal: mid-2019 = 2019.5). Set pathId only when it clearly matches one path in PATHS. Include noticed things never acted on.',
    '- factors: all ten. lean = how much this factor makes ambitious, uncertain paths easier or cheaper for them (+1) or harder or costlier (-1); 0 if neutral or unknown. The top-level lean is the overall one.',
    fl,
    '- periods (optional): only when the writing shows a factor really changed over time (moved city, money got tight, a child, an injury). Then split that factor into periods that cover the years, each with its own lean, a one or two word label, and a quote. Otherwise leave periods out.',
    '- places: where they actually lived, over time, from the writing. Use "where" as city or town, region, country. If the writing never says, leave places out; do not guess.',
    '- extraFields: only fields they wrote about that are NOT writing, music, markets, athletics, ai, crypto or conventional (for example cooking, teaching). id is a short lowercase slug. Needs a quote. At most 6.',
    '- extraPaths: concrete paths in their writing that are not already in PATHS (something they did, noticed, considered or dropped). field must be a listed field id or an extraFields id. open = the years it was open to them, ' + (YEAR + 1) + ' if still open. At most 8. Needs a quote.',
    '- values: how much money, freedom, craft (getting good at something), standing, health and people seem to matter, 0..1, from what they keep or drop. Not a quiz. If unclear, low confidence.',
    '- sheet.traits: one entry for each of: ' + TRAITS.join(', ') + '. level 0..1 (0.5 middle), inferred from what they kept doing and dropped more than from how they describe themselves. If silent: read "Can\'t tell", confidence low, level near 0.5. No trait is good or bad.',
    '- sheet.temperament: the overall disposition the traits add up to, in two to four plain words (e.g. \"steady, slow-burning\"). sheet.profile: three or four sentences on how they tend to behave: under pressure, when feedback is slow, around risk, with other people. Each sentence rests on two or more traits taken together, not one. Hedge where the traits are low confidence. No flattery, no advice.',
    '- sheet.suits: one entry per domain; fit = how well their traits and situation match what that domain demands; why ties specific traits to the demand. No flattery.',
    '- unknown: up to 6 things you could not tell that would change the picture most.',
    '',
    'PATHS (id | title | fields | open window):',
    list,
    '',
    'NOTEBOOK:',
    '"""'
  ].join('\n');
  const tail = '\n"""\nReturn JSON only.';
  const room = Math.max(4000, NB_LIMIT - head.length - tail.length);
  let t = text;
  if (t.length > room) {
    const h0 = Math.floor(room * 0.2), t0 = room - h0 - 40;
    t = t.slice(0, h0).replace(/\s+\S*$/, '') + '\n[ … the middle of the notebook is left out … ]\n' + t.slice(t.length - t0).replace(/^\S*\s+/, '');
  }
  return head + '\n' + t + tail;
}
function promptL(A, pl, fields, search) {
  const sch = '{"where":"<place>","fields":{"<field id>":{"years":[from,to],"scene":0..1,"market":0..1,"reach":0..1,"access":0..1,"read":"one or two plain sentences","events":[{"t":2018.5,"text":"one dated local fact"}],"sources":["https://..."],"confidence":"low|medium|high"}}}';
  const did = A.entries.filter(e => fields.indexOf(e.field) >= 0 && e.quote && e.year >= pl.from - 0.5 && e.year <= pl.to + 0.5).slice(0, 14).map(e => '- ' + touchedLine(e));
  return [
    'Return JSON only: no prose, no code fences. Shape:',
    sch,
    '',
    'Rules:',
    '- Question: for a person living in ' + pl.where + ' during ' + yrText(pl.from) + ' to ' + yrText(pl.to) + ', what was each field\'s local reality then, and what was reachable globally from there?',
    '- scene: was there a local scene or community for the field (people, venues, clubs, teachers). market: would people there pay for it (local audience, jobs, prices). reach: from there, how reachable was the global audience or market (language, platforms, payments, time zone, internet). access: legal and practical access to what the field needs (exchanges, brokers, labels, tracks, schools, gear).',
    '- read: one or two plain sentences saying what the local scene and market were like there and then, versus what was reachable globally from there. The kind of thing wanted: "In a town with no rap market the local market was shut, but the global scene was open: reach was high and a laptop was enough."',
    '- One entry for each field id listed below and no others. events: only dated local facts you found or know (none is fine). sources: only https URLs you actually saw; never invent one.',
    '- ' + (search ? 'Use web_search a few times for dated local facts. If a search finds nothing, say so in read and use confidence "low".' : 'No web search is available: answer from what you know and set every confidence to "low".'),
    '- Describe, do not advise. Do not flatter.',
    '',
    'PLACE: ' + pl.where + (pl.kind ? ' (' + pl.kind + ')' : '') + ', ' + yrText(pl.from) + ' to ' + yrText(pl.to),
    pl.quotes && pl.quotes.length ? 'THEIR WORDS ABOUT IT:\n' + pl.quotes.map(q => '- "' + clip(q, 140) + '"').join('\n') : '',
    'FIELDS (id: name):',
    fields.map(f => '- ' + f + ': ' + fname(f)).join('\n'),
    did.length ? 'WHAT THEY DID OR NOTICED THERE (year field kind: quote):\n' + did.join('\n') : '',
    'Return JSON only.'
  ].filter(x => x !== '').join('\n');
}
const TAKES_SHAPE = '"takes":{"hoursWeek":[from,to],"years":[from,to],"money":[usdFrom,usdTo],"body":0..3,"ties":0..3,"reversible":0..3,"forgoes":"what it gives up"}';
const RES_SHAPE = '"who":"who it suits","cost":"what it costs","evidenceThen":"dated evidence from when it was open","baseRate":"honest base rate, or unknown","outcomes":{"low":"","typical":"","high":""},' + TAKES_SHAPE + ',"leaves":"what it leaves you with","for":"what it is worth, and to whom","sources":["https://..."],"confidence":"low|medium|high"';
function promptR(A, group, quota, search) {
  const f = group.field, pl = nowPlace({ A }) || A.places[0];
  return [
    'Return JSON only: no prose, no code fences. Shape:',
    '{"paths":[{"id":"<id given below>",' + RES_SHAPE + '}],"siblings":[{"title":"...","open":[from,to],' + RES_SHAPE + '}]}',
    '',
    'Rules:',
    '- Research life paths in the field "' + f.name + '" the way a careful researcher would: honest base rates and ranges, outcomes are mostly luck, no promises, no hype, no advice.',
    '- paths: one entry for every id listed below, filling every field of the shape. siblings: ' + (quota > 0 ? 'between 1 and ' + quota + ' other concrete paths in the same field that were open in the same years and that the person did not mention (the options they could have seen), each with open = [fromYear, toYear], toYear ' + (YEAR + 1) + ' if still open.' : 'leave this list empty.'),
    '- takes: hoursWeek and years are ranges; money is the total cost range in US dollars; body, ties: 0 none, 1 light, 2 real, 3 heavy; reversible: 0 no way back, 1 hard to undo, 2 mostly undoable, 3 easy to undo.',
    '- Ground claims in dated facts. sources: only https URLs you actually saw, never invent one. ' + (search ? 'Use web_search several times.' : 'No web search is available: answer from what you know and set every confidence to "low".'),
    '',
    'FIELD: ' + f.name + '. Their words about it: ' + (f.quotes || []).map(q => '"' + clip(q, 120) + '"').join(' / '),
    pl ? 'WHERE THEY LIVED: ' + A.places.map(p => p.where + ' ' + yrText(p.from) + ' to ' + yrText(p.to)).join('; ') : 'WHERE THEY LIVED: not stated in the writing.',
    'PATHS (id | title | open window | what they did):',
    group.paths.map(p => p.id + ' | ' + p.title + ' | ' + yrText(p.open[0]) + ' to ' + yrText(p.open[1]) + ' | ' + p.kind + ': "' + clip(p.quotes[0] || '', 120) + '"').join('\n'),
    'Return JSON only.'
  ].join('\n');
}
function compactTakes(t) {
  if (!t) return undefined;
  const o = [];
  if (t.hoursWeek) o.push(t.hoursWeek.join('-') + 'h/wk');
  if (t.years) o.push(t.years.join('-') + 'y');
  if (t.money) o.push('$' + t.money.join('-'));
  if (typeof t.body === 'number') o.push('body ' + t.body);
  if (typeof t.ties === 'number') o.push('ties ' + t.ties);
  if (typeof t.reversible === 'number') o.push('undo ' + t.reversible);
  return o.join(', ') || undefined;
}
function trimPath(b, rd) {
  const p = b.path || {}, bt = b.bet, A = rd.A;
  const o = { id: b.id, title: clip(b.title, 60), fields: fieldsOf(b).join('/'), open: [r1(b.a), r1(b.z)], who: clip(bt.who, 70), cost: clip(bt.cost, 80), baseRate: clip(bt.baseRate, 90), takes: compactTakes(p.takes), for: clip(p.for, 70) };
  const ev = A.entries.filter(e => e.pathId === b.id).slice(0, 3).map(e => Math.floor(e.year) + ' ' + e.kind + (e.quote ? ' "' + clip(e.quote, 70) + '"' : ''));
  if (ev.length) o.evidence = ev;
  else if (b.ex && b.exKind) o.evidence = [b.exKind + ': ' + clip(b.exQuotes[0] || '', 80)];
  const li = leansIn(A, b.a, b.z), d = {};
  FACTORS.forEach(f => { if (li[f] != null && Math.abs(li[f] - A.factors[f].lean) >= 0.1) d[f] = r1(li[f]); });
  if (Object.keys(d).length) o.leansInWindow = d;
  const pls = placesFor(rd, b.a, b.z).slice(0, 2).map(k => {
    const pl = placeByKey(rd, k), lf = localFor(rd, k, b);
    if (!lf) return pl.where;
    const F = lf.F;
    return pl.where + ' | local ' + lf.f + ': scene ' + (F.scene == null ? '?' : r1(F.scene)) + ' market ' + (F.market == null ? '?' : r1(F.market)) + ' reach ' + (F.reach == null ? '?' : r1(F.reach)) + ' access ' + (F.access == null ? '?' : r1(F.access)) + ' | ' + clip(F.read, 100);
  });
  if (pls.length) o.where = pls;
  if (b.upd && b.upd.evidence) o.newer = clip(b.upd.evidence, 90);
  return o;
}
function readingForB(rd) {
  const A = rd.A;
  const factors = Object.fromEntries(FACTORS.map(f => { const F = A.factors[f]; const o = { read: clip(F.read, 150), lean: r1(F.lean), confidence: F.confidence }; if (F.periods.length) o.periods = F.periods.map(p => ({ from: r1(p.from), to: r1(p.to), lean: r1(p.lean), label: p.label || undefined })); return [f, o]; }));
  const out = { factors, values: Object.fromEntries(VALUE_KEYS.map(k => [k, A.values[k] == null ? null : r1(A.values[k])]).concat([['confidence', A.values.confidence]])) };
  if (A.sheet) { out.archetype = A.sheet.archetype; out.traits = Object.fromEntries(A.sheet.traits.map(t => [t.name, r1(t.level)])); out.suits = Object.fromEntries(A.sheet.suits.map(s => [s.domain, r1(s.fit)])); }
  if (A.places.length) out.places = A.places.map(p => ({ where: p.where, kind: p.kind, years: [r1(p.from), r1(p.to)] }));
  out.otherEntries = A.entries.filter(e => !e.pathId && e.quote).slice(0, 22).map(e => Math.floor(e.year) + ' ' + e.field + ' ' + e.kind + ': "' + clip(e.quote, 80) + '"');
  return out;
}
const B_BUDGET = 17000;
function chunkBets(list, rd) {
  const chunks = []; let cur = [], size = 0;
  list.forEach(b => {
    const n = JSON.stringify(trimPath(b, rd)).length + 2;
    if (cur.length && size + n > B_BUDGET) { chunks.push(cur); cur = []; size = 0; }
    cur.push(b); size += n;
  });
  if (cur.length) chunks.push(cur);
  return chunks;
}
function promptB(rd, chunk) {
  return [
    'Return JSON only: no prose, no code fences. One key for every path id in PATHS:',
    '{"<pathId>":{"open":0..1,"cost":0..1,"odds":0..1,"worth":0..1,"walked":"yes|partly|no","why":"one or two plain sentences","leans":["factor or trait",...],"regret":"real|felt|none","regretWhy":"one plain sentence","firstMonth":"one plain sentence, only for paths whose window reaches now"}}',
    '',
    'Rules:',
    '- Judge each path for THIS person from their own situation and values, not for the online average. Everything is fuzzy: no path is ever fully closed (open is never 0 or 1); each factor only nudges open, cost and odds by degree.',
    '- open: how reachable the path really was for them then. cost: what it would take from them in their terms (money, years, body, ties, how reversible). odds: how likely they would keep at it long enough for luck to land, given their fit and the base rate. worth: what it would give them by their own values, weighed against what it takes from them.',
    '- Where the writing is silent on what matters, say so and stay near the research baseline (about 0.5 open, and the research base rate for odds).',
    '- walked: "yes" if the entries show they did it, "partly" if a smaller version, else "no". A path\'s evidence lines are the best proof.',
    '- Use leansInWindow (the factor leans in effect during that path\'s own years) instead of the overall lean when present. Use traits and suits to move odds and cost (low patience lowers odds on slow crafts; low durability raises the cost of body-heavy paths). leans names up to 4 factors or traits that moved it most.',
    '- where: the place(s) the person lived during the path\'s window and, when given, the local read for this field there (scene, market, reach, access, 0..1). Let it move open, cost and odds by degree: a field with no local market but wide global reach is still open, only differently; a field needing local access they lacked costs more.',
    '- regret, only meaningful when walked is "no". real = open to them, worth a lot to them, decent odds, affordable for them, and they could have known (they noticed it, or it was visible in their world). felt = looks like a miss but was not: low odds for them, the cost would have eaten what they value, it was not knowable from where they stood, or the outcome they imagine is the high tail. none = not a miss. regretWhy: one plain sentence for real or felt, naming their own situation.',
    '- firstMonth: only for a path whose open window reaches now (second number of open >= ' + r1(NOW - 0.1) + '). One plain sentence describing what the first month would look like for this person (hours, money, what they would do). Describe; do not urge.',
    '- why names the person\'s own situation. No flattery, no advice voice. Quote only their own words.',
    '- Names allowed in leans: ' + FACTORS.concat(TRAITS).join(', ') + '.',
    '',
    'THE READING:',
    JSON.stringify(readingForB(rd)),
    '',
    'PATHS:',
    JSON.stringify(chunk.map(b => trimPath(b, rd))),
    'Return JSON only.'
  ].join('\n');
}
const weight = r => r.worth * r.open * (0.5 + 0.5 * r.odds);
const pathLine = (b, r) => b.title + ' | ' + fname(b.home) + ' | ' + windowText(b) + ' | ' + clip(r.regretWhy || r.why, 140);
function lists(rd) {
  const out = { real: [], felt: [], good: [] };
  BETS.forEach(b => {
    const r = rd.paths[b.id]; if (!r) return;
    if (r.regret === 'real') out.real.push({ b, r }); else if (r.regret === 'felt') out.felt.push({ b, r });
    else if ((r.walked === 'yes' || r.walked === 'partly') && r.worth >= 0.6) out.good.push({ b, r });
  });
  Object.values(out).forEach(l => l.sort((p, q) => weight(q.r) - weight(p.r)));
  return out;
}
function promptC(rd) {
  const A = rd.A, L = lists(rd);
  const reads = Object.fromEntries(FACTORS.map(f => [f, r1(A.factors[f].lean) + ' ' + clip(A.factors[f].read, 110)]));
  return [
    'Return JSON only: no prose, no code fences. Shape: {"closure":"one or two plain sentences"}',
    '',
    'Rules:',
    '- This is the closing read of a person\'s look back at the paths they skipped. Say plainly where the real misses cluster and what they have in common (a field, a stretch of years, a kind of cost, a factor), and where the person can let go (the misses that only feel like misses).',
    '- Plain, calm, specific to them. No advice voice, no flattery, no "you should". Name at most two or three paths or fields. Do not repeat the lists.',
    '- If there are no real misses, say that plainly.',
    '',
    'WHAT MATTERS TO THEM: ' + JSON.stringify(Object.fromEntries(VALUE_KEYS.map(k => [k, A.values[k] == null ? null : r1(A.values[k])]))),
    'THEIR SITUATION (overall lean, read): ' + JSON.stringify(reads),
    'REAL MISSES (skipped; open to them, worth a lot to them, decent odds, affordable, knowable) - title | field | years | why:',
    L.real.slice(0, 14).map(x => pathLine(x.b, x.r)).join('\n') || '(none)',
    'ONLY FEEL LIKE MISSES - title | field | years | why:',
    L.felt.slice(0, 14).map(x => pathLine(x.b, x.r)).join('\n') || '(none)',
    'WALKED AND WORTH IT: ' + (L.good.slice(0, 8).map(x => x.b.title).join('; ') || '(none)'),
    'Return JSON only.'
  ].join('\n');
}
// ---- call D: what each calendar span did to the paths it touched
const D_MAX = 6, D_PATHS = 25;
const allSpans = () => (view && view.kind === 'example' ? EX_SPANS : []).concat(store.spans);
const spanById = id => allSpans().find(x => x.id === id) || null;
function spanJd(sp, rd) { rd = rd || (view && view.reading); const j = rd && rd.spanJ && rd.spanJ[sp.id]; return j && j.h === spanHash(sp) ? j : null; }
const spanYears = sp => [idxYear(isoIdx(sp.from)), idxYear(isoIdx(sp.to) + 1)];
function readingForD(rd) {
  const A = rd.A, o = { factors: Object.fromEntries(FACTORS.map(f => [f, r1(A.factors[f].lean)])) };
  o.values = Object.fromEntries(VALUE_KEYS.map(k => [k, A.values[k] == null ? null : r1(A.values[k])]));
  if (A.sheet) { o.archetype = A.sheet.archetype; o.temperament = A.sheet.temperament || temperamentWord(axisOf(A.sheet, 'drive'), axisOf(A.sheet, 'steady')); o.traits = Object.fromEntries(A.sheet.traits.map(t => [t.name, r1(t.level)])); o.profile = clip(A.sheet.profile || composeProfile(A.sheet).map(r => r.text).join(' '), 420); }
  return o;
}
// paths whose window overlaps the span (or opens within a few weeks after it), the most worth to this person first
function spanPaths(rd, a, z) {
  return BETS.filter(b => b.a < z + 0.12 && b.z > a).map(b => ({ b, w: rd.paths[b.id] ? rd.paths[b.id].worth : 0.3 })).sort((p, q) => q.w - p.w).slice(0, D_PATHS).map(x => x.b);
}
function promptD(rd, list) {
  const A = rd.A, tab = new Map();
  const per = list.map(sp => {
    const a0 = isoIdx(sp.from), z0 = isoIdx(sp.to), yy = spanYears(sp), a = yy[0], z = yy[1];
    const ps = spanPaths(rd, a, z); ps.forEach(b => tab.set(b.id, b));
    const li = leansIn(A, a, z), d = {};
    FACTORS.forEach(f => { if (li[f] != null) d[f] = r1(li[f]); });
    const pls = placesFor(rd, a, z).slice(0, 2).map(k => { const pl = placeByKey(rd, k); return pl ? pl.where + (pl.kind ? ' (' + pl.kind + ')' : '') : k; });
    const kc = condsIn(a0, z0).map(c => c.from + (c.to !== c.from ? ' to ' + c.to : '') + ' [' + c.fields.join('/') + '] ' + c.note);
    const o = { id: sp.id, from: sp.from, to: sp.to, text: sp.text, factorLeansThen: d, placesThen: pls, paths: ps.map(b => b.id) };
    if (kc.length) o.knownConditions = kc;
    return o;
  });
  const search = !!mcp;
  return [
    'Return JSON only: no prose, no code fences. One key for every span id in SPANS. Shape:',
    '{"spans":{"<id>":{"kind":"short plain label, 1-3 words","place":"where, or null","read":"one or two sentences","quotes":["exact words from the span text"],"conditions":[{"field":"markets|crypto|...","state":"dislocation|trend|chop|quiet|other","read":"one sentence on what that field was like then and whether, for THIS person\'s temperament and the way they trade or work, it was a time to be in the game or fine to sit out","sources":["https://..."]}],"effects":[{"pathId":"...","lean":-1..1,"why":"one sentence"}]}}}',
    '',
    'Rules:',
    '- Each span is a stretch of time the person marked on a calendar, with one line in their own words saying what they were doing. Judge what that stretch did to the paths it touched, for THIS person alone, from the reading below. Everything is fuzzy: leans are degrees, never yes or no. Never invent facts, flatter, or advise.',
    '- kind: a plain 1-3 word label taken from what they wrote (for example drifting, working, travelling, in the game, out of the game, resting), or their own word.',
    '- place: where they were, from the span text, else from placesThen, else null.',
    '- read: one or two plain sentences on what the stretch was, quoting nothing you were not given. quotes: up to 3, copied exactly from the span text.',
    '- conditions: for each field the span touches or the person is active in (at most 3), what that field was like on those dates (state), and whether, for THIS person\'s temperament and the way they trade or work, it was a time to be in the game or fine to sit out. What counts as good conditions depends on the person: for a bold, fast trader extreme dislocation may be the moment to pay attention; for a cautious one with small bets it may be a time to stay out, and chop a time to let things run or do nothing. Use knownConditions where given and add what else you find. ' + (search ? 'Use web_search for dated facts. ' : 'No web search is available: answer from what you know and say when you are unsure. ') + 'sources: only https URLs you actually saw; never invent one; an empty list is fine.',
    '- effects: at most 6 paths, only ids from that span\'s own "paths" list. lean from -1 to 1: above 0 means the span fed that path, below 0 means it drained or cost it, 0 means it passed by. About 0.2 is a little, 0.5 some, 0.8 a lot. why: one sentence naming their own situation.',
    '- Missing an opening counts as a drain only if conditions were good for that person and the span shows them absent. Time spent elsewhere while conditions did not call for them is not a drain.',
    '',
    'THE READING:',
    JSON.stringify(readingForD(rd)),
    '',
    'PATHS (id | title | field | walked):',
    [...tab.values()].map(b => b.id + ' | ' + clip(b.title, 70) + ' | ' + fieldsOf(b).join('/') + ' | ' + (rd.paths[b.id] ? rd.paths[b.id].walked : 'unknown')).join('\n'),
    '',
    'SPANS:',
    JSON.stringify(per),
    'Return JSON only.'
  ].join('\n');
}
function promptResearch(rd, list, search) {
  const A = rd.A, pl = nowPlace(rd);
  const fields = touchedFields(A).map(f => f + ' (' + fname(f) + ')');
  return [
    'Return JSON only: no prose, no code fences. Shape:',
    '{"updates":{"<pathId>":{"evidence":"what is new since ' + (YEAR - 2) + ', dated","baseRate":"updated honest base rate, or unknown","outcomes":{"low":"","typical":"","high":""},"sources":["https://..."],"confidence":"low|medium|high"}},',
    ' "newPaths":[{"id":"n-short-slug","title":"...","field":"<a field id listed below>","open":[' + YEAR + ',' + (YEAR + 2) + '],' + RES_SHAPE + '}]}',
    '',
    'Rules:',
    '- Today is ' + new Date().toISOString().slice(0, 10) + '. These are life paths still open today for one person. Update what is known about each from what is new (dated facts, figures), honestly: base rates and ranges, outcomes mostly luck, no promises, no advice, no hype.',
    '- updates: only for paths where you found something new; skip the rest. newPaths: up to 6 paths that opened or became reachable recently, in the person\'s fields and place, not already in the list. open = [fromYear, ' + (YEAR + 1) + ']. Fill every field of the shape.',
    '- sources: only https URLs you actually saw; never invent one. ' + (search ? 'Use web_search several times.' : 'No web search is available: answer from what you know and set every confidence to "low".'),
    '',
    'WHERE THEY LIVE NOW: ' + (pl ? pl.where : 'not stated in the writing'),
    'FIELDS: ' + fields.join(', '),
    'PATHS STILL OPEN (id | title | field | open | base rate we have):',
    list.map(b => b.id + ' | ' + clip(b.title, 80) + ' | ' + b.home + ' | ' + windowText(b) + ' | ' + clip(b.bet.baseRate, 120)).join('\n'),
    'Return JSON only.'
  ].join('\n');
}

function errCode(e) { return (e && (e.code || e.name)) || ''; }
function say(msg, ms) {
  const t = $('#toast'); clearTimeout(say.t);
  if (!msg) { t.hidden = true; return; }
  t.textContent = msg; t.hidden = false;
  if (ms) say.t = setTimeout(() => { t.hidden = true; }, ms);
}
const aborted = (e, ctl) => (ctl && ctl.signal.aborted) || errCode(e) === 'aborted' || errCode(e) === 'AbortError';
const fatal = (e, ctl) => aborted(e, ctl) || errCode(e) === 'not_granted';
const chk = ctl => { if (ctl.signal.aborted) throw Object.assign(new Error('cancelled'), { code: 'aborted' }); };
const failedKeys = rd => Object.keys(rd.steps).filter(k => !rd.steps[k].ok);
const stepFailed = (rd, key) => !!(rd && rd.steps[key] && !rd.steps[key].ok);
const idFailed = (rd, id) => !!rd && Object.keys(rd.steps).some(k => k[0] === 'B' && !rd.steps[k].ok && (rd.steps[k].ids || []).indexOf(id) >= 0);
function groupsR(A) { return A.extraFields.map(f => ({ field: f, paths: A.extraPaths.filter(p => p.field === f.id) })).filter(g => g.paths.length); }

async function runL(s, ctl, rd, pl, fields) {
  const key = 'L:' + pl.key;
  try {
    const L = normL(await s.json(promptL(rd.A, pl, fields, !!mcp), callOpts(ctl, true)), pl, fields);
    if (!mcp) Object.values(L.fields).forEach(f => { f.confidence = 'low'; });
    rd.local[pl.key] = L; rd.steps[key] = { ok: true, place: pl.key };
  } catch (e) { if (fatal(e, ctl)) throw e; rd.steps[key] = { ok: false, place: pl.key }; }
}
async function runR(s, ctl, rd, group, quota) {
  const key = 'R:' + group.field.id, A = rd.A;
  try {
    const room = Math.max(0, 12 - A.extraPaths.length - Object.values(rd.extra).filter(x => x.sib).length);
    const out = normR(await s.json(promptR(A, group, Math.min(quota, room), !!mcp), callOpts(ctl, true)), group.paths, group.field.id, Math.min(quota, room));
    const at = Date.now();
    Object.keys(out.res).forEach(id => { rd.extra[id] = Object.assign({ at }, out.res[id], mcp ? {} : { confidence: 'low' }); });
    out.sibs.forEach(x => {
      let id = 'x-' + (slug(x.title) || 'path');
      for (let n = 2; IDSET.has(id) || A.extraPaths.some(p => p.id === id) || rd.extra[id]; n++) id = id.replace(/-\d+$/, '') + '-' + n;
      rd.extra[id] = Object.assign({ at, sib: true }, x, mcp ? {} : { confidence: 'low' });
    });
    rd.steps[key] = { ok: Object.keys(out.res).length === group.paths.length, field: group.field.id };
  } catch (e) { if (fatal(e, ctl)) throw e; rd.steps[key] = { ok: false, field: group.field.id }; }
}

async function runB(s, ctl, rd, key, ids) {
  const chunk = ids.map(id => BYID[id]).filter(Boolean);
  try {
    const got = normPaths(await s.json(promptB(rd, chunk), callOpts(ctl, false)), chunk.map(b => b.id));
    const miss = chunk.map(b => b.id).filter(id => !got[id]);
    Object.assign(rd.paths, got); finishRegret(rd.paths, rd.A);
    rd.steps[key] = { ok: !miss.length, ids: miss.length ? miss : chunk.map(b => b.id) };
    if (!Object.keys(got).length) rd.steps[key].ok = false;
  } catch (e) { if (fatal(e, ctl)) throw e; rd.steps[key] = { ok: false, ids: chunk.map(b => b.id) }; }
}
// judge every path of this reading that has no judgement and is not already waiting in a failed step
async function judgePending(s, ctl, rd) {
  const waiting = new Set(); Object.keys(rd.steps).forEach(k => { if (k[0] === 'B' && !rd.steps[k].ok) (rd.steps[k].ids || []).forEach(i => waiting.add(i)); });
  const todo = BETS.filter(b => !rd.paths[b.id] && !waiting.has(b.id));
  if (!todo.length) return;
  const chunks = chunkBets(todo, rd);
  await Promise.all(chunks.map(c => { let n = 0; while (rd.steps['B:' + n]) n++; const key = 'B:' + n; rd.steps[key] = { ok: false, ids: c.map(b => b.id) }; return runB(s, ctl, rd, key, c.map(b => b.id)); }));
}
async function runC(s, ctl, rd) {
  const L = lists(rd);
  if (!L.real.length && !L.felt.length) { rd.closure = null; rd.steps.C = { ok: true }; return; }
  try { rd.closure = normC(await s.json(promptC(rd), callOpts(ctl, false))); rd.steps.C = { ok: true }; }
  catch (e) { if (fatal(e, ctl)) throw e; rd.steps.C = { ok: false }; }
}
// spans of this notebook that have no judgement under this reading
const spanUnjudged = (rd, sp) => !spanJd(sp, rd);
async function runD(s, ctl, rd, key, ids) {
  const list = ids.map(id => store.spans.find(x => x.id === id)).filter(Boolean);
  if (!list.length) { delete rd.steps[key]; return; }
  try {
    const got = normD(await s.json(promptD(rd, list), callOpts(ctl, true)), list, id => !!BYID[id]);
    const at = Date.now(); rd.spanJ = rd.spanJ || {};
    Object.keys(got).forEach(id => { got[id].h = spanHash(list.find(x => x.id === id)); got[id].at = at; rd.spanJ[id] = got[id]; });
    const miss = list.map(x => x.id).filter(id => !got[id]);
    rd.steps[key] = { ok: !miss.length, ids: miss.length ? miss : list.map(x => x.id) };
  } catch (e) { if (fatal(e, ctl)) throw e; rd.steps[key] = { ok: false, ids: list.map(x => x.id) }; }
}
// judge every span that has no judgement and is not already waiting in a failed step (only: a list of ids to limit it to)
async function judgeSpans(s, ctl, rd, only) {
  const waiting = new Set(); Object.keys(rd.steps).forEach(k => { if (k[0] === 'D' && !rd.steps[k].ok) (rd.steps[k].ids || []).forEach(i => waiting.add(i)); });
  const todo = store.spans.filter(sp => spanUnjudged(rd, sp) && !waiting.has(sp.id) && (!only || only.indexOf(sp.id) >= 0));
  const jobs = [];
  for (let i = 0; i < todo.length; i += D_MAX) {
    const ids = todo.slice(i, i + D_MAX).map(x => x.id); let n = 0; while (rd.steps['D:' + n]) n++;
    const key = 'D:' + n; rd.steps[key] = { ok: false, ids };
    jobs.push(runD(s, ctl, rd, key, ids));
  }
  await Promise.all(jobs);
}
// right after Save: judge the new spans if a reader is there and the notebook has been read
async function judgeAfterSave(ids) {
  if (busy) return;
  const rd = view && view.reading; if (!rd || (view.kind !== 'own' && view.kind !== 'earlier')) return;
  const s = await getSample(); if (!s || notGranted || busy) return;
  const ctl = new AbortController(); busy = ctl; updateChrome();
  try {
    say('Reading what you wrote…'); setCtx(rd);
    await judgeSpans(s, ctl, rd, ids); chk(ctl);
    rd.partial = failedKeys(rd).length > 0; saveNow();
    say(ids.some(id => stepOfSpan(rd, id)) ? 'That didn’t come through. Read again to retry it.' : 'Read.', 3000);
  } catch (e) { errToast(e, ctl); }
  finally { busy = null; refreshView(true); }
}
const stepOfSpan = (rd, id) => Object.keys(rd.steps).find(k => k[0] === 'D' && !rd.steps[k].ok && (rd.steps[k].ids || []).indexOf(id) >= 0) || null;
function quotas(A) {
  let left = Math.max(0, 12 - A.extraPaths.length); const gs = groupsR(A), out = {};
  gs.forEach((g, i) => { const q = Math.min(3, left, Math.ceil(left / (gs.length - i))); out[g.field.id] = q; left -= q; });
  return out;
}
function errToast(e, ctl) {
  const c = errCode(e);
  if (aborted(e, ctl)) say('Cancelled.', 2000);
  else if (c === 'not_granted') { notGranted = true; say('Reading isn’t switched on for this page.', 4500); }
  else if (c === 'rate_limited') say('The reader is busy right now. Try again in a little while.', 5000);
  else say('Couldn’t read that: ' + clip((e && e.message) || 'something went wrong', 120), 5000);
}
async function runRead(auto) {
  if (busy) { busy.abort(); return; }
  const text = store.text.trim();
  if (!text) return;
  const s = await getSample();
  if (!s) { updateChrome(); return; }
  const ctl = new AbortController(); busy = ctl; updateChrome();
  const key = hash(text);
  let rd = null;
  try {
    say('Reading you…');
    const A = normA(await s.json(promptA(text), callOpts(ctl, false)), text);
    chk(ctl);
    rd = { v: 4, at: Date.now(), partial: true, A, paths: {}, local: {}, extra: {}, closure: null, steps: {}, spanJ: {} };
    store.readings[key] = rd; store.lastKey = key; saveNow(); refreshView(true);
    // where they lived, and the extra paths they wrote about, at the same time
    const places = distinctPlaces(A), fields = touchedFields(A), groups = groupsR(A), q = quotas(A);
    const msg = []; if (places.length) msg.push('Looking at where you lived…'); if (A.extraPaths.length) msg.push('Researching ' + A.extraPaths.length + ' new path' + (A.extraPaths.length === 1 ? '' : 's') + '…');
    if (msg.length) say(msg.join(' '));
    await Promise.all(places.map(pl => runL(s, ctl, rd, pl, fields)).concat(groups.map(g => runR(s, ctl, rd, g, q[g.field.id] || 0))));
    chk(ctl); setCtx(rd); saveNow();
    say('Judging ' + BETS.length + ' paths…');
    await judgePending(s, ctl, rd);
    chk(ctl); saveNow();
    if (!Object.keys(rd.paths).length) throw new Error('None of the paths came back readable.');
    if (store.spans.length) { say('Reading ' + store.spans.length + ' span' + (store.spans.length === 1 ? '' : 's') + '…'); await judgeSpans(s, ctl, rd); chk(ctl); saveNow(); }
    say('Closing up…');
    await runC(s, ctl, rd);
    rd.partial = failedKeys(rd).length > 0; rd.at = Date.now(); saveNow();
    const nf = failedKeys(rd).length;
    say(nf ? 'Read, except for ' + nf + ' part' + (nf === 1 ? '' : 's') + ' that didn’t come through.' : 'Read.', 3500);
  } catch (e) {
    if (rd) { rd.partial = true; saveNow(); }
    errToast(e, ctl);
  } finally {
    busy = null; refreshView(true);
  }
}
// the failed parts only, once each, never in a loop
async function retryKeys(keys) {
  if (busy) { busy.abort(); return; }
  const rd = view && view.reading;
  if (!rd || view.kind === 'example' || !keys.length) return;
  const s = await getSample(); if (!s) return;
  const ctl = new AbortController(); busy = ctl; updateChrome();
  try {
    setCtx(rd);
    const A = rd.A, places = distinctPlaces(A), fields = touchedFields(A), groups = groupsR(A), q = quotas(A);
    say('Reading again…');
    await Promise.all(keys.filter(k => k[0] === 'L' || k[0] === 'R').map(k => {
      if (k[0] === 'L') { const pl = places.find(p => 'L:' + p.key === k); return pl ? runL(s, ctl, rd, pl, fields) : null; }
      const g = groups.find(x => 'R:' + x.field.id === k); return g ? runR(s, ctl, rd, g, q[g.field.id] || 0) : null;
    }));
    chk(ctl); setCtx(rd);
    await Promise.all(keys.filter(k => k[0] === 'B').map(k => { const ids = (rd.steps[k] && rd.steps[k].ids) || []; return ids.length ? runB(s, ctl, rd, k, ids) : null; }));
    await judgePending(s, ctl, rd);
    chk(ctl);
    await Promise.all(keys.filter(k => k[0] === 'D').map(k => { const ids = (rd.steps[k] && rd.steps[k].ids) || []; return ids.length ? runD(s, ctl, rd, k, ids) : null; }));
    await judgeSpans(s, ctl, rd);
    chk(ctl);
    if (keys.indexOf('C') >= 0 || keys.some(k => k[0] === 'B')) await runC(s, ctl, rd);
    rd.partial = failedKeys(rd).length > 0; saveNow();
    say(rd.partial ? 'Some parts still didn’t come through.' : 'Read.', 3000);
  } catch (e) { errToast(e, ctl); }
  finally { busy = null; refreshView(true); }
}
const retryStep = key => retryKeys([key]);
const retryAll = () => { const rd = view && view.reading; if (rd) retryKeys(failedKeys(rd)); };

// ---------------------------------------------------------------- research loop (for paths still open)
const RESEARCH_DAYS = 30;
const researchAge = () => (store.research ? Math.floor((Date.now() - store.research.at) / DAY) : null);
async function runResearch() {
  if (busy) { busy.abort(); return; }
  const rd = view && view.reading;
  if (!rd || view.kind === 'example' || view.kind === 'none') { say('Read your notebook first, then research can add to it.', 3000); return; }
  const s = await getSample(); if (!s) { say('Research isn’t available here.', 3000); return; }
  const ctl = new AbortController(); busy = ctl; updateChrome();
  try {
    setCtx(rd);
    const open = BETS.filter(stillOpen).sort((p, q) => (rd.paths[q.id] ? weight(rd.paths[q.id]) : 0) - (rd.paths[p.id] ? weight(rd.paths[p.id]) : 0)).slice(0, 12);
    say('Researching what is new for ' + open.length + ' open paths…');
    const raw = await s.json(promptResearch(rd, open, !!mcp), callOpts(ctl, true));
    chk(ctl);
    if (!raw || typeof raw !== 'object') throw new Error('No research came back.');
    const now = Date.now(), old = store.research || { at: now, items: {}, newPaths: [], sources: [] };
    const items = Object.assign({}, old.items);
    const ids = new Set(open.map(b => b.id)), rawUp = raw.updates && typeof raw.updates === 'object' ? raw.updates : {};
    const upd = normResearch({ at: now, items: Object.fromEntries(Object.keys(rawUp).filter(k => ids.has(k)).map(k => [k, rawUp[k]])) }).items;
    Object.keys(upd).forEach(id => { items[id] = Object.assign({ at: now }, upd[id], mcp ? {} : { confidence: 'low' }); });
    const fresh = [];
    (Array.isArray(raw.newPaths) ? raw.newPaths : []).slice(0, 6).forEach(x => {
      if (!x || typeof x !== 'object') return;
      const title = str(x.title, 90); if (!title) return;
      if (BETS.some(b => b.title.toLowerCase() === title.toLowerCase())) return;
      let id = 'n-' + (slug(title) || 'path'); for (let n = 2; BYID[id] || fresh.some(f => f.id === id); n++) id = id.replace(/-\d+$/, '') + '-' + n;
      const f = laneIds().concat(TIDES).indexOf(x.field) >= 0 ? x.field : null;
      const np = normResearch({ at: now, newPaths: [Object.assign({}, x, { id, field: f || 'zz', title })] }).newPaths[0];
      if (np && f) fresh.push(Object.assign(np, mcp ? {} : { confidence: 'low' }));
    });
    if (!fresh.length && !Object.keys(upd).length) { say('Nothing new.', 3000); return; } // no news changes nothing
    store.research = { at: now, items, newPaths: old.newPaths.concat(fresh).slice(-12), sources: urls([].concat(...Object.values(upd).map(u => u.sources)), 8) };
    saveNow(); setCtx(rd);
    if (fresh.length) { say('Judging ' + fresh.length + ' new path' + (fresh.length === 1 ? '' : 's') + '…'); await judgePending(s, ctl, rd); rd.partial = failedKeys(rd).length > 0; }
    saveNow();
    say('Researched ' + dateText(now) + (fresh.length ? '. ' + fresh.length + ' newly opened path' + (fresh.length === 1 ? '' : 's') + ' added.' : '.'), 4000);
  } catch (e) { errToast(e, ctl); }
  finally { busy = null; refreshView(true); }
}
const dateText = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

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
  if (changed || force) {
    setCtx(view.reading);
    if (peekState && peekState.kind === 'path' && !BYID[peekState.id]) closePeek();
    if (peekState && peekState.kind === 'span' && !spanById(peekState.id)) closePeek();
    buildCanvas(); if (peekState) openPeek(peekState.kind, peekState.id, true);
  }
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
  const fk = view.reading ? failedKeys(view.reading) : [];
  if (view.kind !== 'example' && view.kind !== 'none' && view.reading && view.reading.partial && !msg) msg = fk.length ? fk.length + ' part' + (fk.length === 1 ? '' : 's') + ' of the reading didn’t come through.' : 'This read was cut short. Press Read to run it again.';
  const rt = $('#noteRetry'); rt.hidden = !(fk.length && sample && !notGranted && !busy && (view.kind === 'own' || view.kind === 'earlier'));
  const rs = menu.querySelector('[data-m="research"]'); rs.disabled = !(sample && !notGranted && (view.kind === 'own' || view.kind === 'earlier'));
  rs.title = rs.disabled ? 'Needs a read notebook and the reader' : 'Look for what is new on the paths still open';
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
const SEG = e => (e.kind === 'dropped' || e.kind === 'noticed' || e.kind === 'considered' || e.kind === 'did');

function branchD(b, x1) {
  const x0 = b.x0, y0 = b.ruleY, y = b.y;
  x1 = Math.max(x1, x0 + 34);
  return 'M' + x0 + ',' + y0 + ' C' + (x0 + 14) + ',' + y0 + ' ' + (x0 + 6) + ',' + y + ' ' + (x0 + 28) + ',' + y + ' L' + x1 + ',' + y;
}
function ribbon(wave, x0, x1, y, base, amp) {
  const top = [], bot = [];
  for (let t = Y0; t <= Y1 - 0.2 + 1e-6; t += 0.1) {
    const w = base + amp * Math.min(1, wave(t)); const x = tx(t);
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
    BETS.forEach(b => { const r = rd.paths[b.id]; if (r && r.regret === 'real') omit.add(b.id); });
    Object.keys(rd.paths).filter(id => BYID[id]).sort((p, q) => rd.paths[q].worth - rd.paths[p].worth).slice(0, 10).forEach(id => keys.add(id));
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
  for (let y = Y0; y <= YEAR + 1; y++) grid.append(sv('line', { class: 'grid', x1: tx(y), x2: tx(y), y1: 0, y2: LAYOUT.H, opacity: y % 5 === 0 ? 1 : 0.55 }));
  grid.append(sv('line', { class: 'nowline', x1: tx(NOW), x2: tx(NOW), y1: 0, y2: LAYOUT.H }));
  world.append(grid);
  // ribbons
  laneIds().forEach(id => {
    const L = LAYOUT.lanes[id];
    world.append(sv('path', { class: 'rib', d: ribbon(laneWave(id), 0, 0, L.ruleY, 0.5, 2.6), style: FIELD_NAME[id] ? null : 'fill:' + fcol(id) }));
  });
  TIDES.forEach(id => {
    const L = LAYOUT.tides[id];
    world.append(sv('path', { class: 'rib tide', d: ribbon(laneWave(id), 0, 0, L.ruleY, 0.35, 1.5), style: 'fill:var(--' + id + ')' }));
  });
  // crossing connectors
  BETS.filter(b => b.kind === 'cross' && b.fields.length > 1).forEach(b => {
    const ys = b.fields.map(f => HOMEY(f)).filter(Boolean);
    world.append(sv('line', { class: 'connector', x1: b.x0, x2: b.x0, y1: Math.min.apply(null, ys), y2: Math.max.apply(null, ys) }));
    ys.forEach(y => world.append(sv('circle', { cx: b.x0, cy: y, r: 1.6, fill: 'var(--dim)', opacity: 0.7, class: 'sdot' })));
  });
  // calendar spans: a thin translucent band at their dates on each lane they touched, with a small node at its top; under the branches
  const sbg = sv('g', { class: 'sbands' });
  if (rd) allSpans().forEach(sp => {
    const j = spanJd(sp, rd); if (!j) return;
    const yy = spanYears(sp); if (yy[1] < Y0 || yy[0] > Y1 - 0.2) return;
    const lanes = {};
    j.effects.forEach(e => { const b = BYID[e.pathId]; if (b && (LAYOUT.lanes[b.home] || LAYOUT.tides[b.home])) (lanes[b.home] = lanes[b.home] || []).push(e.lean); });
    const x0 = tx(clamp(yy[0], Y0, Y1 - 0.2)), x1 = tx(clamp(yy[1], Y0, Y1 - 0.2)), w = Math.max(x1 - x0, 3), xm = x0 + w / 2;
    Object.keys(lanes).forEach(id => {
      const m = lanes[id].reduce((p, q) => p + q, 0) / lanes[id].length; if (Math.abs(m) < 0.05) return;
      const L = LAYOUT.lanes[id] || LAYOUT.tides[id], top = L.ruleY - 3, ht = Math.max(14, L.top - top - 10), fed = m > 0, o = Math.abs(m);
      const lbl = (j.kind ? cap(j.kind) : 'Span') + ', ' + lengthText(isoIdx(sp.from), isoIdx(sp.to)) + ', ' + fname(id) + ': ' + leanText(m);
      const open = () => { if (!justDragged) openPeek('span', sp.id); };
      const band = sv('rect', { class: 'sband ' + (fed ? 'fed' : 'dr'), x: x0.toFixed(1), y: top.toFixed(1), width: w.toFixed(1), height: ht.toFixed(1), 'fill-opacity': fed ? (0.07 + 0.2 * o).toFixed(2) : 0.03, 'stroke-opacity': fed ? null : (0.3 + 0.5 * o).toFixed(2), 'data-id': sp.id }, sv('title', null, lbl));
      band.addEventListener('click', open);
      sbg.append(band);
      const nd = gl(xm, L.ruleY - 8, [sv('title', null, lbl), sv('circle', { class: 'hit', r: 11 }), sv('circle', { class: 'nd', r: 3.4 })], 'snode ' + (fed ? 'fed' : 'dr'));
      nd.setAttribute('tabindex', '0'); nd.setAttribute('role', 'button'); nd.setAttribute('aria-label', lbl); nd.setAttribute('data-id', sp.id); nd.style.opacity = (0.55 + 0.45 * o).toFixed(2);
      nd.addEventListener('click', open);
      nd.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); openPeek('span', sp.id); } });
      sbg.append(nd);
    });
  });
  world.append(sbg);
  // branches, in time order (tab order)
  const order = BETS.slice().sort((p, q) => p.a - q.a || p.z - q.z || p.y - q.y);
  ORDER = order.map(b => b.id); KEYORDER = order.filter(b => keys.has(b.id)).map(b => b.id);
  const bg = sv('g'), labLayer = sv('g', { class: 'labs' });
  order.forEach(b => {
    const r = rec(b.id);
    const open = r ? r.open : 0.5, worth = r ? r.worth : 0.45, cost = r ? r.cost : 0.2;
    const endNow = knownTo(b);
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
    if (b.z > endNow + 0.02) g.append(sv('line', { class: 'fut', x1: x1, x2: tx(Math.min(b.z, Y1 - 0.2)), y1: b.y, y2: b.y }));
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
    g.append(gl(b.x0, b.ruleY, sv('circle', { r: wb ? 4 : 3, fill: fcol(b.home), stroke: wb ? 'var(--ink)' : 'var(--bg)', 'stroke-width': wb ? 1.4 : 1 }), 'sdot'));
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
      let xe = cuts.length ? tx(Math.min.apply(null, cuts)) : tx(knownTo(bt));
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
  laneIds().forEach(id => { const s = h('span', { 'data-y': LAYOUT.lanes[id].ruleY, style: '--c:' + fcol(id) }, h('i'), fname(id), fitDot(id)); L.append(s); });
  L.append(h('span', { class: 'tide', 'data-y': LAYOUT.bandTop, style: '--c:var(--dim)' }, 'Shared tides'));
  TIDES.forEach(id => L.append(h('span', { class: 'tide', 'data-y': LAYOUT.tides[id].ruleY, style: '--c:' + fcol(id) }, h('i'), fname(id), fitDot(id))));
  buildStrip();
  const R = $('#ruler'); R.textContent = '';
  for (let y = Y0; y <= YEAR; y++) R.append(h('span', { 'data-t': y }, String(y)));
  R.append(h('span', { class: 'now', 'data-t': NOW }, 'now'));
  const lg = $('#legend'); lg.textContent = '';
  lg.append(h('span', null, '● did'), h('span', null, '━ walked'), h('span', null, '○ noticed'), h('span', null, '╱ dropped'), h('span', { class: 'hide-s' }, 'thicker = more open for you'), h('span', { class: 'hide-s' }, 'darker = worth more to you'), h('span', { class: 'hide-s' }, 'broken = costly for you'), h('button', { type: 'button', id: 'wavesBtn', class: 'linkbtn quiet', title: 'Where the thickness of the lanes comes from, and when it was fetched', onclick: () => { if (peekState && peekState.kind === 'waves') closePeek(); else openPeek('waves'); } }, wavesLine()));
}
// ---- life strip: one quiet row under the year ruler, a tick wherever a factor or the place changed
let stripOn = false, stripTicks = [], stripShut = false;
try { stripShut = localStorage.getItem('lookback.strip') === 'off'; } catch (e) { /* ignore */ }
const SP = () => (stripOn && !stripShut ? 16 : 0);
function lifeTicks(rd) {
  const A = rd && rd.A; if (!A) return [];
  const t = [];
  FACTORS.forEach(f => A.factors[f].periods.forEach((p, i) => { if (i > 0) t.push({ t: p.from, f, label: p.label || FACTOR_SHORT[f] }); }));
  A.places.forEach((p, i) => { if (i > 0 && p.key !== A.places[i - 1].key) t.push({ t: p.from, f: 'place', label: 'moved' }); });
  t.sort((p, q) => p.t - q.t);
  const out = [];
  t.forEach(x => {
    const last = out[out.length - 1];
    if (last && x.t - last.t < 0.35) { if (last.labels.indexOf(x.label) < 0) last.labels.push(x.label); }
    else out.push({ t: x.t, f: x.f, labels: [x.label] });
  });
  return out.filter(x => x.t >= Y0 && x.t <= Y1).map(x => ({ t: x.t, f: x.f, label: x.labels.slice(0, 2).join(' · ') }));
}
function buildStrip() {
  const S = $('#strip'), T = $('#stripTicks'); T.textContent = '';
  stripTicks = lifeTicks(view && view.reading);
  stripOn = stripTicks.length > 0;
  S.hidden = !stripOn; S.classList.toggle('shut', stripShut);
  $('#stripBtn').setAttribute('aria-expanded', String(!stripShut));
  $('#stripBtn').firstChild.textContent = stripShut ? 'life ▸' : 'life ▾';
  stripTicks.forEach(k => {
    const b = h('button', { class: 'tick', 'data-t': k.t, title: 'How it reads you: ' + (FACTOR_LABEL[k.f] || 'Places') + ' changes here (' + Math.floor(k.t) + ')', 'aria-label': k.label + ', ' + Math.floor(k.t) + '. Open how it reads you.' }, h('i'), h('span', null, k.label));
    b._w = k.label.length * 5.8 + 14;
    b.addEventListener('click', () => { if (peekState && peekState.kind === 'how' && peekState.id === k.f) { closePeek(); return; } openPeek('how', k.f); });
    T.append(b);
  });
}
$('#stripBtn').addEventListener('click', () => {
  stripShut = !stripShut; try { localStorage.setItem('lookback.strip', stripShut ? 'off' : 'on'); } catch (e) { /* ignore */ }
  buildStrip(); if (!userMoved) fit(); else applyView(true);
});
function placeStrip() {
  if (!stripOn || stripShut) return;
  const T = [...$('#stripTicks').children], W = cvwrap.clientWidth, xs = [];
  T.forEach(t => {
    const x = vt.x + tx(+t.dataset.t) * vt.s;
    t.style.left = x.toFixed(1) + 'px';
    const vis = x >= 46 && x <= W - 4;
    t.style.display = vis ? '' : 'none';
    xs.push(vis ? x : null);
  });
  T.forEach((t, i) => {
    if (xs[i] == null) return;
    const nx = xs.slice(i + 1).find(v => v != null), avail = (nx == null ? W - 6 : nx - 8) - xs[i] - 8;
    t.classList.toggle('nolab', avail < 26);
    t.firstChild.nextSibling.style.maxWidth = Math.max(0, avail).toFixed(0) + 'px';
  });
}
function ensureVisible(b) {
  const r = cvwrap.getBoundingClientRect();
  const sx = vt.x + b.x0 * vt.s, sy = vt.y + b.y * vt.s;
  if (sx < 24 || sx > r.width - 24 || sy < 40 + SP() || sy > r.height - 20) { vt.x += r.width / 2 - sx; vt.y += r.height / 2 - sy; userMoved = true; applyView(); }
}
function bottomChrome() {
  const r = cvwrap.getBoundingClientRect(); let top = r.bottom;
  ['#legend', '#note'].forEach(q => { const e = $(q); if (e && !e.hidden && e.offsetParent) top = Math.min(top, e.getBoundingClientRect().top); });
  return Math.max(0, r.bottom - top) + 8;
}
function size() { return { w: cvwrap.clientWidth, h: cvwrap.clientHeight }; }
function fitScale() { const z = size(); return clamp(Math.min((z.w - 24) / WW, (z.h - 36 - SP() - (z.w >= 600 ? bottomChrome() : 0)) / LAYOUT.H), 0.12, 1.4); }
let fitting = false, fitDepth = 0;
function fit() {
  const z = size(); if (!z.w || !z.h) return;
  let s = fitScale();
  if (z.w >= 600 && !fitting) {
    const avail = z.h - 36 - SP() - bottomChrome(), want = clamp(STRETCH * avail / (LAYOUT.H * s), 1, 2.4);
    if (Math.abs(want - STRETCH) > 0.03 && fitDepth < 3) { STRETCH = want; fitting = true; fitDepth++; try { buildCanvas(); } finally { fitting = false; } fit(); fitDepth = 0; return; }
  } else if (z.w < 600 && STRETCH !== 1 && !fitting) { STRETCH = 1; fitting = true; try { buildCanvas(); } finally { fitting = false; } return; }
  if (z.w < 600) { s = Math.max(s, 0.5); vt = { s, x: 8 - tx(2017.5) * s, y: 30 + SP() }; if (LAYOUT.H * s < z.h - 36 - SP()) vt.y = 30 + SP() + (z.h - 36 - SP() - LAYOUT.H * s) / 2; }
  else vt = { s, x: (z.w - WW * s) / 2, y: 28 + SP() + Math.max(0, (z.h - 36 - SP() - bottomChrome() - LAYOUT.H * s) / 2) };
  userMoved = false; applyView(true);
}
function clampView() {
  const z = size();
  vt.s = clamp(vt.s, Math.max(0.1, fitScale() * 0.7), 4);
  vt.x = clamp(vt.x, z.w - 80 - WW * vt.s, 80);
  vt.y = clamp(vt.y, z.h - 80 - LAYOUT.H * vt.s, 40 + SP());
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
  for (let i = 0; i < Ls.length; i++) { const y = vt.y + (+Ls[i].dataset.y) * vt.s - 21; Ls[i].style.top = y + 'px'; Ls[i].style.display = y < 26 + SP() ? 'none' : ''; }
  placeStrip();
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
    if (justDragged || (e.target.closest && e.target.closest('.en.link, .sband, .snode'))) return;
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
const retryBtn = (key, text) => h('button', { class: 'linkbtn quiet', onclick: () => (key === 'all' ? retryAll() : retryStep(key)) }, text || 'Read again');
const canRetry = () => !!(view && view.reading && (view.kind === 'own' || view.kind === 'earlier') && sample && !notGranted);
const yrPlain = t => (openAt(t, readAt()) ? upTo(readAt()) : String(Math.floor(t + 0.001)));
const SCENEW = ['hardly any', 'thin', 'some', 'lively', 'strong'], MARKETW = ['hardly any', 'thin', 'small', 'fair', 'strong'], REACHW = ['shut', 'narrow', 'partial', 'wide', 'wide open'], ACCESSW = ['shut', 'hard', 'partial', 'fair', 'open'];
const lw = (v, list) => (v == null ? 'can’t tell' : pick(v, list));
const peekDate = t => dateText(t);
function periodWord(l) { return l > 0.5 ? 'eases most paths' : l > 0.15 ? 'helps a little' : l < -0.5 ? 'narrows most paths' : l < -0.15 ? 'weighs a little' : 'neutral'; }
function factorBlock(A, f, opts) {
  const F = A.factors[f]; if (!F) return null;
  const win = opts && opts.win != null ? opts.win : null;
  const kids = [
    h('div', null, h('b', null, FACTOR_LABEL[f]), ' · ', LEANWORD(F.lean), h('span', { class: 'conf' }, F.nr ? 'not read' : F.confidence === 'low' ? 'unclear from the writing' : F.confidence + ' confidence')),
    h('div', null, F.read), F.quotes.map(quoteBlock)
  ];
  if (win != null && F.periods.length && Math.abs(win - F.lean) >= 0.1) kids.push(h('div', { class: 'muted' }, 'During this window it ' + periodWord(win) + '.'));
  if (opts && opts.periods && F.periods.length) {
    kids.push(h('div', { class: 'tl' }, F.periods.map(p => h('div', { class: 'tlrow' },
      h('span', { class: 'tlyr' }, yrPlain(p.from) + ' – ' + yrPlain(p.to)),
      h('span', null, h('b', { style: 'font-weight:500' }, (p.label ? cap(p.label) + ' · ' : '') + periodWord(p.lean)), p.read ? h('span', { class: 'muted', style: 'display:block' }, p.read) : null, p.quotes.map(quoteBlock))))));
  }
  return h('div', { class: 'fac', 'data-f': f }, kids);
}
function kindLine(b) {
  const d = b.exAt ? ' · ' + peekDate(b.exAt) : '';
  if (b.nw) return 'Researched for you' + d + '. Newly open for your fields and place.';
  if (b.sib) return 'Researched for you' + d + '. You didn’t write about this one; it sits in the same field.';
  return 'Researched for you' + d + '. You wrote about this' + (b.exKind ? ' (' + b.exKind + ')' : '') + '.';
}
function hereThen(rd, b) {
  const keys = placesFor(rd, b.a, b.z), nodes = [h('h3', null, 'Here and then', h('small', null, 'where you were while it was open'))];
  if (!keys.length) { nodes.push(h('p', { class: 'muted' }, rd.A.places.length ? 'None of the places in the notebook overlap these years.' : 'The notebook doesn’t say where you lived, so the local picture isn’t read.')); return nodes; }
  keys.slice(0, 2).forEach(k => {
    const pl = placeByKey(rd, k), lf = localFor(rd, k, b);
    nodes.push(h('div', { class: 'fac' }, h('b', null, pl.where), ' · ' + pl.spans.map(s => yrPlain(s[0]) + ' – ' + yrPlain(s[1])).join(', ') + (pl.kind ? ' · ' + pl.kind : '')));
    if (lf) {
      const F = lf.F;
      nodes.push(h('div', { class: 'rows' }, [['Scene', F.scene, SCENEW], ['Market', F.market, MARKETW], ['Reach', F.reach, REACHW], ['Access', F.access, ACCESSW]].map(([n, v, w]) => h('div', { class: 'row' }, h('span', { class: 'k' }, n), v == null ? h('span') : dots(v), h('span', null, lw(v, w))))));
      nodes.push(h('p', null, F.read));
      if (F.events.length) nodes.push(h('ul', null, F.events.map(e => h('li', null, h('span', { class: 'muted' }, Math.floor(e.t) + ' · '), e.text))));
      if (F.sources.length) nodes.push(h('ul', { class: 'src' }, F.sources.map(u => h('li', null, srcLink(u)))));
      nodes.push(h('p', { class: 'muted' }, (lf.f !== b.home ? 'Read for ' + fname(lf.f) + '. ' : '') + 'Local read, ' + (F.confidence === 'low' ? 'unsure' : F.confidence + ' confidence')+ '.'));
    } else if (stepFailed(rd, 'L:' + k)) {
      nodes.push(h('p', { class: 'muted' }, 'Local read: not read. ', canRetry() ? retryBtn('L:' + k) : null));
    } else nodes.push(h('p', { class: 'muted' }, 'No local read for ' + fname(b.home) + ' in this place.'));
  });
  return nodes;
}
function peekPath(id, keep) {
  const b = BYID[id]; if (!b) return;
  const rd = view && view.reading, r = rec(id), P = b.path, bt = b.bet, A = rd && rd.A;
  const f = fieldsOf(b);
  const nodes = [];
  nodes.push(h('h2', null, b.title));
  nodes.push(h('div', { class: 'meta' }, h('span', null, 'Open ' + windowText(b).replace(' to ', ' – ')), f.map(x => h('span', { class: 'fd', style: '--c:' + fcol(x) }, h('i'), fname(x)))));
  if (b.ex) nodes.push(h('p', { class: 'muted', style: 'margin:0 0 4px' }, kindLine(b)));
  nodes.push(h('h3', null, 'For you', h('small', null, 'read from your notebook · fuzzy')));
  if (view && view.kind === 'example') nodes.push(h('p', { class: 'muted' }, 'This is the example notebook’s reading, for a made-up person.'));
  if (r) {
    nodes.push(h('div', { class: 'rows' },
      [['Open', 'open'], ['Cost', 'cost'], ['Odds', 'odds'], ['Worth', 'worth']].map(([k, key]) => h('div', { class: 'row' }, h('span', { class: 'k' }, k), dots(r[key]), h('span', null, WORDS[key](r[key]))))));
    if (r.why) nodes.push(h('p', { class: 'why' }, r.why));
    nodes.push(h('p', { class: 'muted' }, r.walked === 'yes' ? 'The notebook says you walked this.' : r.walked === 'partly' ? 'The notebook says you walked a smaller version of this.' : 'Nothing in the notebook says you walked this.'));
    if (r.regret === 'real') nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'This one cost you. '), r.regretWhy));
    else if (r.regret === 'felt') nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'This only feels like a miss. '), r.regretWhy));
    if (rd && stillOpen(b) && r.firstMonth) nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'First month. '), r.firstMonth));
    nodes.push.apply(nodes, hereThen(rd, b));
    const ents = A ? A.entries.filter(e => e.pathId === id && e.quote) : [];
    if (ents.length) {
      nodes.push(h('h3', null, 'In your notebook'));
      ents.forEach(e => nodes.push(h('div', { class: 'fac' }, h('div', null, h('b', null, cap({ did: 'did', noticed: 'noticed', dropped: 'dropped', considered: 'considered' }[e.kind])), ' · ' + Math.floor(e.year)), quoteBlock(e.quote))));
    } else if (b.ex && b.exQuotes.length) {
      nodes.push(h('h3', null, 'In your notebook'));
      b.exQuotes.forEach(q => nodes.push(quoteBlock(q)));
    }
    if (A && r.leans.length) {
      nodes.push(h('h3', null, 'What moved it'));
      const li = leansIn(A, b.a, b.z);
      r.leans.forEach(l => nodes.push(A.factors[l] ? factorBlock(A, l, { win: li[l] }) : traitBlock(A, l)));
      if (r.leans.every(l => (A.factors[l] || traitOf(A, l) || { confidence: 'low' }).confidence === 'low')) nodes.push(h('p', { class: 'muted' }, 'Your writing is thin on what matters most here, so this stays close to the research baseline.'));
    }
  } else {
    const lost = idFailed(rd, id);
    nodes.push(h('p', { class: 'muted' }, lost ? 'Not read. ' : view && view.kind === 'none' && sample && !notGranted ? 'Not read yet. Press Read and this path will be judged for you.' : 'No reading for this path yet, so only the research below applies.', lost && canRetry() ? retryBtn(Object.keys(rd.steps).find(k => k[0] === 'B' && !rd.steps[k].ok && (rd.steps[k].ids || []).indexOf(id) >= 0)) : null));
  }
  const touch = spansTouching(id);
  if (touch.length) {
    nodes.push(h('h3', null, 'Spans in this window', h('small', null, 'what you were doing, and what it did here')));
    touch.forEach(({ sp, e }) => nodes.push(h('button', { type: 'button', class: 'crow', onclick: () => openPeek('span', sp.id) },
      h('span', { class: 'ct' }, kindName(spanJd(sp))),
      h('span', { class: 'cm' }, lengthText(isoIdx(sp.from), isoIdx(sp.to)) + ' · ' + leanText(e.lean)),
      e.why ? h('span', { class: 'cw' }, e.why) : null)));
  }
  if (b.upd) {
    const U = b.upd;
    nodes.push(h('h3', null, 'Since then', h('small', null, 'researched ' + peekDate(b.updAt))));
    if (U.evidence) nodes.push(h('p', null, U.evidence));
    if (U.baseRate) nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'Base rate now. '), U.baseRate));
    if (U.outcomes && (U.outcomes.low || U.outcomes.typical || U.outcomes.high)) nodes.push(h('dl', { class: 'kv' }, [['Low', U.outcomes.low], ['Typical', U.outcomes.typical], ['High', U.outcomes.high]].filter(x => x[1]).map(x => [h('dt', null, x[0]), h('dd', null, x[1])])));
    if (U.sources.length) nodes.push(h('ul', { class: 'src' }, U.sources.map(u => h('li', null, srcLink(u)))));
  }
  if (P && (b.ex ? b.researched : true)) {
    const t = P.takes || {};
    nodes.push(h('h3', null, 'What it takes', b.ex ? null : h('small', null, 'general research')));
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
    if (P.placeNote) nodes.push(h('p', { class: 'muted' }, 'Country level, general research: ' + P.placeNote));
  }
  if (b.ex && !b.researched) {
    nodes.push(h('p', { class: 'muted', style: 'margin-top:14px' }, 'Not researched. ', canRetry() && stepFailed(rd, 'R:' + b.home) ? retryBtn('R:' + b.home) : null));
  } else {
    nodes.push(h('h3', null, 'Known then', b.ex ? null : h('small', null, 'general research')));
    if (bt.evidenceThen) nodes.push(h('p', null, bt.evidenceThen));
    if (bt.who) nodes.push(h('p', { class: 'muted' }, 'Who it suits: ' + bt.who));
    if (bt.cost) nodes.push(h('p', { class: 'muted' }, 'Cost in the research: ' + bt.cost));
    if (bt.baseRate) nodes.push(h('p', null, h('b', { style: 'font-weight:500' }, 'Base rate. '), bt.baseRate));
    if (bt.outcomes) nodes.push(h('dl', { class: 'kv' }, [['Low', bt.outcomes.low], ['Typical', bt.outcomes.typical], ['High', bt.outcomes.high]].filter(x => x[1]).map(x => [h('dt', null, x[0]), h('dd', null, x[1])])));
    const srcs = [].concat((P && P.sources) || [], bt.sources || []).filter(safeUrl).filter((u, i, a) => a.indexOf(u) === i);
    if (srcs.length) { nodes.push(h('h3', null, 'Sources')); nodes.push(h('ul', { class: 'src' }, srcs.map(u => h('li', null, srcLink(u))))); }
    nodes.push(h('p', { class: 'muted', style: 'margin-top:14px' }, 'Research confidence: ' + (bt.confidence || 'unknown') + (P && P.confidence && !b.ex ? ' (process notes: ' + P.confidence + ')' : '') + '.'));
  }
  show(nodes, keep);
}
function traitOf(A, name) { return A.sheet && A.sheet.traits.find(t => t.name === name); }
function traitBlock(A, name) {
  const t = traitOf(A, name); if (!t) return null;
  return h('div', { class: 'fac' }, h('div', null, h('b', null, cap(t.name)), ' \u00b7 ' + TRAITWORD(t.level), h('span', { class: 'conf' }, t.confidence === 'low' ? 'unclear from the writing' : t.confidence + ' confidence')), h('div', null, t.read), t.quotes.map(quoteBlock));
}
const TRAITWORD = v => v < 0.2 ? 'very low' : v < 0.4 ? 'lowish' : v < 0.6 ? 'middling' : v < 0.8 ? 'fairly high' : 'high';
// temperament: the traits read together on two fuzzy axes, each trait weighted by how sure the reading is
const CONFW = { high: 1, medium: 0.7, low: 0.35 };
const AXES = {
  drive: { label: 'Drive', poles: ['unhurried', 'driven'], traits: ['risk appetite', 'need for novelty', 'competitiveness', 'extraversion'] },
  steady: { label: 'Steadiness', poles: ['unsettled', 'steady'], traits: ['steadiness under pressure', 'patience with slow feedback', 'conscientiousness', 'tolerance for obscurity'] }
};
function axisOf(S, key) {
  let w = 0, v = 0;
  AXES[key].traits.forEach(n => { const t = S.traits.find(x => x.name === n); if (!t) return; const k = CONFW[t.confidence] || 0.35; w += k; v += k * t.level; });
  return w ? { level: v / w, sure: w / AXES[key].traits.length } : { level: 0.5, sure: 0 };
}
const DEG = d => d > 0.32 ? 'very ' : d > 0.16 ? '' : d > 0.07 ? 'a little ' : null;
function temperamentWord(dr, st) {
  const part = (a, poles) => { const d = Math.abs(a.level - 0.5), adv = DEG(d); return adv == null ? null : adv + poles[a.level > 0.5 ? 1 : 0]; };
  const w = [part(st, AXES.steady.poles), part(dr, AXES.drive.poles)].filter(Boolean);
  return w.length ? w.join(', ') : 'even, hard to pin down';
}
// pairs of traits read together; each fires by degree, the strongest few make the profile
const PROFILE_RULES = [
  [['patience with slow feedback', 1], ['tolerance for obscurity', 1], 'Can keep at something for years with little reward and no audience.'],
  [['patience with slow feedback', 1], ['tolerance for obscurity', 0], 'Will wait for results, but wants someone to see the work.'],
  [['patience with slow feedback', 0], ['need for novelty', 1], 'Wants results soon, and moves on when they don’t come.'],
  [['risk appetite', 0], ['conscientiousness', 1], 'Bets small and keeps the base safe; builds slowly rather than leaping.'],
  [['risk appetite', 1], ['steadiness under pressure', 0], 'Takes big swings and feels the losses hard.'],
  [['risk appetite', 1], ['steadiness under pressure', 1], 'Takes real risks and holds steady when they go wrong.'],
  [['risk appetite', 0], ['steadiness under pressure', 0], 'Avoids risk partly because setbacks shake them.'],
  [['extraversion', 0], ['agreeableness', 1], 'Works best alone, but quietly carries other people’s needs.'],
  [['extraversion', 0], ['competitiveness', 0], 'Measures against their own last effort, not against other people.'],
  [['extraversion', 1], ['competitiveness', 1], 'Feeds on other people, and on beating them.'],
  [['openness', 1], ['need for novelty', 1], 'Tries many things; breadth comes faster than depth.'],
  [['openness', 1], ['need for novelty', 0], 'Curious, but keeps coming back to the same few things.'],
  [['conscientiousness', 1], ['physical durability', 0], 'Trains and works hard, and the body is where it breaks first.'],
  [['steadiness under pressure', 1], ['physical durability', 1], 'Takes knocks, physical and otherwise, and keeps going.'],
  [['conscientiousness', 0], ['need for novelty', 1], 'Starts quickly and drops things before they pay.']
];
function composeProfile(S) {
  const T = n => S.traits.find(x => x.name === n);
  const scored = PROFILE_RULES.map(([a, b, text]) => {
    const ta = T(a[0]), tb = T(b[0]); if (!ta || !tb) return null;
    const side = (t, hi) => (hi ? t.level - 0.5 : 0.5 - t.level) * (CONFW[t.confidence] || 0.35);
    return { text, from: [a[0], b[0]], score: Math.min(side(ta, a[1]), side(tb, b[1])), low: ta.confidence === 'low' || tb.confidence === 'low' };
  }).filter(r => r && r.score > 0.03).sort((x, y) => y.score - x.score);
  const used = {}, out = [];
  scored.forEach(r => { if (out.length >= 4 || r.from.some(n => (used[n] || 0) >= 2)) return; r.from.forEach(n => { used[n] = (used[n] || 0) + 1; }); out.push(r); });
  return out;
}
function scale(level, conf, poles, label) {
  const band = conf === 'high' ? 0.06 : conf === 'medium' ? 0.12 : 0.22, l = Math.max(0, level - band), r = Math.min(1, level + band);
  return h('span', { class: 'scale', role: 'img', 'aria-label': label },
    h('span', { class: 'pole' }, poles[0]),
    h('span', { class: 'track' }, [0, 0.25, 0.5, 0.75, 1].map(x => h('u', { style: 'left:' + x * 100 + '%' })), h('s', { style: 'left:' + l * 100 + '%;width:' + (r - l) * 100 + '%' }), h('i', { class: conf === 'low' ? 'unsure' : '', style: 'left:' + level * 100 + '%' })),
    h('span', { class: 'pole' }, poles[1]));
}
function peekCharacter(keep) {
  const rd = view && view.reading, S = rd && rd.A.sheet, nodes = [h('h2', null, 'Character')];
  if (!S) {
    nodes.push(h('p', { class: 'muted' }, rd ? 'This reading has no character sheet. Press Read again to add one.' : 'Nothing has been read yet. Write in the notebook and press Read, and a sheet of how you tend to work will appear here, with your own words as the evidence.'));
    return show(nodes, keep);
  }
  nodes.push(h('p', { class: 'muted' }, (view.kind === 'example' ? 'The example notebook’s sheet, for a made-up person. ' : 'Inferred from what you kept doing and what you dropped. ') + 'No trait is good or bad: different people suit different paths. To correct it, write more.'));
  if (S.archetype) nodes.push(h('p', { class: 'why', style: 'font-size:17px;margin:14px 0 4px' }, S.archetype));
  // temperament and profile
  const dr = axisOf(S, 'drive'), st = axisOf(S, 'steady'), axConf = a => a.sure > 0.8 ? 'high' : a.sure > 0.5 ? 'medium' : 'low';
  nodes.push(h('h3', null, 'Temperament'));
  nodes.push(h('p', { class: 'temper' }, cap(S.temperament || temperamentWord(dr, st))));
  [['steady', st], ['drive', dr]].forEach(([k, a]) => nodes.push(h('div', { class: 'tax' },
    h('div', { class: 'trl', title: 'From ' + AXES[k].traits.join(', ') }, h('span', { class: 'tn' }, AXES[k].label), h('span', { class: 'tc' }, TRAITWORD(a.level))),
    scale(a.level, axConf(a), AXES[k].poles, AXES[k].label + ': ' + TRAITWORD(a.level)))));
  nodes.push(h('h3', null, 'Profile', h('small', null, 'how the traits act together')));
  if (S.profile) nodes.push(h('p', { class: 'profile' }, S.profile));
  else {
    const pr = composeProfile(S);
    if (!pr.length) nodes.push(h('p', { class: 'muted' }, 'The traits sit too near the middle to say much yet.'));
    pr.forEach(r => nodes.push(h('div', { class: 'prof' }, h('div', null, (r.low ? 'Probably: ' : '') + r.text), h('div', { class: 'tc' }, r.from.join(' + ')))));
  }
  nodes.push(h('h3', null, 'Qualities', h('small', null, 'tap one for the words behind it')));
  S.traits.forEach(t => {
    const poles = POLES[t.name] || ['low', 'high'];
    nodes.push(h('details', { class: 'trait' },
      h('summary', null,
        h('span', { class: 'trl' }, h('span', { class: 'tn' }, cap(t.name)), h('span', { class: 'tc' }, TRAITWORD(t.level) + (t.confidence === 'low' ? ' · unsure' : ''))),
        scale(t.level, t.confidence, poles, cap(t.name) + ': ' + TRAITWORD(t.level) + ', ' + t.confidence + ' confidence')),
      h('div', { class: 'tb' }, h('div', null, cap(TRAITWORD(t.level)) + '. ' + t.read), t.quotes.length ? t.quotes.map(quoteBlock) : h('div', { class: 'muted' }, 'No words of yours to point to.'))));
  });
  nodes.push(h('h3', null, 'What suits you', h('small', null, 'strongest first')));
  S.suits.slice().sort((a, b) => b.fit - a.fit).forEach(x => nodes.push(h('div', { class: 'fac' },
    h('div', { class: 'row', style: 'grid-template-columns:110px 62px 1fr' }, h('b', { style: 'font-weight:500;display:inline-flex;align-items:center;gap:6px' }, h('span', { class: 'fd', style: '--c:var(--' + x.domain + ')' }, h('i')), FIELD_NAME[x.domain] || x.domain), dots(x.fit), h('span', null, pick(x.fit, ['poor fit', 'weak fit', 'some fit', 'good fit', 'strong fit']))),
    x.why ? h('div', null, x.why) : null)));
  show(nodes, keep);
}
function peekReading(keep, focus) {
  const rd = view && view.reading, nodes = [h('h2', null, 'How it reads you')];
  if (!rd) {
    nodes.push(h('p', { class: 'muted' }, 'Nothing has been read yet. Write in the notebook and press Read. Everything it infers will show up here, with your own words as the evidence.'));
    return show(nodes, keep);
  }
  const A = rd.A;
  nodes.push(h('p', { class: 'muted' }, view.kind === 'example' ? 'This is the reading of the example notebook, a made-up person.' : 'Read from your notebook. Nothing here is a form: if something is wrong, write more and read again.'));
  nodes.push(h('h3', null, 'Your situation', h('small', null, 'a timeline where it changed')));
  FACTORS.forEach(f => nodes.push(factorBlock(A, f, { periods: true })));
  if (A.miss && A.miss.length && view.kind !== 'example') nodes.push(h('p', { class: 'muted' }, 'Not read: ' + A.miss.map(m => FACTOR_LABEL[m] ? FACTOR_LABEL[m].toLowerCase() : m).join(', ') + '. ', canRetry() ? h('button', { class: 'linkbtn quiet', onclick: () => runRead(false) }, 'Read again') : null));
  nodes.push(h('h3', { 'data-f': 'place' }, 'Places', h('small', null, 'where you were, and what was local there')));
  const places = distinctPlaces(A);
  if (!places.length) nodes.push(h('p', { class: 'muted' }, 'The notebook doesn’t say where you lived, so there is no local read. Writing about where you were, and when, adds one.'));
  places.forEach(pl => {
    nodes.push(h('div', { class: 'fac', 'data-f': 'place-' + pl.key }, h('div', null, h('b', null, pl.where), ' · ' + pl.spans.map(s => yrPlain(s[0]) + ' – ' + yrPlain(s[1])).join(', ') + (pl.kind ? ' · ' + pl.kind : '')), (pl.quotes || []).map(quoteBlock)));
    const L = rd.local[pl.key];
    if (L) Object.keys(L.fields).forEach(f => {
      const F = L.fields[f];
      nodes.push(h('details', { class: 'trait loc' },
        h('summary', null, h('span', { class: 'fd', style: '--c:' + fcol(f) }, h('i'), fname(f)), h('span', { class: 'tc' }, 'scene ' + lw(F.scene, SCENEW) + ' · market ' + lw(F.market, MARKETW) + ' · reach ' + lw(F.reach, REACHW) + ' · access ' + lw(F.access, ACCESSW))),
        h('div', { class: 'tb' }, h('div', null, F.read), F.events.length ? h('ul', null, F.events.map(e => h('li', null, Math.floor(e.t) + ' · ' + e.text))) : null, F.sources.length ? h('ul', { class: 'src' }, F.sources.map(u => h('li', null, srcLink(u)))) : null,
          h('div', { class: 'muted' }, (F.confidence === 'low' ? 'Unsure' : cap(F.confidence) + ' confidence') + '.'))));
    });
    else if (stepFailed(rd, 'L:' + pl.key)) nodes.push(h('p', { class: 'muted' }, 'Local read: not read. ', canRetry() ? retryBtn('L:' + pl.key) : null));
    else nodes.push(h('p', { class: 'muted' }, 'No local read yet.'));
  });
  nodes.push(h('h3', null, 'What seems to matter to you', h('small', null, A.values.confidence + ' confidence')));
  const vw = v => v == null ? 'can’t tell' : v < 0.2 ? 'hardly there' : v < 0.4 ? 'some' : v < 0.6 ? 'matters' : v < 0.8 ? 'matters a lot' : 'comes first';
  nodes.push(h('div', { class: 'rows' }, VALUE_KEYS.map(k => h('div', { class: 'row' }, h('span', { class: 'k' }, cap(k)), A.values[k] == null ? h('span') : dots(A.values[k]), h('span', null, vw(A.values[k]))))));
  A.values.quotes.forEach(q => nodes.push(quoteBlock(q)));
  if (A.extraFields.length) {
    nodes.push(h('h3', null, 'Fields you wrote about', h('small', null, 'beyond the researched seven')));
    A.extraFields.forEach(x => nodes.push(h('div', { class: 'fac' }, h('b', { style: 'font-weight:500;display:inline-flex;align-items:center;gap:6px' }, h('span', { class: 'fd', style: '--c:' + fcol(x.id) }, h('i')), x.name), x.quotes.map(quoteBlock))));
  }
  if (A.unknown.length) {
    nodes.push(h('h3', null, 'What it can’t tell', h('small', null, 'write about these and it reads you better')));
    nodes.push(h('ul', null, A.unknown.map(u => h('li', null, u))));
  }
  const n = Object.keys(rd.paths).length;
  nodes.push(h('p', { class: 'muted', style: 'margin-top:18px' }, A.entries.length + ' dated things found in the writing. ' + n + ' of ' + BETS.length + ' paths judged.'));
  const fk = failedKeys(rd);
  if (fk.length && canRetry()) nodes.push(h('p', { class: 'muted' }, fk.length + ' part' + (fk.length === 1 ? '' : 's') + ' didn’t come through. ', retryBtn('all', 'Read those again')));
  show(nodes, keep);
  if (focus) { const el = peekBody.querySelector('[data-f="' + focus + '"]'); if (el) { el.classList.add('hl'); peekBody.scrollTop = Math.max(0, el.getBoundingClientRect().top - peekBody.getBoundingClientRect().top + peekBody.scrollTop - 14); } }
}
const rowFor = (x) => {
  const { b, r } = x;
  return h('button', { class: 'crow', onclick: () => openPeek('path', b.id) },
    h('span', { class: 'ct' }, b.title),
    h('span', { class: 'cm' }, fname(b.home) + ' · ' + windowText(b).replace(' to ', ' – ')),
    r.regretWhy ? h('span', { class: 'cw' }, r.regretWhy) : null,
    h('span', { class: 'cd' }, dots(clamp(weight(r) / 0.35, 0, 1)), h('span', null, 'weight')));
};
function peekClosure(keep) {
  const rd = view && view.reading, nodes = [h('h2', null, 'Closure')];
  if (!rd || !Object.keys(rd.paths).length) {
    nodes.push(h('p', { class: 'muted' }, 'Nothing has been judged yet. Write in the notebook and press Read, and this will say which skipped paths really cost you and which only feel like they did.'));
    return show(nodes, keep);
  }
  const L = lists(rd);
  nodes.push(h('p', { class: 'muted' }, (view.kind === 'example' ? 'The example notebook’s reading, for a made-up person. ' : '') + 'Which skipped paths really cost you, and which only feel as if they did. Judged by what you value and what each would have taken from you.'));
  if (rd.closure) nodes.push(h('p', { class: 'why closing' }, rd.closure.text));
  else if (stepFailed(rd, 'C')) nodes.push(h('p', { class: 'muted' }, 'The closing read didn’t come through. ', canRetry() ? retryBtn('C') : null));
  else if (!L.real.length && !L.felt.length) nodes.push(h('p', { class: 'why closing' }, 'Nothing in this reading looks like a skipped path that was open, worth a lot to you, affordable and knowable.'));
  const sec = (title, sub, list, none, cap0) => {
    nodes.push(h('h3', null, title, h('small', null, sub)));
    if (!list.length) nodes.push(h('p', { class: 'muted' }, none));
    list.slice(0, cap0).forEach(x => nodes.push(rowFor(x)));
    if (list.length > cap0) nodes.push(h('p', { class: 'muted' }, 'and ' + (list.length - cap0) + ' more, lighter.'));
  };
  sec('Cost you', 'open, worth a lot to you, affordable, and you could have known', L.real, 'None that clearly did.', 12);
  sec('Only feels like it', 'low odds for you, too costly for what you value, unknowable then, or only the high tail', L.felt, 'None.', 12);
  sec('Walked, and worth it', 'paths you took that were worth a lot to you', L.good, 'None marked yet.', 8);
  const miss = BETS.filter(b => !rd.paths[b.id]).length;
  if (miss) nodes.push(h('p', { class: 'muted', style: 'margin-top:14px' }, miss + ' path' + (miss === 1 ? ' hasn’t' : 's haven’t') + ' been judged, so these lists may be short. ', failedKeys(rd).some(k => k[0] === 'B') && canRetry() ? retryBtn('all') : null));
  show(nodes, keep);
}
function localLine(rd, b) {
  const np = nowPlace(rd); if (!np) return null;
  const lf = localFor(rd, np.key, b); if (!lf) return null;
  const F = lf.F;
  return 'In ' + np.where.split(',')[0] + ': scene ' + lw(F.scene, SCENEW) + ', market ' + lw(F.market, MARKETW) + ', reach ' + lw(F.reach, REACHW) + ', access ' + lw(F.access, ACCESSW) + '.';
}
function peekNow(keep) {
  const rd = view && view.reading, nodes = [h('h2', null, 'Now')];
  if (!rd) {
    nodes.push(h('p', { class: 'muted' }, 'Nothing has been read yet. Once the notebook is read, this lists the paths still open today for you, described rather than recommended.'));
    return show(nodes, keep);
  }
  nodes.push(h('p', { class: 'muted' }, (view.kind === 'example' ? 'The example notebook’s reading, for a made-up person. ' : '') + 'Paths whose window reaches today, ordered by how open, worth and likely they are for you. Described, not recommended.'));
  const np = nowPlace(rd);
  nodes.push(h('p', null, np ? 'Where you are now: ' + np.where + (np.kind ? ' (' + np.kind + ')' : '') + '.' : 'The notebook doesn’t say where you live now, so there is no local read.'));
  const open = BETS.filter(stillOpen);
  const read = open.filter(b => rd.paths[b.id]).sort((p, q) => rd.paths[q.id].open * rd.paths[q.id].worth * rd.paths[q.id].odds - rd.paths[p.id].open * rd.paths[p.id].worth * rd.paths[p.id].odds);
  nodes.push(h('h3', null, 'Still open', h('small', null, read.length + ' of ' + open.length + ' judged')));
  if (!read.length) nodes.push(h('p', { class: 'muted' }, 'None judged yet.'));
  read.slice(0, 14).forEach(b => {
    const r = rd.paths[b.id], ll = localLine(rd, b);
    nodes.push(h('button', { class: 'crow', onclick: () => openPeek('path', b.id) },
      h('span', { class: 'ct' }, b.title, b.nw ? h('span', { class: 'newtag' }, 'new') : null),
      h('span', { class: 'cm' }, fname(b.home) + ' · cost ' + WORDS.cost(r.cost) + ' · odds ' + WORDS.odds(r.odds)),
      ll ? h('span', { class: 'cw' }, ll) : null,
      r.firstMonth ? h('span', { class: 'cw' }, h('b', { style: 'font-weight:500' }, 'First month. '), r.firstMonth) : null,
      h('span', { class: 'cd' }, dots(r.open), h('span', null, 'open'))));
  });
  if (read.length > 14) nodes.push(h('p', { class: 'muted' }, 'and ' + (read.length - 14) + ' more, lighter.'));
  nodes.push(h('h3', null, 'Research', h('small', null, 'for paths still open')));
  const age = researchAge();
  if (age == null) nodes.push(h('p', { class: 'muted' }, 'Only the general research is behind these so far. '));
  else nodes.push(h('p', { class: 'muted' }, 'Researched ' + peekDate(store.research.at) + (age > RESEARCH_DAYS ? ', ' + age + ' days ago, so some of it may be out of date.' : '.') + (store.research.newPaths.length ? ' ' + store.research.newPaths.length + ' newly opened path' + (store.research.newPaths.length === 1 ? '' : 's') + ' added.' : '')));
  const src = (store.research && store.research.sources) || [];
  if (src.length) nodes.push(h('ul', { class: 'src' }, src.map(u => h('li', null, srcLink(u)))));
  if (sample && !notGranted && (view.kind === 'own' || view.kind === 'earlier')) nodes.push(h('p', null, h('button', { class: 'linkbtn quiet', onclick: () => runResearch() }, age == null ? 'Research these now' : 'Refresh research')));
  show(nodes, keep);
}
function show(nodes, keep) {
  const top = keep ? peekBody.scrollTop : 0;
  peekBody.textContent = ''; peekBody.append.apply(peekBody, nodes.filter(Boolean)); peekBody.scrollTop = top;
}
// ---------------------------------------------------------------- waves: fetched, with where from and when
const unfetched = () => (WAVES || []).filter(w => !w.points.length);
function wavesLine() {
  if (wavesErr) return 'waves missing';
  if (!WAVES) return 'waves…';
  const n = unfetched().length, got = WAVES.filter(w => w.at).map(w => Date.parse(w.at));
  return !got.length ? 'waves missing' : n ? 'waves, ' + n + ' missing' : 'waves, ' + dateText(Math.min(...got)).replace(/,.*/, '');
}
function peekWaves(keep) {
  const nodes = [h('h2', null, 'Waves')];
  nodes.push(h('p', { class: 'muted' }, 'A lane’s line is thick when its busiest wave was near its own peak since ' + Y0 + '. Page views show attention, not money or jobs. After the last month fetched, the line goes plain.'));
  if (wavesErr) nodes.push(h('p', null, wavesErr + ' The lanes are plain lines until then. '), h('p', null, h('button', { type: 'button', class: 'linkbtn', onclick: () => { asks = 0; getWaves(); } }, 'Fetch again')));
  else if (!WAVES) nodes.push(h('p', { class: 'muted' }, 'Fetching…'));
  else LANES.concat(TIDES).forEach(id => {
    const ws = WAVES.filter(w => w.lane === id); if (!ws.length) return;
    nodes.push(h('h3', null, fname(id)));
    ws.forEach(w => nodes.push(h('div', { class: 'fac', 'data-w': w.id }, h('div', null, h('b', { style: 'font-weight:500' }, w.name)),
      w.says ? h('div', null, w.says + '.') : null,
      w.points.length ? h('div', { class: 'muted' }, h('a', { href: w.page, target: '_blank', rel: 'noopener noreferrer' }, w.source), ' · to ' + w.to + ' · fetched ' + dateText(Date.parse(w.at))) : null,
      w.points.length ? (w.late ? h('div', { class: 'muted' }, w.late + ' This is the last copy.') : null) : h('div', { class: 'muted' }, 'Not drawn. ' + w.missing + ' ', w.page ? h('a', { href: w.page, target: '_blank', rel: 'noopener noreferrer' }, w.source) : null))));
  });
  show(nodes, keep);
}
let asks = 0;
async function getWaves() {
  try {
    const r = await fetch('../api/waves', { cache: 'no-store' }); if (!r.ok) throw new Error();
    const j = await r.json(); if (!Array.isArray(j.waves)) throw new Error();
    WAVES = j.waves.filter(w => w && Array.isArray(w.points)); wavesErr = '';
  } catch (e) { if (!WAVES) wavesErr = 'The waves couldn’t be fetched.'; }
  buildCanvas(); if (peekState && peekState.kind === 'waves') peekWaves(true);
  // a busy source is asked again while the page is open, a few times
  if (WAVES && WAVES.some(w => /busy/.test(w.missing || w.late || '')) && ++asks < 6) setTimeout(getWaves, 60000);
}

function openPeek(kind, id, keep) {
  if (!keep) lastFocus = document.activeElement;
  peekState = { kind, id };
  peek.hidden = false;
  peek.classList.toggle('wide', kind === 'calendar');
  if (kind !== 'span') { cal.edit = null; cal.arm = null; }
  if (kind === 'path') peekPath(id, keep); else if (kind === 'waves') peekWaves(keep); else if (kind === 'calendar') peekCalendar(keep); else if (kind === 'span') peekSpan(id, keep); else if (kind === 'character') peekCharacter(keep); else if (kind === 'closure') peekClosure(keep); else if (kind === 'now') peekNow(keep); else peekReading(keep, kind === 'how' ? id : null);
  peek.hidden = false;
  peek.setAttribute('aria-label', kind === 'path' ? (BYID[id] || {}).title || 'Path' : { character: 'Character', closure: 'Closure', now: 'Now', calendar: 'Calendar', span: 'A span', waves: 'Waves' }[kind] || 'How it reads you');
  $('#howBtn').setAttribute('aria-pressed', String(kind === 'how'));
  ['character', 'closure', 'now', 'calendar'].forEach(k => { const bt = $('#' + k + 'Btn'); if (bt) bt.setAttribute('aria-pressed', String(kind === k)); });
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
  peek.hidden = true; peek.classList.remove('wide'); peekState = null; selId = null; navList = null; cal.note = null;
  if (was && was.x0 != null) { const z = size(); vt.x = z.w / 2 - (was.x0 + 60) * vt.s; vt.y = z.h / 2 - was.y * vt.s; userMoved = true; applyView(); }
  $('#howBtn').setAttribute('aria-pressed', 'false');
  ['character', 'closure', 'now', 'calendar'].forEach(k => { const bt = $('#' + k + 'Btn'); if (bt) bt.setAttribute('aria-pressed', 'false'); });
  cv.querySelectorAll('.br.sel').forEach(g => g.classList.remove('sel'));
  labs.forEach(l => l.classList.remove('hov'));
  if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
$('#peekClose').addEventListener('click', closePeek);
$('#peekPrev').addEventListener('click', () => stepPeek(-1));
$('#peekNext').addEventListener('click', () => stepPeek(1));
['character', 'closure', 'now', 'calendar'].forEach(k => $('#' + k + 'Btn').addEventListener('click', () => { if (peekState && peekState.kind === k) closePeek(); else openPeek(k); }));
$('#howBtn').addEventListener('click', () => { if (peekState && peekState.kind === 'how') closePeek(); else openPeek('how'); });

// ---------------------------------------------------------------- calendar: pick time frames, say what you were doing
const cal = { zoom: 'months', year: CAL_Y1, month: new Date().getMonth(), back: [], sel: [], pend: null, pick: false, note: null, draft: '', drag: null, dragFrom: null, focusMonth: null, noClick: false, edit: null, arm: null };
const spanNet = j => { const l = j.effects.filter(e => Math.abs(e.lean) >= 0.05).map(e => e.lean); return l.length ? l.reduce((p, q) => p + q, 0) / l.length : 0; };
const DEGREE = a => a < 0.15 ? 'barely' : a < 0.35 ? 'a little' : a < 0.6 ? 'some' : a < 0.8 ? 'a lot' : 'strongly';
const leanText = l => Math.abs(l) < 0.05 ? 'passed by' : (l > 0 ? 'fed ' : 'drained ') + DEGREE(Math.abs(l));
const spansIn = (a, b) => allSpans().filter(sp => isoIdx(sp.from) <= b && isoIdx(sp.to) >= a);
const curSel = () => cal.sel.concat(cal.pend ? [cal.pend] : []);
const overlaps = (c, r) => !!r && c.a <= r.b && c.b >= r.a;
const STATEWORD = { dislocation: 'dislocation', trend: 'trending', chop: 'chop', quiet: 'quiet', other: '' };
const kindName = j => cap(j.kind);
function unjudgedNote(sp) {
  const rd = view && view.reading;
  if (view && view.kind === 'example' && !EX_SPANS.some(x => x.id === sp.id)) return 'Not read yet. Write in the notebook, then press Read.';
  if (rd && stepOfSpan(rd, sp.id)) return 'Didn’t come through.';
  if (sample && !notGranted) return 'Not read yet. Press Read.';
  return 'Not read, because reading isn’t available here.';
}
function addRange(a, b) {
  b = Math.min(b, TODAY_I); if (b < a) return;
  let r = { a, b };
  cal.sel = cal.sel.filter(x => { if (x.a <= r.b + 1 && x.b >= r.a - 1) { r = { a: Math.min(r.a, x.a), b: Math.max(r.b, x.b) }; return false; } return true; });
  cal.sel.push(r); cal.sel.sort((p, q) => p.a - q.a);
}
function calCells() {
  const y = cal.year, out = [];
  if (cal.zoom === 'months') {
    for (let yy = CAL_Y0; yy <= CAL_Y1; yy++) for (let m = 0; m < 12; m++) { const a = monthStartI(yy, m); out.push({ a, b: monthEndI(yy, m), y: yy, m, label: null, aria: MONTHS[m] + ' ' + yy, off: a > TODAY_I, today: TODAY_I >= a && TODAY_I <= monthEndI(yy, m) }); }
  } else if (cal.zoom === 'weeks') {
    for (let m = 0; m < 12; m++) {
      const first = monthStartI(y, m), last = monthEndI(y, m), mon0 = first + (7 - dowMon(first)) % 7, ye = dayIdx(y, 11, 31);
      if (m === 0 && mon0 > first) out.push({ a: first, b: mon0 - 1, y, m, label: '1', aria: 'days from 1 January ' + y, off: first > TODAY_I, today: TODAY_I >= first && TODAY_I < mon0 });
      for (let mon = mon0; mon <= last; mon += 7) { const b = Math.min(mon + 6, ye); out.push({ a: mon, b, y, m, label: String(idxDate(mon).getUTCDate()), aria: 'week of ' + dayText(mon, true), off: mon > TODAY_I, today: TODAY_I >= mon && TODAY_I <= b }); }
    }
  } else {
    const first = monthStartI(y, cal.month), last = monthEndI(y, cal.month);
    for (let i = first; i <= last; i++) out.push({ a: i, b: i, y, m: cal.month, label: String(idxDate(i).getUTCDate()), aria: dayText(i, true), off: i > TODAY_I, today: i === TODAY_I, col: dowMon(i) });
  }
  return out;
}
function calCell(c) {
  const sp = spansIn(c.a, c.b), cd = condsIn(c.a, c.b);
  const dots = sp.length ? h('span', { class: 'cdots' }, sp.slice(0, 4).map(x => { const j = spanJd(x), n = j ? spanNet(j) : 0; return h('i', { class: 'sn ' + (!j ? 'un' : n > 0.1 ? 'fed' : n < -0.1 ? 'dr' : 'ne'), style: j ? 'opacity:' + (0.55 + 0.45 * Math.min(1, Math.abs(n) * 1.5)).toFixed(2) : null }); })) : null;
  const names = cd.map(x => x.note.split(':')[0]).join(', ');
  const btn = h('button', { type: 'button', class: 'cc', 'data-a': c.a, 'data-b': c.b, 'data-y': c.y, 'data-m': c.m, disabled: c.off, 'aria-label': c.aria + (sp.length ? ', ' + sp.length + ' span' + (sp.length === 1 ? '' : 's') : '') + (cd.length ? ', market conditions: ' + names : '') }, c.label != null ? h('span', { class: 'cl' }, c.label) : null, dots);
  const w = h('div', { class: 'cw' + (c.today ? ' today' : '') + (c.off ? ' off' : ''), style: c.col != null && c.a === monthStartI(c.y, c.m) ? 'grid-column-start:' + (c.col + 1) : null }, btn);
  if (cd.length) {
    const f = new Set(); cd.forEach(x => x.fields.forEach(k => f.add(k)));
    w.append(h('button', { type: 'button', class: 'cmark ' + (f.has('markets') && f.has('crypto') ? 'both' : f.has('crypto') ? 'crypto' : 'markets'), 'aria-label': 'Market conditions: ' + names, title: names, onclick: e => { e.stopPropagation(); cal.note = { a: c.a, b: c.b }; calNote(); } }));
  }
  return w;
}
function paintSel() {
  peekBody.querySelectorAll('button.cc').forEach(el => {
    const c = { a: +el.dataset.a, b: +el.dataset.b };
    el.classList.toggle('sel', cal.sel.some(r => overlaps(c, r)));
    el.classList.toggle('pre', overlaps(c, cal.drag));
    el.classList.toggle('anch', overlaps(c, cal.pend));
  });
}
function calNoteNode() {
  const n = cal.note, list = n ? condsIn(n.a, n.b) : [];
  if (!list.length) return h('div', { class: 'calnote', hidden: true });
  return h('div', { class: 'calnote' }, list.map(c => h('div', { class: 'fac' }, h('div', null, h('b', null, rangeText(c.a, c.b)), h('span', { class: 'conf' }, c.fields.map(fname).join(' · '))), h('div', null, c.note), h('div', { class: 'muted' }, srcLink(c.src)))),
    h('button', { type: 'button', class: 'linkbtn quiet', onclick: () => { cal.note = null; calNote(); } }, 'Hide'));
}
function calNote() { const old = peekBody.querySelector('.calnote'); if (old) old.replaceWith(calNoteNode()); }
function calVisible() {
  if (cal.zoom === 'months') return [dayIdx(CAL_Y0, 0, 1), TODAY_I];
  if (cal.zoom === 'weeks') return [dayIdx(cal.year, 0, 1), dayIdx(cal.year, 11, 31)];
  return [monthStartI(cal.year, cal.month), monthEndI(cal.year, cal.month)];
}
function calZoom(z) {
  if (z === cal.zoom) return;
  cal.back.push({ zoom: cal.zoom, year: cal.year, month: cal.month }); cal.back = cal.back.slice(-20);
  cal.zoom = z; cal.note = null;
  if (z === 'weeks') cal.focusMonth = cal.year === CAL_Y1 ? new Date().getMonth() : 0;
  peekCalendar(false);
}
function calBack() { const s = cal.back.pop(); if (!s) return; Object.assign(cal, s, { note: null }); peekCalendar(false); }
function calStep(d) {
  if (cal.zoom === 'weeks') cal.year = clamp(cal.year + d, CAL_Y0, CAL_Y1);
  else if (cal.zoom === 'days') { let m = cal.month + d, y = cal.year; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } if (y >= CAL_Y0 && y <= CAL_Y1) { cal.month = m; cal.year = y; } }
  cal.note = null; peekCalendar(false);
}
function drill(c) {
  cal.back.push({ zoom: cal.zoom, year: cal.year, month: cal.month }); cal.back = cal.back.slice(-20);
  if (cal.zoom === 'months') { cal.zoom = 'weeks'; cal.year = c.y; cal.focusMonth = c.m; }
  else { cal.zoom = 'days'; cal.year = c.y; cal.month = c.m; }
  cal.note = null; peekCalendar(false);
}
function tapSelect(c) {
  if (cal.pend) { const p = cal.pend; cal.pend = null; addRange(Math.min(p.a, c.a), Math.max(p.b, c.b)); }
  else { const hit = cal.sel.find(r => overlaps(c, r)); if (hit) cal.sel = cal.sel.filter(r => r !== hit); else cal.pend = { a: c.a, b: Math.min(c.b, TODAY_I) }; }
  peekCalendar(true);
}
const cellTap = c => (cal.pick || cal.zoom === 'days' ? tapSelect(c) : drill(c));
const cellOfEl = t => (t && t.closest ? t.closest('button.cc:not([disabled])') : null);
function wireCalGrid(grid) {
  grid.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const c = cellOfEl(e.target); if (c) cal.dragFrom = { a: +c.dataset.a, b: +c.dataset.b, el: c, moved: false };
  });
  grid.addEventListener('pointermove', e => {
    const d = cal.dragFrom; if (!d || e.pointerType !== 'mouse' || !(e.buttons & 1)) return;
    const c = cellOfEl(document.elementFromPoint(e.clientX, e.clientY)); if (!c) return;
    if (c !== d.el) d.moved = true;
    if (d.moved) { cal.drag = { a: Math.min(d.a, +c.dataset.a), b: Math.max(d.b, +c.dataset.b) }; paintSel(); }
  });
  grid.addEventListener('click', e => {
    if (cal.noClick) return;
    const c = cellOfEl(e.target); if (c) cellTap({ a: +c.dataset.a, b: +c.dataset.b, y: +c.dataset.y, m: +c.dataset.m });
  });
}
// a drag ends anywhere on the page: it becomes one more selected range
document.addEventListener('pointerup', () => {
  const d = cal.dragFrom; cal.dragFrom = null;
  if (!d || !d.moved) return;
  const r = cal.drag; cal.drag = null; cal.noClick = true; setTimeout(() => { cal.noClick = false; }, 80);
  if (r && peekState && peekState.kind === 'calendar') { if (cal.pend) { addRange(cal.pend.a, cal.pend.b); cal.pend = null; } addRange(r.a, r.b); peekCalendar(true); }
});
function saveSpans() {
  const text = cal.draft.trim(), sel = curSel(); if (!text || !sel.length) return;
  const at = Date.now(), ids = [];
  sel.forEach((r, i) => { const id = 's' + at.toString(36) + i; store.spans.push({ id, from: idxIso(r.a), to: idxIso(Math.min(r.b, TODAY_I)), text: text.slice(0, 4000), at }); ids.push(id); });
  store.spans = normSpans(store.spans);
  cal.sel = []; cal.pend = null; cal.draft = '';
  saveNow(); say('Saved.', 1500); refreshView(true); judgeAfterSave(ids);
}
function forgetSpan(id) {
  Object.values(store.readings).forEach(rd => {
    if (rd.spanJ) delete rd.spanJ[id];
    Object.keys(rd.steps).forEach(k => { if (k[0] !== 'D') return; const st = rd.steps[k]; st.ids = (st.ids || []).filter(i => i !== id); if (!st.ids.length) delete rd.steps[k]; });
  });
}
function peekCalendar(keep) {
  const hadInput = !!document.activeElement && document.activeElement.id === 'calText';
  const nodes = [h('h2', null, 'Calendar')];
  nodes.push(h('div', { class: 'calbar' },
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Zoom' }, ['months', 'weeks', 'days'].map(z => h('button', { type: 'button', 'aria-pressed': String(cal.zoom === z), onclick: () => calZoom(z) }, cap(z)))),
    h('button', { type: 'button', class: 'pick', 'aria-pressed': String(cal.pick), onclick: () => { cal.pick = !cal.pick; peekCalendar(true); } }, 'Select')));
  const title = cal.zoom === 'months' ? CAL_Y0 + ' – ' + CAL_Y1 : cal.zoom === 'weeks' ? String(cal.year) : MONTHS[cal.month] + ' ' + cal.year;
  const atStart = cal.zoom === 'weeks' ? cal.year <= CAL_Y0 : cal.year <= CAL_Y0 && cal.month === 0, atEnd = cal.zoom === 'weeks' ? cal.year >= CAL_Y1 : cal.year >= CAL_Y1 && cal.month >= new Date().getMonth();
  nodes.push(h('div', { class: 'calnav' },
    cal.back.length ? h('button', { type: 'button', class: 'linkbtn quiet', onclick: calBack }, 'Back') : h('span'),
    h('b', { class: 'caltitle' }, title),
    cal.zoom === 'months' ? h('span') : h('span', { class: 'arrows' },
      h('button', { type: 'button', class: 'act', 'aria-label': cal.zoom === 'weeks' ? 'Previous year' : 'Previous month', disabled: atStart, onclick: () => calStep(-1) }, '‹'),
      h('button', { type: 'button', class: 'act', 'aria-label': cal.zoom === 'weeks' ? 'Next year' : 'Next month', disabled: atEnd, onclick: () => calStep(1) }, '›'))));
  // the grid
  const cells = calCells(), grid = h('div', { class: 'calgrid z-' + cal.zoom });
  if (cal.zoom === 'months') {
    grid.append(h('div', { class: 'calrow calhead' }, h('span'), 'JFMAMJJASOND'.split('').map(ch => h('span', { class: 'ch' }, ch))));
    for (let yy = CAL_Y0; yy <= CAL_Y1; yy++) grid.append(h('div', { class: 'calrow' }, h('span', { class: 'cy' }, String(yy)), cells.filter(c => c.y === yy).map(calCell)));
  } else if (cal.zoom === 'weeks') {
    for (let m = 0; m < 12; m++) { const cs = cells.filter(c => c.m === m); if (cs[0] && cs[0].a > TODAY_I) continue; grid.append(h('div', { class: 'calgroup', 'data-month': m }, h('span', { class: 'cgl' }, MON[m]), h('div', { class: 'gw' }, cs.map(calCell)))); }
  } else {
    grid.append(h('div', { class: 'calhead7' }, 'MTWTFSS'.split('').map(ch => h('span', { class: 'ch' }, ch))), h('div', { class: 'days7' }, cells.map(calCell)));
  }
  wireCalGrid(grid);
  nodes.push(grid, calNoteNode());
  // the one line: what were you doing?
  const sel = curSel();
  if (sel.length) {
    const save = h('button', { type: 'button', class: 'calsave', disabled: !cal.draft.trim(), onclick: saveSpans }, 'Save');
    const inp = h('input', { id: 'calText', type: 'text', maxlength: 4000, autocomplete: 'off', value: cal.draft, 'aria-label': 'What were you doing?', oninput: e => { cal.draft = e.target.value; save.disabled = !cal.draft.trim(); }, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); saveSpans(); } } });
    nodes.push(h('div', { class: 'calsel' },
      h('div', { class: 'calsum' }, h('span', null, sel.map(r => lengthText(r.a, Math.min(r.b, TODAY_I))).join(' · ')), h('button', { type: 'button', class: 'linkbtn quiet', onclick: () => { cal.sel = []; cal.pend = null; peekCalendar(true); } }, 'Clear')),
      h('label', { for: 'calText' }, 'What were you doing?'),
      h('div', { class: 'calwrite' }, inp, save)));
  }
  // spans in view, as tappable lines
  const vis = calVisible(), sps = spansIn(vis[0], vis[1]);
  if (sps.length) {
    nodes.push(h('h3', null, 'Your spans'));
    sps.slice(0, 8).forEach(sp => {
      const j = spanJd(sp), a = isoIdx(sp.from), b = isoIdx(sp.to), net = j ? spanNet(j) : 0;
      nodes.push(h('button', { type: 'button', class: 'crow', onclick: () => openPeek('span', sp.id) },
        h('span', { class: 'ct' }, h('i', { class: 'sn inl ' + (!j ? 'un' : net > 0.1 ? 'fed' : net < -0.1 ? 'dr' : 'ne') }), j ? kindName(j) : clip(sp.text, 36)),
        h('span', { class: 'cm' }, lengthText(a, b) + (j && j.place ? ' · ' + j.place : '')),
        h('span', { class: 'cw' }, j ? clip(j.read, 120) : clip(sp.text, 120)),
        j ? null : h('span', { class: 'cm' }, unjudgedNote(sp))));
    });
    if (sps.length > 8) nodes.push(h('p', { class: 'muted' }, 'and ' + (sps.length - 8) + ' more.'));
  }
  show(nodes, keep);
  paintSel();
  if (hadInput) { const t = $('#calText'); if (t) { t.focus(); const n = t.value.length; try { t.setSelectionRange(n, n); } catch (x) { /* ignore */ } } }
  if (cal.focusMonth != null) { const g = peekBody.querySelector('[data-month="' + cal.focusMonth + '"]'); cal.focusMonth = null; if (g) peekBody.scrollTop = Math.max(0, g.getBoundingClientRect().top - peekBody.getBoundingClientRect().top + peekBody.scrollTop - 150); }
}

// ---------------------------------------------------------------- span peek
function effRow(e) {
  const b = BYID[e.pathId]; if (!b) return null;
  return h('button', { type: 'button', class: 'crow', onclick: () => openPeek('path', b.id) },
    h('span', { class: 'ct' }, b.title),
    h('span', { class: 'cm' }, fname(b.home) + ' · ' + leanText(e.lean)),
    e.why ? h('span', { class: 'cw' }, e.why) : null);
}
// the person's text with the words the reading leaned on picked out
function marked(text, quotes) {
  const hits = [];
  quotes.forEach(q => { const i = text.indexOf(q); if (i >= 0 && !hits.some(x => i < x[1] && i + q.length > x[0])) hits.push([i, i + q.length]); });
  hits.sort((p, q) => p[0] - q[0]);
  const out = []; let at = 0;
  hits.forEach(x => { out.push(text.slice(at, x[0]), h('mark', null, text.slice(x[0], x[1]))); at = x[1]; });
  out.push(text.slice(at));
  return out;
}
function peekSpan(id, keep) {
  const sp = spanById(id); if (!sp) return;
  const a = isoIdx(sp.from), b = isoIdx(sp.to), rd = view && view.reading, j = spanJd(sp), own = store.spans.some(x => x.id === id);
  const nodes = [h('h2', null, j ? kindName(j) : 'A span you marked')];
  nodes.push(h('div', { class: 'meta' }, h('span', null, rangeText(a, b)), h('span', null, lengthText(a, b)), j && j.place ? h('span', null, j.place) : null));
  nodes.push(h('p', { class: 'muted', style: 'margin:0 0 4px' }, h('button', { type: 'button', class: 'linkbtn quiet', onclick: () => openPeek('calendar') }, 'Back to the calendar')));
  nodes.push(h('h3', null, 'In your words'));
  if (cal.edit === id && own) {
    const ta2 = h('textarea', { id: 'spanText', rows: 3, maxlength: 4000, 'aria-label': 'What were you doing?' }, sp.text);
    nodes.push(ta2, h('p', null,
      h('button', { type: 'button', class: 'linkbtn', onclick: () => { const t = ta2.value.trim(); if (!t) return; const x = store.spans.find(y => y.id === id); x.text = t.slice(0, 4000); forgetSpan(id); cal.edit = null; saveNow(); refreshView(true); judgeAfterSave([id]); } }, 'Save'),
      ' ', h('button', { type: 'button', class: 'linkbtn quiet', onclick: () => { cal.edit = null; openPeek('span', id, true); } }, 'Cancel')));
  } else nodes.push(h('blockquote', null, j ? marked(sp.text, j.quotes) : sp.text));
  if (j) {
    nodes.push(h('p', { class: 'why' }, j.read));
  } else {
    nodes.push(h('p', { class: 'muted' }, unjudgedNote(sp), rd && stepOfSpan(rd, id) && canRetry() ? [' ', retryBtn(stepOfSpan(rd, id))] : null));
  }
  const known = condsIn(a, b);
  if (known.length || (j && j.conditions.length)) {
    nodes.push(h('h3', null, 'Conditions then'));
    known.forEach(c => nodes.push(h('div', { class: 'fac' }, h('div', null, h('b', null, rangeText(c.a, c.b)), h('span', { class: 'conf' }, c.fields.map(fname).join(' · ') + ' · known date')), h('div', null, c.note), h('div', { class: 'muted' }, srcLink(c.src)))));
    if (j) j.conditions.forEach(c => nodes.push(h('div', { class: 'fac' }, h('div', null, h('b', null, fname(c.field)), ' · ' + (STATEWORD[c.state] || 'something else')), h('div', null, c.read), c.sources.length ? h('ul', { class: 'src' }, c.sources.map(u => h('li', null, srcLink(u)))) : null)));
  }
  if (j) {
    const fed = j.effects.filter(e => e.lean >= 0.05 && BYID[e.pathId]), dr = j.effects.filter(e => e.lean <= -0.05 && BYID[e.pathId]), pass = j.effects.filter(e => Math.abs(e.lean) < 0.05 && BYID[e.pathId]);
    nodes.push(h('h3', null, 'Fed', h('small', null, 'paths this span helped')));
    if (fed.length) fed.forEach(e => nodes.push(effRow(e))); else nodes.push(h('p', { class: 'muted' }, 'None.'));
    nodes.push(h('h3', null, 'Drained', h('small', null, 'paths it cost')));
    if (dr.length) dr.forEach(e => nodes.push(effRow(e))); else nodes.push(h('p', { class: 'muted' }, 'None.'));
    if (pass.length) nodes.push(h('p', { class: 'muted' }, 'Passed by: ' + pass.map(e => BYID[e.pathId].title).join('; ') + '.'));
  }
  if (own && cal.edit !== id) nodes.push(h('p', { style: 'margin-top:22px' },
    h('button', { type: 'button', class: 'linkbtn quiet', onclick: () => { cal.edit = id; openPeek('span', id, true); } }, 'Edit words'), ' ',
    h('button', { type: 'button', class: 'linkbtn quiet', onclick: e => { if (cal.arm !== id) { cal.arm = id; e.target.textContent = 'Really remove?'; return; } cal.arm = null; forgetSpan(id); store.spans = store.spans.filter(x => x.id !== id); saveNow(); refreshView(true); openPeek('calendar'); } }, cal.arm === id ? 'Really remove?' : 'Remove')));
  show(nodes, keep);
}
// spans whose judgement touched a path, with the lean
function spansTouching(pathId) {
  const out = [];
  allSpans().forEach(sp => { const j = spanJd(sp); const e = j && j.effects.find(x => x.pathId === pathId); if (e) out.push({ sp, e }); });
  return out.sort((p, q) => (p.sp.from < q.sp.from ? -1 : 1));
}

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
$('#noteRetry').addEventListener('click', () => retryAll());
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
  if (m === 'doc') { saveNow(); location.href = '../doc/'; return; }
  if (m === 'export') {
    const blob = new Blob([JSON.stringify(store, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'lookback-v4.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setMenu(false); return;
  }
  if (m === 'import') { $('#file').click(); setMenu(false); return; }
  if (m === 'research') { setMenu(false); runResearch(); return; }
  if (m === 'clear') {
    if (!clearArmed) { clearArmed = true; e.target.textContent = 'Really clear everything?'; return; }
    store = { v: 4, text: '', readings: {}, lastKey: null, research: null, spans: [] }; saveNow(); try { localStorage.removeItem('lookback.doc.v1'); } catch (x) { /* ignore */ } state.showExample = true; paintText(); setMenu(false); refreshView(true); say('Cleared.', 1800);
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
      const ns = { v: 4, text: o.text.slice(0, 200000), readings: {}, lastKey: null, research: normResearch(o.research), spans: normSpans(o.spans) };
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

// The text page (doc/) edits the same notebook and calendar. When it saves in another tab, take its copy, or the
// next save here would put the old one back.
window.addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  try {
    const o = JSON.parse(e.newValue); if (typeof o.text !== 'string') return;
    clearTimeout(saveT); store.text = o.text; store.spans = normSpans(o.spans);
    state.showExample = !store.text.trim(); paintText(); refreshView(true);
  } catch (x) { /* ignore */ }
});

// ---------------------------------------------------------------- start
applyTheme();
paintText();
view = computeView();
setCtx(view.reading);
$('#range').textContent = Y0 + ' – ' + YEAR;
cv.setAttribute('aria-label', cv.getAttribute('aria-label').replace('2016 to 2026', Y0 + ' to ' + YEAR));
buildCanvas();
refreshView(true);
getWaves();
getSample().then(s => {
  updateChrome();
  if (s && !autoTried && store.text.trim() && !store.readings[hash(store.text.trim())]) { autoTried = true; runRead(true); }
});

// small hook for testing
window.__lookback = { normReading, normL, fit, openPeek, closePeek, showTab, runRead, retryAll, runResearch, cal, lengthText, get spans() { return store.spans; }, get view() { return view; }, get store() { return store; } };

// ?debug: the exact prompt strings the page sends, and the validators, so a harness can run them through a real model
if (/[?&]debug(=|&|$)/.test(location.search)) {
  const allSpansFor = (rd, id) => (rd === EXAMPLE_READING ? EX_SPANS : []).concat(store.spans).find(x => x.id === id);
  const withCtx = (rd, fn) => { setCtx(rd); try { return fn(); } finally { setCtx(view && view.reading); } };
  const plan = rd => {
    const A = rd.A, places = distinctPlaces(A), fields = withCtx(rd, () => touchedFields(A)), groups = groupsR(A), q = quotas(A);
    return { places, fields, groups, quotas: q };
  };
  const dump = (text, rd, search) => {
    const out = { A: promptA(text) };
    rd = rd || (EX && text.trim() === EX.text.trim() ? EXAMPLE_READING : null);
    if (!rd) return out;
    const pl = plan(rd), s = search !== false;
    { const sps = rd === EXAMPLE_READING ? EX_SPANS : store.spans; out.D = []; for (let i = 0; i < sps.length; i += D_MAX) { const c = sps.slice(i, i + D_MAX); out.D.push({ ids: c.map(x => x.id), prompt: withCtx(rd, () => promptD(rd, c)) }); } }
    out.L = pl.places.map(p => ({ key: p.key, prompt: promptL(rd.A, p, pl.fields, s) }));
    out.R = pl.groups.map(g => ({ field: g.field.id, prompt: promptR(rd.A, g, pl.quotas[g.field.id] || 0, s) }));
    withCtx(rd, () => {
      out.B = chunkBets(BETS, rd).map((c, i) => ({ chunk: i, ids: c.map(b => b.id), prompt: promptB(rd, c) }));
      out.C = promptC(rd);
      out.research = promptResearch(rd, BETS.filter(stillOpen).slice(0, 12), s);
    });
    return out;
  };
  window.__lookbackPrompts = {
    dump, plan, sizes: (text, rd) => { const d = dump(text, rd); const o = { A: d.A.length, C: (d.C || '').length, research: (d.research || '').length }; ['L', 'R', 'B'].forEach(k => { o[k] = (d[k] || []).map(x => x.prompt.length); }); return o; },
    A: promptA, L: promptL, R: promptR, C: promptC, research: promptResearch,
    D: (rd, ids) => withCtx(rd, () => promptD(rd, ids.map(i => allSpansFor(rd, i)).filter(Boolean))),
    B: (rd, ids) => withCtx(rd, () => promptB(rd, ids.map(id => BYID[id]).filter(Boolean))),
    chunksB: rd => withCtx(rd, () => chunkBets(BETS, rd).map(c => c.map(b => b.id))),
    // validators: feed a model's parsed answer through the same checks the page uses
    norm: { A: normA, L: normL, R: normR, paths: normPaths, C: normC, D: normD, research: normResearch, reading: normReading, finishRegret },
    ctx: rd => { setCtx(rd); return BETS.length; },
    example: EX, exampleReading: EXAMPLE_READING
  };
}
}
