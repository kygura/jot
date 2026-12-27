// Prompts, output schemas and validators for /api/node. The browser sends only what the person wrote
// (answers, notebook), their sheet and the trail of nodes they opened; every prompt is built here,
// so the endpoint can't be used to send arbitrary prompts.
import { z } from 'zod';
import '../../explore/path-runs/model.js'; // both set a global, the page loads the same files
import '../../explore/path-runs/intent.js';

const INTENT = globalThis.LOOKBACK_INTENT;

export const DOMAINS = ['music', 'writing', 'markets', 'athletics', 'ai', 'crypto', 'conventional'];
// each trait as a scale between two plain poles (same list as explore/vertical-paths/scene.js)
export const TRAITS = [
  ['tolerance for obscurity', 'needs to be seen', 'fine unseen'],
  ['patience with slow feedback', 'wants it now', 'can wait years'],
  ['steadiness under pressure', 'rattled', 'steady'],
  ['risk appetite', 'cautious', 'bold'],
  ['conscientiousness', 'loose', 'methodical'],
  ['need for novelty', 'likes the familiar', 'restless'],
  ['competitiveness', 'unbothered', 'driven to win'],
  ['openness', 'conventional', 'curious'],
  ['extraversion', 'solitary', 'social'],
  ['agreeableness', 'contrary', 'accommodating'],
  ['physical durability', 'fragile', 'durable']
];
export const Y0 = 2016, NOW = 2026.95, YMAX = 2032;

// ---- input limits (characters)
const LIM = { q: 300, a: 4000, qa: 16, notebook: 12000, rewards: 6000, trail: 6, nodeText: 400 };
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const flat = s => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').toLowerCase();

// clean what the browser sent; returns null when unusable
export function readInput(body) {
  if (!body || typeof body !== 'object') return null;
  if (body.kind === 'intent') { const text = str(body.text, INTENT.LIM.text); return text ? { kind: 'intent', text } : null; }
  const kind = ['sheet', 'roots', 'children'].includes(body.kind) ? body.kind : null;
  if (!kind) return null;
  const qa = (Array.isArray(body.qa) ? body.qa : []).slice(0, LIM.qa).map(x => ({ q: str(x && x.q, LIM.q), a: str(x && x.a, LIM.a) })).filter(x => x.a);
  const notebook = str(body.notebook, LIM.notebook);
  const s = body.sheet && typeof body.sheet === 'object' ? body.sheet : {};
  const sheet = {
    klass: str(s.klass, 80), temperament: str(s.temperament, 80), profile: str(s.profile, 800),
    suits: Object.fromEntries(DOMAINS.map(d => [d, clamp(num(s.suits && s.suits[d], 0.5), 0, 1)])),
    traits: (Array.isArray(s.traits) ? s.traits : []).slice(0, 16).map(t => ({ name: str(t && t.name, 40), level: clamp(num(t && t.level, 0.5), 0, 1) })).filter(t => t.name)
  };
  let rewards = {};
  if (body.rewards && typeof body.rewards === 'object') { const j = JSON.stringify(body.rewards); if (j.length <= LIM.rewards) rewards = body.rewards; }
  const trail = (Array.isArray(body.trail) ? body.trail : []).slice(-LIM.trail).map(n => ({
    t: str(n && n.t, 140), fields: (Array.isArray(n && n.fields) ? n.fields : []).filter(f => DOMAINS.includes(f)).slice(0, 3),
    a: clamp(num(n && n.a, Y0), Y0, YMAX), z: clamp(num(n && n.z, NOW), Y0, YMAX), why: str(n && n.why, LIM.nodeText)
  })).filter(n => n.t);
  const avoid = (Array.isArray(body.avoid) ? body.avoid : []).slice(0, 40).map(t => str(t, 140)).filter(Boolean);
  if (kind === 'sheet' && !qa.length && !notebook) return null;
  if (kind === 'children' && !trail.length) return null;
  return { kind, qa, notebook, sheet, rewards, trail, avoid };
}

const writing = inp => [
  inp.qa.length ? 'THEIR ANSWERS (open questions, in their own words):\n' + inp.qa.map(x => 'Q: ' + x.q + '\nA: ' + x.a).join('\n\n') : 'THEIR ANSWERS: none yet.',
  inp.notebook ? 'THEIR NOTEBOOK (free, fuzzy, unordered; dates may be vague):\n' + inp.notebook : 'THEIR NOTEBOOK: empty.'
].join('\n\n');
const sheetText = s => 'THEIR CHARACTER SHEET: ' + JSON.stringify(s);

// ---- sheet: read the answers so far, fill the character sheet, ask the next open question
const SheetSchema = z.object({
  class: z.string(), temperament: z.string(),
  multiclass: z.array(z.object({ domain: z.enum(DOMAINS), fit: z.number(), why: z.string() })),
  traits: z.array(z.object({ name: z.string(), level: z.number(), confidence: z.enum(['low', 'medium', 'high']), quote: z.string() })),
  changed: z.string(), unknown: z.string(), next: z.string()
});
function sheetPrompt(inp) {
  return [
    'Read one person\'s own writing and fill in their character sheet, like a role-playing game character screen, then ask them one more open question.',
    '',
    'Rules:',
    '- Read only what the person wrote. Everything is a matter of degree: no level or fit is ever 0 or 1.',
    '- Where the writing is silent on a trait, keep it near 0.5 with low confidence and an empty quote.',
    '- class: a short plain title for this person, like a character class, not flattering (3 to 5 words). temperament: two to four plain words.',
    '- multiclass: one entry for every domain (' + DOMAINS.join(', ') + '). fit = how well what they have shown matches what that domain tends to reward (REWARDS). Judge habits and temperament as shown, not wishes. why: one plain sentence, second person (you).',
    '- traits: one entry for each of: ' + TRAITS.map(t => t[0]).join(', ') + '. quote: copied exactly from their writing, at most 15 words, or empty.',
    '- changed: one sentence, second person, on what the newest answer changed in the read.',
    '- unknown: the one thing the writing has not shown yet that matters most for which paths suit them.',
    '- next: one open question, second person, that would show that unknown. Ask about something they did or felt, not a rating or a choice from a list. Under 25 words. Don\'t repeat a question already asked.',
    '- No advice, no praise. Plain words.',
    '',
    'REWARDS (what each domain tends to reward): ' + JSON.stringify(inp.rewards),
    '',
    writing(inp)
  ].join('\n');
}
function normSheet(raw, inp) {
  const hay = flat(inp.qa.map(x => x.a).join('\n') + '\n' + inp.notebook);
  const q = s => { s = str(s, 160).replace(/^["“]|["”]$/g, ''); return s && hay.includes(flat(s)) ? s : ''; };
  const byD = {}; raw.multiclass.forEach(m => { byD[m.domain] = { domain: m.domain, fit: clamp(num(m.fit, 0.5), 0.02, 0.98), why: str(m.why, 220) }; });
  const byT = {}; raw.traits.forEach(t => { byT[str(t.name, 60).toLowerCase()] = t; });
  return {
    sheet: {
      klass: str(raw.class, 60) || 'Unread', temperament: str(raw.temperament, 60),
      multiclass: DOMAINS.map(d => byD[d] || { domain: d, fit: 0.5, why: '' }).sort((a, b) => b.fit - a.fit),
      traits: TRAITS.map(([name, lo, hi]) => { const t = byT[name] || {}; return { name, lo, hi, level: clamp(num(t.level, 0.5), 0.02, 0.98), confidence: t.confidence || 'low', quote: q(t.quote) }; }),
      changed: str(raw.changed, 240), unknown: str(raw.unknown, 200)
    },
    next: str(raw.next, 200)
  };
}

// ---- nodes: paths for this person, at the top of the timeline (roots) or branching from an opened node (children)
const NodeSchema = z.object({
  title: z.string(), fields: z.array(z.enum(DOMAINS)), opens: z.number(), closes: z.number(),
  walked: z.enum(['yes', 'partly', 'no']), why: z.string(), quote: z.string(), firstStep: z.string(),
  hoursWeek: z.array(z.number()), years: z.array(z.number()), cost: z.string(),
  odds: z.number(), worth: z.number(), leans: z.array(z.string())
});
const RootsSchema = z.object({ did: z.array(z.object({ year: z.number(), field: z.enum(DOMAINS), quote: z.string() })), nodes: z.array(NodeSchema) });
const ChildrenSchema = z.object({ nodes: z.array(NodeSchema) });
const NODE_RULES = [
  '- A path is something a person could have started, or still could: a concrete project, job, practice, bet or course of study, not a trait or a vague direction.',
  '- fields: one to three of ' + DOMAINS.join(', ') + '. opens/closes: the years it was or is open to start, between ' + Y0 + ' and ' + YMAX + ' (decimals allowed; now is ' + NOW + ').',
  '- walked: whether their writing shows they did it (yes, partly, no). Don\'t invent things they did.',
  '- why: two plain sentences, second person (you), on how this path fits or fights what they have shown. Fuzzy and honest: say what the writing doesn\'t show.',
  '- quote: the few words of their own writing this rests on, copied exactly, at most 20 words, or empty.',
  '- firstStep: what the first month would look like for them, one sentence. hoursWeek and years: [low, high]. cost: money or other cost in one short phrase, no currency guesses beyond what their place suggests.',
  '- odds: 0..1, the chance they would keep at it a year, judged from their habits. worth: 0..1, how much it would matter by their own values as shown, process over result.',
  '- leans: two to four short words for the traits it leans on.',
  '- Nothing is ever certain: no odds or worth of exactly 0 or 1. No advice, no praise, no hype.'
];
function rootsPrompt(inp) {
  return [
    'You build the timeline screen of a role-playing-style life map for one person, from their character sheet, their answers to open questions and their notebook.',
    '',
    'Return:',
    '- did: up to 10 things their writing shows they actually did, with the year, the domain and the exact words (at most 15) it rests on. Skip anything without a year you can place.',
    '- nodes: 8 paths that matter for this person between ' + Y0 + ' and ' + YMAX + ': some they walked, some they missed, some still open. Spread them over the years and over the domains their writing gives weight to. Most should suit them; one or two may cut against them, if their writing shows the pull.',
    '',
    'Rules for each path:', ...NODE_RULES,
    '',
    sheetText(inp.sheet), '', writing(inp)
  ].join('\n');
}
function childrenPrompt(inp) {
  const node = inp.trail[inp.trail.length - 1];
  return [
    'You grow one branch of a role-playing-style life map for one person. They opened the path below; give the paths that branch from it: what it would lead to, or what someone on it could take up next.',
    '',
    'THE TRAIL THEY FOLLOWED (first to last): ' + JSON.stringify(inp.trail),
    'THE OPENED PATH: ' + JSON.stringify(node),
    inp.avoid.length ? 'ALREADY ON THE MAP (don\'t repeat): ' + JSON.stringify(inp.avoid) : '',
    '',
    'Return nodes: 4 paths that branch from the opened path. Each opens at or after ' + node.a + ' and no later than ' + Math.min(YMAX, Math.max(node.z, NOW) + 2).toFixed(1) + '. Make them differ from each other: a deeper version of the same thing, a crossing into another domain they have shown, a way to make it pay, and one that cuts against their grain if their writing shows the pull.',
    '',
    'Rules for each path:', ...NODE_RULES,
    '',
    sheetText(inp.sheet), '', writing(inp)
  ].join('\n');
}
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'path';
function normNode(n, inp, hay, minA, maxA, used) {
  const t = str(n.title, 120); if (!t) return null;
  const fs = [...new Set(n.fields)].slice(0, 3); if (!fs.length) return null;
  let a = clamp(num(n.opens, minA), minA, maxA), zz = clamp(num(n.closes, a + 2), a, YMAX);
  const q = str(n.quote, 200).replace(/^["“]|["”]$/g, '');
  const pair = (r, lo, hi) => Array.isArray(r) && r.length >= 2 ? [clamp(num(r[0], lo), lo, hi), clamp(num(r[1], lo), lo, hi)].sort((x, y) => x - y) : null;
  let id = 'g-' + slug(t); while (used.has(id)) id += '-x'; used.add(id);
  return {
    id, t, fields: fs, a: Math.round(a * 10) / 10, z: Math.round(zz * 10) / 10, walked: n.walked,
    why: str(n.why, 500), quote: q && hay.includes(flat(q)) ? q : '', firstStep: str(n.firstStep, 300),
    hoursWeek: pair(n.hoursWeek, 0, 80), years: pair(n.years, 0, 20), cost: str(n.cost, 160),
    odds: clamp(num(n.odds, 0.5), 0.02, 0.98), worth: clamp(num(n.worth, 0.5), 0.02, 0.98),
    leans: (n.leans || []).map(x => str(x, 30)).filter(Boolean).slice(0, 4)
  };
}

// ---- intent: someone's own words into a query for the run model (explore/path-runs); prompt and checks live there
const quoted = (key, ids) => z.array(z.object({ [key]: z.enum(ids), quote: z.string() }));
const IntentSchema = z.object({
  title: z.string(), lanes: quoted('lane', INTENT.LANES), yearsFrom: z.number(), yearsTo: z.number(), yearsQuote: z.string(),
  starts: z.array(z.number()), length: z.number(), people: quoted('person', INTENT.PEOPLE),
  ai: z.object({ on: z.boolean(), shift: z.number(), quote: z.string() }), views: z.array(z.enum(Object.keys(INTENT.VIEWS))),
  waves: z.array(z.object({ name: z.string(), lane: z.enum(INTENT.LANES), from: z.enum(INTENT.FROM), key: z.string(), read: z.enum(['level', 'growth']), quote: z.string() })),
  claims: quoted('test', INTENT.TESTS), leftOut: z.array(z.object({ what: z.string(), quote: z.string(), why: z.string() })),
  unsure: z.array(z.object({ what: z.string(), took: z.string() }))
});

export function request(inp) {
  if (inp.kind === 'intent') return { schema: IntentSchema, prompt: INTENT.prompt(inp.text) };
  if (inp.kind === 'sheet') return { schema: SheetSchema, prompt: sheetPrompt(inp) };
  if (inp.kind === 'roots') return { schema: RootsSchema, prompt: rootsPrompt(inp) };
  return { schema: ChildrenSchema, prompt: childrenPrompt(inp) };
}
// validate the model's parsed answer against what the person actually wrote
export function finish(inp, parsed) {
  if (inp.kind === 'intent') return { query: INTENT.norm(parsed, inp.text) };
  if (inp.kind === 'sheet') return normSheet(parsed, inp);
  const hay = flat(inp.qa.map(x => x.a).join('\n') + '\n' + inp.notebook);
  const used = new Set();
  const avoid = new Set(inp.avoid.concat(inp.trail.map(n => n.t)).map(t => t.toLowerCase()));
  let minA = Y0, maxA = YMAX;
  if (inp.kind === 'children') { const p = inp.trail[inp.trail.length - 1]; minA = p.a; maxA = Math.min(YMAX, Math.max(p.z, NOW) + 2); }
  const nodes = parsed.nodes.map(n => normNode(n, inp, hay, minA, maxA, used)).filter(n => n && !avoid.has(n.t.toLowerCase())).slice(0, inp.kind === 'roots' ? 10 : 6);
  if (inp.kind === 'children') return { nodes };
  const did = parsed.did.map(d => ({ year: clamp(num(d.year, Y0), Y0, NOW), field: d.field, quote: str(d.quote, 200) }))
    .filter(d => d.quote && hay.includes(flat(d.quote))).slice(0, 12);
  return { did, nodes };
}
