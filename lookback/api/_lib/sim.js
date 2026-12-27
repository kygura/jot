// One simulation: check the query, run it, sum it up. No packages, so the routine runs it from a fresh clone
// (explore/path-runs/tools/answer.mjs) and the server runs the same code again on what comes back.
import '../../explore/path-runs/model.js';
import '../../explore/path-runs/intent.js';
import { wants, told } from './live.js';

const R = globalThis.LOOKBACK_RUNS, I = globalThis.LOOKBACK_INTENT;
export const VERSION = R.VERSION, TEXT = I.LIM.text;
const BUDGET = 5e6; // simulated lives in one run, about 20 seconds
export class Bad extends Error { constructor(status, message) { super(message); this.status = status; } }
export const whole = (v, d, a, b) => (typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d);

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

// raw query -> the query that will run, how big a batch, and what was changed on the way
export function check(raw, text) {
  const query = I.norm(raw, text);
  if (!query.lanes.length) throw new Bad(400, 'No known lane in the query. Lanes: ' + I.LANES.join(', ') + '. Or describe a new one in fields.');
  const size = { worlds: 100, people: 40 }, said = notes(raw, query, text);
  const cells = query.lanes.length * query.starts.length * query.people.length * (6.5 + (query.waves.length ? 3 : 0));
  if (cells * size.worlds * size.people > BUDGET) { size.people = Math.max(10, Math.floor(BUDGET / cells / size.worlds)); said.push('People per version cut to ' + size.people + ' to finish in time.'); }
  return { query, size, notes: said };
}

// Figures fetched elsewhere, checked before use: only what the query asked for, only numbers in range, fetched
// since the run started. Names, sources and links are written here again, not taken from the sender.
export function figures(query, data, since) {
  const list = Array.isArray(data) ? data : [], now = Date.now(), end = new Date().getUTCFullYear() + 1;
  return wants(query).map(w => {
    const d = list.find(x => x && x.id === w.id), name = w.name + ': ';
    if (!d || d.from !== w.from || d.key !== w.key) throw new Bad(400, name + 'figures missing or for something else.');
    const at = Date.parse(d.at); if (!(at >= since - 3e5 && at <= now + 3e5)) throw new Bad(400, name + 'not fetched for this run.');
    const pts = Array.isArray(d.points) ? d.points : [], base = { ...w, ...told(w), at: new Date(at).toISOString() };
    if (!pts.length) return { ...base, points: [], missing: typeof d.missing === 'string' && d.missing ? d.missing.slice(0, 160) : 'nothing came back.' };
    if (pts.length > 400 || !pts.every((p, i) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p[0] > 1990 && p[0] < end && p[1] >= 0 && p[1] < 1e12 && (!i || p[0] > pts[i - 1][0]))) throw new Bad(400, name + 'figures out of shape.');
    return { ...base, points: pts.map(p => [p[0], p[1]]) };
  });
}

export function simulate({ query, size, notes: said }, data) {
  const run = I.toRun(query, data), b = R.batch(run, size); while (b.step() !== null);
  const lost = data.filter(d => d.missing).map(d => d.name + ' couldn’t be fetched: ' + d.missing + (d.id === 'postings' ? ' Hiring was held level.' : ' Nobody rides it in this run.'));
  return { version: R.VERSION, query, size, notes: said.concat(lost), data, basis: R.setup(run).params, result: JSON.parse(JSON.stringify(b.result(), (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(4) : v))) };
}

// a run small enough to read in a chat
export function brief(d) {
  const p = x => +(x * 100).toPrecision(3);
  return {
    title: d.query.title, seed: d.query.seed, lives: d.result.lives, yearsPerRun: d.result.years, livingUsd: d.result.living, notes: d.notes,
    readingGuide: 'Percent of made-up lives making a living from the lane at the end. low and high hold 8 in 10 versions of the unknowns. left is the share who had quit the path by the end, including people who dropped the course. without leaves out AI and any added shocks. builtIn verdicts follow from the ranges, so they are not evidence. Compares paths, predicts nobody.',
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
export const reading = text => I.prompt(text);
