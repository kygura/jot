// Where the routine sends a run back. POST {version, query, data, answer, pr?} {items} for a refresh of the document,
// {links, fixed, after} for a change to it, or {failed}, with
// Authorization: Bearer <the token that run was started with>. The token opens that one run, once.
import { Bad } from './_lib/sim.js';
import { answer } from './_lib/runs.js';

const json = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export default {
  async fetch(req) {
    try {
      if (req.method !== 'POST') return json(405, { error: 'POST' });
      const text = await req.text(); if (text.length > 200000) return json(413, { error: 'Too much in one request' });
      let body; try { body = JSON.parse(text); } catch (e) { body = null; }
      if (!body || typeof body !== 'object') return json(400, { error: 'Bad JSON' });
      return json(200, await answer((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), body));
    } catch (e) {
      return e instanceof Bad ? json(e.status, { error: e.message }) : json(502, { error: 'The run couldn’t be checked or saved.' });
    }
  }
};
