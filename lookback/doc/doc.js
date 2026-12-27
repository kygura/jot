// The timeline as a text. The editor and the drawing both show the same lines (lines.js); neither keeps its own copy.
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import HardBreak from '@tiptap/extension-hard-break';
import { UndoRedo } from '@tiptap/extensions';
import { Plugin, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { closeHistory } from '@tiptap/pm/history';
import { MONTHS, today, dayNo, noDay, readLine, sayDate, newId, cleanDoc, emptyDoc, blocks, isDay, join, split, addFindings, brief, whole, shifted } from './lines.js';
import { guess, follow, changes, sigOf, checkFollow } from './follow.js';
import { walked, showsOdds, odds } from './paths.js';
import { FOUND, FOUND_AT, LINKS, FIXED } from './example.js';

const $ = id => document.getElementById(id), BOOK = 'lookback.v4', DOC = 'lookback.doc.v1', WEEK = 7 * 864e5;
const EX = window.LOOKBACK_EXAMPLE;
const h = (tag, props, ...kids) => { const e = document.createElement(tag); for (const k in props || {}) { const v = props[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
const sv = (tag, props, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in props) e.setAttribute(k, props[k]); e.append(...kids.filter(Boolean)); return e; };
const parse = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const when = t => { const d = new Date(t); return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); };
{ const t = localStorage.getItem('lookback.theme'); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; }

// ---- what is saved
const book = () => { const o = parse(BOOK) || parse('lookback.v3') || {}; return { ...o, v: 4, text: typeof o.text === 'string' ? o.text : '', readings: o.readings || {}, lastKey: o.lastKey || null, research: o.research || null, spans: Array.isArray(o.spans) ? o.spans.filter(s => s && s.id && s.text && isDay(s.from) && isDay(s.to)) : [] }; };
let example = false, state = emptyDoc(), spans = [], timer = 0, server = null, note = '', onId = null, open = new Set(), start = [], ed = null;

function load() {
  const b = book(), own = b.text.trim() || b.spans.length || (parse(DOC) || { order: [] }).order.length;
  example = location.hash === '#example' || (!own && location.hash !== '#own');
  if (!example) { state = cleanDoc(parse(DOC)); spans = b.spans; return join(b.text, spans, state); }
  state = emptyDoc(); spans = EX.spans.map(({ id, from, to, text, at }) => ({ id, from, to, text, at }));
  const ls = join(EX.text, spans, state), near = p => (ls.find(l => l.text.startsWith(p + ':')) || {}).id;
  const r = addFindings(ls, state, FOUND.map(f => ({ ...f, near: near(f.near) })), FOUND_AT);
  state.log = [{ at: FOUND_AT, added: r.added, changed: 0 }];
  const id = k => (spans.some(p => p.id === k) ? k : near(k)); state.links = LINKS.map(k => ({ ...k, from: id(k.from), to: id(k.to) })); state.linked = ls.map(l => l.id); state.fixed = FIXED.map(id);
  return r.lines;
}
function save(settle_) {
  clearTimeout(timer); timer = 0;
  const cur = ed.state.selection.$from.parent.attrs.id, lines = read().map(l => (l.by === 'new' && (settle_ || l.id !== cur) ? { ...l, by: readLine(l.text).from ? 'cal' : 'nb' } : l));
  const r = split(lines, state, spans); state = r.doc; spans = r.spans; settle(lines, settle_);
  paint(lines.filter(l => r.doc.lines[l.id]).map(l => ({ ...l, by: r.doc.lines[l.id].by })));
  if (example) { $('saved').textContent = 'Example, not saved'; return; }
  try {
    const b = book(); if (blocks(b.text).join('\n\n') === r.text) r.text = b.text; // opening the page doesn't tidy the notebook's spacing
    if (b.text !== r.text || JSON.stringify(b.spans) !== JSON.stringify(spans)) localStorage.setItem(BOOK, JSON.stringify({ ...b, text: r.text, spans }));
    keep(); $('saved').textContent = 'Saved';
  } catch (e) { $('saved').textContent = 'Couldn’t save: this browser’s storage is full or blocked'; }
}
const keep = () => { if (!example) localStorage.setItem(DOC, JSON.stringify(state)); };

// ---- the editor
const plain = n => n.textBetween(0, n.content.size, '', () => '\n');
const read = () => { if (!ed) return start; const out = []; ed.state.doc.forEach(n => out.push({ id: n.attrs.id, by: n.attrs.by, text: plain(n), ...(n.attrs.src ? { src: n.attrs.src } : {}) })); return out; };
const inside = (schema, text) => text.split('\n').flatMap((t, i) => [...(i ? [schema.nodes.hardBreak.create()] : []), ...(t ? [schema.text(t)] : [])]);
const make = (schema, l) => schema.nodes.paragraph.create({ id: l.id, by: l.by, src: l.src || null }, inside(schema, l.text));
const hidden = d => ({ default: d, rendered: false, keepOnSplit: false, parseHTML: () => d });

const Line = Paragraph.extend({
  addAttributes() { return { id: hidden(null), by: hidden('new'), src: hidden(null) }; },
  addProseMirrorPlugins() {
    return [new Plugin({
      // every line has its own id; Enter at the very start of a line moves the line down rather than renaming it
      appendTransaction(trs, before, now) {
        if (!trs.some(t => t.docChanged)) return null;
        const tr = now.tr, seen = new Set(); let prev = null, hit = false;
        now.doc.forEach((n, pos) => {
          const a = n.attrs;
          if ((!a.id || seen.has(a.id)) && n.content.size && prev && prev.n.attrs.id && !prev.n.content.size) {
            tr.setNodeMarkup(pos, null, prev.n.attrs); tr.setNodeMarkup(prev.pos, null, { id: newId(), by: 'new', src: null }); hit = true;
          } else if (!a.id || seen.has(a.id)) { tr.setNodeMarkup(pos, null, { id: newId(), by: 'new', src: null }); hit = true; }
          seen.add(a.id); prev = { n, pos };
        });
        return hit ? tr : null;
      },
      props: { decorations: s => decorate(s.doc) }
    })];
  }
});
function decorate(doc) {
  const out = [], fx = work(doc).fx;
  doc.forEach((n, pos) => {
    const { id, by, src } = n.attrs, f = fx.get(id), text = plain(n), r = readLine(text), end = pos + n.nodeSize, untouched = src && !src.kept && text === src.text;
    const cls = [untouched && 'found', id === onId && 'on', f && 'fx ' + f.state, !text && doc.childCount === 1 && 'empty'].filter(Boolean).join(' ');
    out.push(Decoration.node(pos, end, { 'data-id': id || '', ...(cls ? { class: cls } : {}), ...(!text ? { 'data-hint': 'March 2020: what were you doing?' } : {}) }));
    if (r.from) out.push(Decoration.inline(pos + 1, pos + 1 + r.end, { class: 'd' + (f && f.state !== 'doubt' && f.state !== 'same' ? ' old' : '') }));
    if (f && f.state === 'moved') out.push(Decoration.widget(pos + 1, () => h('span', { class: 'to', contenteditable: 'false' }, sayDate(f.from, f.to) + ' '), { side: -1, ignoreSelection: true, key: id + f.from + f.to }));
    if (f || (dirty() && (state.alone || []).includes(id))) out.push(Decoration.widget(end - 1, () => because(id, f), { side: 1, ignoreSelection: true, stopEvent: () => true, key: id + JSON.stringify(f || 'alone') }));
    const old = state.lines[id];
    if (src) out.push(Decoration.widget(end - 1, () => sourceOf(id, src, untouched), { side: 1, ignoreSelection: true, stopEvent: () => true, key: id + untouched + open.has(id) + src.seen + src.at + src.was.length }));
    else if (by === 'cal' && !r.from && old && old.from) out.push(Decoration.widget(end - 1, () => h('span', { class: 'src', contenteditable: 'false' }, 'That date can’t be read, so the timeline keeps ' + sayDate(old.from, old.to) + '.'), { side: 1, key: id + 'bad' }));
  });
  return DecorationSet.create(doc, out);
}
function sourceOf(id, src, untouched) {
  const about = src.about && read().find(l => l.id === src.about), r = about && readLine(about.text), link = h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer' }, src.title || new URL(src.url).hostname);
  const more = open.has(id), btn = (t, f, x) => h('button', { type: 'button', ...x, onclick: f }, t);
  if (!untouched) return h('span', { class: 'src', contenteditable: 'false' }, 'Yours. It started from ', link, ', found ' + when(src.at) + '.');
  return h('span', { class: 'src', contenteditable: 'false' },
    h('span', { class: 'r' }, h('span', null, src.seen ? '' : h('span', { class: 'n' }, 'New. '), (src.was.length ? 'Updated ' : 'Found ') + when(src.at) + ', ', link)),
    h('span', { class: 'r' }, btn(more ? 'Less' : 'Why and quote', () => { more ? open.delete(id) : open.add(id); redraw(); }, { 'aria-expanded': String(more) }), r && btn('About ' + (r.words || 'this line'), () => go(about.id)), btn('Keep', () => { paint(read().map(l => (l.id === id ? { ...l, by: 'cal', src: { ...l.src, kept: true } } : l)), true); save(); }), btn('Remove', () => { paint(read().filter(l => l.id !== id), true); save(); })),
    more && h('span', { class: 'more' }, src.why && h('span', null, src.why), src.quote && h('span', null, '“' + src.quote + '”'), src.was.map(w => h('span', null, 'Until ' + when(src.at) + ': ' + w.text))));
}
// Under a line that follows from a change: what it does and why. The words above it are still the owner's.
function because(id, f) {
  const btn = (t, fn) => h('button', { type: 'button', onclick: fn }, t);
  if (!f) return h('span', { class: 'src', contenteditable: 'false' }, h('span', { class: 'r' }, h('span', null, 'Left alone.'), btn('Let it follow', () => hold(id, false))));
  const c = f.by && nameOf(f.by), w = f.link && f.link.why, k = f.link, say = f.run ? f.why : [
    { moved: 'Moved with ' + c + '.', gone: 'Wouldn’t have happened without ' + c + '.', late: 'Wouldn’t have happened yet: it would fall in ' + sayDate(f.from || today(), f.to || today()) + '.', doubt: k && k.after ? c + ' now comes after this.' : 'May have gone differently without ' + c + '.' }[f.state],
    w ? w[0].toUpperCase() + w.slice(1) + '.' : k && 'A guess: both lines mention “' + k.on + '”.', f.shaky && 'Something else that helped it is also in doubt.'].filter(Boolean).join(' ');
  return h('span', { class: 'src', contenteditable: 'false' }, f.text && h('span', { class: 'alt' }, f.text),
    h('span', { class: 'r' }, h('span', null, (f.run ? 'From a run, ' + when(f.run) + '. ' : '') + say), btn('Leave this line alone', () => hold(id, true))));
}
const redraw = () => ed.view.dispatch(ed.state.tr.setMeta('addToHistory', false));

// Bring the editor to these lines with the smallest change, so the cursor and undo survive.
// `moved` names a line that changes place.
function paint(lines, undoable, moved) {
  const tr = ed.state.tr, want = new Map(lines.map(l => [l.id, l])), S = ed.schema;
  const dead = []; tr.doc.forEach((n, p) => { if (n.attrs.id === moved || (!want.has(n.attrs.id) && plain(n).trim())) dead.push([p, p + n.nodeSize]); });
  if (dead.length === tr.doc.childCount) tr.insert(tr.doc.content.size, S.nodes.paragraph.create({ id: newId(), by: 'new', src: null }));
  dead.reverse().forEach(([p, q]) => tr.delete(p, q));
  for (let i = 0, pos = 0; i < tr.doc.childCount; i++) {
    const n = tr.doc.child(i), l = want.get(n.attrs.id);
    if (l) {
      if (plain(n) !== l.text) tr.replaceWith(pos + 1, pos + 1 + n.content.size, inside(S, l.text));
      if (n.attrs.by !== l.by || JSON.stringify(n.attrs.src) !== JSON.stringify(l.src || null)) tr.setNodeMarkup(pos, null, { id: l.id, by: l.by, src: l.src || null });
    }
    pos += tr.doc.child(i).nodeSize;
  }
  const have = new Map(); tr.doc.forEach((n, p) => have.set(n.attrs.id, p + n.nodeSize)); let after = 0;
  for (const l of lines) { if (have.has(l.id)) { after = have.get(l.id); continue; } const n = make(S, l); tr.insert(after, n); have.forEach((p, k) => { if (p > after) have.set(k, p + n.nodeSize); }); after += n.nodeSize; have.set(l.id, after); }
  if (tr.docChanged) { if (undoable) closeHistory(tr); else tr.setMeta('addToHistory', false); tr.setMeta('ours', true); ed.view.dispatch(tr); }
}

// ---- what follows from a change (follow.js). `base` holds the lines as they were before it; the rest is worked out
// from the difference on every keystroke, and while a bar is being dragged.
const base = new Map(); let memo = {}, guessed = {};
const flat = n => ({ id: n.attrs.id, by: n.attrs.by, text: plain(n), src: n.attrs.src });
const days = l => { const r = readLine(l.text), o = state.lines[l.id] || l; return { ...l, found: l.by === 'found', from: r.from || (l.by === 'cal' ? o.from : undefined), to: r.to || (l.by === 'cal' ? o.to : undefined) }; };
const asBase = (l, after) => { const d = days(l); return { id: l.id, by: l.by, text: l.text, after, ...(d.from ? { from: d.from, to: d.to } : {}), ...(l.src ? { src: l.src } : {}) }; };
function begin(lines) {
  let after = ''; lines.forEach(l => { if (l.by === 'nb' || l.by === 'cal') base.set(l.id, asBase(l, after)); after = l.id; });
  (state.was || []).forEach(w => base.set(w.id, w));
}
function work(doc) {
  const dk = drag && drag.moved ? drag.id + drag.from + drag.to : ''; if (memo.doc === doc && memo.dk === dk && memo.state === state && memo.n === base.n) return memo;
  const cur = []; doc.forEach(n => { const l = flat(n); if (l.text.trim()) cur.push(days(l)); });
  if (dk) { const l = cur.find(x => x.id === drag.id); if (l) { l.from = drag.from; l.to = drag.to; } }
  const was = [...base.values()].sort((a, b) => ((a.from || '') < (b.from || '') ? -1 : 1)), key = was.map(l => l.id + l.text).join('\n');
  if (guessed.key !== key) guessed = { key, links: guess(was) };
  const known = new Set(state.linked || []), links = [...(state.links || []), ...guessed.links.filter(k => !known.has(k.to))], list = changes(was, cur), sig = sigOf(list);
  let fx = list.length ? follow(was, cur, links, { fixed: state.fixed, alone: state.alone }) : new Map(); const e = state.echo, held = new Set(state.alone);
  const ran = !dk && !!e && !!sig && e.sig === sig; if (ran) { fx = new Map(e.after.filter(x => !held.has(x.id) && cur.some(l => l.id === x.id)).map(x => [x.id, { ...x, run: e.at }])); }
  return (memo = { doc, dk, state, n: base.n, cur, was, links, list, sig, fx, ran });
}
const now = () => work(ed.state.doc), dirty = () => (memo.list || []).length > 0;
const nameOf = id => { const l = base.get(id) || read().find(x => x.id === id) || { text: '' }, r = readLine(l.text); return r.words || (l.from ? sayDate(l.from, l.to) : 'that line'); };
const bump = () => { base.n = (base.n || 0) + 1; };
// New lines join the baseline once they are saved. A change nothing rests on is over when the owner moves on.
function settle(lines, done) {
  let after = ''; for (const l of lines) { const x = state.lines[l.id]; if (x && (x.by === 'nb' || x.by === 'cal') && !base.has(l.id)) { base.set(l.id, asBase({ ...l, by: x.by }, after)); bump(); } if (x) after = l.id; }
  const w = now(); if (done && w.list.length && !w.fx.size && state.asking !== 'follow') accept();
  const list = now().list; state.was = list.map(c => base.get(c.id)); if (!list.length) { delete state.was; delete state.echo; }
}
function accept() { for (const c of now().list) { if (c.now) base.set(c.id, asBase(c.now, (base.get(c.id) || {}).after)); else base.delete(c.id); } bump(); }
function putBack() {
  for (const c of now().list) {
    const w = base.get(c.id), rest = read().filter(l => l.id !== c.id && l.text.trim()), seen = new Set(); let i = 0;
    for (let k = w.after; k && !seen.has(k); k = (base.get(k) || {}).after) { seen.add(k); const j = rest.findIndex(l => l.id === k); if (j >= 0) { i = j + 1; break; } } // after the line it used to follow
    paint([...rest.slice(0, i), { id: w.id, by: w.by, text: w.text, ...(w.src ? { src: w.src } : {}) }, ...rest.slice(i)], true, c.id);
  }
  save(); told();
}
function hold(id, on) { state = { ...state, alone: on ? [...(state.alone || []), id] : (state.alone || []).filter(x => x !== id) }; redraw(); save(); draw(); told(); }

let showing = -1, oddsFor = '';
function told() { // the strip over the page: what changed, what it did, and what still needs a run
  const box = $('fx'), dragNow = !!(drag && drag.moved); if (dragNow && innerWidth <= 860) return; // the drawing would shrink under the finger
  const tall = box.offsetHeight, steady = () => { $('text').scrollTop += box.offsetHeight - tall; }, w = now(), own = !!w.list.length, n = w.fx.size, dragging = dragNow;
  if (!own || (!n && !w.ran && state.asking !== 'follow')) { box.hidden = true; oddsFor = ''; steady(); return; }
  box.hidden = false; const c = w.list[0], d = c.now, verb = !d ? 'took out ' + nameOf(c.id) : d.from !== c.was.from || d.to !== c.was.to ? 'moved ' + nameOf(c.id) + ' to ' + sayDate(d.from || c.was.from, d.to || c.was.to) : 'changed ' + nameOf(c.id);
  const btn = (t, f, x) => h('button', { type: 'button', ...x, onclick: f }, t), ids = read().map(l => l.id).filter(id => w.fx.has(id));
  const paths = walked(example ? EX.reading : (b => b.readings[b.lastKey])(book()), w.was, w.cur, w.fx), wait = state.asking === 'follow' && state.run;
  const row = p => h('li', { 'data-p': p.id }, h('span', null, p.title), h('span', { class: 'v' }, p.now ? p.was + ' → ' + p.now : p.was + ' → not walked', h('span', { class: 'o' }, '')));
  const wasOpen = box.querySelector('details') ? box.querySelector('details').open : innerWidth > 860;
  box.replaceChildren(h('div', { class: 'r' },
    h('p', null, h('b', null, 'You ' + verb + (w.list.length > 1 ? ' and changed ' + (w.list.length - 1) + ' more' : '') + '.'), ' ' + (n ? n + (n === 1 ? ' later line changes' : ' later lines change') + ' with it. Your words are kept.' : 'Nothing later changes with it.')),
    n && btn('Next changed line', () => { showing = (showing + 1) % ids.length; go(ids[showing]); }), btn('Put it back', putBack, { title: 'Undo the change, and everything that followed from it' }), btn('Change only this', () => { accept(); save(); redraw(); draw(); told(); }, { title: 'A correction: the later lines stay as they were' })),
    paths.length ? h('details', { open: wasOpen }, h('summary', null, paths.length + (paths.length === 1 ? ' path changes' : ' paths change')), h('ul', null, paths.map(row)), showsOdds(paths) && h('p', { class: 'hint' }, 'The percentages are the run model’s odds of making a living from it by year six, for a made-up in-between person. They compare start years and predict nobody.')) : '',
    h('div', { class: 'r hint' }, h('span', null, w.ran ? 'Worked out by a run, ' + when(state.echo.at) + '.' : 'Dates, paths and odds change at once' + (w.links.some(k => k.guess) ? ', from words your lines share' : '') + '. How later lines would read takes a run, a few minutes.'),
      !w.ran && !example && btn(wait ? 'Working it out…' : 'Work it out', askFollow, { disabled: !!state.run || !server || !!server.missing || dragging }), !w.ran && example && h('span', null, 'The example can’t start one.'), !w.ran && !example && server && server.missing && h('span', null, 'Not available yet: ' + server.missing), note && h('span', null, note)));
  steady();
  const key = JSON.stringify(paths.map(p => [p.id, p.y0, p.y1])); oddsFor = key;
  if (!dragging) odds(paths, () => oddsFor === key, (id, t) => { const o = box.querySelector('[data-p="' + CSS.escape(id) + '"] .o'); if (o) o.textContent = t; });
}
async function askFollow() {
  save(); note = ''; const w = now(), tidy = l => ({ id: l.id, ...(l.from ? { from: l.from, to: l.to } : {}), text: l.text.slice(0, 700), ...(l.by === 'found' ? { found: true } : {}) });
  const lines = [...w.was, ...w.cur.filter(l => l.by === 'found')].sort((a, b) => ((a.from || '') < (b.from || '') ? -1 : 1)).map(tidy);
  try { const d = await api('', { kind: 'follow', lines, alone: state.alone || [], changes: w.list.map(c => ({ id: c.id, now: c.now && tidy(c.now) })) }); state = { ...state, run: d.id, asking: 'follow', sig: w.sig }; keep(); told(); news(); setTimeout(poll, 15000); }
  catch (e) { note = e.message; told(); }
}

start = load(); begin(start);
// Chromium leaves the cursor where it is when Home is pressed in the editor's first line, so that one is done by hand
function home(view, e) {
  const { $head, $anchor } = view.state.selection; if (e.key !== 'Home' || e.ctrlKey || e.metaKey || e.altKey || $head.index(0)) return false;
  const c = view.coordsAtPos($head.pos), p = view.posAtCoords({ left: view.dom.firstElementChild.getBoundingClientRect().left + 1, top: (c.top + c.bottom) / 2 }); if (!p) return false;
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, e.shiftKey ? $anchor.pos : p.pos, p.pos))); return true;
}
ed = new Editor({
  element: $('ed'), extensions: [Document, Line, Text, HardBreak, UndoRedo], injectCSS: false,
  editorProps: { attributes: { 'aria-label': 'The timeline as a text', role: 'textbox', 'aria-multiline': 'true', spellcheck: 'true' }, handleKeyDown: home },
  content: { type: 'doc', content: (start.length ? start : [{ id: newId(), by: 'new', text: '' }]).map(l => ({ type: 'paragraph', attrs: { id: l.id, by: l.by, src: l.src || null }, content: l.text.split('\n').flatMap((t, i) => [...(i ? [{ type: 'hardBreak' }] : []), ...(t ? [{ type: 'text', text: t }] : [])]) })) },
  onUpdate({ transaction }) { draw(); told(); if (transaction.getMeta('ours')) return; $('saved').textContent = example ? 'Example, not saved' : 'Saving…'; clearTimeout(timer); timer = setTimeout(save, 500); },
  onSelectionUpdate({ editor }) { const id = editor.isFocused ? editor.state.selection.$from.parent.attrs.id : onId; if (id !== onId) { onId = id; queueMicrotask(() => { redraw(); draw(); }); } },
  onBlur() { save(true); }
});
addEventListener('pagehide', () => { save(true); for (const id in state.lines) if (state.lines[id].src) state.lines[id].src = { ...state.lines[id].src, seen: true }; try { keep(); } catch (e) { /* full */ } });
addEventListener('storage', e => { if (example || timer || (e.key !== BOOK && e.key !== DOC)) return; state = cleanDoc(parse(DOC)); const b = book(); spans = b.spans; const w = state.was; paint(join(b.text, spans, state)); state = { ...state, was: w }; settle(read(), false); redraw(); draw(); told(); news(); });

function posOf(id) { let at = -1; ed.state.doc.forEach((n, p) => { if (n.attrs.id === id) at = p; }); return at; }
function go(id, atEnd) {
  const p = posOf(id); if (p < 0) return; tab('text'); onId = id;
  const n = ed.state.doc.nodeAt(p); ed.view.dispatch(ed.state.tr.setSelection(TextSelection.create(ed.state.doc, p + 1 + (atEnd ? n.content.size : 0)))); if (atEnd) ed.view.focus();
  redraw(); draw(); const el = $('ed').querySelector('[data-id="' + id + '"]'); if (el) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
function redate(id, from, to) { // a change made on the timeline is a change to the words
  const all = read(), l = all.find(x => x.id === id), r = readLine(l.text), n = { ...l, text: sayDate(from, to) + (r.from ? l.text.slice(r.end) : ': ' + l.text) };
  if (l.by === 'nb') paint(all.map(x => (x.id === id ? n : x)), true); // the notebook keeps the order it was written in
  else { const rest = all.filter(x => x.id !== id); let i = rest.findIndex(x => (readLine(x.text).from || '') > from); if (i < 0) i = rest.length; paint([...rest.slice(0, i), n, ...rest.slice(i)], true, id); }
  onId = id; save(); redraw(); draw();
}
function addAt(day) {
  const from = day.slice(0, 7) + '-01', lines = read().filter(l => l.text.trim()), text = MONTHS[+day.slice(5, 7) - 1] + ' ' + day.slice(0, 4) + ': ', id = newId();
  let i = lines.findIndex(l => (readLine(l.text).from || '') > from); if (i < 0) i = lines.length;
  paint([...lines.slice(0, i), { id, by: 'new', text }, ...lines.slice(i)], true); go(id, true);
}

// ---- the drawing
let geo = null, drag = null, skipClick = false;
function draw() {
  const box = $('line'), W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
  const fx = now().fx;
  const items = read().map(l => { const r = readLine(l.text), old = state.lines[l.id] || {}; return { ...l, from: r.from || (l.by === 'cal' && old.from), to: r.to || old.to, body: r.body }; }).filter(l => l.from);
  if (drag && drag.moved) { const l = items.find(x => x.id === drag.id); if (l) { l.from = drag.from; l.to = drag.to; } }
  for (const l of items) { const f = fx.get(l.id); if (!f) continue; l.f = f.state; if (f.state === 'moved') { l.was = l.from; l.wasTo = l.to; l.from = f.from; l.to = f.to; } }
  items.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  const y0 = Math.min(2016, ...items.map(l => +l.from.slice(0, 4))), a = dayNo(y0 + '-01-01'), z = dayNo(today()) + 40, top = 14, per = (H - top - 14) / (z - a), Y = d => top + (d - a) * per;
  geo = { day: y => Math.round(a + (y - top) / per), per };
  const svg = sv('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Timeline, ' + y0 + ' to now' });
  for (let y = y0; y <= +today().slice(0, 4); y++) { const v = Y(dayNo(y + '-01-01')); svg.append(sv('line', { class: 'grid', x1: 48, x2: W, y1: v, y2: v }), sv('text', { class: 'yr', x: 14, y: v + 4 }, y)); }
  const lanes = [], X = 58; let lastLabel = -99; const labels = [];
  for (const l of items) {
    const u = Y(dayNo(l.from)), v = Math.max(Y(dayNo(l.to) + 1), u + 6); let k = lanes.findIndex(e => e <= u - 1); if (k < 0) k = lanes.length; lanes[k] = v; l.k = Math.min(k, 5); l.u = u; l.v = v;
  }
  const LX = X + Math.min(lanes.length, 6) * 11 + 12;
  for (const l of items) { const y = Math.max(l.u + 6, lastLabel + 14); if (y - l.u < 24 && y < H - 4) { l.label = y; lastLabel = y; } }
  for (const l of items) {
    const found = l.by === 'found', x = X + l.k * 11, g = sv('g', { class: 'b' + (found ? ' f' : l.by === 'nb' ? ' nb' : '') + (l.id === onId ? ' on' : '') + (l.f ? ' ' + l.f : ''), tabindex: 0, role: 'button', 'data-l': l.id, 'aria-label': sayDate(l.from, l.to) + ': ' + l.body.slice(0, 80) + (l.f ? { moved: '. Moved from ' + sayDate(l.was || l.from, l.wasTo || l.to), gone: '. Wouldn’t have happened', late: '. Wouldn’t have happened yet', doubt: '. In doubt', same: '. Reads differently' }[l.f] : '') + (found ? '. Found by research.' : '. Arrow keys move it.') });
    if (l.was) { const o = Y(dayNo(l.was)) + 3; g.append(sv('path', { class: 'trail', d: 'M' + (X - 3) + ' ' + o + 'H' + (X - 7) + 'V' + (l.u + 3) + 'H' + (x - 1) })); }
    g.append(sv('title', {}, sayDate(l.from, l.to) + '\n' + l.body.slice(0, 140)));
    if (l.label) g.append(sv('line', { class: 'lead', x1: x + 9, x2: LX - 3, y1: l.u + 3, y2: l.label - 4 }));
    g.append(sv('rect', { class: 'h', x: x - 2, y: l.u - 3, width: 11, height: l.v - l.u + 6 }), sv('rect', { class: 'v', x, y: l.u, width: 7, height: l.v - l.u, rx: 2 }));
    if (l.label) { const room = Math.floor((W - LX - 8) / 6.1); g.append(sv('text', { x: LX, y: l.label }, drag && drag.moved && drag.id === l.id ? sayDate(l.from, l.to) : l.body.length > room ? l.body.slice(0, room - 1).trimEnd() + '…' : l.body)); }
    svg.append(g);
  }
  const had = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.l;
  box.replaceChildren(svg); if (had) { const g = svg.querySelector('[data-l="' + had + '"]'); if (g) g.focus(); }
}
const item = id => { const l = read().find(x => x.id === id), f = now().fx.get(id), r = l && (f && f.state === 'moved' ? f : readLine(l.text)), o = state.lines[id] || {}; return l && { ...l, from: r.from || o.from, to: r.to || o.to }; };
$('line').addEventListener('pointerdown', e => {
  const g = e.target.closest('.b'); if (!g || e.button) return; const l = item(g.dataset.l); if (!l) return;
  const r = g.querySelector('.v').getBoundingClientRect(), grip = r.height > 18 ? 6 : 0;
  drag = { id: l.id, l, y: e.clientY, part: e.target.classList.contains('v') || e.target.classList.contains('h') ? (grip && e.clientY - r.top < grip ? 'start' : grip && r.bottom - e.clientY < grip ? 'end' : 'all') : 'none', moved: false };
  if (l.by === 'found') drag.part = 'none';
});
addEventListener('pointermove', e => {
  if (!drag) return; const dy = e.clientY - drag.y; if (drag.part === 'none' || (!drag.moved && Math.abs(dy) < 4)) return;
  drag.moved = true; Object.assign(drag, shifted(drag.l, Math.round(dy / geo.per), drag.part)); redraw(); draw(); told(); e.preventDefault();
});
addEventListener('pointerup', () => { if (!drag) return; const d = drag; drag = null; if (d.moved) { skipClick = true; setTimeout(() => { skipClick = false; }); if (d.from !== d.l.from || d.to !== d.l.to) redate(d.id, d.from, d.to); else redraw(); draw(); told(); } else go(d.id); });
addEventListener('pointercancel', () => { drag = null; redraw(); draw(); told(); });
$('line').addEventListener('click', e => { if (skipClick || e.target.closest('.b') || !geo) return; const d = geo.day(e.clientY - $('line').getBoundingClientRect().top); if (d <= dayNo(today())) addAt(noDay(d)); });
$('line').addEventListener('pointermove', e => {
  const svg = $('line').firstChild; if (!svg || drag || e.pointerType === 'touch') return; const old = svg.querySelector('.add'); if (old) old.remove(); if (e.target.closest('.b')) return;
  const y = e.clientY - $('line').getBoundingClientRect().top, d = geo.day(y); if (d > dayNo(today())) return; const s = noDay(d);
  svg.append(sv('g', { class: 'add' }, sv('line', { x1: 48, x2: 74, y1: y, y2: y }), sv('text', { x: 80, y: y - 4 }, '+ ' + MONTHS[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4))));
});
$('line').addEventListener('pointerleave', () => { const a = $('line').querySelector('.add'); if (a) a.remove(); });
$('line').addEventListener('keydown', e => {
  const g = e.target.closest('.b'); if (!g) return; const id = g.dataset.l;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(id, true); return; }
  const k = { ArrowUp: -1, ArrowDown: 1 }[e.key], l = item(id); if (!k || !l || l.by === 'found') return; e.preventDefault();
  const n = shifted(l, whole(l) ? k * 31 : k, e.shiftKey ? 'end' : 'all'); redate(id, n.from, n.to);
});
new ResizeObserver(draw).observe($('line'));
function tab(t) { document.querySelector('main').dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === t))); draw(); }
$('tabs').addEventListener('click', e => { if (e.target.dataset.t) tab(e.target.dataset.t); });

// ---- research
async function api(path, body) {
  const r = await fetch('/api/runs' + path, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), d = await r.json().catch(() => null);
  if (!r.ok || !d) throw Object.assign(new Error((d && d.error) || 'The server didn’t answer.'), { status: r.status }); return d;
}
function news() {
  const last = state.log[state.log.length - 1], say = last ? 'Last looked ' + when(last.at) + ': ' + (last.added || last.changed ? [last.added && last.added + ' added', last.changed && last.changed + ' updated'].filter(Boolean).join(', ') : 'nothing new') + '.' : 'No research has come in yet.';
  const row = [];
  if (example) row.push(h('button', { type: 'button', onclick: () => { location.hash = '#own'; location.reload(); } }, 'Open your own'));
  else {
    row.push(h('button', { type: 'button', disabled: !server || !!server.missing || !!state.run, onclick: refresh }, state.run && state.asking !== 'follow' ? 'Looking…' : 'Look for news'));
    row.push(h('label', null, h('input', { type: 'checkbox', checked: state.auto, onchange: e => { state.auto = e.target.checked; keep(); } }), 'Look by itself, at most once a week'));
  }
  $('news').replaceChildren(h('p', null, (example ? 'A made-up person’s timeline. The shaded lines are real events with real sources. Change anything; nothing here is saved. ' : '') + say + (server && server.missing && !example ? ' New research can’t arrive yet: ' + server.missing : '') + (note ? ' ' + note : '')), h('div', { class: 'r' }, row),
    h('p', { class: 'hint' }, 'Start a line with a date and a colon to put it on the timeline. Change an early line and what rests on it changes too. Shaded lines come from research; it never changes a line of yours.'));
}
async function refresh() {
  save(true); note = '';
  try { const d = await api('', { kind: 'doc', ...brief(read().filter(l => l.text.trim()), state) }); state.asked = Date.now(); state.run = d.id; delete state.asking; keep(); news(); setTimeout(poll, 15000); }
  catch (e) { note = e.message; news(); }
}
async function poll() {
  const id = state.run; if (!id || example) return; let d;
  try { d = await api('?id=' + id); } catch (e) { if (e.status === 404 || e.status === 400) { state.run = ''; delete state.asking; keep(); news(); told(); } else setTimeout(poll, 60000); return; }
  if (d.status === 'running') { setTimeout(poll, 20000); return; }
  if (state.run !== id) return;
  state.run = '';
  if (state.asking === 'follow') {
    delete state.asking; const got = d.status === 'done' && d.job && checkFollow(d, d.job, () => null);
    if (got) { state = { ...state, links: got.links, linked: d.job.lines.map(l => l.id), fixed: got.fixed, echo: { sig: state.sig, at: Date.parse(d.answered) || Date.now(), after: got.after } }; if (now().sig !== state.sig) note = 'A run came back, but for an earlier version of this change.'; }
    else note = 'The run didn’t finish: ' + (d.error || 'no reason given.');
    keep(); redraw(); draw(); told(); news(); return;
  }
  if (d.status === 'done' && Array.isArray(d.items)) {
    save(); const at = Date.parse(d.answered) || Date.now(), r = addFindings(read().filter(l => l.text.trim()), state, d.items, at);
    state.log = [...state.log, { at, added: r.added, changed: r.changed }].slice(-60); paint(r.lines); save();
  } else note = 'The last look didn’t finish: ' + (d.error || 'no reason given.');
  keep(); news();
}
news(); save(true); told();
if (example) $('saved').textContent = 'Example, not saved';
else if (location.protocol.startsWith('http')) api('').then(d => {
  server = { missing: d.missing || '' }; news(); told();
  if (state.run) poll(); else if (!server.missing && state.auto && Date.now() - state.asked > WEEK && read().some(l => l.by !== 'found' && l.text.trim())) refresh();
}).catch(e => { server = { missing: e.message }; news(); told(); });
window.__doc = { read, ed, now, get state() { return state; }, poll };
