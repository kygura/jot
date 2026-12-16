// Harness: builds the page's real prompts for a notebook and runs answers through the page's own validators.
// usage (WORK is a scratch folder holding notebook.txt; answers are written there by whatever model you use):
//   node run.cjs A WORK       -> WORK/A.prompt
//   node run.cjs B WORK       -> needs WORK/A.out; writes WORK/B-<i>.prompt
//   node run.cjs finish WORK  -> needs WORK/A.out and WORK/B-*.out; writes WORK/reading.json
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const step = process.argv[2], DIR = path.resolve(process.argv[3] || '.');
const PAGE = 'file://' + path.resolve(__dirname, '../../../next/index.html') + '?debug';
const text = fs.readFileSync(path.join(DIR, 'notebook.txt'), 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.route(/fonts\./, r => r.abort());
  await p.goto(PAGE); await p.waitForFunction(() => window.__lookbackPrompts);
  if (step === 'A') {
    fs.writeFileSync(path.join(DIR, 'A.prompt'), await p.evaluate(t => window.__lookbackPrompts.A(t), text));
  } else if (step === 'B') {
    const rawA = JSON.parse(fs.readFileSync(path.join(DIR, 'A.out'), 'utf8'));
    const r = await p.evaluate(({ t, rawA }) => {
      const P = window.__lookbackPrompts, rd = P.norm.reading({ A: rawA, paths: {} }, t);
      if (!rd) return { err: 'normReading rejected A' };
      const d = P.dump(t, rd, false);
      return { B: d.B, A: rd.A, n: P.ctx(rd) };
    }, { t: text, rawA });
    if (r.err) throw new Error(r.err);
    r.B.forEach((c, i) => fs.writeFileSync(path.join(DIR, 'B-' + i + '.prompt'), c.prompt));
    console.log('A ok: entries', r.A.entries.length, 'extraPaths', r.A.extraPaths.length, 'archetype', r.A.sheet && r.A.sheet.archetype, '| bets', r.n, '| B chunks', r.B.map(c => c.ids.length));
  } else if (step === 'finish') {
    const rawA = JSON.parse(fs.readFileSync(path.join(DIR, 'A.out'), 'utf8'));
    const outs = fs.readdirSync(DIR).filter(f => /^B-\d+\.out$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
    const raw = Object.assign({}, ...outs);
    const r = await p.evaluate(({ t, rawA, raw }) => {
      const P = window.__lookbackPrompts, rd0 = P.norm.reading({ A: rawA, paths: {} }, t);
      const rd = P.norm.reading({ A: rawA, paths: raw }, t);
      P.ctx(rd);
      return { rd, asked: Object.keys(raw).length, kept: Object.keys(rd.paths).length };
    }, { t: text, rawA, raw });
    fs.writeFileSync(path.join(DIR, 'reading.json'), JSON.stringify(r.rd));
    console.log('paths answered', r.asked, 'kept by validator', r.kept);
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
