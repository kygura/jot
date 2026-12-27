// Runs as data. A question becomes a pending run, a Claude routine is started to answer it, and what it sends
// back is checked, worked out again here and saved. Each run is one document in the private Blob store, under runs/.
import { get, put, list } from '@vercel/blob';
import { same } from './session.js';
import { Bad, TEXT, VERSION, whole, check, figures, simulate } from './sim.js';
import { outgoing, findings, change, followed } from './doc.js';

const ID = /^\d{8}-[a-z0-9]{10}$/, MINUTES = 45;
const enc = new TextEncoder();

// kept behind one object so a test can swap it. etag makes a write fail if the document changed since it was read.
export const store = {
  ready: () => !!process.env.BLOB_READ_WRITE_TOKEN,
  async read(id) {
    const r = await get('runs/' + id + '.json', { access: 'private', useCache: false });
    return r && r.statusCode === 200 ? { doc: JSON.parse(await new Response(r.stream).text()), etag: r.blob.etag } : null;
  },
  async write(doc, etag) {
    const r = await put('runs/' + doc.id + '.json', JSON.stringify(doc), { access: 'private', addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60, ...(etag ? { ifMatch: etag } : {}) });
    return r.etag;
  },
  async ids() {
    const out = []; let cursor;
    do { const p = await list({ prefix: 'runs/', cursor, limit: 1000 }); out.push(...p.blobs.map(b => b.pathname.slice(5, -5))); cursor = p.hasMore ? p.cursor : null; } while (cursor);
    return out.filter(x => ID.test(x)).sort().reverse();
  }
};

// ---- the routine
const env = k => (process.env[k] || '').trim();
const URL_OK = /^https:\/\/api\.anthropic\.com\/v1\/claude_code\/routines\/trig_[A-Za-z0-9]+\/fire$/;
export function missing() { // what stops a run from starting, in words, or ''
  if (!store.ready()) return 'No storage is connected to this deployment.';
  if (!env('LOOKBACK_ROUTINE_URL') || !env('LOOKBACK_ROUTINE_TOKEN')) return 'LOOKBACK_ROUTINE_URL and LOOKBACK_ROUTINE_TOKEN aren’t both set on this deployment.';
  if (!URL_OK.test(env('LOOKBACK_ROUTINE_URL'))) return 'LOOKBACK_ROUTINE_URL isn’t a routine’s fire URL.'; // the token goes nowhere else
  return '';
}
// Starts one session. There is no idempotency key, so it is never retried: a retry could start a second one.
async function fire(text) {
  let r;
  try {
    r = await fetch(env('LOOKBACK_ROUTINE_URL'), { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000), headers: { authorization: 'Bearer ' + env('LOOKBACK_ROUTINE_TOKEN'), 'anthropic-version': '2026-10-21', 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
  } catch (e) { return { unsure: true }; } // it may have started all the same
  if (r.ok) { const j = await r.json().catch(() => ({})), u = String(j.claude_code_session_url || ''); return { session: /^https:\/\/claude\.ai\/code\/[\w-]+$/.test(u) ? u : '' }; }
  if (r.status === 429) { const s = Number(r.headers.get('retry-after')); return { failed: 'The routine has reached its hourly limit.' + (s > 0 ? ' Try again in ' + Math.ceil(s / 60) + ' minutes.' : ' Try again later.') }; }
  return { failed: ({ 400: 'The routine refused the request. It may be paused.', 401: 'The routine didn’t accept LOOKBACK_ROUTINE_TOKEN.', 403: 'This account can’t start the routine.', 404: 'The routine in LOOKBACK_ROUTINE_URL doesn’t exist.' })[r.status] || 'The routine couldn’t be started (' + r.status + ').' };
}

// ---- the token a run is answered with: names one run, runs out with it, and is spent when the run is no longer
// running. Signed with the routine's own token, which only this server holds, so there is no extra secret to set
// and the password never signs anything that leaves here.
async function sign(msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(env('LOOKBACK_ROUTINE_TOKEN')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Buffer.from(await crypto.subtle.sign('HMAC', key, enc.encode('lookback-answer.' + msg))).toString('base64url');
}
export const ticket = async (id, ends) => id + '.' + ends + '.' + await sign(id + '.' + ends);
async function opens(token) {
  const m = /^(\d{8}-[a-z0-9]{10})\.(\d{13})\.([\w-]{43})$/.exec(token || '');
  if (!m || !env('LOOKBACK_ROUTINE_TOKEN') || !same(m[3], await sign(m[1] + '.' + m[2]))) throw new Bad(401, 'That token doesn’t open a run.');
  if (Number(m[2]) < Date.now()) throw new Bad(401, 'That token has run out.');
  return m[1];
}

// ---- a run's life
const view = d => (d.status === 'running' && Date.now() > d.ends ? { ...d, status: 'failed', error: 'No answer came back within ' + MINUTES + ' minutes.' } : d);

export async function start(body) {
  const why = missing(); if (why) throw new Bad(503, why);
  if (body.kind === 'doc') { const job = outgoing(body); return launch({ kind: 'doc', text: '', job }, 'refresh', job); }
  if (body.kind === 'follow') { const job = change(body); return launch({ kind: 'follow', text: '', job }, 'follow', job); }
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, TEXT) : '';
  const asked = body.query ? check(body.query, text).query : null; // a query the owner set by hand is run as it stands
  if (!text && !asked) throw new Bad(400, 'Write a question first.');
  return launch({ text, asked }, 'run', { question: text, query: asked });
}
async function launch(what, verb, job) {
  const now = Date.now(), at = new Date(now).toISOString(), rnd = [...crypto.getRandomValues(new Uint8Array(10))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
  const doc = { id: at.slice(0, 10).replace(/-/g, '') + '-' + rnd, at, ends: now + MINUTES * 60000, status: 'running', ...what, session: '' };
  const etag = await store.write(doc);
  const f = await fire('lookback ' + verb + ' ' + doc.id + '\n\n' + JSON.stringify({ id: doc.id, token: await ticket(doc.id, doc.ends), at, ends: new Date(doc.ends).toISOString(), ...job }));
  Object.assign(doc, f.failed ? { status: 'failed', error: f.failed } : { session: f.session || '', ...(f.unsure ? { unsure: true } : {}) });
  try { await store.write(doc, etag); } catch (e) { /* the run stands as first written */ }
  return doc;
}

export async function answer(token, body) {
  const id = await opens(token), got = await store.read(id);
  if (!got) throw new Bad(404, 'No run with that id.');
  const { doc, etag } = got; if (view(doc).status !== 'running') throw new Bad(409, 'This run is already over.');
  let end;
  if (typeof body.failed === 'string' && body.failed.trim()) end = { status: 'failed', error: words(body.failed, 400) };
  else if (doc.kind === 'doc') end = { status: 'done', items: findings(body.items, doc.job, doc.at) };
  else if (doc.kind === 'follow') end = { status: 'done', ...followed(body, doc.job) };
  else {
    if (body.version !== VERSION) throw new Bad(425, 'This server runs model version ' + VERSION + ', the answer used ' + String(body.version).slice(0, 8) + '.');
    const said = words(body.answer, 6000); if (!said) throw new Bad(400, 'The answer is empty.');
    if (body.pr && !/^https:\/\/github\.com\/kygura\/jot\/pull\/\d{1,6}$/.test(body.pr)) throw new Bad(400, 'pr must be a pull request in kygura/jot.');
    const c = check(doc.asked || body.query, doc.text), data = figures(c.query, body.data, Date.parse(doc.at));
    end = { status: 'done', answer: said, pr: body.pr || '', ...simulate(c, data) }; // the results saved are the ones worked out here
  }
  try { await store.write({ ...doc, ...end, answered: new Date().toISOString() }, etag); } catch (e) {
    const cur = await store.read(id); if (cur && cur.doc.status !== 'running') throw new Bad(409, 'This run is already over.');
    throw e;
  }
  return { id, status: end.status };
}
const words = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');

export async function read(id) {
  if (!ID.test(id || '')) throw new Bad(400, 'That isn’t a run id.');
  if (!store.ready()) throw new Bad(503, 'No storage is connected to this deployment.');
  const d = await store.read(id); if (!d) throw new Bad(404, 'No run with that id.');
  return view(d.doc);
}
export async function recent(n) {
  if (!store.ready()) return [];
  const docs = await Promise.all((await store.ids()).slice(0, whole(n, 12, 1, 30)).map(id => store.read(id)));
  return docs.filter(d => d && !d.doc.kind).map(d => view(d.doc)).sort((a, b) => (a.at < b.at ? 1 : -1)).map(d => ({ id: d.id, at: d.at, status: d.status, title: (d.query || d.asked || {}).title || d.text.slice(0, 90) }));
}
