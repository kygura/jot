// The Chain view: a list by year until something changes. Then the change comes first, with what it caused nested under it,
// each thing under the one it rests on, and every line it leaves alone folds away.
import { dayNo, today, sayDate } from './lines.js';
import { short, brief, gap } from './shape.js';

const IN = 24, STEP = 13; // px a level is set in, px of sideways drag to a month
export function chain({ box, h, sv, go, phone, addAt, redate, item, shift, begin, drag, drop }) {
  let held = null, skip = false, sel = '', open = new Set(), last = [[], null];
  const again = () => draw(...last), btn = (t, f, x) => h('button', { type: 'button', ...x, onclick: f }, t), many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  function row(l, on, depth) {
    const hit = l.changed || l.state, own = l.by !== 'found' && !l.out, big = l.weight > 2 && !hit, chosen = l.id === (phone() ? sel : on);
    const when = h(own ? 'button' : 'span', { class: 'when', ...(own ? { type: 'button', 'aria-label': sayDate(l.from, l.to) + ', arrow keys or a sideways drag move it' } : {}) }, short(l.from, l.to));
    const why = l.changed ? (l.out ? 'You took this out.' : l.was ? 'You moved it, ' + gap(l.was.from, l.from) + '.' : 'You changed what it says.') : l.why;
    const step = k => () => { redate(l.id, shift(item(l.id), k, 'all', true, 30)); };
    return h('div', { class: ['b', hit ? 'hit' : big ? 'big' : l.by === 'found' ? 'f' : '', l.changed && 'changed', l.out && 'gone', l.state, chosen && 'on'].filter(Boolean).join(' '), 'data-l': l.id, style: depth ? 'margin-left:' + Math.min(depth, 3) * IN + 'px' : null },
      h('div', { class: 'dates' }, when, l.was && !l.out && h('s', null, short(l.was.from, l.was.to)), l.was && !l.out && !l.changed && h('span', null, gap(l.was.from, l.from))),
      btn(phone() && chosen ? l.body : brief(l.body, hit || big ? 120 : 90), () => { if (skip) return; if (phone()) { sel = chosen ? '' : l.id; again(); } else go(l.id); }, { class: 'say', 'aria-expanded': phone() ? String(chosen) : null }),
      hit && why && h('p', { class: 'why' }, why), big && h('p', { class: 'why' }, many(l.weight, 'later line') + (l.weight === 1 ? ' rests' : ' rest') + ' on this'),
      chosen && (own || phone()) && h('div', { class: 'tools' }, own && btn('A month earlier', step(-1)), own && btn('A month later', step(1)), phone() && btn('Open in the text', () => go(l.id))));
  }
  const years = (ls, on, all) => {
    const out = [], by = new Map(); ls.forEach(l => { const y = l.from.slice(0, 4); by.set(y, [...(by.get(y) || []), l]); });
    const keys = all ? Array.from({ length: +today().slice(0, 4) - Math.min(2016, ...[...by.keys()].map(Number)) + 1 }, (_, i, y = Math.min(2016, ...[...by.keys()].map(Number))) => String(y + i)) : [...by.keys()].sort();
    for (const y of keys) out.push(h('section', null, h('h2', null, y, btn('Add', () => addAt(y + '-01-01'), { 'aria-label': 'Add a line in ' + y })), (by.get(y) || []).map(l => row(l, on)))); return out;
  };
  const fold = (k, ls, on, say) => ls.length ? [btn([h('span', { class: 'n' }, open.has(k) ? '−' : '+'), say], () => { open.has(k) ? open.delete(k) : open.add(k); again(); }, { class: 'fold', 'aria-expanded': String(open.has(k)) }), open.has(k) && h('div', null, years(ls, on))].filter(Boolean) : [];
  function draw(list, on) {
    last = [list, on]; const top = box.scrollTop, f = document.activeElement && box.contains(document.activeElement) ? document.activeElement : null, had = f && f.closest('.b') && [f.closest('.b').dataset.l, f.className, f.textContent];
    const page = h('div', { class: 'chain' }), roots = list.filter(l => l.changed), hits = list.filter(l => l.state && !l.changed);
    if (!roots.length) page.append(...years(list, on, true));
    else {
      const known = new Set([...roots, ...hits].map(l => l.id)), kids = new Map(), put = (k, l) => kids.set(k, [...(kids.get(k) || []), l]); hits.forEach(l => put(known.has(l.by_) && l.by_ !== l.id ? l.by_ : roots[0].id, l));
      const tree = h('div', { class: 'tree' }), at = [], seen = new Set(), walk = (l, d, up) => { if (seen.has(l.id)) return; seen.add(l.id); const el = row(l, on, d); tree.append(el); at.push({ l, d: Math.min(d, 3), el, up }); (kids.get(l.id) || []).forEach(k => walk(k, d + 1, el)); }; roots.forEach(l => walk(l, 0, null)); hits.forEach(l => walk(l, 1, at[0].el));
      const first = roots.map(l => (l.was && l.was.from < l.from ? l.was.from : l.from)).sort()[0], rest = list.filter(l => !known.has(l.id)), early = rest.filter(l => l.from < first), late = rest.filter(l => l.from >= first), span = ls => { const a = ls[0].from.slice(0, 4), b = ls[ls.length - 1].from.slice(0, 4); return a === b ? a : a + ' to ' + b; };
      page.append(...fold('early', early, on, early.length && many(early.length, 'line') + ' before it, ' + span(early)), tree, ...fold('late', late, on, late.length && many(late.length, 'line') + ' after it ' + (late.length === 1 ? 'stays' : 'stay') + ' as ' + (late.length === 1 ? 'it was' : 'they were')));
      if (!hits.length) tree.append(h('p', { class: 'why' }, 'Nothing later rests on this.'));
      box.replaceChildren(page); const svg = sv('svg', { width: tree.clientWidth, height: tree.clientHeight, 'aria-hidden': 'true' });
      for (const e of at) { const x = e.d * IN + 7, y = e.el.offsetTop + 11, c = ['dot', e.l.out ? 'gone' : e.l.changed && 'changed', e.l.state].filter(Boolean).join(' '); if (e.up) { const p = at.find(q => q.el === e.up), px = p.d * IN + 7; svg.append(sv('path', { class: 'tie ' + (e.l.state || ''), d: px === x ? `M${x} ${p.el.offsetTop + 20}V${y - 7}` : `M${px} ${p.el.offsetTop + 20}V${y - 8}Q${px} ${y} ${px + 8} ${y}H${x - 7}` })); } svg.append(sv('circle', { class: c, cx: x, cy: y, r: e.l.changed ? 7 : 5.5 })); }
      tree.prepend(svg);
    }
    if (!page.isConnected) box.replaceChildren(page); box.scrollTop = top;
    if (had) { const b = page.querySelector('.b[data-l="' + CSS.escape(had[0]) + '"]'), t = b && ([...b.querySelectorAll('button')].find(x => x.className === had[1] && (x.className || x.textContent === had[2]))); if (t) t.focus({ preventScroll: true }); }
  }
  const show = id => {
    let e = box.querySelector('.b[data-l="' + CSS.escape(id) + '"]'); if (!e && box.querySelector('.fold')) return; if (!e) return;
    const a = box.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.top < a.top + 20 || r.bottom > a.bottom - 20) box.scrollTop += r.top - a.top - a.height / 4;
  };
  const down = e => { const w = e.target.closest('button.when'); if (!w || e.button) return; const l = item(w.closest('.b').dataset.l); if (l) held = { l, x: e.clientX, moved: false }; };
  const move = e => { if (!held) return; const dx = e.clientX - held.x; if (!held.moved && Math.abs(dx) < 6) return; if (!held.moved) { held.moved = true; begin(held.l); } drag(shift(held.l, Math.round(dx / STEP * 30.44), 'all')); e.preventDefault(); };
  const up = () => { if (!held) return; const m = held.moved; held = null; if (m) { skip = true; setTimeout(() => { skip = false; }); drop(true); } };
  const cancel = () => { if (!held) return; const m = held.moved; held = null; if (m) drop(false); };
  const key = e => {
    if (!e.target.classList.contains('when')) return; const k = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key], id = e.target.closest('.b').dataset.l, l = item(id); if (!k || !l) return;
    e.preventDefault(); redate(id, shift(l, k, e.shiftKey ? 'end' : 'all', true));
  };
  const on = [[box, 'pointerdown', down], [window, 'pointermove', move], [window, 'pointerup', up], [window, 'pointercancel', cancel], [box, 'keydown', key]];
  on.forEach(([t, n, f]) => t.addEventListener(n, f));
  return { draw, show, stop: () => on.forEach(([t, n, f]) => t.removeEventListener(n, f)) };
}
