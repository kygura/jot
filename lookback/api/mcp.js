// /api/mcp: the same runs as tools for Claude, over MCP's streamable HTTP. Stateless, one JSON reply per request.
// Add it on claude.ai as a custom connector that sends LOOKBACK_API_KEY in the Authorization or x-api-key header.
import { MAX_BODY, Bad, ENUM, keyed, create, read, recent, brief, model } from './_lib/runs.js';

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const S = (description, more) => ({ type: 'string', ...(description ? { description } : {}), ...more }), N = description => ({ type: 'number', description });
const obj = (properties, required = []) => ({ type: 'object', properties, required }), arr = (items, description) => ({ type: 'array', items, ...(description ? { description } : {}) });
const pair = d => ({ type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2, description: d + ' As [low, high].' });
const basis = { why: S('One line on where the figures come from.'), source: S('https link to the source.'), basis: S('sourced needs a source link.', { enum: ['sourced', 'judgement', 'guess'] }) };
const quote = S('Copied word for word from text, or empty.');
const QUERY = obj({
  title: S('Under 8 words, plain.'),
  lanes: arr(obj({ lane: S('One of: ' + ENUM.lanes.join(', ') + ', or the id of an added field.'), quote }, ['lane']), 'Built-in lanes to run. Added fields run without being listed.'),
  starts: arr({ type: 'integer' }, 'Start years, 2008 to 2025. 2018 to 2025 if left out. Go back further to reach an older wave.'), length: N('Years per run, 2 to 8. 6 if left out.'),
  people: arr(obj({ person: S('', { enum: ENUM.people }), quote }, ['person']), 'Made-up people. Free spirit, in between and methodical if left out.'),
  ai: obj({ on: { type: 'boolean' }, shift: N('Move AI’s arrival by whole years, -3 to 3.'), quote }),
  views: arr(S('', { enum: ENUM.views })), claims: arr(obj({ test: S('', { enum: ENUM.tests }), quote }, ['test']), 'Claims in the text to test.'),
  leftOut: arr(obj({ what: S(), quote, why: S() }, ['what'])), unsure: arr(obj({ what: S(), took: S() }, ['what'])), seed: N('1 to 9999. Same query and seed, same result.'),
  waves: arr(obj({ name: S(), lane: S('The lane it belongs to.'), from: S('', { enum: ['wikipedia', 'musicbrainz', 'fred'] }), key: S('Article title, genre tag or series id. See waveSources in describe_model.'), read: S('growth for prices, level for the rest.', { enum: ['level', 'growth'] }), quote }, ['name', 'lane', 'from', 'key']), 'Waves to fetch for this run, at most 6. Send where to look, never figures.'),
  ranges: arr(obj({ id: S('A range id from describe_model.'), lo: N('Low end.'), hi: N('High end.'), ...basis }, ['id', 'lo', 'hi']), 'Changes to the model’s figures, for this run only.'),
  fields: arr(obj({
    id: S('Short id, saved as x-<id>.'), name: S(), path: S('arts and science count towards those sides; other stands alone.', { enum: ENUM.paths }), kind: S('crowd: an audience decides. job: learn, look, work.', { enum: ['crowd', 'job'] }),
    live: pair('crowd: chance of a $44k living by year six if they never quit.'), sign: pair('crowd: chance of some money within two years.'), ai: pair('crowd: what AI leaves of the odds by mid-2026, 1 for no change.'),
    learnYears: N('job: years of learning.'), degree: { type: 'boolean' }, pay: N('job: starting yearly pay in USD.'), drop: pair('job: chance of never finishing.'), hire: pair('job: chance per quarter of being hired.'),
    swing: pair('job: how much hiring follows software postings, 0 to 1.'), aiShare: pair('job: share of AI’s cut to junior software hiring that lands here.'), ...basis
  }, ['name', 'kind']), 'New fields the model doesn’t have.'),
  shocks: arr(obj({ name: S(), from: N('Year it starts, e.g. 2020.2.'), full: N('Year it is at full strength.'), effects: arr(obj({ lane: S('A lane id, or x-<id> for an added field.'), lo: N('What is left of the odds, low end.'), hi: N('High end. 1 is no change.') }, ['lane', 'lo', 'hi'])), ...basis }, ['name', 'from', 'effects']), 'Other events that move the odds.')
});
const RO = { readOnlyHint: true, openWorldHint: false };
const TOOLS = [
  { name: 'describe_model', title: 'Describe the model', description: 'Lists the lanes, made-up people, claims it can test, and every range with its basis and sources. Read it before changing ranges or adding fields.', inputSchema: obj({}), annotations: RO },
  { name: 'run_simulation', title: 'Run a simulation', description: 'Runs thousands of made-up lives through life paths and saves the run. Fetches hiring demand and the named waves live, so it can take a minute or more. Returns odds by lane, start year, most active years, wave and temperament, a verdict per claim, and a page to open. Put the person’s own words in text and your structured reading in query. Leave names and private details out of both. Report what notes says was changed, and don’t present guesses as findings.', inputSchema: obj({ text: S('The request in the person’s own words.'), query: QUERY, worlds: N('Versions of the unknowns, 20 to 200. 100 if left out.'), people: N('Lives per version, 10 to 100. 40 if left out.') }, ['text', 'query']), annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } },
  { name: 'get_run', title: 'Get a run', description: 'Reads a saved run by id: its text, query and results in brief. Pass basis: true for every range it used.', inputSchema: obj({ id: S(), basis: { type: 'boolean' } }, ['id']), annotations: RO },
  { name: 'list_runs', title: 'List runs', description: 'The most recent saved runs, newest day first.', inputSchema: obj({ limit: N('1 to 30. 10 if left out.') }), annotations: RO }
];
async function call(name, a, req) {
  if (name === 'describe_model') return model();
  if (name === 'run_simulation') return brief(await create(a), req);
  if (name === 'get_run') { const d = await read(a.id); return { ...brief(d, req), text: d.text, query: d.query, ...(a.basis ? { ranges: d.basis } : {}) }; }
  if (name === 'list_runs') return { runs: await recent(a.limit) };
  return null;
}

const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
export default {
  async fetch(req) {
    try { await keyed(req); } catch (e) { return reply(e.status || 500, { error: e.message }); }
    const origin = req.headers.get('origin'); // browsers send one; only claude.ai or this site may
    if (origin && ![new URL(req.url).origin, 'https://claude.ai', 'https://claude.com'].includes(origin)) return reply(403, { error: 'Not from here' });
    if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });
    const text = await req.text(), err = (id, code, message) => reply(200, { jsonrpc: '2.0', id: id ?? null, error: { code, message } });
    if (text.length > MAX_BODY) return reply(413, { error: 'Too much in one request' });
    let m; try { m = JSON.parse(text); } catch (e) { return reply(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Bad JSON' } }); }
    if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.method !== 'string') return Array.isArray(m) || !m || m.result === undefined ? reply(400, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'One request at a time' } }) : new Response(null, { status: 202 });
    if (m.id === undefined) return new Response(null, { status: 202 }); // a notification
    const p = m.params && typeof m.params === 'object' ? m.params : {}, ok = result => reply(200, { jsonrpc: '2.0', id: m.id, result });
    if (m.method === 'initialize') return ok({ protocolVersion: VERSIONS.includes(p.protocolVersion) ? p.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: 'lookback-runs', title: 'Lookback runs', version: '1.0.0' }, instructions: 'Simulates life paths with made-up people. Call describe_model first, then run_simulation. Most ranges are judgements or guesses, so report spreads and say what is assumed.' });
    if (m.method === 'ping') return ok({});
    if (m.method === 'tools/list') return ok({ tools: TOOLS });
    if (m.method !== 'tools/call') return err(m.id, -32601, 'Unknown method');
    if (!TOOLS.some(t => t.name === p.name)) return err(m.id, -32602, 'Unknown tool');
    try { return ok({ content: [{ type: 'text', text: JSON.stringify(await call(p.name, p.arguments && typeof p.arguments === 'object' ? p.arguments : {}, req)) }] }); }
    catch (e) { return ok({ isError: true, content: [{ type: 'text', text: e instanceof Bad ? e.message : 'The run or the storage failed.' }] }); }
  }
};
