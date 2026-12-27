// The routine's tool (prompts/routine.md). Needs only Node: it fetches, simulates and sends a run back.
//   node answer.mjs read <dir>          how to read the question into a query
//   node answer.mjs model               lanes, ranges and claims the model has
//   node answer.mjs run <dir>           query.json -> run.json, and a summary to write from
//   node answer.mjs send <dir> [pr]     answer.txt and run.json -> the server
//   node answer.mjs fail <dir>          reason.txt -> the server
// <dir> holds job.json, the JSON from the run's text. The token in it goes to BASE and nowhere else.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { live } from '../../../api/_lib/live.js';
import { VERSION, check, simulate, brief, model, reading } from '../../../api/_lib/sim.js';

const BASE = process.env.LOOKBACK_TEST_BASE || 'https://lookback-steel.vercel.app';
const [, , what, dir, pr] = process.argv, at = f => join(dir, f), text = f => readFileSync(at(f), 'utf8'), json = f => JSON.parse(text(f));
const stop = m => { console.error(m); process.exit(1); };

async function post(body) {
  for (let i = 0; ; i++) {
    let r, m;
    try { r = await fetch(BASE + '/api/answer', { method: 'POST', redirect: 'error', headers: { authorization: 'Bearer ' + json('job.json').token, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(130000) }); m = await r.json().catch(() => ({})); }
    catch (e) { m = { error: 'the server didn’t answer' }; }
    if (r && r.ok) return console.log('Saved. Run ' + m.id + ' is ' + m.status + '.');
    if (r && r.status === 409) stop('409: ' + m.error); // answered before, perhaps by a try that seemed to fail
    // 425: the site is still on another version of the model, as it is for a minute or two after a merge
    if ((!r || r.status === 425 || r.status >= 500) && i < 18) { await new Promise(x => setTimeout(x, 20000)); continue; }
    stop((r ? r.status : 'No reply') + ': ' + m.error);
  }
}

if (what === 'model') console.log(JSON.stringify(model(), null, 1));
else if (what === 'read') console.log(reading(json('job.json').question));
else if (what === 'run') {
  const job = json('job.json'), raw = job.query || (existsSync(at('query.json')) ? json('query.json') : stop('Write query.json first.'));
  let c; try { c = check(raw, job.question); } catch (e) { stop(e.message); }
  const doc = simulate(c, await live(c.query));
  writeFileSync(at('run.json'), JSON.stringify({ version: VERSION, query: raw, data: doc.data }));
  console.log(JSON.stringify(brief(doc), null, 1));
} else if (what === 'send') await post({ ...json('run.json'), answer: text('answer.txt'), ...(pr ? { pr } : {}) });
else if (what === 'fail') await post({ failed: text('reason.txt') });
else stop('read, model, run, send or fail');
