// The document behind /doc/. No DOM here, so the page, the server and the tests share it.
//
// The text and the timeline are one set of lines. Nothing is copied between them:
//   nb     a paragraph of the notebook   (lookback.v4 text)
//   cal    a dated calendar entry        (lookback.v4 spans)
//   found  something research added      (lookback.doc.v1), until the owner keeps or edits it
//   new    being typed, not placed yet   (lookback.doc.v1)
// lookback.doc.v1 also holds the order, how each date was worded, and where a line first came from.

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY = 86400000, SPAN_MAX = 4000, SPANS = 300;
const utc = (y, m, d) => new Date(Date.UTC(y, m, d)), iso = d => d.toISOString().slice(0, 10);
export const today = () => { const n = new Date(); return iso(utc(n.getFullYear(), n.getMonth(), n.getDate())); };
export const isDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && iso(new Date(s)) === s;
export const dayNo = s => Math.round(Date.parse(s) / DAY), noDay = n => iso(new Date(n * DAY));

// A range of days moved by `by` days. Whole months stay whole months.
export const whole = l => l.from.endsWith('-01') && noDay(dayNo(l.to) + 1).endsWith('-01');
const months = (d, k) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + k); return iso(x); };
export function shifted(l, by, part = 'all') {
  if (whole(l)) {
    const k = Math.round(by / 30.44), n = noDay(dayNo(l.to) + 1); let from = part === 'end' ? l.from : months(l.from, k), next = part === 'start' ? n : months(n, k);
    if (next <= from) { if (part === 'start') from = months(next, -1); else next = months(from, 1); }
    return { from, to: noDay(dayNo(next) - 1) };
  }
  const f = dayNo(l.from) + (part === 'end' ? 0 : by), t = dayNo(l.to) + (part === 'start' ? 0 : by); return { from: noDay(part === 'start' ? Math.min(f, t) : f), to: noDay(part === 'end' ? Math.max(f, t) : t) };
}

// ---- dates in words
const MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const mon = s => MONTHS.findIndex(m => m.slice(0, 3).toLowerCase() === s.slice(0, 3).toLowerCase());
const YEAR = '((?:19|20)\\d\\d)', FULL = [
  [new RegExp('^(\\d{4})-(\\d\\d)-(\\d\\d)$'), m => ({ y: +m[1], m: +m[2] - 1, d: +m[3] })],
  [new RegExp('^(\\d{1,2})(?:st|nd|rd|th)? ' + MON + '(?:,? ' + YEAR + ')?$', 'i'), m => ({ y: m[3] && +m[3], m: mon(m[2]), d: +m[1] })],
  [new RegExp('^' + MON + ' (\\d{1,2})(?:st|nd|rd|th)?(?:,? ' + YEAR + ')?$', 'i'), m => ({ y: m[3] && +m[3], m: mon(m[1]), d: +m[2] })],
  [new RegExp('^' + MON + '(?:,? ' + YEAR + ')?$', 'i'), m => ({ y: m[2] && +m[2], m: mon(m[1]) })],
  [new RegExp('^' + YEAR + '$'), m => ({ y: +m[1] })],
  [/^(\d{1,2})$/, m => ({ d: +m[1] })]
];
const point = s => { for (const [re, f] of FULL) { const m = re.exec(s.trim()); if (m) return f(m); } return null; };
const first = p => utc(p.y, p.m === undefined ? 0 : p.m, p.d || 1);
const last = p => (p.m === undefined ? utc(p.y, 11, 31) : p.d ? utc(p.y, p.m, p.d) : utc(p.y, p.m + 1, 0));
const real = p => p.y && (!p.d || (p.m !== undefined && utc(p.y, p.m, p.d).getUTCMonth() === p.m && p.d > 0));
// "March 2020", "2 to 19 March 2020", "Dec 2020 – Jan 2021", "2019 to now" -> {from, to}, or null
export function readDate(phrase, now = today()) {
  const s = String(phrase).trim().replace(/^(?:in|on|from|since) (?=\S)/i, x => (/since/i.test(x) ? 'since ' : '')), since = /^since /i.test(s), w = s.replace(/^since /i, '');
  if (!w || w.length > 60) return null;
  const whole = point(w); let a, b;
  if (whole) { a = whole; b = since ? 'now' : whole; }
  else {
    const m = /^(.+?)(?:\s*[–—]\s*|\s+(?:to|until|-)\s+|(?<=\d{4})-(?=\d{4}))(.+)$/i.exec(w); if (!m || since) return null;
    a = point(m[1]); b = /^(?:now|today|present)$/i.test(m[2]) ? 'now' : point(m[2]); if (!a || !b) return null;
    if (b !== 'now') { if (a.m === undefined && a.d) a.m = b.m; if (!a.y) a.y = b.y; } // the first date borrows what it leaves out
  }
  if (!real(a) || (b !== 'now' && !real(b))) return null;
  const from = iso(first(a)), to = b === 'now' ? now : iso(last(b));
  return to < from ? null : { from, to };
}
// The shortest honest wording for a range of days.
export function sayDate(from, to) {
  const A = new Date(from), B = new Date(to), ay = A.getUTCFullYear(), by = B.getUTCFullYear(), am = A.getUTCMonth(), bm = B.getUTCMonth(), ad = A.getUTCDate(), bd = B.getUTCDate();
  if (ad === 1 && new Date(+B + DAY).getUTCDate() === 1) {
    if (am === 0 && bm === 11) return ay === by ? String(ay) : ay + ' to ' + by;
    if (ay === by) return am === bm ? MONTHS[am] + ' ' + ay : MONTHS[am] + ' to ' + MONTHS[bm] + ' ' + by;
    return MONTHS[am] + ' ' + ay + ' to ' + MONTHS[bm] + ' ' + by;
  }
  const end = bd + ' ' + MONTHS[bm] + ' ' + by;
  return from === to ? end : ay !== by ? ad + ' ' + MONTHS[am] + ' ' + ay + ' to ' + end : am !== bm ? ad + ' ' + MONTHS[am] + ' to ' + end : ad + ' to ' + end;
}
// A line starts with its date, then a colon or a line break: "March 2020: …"
export function readLine(text, now) {
  const m = /^([^:\n]{4,60}?)[ \t]*(:[ \t]*\n?|\n|$)/.exec(text); if (!m) return { body: text.trim() };
  const d = readDate(m[1], now); return d ? { ...d, words: m[1], end: m[1].length, body: text.slice(m[0].length).trim() } : { body: text.trim() };
}
const dated = (words, body) => (body ? words + ': ' + body : words);

// ---- putting the lines together
let n = 0;
export const newId = () => 'l' + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 5);
export const emptyDoc = () => ({ v: 1, order: [], lines: {}, gone: [], log: [], auto: true, asked: 0, run: '' });
const URL_OK = u => typeof u === 'string' && /^https:\/\/[^\s"<>]{4,500}$/.test(u);
const s = (v, k) => (typeof v === 'string' ? v.slice(0, k) : '');
const cleanSrc = x => (x && URL_OK(x.url) ? { url: x.url, title: s(x.title, 160), quote: s(x.quote, 300), why: s(x.why, 300), key: s(x.key, 80), at: +x.at || 0, seen: !!x.seen, ...(x.kept ? { kept: true } : {}), text: s(x.text, 900), ...(typeof x.about === 'string' ? { about: s(x.about, 40) } : {}), was: (Array.isArray(x.was) ? x.was : []).slice(-5).map(w => ({ text: s(w.text, 900), url: URL_OK(w.url) ? w.url : '', at: +w.at || 0 })) } : null);
export function cleanDoc(o) {
  const d = emptyDoc(); if (!o || typeof o !== 'object') return d;
  const L = o.lines && typeof o.lines === 'object' ? o.lines : {};
  for (const id in L) {
    const x = L[id]; if (!/^[\w.-]{1,40}$/.test(id) || !x || typeof x !== 'object') continue;
    const y = { by: ['nb', 'cal', 'found', 'new'].includes(x.by) ? x.by : 'new', text: s(x.text, 200000) }, src = cleanSrc(x.src);
    if (y.by === 'found' && !src) y.by = 'new';
    if (typeof x.raw === 'string') y.raw = x.raw; if (typeof x.span === 'string') y.span = x.span; if (isDay(x.from) && isDay(x.to)) { y.from = x.from; y.to = x.to; } if (src) y.src = src; if (+x.at) y.at = +x.at;
    d.lines[id] = y;
  }
  d.order = [...new Set((Array.isArray(o.order) ? o.order : []).filter(id => d.lines[id]))];
  d.gone = (Array.isArray(o.gone) ? o.gone : []).filter(x => typeof x === 'string').slice(-400);
  d.log = (Array.isArray(o.log) ? o.log : []).filter(x => x && +x.at).slice(-60).map(x => ({ at: +x.at, added: +x.added || 0, changed: +x.changed || 0 }));
  d.auto = o.auto !== false; d.asked = +o.asked || 0; d.run = s(o.run, 40);
  Object.assign(d, cleanChange(o));
  return d;
}
// A change still being followed (follow.js): `was` holds the changed lines as they were before it, `alone` the lines
// the owner said don't follow, `links` what a run said rests on what, `echo` how that run says later lines would read.
const arr = v => (Array.isArray(v) ? v : []), ID = x => typeof x === 'string' && /^[\w.-]{1,40}$/.test(x);
function cleanChange(o) {
  const out = {}, was = arr(o.was).filter(x => x && ID(x.id) && typeof x.text === 'string' && ['nb', 'cal'].includes(x.by)).slice(0, 200).map(x => ({ id: x.id, by: x.by, text: s(x.text, 200000), after: ID(x.after) ? x.after : '', ...(isDay(x.from) && isDay(x.to) ? { from: x.from, to: x.to } : {}), ...(cleanSrc(x.src) ? { src: cleanSrc(x.src) } : {}) }));
  if (was.length) out.was = was;
  for (const k of ['alone', 'fixed', 'linked']) { const v = arr(o[k]).filter(ID).slice(-400); if (v.length) out[k] = v; }
  const links = arr(o.links).filter(x => x && ID(x.from) && ID(x.to)).slice(0, 300).map(x => ({ from: x.from, to: x.to, needs: !!x.needs, on: s(x.on, 80), why: s(x.why, 200) })); if (links.length) out.links = links;
  if (o.echo && typeof o.echo === 'object' && typeof o.echo.sig === 'string') out.echo = { sig: s(o.echo.sig, 20), at: +o.echo.at || 0, after: arr(o.echo.after).filter(x => x && ID(x.id)).slice(0, 100).map(x => ({ id: x.id, state: s(x.state, 8), text: s(x.text, 700), why: s(x.why, 240), ...(isDay(x.from) && isDay(x.to) ? { from: x.from, to: x.to } : {}) })) };
  if (typeof o.sig === 'string') out.sig = s(o.sig, 20);
  return out;
}
const mark = x => x.from + '|' + x.to + '|' + x.text;
export const blocks = text => text.split(/\n[ \t]*\n+/).map(b => b.replace(/^\n+|\s+$/g, '')).filter(b => b.trim());

// Saved data -> the lines to show, in order. The notebook and the calendar are the truth for their own lines, so
// a change made on the other page shows here; the document only remembers order, wording and sources.
export function join(text, spans, doc) {
  const old = doc.order.map(id => ({ id, ...doc.lines[id] })), out = [], used = new Set();
  const bs = blocks(text), left = old.filter(l => l.by === 'nb'), nb = new Array(bs.length);
  bs.forEach((b, i) => { const k = left.findIndex(l => (l.raw ?? l.text) === b); if (k >= 0) nb[i] = left.splice(k, 1)[0]; });
  const at0 = new Map(old.map((l, i) => [l.id, i]));
  bs.forEach((b, i) => { // changed elsewhere: it takes the place of the paragraph that stood between the same neighbours, if one did
    if (nb[i]) return;
    const r = readLine(b), lo = i ? at0.get(nb[i - 1].id) ?? -1 : -1, next = nb.slice(i + 1).find(Boolean), hi = next ? at0.get(next.id) : Infinity;
    const k = left.findIndex(l => at0.get(l.id) > lo && at0.get(l.id) < hi), was = k >= 0 ? left.splice(k, 1)[0] : null;
    nb[i] = { id: was ? was.id : newId(), by: 'nb', text: r.from ? dated(r.words, r.body) : b, raw: b, ...(was && was.src ? { src: was.src } : {}) };
  });
  const have = new Map(spans.map(p => [p.id, p])), nbIds = new Map(nb.map(l => [l.id, l]));
  for (const l of old) {
    if (l.by === 'nb') { if (nbIds.has(l.id)) out.push(l), used.add(l.id); continue; }
    if (l.by !== 'cal') { out.push(l); continue; }
    const p = have.get(l.id); if (!p) continue; used.add(l.id);
    out.push(l.span === mark(p) ? l : { ...l, text: dated(sayDate(p.from, p.to), p.text), from: p.from, to: p.to, span: mark(p) });
  }
  const start = l => { const r = readLine(l.text); return r.from || l.from || ''; };
  const place = l => { // before the first later line, so dated text stays in date order
    const t = start(l); if (!t) return out.push(l); let i = out.length;
    for (let k = 0; k < out.length; k++) { const u = start(out[k]); if (u && u > t) { i = k; break; } } out.splice(i, 0, l);
  };
  nb.forEach((l, i) => { if (used.has(l.id)) return; const prev = i ? out.findIndex(x => x.id === nb[i - 1].id) : -1; if (start(l) && !old.length) place(l); else out.splice(prev + 1, 0, l); });
  // notebook paragraphs keep the notebook's own order
  const seq = nb.map(l => l.id), at = out.map((l, i) => (nbIds.has(l.id) ? i : -1)).filter(i => i >= 0); at.forEach((i, k) => { out[i] = nbIds.get(seq[k]); });
  spans.forEach(p => { if (!used.has(p.id)) place({ id: p.id, by: 'cal', text: dated(sayDate(p.from, p.to), p.text), from: p.from, to: p.to, span: mark(p), at: p.at }); });
  return out;
}

// The lines on screen -> what to save. `lines` is [{id, by, text, src?}] in order; `before` is the last saved state.
// Editing or keeping a found line makes it the owner's; taking the edit back undoes that. Removing one is remembered. A calendar line whose date can't be read keeps the date it had.
export function split(lines, before, spans) {
  const doc = { ...before, order: [], lines: {} }, nb = [], cal = [], was = new Map(spans.map(p => [p.id, p])), now = Date.now();
  for (const l of lines) {
    if (!l.text.trim()) continue;
    const b = before.lines[l.id] || {}, r = readLine(l.text); let by = l.by;
    if (l.src) by = l.text === l.src.text && !l.src.kept ? 'found' : by === 'found' ? 'cal' : by;
    if (by === 'cal' && ((!r.from && !b.from) || l.text.length > SPAN_MAX || cal.length >= SPANS)) by = 'nb'; // the calendar holds no more than that
    const x = { by, text: l.text }; if (l.src) x.src = l.src;
    if (by === 'nb') {
      x.raw = b.by === 'nb' && b.text === l.text && b.raw ? b.raw : r.from ? (r.words + (r.body ? '\n' + r.body : '')) : l.text.trim();
      nb.push(x.raw);
    } else if (by === 'cal') {
      const p = was.get(l.id), body = r.body || r.words || l.text.trim();
      const kept = b.text === l.text && b.from && p; // "to now" is settled when the line is edited, not every day
      x.from = kept ? b.from : r.from || b.from; x.to = kept ? b.to : r.to || b.to;
      const q = { id: l.id, from: x.from, to: x.to, text: body, at: (p && p.at) || now };
      if (kept && b.span === mark(p)) q.text = p.text;
      x.span = mark(q); cal.push(q);
    }
    doc.lines[l.id] = x; doc.order.push(l.id);
  }
  const here = new Set(Object.values(doc.lines).filter(l => l.src).map(l => sig(l.src)));
  before.order.forEach(id => { const l = before.lines[id]; if (l.src && !doc.lines[id]) doc.gone = [...doc.gone, sig(l.src)]; });
  doc.gone = [...new Set(doc.gone)].filter(k => !here.has(k)).slice(-400);
  return { doc, text: nb.join('\n\n'), spans: cal.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : a.at - b.at)) };
}

// ---- research
const sig = x => x.key || x.url;
// Findings go in as their own lines. One may replace an earlier finding only while nobody has touched it; about a
// line that is the owner's, the news goes underneath and the line itself stays as it is.
export function addFindings(lines, doc, items, at) {
  const out = lines.slice(), gone = new Set(doc.gone); let added = 0, changed = 0;
  for (const f of items) {
    if (gone.has(sig(f)) || !URL_OK(f.url) || !isDay(f.from) || !isDay(f.to)) continue;
    const text = dated(sayDate(f.from, f.to), f.text.replace(/\s+/g, ' ').trim()), src = { url: f.url, title: f.title, quote: f.quote, why: f.why, key: f.key || '', at, seen: false, text, was: [] };
    const same = out.findIndex(l => l.src && (sig(l.src) === sig(f) || l.id === f.updates));
    if (same >= 0) {
      const l = out[same]; if (l.src.text === text) continue;
      if (l.by === 'found' && l.text === l.src.text) { out[same] = { ...l, text, src: { ...src, key: src.key || l.src.key, about: l.src.about, was: [...l.src.was, { text: l.src.text, url: l.src.url, at: l.src.at }].slice(-5) } }; changed++; continue; }
      if (out.some(o => o.src && o.src.text === text)) continue;
      src.key = (sig(f) + '~' + f.from).slice(0, 80); if (gone.has(src.key) || out.some(o => o.src && o.src.key === src.key)) continue;
      src.about = l.id; out.splice(same + 1, 0, { id: newId(), by: 'found', text, src }); added++; continue;
    }
    if (out.some(l => l.id === f.near)) src.about = f.near;
    const i = out.findIndex(x => (readLine(x.text).from || '') > f.from);
    out.splice(i < 0 ? out.length : i, 0, { id: newId(), by: 'found', text, src });
    added++;
  }
  return { lines: out, added, changed };
}
// What the routine is given: the lines and their dates, newest kept if it has to be cut.
export function brief(lines, doc, max = 36000) {
  const out = []; let size = 0;
  for (const l of lines.slice().reverse()) {
    const r = readLine(l.text), x = { id: l.id, from: r.from || l.from, to: r.to || l.to, text: l.text.slice(0, 700), ...(l.src ? { found: true, yours: l.by !== 'found', key: l.src.key, url: l.src.url } : {}) }, k = JSON.stringify(x).length;
    if (size + k > max || out.length >= 200) break; size += k; out.push(x);
  }
  return { lines: out.reverse(), gone: doc.gone.slice(-100) };
}
