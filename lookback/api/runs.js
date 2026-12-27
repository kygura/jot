// The owner's side of a run. POST {text, query?} starts one and answers at once with its id; a Claude routine works it out.
// POST {kind: 'doc', lines, gone} starts a refresh of the document in /doc/ the same way,
// and POST {kind: 'follow', lines, changes, alone} asks what follows from a change to it.
// GET lists recent runs and says whether new ones can start. GET ?id=… returns one: running, done or failed.
import { signedIn } from './_lib/session.js';
import { Bad } from './_lib/sim.js';
import { start, read, recent, missing } from './_lib/runs.js';

const json = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const sameSite = req => { const o = req.headers.get('origin'); try { return !!o && new URL(o).host === new URL(req.url).host; } catch (e) { return false; } };

export default {
  async fetch(req) {
    try {
      if (!await signedIn(req)) return json(401, { error: 'Signed out', signedOut: true });
      const q = new URL(req.url).searchParams;
      if (req.method === 'GET') return json(200, q.has('id') ? await read(q.get('id')) : { runs: await recent(), missing: missing() });
      if (req.method !== 'POST') return json(405, { error: 'GET or POST' });
      if (!sameSite(req)) return json(403, { error: 'Not from this site' });
      const text = await req.text(); if (text.length > 60000) return json(413, { error: 'Too much in one request' });
      let body; try { body = JSON.parse(text); } catch (e) { body = null; }
      if (!body || typeof body !== 'object') return json(400, { error: 'Bad JSON' });
      const d = await start(body); return json(202, { id: d.id, status: d.status });
    } catch (e) {
      return e instanceof Bad ? json(e.status, { error: e.message }) : json(502, { error: 'Storage didn’t answer.' });
    }
  }
};
