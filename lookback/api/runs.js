// POST /api/runs {text, query, worlds?, people?} runs a query, saves it and answers with a summary and its page (?full for all of it).
// GET /api/runs lists recent runs. GET /api/runs?id=… returns one whole. GET /api/runs?model lists lanes and ranges.
// Opened by LOOKBACK_API_KEY (Authorization: Bearer …, or x-api-key), or by the owner's session in the browser.
import { MAX_BODY, Bad, keyed, owner, create, read, recent, brief, model } from './_lib/runs.js';

const json = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const sameSite = req => { try { return new URL(req.headers.get('origin')).host === new URL(req.url).host; } catch (e) { return false; } };

export default {
  async fetch(req) {
    try {
      const mine = await owner(req); if (!mine) await keyed(req);
      const q = new URL(req.url).searchParams;
      if (req.method === 'GET') return json(200, q.has('id') ? await read(q.get('id')) : q.has('model') ? model() : { runs: await recent(Number(q.get('limit')) || undefined) });
      if (req.method !== 'POST') return json(405, { error: 'GET or POST' });
      if (mine && !sameSite(req)) return json(403, { error: 'Not from this site' });
      const text = await req.text(); if (text.length > MAX_BODY) return json(413, { error: 'Too much in one request' });
      let body; try { body = JSON.parse(text); } catch (e) { return json(400, { error: 'Bad JSON' }); }
      const d = await create(body); return json(200, q.has('full') ? d : brief(d, req));
    } catch (e) {
      return e instanceof Bad ? json(e.status, { error: e.message }) : json(502, { error: 'The run or the storage failed.' });
    }
  }
};
