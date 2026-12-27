// The Branch view: one line down the page. Every event sits level with its own words. A change splits off a second line,
// and what it moves sits on that one, with the first place still marked on the old line.
import { dayNo, noDay, today, sayDate, MONTHS } from './lines.js';
import { short, brief, gap } from './shape.js';

const T = 66, B = 88, GAP = 15, C = 10, PER = 0.075, YEAR = 30;
export function branch({ box, h, sv, go, addAt, redate, item, shift, begin, drag, drop }) {
  let X = 88, knots = [], held = null, skip = false;
  const at = (v, a, b) => { // along the knots, by day or by height
    let i = 1; while (i < knots.length - 1 && knots[i][a] < v) i++; const p = knots[i - 1], q = knots[i]; if (!q) return 0;
    return q[a] === p[a] ? q[b] : p[b] + (v - p[a]) / (q[a] - p[a]) * (q[b] - p[b]);
  };
  const dayAt = y => Math.round(at(y, 'y', 'd'));
  function row(e) {
    const { l } = e, far = e.ghost, big = !far && (l.changed || l.state || l.weight > 2), mid = !far && !big && (l.weight || l.by === 'cal' && dayNo(l.to) - dayNo(l.from) > 20) && l.by !== 'found';
    const said = l.changed ? (l.out ? 'You took this out' : l.was ? 'You moved this, ' + gap(l.was.from, l.from) : 'You changed this') : l.why;
    const cls = ['b', far ? 'ghost' : big ? 'big' : mid ? 'mid' : 'small', l.by === 'found' && 'f', l.id === e.on && !far && 'on', !far && l.changed && 'changed', !far && l.out && 'gone', !far && l.state].filter(Boolean).join(' ');
    const date = h('span', { class: 'when' }, short(e.from, e.to));
    return h('div', { class: cls, role: far ? null : 'button', tabindex: far ? null : 0, 'data-l': l.id, 'aria-label': far ? null : sayDate(l.from, l.to) + ': ' + brief(l.body) + (said ? '. ' + said : '') + (l.by === 'found' ? '. Found by research.' : '. Arrow keys move it.') },
      far ? [date, ' ', h('s', null, brief(l.body, 44))] : [date, ' ', h('span', { class: 'say' }, brief(l.body, big || mid ? 96 : 80)), said && h('span', { class: 'why' }, said)],
      !far && !l.out && l.by !== 'found' && h('i', { class: 'grip', style: 'left:' + ((e.off ? B : T) - X - 20) + 'px' }));
  }
  function draw(list, on) {
    const W = box.clientWidth, top0 = box.scrollTop, had = document.activeElement && box.contains(document.activeElement) && document.activeElement.closest('.b');
    const es = []; for (const l of list) { if (l.was && !l.out) es.push({ l, ghost: true, from: l.was.from, to: l.was.to }); es.push({ l, on, from: l.from, to: l.to, ghost: false, off: !!l.was && !l.out }); }
    es.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : b.ghost - a.ghost));
    X = list.some(l => l.changed) ? 108 : 88; const page = h('div', { class: 'branch', style: '--x:' + X + 'px' }), svg = sv('svg', { width: W, 'aria-hidden': 'true' }); page.append(svg); es.forEach(e => page.append(e.el = row(e))); box.replaceChildren(page);
    es.forEach(e => { e.h = e.el.offsetHeight; });
    const y0 = Math.min(2016, ...es.map(e => +e.from.slice(0, 4))), end = dayNo(today()); let y = 12, year = y0 - 1, last = dayNo(y0 + '-01-01'); knots = [];
    const years = d => { while (year < +noDay(d).slice(0, 4)) { year++; const s = dayNo(year + '-01-01'); if (knots.length && knots[knots.length - 1].year) y += YEAR; knots.push({ d: s, y, year }); last = s; } };
    for (const e of es) {
      const d = dayNo(e.from); years(d); const was = knots[knots.length - 1]; y = Math.max(y + (was.year ? 10 : 0), was.y + (d - last) * PER); e.y = y + C; e.el.style.top = y + 'px'; knots.push({ d, y: e.y }); y += e.h + GAP; last = d;
    }
    years(end); y += 14; knots.push({ d: end, y }); const H = y + 24; svg.setAttribute('height', H); page.style.height = H + 'px';
    for (const k of knots) if (k.year) svg.append(sv('line', { class: 'grid', x1: 0, x2: W, y1: k.y, y2: k.y }), sv('text', { class: 'yr', x: 16, y: k.y + 24 }, k.year));
    svg.append(sv('line', { class: 'trunk', x1: T, x2: T, y1: 12, y2: y }), sv('text', { class: 'yr', x: 16, y: y + 4 }, 'Now'));
    // the split: it leaves the old line where the change happened, and runs to the last thing it reaches
    const mine = es.filter(e => !e.ghost && (e.l.changed || e.l.state)), first = es.filter(e => e.l.changed)[0];
    if (first && mine.length > 1 || first && first.l.was) {
      const s = first.ghost ? first.y : first.y - 24, ends = mine.filter(e => e.y >= s), z = Math.max(...ends.map(e => e.y)), next = first.ghost ? Math.min(...ends.map(e => e.y).filter(v => v > s)) : first.y, c = Math.min(30, next - s);
      svg.append(sv('path', { class: 'split', d: `M${T} ${s}C${T} ${s + c * .6} ${B} ${s + c * .4} ${B} ${s + c}V${z}` }));
      for (const e of ends) if (!e.off && e !== first) svg.append(sv('path', { class: 'split' + (e.l.state === 'moved' ? '' : ' maybe'), d: `M${B} ${e.y}H${T + 6}` }));
    }
    for (const e of es) {
      const { l } = e, x = e.off ? B : T, r = e.ghost ? 4 : l.changed || l.weight > 2 ? 7 : l.state || l.weight ? 5.5 : 4, z = Math.min(at(dayNo(e.to), 'd', 'y'), e.y + e.h + GAP + 60);
      const c = 'dot' + (e.ghost ? ' ghost' : '') + (l.by === 'found' ? ' f' : '') + (l.out ? ' gone' : l.changed ? ' changed' : '') + (l.state ? ' ' + l.state : '') + (l.id === on ? ' on' : '');
      e.bar = z - e.y > 14 && dayNo(e.to) - dayNo(e.from) > 40 ? z - e.y : 0;
      svg.append(sv('rect', { class: c, x: x - r, y: e.y - r, width: r * 2, height: r * 2 + e.bar, rx: r }));
      const g = e.el.querySelector('.grip'); if (g) { g.style.height = 40 + e.bar + 'px'; g.style.top = C - 20 + 'px'; }
    }
    box.scrollTop = top0;
    if (held && held.moved) { const e = es.find(x => x.l.id === held.id && !x.ghost); if (e) box.scrollTop = e.y - held.at; } // the line stays under the finger
    if (had) { const g = [...page.querySelectorAll('.b[role]')].find(x => x.dataset.l === had.dataset.l); if (g) g.focus({ preventScroll: true }); }
  }
  const show = id => { const e = box.querySelector('.b[role][data-l="' + CSS.escape(id) + '"]'); if (!e) return; const a = box.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.top < a.top + 40 || r.bottom > a.bottom - 40) box.scrollTop += r.top - a.top - a.height / 3; };

  const down = e => {
    if (!e.target.classList.contains('grip') || e.button) return; const l = item(e.target.closest('.b').dataset.l); if (!l) return;
    const top = box.getBoundingClientRect().top, r = e.target.getBoundingClientRect(), bar = r.height - 40, y = e.clientY - top;
    held = { id: l.id, l, y0: e.clientY, start: r.top + 20 - top, at: r.top + 20 - top, scroll: box.scrollTop, frozen: knots, moved: false, part: bar && y - (r.top - top) > bar + 14 ? 'end' : 'all' };
  };
  const move = e => {
    if (!held) return; const dy = e.clientY - held.y0; if (!held.moved && Math.abs(dy) < 4) return; if (!held.moved) { held.moved = true; begin(held.l); }
    const now = knots; knots = held.frozen; const y = held.start + held.scroll, by = dayAt(y + dy) - dayAt(y); knots = now;
    if (held.part === 'all') held.at = held.start + dy;
    drag(shift(held.l, by, held.part)); e.preventDefault();
  };
  const up = () => { if (!held) return; const m = held.moved; held = null; if (m) { skip = true; setTimeout(() => { skip = false; }); drop(true); } };
  const cancel = () => { if (!held) return; const m = held.moved; held = null; if (m) drop(false); };
  const click = e => {
    if (skip) return; const g = e.target.closest('.b'); if (g) return go(g.dataset.l); if (!e.target.closest('.branch')) return;
    const d = dayAt(e.clientY - box.getBoundingClientRect().top + box.scrollTop); if (d <= dayNo(today())) addAt(noDay(d));
  };
  const hint = e => {
    const old = box.querySelector('.add'); if (old) old.remove(); if (held || e.pointerType === 'touch' || !e.target.closest('.branch') || e.target.closest('.b')) return;
    const y = e.clientY - box.getBoundingClientRect().top + box.scrollTop, d = dayAt(y); if (d > dayNo(today())) return; const s = noDay(d);
    box.firstChild.append(h('span', { class: 'add', style: 'top:' + (y - 10) + 'px' }, '+ ' + MONTHS[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4)));
  };
  const key = e => {
    const g = e.target.closest('.b'); if (!g) return; const id = g.dataset.l; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return go(id, true); }
    const k = { ArrowUp: -1, ArrowDown: 1 }[e.key], l = item(id); if (!k || !l || l.by === 'found') return; e.preventDefault(); redate(id, shift(l, k, e.shiftKey ? 'end' : 'all', true)); show(id);
  };
  const leave = () => { const a = box.querySelector('.add'); if (a) a.remove(); };
  const on = [[box, 'pointerdown', down], [window, 'pointermove', move], [window, 'pointerup', up], [window, 'pointercancel', cancel], [box, 'click', click], [box, 'pointermove', hint], [box, 'pointerleave', leave], [box, 'keydown', key]];
  on.forEach(([t, n, f]) => t.addEventListener(n, f));
  return { draw, show, stop: () => on.forEach(([t, n, f]) => t.removeEventListener(n, f)) };
}
