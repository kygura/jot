// A refresh of the document in /doc/: what is sent out to be researched, and the check on what comes back.
// Nothing here writes to the document. The page adds findings itself, under the rules in doc/lines.js.
// Also what follows from a change to it (doc/follow.js), which goes out and comes back the same way.
import { isDay } from '../../doc/lines.js';
import { checkFollow } from '../../doc/follow.js';
import { Bad } from './sim.js';

const MOST = 8, ID = /^[\w.-]{1,40}$/;
const one = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');
const link = u => { try { const x = new URL(u); return x.protocol === 'https:' && x.hostname.includes('.') && !x.username && u.length <= 500 && !/[\s"<>]/.test(u); } catch (e) { return false; } };

export function outgoing(body) {
  const lines = (Array.isArray(body.lines) ? body.lines : []).slice(0, 200).filter(l => l && ID.test(l.id) && typeof l.text === 'string' && l.text.trim()).map(l => ({
    id: l.id, ...(isDay(l.from) && isDay(l.to) ? { from: l.from, to: l.to } : {}), text: l.text.slice(0, 700), ...(l.found ? { found: true, yours: !!l.yours, key: one(l.key, 80), url: link(l.url) ? l.url : '' } : {})
  }));
  if (!lines.some(l => !l.found)) throw new Bad(400, 'The document has no lines of yours to research.');
  const job = { lines, gone: (Array.isArray(body.gone) ? body.gone : []).slice(-100).map(k => one(k, 500)).filter(Boolean) };
  if (JSON.stringify(job).length > 45000) throw new Bad(413, 'The document is too long to send in one go.');
  return job;
}

// Every finding needs a day that has happened, a link and the words it rests on. One bad finding fails the lot, by
// name, so the routine can fix it and send again.
export function findings(items, job, at) {
  if (!Array.isArray(items)) throw new Bad(400, 'items must be a list. An empty list means nothing new.');
  if (items.length > MOST) throw new Bad(400, 'At most ' + MOST + ' findings.');
  const ids = new Set(job.lines.map(l => l.id)), found = new Set(job.lines.filter(l => l.found).map(l => l.id)), keys = new Set(), limit = new Date(Date.parse(at) + 864e5).toISOString().slice(0, 10);
  return items.map((x, i) => {
    const no = m => { throw new Bad(400, 'Finding ' + (i + 1) + ': ' + m); };
    if (!x || typeof x !== 'object') no('not an object.');
    const f = { key: one(x.key, 80), from: x.from, to: x.to, text: one(x.text, 400), url: x.url, title: one(x.title, 160), quote: one(x.quote, 300), why: one(x.why, 240) };
    if (!/^[a-z0-9][a-z0-9-]{2,79}$/.test(f.key)) no('key must be a short lowercase name, such as gpt3-open-access.');
    if (keys.has(f.key)) no('key is used twice.'); keys.add(f.key);
    if (!isDay(f.from) || !isDay(f.to) || f.to < f.from) no('from and to must be days, YYYY-MM-DD, in order.');
    if (f.from > limit) no('it hasn’t happened yet.');
    if (!f.text) no('text is empty.'); if (!f.title) no('title is empty.'); if (f.quote.length < 12) no('quote is missing.');
    if (!link(f.url)) no('url must be an https link.');
    if (x.near) { if (!ids.has(x.near)) no('near isn’t a line in the document.'); f.near = x.near; }
    if (x.updates) { if (!found.has(x.updates)) no('updates must name a line marked found.'); f.updates = x.updates; }
    return f;
  });
}

// A change to one line, sent to be followed. `lines` is the document before the change.
export function change(body) {
  const line = l => ({ id: l.id, ...(isDay(l.from) && isDay(l.to) && l.from <= l.to ? { from: l.from, to: l.to } : {}), text: l.text.slice(0, 700), ...(l.found ? { found: true } : {}) }), ok = l => l && ID.test(l.id) && typeof l.text === 'string' && l.text.trim();
  const lines = (Array.isArray(body.lines) ? body.lines : []).slice(0, 200).filter(ok).map(line), mine = new Set(lines.filter(l => !l.found).map(l => l.id));
  const changes = (Array.isArray(body.changes) ? body.changes : []).slice(0, 20).filter(c => c && mine.has(c.id) && (c.now === null || ok(c.now))).map(c => ({ id: c.id, now: c.now && line({ ...c.now, id: c.id, found: false }) }));
  if (!changes.length) throw new Bad(400, 'No line was changed.');
  const job = { lines, changes, alone: (Array.isArray(body.alone) ? body.alone : []).filter(id => mine.has(id)).slice(0, 200) };
  if (JSON.stringify(job).length > 45000) throw new Bad(413, 'The document is too long to send in one go.');
  return job;
}
export const followed = (body, job) => checkFollow(body, job, m => { throw new Bad(400, m[0].toUpperCase() + m.slice(1)); });
