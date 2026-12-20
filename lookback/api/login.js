// POST /api/login {password} sets the session cookie. DELETE signs out. GET says whether signed in.
import { password, same, makeToken, cookieHeader, signedIn, MAX_AGE } from './_lib/session.js';

const json = (status, body, headers = {}) => Response.json(body, { status, headers: Object.assign({ 'cache-control': 'no-store' }, headers) });
const sameSite = req => { const o = req.headers.get('origin'); if (!o) return false; try { return new URL(o).host === new URL(req.url).host; } catch (e) { return false; } };
const wait = ms => new Promise(r => setTimeout(r, ms));

export default {
  async fetch(req) {
    const secret = password();
    if (req.method === 'GET') return json(200, { signedIn: !!secret && await signedIn(req) });
    if (!sameSite(req)) return json(403, { error: 'Not from this site' });
    if (req.method === 'DELETE') return json(200, { signedIn: false }, { 'set-cookie': cookieHeader('', 0, req) });
    if (req.method !== 'POST') return json(405, { error: 'POST, GET or DELETE' });
    if (!secret) return json(503, { error: 'LOOKBACK_PASSWORD isn’t set on this deployment.' });
    const text = await req.text();
    if (text.length > 2000) return json(413, { error: 'Too long' });
    let given = ''; try { given = String(JSON.parse(text).password || ''); } catch (e) { /* empty */ }
    if (!given || !same(given, secret)) { await wait(1000); return json(401, { error: 'That’s not it.' }); }
    return json(200, { signedIn: true }, { 'set-cookie': cookieHeader(await makeToken(secret), MAX_AGE, req) });
  }
};
