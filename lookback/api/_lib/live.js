// What a run fetches when it runs: hiring demand and the waves its query names. Nothing here is a figure,
// only where to ask. Hosts are fixed; a query picks the source and the key, never an address.
const UA = { 'user-agent': 'lookback-runs/1.0 (simulation tool; low volume)' };
const wait = ms => new Promise(r => setTimeout(r, ms));
export const POSTINGS = 'IHLIDXUSTPSOFTDEVE';

// public sources turn busy servers away with 429 or 503, so ask again a few times, slower each time
async function ask(url, until, tries = 5, slow = 15000, gap) {
  let why = '';
  for (let i = 0; i < tries; i++) {
    const left = until - Date.now(); if (left < 500) break;
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(Math.min(slow, left)) });
      if (r.ok) return await r.text();
      why = 'answered ' + r.status; if (![429, 500, 502, 503, 504].includes(r.status)) break;
    } catch (e) { why = 'didn’t answer'; }
    await wait(gap || 1200 * (i + 1));
  }
  throw new Error(why || 'ran out of time');
}
const day = s => { const [y, m, d] = s.split('-').map(Number); return y + (m - 1) / 12 + ((d || 1) - 1) / 365; };
const means = (rows, per) => { // [[t, v]] averaged into slots of a year
  const g = new Map(); rows.forEach(([t, v]) => { const k = Math.floor(t * per + 1e-6); g.set(k, [...(g.get(k) || []), v]); });
  return [...g].sort((a, b) => a[0] - b[0]).map(([k, v]) => [+((k + 0.5) / per).toFixed(3), +(v.reduce((a, b) => a + b, 0) / v.length).toPrecision(5)]);
};
async function fred(id, until) {
  const csv = await ask('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + id + '&cosd=2005-01-01', until);
  const rows = csv.trim().split('\n').slice(1).map(l => l.split(',')).filter(x => /^\d{4}-\d\d-\d\d$/.test(x[0]) && x[1] !== '' && isFinite(x[1])).map(x => [day(x[0]), +x[1]]);
  if (!rows.length) throw new Error('has no series called that');
  return means(rows, id === POSTINGS ? 4 : 12);
}
async function wikipedia(title, until) {
  const t = title.replace(/ /g, '_'), end = new Date(); end.setUTCDate(0); // the last whole month
  const j = JSON.parse(await ask('https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/' + encodeURIComponent(t) + '/monthly/2015070100/' + end.toISOString().slice(0, 7).replace('-', '') + '0100', until));
  const v = j.items.map(x => [day(x.timestamp.slice(0, 4) + '-' + x.timestamp.slice(4, 6) + '-15'), x.views]);
  // each month averaged with its neighbours, so one busy month isn't a wave
  return v.map(([y], i) => { const n = v.slice(Math.max(0, i - 1), i + 2); return [+y.toFixed(3), Math.round(n.reduce((s, x) => s + x[1], 0) / n.length)]; });
}
let line = Promise.resolve(); // MusicBrainz allows one request a second, and is often busy: small counts, quick retries
function musicbrainz(tag, until) {
  const job = line.then(async () => {
    const points = [], last = new Date().getUTCFullYear() - 1; let why = ''; // this year isn't over, so it is left out
    for (let y = last - 17; y < last; y += 2) {
      const at = Date.now(), q = 'tag:"' + tag.replace(/["\\]/g, '') + '" AND firstreleasedate:[' + y + '-01-01 TO ' + (y + 1) + '-12-31]';
      try { points.push([y + 1, JSON.parse(await ask('https://musicbrainz.org/ws/2/release-group?fmt=json&limit=1&query=' + encodeURIComponent(q), until, 9, 4000, 1100)).count]); } catch (e) { why = e.message; }
      await wait(Math.max(0, 1050 - (Date.now() - at)));
    }
    if (points.length < 6) throw new Error(why || 'ran out of time'); // a gap or two can be drawn across, more can't
    if (!points.some(p => p[1])) throw new Error('has nothing tagged that');
    return points;
  });
  line = job.catch(() => {}); return job;
}
const FROM = { fred, wikipedia, musicbrainz };
export const series = (from, key, until) => FROM[from](key, until);
const SAYS = { fred: 'FRED', wikipedia: 'Wikipedia page views', musicbrainz: 'MusicBrainz releases every two years' };

const PAGE = { fred: k => 'https://fred.stlouisfed.org/series/' + k, wikipedia: k => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(k.replace(/ /g, '_')), musicbrainz: k => 'https://musicbrainz.org/tag/' + encodeURIComponent(k) };
export const told = w => ({ source: SAYS[w.from] + ', ' + w.key, page: PAGE[w.from](w.key) });
export const wants = query => [{ id: 'postings', name: 'Software job postings', from: 'fred', key: POSTINGS, read: 'level' }, ...query.waves.map((w, i) => ({ id: 'wave' + i, name: w.name, lane: w.lane, from: w.from, key: w.key, read: w.read }))];

// -> [{ id, name, lane, from, key, read, source, page, at, points } | { …, missing }]
export async function live(query, ms = 65000) {
  const until = Date.now() + ms;
  return Promise.all(wants(query).map(async w => {
    const at = new Date().toISOString(), base = { ...w, ...told(w), at };
    try { return { ...base, points: await FROM[w.from](w.key, until) }; } catch (e) { return { ...base, points: [], missing: SAYS[w.from] + ' ' + (/JSON|undefined/.test(e.message) ? 'sent something unreadable' : e.message) + '.' }; }
  }));
}
