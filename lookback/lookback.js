{
const BASE = window.LOOKBACK_DOMAINS || [];
const SHARED = window.LOOKBACK_SHARED || [];
const CROSS = window.LOOKBACK_CROSSINGS || [];
const T0 = 2016, T1 = 2027;
const YEARS = Array.from({ length: T1 - T0 }, (_, i) => T0 + i);
const KEY = 'lookback.v1';
const TODAY = new Date();
const NOW = TODAY.getFullYear();
const NOWT = NOW + TODAY.getMonth() / 12;
const COLORS = ['var(--w1)', 'var(--w2)', 'var(--w3)', 'var(--w4)'];
const SH = 'shared';
const DEPTH = ['Heard of it', 'Read about it', 'Tried it', 'Went deep'];
const TOOK = { yes: 'Took it', part: 'Partly', no: 'Didn’t' };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const clone = o => JSON.parse(JSON.stringify(o));
const fmtT = t => { const y = Math.floor(t), m = t - y; return (m < 0.25 ? 'early ' : m < 0.5 ? 'spring ' : m < 0.75 ? 'mid ' : 'late ') + y; };

// Made-up example person, so the tool opens mid-use.
const EXAMPLE = {
  example: true,
  birthYear: 1998,
  custom: [],
  notice: {
    ai: { t: 2020.75, depth: 1, note: 'Read about GPT-3, found it interesting, didn’t dig further' },
    crypto: { t: 2017.75, depth: 2, note: 'Bought a little near the 2017 top' }
  },
  took: {},
  entries: [
    { id: 'e1', domain: 'music', year: 2017, kind: 'attempt', sure: 'rough', text: 'Made beats on a laptop, uploaded a few to SoundCloud' },
    { id: 'e2', domain: 'music', year: 2019, kind: 'stop', sure: 'sure', text: 'Stopped making music' },
    { id: 'e3', domain: 'music', year: 2023, kind: 'attempt', sure: 'sure', text: 'Posted two funk edits' },
    { id: 'e4', domain: 'writing', year: 2018, kind: 'attempt', sure: 'rough', text: 'Started a blog, six posts' },
    { id: 'e5', domain: 'writing', year: 2021, kind: 'attempt', sure: 'sure', text: 'Pitched three investigations, none landed' },
    { id: 'e6', domain: 'markets', year: 2017, kind: 'attempt', sure: 'sure', text: 'Bought crypto in December' },
    { id: 'e7', domain: 'markets', year: 2021, kind: 'attempt', sure: 'sure', text: 'Options during the meme run, lost most of it' },
    { id: 'e8', domain: 'markets', year: 2024, kind: 'input', sure: 'sure', text: 'Started a trade journal' },
    { id: 'e9', domain: 'athletics', year: 2019, kind: 'input', sure: 'rough', text: 'Sprint sessions at a local track, twice a week' },
    { id: 'e10', domain: 'athletics', year: 2024, kind: 'win', sure: 'sure', text: 'First muscle-up' }
  ],
  ratings: {
    music: { 2016: [2, 1], 2017: [3, 2], 2018: [2, 1], 2019: [0, 0], 2020: [0, 0], 2021: [1, 0], 2022: [1, 0], 2023: [2, 1], 2024: [1, 1], 2025: [1, 0] },
    writing: { 2017: [1, 1], 2018: [2, 1], 2019: [1, 1], 2020: [1, 2], 2021: [2, 1], 2022: [1, 1], 2023: [1, 1], 2024: [2, 2], 2025: [2, 2] },
    markets: { 2017: [1, 0], 2018: [0, 0], 2020: [1, 0], 2021: [2, 0], 2022: [0, 0], 2023: [1, 1], 2024: [3, 2], 2025: [3, 2] },
    athletics: { 2018: [1, 1], 2019: [3, 2], 2020: [1, 0], 2021: [1, 1], 2022: [2, 1], 2023: [2, 2], 2024: [3, 3], 2025: [2, 2] }
  }
};
const EMPTY = { example: false, birthYear: null, custom: [], entries: [], ratings: {}, notice: {}, took: {}, extraBets: [] };

function norm(j) { return Object.assign(clone(EMPTY), j); }
function load() {
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.ratings) return norm(j); } catch (e) {}
  return clone(EXAMPLE);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

let S = load();
let selYear = Math.min(Math.max(NOW, T0), T1 - 1);
let selDom = (BASE[0] || {}).id;
let filter = 'all';
const openSet = new Set();

const domains = () => BASE.concat(S.custom || []);
const dom = id => domains().find(d => d.id === id);
const shw = id => SHARED.find(w => w.id === id);
const isSh = id => typeof id === 'string' && id.startsWith(SH + ':');
const shId = id => id.slice(SH.length + 1);

function ageWave() {
  const pts = [];
  // Sprint speed and power by age, interpolated from WMA 2023 100m age factors (see profile notes).
  const SPRINT = [[14, .8], [18, .94], [22, .99], [25, 1], [28, 1], [35, .95], [40, .92], [45, .89], [50, .86], [55, .83], [60, .8], [65, .77], [70, .73], [75, .69], [80, .64]];
  for (let t = T0; t <= T1; t += 0.25) pts.push([t, at(SPRINT, t - S.birthYear)]);
  return { id: 'age', name: 'Sprint prime (rough)', confidence: 'low', internal: true,
    note: 'Sprint speed peaks in the mid-20s and declines faster than strength or endurance. Built from age-group record factors, so typical adults decline faster than this.',
    sources: 'See the age curve notes in the profile', points: pts };
}
function waves(d) { const w = d.waves || []; return d.ageCurve && S.birthYear ? [ageWave(), ...w] : w; }
function at(p, t) {
  if (!p || !p.length) return 0;
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (t <= p[i][0]) { const [a, va] = p[i - 1], [b, vb] = p[i]; return va + (vb - va) * (t - a) / (b - a); }
  }
  return p[p.length - 1][1];
}
function timing(points, y) {
  const v = at(points, y + 0.5), s = at(points, y + 0.9) - at(points, y + 0.1);
  if (v < 0.3) return s > 0.05 ? ['early', 'Early: rising'] : ['quiet', 'Quiet'];
  if (s >= -0.05) return ['on', s > 0.05 ? 'On the wave: rising' : 'On the wave: at the top'];
  return ['late', 'Late: falling'];
}
function bestTiming(d, y) {
  const w = waves(d);
  if (!w.length) return null;
  const order = { on: 3, early: 2, late: 1, quiet: 0 };
  return w.map(x => ({ w: x, t: timing(x.points, y), v: at(x.points, y + 0.5) }))
    .sort((a, b) => order[b.t[0]] - order[a.t[0]] || b.v - a.v)[0];
}
function rating(id, y) {
  const r = (S.ratings[id] || {})[y];
  return r ? { input: r[0], place: r[1] } : { input: null, place: null };
}
function setRating(id, y, which, v) {
  S.ratings[id] = S.ratings[id] || {};
  const r = S.ratings[id][y] || [null, null];
  r[which] = r[which] === v ? null : v;
  if (r[0] == null && r[1] == null) delete S.ratings[id][y]; else S.ratings[id][y] = r;
  save(); render();
}
function verdict(d, y) {
  const r = rating(d.id, y), bt = bestTiming(d, y);
  if (r.input == null && r.place == null) return { text: 'Not filled in', good: false };
  const miss = [];
  if ((r.input ?? 0) <= 1) miss.push('input missing');
  if ((r.place ?? 0) <= 1) miss.push('wrong place or temperament');
  if (bt && (bt.t[0] === 'quiet' || bt.t[0] === 'late')) miss.push('off the wave');
  const m = miss.join(', ');
  return miss.length ? { text: m[0].toUpperCase() + m.slice(1), good: false } : { text: 'All three present', good: true };
}
const dots = n => '<span class="dots">' + [1, 2, 3].map(i => `<i class="${n != null && n >= i ? 'f' : ''}"></i>`).join('') + '</span>';
const link = u => /^https?:\/\//.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</a>` : esc(u);
const srcList = s => (Array.isArray(s) ? s : String(s || '').split(/\s*[;,]\s*(?=https?:)|\s+(?=https?:)/)).filter(Boolean);

// ---------- bets ----------
function allBets() {
  const out = [];
  SHARED.forEach(w => (w.bets || []).forEach(b => out.push({ ...b, src: SH + ':' + w.id, srcName: w.name, waveId: w.id })));
  domains().forEach(d => (d.bets || []).forEach(b => out.push({ ...b, src: d.id, srcName: d.name, waveId: b.wave })));
  (S.extraBets || []).forEach(b => {
    if (b.domains && b.domains.length > 1) return;
    const sh = (b.shared || [])[0], d = (b.domains || [])[0];
    if (sh && shw(sh)) out.push({ ...b, src: SH + ':' + sh, srcName: shw(sh).name, waveId: sh });
    else if (d && dom(d)) out.push({ ...b, src: d, srcName: dom(d).name, waveId: b.wave });
  });
  CROSS.concat((S.extraBets || []).filter(b => b.domains && b.domains.length > 1)).forEach(b => {
    const names = (b.domains || []).map(id => (dom(id) || { name: id }).name).concat((b.shared || []).map(id => (shw(id) || { name: id }).name));
    out.push({ ...b, src: 'cross', srcName: names.join(' × ') || 'Crossing', cross: true });
  });
  return out;
}
const isOpen = (b, y) => b.open && b.open[0] < y + 1 && b.open[1] >= y;
function knewThen(b, y) {
  if (isSh(b.src)) {
    const n = S.notice[b.waveId];
    if (!n || n.t == null) return 'You haven’t logged when you noticed this wave.';
    if (n.t > y + 1) return `Not on your radar yet (you noticed it ${fmtT(n.t)}).`;
    return `You had noticed it (${fmtT(n.t)}): ${DEPTH[n.depth ?? 0].toLowerCase()}.`;
  }
  if (b.cross) {
    const parts = (b.domains || []).filter(dom).map(id => { const r = rating(id, y); return `${dom(id).name.toLowerCase()} ${r.input ?? '–'}/${r.place ?? '–'}`; });
    const sh = (b.shared || []).filter(shw).map(id => { const n = S.notice[id]; return `${shw(id).name} ${n && n.t != null && n.t < y + 1 ? 'noticed' : 'not noticed yet'}`; });
    return `Your input/place that year: ${parts.join(', ') || 'none'}${sh.length ? '. ' + sh.join(', ') : ''}.`;
  }
  const r = rating(b.src, y);
  if (r.input == null && r.place == null) return `No ratings for ${b.srcName.toLowerCase()} in ${y}.`;
  return `Your ${b.srcName.toLowerCase()} that year: input ${r.input ?? '–'}/3, place ${r.place ?? '–'}/3.`;
}
// Bets that were on the table for you and that you didn't take. Omissions leave no trace, so list them.
function omissions() {
  const out = [];
  allBets().forEach(b => {
    if (!b.open || ['yes', 'part'].includes(S.took[b.id])) return;
    const end = Math.min(b.open[1], NOWT);
    let why = null;
    if (isSh(b.src)) {
      const n = S.notice[b.waveId];
      if (n && n.t != null && n.t < b.open[1]) why = `You had noticed ${b.srcName} by ${fmtT(Math.max(n.t, b.open[0]))}`;
    } else {
      const ids = b.cross ? (b.domains || []).filter(dom) : [b.src];
      for (let y = Math.max(Math.floor(b.open[0]), T0); y < end && ids.length; y++) {
        if (ids.every(id => (rating(id, y).input ?? 0) >= 1)) { why = `You were working in ${ids.map(id => dom(id).name.toLowerCase()).join(' and ')} in ${y}`; break; }
      }
    }
    if (why) out.push({ b, why, open: b.open[1] > NOWT, said: S.took[b.id] === 'no' });
  });
  return out.sort((p, q) => (p.open - q.open) || (q.said - p.said) || p.b.open[0] - q.b.open[0]);
}
let showAllOm = false;
function renderOmissions() {
  const all = omissions(), closed = all.filter(x => !x.open), open = all.filter(x => x.open);
  const row = x => {
    const o = x.b.outcomes || {}, t = S.took[x.b.id];
    return `<div class="orow">
      <div class="ohead"><b>${esc(x.b.title)}</b> <span class="tag">${esc(x.b.srcName)}</span>${x.said ? '<span class="tag">you said no</span>' : ''}${x.b.researched ? '<span class="tag">researched in page</span>' : ''}</div>
      <div class="small mute">${esc(x.why)} · open ${esc(fmtT(x.b.open[0]))} to ${esc(x.b.open[1] >= T1 ? 'now' : fmtT(x.b.open[1]))}</div>
      <div class="opay"><div><span>Typical</span>${esc(o.typical || '–')}</div><div><span>High</span>${esc(o.high || '–')}</div></div>
      <div class="seg took">${Object.entries(TOOK).map(([k, v]) => `<button data-took="${esc(x.b.id)}" data-v="${k}" class="${t === k ? 'on' : ''}" aria-pressed="${t === k}">${v}</button>`).join('')}</div>
    </div>`;
  };
  const cap = xs => showAllOm ? xs : xs.slice(0, 6);
  $('omsum').textContent = all.length
    ? `${closed.length} closed without you, ${open.length} still open. Each one was on the table: you had noticed the wave, or you were already working in the field.`
    : 'Nothing yet. Log when you noticed the shared waves and rate your years, and the bets you passed by will show up here.';
  $('omlist').innerHTML = (closed.length ? `<h3>Closed</h3>${cap(closed).map(row).join('')}` : '') + (open.length ? `<h3>Still open</h3>${cap(open).map(row).join('')}` : '');
  $('omtoggle').hidden = all.length <= 12 && closed.length <= 6 && open.length <= 6;
  $('omtoggle').textContent = showAllOm ? 'Show fewer' : `Show all ${all.length}`;
}


// ---------- intersections ----------
// Two paths intersect in a year when both lanes have a wave rising or at its top.
const TH = 0.45;
function lanes() {
  return [
    ...SHARED.map(w => ({ id: SH + ':' + w.id, name: w.name, waves: [w], shared: w.id })),
    ...domains().map(d => ({ id: d.id, name: d.name, waves: waves(d).filter(w => !w.internal && !w.headwind) }))
  ];
}
function liveWaves(L, y) {
  return L.waves.map(w => {
    let best = 0;
    for (let t = y; t < y + 1; t += 0.25) {
      const v = at(w.points, t), sl = at(w.points, t + 0.25) - at(w.points, t - 0.25);
      if (v >= TH && sl >= -0.03) best = Math.max(best, v);
    }
    return { w, v: best };
  }).filter(x => x.v > 0).sort((p, q) => q.v - p.v);
}
const touches = (bet, L) => L.shared ? (bet.shared || []).includes(L.shared) : (bet.domains || []).includes(L.id);
function pairYear(A, B, y) {
  const a = liveWaves(A, y), b = liveWaves(B, y);
  if (!a.length || !b.length) return null;
  return { A, B, a, b, s: Math.min(a[0].v, b[0].v), bets: CROSS.filter(bet => isOpen(bet, y) && touches(bet, A) && touches(bet, B)) };
}
function pairs() {
  const L = lanes(), out = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) out.push([L[i], L[j]]);
  return out;
}
function youThen(L, y) {
  if (L.shared) { const n = S.notice[L.shared]; return n && n.t != null && n.t < y + 1 ? 'noticed' : 'not noticed'; }
  const r = rating(L.id, y);
  return r.input == null && r.place == null ? 'not rated' : `${r.input ?? '–'}/${r.place ?? '–'}`;
}
let showAllInter = false;
function renderInter() {
  const y = selYear, P = pairs();
  if (showAllInter) {
    const rows = P.map(([A, B]) => ({ A, B, cells: YEARS.map(yr => pairYear(A, B, yr)) })).filter(r => r.cells.some(Boolean));
    $('ititle').textContent = 'Where paths intersect, 2016 to now';
    $('itoggle').textContent = `Only ${y}`;
    $('ilist').innerHTML = `<div class="scroll"><table class="imatrix"><thead><tr><th></th>${YEARS.map(yr => `<th class="${yr === y ? 'sel' : ''}">'${String(yr).slice(2)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th>${esc(r.A.name)} × ${esc(r.B.name)}</th>${r.cells.map((c, k) => `<td class="${YEARS[k] === y ? 'sel' : ''}"><button data-y="${YEARS[k]}" aria-label="${esc(r.A.name + ' and ' + r.B.name + ' in ' + YEARS[k])}" style="--o:${c ? (0.15 + c.s * 0.85).toFixed(2) : 0}">${c && c.bets.length ? c.bets.length : ''}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="small mute">Shade: how strongly both fields were rising. Number: crossing bets open that year. Click a cell to open the year.</p>`;
    return;
  }
  const list = P.map(([A, B]) => pairYear(A, B, y)).filter(Boolean).sort((p, q) => (q.bets.length > 0) - (p.bets.length > 0) || q.s - p.s);
  $('ititle').textContent = `Where paths intersect in ${y}`;
  $('itoggle').textContent = 'Show all years';
  const wl = xs => xs.slice(0, 2).map(x => esc(x.w.name)).join(', ');
  $('ilist').innerHTML = list.length ? list.map(x => `<div class="irow ${x.bets.length ? 'linked' : ''}">
      <div class="ipair"><b>${esc(x.A.name)} × ${esc(x.B.name)}</b> <span class="tag">${x.bets.length ? x.bets.length + ' crossing bet' + (x.bets.length > 1 ? 's' : '') : 'no named bet'}</span></div>
      <span class="meter"><i style="width:${Math.round(x.s * 100)}%"></i></span>
      <div class="small">Rising: ${wl(x.a)} · ${wl(x.b)}</div>
      <div class="small mute">You that year: ${esc(x.A.name.toLowerCase())} ${esc(youThen(x.A, y))}, ${esc(x.B.name.toLowerCase())} ${esc(youThen(x.B, y))}</div>
      ${x.bets.length ? `<div class="small">${x.bets.map(b => `<button class="linkish" data-jump="${y}" data-bet="${esc(b.id)}" data-cross="1">${esc(b.title)}</button>`).join(' · ')}</div>` : ''}
    </div>`).join('') : `<p class="mute">No two fields were rising together in ${y}.</p>`;
}

function renderBranches() {
  const y = selYear, forward = y >= NOW;
  const srcs = [['all', 'All'], ...SHARED.map(w => [SH + ':' + w.id, w.name]), ...domains().map(d => [d.id, d.name]), ...(CROSS.length ? [['cross', 'Crossings']] : [])];
  const hit = b => filter === 'all' || b.src === filter || (b.cross && ((b.domains || []).includes(filter) || (isSh(filter) && (b.shared || []).includes(shId(filter)))));
  const list = allBets().filter(b => isOpen(b, y) && hit(b))
    .sort((a, b) => (isSh(b.src) - isSh(a.src)) || (a.cross - b.cross) || a.open[0] - b.open[0]);
  $('btitle').textContent = forward ? `Open now, from ${y}` : `What was open in ${y}`;
  $('bsub').textContent = forward
    ? 'Bets you can still take, with the evidence behind them. Nothing here is advice; it shows how similar bets have gone.'
    : 'Every bet that was actionable during this year, what it cost, what you could have known, and how it turned out.';
  $('bfilter').innerHTML = srcs.map(([id, nm]) => `<button data-filter="${esc(id)}" class="${filter === id ? 'on' : ''}" aria-pressed="${filter === id}">${esc(nm)}</button>`).join('');
    if (!list.length) {
    $('bets').innerHTML = `<p class="mute">No researched bets open in ${y}${filter !== 'all' ? ' for this filter' : ''} yet.</p>`;
    return;
  }
  $('bets').innerHTML = list.map(b => {
    const w0 = (Math.max(b.open[0], T0) - T0) / (T1 - T0) * 100, w1 = (Math.min(b.open[1], T1) - T0) / (T1 - T0) * 100;
    const yx = (y + 0.5 - T0) / (T1 - T0) * 100;
    const o = b.outcomes || {};
    const t = S.took[b.id];
    const when = `${fmtT(b.open[0])} to ${b.open[1] >= T1 ? 'now' : fmtT(b.open[1])}`;
    return `<details class="bet" id="bet-${esc(b.id)}" ${openSet.has(b.id) ? 'open' : ''}>
      <summary>
        <span class="btitle">${esc(b.title)}</span>
        <span class="tag">${esc(b.srcName)}</span>
        ${t ? `<span class="tag took-${esc(t)}">${esc(TOOK[t])}</span>` : ''}
        <span class="win" aria-label="Open ${esc(when)}"><i style="left:${w0}%;width:${Math.max(w1 - w0, 1)}%"></i><s style="left:${yx}%"></s></span>
      </summary>
      <div class="bbody">
        <p class="small mute">Open ${esc(when)}${b.confidence ? ` · ${esc(b.confidence)} confidence` : ''}</p>
        <dl>
          ${b.who ? `<dt>Suited</dt><dd>${esc(b.who)}</dd>` : ''}
          ${b.cost ? `<dt>Cost</dt><dd>${esc(b.cost)}</dd>` : ''}
          ${b.evidenceThen ? `<dt>Knowable then</dt><dd>${esc(b.evidenceThen)}</dd>` : ''}
          ${b.baseRate ? `<dt>Base rate</dt><dd>${esc(b.baseRate)}</dd>` : ''}
          <dt>You then</dt><dd>${esc(knewThen(b, y))}</dd>
        </dl>
        <div class="outs">
          <div><span>Low</span>${esc(o.low || '–')}</div>
          <div><span>Typical</span>${esc(o.typical || '–')}</div>
          <div><span>High</span>${esc(o.high || '–')}</div>
        </div>
        ${forward ? '' : `<div class="seg took">${Object.entries(TOOK).map(([k, v]) => `<button data-took="${esc(b.id)}" data-v="${k}" class="${t === k ? 'on' : ''}" aria-pressed="${t === k}">${v}</button>`).join('')}</div>`}
        ${srcList(b.sources).length ? `<p class="small">Sources: ${srcList(b.sources).map(link).join(' · ')}</p>` : ''}
      </div>
    </details>`;
  }).join('');
}

// ---------- readout ----------
function renderReadout() {
  $('ryear').textContent = selYear;
  const sh = SHARED.map(w => {
    const n = S.notice[w.id], t = timing(w.points, selYear);
    const seen = n && n.t != null && n.t < selYear + 1;
    const id = SH + ':' + w.id;
    return `<div class="rcell shared ${id === selDom ? 'sel' : ''}" data-d="${esc(id)}" tabindex="0" role="button">
      <b>${esc(w.name)}</b>
      <div class="k">${esc(t[1])}</div>
      <div class="v" style="margin-top:4px">${n && n.t != null ? (seen ? 'On your radar: ' + esc(DEPTH[n.depth ?? 0].toLowerCase()) : 'Not noticed yet') : 'Log when you noticed it'}</div>
    </div>`;
  }).join('');
  $('rgrid').innerHTML = sh + domains().map(d => {
    const r = rating(d.id, selYear), bt = bestTiming(d, selYear), v = verdict(d, selYear);
    return `<div class="rcell ${d.id === selDom ? 'sel' : ''}" data-d="${esc(d.id)}" tabindex="0" role="button">
      <b>${esc(d.name)}</b>
      <div class="v">Input${dots(r.input)} &nbsp; Place${dots(r.place)}</div>
      <div class="k">${bt ? esc(bt.t[1]) + ' · ' + esc(bt.w.name) : 'No wave data'}</div>
      <div class="v" style="margin-top:4px">${esc(v.text)}</div>
    </div>`;
  }).join('');
}

function renderAxis() {
  const ax = $('axis');
  ax.style.gridTemplateColumns = `repeat(${YEARS.length},minmax(0,1fr))`;
  ax.innerHTML = YEARS.map(y => `<button data-y="${y}" class="${y === selYear ? 'sel' : ''}" aria-label="Year ${y}">${window.innerWidth < 600 ? "'" + String(y).slice(2) : y}</button>`).join('');
}

function renderLanes() {
  const shLane = SHARED.length ? `<div class="lane sharedlane ${isSh(selDom) ? 'sel' : ''}">
    <button class="nm" data-d="${esc(SH + ':' + SHARED[0].id)}">Shared<span>Waves that run across every lane</span></button>
    <svg data-d="${SH}" role="img" aria-label="Shared waves timeline"></svg></div>` : '';
  $('lanes').innerHTML = shLane + domains().map(d => `<div class="lane ${d.id === selDom ? 'sel' : ''}">
    <button class="nm" data-d="${esc(d.id)}">${esc(d.name)}<span>${esc(d.input || '')}</span></button>
    <svg data-d="${esc(d.id)}" role="img" aria-label="${esc(d.name)} timeline"></svg>
  </div>`).join('');
  drawAll();
}

function drawAll() { document.querySelectorAll('.lane svg').forEach(draw); }

function curve(w, x, y, base, col, opts = {}) {
  const pts = [];
  for (let t = T0; t <= T1 + 0.001; t += 0.1) pts.push([x(t), y(at(w.points, t))]);
  const line = pts.map((p, k) => (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  let g = '';
  if (!opts.ghost) g += `<path d="${line}L${pts[pts.length - 1][0]} ${base}L0 ${base}Z" fill="${col}" opacity="${opts.internal ? .06 : .12}"/>`;
  g += `<path d="${line}" fill="none" stroke="${col}" stroke-width="${opts.ghost ? 1.5 : 2}" ${opts.ghost ? 'opacity=".45" stroke-dasharray="2 3"' : opts.internal ? 'stroke-dasharray="5 4"' : ''}/>`;
  return { g, pts };
}
function label(text, pts, W, labels, col) {
  const pk = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  const lx = Math.min(Math.max(pk[0], 4), W - 4);
  let ly = Math.max(pk[1] - 4, 11);
  while (labels.some(l => Math.abs(l[1] - ly) < 13 && Math.abs(l[0] - lx) < 170)) ly += 13;
  labels.push([lx, ly]);
  const anchor = lx > W - 150 ? 'end' : lx < 150 ? 'start' : 'middle';
  return `<text x="${lx}" y="${ly}" text-anchor="${anchor}" fill="${col}" paint-order="stroke" stroke="var(--panel)" stroke-width="3">${esc(text)}</text>`;
}

function draw(svg) {
  const shared = svg.dataset.d === SH;
  const d = shared ? null : dom(svg.dataset.d);
  if (!shared && !d) return;
  const W = svg.clientWidth || 600, H = 132, top = 14, base = 92, barTop = 98, barBot = 126;
  const x = t => (t - T0) / (T1 - T0) * W;
  const y = v => base - v * (base - top);
  const yw = W / YEARS.length;
  let g = '';
  YEARS.forEach(yr => { g += `<line x1="${x(yr)}" x2="${x(yr)}" y1="0" y2="${H}" stroke="var(--line)" stroke-width="1"/>`; });
  if (YEARS.includes(selYear)) g += `<rect x="${x(selYear)}" y="0" width="${yw}" height="${H}" fill="var(--acc)" opacity=".08"/>`;
  if (NOWT < T1) g += `<rect x="${x(NOWT)}" y="0" width="${W - x(NOWT)}" height="${base}" fill="var(--bg)" opacity=".5"/>`;
  const labels = [];
  if (shared) {
    SHARED.forEach((w, i) => {
      const col = ['var(--w1)', 'var(--w3)', 'var(--w4)', 'var(--w2)'][i % 4];
      const c = curve(w, x, y, base, col);
      g += c.g + label(w.name, c.pts, W, labels, col);
      (w.signals || []).forEach(s => {
        g += `<line x1="${x(s.t)}" x2="${x(s.t)}" y1="${barTop + i * 10}" y2="${barTop + i * 10 + 8}" stroke="${col}" stroke-width="2"><title>${esc(fmtT(s.t) + ': ' + s.text)}</title></line>`;
      });
      const n = S.notice[w.id];
      if (n && n.t != null) {
        const nx = x(n.t), ny = y(at(w.points, n.t));
        g += `<line x1="${nx}" x2="${nx}" y1="${ny}" y2="${base}" stroke="var(--acc)" stroke-width="2"/>`;
        g += `<circle cx="${nx}" cy="${ny}" r="6" fill="var(--acc)"><title>${esc('You noticed ' + w.name + ', ' + fmtT(n.t) + ': ' + DEPTH[n.depth ?? 0])}</title></circle>`;
      }
    });
    g += `<line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>`;
  } else {
    SHARED.forEach(w => { g += curve(w, x, y, base, 'var(--mute)', { ghost: true }).g; });
    waves(d).forEach((w, i) => {
      const col = COLORS[i % COLORS.length];
      const c = curve(w, x, y, base, col, { internal: w.internal });
      g += c.g + label(w.name, c.pts, W, labels, col);
    });
    g += `<line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>`;
    YEARS.forEach(yr => {
      const r = rating(d.id, yr), bw = Math.max(Math.min(yw / 2 - 6, 18), 3), cx = x(yr) + yw / 2, h = barBot - barTop;
      [[r.input, cx - bw - 1], [r.place, cx + 1]].forEach(([v, bx]) => {
        g += `<rect x="${bx}" y="${barTop}" width="${bw}" height="${h}" fill="var(--bg)" rx="2"/>`;
        if (v) g += `<rect x="${bx}" y="${barBot - h * v / 3}" width="${bw}" height="${h * v / 3}" fill="var(--ink)" rx="2"/>`;
      });
    });
    const ws = waves(d), byYear = {};
    (S.entries || []).filter(e => e.domain === d.id).forEach(e => { (byYear[e.year] = byYear[e.year] || []).push(e); });
    Object.entries(byYear).forEach(([yr, list]) => list.forEach((e, k) => {
      const t = +yr + (k + 1) / (list.length + 1);
      const v = ws.length ? Math.max(...ws.map(w => at(w.points, t))) : 0;
      const fill = e.sure === 'guess' ? 'var(--panel)' : 'var(--acc)';
      g += `<circle cx="${x(t)}" cy="${y(v)}" r="6" fill="${fill}" stroke="var(--acc)" stroke-width="2" opacity="${e.sure === 'rough' ? .7 : 1}"><title>${esc(yr + ': ' + e.text)}</title></circle>`;
    }));
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = g;
}

// ---------- persistence ----------
// Draws: years with real input (2+). Persistence is more draws, not a promise of a win.
const draws = id => YEARS.filter(y => (rating(id, y).input ?? 0) >= 2).length;
function keptAt(id, y) {
  let n = 0, gap = 0;
  for (let yr = y; yr < T1; yr++) {
    if ((rating(id, yr).input ?? 0) >= 2) { n++; gap = 0; } else if (++gap > 1) break;
  }
  return n;
}


// ---------- temperament ----------
// Read from the record itself: how long you stayed, how often you switched, what pulled you in.
function mainField(y) {
  let best = null, bv = 0;
  domains().forEach(d => { const v = rating(d.id, y).input ?? 0; if (v > bv) { bv = v; best = d.id; } });
  return bv >= 1 ? best : null;
}
function temperament() {
  const ds = domains(), rated = YEARS.filter(y => y <= NOW && ds.some(d => rating(d.id, y).input != null));
  if (rated.length < 2) return null;
  // runs of real input per field
  const runs = [];
  ds.forEach(d => { let n = 0; YEARS.forEach(y => { if ((rating(d.id, y).input ?? 0) >= 2) n++; else { if (n) runs.push(n); n = 0; } }); if (n) runs.push(n); });
  const stay = runs.length ? runs.reduce((a, b) => a + b, 0) / runs.length : 0;
  // switches of main field
  const mains = rated.map(mainField).filter(Boolean);
  let sw = 0; for (let i = 1; i < mains.length; i++) if (mains[i] !== mains[i - 1]) sw++;
  const switchEvery = sw ? mains.length / sw : null;
  // breadth
  const breadth = rated.reduce((a, y) => a + ds.filter(d => (rating(d.id, y).input ?? 0) >= 1).length, 0) / rated.length;
  // what pulled you in: starts of a run while the field's wave was rising or at the top
  let starts = 0, chase = 0;
  ds.forEach(d => YEARS.forEach(y => {
    const on = (rating(d.id, y).input ?? 0) >= 2, before = (rating(d.id, y - 1).input ?? 0) >= 2;
    if (on && !before) { starts++; const bt = bestTiming(d, y); if (bt && (bt.t[0] === 'on' || bt.t[0] === 'early')) chase++; }
  }));
  // follow-through on bets you marked, and depth on waves you noticed
  const marks = Object.values(S.took).filter(Boolean);
  const took = marks.length ? marks.filter(v => v !== 'no').length / marks.length : null;
  const notes = Object.values(S.notice).filter(n => n && n.t != null);
  const depth = notes.length ? notes.reduce((a, n) => a + (n.depth ?? 0), 0) / notes.length : null;
  return { stay, switchEvery, breadth, starts, chase, took, depth, years: rated.length };
}
function renderTemper() {
  const T = temperament();
  if (!T) { $('tlist').innerHTML = '<p class="mute">Rate a few years in two or more fields and this fills in.</p>'; $('tread').textContent = ''; return; }
  const rows = [
    ['Staying power', Math.min(T.stay / 4, 1), `${T.stay.toFixed(1)} years per stretch of real input`],
    ['Switching', T.switchEvery ? Math.min(2 / T.switchEvery, 1) : 0, T.switchEvery ? `main field changes about every ${T.switchEvery.toFixed(1)} years` : 'one main field throughout'],
    ['Breadth', Math.min(T.breadth / 3, 1), `${T.breadth.toFixed(1)} fields active in a typical year`],
    ['Pulled by waves', T.starts ? T.chase / T.starts : 0, T.starts ? `${T.chase} of ${T.starts} starts came while the field was rising` : 'no starts yet'],
    ['Follow-through', T.took ?? 0, T.took == null ? 'mark bets as taken or not to see this' : `took ${Math.round(T.took * 100)}% of the bets you marked`],
    ['Depth when noticing', T.depth == null ? 0 : T.depth / 3, T.depth == null ? 'log when you noticed the shared waves' : `on average you ${DEPTH[Math.round(T.depth)].toLowerCase()}`]
  ];
  $('tlist').innerHTML = rows.map(([k, v, txt]) => `<div class="trow"><b>${k}</b><span class="meter"><i style="width:${Math.round(v * 100)}%"></i></span><span class="small">${esc(txt)}</span></div>`).join('');
  const drifter = T.switchEvery && T.switchEvery < 2.5 && T.breadth >= 1.5;
  $('tread').textContent = (drifter ? 'Drifter: several fields at once, main focus moving every couple of years. ' : T.stay >= 3 ? 'Digger: long stretches in one field. ' : 'Mixed: some stretches, some switching. ')
    + 'This changes the odds of the same bet: a bet that needs years of compounding suits staying power, a bet that rewards being early at intersections suits breadth.';
}

// ---------- entropy fan ----------
// From the selected year, every path that was open fans out; the one you walked is a single line through it.
function renderFan() {
  const svg = $('fan'), y0 = selYear, W = svg.clientWidth || 800;
  const bets = allBets().filter(b => isOpen(b, y0));
  const order = [...SHARED.map(w => SH + ':' + w.id), ...domains().map(d => d.id), 'cross'];
  const name = id => id === 'cross' ? 'Crossings' : isSh(id) ? shw(shId(id)).name : dom(id).name;
  const groups = order.map(id => ({ id, bets: bets.filter(b => b.src === id) })).filter(g => g.bets.length || dom(g.id));
  const H = Math.max(260, groups.reduce((a, g) => a + Math.max(g.bets.length, 1) * 9 + 18, 0) + 30);
  const LW = Math.min(110, W * 0.22), x0 = LW + 10, x1 = W - 10;
  const x = t => x0 + (Math.min(Math.max(t, y0), T1) - y0) / Math.max(T1 - y0, 0.5) * (x1 - x0);
  const oy = H / 2;
  let yy = 20, g = '';
  const laneY = {};
  groups.forEach(G => {
    const h = Math.max(G.bets.length, 1) * 9;
    laneY[G.id] = yy + h / 2;
    g += `<text x="${LW}" y="${yy + h / 2 + 4}" text-anchor="end" fill="var(--mute)">${esc(name(G.id))}</text>`;
    g += `<line x1="${x0}" x2="${x1}" y1="${yy + h + 9}" y2="${yy + h + 9}" stroke="var(--line)"/>`;
    G.bets.forEach((b, i) => {
      const by = yy + i * 9 + 4, end = x(b.open[1]), mid = x(Math.min(y0 + 0.6, T1));
      const t = S.took[b.id], took = t === 'yes' || t === 'part';
      const col = took ? 'var(--acc)' : 'var(--w1)';
      g += `<path d="M${x(y0)} ${oy} C${mid} ${oy} ${mid} ${by} ${Math.min(mid + 20, end)} ${by} L${end} ${by}" fill="none" stroke="${col}" stroke-width="${took ? 2.5 : 1.2}" opacity="${took ? 1 : .45}"><title>${esc(b.title + ' (' + fmtT(b.open[0]) + ' to ' + (b.open[1] >= T1 ? 'now' : fmtT(b.open[1])) + ')')}</title></path>`;
      if (b.open[1] < T1) g += `<circle cx="${end}" cy="${by}" r="2" fill="${col}" opacity=".6"/>`;
    });
    yy += h + 18;
  });
  // the walked path: your main field each year
  const pts = [[x(y0), oy]];
  for (let yr = y0; yr <= Math.min(NOW, T1 - 1); yr++) { const m = mainField(yr); if (m && laneY[m] != null) pts.push([x(yr + 0.5), laneY[m]]); }
  if (pts.length > 1) {
    g += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')}" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.slice(1).forEach(p => { g += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--acc)"/>`; });
  }
  g += `<circle cx="${x(y0)}" cy="${oy}" r="6" fill="var(--ink)"/>`;
  [y0, Math.round((y0 + T1) / 2), T1].filter((v, i, a) => a.indexOf(v) === i).forEach(t => { g += `<text x="${Math.min(x(t), x1)}" y="${H - 4}" text-anchor="${t === T1 ? 'end' : 'middle'}" fill="var(--mute)">${t === T1 ? 'now' : t}</text>`; });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
  svg.innerHTML = g;
  const takenN = bets.filter(b => ['yes', 'part'].includes(S.took[b.id])).length;
  $('fantitle').textContent = `From ${y0}: ${bets.length} paths were open`;
  $('fansub').textContent = `Each thin line is a bet open in ${y0}, running until it closed. The orange line is the path you walked: your main field each year.${takenN ? ` ${takenN} of these you took.` : ''}`;
}

// ---------- editor ----------
function renderEditor() {
  if (isSh(selDom)) return renderNoticeEditor(shw(shId(selDom)));
  const d = dom(selDom);
  if (!d) { $('editor').innerHTML = ''; return; }
  const r = rating(d.id, selYear), bt = bestTiming(d, selYear), v = verdict(d, selYear);
  const list = (S.entries || []).filter(e => e.domain === d.id && e.year === selYear);
  const seg = (which, val) => '<div class="seg">' + [0, 1, 2, 3].map(n =>
    `<button class="${val === n ? 'on' : ''}" data-rate="${which}" data-n="${n}" aria-pressed="${val === n}">${n}</button>`).join('') + '</div>';
  const wl = waves(d).map((w, i) => {
    const t = timing(w.points, selYear);
    return `<div class="wv"><b style="color:${COLORS[i % COLORS.length]}">${esc(w.name)}</b>: ${esc(t[1])}, ${Math.round(at(w.points, selYear + .5) * 100)}% of peak</div>`;
  }).join('');
  $('editor').innerHTML = `
    <h2>${selYear} · ${esc(d.name)}</h2>
    <p class="verdict ${v.good ? 'good' : ''}">${esc(v.text)}</p>
    <p class="q"><b>Input.</b> ${esc(d.inputQ || 'Were you gathering: ' + (d.input || 'the core input') + '?')}</p>
    ${seg(0, r.input)}
    <p class="q"><b>Place and temperament.</b> ${esc(d.placeQ || 'Were you in the right place, with the right temperament?')}</p>
    ${seg(1, r.place)}
    <p class="q"><b>Wave.</b> ${bt ? '' : 'No wave data for this domain.'}</p>
    ${wl}
    <h3>What happened</h3>
    <p class="small mute">${draws(d.id)} draws so far in ${esc(d.name.toLowerCase())}: years with real input. Judge an attempt by whether it was a reasonable bet given what you knew, and whether you kept drawing, not by how it paid.</p>
    <ul class="entries">${list.map(e => `<li><span>${esc(e.text)}</span><span class="tag">${esc(e.kind)}</span><span class="tag">${esc(e.sure)}</span><button data-del="${esc(e.id)}" aria-label="Delete entry">Delete</button>
      ${e.kind === 'attempt' ? `<div class="judge"><span class="small">Reasonable bet, given what you knew then?</span><span class="seg">${[0, 1, 2, 3].map(n => `<button data-q="${esc(e.id)}" data-n="${n}" class="${e.q === n ? 'on' : ''}" aria-pressed="${e.q === n}">${n}</button>`).join('')}</span><span class="small mute">Kept at it: ${keptAt(d.id, e.year)} year${keptAt(d.id, e.year) === 1 ? '' : 's'} of real input from here</span></div>` : ''}</li>`).join('') || '<li class="mute small">Nothing logged for this year.</li>'}</ul>
    <form id="addEntry">
      <label for="en-text">Add an entry</label>
      <input id="en-text" placeholder="What you tried, stopped, learned or won" required>
      <div class="row">
        <div><label for="en-kind">Kind</label><select id="en-kind"><option value="attempt">attempt</option><option value="input">input</option><option value="win">win</option><option value="stop">stop</option><option value="move">move</option></select></div>
        <div><label for="en-sure">How sure</label><select id="en-sure"><option value="sure">sure</option><option value="rough">rough</option><option value="guess">guess</option></select></div>
      </div>
      <div class="bar"><button class="primary" type="submit">Add to ${selYear}</button></div>
    </form>`;
}

function renderNoticeEditor(w) {
  if (!w) { $('editor').innerHTML = ''; return; }
  const n = S.notice[w.id] || {};
  const yOpt = ['<option value="">Not yet</option>'].concat(YEARS.map(yr => `<option value="${yr}" ${n.t != null && Math.floor(n.t) === yr ? 'selected' : ''}>${yr}</option>`)).join('');
  const part = n.t != null ? n.t - Math.floor(n.t) : 0;
  const pOpt = [[0, 'Early'], [0.25, 'Spring'], [0.5, 'Mid'], [0.75, 'Late']].map(([v, l]) => `<option value="${v}" ${Math.abs(part - v) < 0.01 ? 'selected' : ''}>${l}</option>`).join('');
  const t = timing(w.points, selYear);
  $('editor').innerHTML = `
    <h2>${esc(w.name)}: your record</h2>
    <p class="verdict">${selYear}: ${esc(t[1])}, ${Math.round(at(w.points, selYear + .5) * 100)}% of peak</p>
    <p class="q"><b>When did you first notice it?</b></p>
    <div class="row">
      <div><label for="nt-year">Year</label><select id="nt-year">${yOpt}</select></div>
      <div><label for="nt-part">Part of year</label><select id="nt-part">${pOpt}</select></div>
    </div>
    <p class="q"><b>How far did you go?</b></p>
    <div class="seg">${DEPTH.map((l, i) => `<button data-depth="${i}" class="${n.depth === i ? 'on' : ''}" aria-pressed="${n.depth === i}">${l}</button>`).join('')}</div>
    <label for="nt-note">What you did with it</label>
    <textarea id="nt-note" placeholder="What you read, tried, or decided not to pursue">${esc(n.note || '')}</textarea>
    <div class="bar"><button class="primary" id="nt-save">Save</button></div>
    <p class="small mute">The branches below compare this against the bets that were open on this wave.</p>`;
}

function setNotice(patch) {
  const w = shId(selDom);
  S.notice[w] = Object.assign({}, S.notice[w] || {}, patch);
  save(); render();
}

// ---------- profile ----------
function renderProfile() {
  const sec = (h, body) => body ? `<h3>${h}</h3>${body}` : '';
  if (isSh(selDom)) {
    const w = shw(shId(selDom));
    if (!w) { $('profile').innerHTML = ''; return; }
    $('profile').innerHTML = `
      <h2>${esc(w.name)}</h2>
      <p class="mute">A shared wave. It runs behind every lane as a dotted line, because whatever you were chasing, it moved the ground under you.</p>
      ${sec('What happened', w.note ? `<p>${esc(w.note)}</p>` : '')}
      ${sec('Signals you could have seen', (w.signals || []).length ? `<ul class="plain">${w.signals.map(s => `<li><b>${esc(fmtT(s.t))}</b>: ${esc(s.text)}</li>`).join('')}</ul>` : '')}
      ${sec('Bets on this wave', (w.bets || []).length ? `<ul class="plain">${w.bets.map(b => `<li>${esc(b.title)} <span class="mute small">(${esc(fmtT(b.open[0]))} to ${esc(b.open[1] >= T1 ? 'now' : fmtT(b.open[1]))})</span></li>`).join('')}</ul>` : '')}
      ${sec('Sources', srcList(w.sources).length ? `<ul class="plain small">${srcList(w.sources).map(s => `<li>${link(s)}</li>`).join('')}</ul>` : '')}
      <p class="small mute">Confidence: ${esc(w.confidence || 'unknown')}</p>`;
    return;
  }
  const d = dom(selDom);
  if (!d) { $('profile').innerHTML = ''; return; }
  const feeds = (d.feeds || []).map(f => `<li><b>${esc((dom(f.to) || { name: f.to }).name)}</b>: ${esc(f.how)}</li>`).join('');
  const wv = waves(d).map(w => `<div class="wv"><b>${esc(w.name)}</b> <span class="tag">${esc(w.confidence || '')} confidence</span><br><span class="small">${esc(w.note || '')}</span>${srcList(w.sources).length ? `<br><span class="small mute">Sources: ${srcList(w.sources).map(link).join(' · ')}</span>` : ''}</div>`).join('');
  $('profile').innerHTML = `
    <h2>What ${esc(d.name.toLowerCase())} asks of you</h2>
    ${d.summary ? `<p class="mute">${esc(d.summary)}</p>` : ''}
    ${sec('The input you can’t fake', d.input ? `<p>${esc(d.input)}</p>` : '')}
    ${sec('Place', d.place ? `<p>${esc(d.place)}</p>` : '')}
    ${sec('Temperament', (d.temperament || []).length ? `<div class="chips">${d.temperament.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '')}
    ${sec('Who you’d become', d.becoming ? `<p>${esc(d.becoming)}</p>` : '')}
    ${sec('What you’d make it about', d.subject ? `<p>${esc(d.subject)}</p>` : '')}
    ${sec('How to improve on purpose', (d.practice || []).length ? `<ul class="plain">${d.practice.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '')}
    ${sec('Feedback loop', d.feedback ? `<p>${esc(d.feedback)}</p>` : '')}
    ${sec('What it costs', (d.costs || []).length ? `<p>${esc(d.costs.join(' · '))}</p>` : '')}
    ${sec('Sign you’re on track', d.onTrack ? `<p>${esc(d.onTrack)}</p>` : '')}
    ${sec('Feeds into', feeds ? `<ul class="plain">${feeds}</ul>` : '')}
    ${sec('Waves', wv)}
    ${sec('Age curve notes', d.ageCurveNotes ? `<p class="small">${esc(d.ageCurveNotes)}</p>` : '')}
    ${d.custom ? '<div class="bar"><button id="delDom">Remove this domain</button></div>' : ''}`;
}

function render() {
  if (!isSh(selDom) && !dom(selDom)) selDom = (domains()[0] || {}).id;
  $('note').textContent = S.example ? 'Showing a made-up example person. Clear it below to start your own.' : '';
  $('birth').value = S.birthYear || '';
  renderReadout(); renderAxis(); renderLanes(); renderFan(); renderTemper(); renderInter(); renderOmissions(); renderBranches(); renderEditor(); renderProfile();
}
function select(y, d) {
  if (y != null) selYear = y;
  if (d != null) selDom = d;
  render();
}

// ---------- research loops (inside Claude only) ----------
// Claude researches with the viewer's Exa search connector and fills the timeline.
let SAMPLE = null, MCP = null, rsAbort = null, rsSearches = 0;
const clampPts = pts => (Array.isArray(pts) ? pts : []).map(p => [Number(p[0]), Math.min(Math.max(Number(p[1]), 0), 1)])
  .filter(p => p[0] >= 2000 && p[0] <= 2030 && !isNaN(p[1])).sort((a, b) => a[0] - b[0]);
const str = (v, n = 600) => typeof v === 'string' ? v.slice(0, n) : '';
const strs = (v, k = 8) => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string').slice(0, k).map(x => x.slice(0, 300));
function cleanBet(b, extra) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.open)) return null;
  const o = b.outcomes || {};
  const open = [Number(b.open[0]), Math.min(Number(b.open[1]), T1)];
  if (isNaN(open[0]) || isNaN(open[1]) || open[1] <= open[0]) return null;
  return Object.assign({ id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: str(b.title, 120), open,
    who: str(b.who), cost: str(b.cost), evidenceThen: str(b.evidenceThen), baseRate: str(b.baseRate),
    outcomes: { low: str(o.low, 300), typical: str(o.typical, 300), high: str(o.high, 300) },
    sources: strs(b.sources).filter(u => /^https:\/\//.test(u)), confidence: ['high', 'medium', 'low'].includes(b.confidence) ? b.confidence : 'low', researched: true }, extra);
}
const searchTool = {
  name: 'web_search',
  description: 'Search the web. Use it to find dated events, figures and sources. Returns text from the top results.',
  inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'A description of the ideal page' }, objective: { type: 'string', description: 'What facts or figures to pull' } }, required: ['query'] },
  async execute(input) {
    rsSearches++; rsStatus(`Researching… ${rsSearches} search${rsSearches > 1 ? 'es' : ''}`);
    const r = await MCP.callTool('Exa', 'web_search_exa', { query: String(input.query).slice(0, 400), objective: String(input.objective || input.query).slice(0, 800), numResults: 5 });
    const p = r && (r.payload ?? r);
    return (typeof p === 'string' ? p : JSON.stringify(p)).slice(0, 7000);
  }
};
const PRINCIPLES = `Lookback helps a person look back over ${T0} to today (${TODAY.toDateString()}) across life domains and see the paths that were open. Principles: every field has an input you cannot fake; omissions (bets not taken) matter as much as attempts; outcomes are mostly luck, so describe base rates and ranges honestly, never promise; ground every claim in dated events with https sources; mark anything you could not verify and use confidence "low" for it; no advice, describe what happened.`;
function rsStatus(t) { document.querySelectorAll('.rs-status').forEach(el => { el.textContent = t; }); }
function rsBusy(on) { ['rs-domain', 'rs-bets'].forEach(id => { const b = $(id); if (b) b.disabled = on; }); document.querySelectorAll('.rs-stop').forEach(el => { el.hidden = !on; }); }
async function runSample(prompt) {
  rsAbort = new AbortController(); rsSearches = 0; rsBusy(true); rsStatus('Researching…');
  try {
    return await SAMPLE.json(prompt, { tools: MCP ? [searchTool] : [], signal: rsAbort.signal, modelTier: 'complex' });
  } catch (err) {
    rsStatus(err && err.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : err && err.name === 'AbortError' ? 'Stopped.' : 'Research failed: ' + ((err && err.message) || 'unknown error'));
    return null;
  } finally { rsBusy(false); rsAbort = null; }
}
async function researchDomain() {
  const name = $('nd-name').value.trim();
  if (!name) { rsStatus('Type a domain name first.'); $('nd-name').focus(); return; }
  const v = await runSample(`${PRINCIPLES}
Research the domain "${name}" ${MCP ? 'using web_search several times' : 'from what you know (no web search is available, so use confidence "low")'}. Return ONLY a JSON object:
{"name","summary","input" (the input you can't fake, short),"inputQ" (one plain question: were you gathering it that year?),"place","placeQ","temperament":[3-6 short traits],"becoming","subject","practice":[3-6],"feedback","costs":[2-5],"onTrack",
"waves":[2-4 of {"name","confidence","note","sources":[https urls],"points":[[decimalYear,0..1] from ${T0} to ${NOW}.9, 1 = that wave's own peak, turning points on dated events]}],
"bets":[4-6 of {"title","open":[fromYear,toYear or ${T1} if still open],"who","cost","evidenceThen","baseRate","outcomes":{"low","typical","high"},"sources":[https urls],"confidence"}] with at least 2 open now}.
Plain English, no hype words.`);
  if (!v || typeof v !== 'object') return;
  const id = 'c' + Date.now();
  const d = { id, custom: true, researched: true, name: str(v.name, 60) || name, summary: str(v.summary), input: str(v.input, 120), inputQ: str(v.inputQ, 200), place: str(v.place), placeQ: str(v.placeQ, 200),
    temperament: strs(v.temperament, 6), becoming: str(v.becoming), subject: str(v.subject), practice: strs(v.practice, 6), feedback: str(v.feedback), costs: strs(v.costs, 5), onTrack: str(v.onTrack),
    waves: (Array.isArray(v.waves) ? v.waves : []).slice(0, 4).map((w, i) => ({ id: 'w' + i, name: str(w.name, 80) || 'Wave ' + (i + 1), confidence: ['high', 'medium', 'low'].includes(w.confidence) ? w.confidence : 'low', note: str(w.note), sources: strs(w.sources).filter(u => /^https:\/\//.test(u)), points: clampPts(w.points) })).filter(w => w.points.length > 1),
    bets: [] };
  d.bets = (Array.isArray(v.bets) ? v.bets : []).slice(0, 6).map(b => cleanBet(b, {})).filter(Boolean);
  S.custom.push(d); save();
  rsStatus(`Added ${d.name}: ${d.waves.length} waves, ${d.bets.length} bets, from ${rsSearches} searches. Check the sources before you lean on it.`);
  $('newdom').reset(); select(null, id);
}
async function researchBets() {
  const y = selYear, f = filter;
  const scope = f === 'all' || f === 'cross' ? domains().map(d => d.name).concat(SHARED.map(w => w.name)).join(', ') : isSh(f) ? shw(shId(f)).name : dom(f).name;
  const have = allBets().filter(b => isOpen(b, y)).map(b => b.title).join('; ');
  const ids = { domains: domains().map(d => `${d.id} (${d.name})`).join(', '), shared: SHARED.map(w => `${w.id} (${w.name})`).join(', ') };
  const v = await runSample(`${PRINCIPLES}
Find 4 to 6 MORE bets that were open during ${y} in: ${scope}. Favour paths that cross fields and options a person in those fields could have seen at the time. Skip these, already listed: ${have || 'none'}.
${MCP ? 'Use web_search several times to ground each bet.' : 'No web search is available: use confidence "low".'}
Return ONLY a JSON array of {"title","domains":[ids from: ${ids.domains}],"shared":[ids from: ${ids.shared}],"open":[fromYear,toYear or ${T1} if still open],"who","cost","evidenceThen","baseRate","outcomes":{"low","typical","high"},"sources":[https urls],"confidence"}.`);
  if (!Array.isArray(v)) { if (v !== null) rsStatus('Claude did not return a list.'); return; }
  const okD = new Set(domains().map(d => d.id)), okS = new Set(SHARED.map(w => w.id));
  const add = v.slice(0, 6).map(b => cleanBet(b, { domains: strs(b.domains).filter(x => okD.has(x)), shared: strs(b.shared).filter(x => okS.has(x)) }))
    .filter(b => b && (b.domains.length || b.shared.length) && isOpen(b, y));
  S.extraBets = (S.extraBets || []).concat(add); save(); render();
  rsStatus(`Added ${add.length} bets for ${y} from ${rsSearches} searches. They carry a "researched in page" tag.`);
}
async function initResearch() {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  try { SAMPLE = await window.claude.use('sample'); } catch (e) { SAMPLE = null; }
  if (!SAMPLE) return;
  try { MCP = await window.claude.use('mcp'); } catch (e) { MCP = null; }
  document.querySelectorAll('.rs').forEach(el => { el.hidden = false; });
  rsStatus(MCP ? 'Research uses Claude with your Exa web search.' : 'Exa search isn’t connected, so research uses Claude’s own knowledge only.');
}

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-d],svg');
  if (!t) return;
  if (t.dataset.y) return select(+t.dataset.y);
  if (t.dataset.q) { const en = S.entries.find(x => x.id === t.dataset.q); if (en) { en.q = en.q === +t.dataset.n ? undefined : +t.dataset.n; save(); render(); } return; }
  if (t.id === 'omtoggle') { showAllOm = !showAllOm; return renderOmissions(); }
  if (t.id === 'rs-domain') return researchDomain();
  if (t.id === 'rs-bets') return researchBets();
  if (t.classList.contains('rs-stop')) { if (rsAbort) rsAbort.abort(); return; }
  if (t.id === 'itoggle') { showAllInter = !showAllInter; return renderInter(); }
  if (t.dataset.cross) filter = 'cross';
  if (t.dataset.filter) { filter = t.dataset.filter; return renderBranches(); }
  if (t.dataset.took) { S.took[t.dataset.took] = S.took[t.dataset.took] === t.dataset.v ? undefined : t.dataset.v; save(); return render(); }
  if (t.dataset.jump) { openSet.add(t.dataset.bet); select(Math.min(Math.max(Math.floor(+t.dataset.jump), T0), T1 - 1)); const el = $('bet-' + t.dataset.bet); if (el) el.scrollIntoView({ block: 'center' }); return; }
  if (t.dataset.depth != null) return setNotice({ depth: +t.dataset.depth });
  if (t.id === 'nt-save') {
    const yv = $('nt-year').value;
    return setNotice({ t: yv ? +yv + +$('nt-part').value : null, note: $('nt-note').value.trim() });
  }
  if (t.dataset.rate != null && t.dataset.n != null) return setRating(selDom, selYear, +t.dataset.rate, +t.dataset.n);
  if (t.dataset.del) { S.entries = S.entries.filter(x => x.id !== t.dataset.del); save(); return render(); }
  if (t.id === 'delDom') { S.custom = S.custom.filter(x => x.id !== selDom); delete S.ratings[selDom]; S.entries = S.entries.filter(x => x.domain !== selDom); save(); selDom = null; return render(); }
  if (t.tagName.toLowerCase() === 'svg') {
    const r = t.getBoundingClientRect();
    const yr = Math.min(Math.max(T0 + Math.floor((e.clientX - r.left) / r.width * (T1 - T0)), T0), T1 - 1);
    return select(yr, t.dataset.d === SH ? (isSh(selDom) ? selDom : SH + ':' + SHARED[0].id) : t.dataset.d);
  }
  if (t.dataset.d) return select(null, t.dataset.d);
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('rcell')) { e.preventDefault(); select(null, e.target.dataset.d); }
  if (e.target.matches('input,textarea,select')) return;
  if (e.key === 'ArrowLeft' && selYear > T0) select(selYear - 1);
  if (e.key === 'ArrowRight' && selYear < T1 - 1) select(selYear + 1);
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'addEntry') {
    const text = $('en-text').value.trim();
    if (!text) return;
    S.entries.push({ id: 'e' + Date.now(), domain: selDom, year: selYear, kind: $('en-kind').value, sure: $('en-sure').value, text });
    save(); render();
    $('en-text').focus();
  }
  if (e.target.id === 'newdom') {
    const name = $('nd-name').value.trim();
    if (!name) return;
    const ws = $('nd-waves').value.split('\n').map(l => l.trim()).filter(Boolean).map((l, i) => {
      const [nm, rest] = l.includes(':') ? [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1)] : ['Wave ' + (i + 1), l];
      const points = rest.split(',').map(p => p.split('=').map(s => parseFloat(s))).filter(p => p.length === 2 && !isNaN(p[0]) && !isNaN(p[1])).map(([t, v]) => [t, Math.min(Math.max(v, 0), 1)]).sort((a, b) => a[0] - b[0]);
      return { id: 'w' + i, name: nm.trim(), confidence: 'yours', note: 'Entered by you', sources: 'your own estimate', points };
    }).filter(w => w.points.length);
    const id = 'c' + Date.now();
    S.custom.push({ id, custom: true, name, input: $('nd-input').value.trim(), place: $('nd-place').value.trim(),
      temperament: $('nd-temp').value.split(',').map(s => s.trim()).filter(Boolean), becoming: $('nd-become').value.trim(),
      feedback: $('nd-feedback').value.trim(), waves: ws });
    save(); e.target.reset(); select(null, id);
  }
});
$('birth').addEventListener('change', e => { const v = parseInt(e.target.value, 10); S.birthYear = v > 1900 && v < 2030 ? v : null; save(); render(); });
$('clear').addEventListener('click', () => { S = clone(EMPTY); save(); render(); });
$('loadEx').addEventListener('click', () => { S = clone(EXAMPLE); save(); render(); });
$('exp').addEventListener('click', () => { $('io').value = JSON.stringify(S, null, 2); });
$('copy').addEventListener('click', () => {
  if (!$('io').value) $('io').value = JSON.stringify(S, null, 2);
  navigator.clipboard?.writeText($('io').value).then(() => { $('copy').textContent = 'Copied'; }, () => { $('io').select(); $('copy').textContent = 'Select and copy'; });
});
function importText(txt) {
  try {
    const j = JSON.parse(txt);
    if (!j || typeof j !== 'object' || !j.ratings) throw new Error('missing ratings');
    S = norm(Object.assign(j, { example: false }));
    save(); render();
    $('imp').textContent = 'Imported';
  } catch (err) { $('imp').textContent = 'Not valid Lookback data'; }
}
$('imp').addEventListener('click', () => importText($('io').value));
$('file').addEventListener('change', e => { const f = e.target.files[0]; if (f) f.text().then(importText); });

document.addEventListener('toggle', e => { const el = e.target; if (el.classList && el.classList.contains('bet')) { const id = el.id.slice(4); el.open ? openSet.add(id) : openSet.delete(id); } }, true);
const ro = new ResizeObserver(() => { drawAll(); renderFan(); });
render();
ro.observe($('lanes'));
initResearch();
}
