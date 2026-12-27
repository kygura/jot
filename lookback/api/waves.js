// GET /api/waves: the waves behind the timeline, fetched from their sources at most once a day (api/_lib/waves.js).
import { signedIn } from './_lib/session.js';
import { waves } from './_lib/waves.js';

const json = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export default {
  async fetch(req) {
    if (!await signedIn(req)) return json(401, { error: 'Signed out', signedOut: true });
    if (req.method !== 'GET') return json(405, { error: 'GET' });
    try { return json(200, { waves: await waves() }); } catch (e) { return json(502, { error: 'The waves couldn’t be put together.' }); }
  }
};
