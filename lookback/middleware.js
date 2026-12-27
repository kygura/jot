// Routing Middleware: the whole site is behind one password. Runs before every request except the
// login page, its endpoint, and /api/answer, where the routine sends a run back and which checks that run's own token.
// Pages without a session go to /login; API calls get a 401.
import { password, readCookie, validToken } from './api/_lib/session.js';

export const config = { matcher: '/((?!login|api/login|api/answer$|favicon).*)' };

export default async function middleware(req) {
  const secret = password();
  const url = new URL(req.url);
  const isApi = url.pathname.startsWith('/api/');
  if (!secret) {
    const msg = 'Lookback is locked: LOOKBACK_PASSWORD isn’t set on this deployment.';
    return isApi ? Response.json({ error: msg }, { status: 503 }) : new Response(msg, { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  if (await validToken(secret, readCookie(req))) return; // let the request through
  if (isApi) return Response.json({ error: 'Signed out', signedOut: true }, { status: 401, headers: { 'cache-control': 'no-store' } });
  const to = new URL('/login/', url);
  to.searchParams.set('next', url.pathname + url.search);
  return Response.redirect(to, 302);
}
