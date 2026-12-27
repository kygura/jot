// The waves behind the timeline: where each one is looked up, and the copy kept between visits. No figure lives here
// or in the page. What a source sends is stored with the time it was fetched, and asked for again after a day.
import { get, put } from '@vercel/blob';
import { series, told } from './live.js';

export const FIRST = 2016, DAY = 24 * 3600 * 1000;
// `lane` is where it is drawn. `flip` is for a figure that is good when it is low. `none` says why nothing is asked.
export const WAVES = [
  { id: 'ai', lane: 'ai', name: 'AI', from: 'wikipedia', key: 'Artificial intelligence' },
  { id: 'crypto', lane: 'crypto', name: 'Crypto', from: 'wikipedia', key: 'Cryptocurrency' },
  { id: 'conventional', lane: 'conventional', name: 'The degree path', from: 'fred', key: 'CGBD2024', flip: true, says: 'US unemployment at 20 to 24 with a bachelor’s degree, turned over: thick when few are out of work' },
  { id: 'newsletters', lane: 'writing', name: 'Independent newsletters', from: 'wikipedia', key: 'Substack' },
  { id: 'osint', lane: 'writing', name: 'Open-source investigation', from: 'wikipedia', key: 'Open-source intelligence' },
  { id: 'newsrooms', lane: 'writing', name: 'Newsroom jobs', none: 'No free monthly source counts them.' },
  { id: 'aitext', lane: 'writing', name: 'AI-generated text', from: 'wikipedia', key: 'ChatGPT' },
  { id: 'cloudrap', lane: 'music', name: 'SoundCloud and cloud rap', from: 'wikipedia', key: 'Cloud rap' },
  { id: 'tiktok', lane: 'music', name: 'TikTok breakouts', from: 'wikipedia', key: 'TikTok' },
  { id: 'funk', lane: 'music', name: 'Brazilian funk', from: 'wikipedia', key: 'Funk carioca' },
  { id: 'aimusic', lane: 'music', name: 'AI-generated music', from: 'wikipedia', key: 'Music and artificial intelligence' },
  { id: 'retail', lane: 'markets', name: 'Retail trading', from: 'wikipedia', key: 'Day trading' },
  { id: 'prediction', lane: 'markets', name: 'Prediction markets', from: 'wikipedia', key: 'Prediction market' },
  { id: 'aistocks', lane: 'markets', name: 'AI stocks', from: 'wikipedia', key: 'Nvidia' },
  { id: 'calisthenics', lane: 'athletics', name: 'Calisthenics', from: 'wikipedia', key: 'Calisthenics' },
  { id: 'track', lane: 'athletics', name: 'Track and field', from: 'wikipedia', key: 'Track and field' },
  { id: 'masters', lane: 'athletics', name: 'Masters athletics', from: 'wikipedia', key: 'Masters athletics' }
];

// kept behind one object so a test can swap it
export const store = {
  ready: () => !!process.env.BLOB_READ_WRITE_TOKEN,
  async read() {
    const r = await get('waves/latest.json', { access: 'private', useCache: false });
    return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
  },
  write: doc => put('waves/latest.json', JSON.stringify(doc), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 })
};

// [[year, figure]] -> [[year, 0..1]], 1 at the wave's own peak since FIRST
export function level(points, flip) {
  // a flipped figure isn't adjusted for the season, so each month is averaged with the eleven before it
  const v = (flip ? points.map(([t], i) => { const n = points.slice(Math.max(0, i - 11), i + 1); return [t, n.reduce((s, x) => s + x[1], 0) / n.length]; }) : points).filter(p => p[0] >= FIRST && p[1] >= 0);
  const top = flip ? Math.min(...v.map(p => p[1]).filter(x => x > 0)) : Math.max(...v.map(p => p[1]));
  if (!v.length || !(top > 0) || !isFinite(top)) return [];
  return v.map(([t, x]) => [t, +(flip ? (x > 0 ? top / x : 1) : x / top).toFixed(3)]);
}

const good = (k, w) => k && k.from === w.from && k.key === w.key && Date.parse(k.at) <= Date.now() + 3e5 && Array.isArray(k.points) && k.points.length && k.points.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite));
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const month = t => months[Math.min(11, Math.floor((t % 1) * 12 + 1e-6))] + ' ' + Math.floor(t);

// -> [{ id, lane, name, source, page, says, at, to, points, late? } | { …, points: [], missing }]
// `at` is when the figures were fetched, `to` the last month they cover. `late` says why an older copy is shown.
export async function waves(ms = 25000) {
  const until = Date.now() + ms, kept = {}, why = {}; let saved = null, wrote = false;
  if (store.ready()) try { saved = await store.read(); } catch (e) { /* fetched again below */ }
  for (const w of WAVES) { const k = saved && saved.waves && saved.waves[w.id]; if (good(k, w)) kept[w.id] = k; }
  // the oldest first, so a source that ran out of time today is first in line on the next visit
  const due = WAVES.filter(w => !w.none && !(kept[w.id] && Date.now() - Date.parse(kept[w.id].at) < DAY)).sort((a, b) => (kept[a.id] ? Date.parse(kept[a.id].at) : 0) - (kept[b.id] ? Date.parse(kept[b.id].at) : 0));
  const work = async list => { // one request at a time to each source: Wikipedia turns bursts away
    for (const [i, w] of list.entries()) {
      try {
        const points = await series(w.from, w.key, Math.min(until, Date.now() + 12000));
        if (!level(points, w.flip).length) throw new Error('sent nothing usable');
        kept[w.id] = { from: w.from, key: w.key, at: new Date().toISOString(), points }; wrote = true;
      } catch (e) {
        const busy = /429|ran out of time/.test(e.message);
        why[w.id] = busy ? 'is busy' : /JSON|undefined/.test(e.message) ? 'sent something unreadable' : e.message;
        if (busy) { list.slice(i + 1).forEach(x => { why[x.id] = 'is busy'; }); return; } // asking on only keeps it busy
      }
    }
  };
  await Promise.all([...new Set(due.map(w => w.from))].map(f => work(due.filter(w => w.from === f))));
  if (wrote && store.ready()) try { await store.write({ waves: kept }); } catch (e) { /* they are fetched again next time */ }
  return WAVES.map(w => {
    const base = { id: w.id, lane: w.lane, name: w.name };
    if (w.none) return { ...base, points: [], missing: w.none };
    const src = told(w), k = kept[w.id], failed = why[w.id] && (w.from === 'fred' ? 'FRED' : 'Wikipedia') + ' ' + why[w.id] + '.';
    Object.assign(base, src, w.says ? { says: w.says } : {});
    if (!k) return { ...base, points: [], missing: failed };
    return { ...base, at: k.at, to: month(k.points[k.points.length - 1][0]), points: level(k.points, w.flip), ...(failed ? { late: failed } : {}) };
  });
}
