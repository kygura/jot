// Plays the live "You" flow for one person without an API key: builds the exact prompts /api/node would send
// (api/_lib/gen.js), takes a hand-written answer for each from <dir>/out/<step>.json, checks it with the same
// zod schema and validators the endpoint uses, and writes the result as a profile the page can show.
// usage: node tools/sim-tool.mjs prompt <dir> <step>   step = sheet-<n> | roots | kids-<nodeId>
//        node tools/sim-tool.mjs build  <dir> <profile.js>
// <dir>/input.json: { id, name, blurb, places, notebook, answers: [beat texts…, then answers to the model's questions] }
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readInput, request, finish } from '../../../api/_lib/gen.js';

const here = dirname(fileURLToPath(import.meta.url));
const win = f => { const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(readFileSync(join(here, '..', f), 'utf8'), ctx); return ctx.window; };
const CAT = win('catalog.js').LOOKBACK_CATALOG, SC = win('scene.js').LOOKBACK_SCENE;
const rewards = () => Object.fromEntries(SC.DOMAINS.map(id => { const f = CAT.fields[id]; let t = f && f.temperament; try { t = t && t[0] === '[' ? JSON.parse(t) : t; } catch (e) { /* keep */ } return [id, t || null]; }));

const [, , cmd, dir, arg] = process.argv;
const input = JSON.parse(readFileSync(join(dir, 'input.json'), 'utf8'));
const out = step => { const f = join(dir, 'out', step + '.json'); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };
const ask = (sheets, i) => (i < SC.BEATS.length ? SC.BEATS[i].ask : (sheets[i - 1] && sheets[i - 1].next) || '');

// run one step through the endpoint's own code: input cleaning, schema, validators
function run(body, raw, step) {
  const inp = readInput(body);
  if (!inp) throw new Error(step + ': input rejected');
  const { schema, prompt } = request(inp);
  if (!raw) return { prompt };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new Error(step + ': output fails the schema\n' + JSON.stringify(parsed.error.issues.slice(0, 5), null, 1));
  return { prompt, res: finish(inp, parsed.data) };
}

// every step in the order the page would make them, stopping at the first one not written yet
function play(want) {
  const sheets = [], log = [];
  const character = () => { const s = sheets[sheets.length - 1].sheet; return { sheet: { klass: s.klass, temperament: s.temperament, suits: Object.fromEntries(s.multiclass.map(m => [m.domain, m.fit])), traits: s.traits.map(t => ({ name: t.name, level: t.level })) }, qa: input.answers.slice(0, sheets.length).map((a, i) => ({ q: ask(sheets, i), a })), notebook: input.notebook }; };
  for (let i = 0; i < input.answers.length; i++) {
    const step = 'sheet-' + (i + 1);
    const body = { kind: 'sheet', qa: input.answers.slice(0, i + 1).map((a, k) => ({ q: ask(sheets, k), a })), notebook: input.notebook, rewards: rewards() };
    const r = run(body, out(step), step);
    if (step === want || !r.res) return { step, prompt: r.prompt, sheets, log };
    sheets.push({ sheet: r.res.sheet, next: r.res.next });
    log.push(step + ' | ' + r.res.sheet.klass + ' | ' + r.res.sheet.multiclass.slice(0, 3).map(m => m.domain + ' ' + m.fit).join(', ') + ' | quotes kept ' + r.res.sheet.traits.filter(t => t.quote).length + '/' + out(step).traits.filter(t => t.quote).length);
  }
  const rr = run(Object.assign({ kind: 'roots' }, character()), out('roots'), 'roots');
  if (want === 'roots' || !rr.res) return { step: 'roots', prompt: rr.prompt, sheets, log };
  const roots = rr.res, kids = {}, seen = roots.nodes.map(n => n.t);
  log.push('roots | did ' + roots.did.length + '/' + out('roots').did.length + ' | nodes ' + roots.nodes.length + ' | quotes kept ' + roots.nodes.filter(n => n.quote).length + '/' + out('roots').nodes.filter(n => n.quote).length);
  const byId = Object.fromEntries(roots.nodes.map(n => [n.id, { n, trail: [n] }]));
  // branches: one level under every root, then any deeper step whose file exists (kids-<id>.json for a grown node)
  const deeper = readdirSync(join(dir, 'out')).map(f => (/^kids-(.+)\.json$/.exec(f) || [])[1]).filter(Boolean);
  const order = roots.nodes.map(n => n.id);
  for (let k = 0; k < order.length; k++) {
    const id = order[k], at = byId[id]; if (!at) continue;
    const step = 'kids-' + id;
    if (k >= roots.nodes.length && !deeper.includes(id)) continue;
    const body = Object.assign(character(), { kind: 'children', trail: at.trail.map(x => ({ t: x.t, fields: x.fields, a: x.a, z: x.z, why: x.why })), avoid: seen.slice(0, 40) });
    const r = run(body, out(step), step);
    if (step === want || !r.res) return { step, prompt: r.prompt, sheets, log };
    kids[id] = r.res.nodes.map(n => { let nid = n.id; while (byId[nid]) nid += '-x'; return Object.assign({}, n, { id: nid }); });
    kids[id].forEach(n => { byId[n.id] = { n, trail: at.trail.concat([n]) }; seen.push(n.t); if (deeper.includes(n.id)) order.push(n.id); });
    log.push(step + ' | ' + kids[id].length + ' nodes | quotes kept ' + kids[id].filter(n => n.quote).length + '/' + out(step).nodes.filter(n => n.quote).length);
  }
  return { step: null, sheets, roots, kids, log, character: character() };
}

if (cmd === 'prompt') {
  const r = play(arg);
  if (arg && r.step !== arg) { console.error('not reached yet: next is ' + r.step); process.exit(1); }
  console.log(r.log.join('\n') + (r.log.length ? '\n\n' : '') + '=== ' + r.step + '\n' + r.prompt);
} else if (cmd === 'build') {
  const r = play(null);
  console.log(r.log.join('\n'));
  if (r.step) { console.error('stopped: ' + r.step + ' has no output yet'); process.exit(1); }
  const last = r.sheets[r.sheets.length - 1];
  const pf = {
    id: input.id, name: input.name, blurb: input.blurb, run: true,
    archetype: last.sheet.klass, temperament: last.sheet.temperament, profile: '',
    suits: Object.fromEntries(last.sheet.multiclass.map(m => [m.domain, m.fit])),
    traits: last.sheet.traits, extraFields: [], extraPaths: [], places: input.places || [], entries: [], paths: {},
    scene: input.answers.map((a, i) => ({ ask: ask(r.sheets, i), text: a, sheet: r.sheets[i].sheet })),
    next: last.next, notebook: input.notebook,
    gen: { roots: r.roots, kids: r.kids }
  };
  pf.genVersion = input.id + '-' + createHash('sha1').update(JSON.stringify(pf.gen)).digest('hex').slice(0, 10);
  writeFileSync(arg, '// ' + input.name + ': the live flow played through /api/node\'s own prompts and validators (tools/sim-tool.mjs). Answers to the model written by hand.\n' +
    '(window.LOOKBACK_PROFILES = window.LOOKBACK_PROFILES || []).push(' + JSON.stringify(pf) + ');\n');
  console.log('wrote ' + arg + ' (' + Math.round(readFileSync(arg).length / 1024) + ' KB)');
}
