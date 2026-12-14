{
const EXAMPLE = {
  example: true, birthYear: 1998,
  notice: {
    ai: { t: 2020.75, depth: 1, note: 'Read about GPT-3, found it interesting, didn’t dig further' },
    crypto: { t: 2017.75, depth: 2, note: 'Bought a little near the 2017 top' }
  },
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

const SHARED = window.LOOKBACK_SHARED || [], DOMS = window.LOOKBACK_DOMAINS || [], CROSS = window.LOOKBACK_CROSSINGS || [];
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- geometry ---------- */
const T0 = 2016, W = 4150, H = 2000;
const X = (t) => 280 + (t - T0) * 320;
const TX = (x) => T0 + (x - 280) / 320;
const Yc = (t) => 1000 + 70 * Math.sin((t - T0) * 0.7);
const ORDER = ['writing', 'markets', 'athletics', 'music'];
const OFF = { writing: -175, markets: -58, athletics: 58, music: 175 };
const PH = { writing: 0.4, markets: 2.1, athletics: 4.0, music: 5.3 };
const COL = { writing: 'var(--w)', music: 'var(--m)', markets: 'var(--k)', athletics: 'var(--a)', ai: 'var(--ai)', crypto: 'var(--cr)', conventional: 'var(--cv)' };
const PAP = { writing: 'var(--wp)', music: 'var(--mp)', markets: 'var(--kp)', athletics: 'var(--ap)' };
const NAME = { writing: 'Writing', music: 'Music', markets: 'Markets', athletics: 'Athletics', ai: 'AI', crypto: 'Crypto', conventional: 'Degree path' };
const lane = (d, t) => Yc(t) + OFF[d] + 22 * Math.sin(t * 1.9 + PH[d]);
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const domById = {}; DOMS.forEach((d) => { domById[d.id] = d; });
const shById = {}; SHARED.forEach((s) => { shById[s.id] = s; });
const RIB = { ai: { cy: 215, h: 95 }, crypto: { cy: 1790, h: 85 }, conventional: { cy: 1930, h: 38 } };
const heat = (id, t) => { const p = shById[id] && shById[id].points; if (!p) return 0; if (t <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const a = p[i - 1], b = p[i], u = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * u; } return p[p.length - 1][1]; };
const yr = (t) => (t >= 2027 ? 'still open' : String(Math.floor(t)));
const openTxt = (o) => (o[1] >= 2027 ? 'open ' + Math.floor(o[0]) + ' → still' : 'open ' + Math.floor(o[0]) + '–' + Math.floor(o[1]));

/* ---------- state ---------- */
const view = $('#view'), world = $('#world'), svg = $('#svg'), cardsEl = $('#cards');
svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
world.style.width = W + 'px'; world.style.height = H + 'px';
const V = { x: 0, y: 0, k: 0.7 };
const notes = []; const byId = {};
const vis = { writing: true, music: true, markets: true, athletics: true, bets: true, tides: true };
const samples = []; // thread points for snapping
const branches = {};
let live; let snap = null;

function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

/* ---------- svg layers ---------- */
const gDefs = el('defs', {}, svg);
const gTide = el('g', { id: 'tides' }, svg);
const gYears = el('g', {}, svg);
const gThreads = el('g', { id: 'threads', fill: 'none', 'stroke-linecap': 'round' }, svg);
const gKnots = el('g', { fill: 'none', 'stroke-linecap': 'round' }, svg);
live = el('g', { fill: 'none', 'stroke-linecap': 'round' }, svg);

/* tides */
for (const id of ['ai', 'crypto', 'conventional']) {
  const s = shById[id]; if (!s) continue;
  const r = RIB[id]; const pts = [];
  for (let t = 2016; t <= 2026.95; t += 0.06) pts.push([X(t), heat(id, t)]);
  const sm = pts.map((p, i) => { let a = 0, n = 0; for (let j = -3; j <= 3; j++) { const q = pts[i + j]; if (q) { a += q[1]; n++; } } return [p[0], a / n]; });
  const amp = (v) => 6 + r.h * v;
  let dd = 'M' + sm[0][0] + ' ' + (r.cy - amp(sm[0][1]));
  sm.forEach((p) => { dd += 'L' + p[0].toFixed(1) + ' ' + (r.cy - amp(p[1])).toFixed(1); });
  for (let i = sm.length - 1; i >= 0; i--) dd += 'L' + sm[i][0].toFixed(1) + ' ' + (r.cy + amp(sm[i][1])).toFixed(1);
  const gid = 'grad-' + id;
  const lg = el('linearGradient', { id: gid, x1: 0, x2: 1, y1: 0, y2: 0 }, gDefs);
  el('stop', { offset: 0, 'stop-color': COL[id], 'stop-opacity': 0.05 }, lg);
  el('stop', { offset: 1, 'stop-color': COL[id], 'stop-opacity': 0.28 }, lg);
  const g = el('g', { 'data-tide': id }, gTide);
  el('path', { d: dd + 'Z', fill: 'url(#' + gid + ')', stroke: COL[id], 'stroke-opacity': 0.55, 'stroke-width': 1.5 }, g);
  el('path', { d: 'M' + sm.map((p) => p[0].toFixed(1) + ' ' + r.cy).join('L'), stroke: COL[id], 'stroke-opacity': 0.25, 'stroke-dasharray': '2 7', fill: 'none' }, g);
  const tx = el('text', { x: X(2016) - 4, y: r.cy + 5, fill: COL[id], 'font-family': 'Familjen Grotesk, sans-serif', 'font-weight': 700, 'font-size': 20, 'letter-spacing': '.2em', 'text-anchor': 'end', opacity: 0.9 }, g);
  tx.textContent = NAME[id].toUpperCase();
}

/* year stamps along the river */
for (let y = 2016; y <= 2026; y++) {
  const x = X(y + 0.5), yy = Yc(y + 0.5);
  const t = el('text', { x, y: yy + 62, 'text-anchor': 'middle', 'font-family': 'Familjen Grotesk, sans-serif', 'font-weight': 700, 'font-size': 150, fill: 'none', stroke: 'var(--chrome)', 'stroke-opacity': 0.13, 'stroke-width': 2 }, gYears);
  t.textContent = y;
  el('line', { x1: X(y), x2: X(y), y1: Yc(y) - 330, y2: Yc(y) + 330, stroke: 'var(--chrome)', 'stroke-opacity': 0.08, 'stroke-dasharray': '3 9' }, gYears);
}
{ const t = el('text', { x: X(2026.5), y: Yc(2026.5) - 300, 'text-anchor': 'middle', 'font-family': 'Familjen Grotesk, sans-serif', 'font-weight': 700, 'font-size': 15, 'letter-spacing': '.2em', fill: 'var(--chrome)', opacity: 0.6 }, gYears); t.textContent = 'DEC 2026 — NOW'; }

/* ---------- threads ---------- */
const nodeAt = {}; // nodeAt[d][year]
const threadSegs = {};
for (const d of ORDER) {
  nodeAt[d] = {}; const rt = EXAMPLE.ratings[d] || {}; const g = el('g', { 'data-d': d }, gThreads); threadSegs[d] = g;
  const pts = [];
  for (let y = 2016; y <= 2025; y++) {
    const t = y + 0.5; const p = { x: X(t), y: lane(d, t), y0: y, r: rt[y] };
    nodeAt[d][y] = p;
    const first = Math.min.apply(null, Object.keys(rt).map(Number));
    if (y >= first) pts.push(p);
  }
  const tail = { x: X(2026.45), y: lane(d, 2026.45), y0: 2026, r: undefined, tail: true }; pts.push(tail);
  const S = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = S(i), b = S(i + 1), p0 = S(i - 1), p3 = S(i + 2);
    const c1 = [a.x + (b.x - p0.x) / 6, a.y + (b.y - p0.y) / 6], c2 = [b.x - (p3.x - a.x) / 6, b.y - (p3.y - a.y) / 6];
    const dd = 'M' + a.x + ' ' + a.y + 'C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ',' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ',' + b.x + ' ' + b.y;
    const ia = a.r ? a.r[0] : null, ib = b.r ? b.r[0] : null;
    let w, dash = null, op = 1;
    if (ia === null || ib === null) { w = 2; dash = '2 9'; op = 0.75; }
    else if (ia === 0 || ib === 0) { w = 2; dash = '5 11'; op = 0.8; }
    else w = 2.4 + Math.min(ia, ib) * 2.6;
    const at = { stroke: COL[d], 'stroke-width': w, d: dd, opacity: op };
    if (dash) at['stroke-dasharray'] = dash;
    el('path', at, g);
    if (!dash) el('path', { d: dd, stroke: '#fff', 'stroke-opacity': 0.38, 'stroke-width': Math.max(1, w * 0.35), 'stroke-dasharray': '1.5 ' + (w * 1.6).toFixed(1) }, g);
    for (let u = 0; u < 1; u += 1 / 14) {
      const m = 1 - u; samples.push({ d, x: m * m * m * a.x + 3 * m * m * u * c1[0] + 3 * m * u * u * c2[0] + u * u * u * b.x, y: m * m * m * a.y + 3 * m * m * u * c1[1] + 3 * m * u * u * c2[1] + u * u * u * b.y });
    }
    // cut mark where a thread with life goes to zero
    if (ia > 0 && ib === 0) {
      const mx = (a.x + b.x) / 2 - 20, my = (a.y + b.y) / 2;
      const sc = el('text', { x: mx, y: my + 8, 'font-size': 26, fill: 'var(--chrome)', 'text-anchor': 'middle', 'font-family': 'sans-serif', transform: 'rotate(-18 ' + mx + ' ' + my + ')' }, g);
      sc.textContent = '✂';
      el('title', {}, sc).textContent = NAME[d] + ' thread, cut: no input in ' + b.y0;
    }
  }
  // nodes
  pts.forEach((p) => {
    if (p.tail) { el('circle', { cx: p.x, cy: p.y, r: 5, fill: 'none', stroke: COL[d], 'stroke-width': 2, 'stroke-dasharray': '2 3' }, g); return; }
    if (!p.r) { el('circle', { cx: p.x, cy: p.y, r: 3, fill: COL[d], opacity: 0.5 }, g); return; }
    const pl = p.r[1];
    for (let k = pl; k >= 1; k--) el('circle', { cx: p.x, cy: p.y, r: 6 + k * 4.5, fill: 'none', stroke: COL[d], 'stroke-opacity': 0.55, 'stroke-width': 1.4 }, g);
    el('circle', { cx: p.x, cy: p.y, r: 6.5, fill: COL[d], stroke: 'var(--felt)', 'stroke-width': 2 }, g);
  });
}

/* ---------- notes ---------- */
function addNote(o) {
  const n = Object.assign({ x: 0, y: 0, r: (hash(o.id) - 0.5) * 6, doms: [], w: 170, h: 100, open: false, layer: '' }, o);
  n.root = document.createElement('div'); n.root.className = 'note ' + n.type + (n.drift ? ' drift' : '');
  n.root.dataset.id = n.id;
  n.root.innerHTML = '<div class="tilt" style="--r:' + n.r.toFixed(2) + 'deg"><div class="float" style="--d:' + (6 + hash(n.id + 'd') * 5).toFixed(1) + 's;--dl:-' + (hash(n.id + 'l') * 6).toFixed(1) + 's"><div class="flip" tabindex="0" role="button" aria-label="' + esc(n.label || n.id) + ', tap to turn over">' + n.html + '</div></div></div>';
  n.flip = n.root.querySelector('.flip');
  if (n.color) n.root.style.setProperty('--c', n.color);
  if (n.paper) n.root.style.setProperty('--p', n.paper);
  if (n.tape) n.root.style.setProperty('--tape', n.tape);
  cardsEl.appendChild(n.root); notes.push(n); byId[n.id] = n; place(n);
  return n;
}
function place(n) { n.root.style.transform = 'translate(' + n.x.toFixed(1) + 'px,' + n.y.toFixed(1) + 'px)'; }
function backBtn() { return '<button class="x" data-close aria-label="Turn back">×</button>'; }
function links(arr) { return (arr || []).filter((u) => /^https:\/\//.test(u)).slice(0, 5).map((u) => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https:\/\/(www\.)?/, '').slice(0, 54)) + '</a>').join(''); }
function betBack(b, extra) {
  return '<div class="face back">' + backBtn() + '<h3>' + esc(b.title) + '</h3><p style="font-family:var(--ui);font-size:10.5px;color:var(--ink2)">' + esc(openTxt(b.open)) + ' &middot; confidence ' + esc(b.confidence || '?') + '</p>' + (extra || '') +
    '<h4>Cost</h4><p>' + esc(b.cost) + '</p><h4>Knowable then</h4><p>' + esc(b.evidenceThen) + '</p><h4>Base rate</h4><p>' + esc(b.baseRate) + '</p><h4>Who it suits</h4><p>' + esc(b.who) + '</p><h4>Sources</h4>' + links(b.sources) + '</div>';
}

/* entries */
const SIDE = { writing: -1, markets: -1, athletics: 1, music: 1 }, SHIFT = { writing: -60, markets: 60, athletics: -60, music: 60 };
EXAMPLE.entries.forEach((e) => {
  const nd = nodeAt[e.domain][e.year] || { x: X(e.year + 0.5), y: lane(e.domain, e.year + 0.5) };
  const rt = (EXAMPLE.ratings[e.domain] || {})[e.year];
  const dom = domById[e.domain];
  const sig = nearestSignal(e.year + 0.5);
  const rel = (dom.bets || []).concat(CROSS.filter((c) => c.domains.indexOf(e.domain) >= 0)).filter((b) => b.open[0] <= e.year + 0.5 && b.open[1] > e.year).sort((a, b) => hash(a.id + e.id) - hash(b.id + e.id))[0];
  const bars = rt ? '<h4>That year, as you rated it</h4><p>input</p><div class="bar" style="--c:' + COL[e.domain] + '"><i style="width:' + (rt[0] / 3 * 100) + '%"></i></div><p>place</p><div class="bar" style="--c:' + COL[e.domain] + '"><i style="width:' + (rt[1] / 3 * 100) + '%"></i></div>' : '<h4>That year</h4><p>not rated</p>';
  const back = '<div class="face back">' + backBtn() + '<h3>' + esc(NAME[e.domain]) + ' ' + e.year + ': ' + esc(e.text) + '</h3><p style="font-family:var(--ui);font-size:10.5px;color:var(--ink2)">' + esc(e.kind) + ' &middot; ' + (e.sure === 'sure' ? 'sure of this' : 'rough memory') + '</p>' + bars +
    '<h4>Cost</h4><p>' + esc((dom.costs || []).slice(0, 2).join('. ')) + '</p><h4>Knowable then</h4><p>AI heat ' + Math.round(heat('ai', e.year + 0.5) * 100) + '%, crypto ' + Math.round(heat('crypto', e.year + 0.5) * 100) + '% of their peaks.' + (sig ? ' ' + esc(sig.text) : '') + '</p>' +
    (rel ? '<h4>A bet open then</h4><p><b>' + esc(rel.title) + '.</b> ' + esc(rel.baseRate) + '</p><h4>Sources</h4>' + links(rel.sources) : '') + '</div>';
  const side = SIDE[e.domain];
  addNote({
    id: e.id, type: 'entry', doms: [e.domain], label: e.text, color: COL[e.domain], paper: PAP[e.domain], node: nd, ent: e,
    ax: nd.x + SHIFT[e.domain], ay: nd.y + side * 135, x: nd.x + SHIFT[e.domain], y: nd.y + side * 135, pinned: true,
    html: '<div class="face front"><i class="pin"></i><div class="meta"><span>' + esc(NAME[e.domain]) + '</span><span>' + e.year + '</span></div><div class="txt">' + esc(e.text) + '</div><div style="margin-top:auto"><span class="kind">' + esc(e.kind.toUpperCase()) + (e.sure === 'rough' ? ' ?' : '') + '</span></div></div>' + back
  });
});
function nearestSignal(t) { let best = null, bd = 9; SHARED.forEach((s) => (s.signals || []).forEach((g) => { const dd = Math.abs(g.t - t); if (dd < bd) { bd = dd; best = g; } })); return bd < 0.8 ? best : null; }

/* signals on the tides */
SHARED.forEach((s) => (s.signals || []).forEach((g, i) => {
  const r = RIB[s.id]; if (!r || g.t > 2026.9) return;
  const m = g.text.match(/^([^:]{3,22}):\s*(.*)$/s);
  const head = m ? m[1] : yr(g.t), body = m ? m[2] : g.text;
  addNote({
    id: 'sig-' + s.id + i, type: 'sig', doms: [], layer: 'tides', color: COL[s.id], x: X(g.t), y: r.cy, w: 26, h: 26, r: 0, pinned: true, label: head,
    html: '<div class="face front"></div><div class="face back"><h3 style="font-size:11px;color:' + COL[s.id] + ';filter:none;color:var(--ink)">' + esc(NAME[s.id]) + ' &middot; ' + esc(head) + '</h3><p>' + esc(body.slice(0, 190)) + '</p></div>'
  });
}));

/* notice cards + torn omissions */
const noticeLayout = { ai: { y: 360 }, crypto: { y: 1665 } };
Object.keys(EXAMPLE.notice).forEach((id) => {
  const nt = EXAMPLE.notice[id]; const s = shById[id]; if (!s) return;
  const nx = X(nt.t), ny = noticeLayout[id].y;
  const dots = '<div class="dots">' + [0, 1, 2, 3].map((k) => '<i class="' + (k <= nt.depth - 0 && k > 0 ? 'on' : '') + '"></i>').join('') + '</div>';
  const h0 = heat(id, nt.t), h1 = heat(id, 2026.8);
  addNote({
    id: 'notice-' + id, type: 'notice', doms: [], layer: 'bets', color: COL[id], x: nx, y: ny, ax: nx, ay: ny, pinned: true, label: 'You noticed ' + NAME[id],
    html: '<div class="face front"><div class="meta"><span>You noticed ' + esc(NAME[id]) + '</span><span>' + nt.t.toFixed(1) + '</span></div><div class="txt" style="font-size:13.5px">' + esc(nt.note) + '</div>' + dots + '</div>' +
      '<div class="face back">' + backBtn() + '<h3>Noticed ' + esc(NAME[id]) + ', depth ' + nt.depth + ' of 3</h3><p>0 heard of it, 1 read about it, 2 tried it, 3 went deep.</p><h4>What you did</h4><p>' + esc(nt.note) + '</p><h4>Heat then and now</h4><p>' + Math.round(h0 * 100) + '% of its peak then, ' + Math.round(h1 * 100) + '% now.</p><div class="bar" style="--c:' + COL[id] + '"><i style="width:' + h0 * 100 + '%"></i></div><div class="bar" style="--c:' + COL[id] + '"><i style="width:' + h1 * 100 + '%"></i></div><h4>Sources</h4>' + links(s.sources) + '</div>'
  });
  // omissions: shared bets open at that moment that were not taken
  const skip = { 'crypto-hold-btc-2016': 1 };
  const miss = (s.bets || []).filter((b) => b.open[0] <= nt.t && b.open[1] > nt.t && !skip[b.id]);
  miss.forEach((b, i) => {
    const sgn = id === 'ai' ? 1 : -1;
    const ax = nx + (i - (miss.length - 1) / 2) * 190, ay = ny + sgn * (150 + (i % 2) * 72);
    addNote({
      id: 'torn-' + b.id, type: 'torn', bet: b, doms: [], layer: 'bets', color: COL[id], x: ax, y: ay, ax, ay, from: 'notice-' + id, drift: true, label: b.title + ', not done',
      html: '<div class="face front"><div class="meta"><span>' + esc(NAME[id]) + '</span><span>noticed ' + nt.t.toFixed(1) + '</span></div><div class="ttl">' + esc(b.title) + '</div><div class="stamp">not done</div></div>' +
        betBack(b, '<h4>What was there</h4><p>You had noticed it (depth ' + nt.depth + ') and this bet was open. No entry shows you took it. Pull the card onto a thread to see where it leads.</p>')
    });
  });
});

/* drifting domain bets + crossings */
function driftAnchor(b, top, idx) {
  const hi = Math.min(b.open[1], 2026.8), lo = Math.max(b.open[0], 2016.4);
  const t = lo + (Math.max(hi, lo + 0.1) - lo) * (0.15 + 0.7 * hash(b.id + 't'));
  const x = X(t) + (hash(b.id + 'x') - 0.5) * 90;
  const y = Yc(t) + (top ? -1 : 1) * (430 + hash(b.id + 'y') * 150);
  return { x, y, t };
}
const allBets = [];
DOMS.forEach((d) => (d.bets || []).forEach((b) => allBets.push({ b, doms: [d.id], cross: false })));
CROSS.forEach((c) => allBets.push({ b: c, doms: c.domains.slice(), shared: c.shared || [], cross: true }));
allBets.forEach((o) => {
  const b = o.b; const first = o.doms[0];
  const top = SIDE[first] < 0;
  const a = driftAnchor(b, top);
  const col = COL[first];
  const tape = o.doms.length > 1 ? 'linear-gradient(90deg,' + o.doms.map((d, i) => COL[d] + ' ' + (i * 100 / o.doms.length) + '% ' + ((i + 1) * 100 / o.doms.length) + '%').join(',') + ')' : col;
  addNote({
    id: 'bet-' + b.id, type: 'bet', bet: b, doms: o.doms, layer: 'bets', color: col, tape, x: a.x, y: a.y, ax: a.x, ay: a.y, drift: true, label: b.title, cross: o.cross, label2: o.doms.join(' + '),
    html: '<div class="face front"><div class="ttl">' + esc(b.title) + '</div><div class="sub">' + (o.cross ? o.doms.map((d) => esc(NAME[d])).join(' + ') : esc(NAME[first])) + ' &middot; ' + esc(openTxt(b.open)) + '</div></div>' + betBack(b)
  });
});

/* ---------- knots: where fields rose together and a crossing bet joins them ---------- */
const knotInfo = []; // {year, doms, id}
CROSS.forEach((c) => {
  if (c.domains.length < 2) return;
  let best = null;
  for (let y = Math.max(2016, Math.floor(c.open[0])); y <= Math.min(2025, Math.floor(Math.min(c.open[1], 2026))); y++) {
    const ins = c.domains.map((d) => { const r = (EXAMPLE.ratings[d] || {})[y]; return r ? r[0] : -1; });
    const mn = Math.min.apply(null, ins); if (mn < 2) continue;
    const sc = mn * 10 + ins.reduce((a, b) => a + b, 0);
    if (!best || sc > best.sc) best = { y, sc };
  }
  if (best) knotInfo.push({ year: best.y, doms: c.domains, id: c.id, sc: best.sc });
});
knotInfo.forEach((k) => {
  const ds = k.doms.slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const t = k.year + 0.5, x = X(t);
  for (let i = 0; i < ds.length - 1; i++) {
    const y1 = lane(ds[i], t), y2 = lane(ds[i + 1], t), c1 = COL[ds[i]], c2 = COL[ds[i + 1]];
    const mid = (y1 + y2) / 2, hw = 62;
    const g = el('g', { 'data-d': ds[i] + ',' + ds[i + 1], 'data-knot': k.id }, gKnots);
    [[c1, 0], [c2, 1]].forEach(([c, s]) => {
      const a = s ? y2 : y1, b = s ? y1 : y2;
      el('path', { d: 'M' + (x - hw) + ' ' + a + 'C' + (x - hw / 3) + ' ' + a + ',' + (x - hw / 3) + ' ' + b + ',' + x + ' ' + b + 'S' + (x + hw * 0.6) + ' ' + a + ',' + (x + hw) + ' ' + a, stroke: c, 'stroke-width': 5, opacity: 0.95 }, g);
    });
    el('circle', { cx: x, cy: mid, r: 9, fill: 'var(--paper)', stroke: c1, 'stroke-width': 3 }, g);
    el('circle', { cx: x, cy: mid, r: 4, fill: c2 }, g);
  }
});
// tie each knotted crossing to its knot
knotInfo.forEach((k) => { const n = byId['bet-' + k.id]; if (n) { n.knot = k; n.root.classList.add('knotted'); } });

/* ---------- relax (spread cards out so nothing hides anything) ---------- */
function relax() {
  const list = notes.filter((n) => n.type !== 'sig' && n.type !== 'out');
  const sz = (n) => (n.type === 'bet' ? [166, 94] : n.type === 'torn' ? [166, 100] : n.type === 'notice' ? [208, 112] : [184, 120]);
  for (let it = 0; it < 400; it++) {
    for (const n of list) { const sp = n.pinned ? 0.18 : 0.012; n.x += (n.ax - n.x) * sp * (n.pinned ? 1 : 0.5); n.y += (n.ay - n.y) * sp * (n.pinned ? 1 : 0.9); }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j]; const sa = sz(a), sb = sz(b);
      const dx = b.x - a.x, dy = b.y - a.y, ox = (sa[0] + sb[0]) / 2 + 12 - Math.abs(dx), oy = (sa[1] + sb[1]) / 2 + 12 - Math.abs(dy);
      if (ox > 0 && oy > 0) {
        const wa = a.pinned ? 0.15 : 1, wb = b.pinned ? 0.15 : 1, tot = wa + wb;
        if (oy < ox) { const m = oy * 0.5 * (dy >= 0 ? 1 : -1); a.y -= m * wa / tot * 2; b.y += m * wb / tot * 2; }
        else { const m = ox * 0.5 * (dx >= 0 ? 1 : -1); a.x -= m * wa / tot * 2; b.x += m * wb / tot * 2; }
      }
    }
  }
  notes.forEach((n) => { if (n.type !== 'sig') { n.x = clamp(n.x, 100, W - 100); n.y = clamp(n.y, 330, H - 330); } place(n); });
}
relax();

/* ---------- live strings ---------- */
function curve(x1, y1, x2, y2, sag) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag; return 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1); }
function drawLive() {
  live.textContent = '';
  notes.forEach((n) => {
    if (n.root.classList.contains('hidden')) return;
    if (n.type === 'entry') {
      el('path', { d: curve(n.node.x, n.node.y, n.x, n.y, 10), stroke: n.color, 'stroke-width': 1.6, opacity: 0.85 }, live);
    } else if (n.type === 'torn') {
      const a = byId[n.from]; if (!a) return;
      el('path', { d: curve(a.x, a.y, n.x, n.y - 40, 14), stroke: n.color, 'stroke-width': 1.8, 'stroke-dasharray': '6 6', opacity: 0.8 }, live);
    } else if (n.type === 'bet' && n.knot) {
      const k = n.knot, ds = k.doms.slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
      const kx = X(k.year + 0.5), ky = (lane(ds[0], k.year + 0.5) + lane(ds[ds.length - 1], k.year + 0.5)) / 2;
      const g = el('g', {}, live);
      el('path', { d: curve(kx, ky, n.x, n.y, 16), stroke: COL[ds[0]], 'stroke-width': 2, 'stroke-dasharray': '3 7', opacity: 0.9 }, g);
      el('path', { d: curve(kx, ky, n.x, n.y, 16), stroke: COL[ds[ds.length - 1]], 'stroke-width': 2, 'stroke-dasharray': '3 7', 'stroke-dashoffset': 5, opacity: 0.9 }, g);
    }
  });
  Object.keys(branches).forEach((id) => {
    const br = branches[id]; const h = byId[id];
    br.outs.forEach((o, i) => {
      const lvl = ['high', 'typical', 'low'][i];
      el('path', { d: 'M' + (h.x + 80) + ' ' + h.y + 'C' + (h.x + 150) + ' ' + h.y + ',' + (o.x - 160) + ' ' + o.y + ',' + (o.x - 96) + ' ' + o.y, stroke: h.color, 'stroke-width': lvl === 'typical' ? 3.2 : 2.2, 'stroke-dasharray': lvl === 'low' ? '2 8' : lvl === 'typical' ? 'none' : '9 6', opacity: 0.95 }, live);
    });
    el('circle', { cx: h.x, cy: h.y, r: 70, stroke: h.color, 'stroke-width': 2, opacity: 0.35, 'stroke-dasharray': '3 6' }, live);
  });
  if (snap) { el('circle', { cx: snap.x, cy: snap.y, r: 26, stroke: 'var(--chrome)', 'stroke-width': 3, opacity: 0.9, 'stroke-dasharray': '4 5' }, live); el('circle', { cx: snap.x, cy: snap.y, r: 8, fill: 'var(--chrome)', opacity: 0.9 }, live); }
}

/* ---------- branches ---------- */
function nearestThread(x, y, rad) {
  let best = null, bd = rad * rad;
  for (const s of samples) { if (!vis[s.d]) continue; const dd = (s.x - x) * (s.x - x) + (s.y - y) * (s.y - y); if (dd < bd) { bd = dd; best = s; } }
  return best;
}
function openBranch(n, pt) {
  closeBranch(n.id);
  const o = n.bet.outcomes || {}; const t = TX(pt.x);
  n.x = pt.x; n.y = pt.y; place(n);
  const defs = [['high', -165], ['typical', 0], ['low', 165]];
  const outs = defs.map(([lvl, dy], i) => {
    const ox = pt.x + 300 + (lvl === 'typical' ? 40 : 0), oy = pt.y + dy;
    const c = addNote({ id: 'out-' + n.id + '-' + lvl, type: 'out', doms: n.doms, layer: 'bets', color: n.color, x: ox, y: oy, r: (i - 1) * 2.2, label: lvl + ' outcome', noflip: true,
      html: '<div class="face front"><div class="lvl"><b></b>' + lvl + '</div><div class="txt">' + esc(o[lvl] || '') + '</div></div>' });
    c.root.classList.add('noflip'); c.root.style.zIndex = 5; return c;
  });
  const st = n.root.querySelector('.stamp'); if (st) st.textContent = 'what if';
  branches[n.id] = { outs, t };
  n.root.classList.remove('drift');
}
function closeBranch(id) {
  const br = branches[id]; if (!br) return;
  br.outs.forEach((o) => { o.root.remove(); const i = notes.indexOf(o); if (i >= 0) notes.splice(i, 1); delete byId[o.id]; });
  delete branches[id];
  const n = byId[id]; if (n) { const st = n.root.querySelector('.stamp'); if (st) st.textContent = 'not done'; if (n.drift !== false && (n.type === 'bet' || n.type === 'torn')) n.root.classList.add('drift'); }
}
function moveBranch(n) { const br = branches[n.id]; if (!br) return; const d = [-165, 0, 165]; br.outs.forEach((o, i) => { o.x = n.x + 300 + (i === 1 ? 40 : 0); o.y = n.y + d[i]; place(o); }); }

/* ---------- open / close cards ---------- */
let openNote = null;
function setOpen(n, on) {
  if (!n || n.noflip) return;
  n.open = on; n.root.classList.toggle('open', on);
  if (on) { if (openNote && openNote !== n) setOpen(openNote, false); openNote = n; n.root.style.zIndex = 99998; const k = Math.max(V.k, 0.95); const cw = view.clientWidth, ch = view.clientHeight; animateTo(cw / 2 - n.x * k, ch / 2 - n.y * k, k); setTimeout(() => { const b = n.root.querySelector('.back'); if (b) b.scrollTop = 0; }, 0); }
  else { if (openNote === n) openNote = null; n.root.style.zIndex = ''; }
}

/* ---------- view ---------- */
function apply() {
  world.style.transform = 'translate(' + V.x.toFixed(1) + 'px,' + V.y.toFixed(1) + 'px) scale(' + V.k.toFixed(4) + ')';
  const cx = (view.clientWidth / 2 - V.x) / V.k;
  $('#whenY').textContent = clamp(Math.floor(TX(cx)), 2016, 2026);
}
let anim = 0;
function animateTo(x, y, k) {
  cancelAnimationFrame(anim);
  if (reduce) { V.x = x; V.y = y; V.k = k; apply(); return; }
  const s = { x: V.x, y: V.y, k: V.k }, t0 = performance.now(), D = 520;
  const step = (now) => { let u = Math.min(1, (now - t0) / D); u = 1 - Math.pow(1 - u, 3); V.x = s.x + (x - s.x) * u; V.y = s.y + (y - s.y) * u; V.k = s.k + (k - s.k) * u; apply(); if (u < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
}
function zoomAt(px, py, f) { const k = clamp(V.k * f, 0.16, 2.4); const wx = (px - V.x) / V.k, wy = (py - V.y) / V.k; V.k = k; V.x = px - wx * k; V.y = py - wy * k; apply(); }
function fit() { const cw = view.clientWidth, ch = view.clientHeight; const k = Math.min(cw / W, ch / H) * 0.96; animateTo((cw - W * k) / 2, (ch - H * k) / 2, k); }
function focusOn(wx, wy, k) { animateTo(view.clientWidth / 2 - wx * k, view.clientHeight / 2 - wy * k, k); }

/* ---------- pointer handling ---------- */
const ptrs = new Map(); let mode = null, drag = null, pinch = null, moved = false, hinted = false;
function hint() { if (hinted) return; hinted = true; $('#hint').classList.add('gone'); }
view.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.back') && openNote) { if (e.target.closest('[data-close]')) return; if (e.target.closest('a')) return; return; }
  hint(); cancelAnimationFrame(anim);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { mode = 'pinch'; drag = null; const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: V.k }; return; }
  if (ptrs.size > 2) return;
  const noteEl = e.target.closest('.note');
  moved = false;
  if (noteEl && !noteEl.classList.contains('open')) {
    const n = byId[noteEl.dataset.id];
    if (n && n.type !== 'sig' && !n.noflip || (n && n.type === 'out')) { mode = 'card'; drag = { n, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y }; }
    else { mode = 'tap'; drag = { n, sx: e.clientX, sy: e.clientY, vx: V.x, vy: V.y }; }
  } else if (noteEl) { mode = null; return; }
  else { mode = 'pan'; drag = { sx: e.clientX, sy: e.clientY, vx: V.x, vy: V.y }; view.classList.add('grabbing'); }
  try { view.setPointerCapture(e.pointerId); } catch (_) {}
});
view.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (mode === 'pinch' && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const r = view.getBoundingClientRect(); const target = clamp(pinch.k * d / pinch.d, 0.16, 2.4); zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, target / V.k); return; }
  if (!drag) return;
  const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (!moved && Math.hypot(dx, dy) > 6) { moved = true; if (mode === 'card') { drag.n.root.classList.add('dragging'); closeBranch(drag.n.id); drag.n.drag = true; } }
  if (!moved) return;
  if (mode === 'pan' || mode === 'tap') { V.x = drag.vx + dx; V.y = drag.vy + dy; apply(); }
  else if (mode === 'card') {
    const n = drag.n; n.x = drag.ox + dx / V.k; n.y = drag.oy + dy / V.k; place(n);
    snap = (n.type === 'bet' || n.type === 'torn') ? nearestThread(n.x, n.y, 70) : null;
    drawLive();
  }
});
function endPtr(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (mode === 'pinch') { if (ptrs.size < 2) { mode = null; drag = null; } return; }
  view.classList.remove('grabbing');
  if (drag && mode === 'card') {
    const n = drag.n; n.root.classList.remove('dragging');
    if (!moved) { setOpen(n, true); }
    else if (e.type !== 'pointercancel') {
      const pt = (n.type === 'bet' || n.type === 'torn') ? nearestThread(n.x, n.y, 70) : null;
      if (pt) openBranch(n, pt);
      n.ax = n.x; n.ay = n.y; snap = null; drawLive();
    }
  } else if (drag && mode === 'tap' && !moved && drag.n) { setOpen(drag.n, !drag.n.open); }
  mode = null; drag = null;
}
view.addEventListener('pointerup', endPtr); view.addEventListener('pointercancel', endPtr);
view.addEventListener('click', (e) => { const c = e.target.closest('[data-close]'); if (c) { const n = byId[c.closest('.note').dataset.id]; setOpen(n, false); } });
view.addEventListener('wheel', (e) => {
  const b = e.target.closest('.back'); if (b && b.scrollHeight > b.clientHeight + 2) return;
  e.preventDefault(); hint(); cancelAnimationFrame(anim);
  const r = view.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)));
}, { passive: false });
view.addEventListener('keydown', (e) => {
  const k = e.key, st = 80;
  if (e.target.classList && e.target.classList.contains('flip') && (k === 'Enter' || k === ' ')) { e.preventDefault(); const n = byId[e.target.closest('.note').dataset.id]; setOpen(n, !n.open); return; }
  if (k === 'Escape' && openNote) { setOpen(openNote, false); return; }
  if (e.target !== view) return;
  if (k === 'ArrowLeft') V.x += st; else if (k === 'ArrowRight') V.x -= st; else if (k === 'ArrowUp') V.y += st; else if (k === 'ArrowDown') V.y -= st;
  else if (k === '+' || k === '=') zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1.2); else if (k === '-') zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1 / 1.2); else return;
  e.preventDefault(); apply();
});
$('#zin').onclick = () => zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1.3);
$('#zout').onclick = () => zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1 / 1.3);
$('#zfit').onclick = fit;

/* ---------- chips ---------- */
const chipsEl = $('#chips');
[['writing', 'Writing'], ['markets', 'Markets'], ['athletics', 'Athletics'], ['music', 'Music'], ['bets', 'Loose bets'], ['tides', 'Tides']].forEach(([id, name]) => {
  const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', 'true'); b.style.setProperty('--c', COL[id] || (id === 'tides' ? 'var(--ai)' : 'var(--paper)'));
  b.innerHTML = '<i></i>' + esc(name);
  b.onclick = () => { vis[id] = !vis[id]; b.setAttribute('aria-pressed', String(vis[id])); filter(); };
  chipsEl.appendChild(b);
});
function filter() {
  notes.forEach((n) => {
    let show = true;
    if (n.layer === 'tides') show = vis.tides;
    else if (n.layer === 'bets') show = vis.bets && (!n.doms.length || n.doms.some((d) => vis[d]));
    else if (n.doms.length) show = n.doms.some((d) => vis[d]);
    n.root.classList.toggle('hidden', !show);
  });
  threadSegs && ORDER.forEach((d) => { threadSegs[d].style.display = vis[d] ? '' : 'none'; });
  gKnots.querySelectorAll('g').forEach((g) => { g.style.display = g.getAttribute('data-d').split(',').every((d) => vis[d]) ? '' : 'none'; });
  gTide.style.display = vis.tides ? '' : 'none';
  drawLive();
}
filter();

/* ---------- start ---------- */
addEventListener('resize', apply);
{ const cw = view.clientWidth, ch = view.clientHeight; const k = cw < 600 ? 0.5 : 0.62; const fx = X(2020.9), fy = 640; V.k = k; V.x = cw / 2 - fx * k; V.y = ch / 2 - fy * k; apply(); }
drawLive();
window.__lookback = { V, notes, byId, branches, openBranch, setOpen, fit, focusOn, knotInfo, apply };
}
