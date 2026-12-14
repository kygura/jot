{
const BASE = window.LOOKBACK_DOMAINS || [];
const SHARED = window.LOOKBACK_SHARED || [];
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
const EMPTY = { example: false, birthYear: null, custom: [], entries: [], ratings: {}, notice: {}, took: {} };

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
  const r = rating(b.src, y);
  if (r.input == null && r.place == null) return `No ratings for ${b.srcName.toLowerCase()} in ${y}.`;
  return `Your ${b.srcName.toLowerCase()} that year: input ${r.input ?? '–'}/3, place ${r.place ?? '–'}/3.`;
}
function seenNotTaken() {
  return allBets().filter(b => {
    if (!isSh(b.src) || !b.open || b.open[1] > NOWT) return false;
    const n = S.notice[b.waveId];
    return n && n.t != null && n.t < b.open[1] && !['yes', 'part'].includes(S.took[b.id]);
  });
}

function renderBranches() {
  const y = selYear, forward = y >= NOW;
  const srcs = [['all', 'All'], ...SHARED.map(w => [SH + ':' + w.id, w.name]), ...domains().map(d => [d.id, d.name])];
  const list = allBets().filter(b => isOpen(b, y) && (filter === 'all' || b.src === filter))
    .sort((a, b) => (isSh(b.src) - isSh(a.src)) || a.open[0] - b.open[0]);
  const missed = seenNotTaken();
  $('btitle').textContent = forward ? `Open now, from ${y}` : `What was open in ${y}`;
  $('bsub').textContent = forward
    ? 'Bets you can still take, with the evidence behind them. Nothing here is advice; it shows how similar bets have gone.'
    : 'Every bet that was actionable during this year, what it cost, what you could have known, and how it turned out.';
  $('bfilter').innerHTML = srcs.map(([id, nm]) => `<button data-filter="${esc(id)}" class="${filter === id ? 'on' : ''}" aria-pressed="${filter === id}">${esc(nm)}</button>`).join('');
    if (missed.length) {
    $('missed').innerHTML = `<h3>Seen but not taken</h3><p class="small mute">Bets on waves you had already noticed before the bet closed.</p><ul class="plain">${missed.map(b => `<li><button class="linkish" data-jump="${esc(b.open[0])}" data-bet="${esc(b.id)}">${esc(b.title)}</button> <span class="mute small">${esc(b.srcName)}, open ${esc(fmtT(b.open[0]))} to ${esc(b.open[1] >= T1 ? 'now' : fmtT(b.open[1]))}</span></li>`).join('')}</ul>`;
  } else $('missed').innerHTML = '';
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
      const col = i ? 'var(--w3)' : 'var(--w1)';
      const c = curve(w, x, y, base, col);
      g += c.g + label(w.name, c.pts, W, labels, col);
      (w.signals || []).forEach(s => {
        g += `<line x1="${x(s.t)}" x2="${x(s.t)}" y1="${barTop + (i ? 14 : 0)}" y2="${barTop + (i ? 26 : 12)}" stroke="${col}" stroke-width="2"><title>${esc(fmtT(s.t) + ': ' + s.text)}</title></line>`;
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
    <ul class="entries">${list.map(e => `<li><span>${esc(e.text)}</span><span class="tag">${esc(e.kind)}</span><span class="tag">${esc(e.sure)}</span><button data-del="${esc(e.id)}" aria-label="Delete entry">Delete</button></li>`).join('') || '<li class="mute small">Nothing logged for this year.</li>'}</ul>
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
  renderReadout(); renderAxis(); renderLanes(); renderBranches(); renderEditor(); renderProfile();
}
function select(y, d) {
  if (y != null) selYear = y;
  if (d != null) selDom = d;
  render();
}

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-d],svg');
  if (!t) return;
  if (t.dataset.y) return select(+t.dataset.y);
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
const ro = new ResizeObserver(() => { drawAll(); });
render();
ro.observe($('lanes'));
}
