{
const SH = window.LOOKBACK_SHARED || [], DM = window.LOOKBACK_DOMAINS || [], CR = window.LOOKBACK_CROSSINGS || [];

/* ---------- example person (made up) ---------- */
const EXAMPLE = {
  example: true, birthYear: 1998, custom: [],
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
// bets he did something close to (everything else open at the time is an omission)
const DID = {
  e1: ['b-soundcloud'], e3: ['b-montagem'], e6: ['crypto-hold', 'crypto-hold-btc-2016'],
  e7: ['retail-options', 'meme-jan-2021'], e9: ['target-100m'], e10: ['calisthenics-skills'],
  'wave-crypto': ['crypto-hold-btc-2016']
};

/* ---------- constants & helpers ---------- */
const PPY = 320, Y0 = 2016, NOW = 2026.95, RULER = 36;
const yx = y => (y - Y0) * PPY, xy = x => x / PPY + Y0;
const BAND = { ai: -330, crypto: -330, writing: 60, music: 300, markets: 540, athletics: 790, other: 420 };
const FNAME = { writing: 'writing', music: 'music', markets: 'markets', athletics: 'athletics', ai: 'AI', crypto: 'crypto', other: 'other' };
const KIND = { attempt: ['tried it', 'blu'], stop: ['stopped', 'red'], win: ['a win', 'grn'], input: ['put hours in', 'blu'] };
const DEPTH = ['heard of it', 'read about it', 'tried it', 'went deep'];
const KEY = 'lookback-notebook-canvas-v1';
const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);
const vp = $('vp'), world = $('world'), notesEl = $('notes'), tl = $('tl'), tmp = $('tmp'), ruler = $('ruler');
const NS = 'http://www.w3.org/2000/svg';
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const sv = (tag, cls) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); return e; };
const hash = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
const rnd = (s, k) => { let x = hash(s + '|' + k) || 1; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const yrLabel = y => y >= 2027 ? 'now' : String(Math.round(y * 10) / 10).replace(/\.0$/, '');
const when = t => { const f = t - Math.floor(t); return (f > .66 ? 'late ' : f < .33 ? 'early ' : 'mid ') + Math.floor(t); };
const SPROUT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-8"/><path d="M12 13C12 8 8 6 4 6c0 5 3 7 8 7z"/><path d="M12 15c0-4 3-6 8-6 0 5-3 7-8 6z"/></svg>';

/* ---------- model ---------- */
const nodes = new Map(), links = [];
let Z = 10, uid = 0;
let view = { x: 0, y: 0, k: .8 };

function measure(n) { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; }
function setPos(n) { n.el.style.left = n.x + 'px'; n.el.style.top = n.y + 'px'; }
function centre(n) { return [n.x + n.w / 2, n.y + n.h / 2]; }
function front(n) { n.el.style.zIndex = ++Z; }

function makeNode(o) {
  const el = h('div', 'note ' + (o.cls || ''));
  el.dataset.id = o.id;
  el.style.setProperty('--r', (o.r != null ? o.r : (rnd(o.id, 'r') - .5) * 5).toFixed(2) + 'deg');
  el.style.setProperty('--tr', ((rnd(o.id, 't') - .5) * 8).toFixed(1) + 'deg');
  const n = Object.assign({ el, children: [], parent: null, sprouted: false, expanded: false, x: 0, y: 0, w: 200, h: 100 }, o);
  nodes.set(o.id, n);
  if (o.build) o.build(el, n);
  if (o.handles !== false) addHandles(n);
  notesEl.appendChild(el);
  measure(n); front(n);
  return n;
}
function addHandles(n) {
  const el = n.el;
  const sb = h('button', 'sprout'); sb.type = 'button'; sb.setAttribute('aria-expanded', 'false');
  sb.setAttribute('aria-label', 'Sprout the bets that were open at this moment');
  sb.title = 'Sprout: bets open at that moment'; sb.innerHTML = '<span>' + SPROUT_SVG + '</span>';
  sb.addEventListener('click', ev => { ev.stopPropagation(); sprout(n); });
  el.appendChild(sb); n.sproutBtn = sb;
  const pin = h('div', 'pin'); pin.setAttribute('aria-hidden', 'true'); pin.title = 'Drag to another note to tie them'; pin.appendChild(h('i'));
  el.appendChild(pin);
}

/* ---------- threads (hand-drawn) ---------- */
function edgePt(n, tx, ty, pad) {
  const [cx, cy] = centre(n); let dx = tx - cx, dy = ty - cy; if (!dx && !dy) dx = 1;
  const t = Math.min((n.w / 2 + pad) / (Math.abs(dx) || 1e-6), (n.h / 2 + pad) / (Math.abs(dy) || 1e-6));
  return [cx + dx * t, cy + dy * t];
}
function bez(p, t) { const u = 1 - t; return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0], u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]]; }
function curve(p0, p1, seed, bend, jig) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  const sgn = rnd(seed, 's') > .5 ? 1 : -1, wob = len * .05;
  const o1 = sgn * bend * len + (rnd(seed, 'a' + jig) - .5) * wob * 2 + jig, o2 = sgn * bend * len + (rnd(seed, 'b' + jig) - .5) * wob * 2 - jig;
  const c1 = [p0[0] + dx * .33 + nx * o1, p0[1] + dy * .33 + ny * o1], c2 = [p0[0] + dx * .66 + nx * o2, p0[1] + dy * .66 + ny * o2];
  const pts = [p0, c1, c2, p1];
  return { pts, d: 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + 'C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) };
}
const BEND = { seq: .1, field: .22, wave: .12, branch: .08, leaf: .1, user: .14, stub: .12 };

function addLink(a, b, kind, o) {
  o = o || {};
  const l = { id: kind + ':' + a.id + '>' + (b ? b.id : 'x'), a, b, kind, label: o.label, cut: o.cut, field: o.field, chev: o.chev };
  const g = sv('g', 'lk lk-' + kind + (o.field ? ' f-' + o.field : ''));
  l.al = sv('path', 'a'); l.m = sv('path', 'm'); g.appendChild(l.al); g.appendChild(l.m);
  if (kind === 'seq' || o.chev) { l.ch = sv('path', 'chev'); g.appendChild(l.ch); }
  if (o.cut) { l.cx = sv('path', 'cut'); g.appendChild(l.cx); }
  if (kind === 'user') { l.h0 = sv('circle', 'pinhead'); l.h1 = sv('circle', 'pinhead'); g.appendChild(l.h0); g.appendChild(l.h1); }
  if (kind === 'stub') { l.se = sv('circle', 'stubend'); g.appendChild(l.se); }
  if (o.label) { l.tx = sv('text'); l.tx.textContent = o.label; g.appendChild(l.tx); }
  l.g = g; tl.appendChild(g); links.push(l);
  updateLink(l);
  if (o.anim && !RM.matches) growStroke(l.m, o.delay || 0); if (o.anim && !RM.matches) growStroke(l.al, o.delay || 0);
  return l;
}
function growStroke(p, delay) {
  let len = 0; try { len = p.getTotalLength(); } catch (e) { return; }
  if (!len) return;
  p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.getBoundingClientRect();
  p.style.transition = 'stroke-dashoffset .8s ease-out ' + delay + 'ms'; p.style.strokeDashoffset = 0;
  setTimeout(() => { p.style.transition = ''; p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }, 900 + delay);
}
function updateLink(l) {
  const A = l.a, B = l.b, bend = BEND[l.kind] || .1;
  let p0, p1;
  if (l.kind === 'stub') {
    const [cx, cy] = centre(A);
    p0 = edgePt(A, cx + 1000, cy + 40, 8); p1 = [p0[0] + 170, p0[1] + 34];
  } else {
    const cb = centre(B), ca = centre(A);
    p0 = edgePt(A, cb[0], cb[1], 7); p1 = edgePt(B, ca[0], ca[1], 7);
  }
  const big = (l.kind === 'seq' && A.field !== B.field) ? 1.9 : 1;
  const c = curve(p0, p1, l.id, bend * big, 0), c2 = curve([p0[0] + 3, p0[1] - 2], [p1[0] - 2, p1[1] + 3], l.id, bend * big * 1.1, 5);
  l.m.setAttribute('d', c.d); l.al.setAttribute('d', c2.d);
  const mid = bez(c.pts, .5), pm = bez(c.pts, .52), pl = bez(c.pts, .48), tx = pm[0] - pl[0], ty = pm[1] - pl[1], tn = Math.hypot(tx, ty) || 1, ux = tx / tn, uy = ty / tn;
  if (l.ch) {
    const m = bez(c.pts, .55); l.ch.setAttribute('d', 'M' + (m[0] - ux * 12 - uy * 9) + ' ' + (m[1] - uy * 12 + ux * 9) + 'L' + m[0] + ' ' + m[1] + 'L' + (m[0] - ux * 12 + uy * 9) + ' ' + (m[1] - uy * 12 - ux * 9));
  }
  if (l.cx) { const m = bez(c.pts, .78); l.cx.setAttribute('d', 'M' + (m[0] - 11) + ' ' + (m[1] - 11) + 'L' + (m[0] + 11) + ' ' + (m[1] + 11) + 'M' + (m[0] + 11) + ' ' + (m[1] - 11) + 'L' + (m[0] - 11) + ' ' + (m[1] + 11)); }
  if (l.h0) { l.h0.setAttribute('cx', p0[0]); l.h0.setAttribute('cy', p0[1]); l.h0.setAttribute('r', 6); l.h1.setAttribute('cx', p1[0]); l.h1.setAttribute('cy', p1[1]); l.h1.setAttribute('r', 6); }
  if (l.se) { l.se.setAttribute('cx', p1[0] + 9); l.se.setAttribute('cy', p1[1] + 2); l.se.setAttribute('r', 9); }
  if (l.tx) { l.tx.setAttribute('x', mid[0] - 28 - uy * 4); l.tx.setAttribute('y', mid[1] - 10 + ux * 4); if (l.kind === 'stub') { l.tx.setAttribute('x', p1[0] + 24); l.tx.setAttribute('y', p1[1] + 8); } }
}
function redrawLinks(set) { for (const l of links) if (!set || set.has(l.a) || (l.b && set.has(l.b))) updateLink(l); }
function removeLinksOf(n) { for (let i = links.length - 1; i >= 0; i--) if (links[i].a === n || links[i].b === n) { links[i].g.remove(); links.splice(i, 1); } }

/* ---------- seed notes ---------- */
function fieldOf(id) { return DM.find(d => d.id === id); }
const ORDER = EXAMPLE.entries.map((e, i) => Object.assign({ i }, e)).sort((a, b) => a.year - b.year || a.i - b.i);
const entryNodes = {};

function entryBuild(e) {
  return (el, n) => {
    const r = h('div', 'row'); r.appendChild(h('span', 'yr', e.year)); r.appendChild(h('span', '', FNAME[e.domain]));
    const k = KIND[e.kind] || KIND.attempt; el.appendChild(r);
    el.appendChild(h('span', 'tag ' + k[1], k[0]));
    el.appendChild(h('span', 'txt', e.text));
    if (e.sure === 'rough') el.appendChild(h('div', 'meta', 'roughly then'));
  };
}
ORDER.forEach(e => {
  const f = fieldOf(e.domain);
  const n = makeNode({
    id: e.id, type: 'entry', cls: 'f-' + e.domain, field: e.domain, t: e.year + .5, data: e, build: entryBuild(e),
    getBets: () => betsFor(e.domain, e.year + .5, e.id)
  });
  n.x = yx(e.year + .5) - n.w / 2 + (rnd(e.id, 'x') - .5) * 50;
  n.y = BAND[e.domain] + (rnd(e.id, 'y') - .5) * 80 - n.h / 2;
  entryNodes[e.id] = n; setPos(n);
});

function waveBuild(id, name, info) {
  return el => {
    const r = h('div', 'row'); r.appendChild(h('span', 'yr', when(info.t))); r.appendChild(h('span', '', 'a wave, not a field')); el.appendChild(r);
    el.appendChild(h('div', '', name)).style.cssText = 'font-weight:700;font-size:30px;line-height:1';
    const d = h('div', 'depth'); for (let i = 0; i < 3; i++) d.appendChild(h('i', i < info.depth ? 'on' : '')); el.appendChild(d);
    el.appendChild(h('span', 'tag ' + (info.depth > 1 ? 'grn' : 'blu'), DEPTH[info.depth]));
    el.appendChild(h('span', 'txt', info.note));
  };
}
const waveNodes = {};
[['ai', 'AI'], ['crypto', 'Crypto']].forEach(([id, name]) => {
  const info = EXAMPLE.notice[id];
  const n = makeNode({ id: 'wave-' + id, type: 'wave', cls: 'wave wave-' + id, field: id, t: info.t, r: id === 'ai' ? -2 : 1.5, build: waveBuild(id, name, info), getBets: () => betsFor(id, info.t, 'wave-' + id) });
  n.x = yx(info.t) - n.w / 2; n.y = BAND[id] - n.h / 2; setPos(n); waveNodes[id] = n;
});
// hint on the AI note
{
  const hn = h('div', 'hint'); hn.innerHTML = '<svg viewBox="0 0 46 34" aria-hidden="true"><path d="M40 28C26 28 14 20 8 6M8 6l-1 11M8 6l10 4"/></svg>';
  hn.appendChild(document.createTextNode('tap the sprout')); waveNodes.ai.el.appendChild(hn); waveNodes.ai.hint = hn;
  // the sprout sits a little left of centre here, so the hint reads as pointing at it
}

/* margin notes computed from the ratings */
const marginNodes = [];
function ratingIn(dom, y) { const r = EXAMPLE.ratings[dom] && EXAMPLE.ratings[dom][y]; return r ? r[0] : 0; }
{
  const doms = Object.keys(EXAMPLE.ratings), years = []; for (let y = 2016; y <= 2026; y++) years.push(y);
  // years where three or more fields get real hours (input 2+)
  const hot = years.filter(y => doms.filter(d => ratingIn(d, y) >= 2).length >= 3);
  if (hot.length) {
    const y0 = hot[0], y1 = hot[hot.length - 1], set = doms.filter(d => hot.some(y => ratingIn(d, y) >= 2));
    const text = (el) => {
      el.appendChild(h('span', 'tag blu', 'noticed'));
      const p = h('span', 'txt'); const b = h('b', '', y0 + ' and ' + y1 + ': three fields at once'); p.appendChild(b);
      p.appendChild(document.createTextNode(' ' + set.filter(d => hot.every(y => ratingIn(d, y) >= 2) || hot.some(y => ratingIn(d, y) >= 2)).map(d => FNAME[d]).slice(0, 4).join(', ') + ' all getting real hours. Fields that cross all of them:'));
      el.appendChild(p);
    };
    const gset = ['writing', 'markets', 'athletics'];
    const n = makeNode({
      id: 'm-overlap', type: 'margin', cls: 'margin', field: 'margin', r: 1, build: text,
      getBets: () => crossBets(gset, y0, y1 + 1)
    });
    n.x = yx(y1 + .75); n.y = (BAND.markets + BAND.athletics) / 2 - n.h / 2 + 10; setPos(n);
    n.tie = ['e8', 'e10']; marginNodes.push(n);
  }
  // a hand-off: one field loses two points of input the same year another gains two
  for (let y = 2017; y <= 2026; y++) for (const a of doms) for (const b of doms) {
    if (a === b) continue;
    const da = ratingIn(a, y) - ratingIn(a, y - 1), db = ratingIn(b, y) - ratingIn(b, y - 1);
    if (da <= -2 && db >= 2 && !marginNodes.some(m => m.id === 'm-hand')) {
      const n = makeNode({
        id: 'm-hand', type: 'margin', cls: 'margin', field: 'margin', r: -1.5,
        build: el => {
          el.appendChild(h('span', 'tag red', 'noticed'));
          const p = h('span', 'txt'); p.appendChild(h('b', '', (y - 1) + ' to ' + y + ': the hours moved'));
          p.appendChild(document.createTextNode(' ' + FNAME[a] + ' ' + ratingIn(a, y - 1) + ' → ' + ratingIn(a, y) + ', ' + FNAME[b] + ' ' + ratingIn(b, y - 1) + ' → ' + ratingIn(b, y) + ' in the same year. Where the two meet:'));
          el.appendChild(p);
        },
        getBets: () => crossBets([a, b], y - 1, y + 1, true)
      });
      n.x = yx(y + .35); n.y = (BAND[a] + BAND[b]) / 2 - n.h / 2 - 30; setPos(n);
      n.tie = ORDER.filter(e => e.year === y && (e.domain === a || e.domain === b)).map(e => e.id);
      n.tie = n.tie.concat(ORDER.filter(e => e.year === y && e.kind === 'stop').map(e => e.id)); n.tie = [...new Set(n.tie)];
      marginNodes.push(n);
    }
  }
}

/* ---------- bets open at a moment ---------- */
function betsFor(field, t, nodeId) {
  const out = [], did = DID[nodeId] || [];
  const add = (b, cross) => { if (t >= b.open[0] - 1e-4 && t < b.open[1]) out.push({ b, cross, did: did.includes(b.id) }); };
  const d = fieldOf(field), s = SH.find(x => x.id === field);
  if (d) { d.bets.forEach(b => add(b, false)); CR.filter(c => c.domains.includes(field)).forEach(c => add(c, true)); }
  if (s) { s.bets.forEach(b => add(b, false)); CR.filter(c => (c.shared || []).includes(field)).forEach(c => add(c, true)); }
  return out;
}
function crossBets(set, y0, y1, any) {
  return CR.filter(c => c.open[0] < y1 && c.open[1] > y0 && c.domains.length >= 2 &&
    (any ? c.domains.filter(d => set.includes(d)).length >= 2 : c.domains.every(d => set.includes(d))))
    .map(c => ({ b: c, cross: true, did: false }));
}

/* ---------- sequence, field and wave threads ---------- */
{
  for (let i = 0; i < ORDER.length - 1; i++) {
    const a = entryNodes[ORDER[i].id], b = entryNodes[ORDER[i + 1].id];
    addLink(a, b, 'seq', { label: a.field !== b.field ? '→ ' + FNAME[b.field] : '' });
  }
  const byDom = {}; ORDER.forEach(e => (byDom[e.domain] = byDom[e.domain] || []).push(e));
  Object.keys(byDom).forEach(d => {
    const a = byDom[d];
    for (let i = 0; i < a.length - 1; i++) {
      const gap = a[i + 1].year - a[i].year;
      addLink(entryNodes[a[i].id], entryNodes[a[i + 1].id], 'field', { field: d, cut: a[i + 1].kind === 'stop', label: gap >= 3 ? gap + ' yrs between' : '' });
    }
  });
  addLink(waveNodes.crypto, entryNodes.e6, 'wave', { label: 'bought' });
  addLink(waveNodes.ai, null, 'stub', { label: 'read, then nothing' });
  marginNodes.forEach(m => (m.tie || []).forEach(id => entryNodes[id] && addLink(m, entryNodes[id], 'wave')));
}

/* ---------- sprouting ---------- */
function allBoxes(skip) { const r = []; nodes.forEach(n => { if (!skip || !skip.has(n)) r.push([n.x, n.y, n.w, n.h]); }); return r; }
function findSpot(cx, cy, w, h, ang, r0, planned) {
  const boxes = allBoxes().concat(planned), pad = 18, step = Math.PI / 180;
  for (let rr = r0; rr < r0 + 1000; rr += 36) for (const da of [0, 8, -8, 16, -16, 26, -26, 38, -38, 52, -52, 70, -70]) {
    const a = ang + da * step, x = cx + Math.cos(a) * rr - w / 2, y = cy + Math.sin(a) * rr - h / 2;
    if (boxes.every(b => x + w + pad < b[0] || b[0] + b[2] + pad < x || y + h + pad < b[1] || b[1] + b[3] + pad < y)) return [x, y];
  }
  return [cx + Math.cos(ang) * (r0 + 300) - w / 2, cy + Math.sin(ang) * (r0 + 300) - h / 2];
}
let CX = 0, CY = 0;
{ let sx = 0, sy = 0, c = 0; ORDER.forEach(e => { const n = entryNodes[e.id]; sx += n.x + n.w / 2; sy += n.y + n.h / 2; c++; }); CX = sx / c; CY = sy / c; }
function baseAngle(n) {
  if (n.type === 'wave') return -Math.PI / 2;
  if (n.type === 'leaf' || n.type === 'branch') { const p = n.parent; if (p) { const a = centre(p), b = centre(n); return Math.atan2(b[1] - a[1], b[0] - a[0]); } }
  const c = centre(n); let a = Math.atan2(c[1] - CY, c[0] - CX); if (n.type === 'margin') a = Math.atan2(c[1] - CY, c[0] - CX + 1);
  return a;
}
function sprout(n, opt) {
  opt = opt || {};
  if (n.sprouted) { collapse(n); return false; }
  let list = n.getBets ? n.getBets() : [];
  if (opt.omitOnly) list = list.filter(x => !x.did);
  list = list.slice().sort((a, b) => (a.did - b.did)); // omissions first
  if (!list.length) { toast('Nothing on file for that moment'); return false; }
  const cap = opt.cap || 10, shown = list.slice(0, cap);
  n.sprouted = true; n.sproutBtn.setAttribute('aria-expanded', 'true');
  if (waveNodes.ai.hint) waveNodes.ai.hint.classList.add('off');
  const [cx, cy] = centre(n), base = baseAngle(n), cnt = shown.length;
  const span = cnt > 1 ? Math.min(Math.PI * .95, cnt * .5) : 0;
  const planned = [];
  shown.forEach((it, i) => {
    const b = it.b, id = 'b:' + n.id + ':' + b.id;
    const bn = makeNode({
      id, type: 'branch', cls: 'branch' + (it.cross ? ' cross' : '') + (it.did ? ' did' : '') + (RM.matches ? '' : ' grow'), parent: n, field: n.field, data: b, handles: false,
      r: (rnd(id, 'r') - .5) * 6,
      build: (el, node) => {
        el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-expanded', 'false');
        const head = h('div', 'head');
        head.appendChild(h('span', 'tag ' + (it.did ? 'grn' : 'red'), it.did ? 'did something like it' : 'not taken')); head.appendChild(document.createTextNode(' '));
        if (it.cross) head.appendChild(h('span', 'tag pnk', 'fields cross'));
        head.appendChild(h('div', 'ttl', b.title));
        head.appendChild(h('div', 'meta', 'open ' + yrLabel(b.open[0]) + ' to ' + yrLabel(b.open[1]) + ' · tap to see where it led'));
        el.appendChild(head); node.head = head;
        el.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target === el) { ev.preventDefault(); toggleBranch(node); } });
      }
    });
    bn.el.style.visibility = 'hidden';
    const ang = base + (cnt > 1 ? (i / (cnt - 1) - .5) * span : 0);
    const [x, y] = findSpot(cx, cy, bn.w, bn.h, ang, 250 + (i % 2) * 70, planned);
    bn.x = x; bn.y = y; planned.push([x, y, bn.w, bn.h]); setPos(bn);
    bn.el.style.visibility = ''; bn.el.style.animationDelay = (i * (RM.matches ? 0 : 70)) + 'ms';
    n.children.push(bn); addLink(n, bn, 'branch', { anim: true, delay: i * 70 });
  });
  if (!opt.quiet) revealGroup(n);
  return true;
}
function descendants(n, acc) { acc = acc || []; n.children.forEach(c => { acc.push(c); descendants(c, acc); }); return acc; }
function removeNode(n) {
  n.children.slice().forEach(removeNode);
  removeLinksOf(n); n.el.remove(); nodes.delete(n.id);
}
function collapse(n) {
  n.children.slice().forEach(removeNode); n.children = []; n.sprouted = false; n.expanded = false;
  if (n.sproutBtn) n.sproutBtn.setAttribute('aria-expanded', 'false');
}
function srcHost(u) { try { return new URL(u).host.replace(/^www\./, ''); } catch (e) { return u; } }
function toggleBranch(n) {
  const b = n.data;
  if (n.expanded) {
    n.children.slice().forEach(removeNode); n.children = [];
    n.expanded = false; n.el.classList.remove('open'); n.el.setAttribute('aria-expanded', 'false');
    if (n.det) { n.det.remove(); n.det = null; } n.head.querySelector('.meta').textContent = 'open ' + yrLabel(b.open[0]) + ' to ' + yrLabel(b.open[1]) + ' · tap to see where it led';
    measure(n); redrawLinks(new Set([n])); return;
  }
  n.expanded = true; n.el.classList.add('open'); n.el.setAttribute('aria-expanded', 'true'); front(n);
  n.head.querySelector('.meta').textContent = 'open ' + yrLabel(b.open[0]) + ' to ' + yrLabel(b.open[1]) + (b.confidence ? ' · confidence ' + b.confidence : '');
  const det = h('div', 'det');
  const sec = (t, v) => { if (!v) return; det.appendChild(h('h4', '', t)); det.appendChild(h('p', '', v)); };
  sec('Who it suits', b.who); sec('What it cost', b.cost); sec('What was knowable then', b.evidenceThen); sec('Base rate', b.baseRate);
  const src = (b.sources || []).filter(u => typeof u === 'string' && u.indexOf('https://') === 0).slice(0, 4);
  if (src.length) { det.appendChild(h('h4', '', 'Sources')); src.forEach(u => { const a = h('a', '', srcHost(u)); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; det.appendChild(a); }); }
  n.el.appendChild(det); n.det = det; measure(n);
  const oc = b.outcomes || {}, cx = centre(n)[0], cy = centre(n)[1], base = baseAngle(n), planned = [];
  [['low', 'If it went badly'], ['typical', 'Typically'], ['high', 'If it went well']].forEach(([k, lab], i) => {
    if (!oc[k]) return;
    const id = n.id + ':' + k;
    const ln = makeNode({
      id, type: 'leaf', cls: 'leaf ' + k + (RM.matches ? '' : ' grow'), parent: n, field: n.field, handles: false, r: (rnd(id, 'r') - .5) * 5,
      build: el => { el.appendChild(h('span', 'tag ' + (k === 'low' ? 'red' : k === 'high' ? 'grn' : 'blu'), lab)); el.appendChild(h('span', 'txt', oc[k])); }
    });
    ln.el.style.visibility = 'hidden';
    const [x, y] = findSpot(cx, cy, ln.w, ln.h, base + (i - 1) * .75, Math.max(n.w, n.h) / 2 + 120, planned);
    ln.x = x; ln.y = y; planned.push([x, y, ln.w, ln.h]); setPos(ln); ln.el.style.visibility = '';
    ln.el.style.animationDelay = (i * (RM.matches ? 0 : 160)) + 'ms';
    n.children.push(ln); addLink(n, ln, 'leaf', { anim: true, delay: i * 160 });
  });
  redrawLinks(new Set([n])); revealGroup(n);
}
function revealGroup(n) {
  // bring the new growth into view without zooming out past readable
  const ds = [n].concat(descendants(n)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  ds.forEach(d => { x0 = Math.min(x0, d.x); y0 = Math.min(y0, d.y); x1 = Math.max(x1, d.x + d.w); y1 = Math.max(y1, d.y + d.h); });
  const W = vp.clientWidth, H = vp.clientHeight, k = view.k, sx0 = x0 * k + view.x, sx1 = x1 * k + view.x, sy0 = y0 * k + view.y, sy1 = y1 * k + view.y;
  if (sx0 >= 10 && sx1 <= W - 10 && sy0 >= RULER + 10 && sy1 <= H - 70) return;
  fitRect([x0, y0, x1 - x0, y1 - y0], { minK: Math.min(.5, view.k), maxK: Math.max(view.k, .5), pad: 50 });
}

/* ---------- view ---------- */
function applyView() {
  world.style.transform = 'translate(' + view.x.toFixed(2) + 'px,' + view.y.toFixed(2) + 'px) scale(' + view.k.toFixed(4) + ')';
  const ppy = PPY * view.k, q = ppy / 4, hh = 80 * view.k;
  vp.style.setProperty('--gs', ppy + 'px'); vp.style.setProperty('--gx', view.x + 'px');
  vp.style.setProperty('--gq', (q >= 14 ? q : 100000) + 'px');
  vp.style.setProperty('--gh', (hh >= 14 ? hh : 100000) + 'px'); vp.style.setProperty('--gy', view.y + 'px');
  drawRuler();
}
let rq = 0;
function drawRuler() {
  const W = vp.clientWidth, ppy = PPY * view.k;
  const a = Math.floor(xy((0 - view.x) / view.k)) - 1, b = Math.ceil(xy((W - view.x) / view.k)) + 1;
  const step = ppy >= 64 ? 1 : ppy >= 32 ? 2 : ppy >= 13 ? 5 : 10; let s = '';
  for (let y = a; y <= b; y++) {
    const sx = view.x + yx(y) * view.k; if (sx < -80 || sx > W + 80) continue;
    const mj = y % step === 0;
    s += '<div class="t' + (mj ? ' mj' : '') + '" style="left:' + sx.toFixed(1) + 'px"></div>';
    if (mj) s += '<div class="l" style="left:' + sx.toFixed(1) + 'px">' + y + '</div>';
    if (ppy >= 300) for (let m = 1; m < 12; m++) {
      const mx = sx + ppy * m / 12; if (mx < -20 || mx > W + 20) continue;
      s += '<div class="t mn" style="left:' + mx.toFixed(1) + 'px"></div>';
      if (ppy >= 900) s += '<div class="l dim" style="left:' + (mx - 4).toFixed(1) + 'px">' + 'JFMAMJJASOND'[m] + '</div>';
    }
  }
  const nx = view.x + yx(NOW) * view.k; if (nx > -50 && nx < W + 50) s += '<div class="now" style="left:' + nx.toFixed(1) + 'px"><b>now</b></div>';
  ruler.innerHTML = s;
}
function setView(v) { view = v; applyView(); }
let anim = 0;
function animateView(to, ms) {
  cancelAnimationFrame(anim);
  if (RM.matches) { setView(to); return; }
  const from = { x: view.x, y: view.y, k: view.k }, t0 = performance.now(); ms = ms || 450;
  const f = now => {
    const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    // interpolate in log-scale so zoom feels even
    const k = Math.exp(Math.log(from.k) + (Math.log(to.k) - Math.log(from.k)) * e), r = k / from.k;
    view = { k, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }; applyView();
    if (p < 1) anim = requestAnimationFrame(f);
  };
  anim = requestAnimationFrame(f);
}
function fitRect(r, o) {
  o = o || {}; const W = vp.clientWidth, H = vp.clientHeight, pad = o.pad == null ? 60 : o.pad;
  const aw = W - 20, ah = H - RULER - 80;
  let k = Math.min(aw / (r[2] + pad * 2), ah / (r[3] + pad * 2)); k = clamp(k, o.minK || .12, o.maxK || 2.5);
  const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
  animateView({ k, x: W / 2 - cx * k, y: RULER + 4 + ah / 2 - cy * k });
}
function bounds() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  nodes.forEach(n => { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x + n.w); y1 = Math.max(y1, n.y + n.h + 40); });
  return [x0, y0, x1 - x0, y1 - y0];
}
function zoomAt(f, sx, sy, instant) {
  const k = clamp(view.k * f, .12, 2.6), r = k / view.k, to = { k, x: sx - (sx - view.x) * r, y: sy - (sy - view.y) * r };
  if (instant) setView(to); else animateView(to, 260);
}
function toWorld(cx, cy) { return [(cx - view.x) / view.k, (cy - view.y) / view.k]; }

/* ---------- toast ---------- */
let tt = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- user notes & persistence ---------- */
const store = { notes: [], links: [], pos: {} };
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private mode */ }
}
function loadStore() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && Array.isArray(s.notes)) { store.notes = s.notes.slice(0, 200); store.links = Array.isArray(s.links) ? s.links.slice(0, 400) : []; store.pos = s.pos && typeof s.pos === 'object' ? s.pos : {}; } } catch (e) { /* ignore */ }
}
function userBuild(u) {
  return el => {
    const r = h('div', 'row'); r.appendChild(h('span', 'yr', yrLabel(u.year))); r.appendChild(h('span', '', FNAME[u.field] || 'other')); el.appendChild(r);
    el.appendChild(h('span', 'txt', u.text));
  };
}
function makeUser(u, x, y) {
  const n = makeNode({
    id: u.id, type: 'user', cls: 'user' + (['writing', 'music', 'markets', 'athletics'].includes(u.field) ? ' f-' + u.field : ''), field: u.field, t: u.year, data: u, build: userBuild(u),
    getBets: () => (u.field === 'other' ? [] : betsFor(u.field, u.year, u.id))
  });
  n.x = x != null ? x : yx(u.year) - n.w / 2; n.y = y != null ? y : BAND[u.field] - n.h / 2; setPos(n); return n;
}
function refreshUser(n) {
  const u = n.data; n.el.querySelectorAll('.row,.txt').forEach(e => e.remove());
  n.el.className = 'note user' + (['writing', 'music', 'markets', 'athletics'].includes(u.field) ? ' f-' + u.field : '');
  const tmpEl = h('div'); userBuild(u)(tmpEl); while (tmpEl.firstChild) n.el.insertBefore(tmpEl.firstChild, n.sproutBtn);
  measure(n);
}
function persistUser() {
  store.notes = []; nodes.forEach(n => { if (n.type === 'user') store.notes.push({ id: n.id, text: n.data.text, year: n.data.year, field: n.data.field, x: Math.round(n.x), y: Math.round(n.y) }); });
  save();
}
function persistLinks() { store.links = links.filter(l => l.kind === 'user').map(l => [l.a.id, l.b.id]); save(); }
function persistPos() { store.pos = {}; nodes.forEach(n => { if (n.type === 'entry' || n.type === 'wave' || n.type === 'margin') store.pos[n.id] = [Math.round(n.x), Math.round(n.y)]; }); save(); }

loadStore();
Object.keys(store.pos).forEach(id => { const n = nodes.get(id), p = store.pos[id]; if (n && Array.isArray(p) && isFinite(p[0]) && isFinite(p[1])) { n.x = +p[0]; n.y = +p[1]; setPos(n); } });
store.notes.forEach(u => { if (u && typeof u.text === 'string' && isFinite(u.year) && isFinite(u.x) && isFinite(u.y)) { const id = 'u-' + String(u.id).replace(/[^\w-]/g, '').slice(0, 24); makeUser({ id, text: u.text.slice(0, 240), year: +u.year, field: FNAME[u.field] ? u.field : 'other' }, +u.x, +u.y); } });
redrawLinks();
store.links.forEach(p => { const a = nodes.get(p[0]), b = nodes.get(p[1]); if (a && b && a !== b) addLink(a, b, 'user'); });

/* ---------- editor ---------- */
const ed = $('editor'), eText = $('e-text'), eYear = $('e-year'), eField = $('e-field'), eDel = $('e-del');
let editing = null, pending = null;
function nearestField(wy) { let best = 'other', bd = 1e9; ['writing', 'music', 'markets', 'athletics'].forEach(f => { const d = Math.abs(BAND[f] - wy); if (d < bd) { bd = d; best = f; } }); return best; }
function openEditor(wx, wy, node) {
  editing = node || null; pending = { wx, wy };
  if (node) { eText.value = node.data.text; eYear.value = Math.round(node.data.year * 100) / 100; eField.value = node.data.field; }
  else { eText.value = ''; eYear.value = Math.round(xy(wx) * 4) / 4; eField.value = wy < BAND.writing - 200 ? 'ai' : nearestField(wy); }
  eDel.style.display = node ? '' : 'none'; ed.hidden = false; eText.focus();
}
function closeEditor() { ed.hidden = true; editing = null; vp.focus({ preventScroll: true }); }
$('e-cancel').addEventListener('click', closeEditor);
ed.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeEditor(); } });
eDel.addEventListener('click', () => { if (editing) { removeNode(editing); persistUser(); persistLinks(); } closeEditor(); });
ed.addEventListener('submit', e => {
  e.preventDefault();
  const text = eText.value.trim(); if (!text) { eText.focus(); return; }
  let year = parseFloat(eYear.value); if (!isFinite(year)) year = xy(pending.wx); year = clamp(year, 2000, 2035);
  const field = eField.value;
  if (editing) {
    const moved = editing.data.field !== field || Math.abs(editing.data.year - year) > .001;
    Object.assign(editing.data, { text, year, field }); editing.field = field; editing.t = year; refreshUser(editing);
    if (moved) { editing.x = yx(year) - editing.w / 2; if (editing.field !== field || true) editing.y = (field === nearestField(editing.y) ? editing.y : BAND[field] - editing.h / 2); setPos(editing); }
    if (editing.sprouted) collapse(editing);
    redrawLinks(new Set([editing]));
  } else {
    const u = { id: 'u-' + Date.now().toString(36) + (uid++), text, year, field };
    const n = makeUser(u); n.x = yx(year) - n.w / 2; n.y = (field === nearestField(pending.wy) && field !== 'other' && Math.abs(pending.wy - BAND[field]) < 330) ? pending.wy - n.h / 2 : BAND[field] - n.h / 2 + 40;
    setPos(n); front(n);
    if (!RM.matches) { n.el.classList.add('grow'); setTimeout(() => n.el.classList.remove('grow'), 700); }
    toast('Stuck on the board');
  }
  persistUser(); closeEditor();
});

/* ---------- pointer: pan, drag, pinch, connect, double tap ---------- */
const ptrs = new Map();
let mode = null, st = null, lastTap = null;
function pdist() { const p = [...ptrs.values()]; return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
function pmid() { const p = [...ptrs.values()]; return [(p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2]; }
vp.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  if (e.target.closest('.sprout,.det,a')) return;
  cancelAnimationFrame(anim);
  try { vp.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { if (mode === 'drag' && st.n) { st.kids.forEach(o => { }); } mode = 'pinch'; const m = pmid(); st = { d: pdist(), k: view.k, mx: m[0], my: m[1], vx: view.x, vy: view.y }; vp.classList.remove('panning'); return; }
  if (ptrs.size > 2) return;
  const noteEl = e.target.closest('.note'), pin = e.target.closest('.pin');
  const n = noteEl ? nodes.get(noteEl.dataset.id) : null;
  const base = { sx: e.clientX, sy: e.clientY, t: performance.now(), moved: 0 };
  if (n && pin) { mode = 'connect'; st = Object.assign(base, { n }); front(n); }
  else if (n) { mode = 'drag'; front(n); const kids = descendants(n); st = Object.assign(base, { n, ox: n.x, oy: n.y, kids: kids.map(c => [c, c.x, c.y]), set: new Set([n].concat(kids)) }); }
  else { mode = 'pan'; st = Object.assign(base, { vx: view.x, vy: view.y }); vp.classList.add('panning'); }
});
vp.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (mode === 'pinch' && ptrs.size >= 2) {
    const m = pmid(), k = clamp(st.k * pdist() / st.d, .12, 2.6), r = k / st.k;
    view = { k, x: m[0] - (st.mx - st.vx) * r, y: m[1] - (st.my - st.vy) * r }; applyView(); return;
  }
  if (!st) return;
  const dx = e.clientX - st.sx, dy = e.clientY - st.sy; st.moved = Math.max(st.moved, Math.hypot(dx, dy));
  if (mode === 'pan') { view.x = st.vx + dx; view.y = st.vy + dy; if (!rq) rq = requestAnimationFrame(() => { rq = 0; applyView(); }); }
  else if (mode === 'drag' && st.moved > 5) {
    const n = st.n; n.el.classList.add('dragging');
    n.x = st.ox + dx / view.k; n.y = st.oy + dy / view.k; setPos(n);
    st.kids.forEach(([c, x, y]) => { c.x = x + dx / view.k - 0; c.y = y + dy / view.k; setPos(c); });
    redrawLinks(st.set);
  } else if (mode === 'connect' && st.moved > 4) {
    const c = centre(st.n), w = toWorld(e.clientX, e.clientY);
    const cu = curve([c[0], c[1]], w, 'tmp', .1, 0); tmp.setAttribute('d', cu.d);
  }
});
function endPtr(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (mode === 'pinch') { if (ptrs.size === 0) { mode = null; st = null; } return; }
  if (!st) { mode = null; return; }
  const s = st, m = mode; mode = null; st = null; vp.classList.remove('panning'); tmp.setAttribute('d', '');
  if (e.type === 'pointercancel') { if (m === 'drag') s.n.el.classList.remove('dragging'); return; }
  const small = s.moved < 8, now = performance.now();
  if (m === 'drag') {
    s.n.el.classList.remove('dragging');
    if (s.moved > 5) { if (s.n.type === 'user') persistUser(); else if (s.n.type !== 'branch' && s.n.type !== 'leaf') persistPos(); return; }
  }
  if (m === 'connect') {
    const t = document.elementFromPoint(e.clientX, e.clientY), te = t && t.closest ? t.closest('.note') : null, tn = te ? nodes.get(te.dataset.id) : null;
    if (tn && tn !== s.n) {
      if (!links.some(l => l.kind === 'user' && ((l.a === s.n && l.b === tn) || (l.a === tn && l.b === s.n)))) { addLink(s.n, tn, 'user', { anim: true }); persistLinks(); toast('Tied together'); }
    } else if (s.moved > 12) toast('Drop the thread on another note');
    return;
  }
  if (!small || now - s.t > 380) { lastTap = null; return; }
  // a tap
  const tapNote = m === 'drag' ? s.n : null;
  if (tapNote && tapNote.type === 'branch') { toggleBranch(tapNote); lastTap = null; return; }
  if (lastTap && now - lastTap.t < 450 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 34) {
    lastTap = null;
    if (tapNote) { if (tapNote.type === 'user') { const w = toWorld(e.clientX, e.clientY); openEditor(w[0], w[1], tapNote); } return; }
    const w = toWorld(e.clientX, e.clientY); openEditor(w[0], w[1]); return;
  }
  lastTap = { t: now, x: e.clientX, y: e.clientY };
}
vp.addEventListener('pointerup', endPtr); vp.addEventListener('pointercancel', endPtr);
vp.addEventListener('wheel', e => {
  e.preventDefault();
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && !e.ctrlKey) { view.x -= e.deltaX; view.y -= e.deltaY; applyView(); }
  else { cancelAnimationFrame(anim); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0014)), e.clientX, e.clientY, true); }
}, { passive: false });
vp.addEventListener('keydown', e => {
  if (e.target !== vp) return;
  const W = vp.clientWidth, H = vp.clientHeight, s = 80;
  if (e.key === '+' || e.key === '=') zoomAt(1.3, W / 2, H / 2); else if (e.key === '-' || e.key === '_') zoomAt(1 / 1.3, W / 2, H / 2);
  else if (e.key === '0') fitRect(bounds());
  else if (e.key === 'ArrowLeft') animateView({ k: view.k, x: view.x + s, y: view.y }, 120);
  else if (e.key === 'ArrowRight') animateView({ k: view.k, x: view.x - s, y: view.y }, 120);
  else if (e.key === 'ArrowUp') animateView({ k: view.k, x: view.x, y: view.y + s }, 120);
  else if (e.key === 'ArrowDown') animateView({ k: view.k, x: view.x, y: view.y - s }, 120);
  else if (e.key === 'n') { const w = toWorld(W / 2, H / 2); openEditor(w[0], w[1]); e.preventDefault(); }
  else return;
  e.preventDefault();
});

/* ---------- toolbar ---------- */
$('b-add').addEventListener('click', () => { const w = toWorld(vp.clientWidth / 2, vp.clientHeight * .42); openEditor(w[0], w[1]); });
$('b-in').addEventListener('click', () => zoomAt(1.4, vp.clientWidth / 2, vp.clientHeight / 2));
$('b-out').addEventListener('click', () => zoomAt(1 / 1.4, vp.clientWidth / 2, vp.clientHeight / 2));
$('b-fit').addEventListener('click', () => fitRect(bounds()));
$('b-sprout').addEventListener('click', () => {
  const btn = $('b-sprout'), seeds = [...nodes.values()].filter(n => n.type === 'entry' || n.type === 'wave' || n.type === 'margin' || n.type === 'user');
  if (seeds.some(n => n.sprouted)) { seeds.forEach(n => n.sprouted && collapse(n)); btn.setAttribute('aria-pressed', 'false'); return; }
  // grow the biggest gaps first: waves, then fields
  let any = false; seeds.forEach(n => { if (sprout(n, { omitOnly: true, cap: 6, quiet: true })) any = true; });
  if (any) { btn.setAttribute('aria-pressed', 'true'); setTimeout(() => fitRect(bounds(), { minK: .12 }), 60); toast('Everything not taken, grown out'); }
});

/* ---------- start ---------- */
window.addEventListener('resize', applyView);
{
  const W = vp.clientWidth, H = vp.clientHeight, k = W < 600 ? .6 : .72, n = waveNodes.ai, c = centre(n);
  view = { k, x: W / 2 - c[0] * k, y: H * .27 - c[1] * k };
  applyView();
}
}
