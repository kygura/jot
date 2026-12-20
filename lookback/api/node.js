// POST /api/node: one model call that reads a character (sheet, answers, notebook) and returns either
// an updated sheet with the next open question, the root paths of their timeline, or the paths that
// branch from a node they opened. Needs ANTHROPIC_API_KEY in the Vercel project's environment.
import Anthropic from '@anthropic-ai/sdk';
import { betaStandardSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/beta/standard-schema';
import { readInput, request, finish } from './_lib/gen.js';
import { signedIn } from './_lib/session.js';

const MAX_BODY = 60000;
const json = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
// only pages served from this deployment (or a local dev server) may call it
function allowed(req) {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try { const o = new URL(origin), self = new URL(req.url); return o.host === self.host || o.hostname === 'localhost' || o.hostname === '127.0.0.1'; } catch (e) { return false; }
}

export default {
  async fetch(req) {
    if (req.method !== 'POST') return json(405, { error: 'POST only' });
    if (!allowed(req)) return json(403, { error: 'Not from this site' });
    if (!await signedIn(req)) return json(401, { error: 'Signed out', signedOut: true });
    if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) return json(503, { error: 'The model isn’t set up on this deployment yet (no API key).' });
    const text = await req.text();
    if (text.length > MAX_BODY) return json(413, { error: 'Too much text in one request' });
    let body; try { body = JSON.parse(text); } catch (e) { return json(400, { error: 'Bad JSON' }); }
    const inp = readInput(body);
    if (!inp) return json(400, { error: 'Nothing to read' });
    const { schema, prompt } = request(inp);
    const client = new Anthropic();
    try {
      const msg = await client.beta.messages.parse({
        model: 'claude-opus-5-5',
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default', // a policy decline is retried server-side on a model chosen by category
        output_config: { effort: 'medium', format: betaStandardSchemaOutputFormat(schema) },
        messages: [{ role: 'user', content: prompt }]
      });
      if (msg.stop_reason === 'refusal') return json(422, { error: 'The model declined to read this.' });
      if (msg.stop_reason === 'max_tokens' || !msg.parsed_output) return json(502, { error: 'The read came back incomplete. Try again.' });
      return json(200, finish(inp, msg.parsed_output));
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json(429, { error: 'Busy right now. Try again in a minute.' });
      if (e instanceof Anthropic.AuthenticationError) return json(503, { error: 'The model key on this deployment isn’t valid.' });
      if (e instanceof Anthropic.APIError) return json(502, { error: 'The model call failed (' + (e.status || 'network') + ').' });
      return json(500, { error: 'Something broke while reading.' });
    }
  }
};
