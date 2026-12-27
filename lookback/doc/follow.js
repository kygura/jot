// What follows from a change. No DOM here, so the page, the server and the tests share it.
//
// A link says one line rests on an earlier one. When the earlier line changes, the later ones are worked out again
// from the whole change every time. Nothing is written into them, so taking the change back takes all of it back.
import { readLine, isDay, dayNo, noDay, today, shifted } from './lines.js';

// ---- links guessed from shared words, for lines no run has looked at
const STOP = new Set(('about above after again almost alone already always among another anything around asked aunt away back bad because been before began being best better between bigger bought bring brother came cannot changed closed coming cost could couldn cousin days decided did didn does doing done down each early eight either else enough even evening evenings ever every everyone everything family father feel feels felt few finally find first five follow for forty found four friend friends from full gave getting give goes going gone good got great had half happened hard have having hear heard here hours house however hundred idea instead into just keep kept kind knew know last late later learn learned least left less life like liked little live long longer looked looking lost lots made make making many matter maybe mean might mine minutes moment money month months more morning mother most mostly much must myself near need needed never next night nights nobody nothing now number often once only open other others ourselves over own paid parents part people person place point probably put quite rather read real really right round said same saw say second see seeing seem seemed seven several she should showed since single sister sit six small some someone something soon started starting stay stayed still stop stopped such take taken talk ten than that the their them then there these they thing things think thinking third this those though thought three through time times today together told tonight too took toward tried trying turned twelve twenty twice two under understand until used very wanted was watched watching way week weekend weeks well went were what when where which while who whole why will with without woman won work worked working world worse would write writing wrote year years yes yesterday you young your ' +
  'january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday spring summer autumn winter').split(' '));
const stem = w => w.replace(/['’]s$/, '').replace(/(?:ies)$/, 'y').replace(/([^s])s$/, '$1');
const OURS = /^(?:the|my|our|this|that|these|those)$/;
// word -> does the line speak of it as something already there: "the newsletter", "my old job"
function words(body) {
  const t = body.toLowerCase().match(/[\p{L}][\p{L}'’-]*/gu) || [], out = new Map();
  t.forEach((w, i) => { const k = stem(w); if (k.length < 5 || STOP.has(w) || STOP.has(k)) return; const known = [t[i - 1], t[i - 2]].some(x => x && OURS.test(x)), o = out.get(k); if (o) o.known = o.known || known; else out.set(k, { as: w, known }); });
  return out;
}
const PUBLIC = /\b(?:lockdown|pandemic|covid|quarantine|confinamiento)\b/i;
export function guess(lines) {
  const ls = lines.filter(l => l.from && !l.found).sort(byStart).map(l => ({ id: l.id, w: words(readLine(l.text).body) })), at = new Map(), out = [];
  ls.forEach((l, i) => l.w.forEach((_, k) => at.set(k, [...(at.get(k) || []), i])));
  ls.forEach((l, i) => {
    const best = new Map();
    l.w.forEach((o, k) => {
      const all = at.get(k), before = all.filter(j => j < i); if (!before.length) return;
      const common = all.length > 4, j = common ? before[0] : before[before.length - 1], needs = o.known && !common, was = best.get(j);
      if (!was || (needs && !was.needs)) best.set(j, { from: ls[j].id, to: l.id, needs, on: ls[j].w.get(k).as, why: '', guess: true, n: all.length });
    });
    out.push(...[...best.values()].sort((a, b) => b.needs - a.needs || a.n - b.n).slice(0, 3).map(({ n, ...x }) => x));
  });
  return out;
}

// ---- the change
const byStart = (a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0);
const has = (text, on) => !on || text.toLowerCase().includes(on.toLowerCase());
// `base` is the lines before the change, `cur` the lines now: [{id, from?, to?, text, found?}]. Links only run
// forwards in time. A line rests on the latest thing it needs, and keeps its distance from that.
// -> Map id -> {state, from?, to?, by, link}
//    moved  it happens at another time      late   it would be after today
//    gone   what it needs didn't happen     doubt  something that helped it is gone, or now comes after it
export function follow(base, cur, links, { fixed = [], alone = [], now = today() } = {}) {
  const live = new Map(cur.map(l => [l.id, l])), old = new Map(base.map(l => [l.id, l])), into = new Map(), at = new Map(), out = new Map(), still = new Set(fixed), left = new Set(alone);
  for (const k of links) { const a = old.get(k.from), b = old.get(k.to); if (a && b && a.from && b.from && !b.found && a.id !== b.id && (a.from < b.from || (a.from === b.from && !k.guess))) into.set(b.id, [...(into.get(b.id) || []), k]); }
  const rank = new Map(base.map((l, i) => [l.id, i]));
  for (const l of base.filter(x => x.from).sort((a, b) => byStart(a, b) || rank.get(a.id) - rank.get(b.id))) {
    const c = live.get(l.id);
    if (!c || !c.from) { at.set(l.id, { from: l.from, dead: true }); continue; } // taken out by the owner
    if (c.from !== l.from || c.to !== l.to) { at.set(l.id, { from: c.from }); continue; } // the owner set this date
    if (l.found || left.has(l.id)) { at.set(l.id, { from: l.from }); continue; }
    let lost = null, shaky = null, oldest = null, newest = null;
    for (const k of into.get(l.id) || []) {
      const p = at.get(k.from); if (!p) continue;
      const src = live.get(k.from), broken = p.dead || (src && has(old.get(k.from).text, k.on) && !has(src.text, k.on));
      if (broken) { if (k.needs) lost = lost || k; else shaky = shaky || k; continue; }
      if (p.doubt && k.needs) shaky = shaky || k;
      if (p.from > l.from && still.has(l.id)) { shaky = { ...k, after: true }; continue; }
      if (!k.needs) continue;
      if (!oldest || old.get(k.from).from > oldest) oldest = old.get(k.from).from;
      if (!newest || p.from > newest.from) newest = { from: p.from, k };
    }
    if (lost) { out.set(l.id, { state: 'gone', by: lost.from, link: lost }); at.set(l.id, { from: l.from, dead: true }); continue; }
    const by = newest && !still.has(l.id) ? dayNo(newest.from) - dayNo(oldest) : 0, to = by ? shifted(l, by) : { from: l.from, to: l.to };
    if (to.from > now) { out.set(l.id, { state: 'late', ...to, by: newest.k.from, link: newest.k }); at.set(l.id, { from: l.from, dead: true }); continue; }
    if (to.from !== l.from) out.set(l.id, { state: 'moved', from: to.from, to: to.to > now ? now : to.to, by: newest.k.from, link: newest.k, ...(shaky ? { shaky: true } : {}) });
    else if (shaky) out.set(l.id, { state: 'doubt', by: shaky.from, link: shaky });
    at.set(l.id, { from: to.from, doubt: !!shaky });
  }
  return out;
}

// what the owner changed: [{id, was, now}], where now is null for a line taken out
export function changes(base, cur) {
  const live = new Map(cur.map(l => [l.id, l]));
  return base.filter(l => !l.found).map(l => ({ id: l.id, was: l, now: live.get(l.id) || null })).filter(c => !c.now || c.now.text !== c.was.text || c.now.from !== c.was.from || c.now.to !== c.was.to);
}
export const sigOf = list => { let h = 5381; for (const c of JSON.stringify(list.map(c => [c.id, c.was.text, c.now && c.now.text]))) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return list.length ? h.toString(36) : ''; };

// ---- what a run sends back, checked by the server and again by the page. `no` is told what is wrong.
const one = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');
export function checkFollow(o, job, no) {
  const L = new Map(job.lines.map(l => [l.id, l])), mine = id => L.has(id) && !L.get(id).found, touched = new Set(job.changes.map(c => c.id)), links = [], after = [], seen = new Set();
  if (!o || !Array.isArray(o.links) || !Array.isArray(o.after)) return no('links and after must be lists.');
  if (o.links.length > 300 || o.after.length > 100) return no('at most 300 links and 100 later lines.');
  o.links.forEach((k, i) => {
    const bad = m => no('link ' + (i + 1) + ': ' + m); if (!k || !L.has(k.from) || !mine(k.to) || k.from === k.to) return bad('from and to must be two lines, and to one of the owner’s.');
    const a = L.get(k.from), b = L.get(k.to); if (!a.from || !b.from || a.from > b.from) return bad('a line can only rest on one that came before it.');
    const on = one(k.on, 80); if (!on || !has(a.text.replace(/\s+/g, ' '), on)) return bad('on must be words from the earlier line, word for word.');
    if (!seen.has(k.from + ' ' + k.to)) { seen.add(k.from + ' ' + k.to); links.push({ from: k.from, to: k.to, needs: k.needs === true, on, why: one(k.why, 200) }); }
  });
  const ids = new Set(), limit = noDay(dayNo(today()) + 1);
  o.after.forEach((x, i) => {
    const bad = m => no('later line ' + (i + 1) + ': ' + m); if (!x || !mine(x.id) || touched.has(x.id) || ids.has(x.id)) return bad('id must be one of the owner’s lines that they didn’t change, once.'); ids.add(x.id);
    if (!['moved', 'gone', 'late', 'doubt', 'same'].includes(x.state)) return bad('state must be moved, gone, late, doubt or same.');
    const y = { id: x.id, state: x.state, text: one(x.text, 700), why: one(x.why, 240) }; if (!y.why) return bad('why is empty.');
    if (x.state === 'moved') { if (!isDay(x.from) || !isDay(x.to) || x.to < x.from || x.from > limit) return bad('from and to must be days that have happened, in order.'); y.from = x.from; y.to = x.to; }
    if (x.state === 'same' && !y.text) return bad('leave out a line that doesn’t change.');
    after.push(y);
  });
  return { links, fixed: (Array.isArray(o.fixed) ? o.fixed : []).filter(mine).slice(0, 200), after };
}
