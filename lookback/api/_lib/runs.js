// Runs as data. A run is one document: the person's words, the checked query, every range it used, the seed
// and the results. It lives in the private Blob store under runs/, never in the repo.
// api/runs.js (plain HTTP) and api/mcp.js (the connector) both go through here.
import { get, put, list } from '@vercel/blob';
import '../../explore/path-runs/model.js';
import '../../explore/path-runs/intent.js';
import { same, signedIn } from './session.js';
import { live } from './live.js';

const R = globalThis.LOOKBACK_RUNS, I = globalThis.LOOKBACK_INTENT;
export const MAX_BODY = 100000;
const BUDGET = 5e6; // simulated lives in one request, about 20 seconds
const ID = /^\d{8}-[a-z0-9]{10}$/;

// kept behind one object so a test can swap it
export const store = {
  ready: () => !!process.env.BLOB_READ_WRITE_TOKEN,
  async read(id) {
    const r = await get('runs/' + id + '.json', { access: 'private' });
    return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
  },
  write: doc => put('runs/' + doc.id + '.json', JSON.stringify(doc), { access: 'private', addRandomSuffix: false, contentType: 'application/json' }),
  async ids() {
    const out = []; let cursor;
    do { const p = await list({ prefix: 'runs/', cursor, limit: 1000 }); out.push(...p.blobs.map(b => b.pathname.slice(5, -5))); cursor = p.hasMore ? p.cursor : null; } while (cursor);
    return out.filter(x => ID.test(x)).sort().reverse();
  }
};
export const sources = { live }; // the same, for tests
export class Bad extends Error { constructor(status, message) { super(message); this.status = status; } }

// The API key is its own secret, so it opens runs and nothing else. Too short a key counts as none.
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function keyed(req) {
  const want = process.env.LOOKBACK_API_KEY || '';
  if (want.length < 24) throw new Bad(503, 'LOOKBACK_API_KEY isn’t set on this deployment, or is shorter than 24 characters.');
  const given = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || req.headers.get('x-api-key') || '';
  if (same(given, want)) return;
  if (given) await wait(1000);
  throw new Bad(401, 'Missing or wrong API key.');
}
export const owner = signedIn;

// what the check changed or dropped, so nothing is silently different from what was asked
function notes(raw, q, text) {
  const out = [], a = v => (Array.isArray(v) ? v : []), say = (x, s) => { if (x.length) out.push(s + ': ' + x.map(y => String(y).slice(0, 60)).join(', ')); };
  const ids = q.lanes.map(l => l.lane);
  say(a(raw.lanes).map(l => l && l.lane).filter(l => !ids.includes(l) && !ids.includes('x-' + l)), 'Lanes not known, left out');
  say(a(raw.starts).filter(y => !q.starts.includes(y)), 'Start years outside ' + I.YMIN + ' to ' + (I.YMAX - 1) + ', left out');
  say(a(raw.people).map(p => p && p.person).filter(p => !q.people.some(x => x.person === p)), 'People not known, left out');
  say(a(raw.claims).map(c => c && c.test).filter(c => !q.claims.some(x => x.test === c)), 'Tests not known, left out');
  if (a(raw.fields).length > q.fields.length) out.push((a(raw.fields).length - q.fields.length) + ' fields left out: a crowd field needs name, live and sign; a job field needs name, drop, hire and pay.');
  if (a(raw.ranges).length > q.ranges.length) out.push((a(raw.ranges).length - q.ranges.length) + ' ranges left out: each needs a known id, lo and hi.');
  q.ranges.forEach(r => { const w = a(raw.ranges).find(x => x && x.id === r.id); if (Math.min(w.lo, w.hi) !== r.lo || Math.max(w.lo, w.hi) !== r.hi) out.push('Range ' + r.id + ' was pulled in to ' + r.lo + ' to ' + r.hi + '.'); });
  if (a(raw.shocks).length > q.shocks.length) out.push((a(raw.shocks).length - q.shocks.length) + ' shocks left out: each needs name, from, and effects on known lanes.');
  const bare = ['ranges', 'fields', 'shocks'].flatMap(k => a(raw[k])).filter(x => x && x.basis === 'sourced' && !/^https:\/\//.test(x.source || '')).length;
  if (bare) out.push(bare + ' marked sourced without an https link, counted as guesses.');
  if (typeof raw.length === 'number' && raw.length !== q.length) out.push('Run length set to ' + q.length + ' years.');
  if (a(raw.waves).length > q.waves.length) out.push((a(raw.waves).length - q.waves.length) + ' waves left out: each needs name, a known lane, from (' + I.FROM.join(', ') + ') and key.');
  const lost = ['lanes', 'people', 'claims', 'waves'].flatMap(k => a(raw[k]).filter(x => x && x.quote && !q[k].some(y => y.quote && x.quote.includes(y.quote)))).length;
  if (lost) out.push(lost + ' quotes dropped because they aren’t word for word in the text.');
  return out;
}

export async function create(body) {
  if (!body || typeof body !== 'object' || !body.query || typeof body.query !== 'object') throw new Bad(400, 'Send {text, query}. query needs at least one lane or field.');
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, I.LIM.text) : '', query = I.norm(body.query, text);
  if (!query.lanes.length) throw new Bad(400, 'No known lane in the query. Lanes: ' + I.LANES.join(', ') + '. Or describe a new one in fields.');
  const size = { worlds: whole(body.worlds, 100, 20, 200), people: whole(body.people, 40, 10, 100) }, said = notes(body.query, query, text);
  const cells = query.lanes.length * query.starts.length * query.people.length * (6.5 + (query.waves.length ? 3 : 0));
  if (cells * size.worlds * size.people > BUDGET) { size.people = Math.max(10, Math.floor(BUDGET / cells / size.worlds)); said.push('People per version cut to ' + size.people + ' to finish in time.'); }
  const data = await sources.live(query); data.filter(d => d.missing).forEach(d => said.push(d.name + ' couldn’t be fetched: ' + d.missing + (d.id === 'postings' ? ' Hiring was held level.' : ' Nobody rides it in this run.')));
  const run = I.toRun(query, data), b = R.batch(run, size); while (b.step() !== null);
  const result = JSON.parse(JSON.stringify(b.result(), (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(4) : v)));
  const at = new Date().toISOString(), rnd = [...crypto.getRandomValues(new Uint8Array(10))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
  const doc = { id: at.slice(0, 10).replace(/-/g, '') + '-' + rnd, at, version: R.VERSION, text, query, size, notes: said, data, basis: R.setup(run).params, result, saved: false };
  if (store.ready()) { doc.saved = true; try { await store.write(doc); } catch (e) { doc.saved = false; } }
  if (!doc.saved) doc.notes.push('Not saved: this deployment has no storage connected, or it didn’t answer. The results are only in this reply.');
  return doc;
}
const whole = (v, d, a, b) => (typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d);
export async function read(id) {
  if (!ID.test(id || '')) throw new Bad(400, 'That isn’t a run id.');
  if (!store.ready()) throw new Bad(503, 'No storage connected to this deployment.');
  const d = await store.read(id); if (!d) throw new Bad(404, 'No run with that id.');
  return d;
}
export async function recent(n) {
  if (!store.ready()) throw new Bad(503, 'No storage connected to this deployment.');
  const docs = await Promise.all((await store.ids()).slice(0, whole(n, 10, 1, 30)).map(id => store.read(id)));
  return docs.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1)).map(d => ({ id: d.id, at: d.at, title: d.query.title, lanes: d.query.lanes.map(l => l.lane), starts: d.query.starts }));
}
export const page = (req, id) => new URL('/explore/path-runs/?run=' + id, req.url).href;

// a run small enough to read in a chat
export function brief(d, req) {
  const p = x => +(x * 100).toPrecision(3);
  return {
    id: d.id, page: d.saved ? page(req, d.id) : null, title: d.query.title, seed: d.query.seed, lives: d.result.lives, yearsPerRun: d.result.years, livingUsd: d.result.living, notes: d.notes,
    readingGuide: 'Percent of made-up lives making a living from the lane at the end. low and high hold 8 in 10 versions of the unknowns. without leaves out AI and any added shocks. builtIn verdicts follow from the ranges, so they are not evidence. Compares paths, predicts nobody.',
    lanes: d.result.lanes.map(l => ({ lane: l.id, name: l.name, living: p(l.all.mid), low: p(l.all.live[0]), high: p(l.all.live[2]), without: p(l.all.off), left: p(l.end[5]), byStart: Object.fromEntries(l.byStart.map((b, i) => [d.result.starts[i], { living: p(b.mid), without: p(b.off), aiArrived: b.at, ...(b.entry ? { hiredWithinYear: p(b.entry.on), hiredWithout: p(b.entry.off) } : {}) }])), ...(l.active ? { busiestYears: { start: p(l.active[0]), middle: p(l.active[1]), end: p(l.active[2]) } } : {}), ...(l.caught ? { wave: { early: l.caught.early === null ? null : p(l.caught.early), late: p(l.caught.late), without: p(l.caught.none), startsBeforeItsTop: l.caught.starts } } : {}), byPerson: Object.fromEntries(l.byPerson.map((b, i) => [d.result.people[i].id, p(b.mid)])) })),
    fetched: d.data.map(({ points, id, ...s }) => ({ ...s, covers: points.length ? [Math.floor(points[0][0]), Math.floor(points[points.length - 1][0])] : null, highest: points.length ? Math.floor(points.reduce((a, b) => (b[1] > a[1] ? b : a))[0]) : null })), whatMovesTheOdds: d.result.split,
    claims: Object.values(d.result.tests).filter(t => !d.query.claims.length || d.query.claims.some(c => c.test === t.id)).map(t => ({ test: t.id, claim: t.title, verdict: t.verdict === 'built' ? 'builtIn' : t.verdict, trueInPercentOfVersions: t.holds === null ? null : p(t.holds), text: t.text, restsOn: t.rests })),
    basis: { sourced: d.basis.filter(x => x.basis === 'sourced').length, judgement: d.basis.filter(x => x.basis === 'leaning').length, guess: d.basis.filter(x => x.basis === 'assumption').length }
  };
}
export const model = () => ({
  lanes: R.LANES.map(l => ({ id: l.id, name: l.name, path: l.path, kind: l.kind })), paths: R.PATHS,
  people: R.PEOPLE.map(p => ({ id: p.id, name: p.name, note: p.note })), tests: R.TESTS, waveSources: { wikipedia: 'English article title. Monthly page views: attention, from mid-2015.', musicbrainz: 'Genre tag. Releases per two years: how crowded it got, any year. Slow, use one at most.', fred: 'Series id. CBBTCUSD is Bitcoin’s price; read it as growth.' }, startYears: [I.YMIN, I.YMAX - 1],
  ranges: R.PARAMS.map(p => ({ id: p.id, lo: p.lo, hi: p.hi, basis: p.basis === 'leaning' ? 'judgement' : p.basis === 'assumption' ? 'guess' : 'sourced', what: p.what, sources: p.src.map(s => R.SRC[s][1] || R.SRC[s][0]) }))
});
export const ENUM = { lanes: I.LANES, people: I.PEOPLE, tests: I.TESTS, views: Object.keys(I.VIEWS), paths: Object.keys(R.PATHS) };
