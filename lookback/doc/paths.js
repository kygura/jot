// The paths a change moves. A reading ties each path to the words that show it was walked, so a line that moves or
// falls away takes its paths with it. The odds come from the run model, here in the browser.
import { sayDate } from './lines.js';

const W = globalThis.window || {}, one = s => s.replace(/\s+/g, ' ').toLowerCase();
const titles = () => { const t = {}; [...(W.LOOKBACK_SHARED || []), ...(W.LOOKBACK_DOMAINS || [])].forEach(d => (d.bets || d.branches || d.paths || []).forEach(b => { t[b.id] = b.t || b.title || b.name; })); (W.LOOKBACK_CROSSINGS || []).forEach(c => { t[c.id] = c.title; }); return t; };
// catalog paths the run model has a lane for
const LANE = { 'b-soundcloud': 'artist', 'b-tiktok-native': 'artist', 'b-rage': 'artist', 'b-phonk': 'producer', 'b-montagem': 'producer', 'b-indie-release': 'producer', 'start-paid-newsletter-now': 'writer', 'booktok-fiction-2020-23': 'writer', 'leave-staff-for-substack-2020': 'writer', 'calisthenics-creator': 'creator', 'x-finance-youtube-2019': 'creator', 'ai-self-study-dl': 'selftaught', 'conv-coding-bootcamp': 'selftaught', 'conv-cs-degree': 'cs', 'ai-build-on-gpt-api': 'builder', 'ai-now-agents-evals': 'builder', 'ai-native-company': 'builder', 'target-100m': 'athlete' };

// -> [{id, title, was, now, y0, y1, lane}], `now` empty when the path is no longer walked
export function walked(reading, base, cur, fx) {
  const A = reading && reading.A, out = [], seen = new Set(), names = titles(); if (!A || !Array.isArray(A.entries)) return out;
  (A.extraPaths || []).forEach(p => { names[p.id] = p.title; });
  for (const e of A.entries) {
    if (e.kind !== 'did' || !e.pathId || !e.quote || !names[e.pathId]) continue;
    const l = base.find(x => x.from && one(x.text).includes(one(e.quote))); if (!l || seen.has(e.pathId + l.id)) continue; seen.add(e.pathId + l.id);
    const c = cur.find(x => x.id === l.id), f = fx.get(l.id), gone = !c || !one(c.text).includes(one(e.quote)) || (f && (f.state === 'gone' || f.state === 'late')), to = f && f.state === 'moved' ? f : c;
    if (!gone && to.from === l.from) continue;
    out.push({ id: e.pathId + '@' + l.id, title: names[e.pathId].replace(/^NOW: /, ''), was: sayDate(l.from, l.to), now: gone ? '' : sayDate(to.from, to.to), y0: +l.from.slice(0, 4), y1: gone ? 0 : +to.from.slice(0, 4), lane: LANE[e.pathId] || '' });
  }
  return out;
}

const done = new Map(), pause = () => new Promise(r => setTimeout(r)); let model = null;
async function chance(lane, year) {
  const k = lane + year; if (done.has(k)) return done.get(k);
  model = model || import('../explore/path-runs/model.js'); await model; const R = globalThis.LOOKBACK_RUNS;
  const b = R.batch({ data: [], lanes: [lane], starts: [year], people: ['middle'], years: 6, ai: true, shift: 0, seed: 1, fields: [], ranges: [], shocks: [] }, { worlds: 100, people: 40 });
  for (let t = performance.now(); b.step() !== null;) if (performance.now() - t > 12) { await pause(); t = performance.now(); }
  const v = b.result().lanes[0].all.mid; done.set(k, v); return v;
}
const pct = v => (v < 0.001 ? 'under 0.1%' : (v * 100).toFixed(v < 0.0995 ? 1 : 0) + '%');
// the model has odds per start year, so a path that stays in its year has nothing to compare
const hasOdds = p => !!p.lane && p.y0 >= 2008 && p.y0 <= 2025 && p.y1 !== p.y0;
export const showsOdds = paths => paths.some(p => hasOdds(p) && p.y1 <= 2025);
// tells each path's odds as they are ready; `wanted` says whether anyone still wants them
export async function odds(paths, wanted, tell) {
  await new Promise(r => setTimeout(r, 120));
  for (const p of paths) {
    if (!wanted()) return; if (!hasOdds(p)) continue;
    if (p.y1 > 2025) { tell(p.id, ' · odds: too recent to run'); continue; }
    try { const a = pct(await chance(p.lane, p.y0)), b = p.y1 && pct(await chance(p.lane, p.y1)); if (wanted()) tell(p.id, ' · odds ' + a + (p.y1 ? (a === b ? ', the same' : ' → ' + b) : ', given up')); } catch (e) { return; }
  }
}
