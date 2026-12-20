// GET /api/state?app=paths|calendar returns the saved copy of that app's browser storage.
// PUT /api/state?app=… {at, keys} saves it, unless the stored copy is newer (409 with the stored copy).
// One private Vercel Blob per app. Needs BLOB_READ_WRITE_TOKEN (a Blob store connected to the project).
import { get, put } from '@vercel/blob';
import { signedIn } from './_lib/session.js';

const APPS = new Set(['paths', 'calendar']);
const MAX_BODY = 4 * 1024 * 1024;
const json = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const sameSite = req => { const o = req.headers.get('origin'); if (!o) return false; try { return new URL(o).host === new URL(req.url).host; } catch (e) { return false; } };

async function load(path) {
  const r = await get(path, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return null;
  try { return JSON.parse(await new Response(r.stream).text()); } catch (e) { return null; }
}
// only lookback.* keys holding strings, with a numeric time
function clean(doc) {
  if (!doc || typeof doc !== 'object' || !Number.isFinite(doc.at) || !doc.keys || typeof doc.keys !== 'object') return null;
  const keys = {};
  for (const k in doc.keys) if (/^lookback\.[\w.-]{1,40}$/.test(k) && typeof doc.keys[k] === 'string') keys[k] = doc.keys[k];
  return { at: doc.at, keys };
}

export default {
  async fetch(req) {
    if (!await signedIn(req)) return json(401, { error: 'Signed out', signedOut: true });
    const app = new URL(req.url).searchParams.get('app');
    if (!APPS.has(app)) return json(400, { error: 'Unknown app' });
    if (!process.env.BLOB_READ_WRITE_TOKEN) return json(503, { error: 'No storage connected to this deployment.' });
    const path = 'state/' + app + '.json';
    try {
      if (req.method === 'GET') return json(200, { doc: await load(path) });
      if (req.method !== 'PUT') return json(405, { error: 'GET or PUT' });
      if (!sameSite(req)) return json(403, { error: 'Not from this site' });
      const text = await req.text();
      if (text.length > MAX_BODY) return json(413, { error: 'Too much to save in one go' });
      let doc; try { doc = clean(JSON.parse(text)); } catch (e) { doc = null; }
      if (!doc) return json(400, { error: 'Bad state' });
      const cur = await load(path);
      if (cur && cur.at > doc.at) return json(409, { doc: cur });
      await put(path, JSON.stringify(doc), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 });
      return json(200, { at: doc.at });
    } catch (e) {
      return json(502, { error: 'Storage didn’t answer.' });
    }
  }
};
