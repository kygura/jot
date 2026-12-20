// One owner, one password. A session is a signed expiry time in an HttpOnly cookie:
// "v1.<expiry ms>.<HMAC-SHA256(password, expiry)>". Changing LOOKBACK_PASSWORD logs every device out.
// Web Crypto only, so the same code runs in the edge middleware and in Node functions.
export const COOKIE = 'lb_session';
export const MAX_AGE = 30 * 24 * 3600; // seconds

const enc = new TextEncoder();
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function sign(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode('lookback-session.' + msg)));
}
// compare without stopping at the first different character
export function same(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
export const password = () => (typeof process !== 'undefined' && process.env && process.env.LOOKBACK_PASSWORD) || '';

export async function makeToken(secret, now = Date.now()) {
  const exp = now + MAX_AGE * 1000;
  return 'v1.' + exp + '.' + await sign(secret, String(exp));
}
export async function validToken(secret, token, now = Date.now()) {
  if (!secret || !token) return false;
  const m = /^v1\.(\d{10,16})\.([A-Za-z0-9_-]{20,})$/.exec(token);
  if (!m || Number(m[1]) < now) return false;
  return same(m[2], await sign(secret, m[1]));
}
export function readCookie(req, name = COOKIE) {
  const h = req.headers.get('cookie') || '';
  for (const part of h.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return '';
}
export const signedIn = req => validToken(password(), readCookie(req));
export function cookieHeader(value, maxAge, req) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
