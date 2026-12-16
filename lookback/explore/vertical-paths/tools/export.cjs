// Writes the vertical page's data files from the live page's globals and a normalised reading.
// usage, from this folder:
//   node export.cjs catalog ..                                  -> ../catalog.js
//   node export.cjs profile .. <id> <reading.json|example> "<name>" "<blurb>"  -> ../profiles/<id>.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [, , what, out, id, src, name, blurb] = process.argv;
const PAGE = 'file://' + path.resolve(__dirname, '../../../next/index.html') + '?debug';
const clip = (s, n) => (typeof s === 'string' ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : undefined);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.route(/fonts\./, r => r.abort());
  await p.goto(PAGE); await p.waitForFunction(() => window.__lookbackPrompts);
  if (what === 'catalog') {
    const c = await p.evaluate(() => {
      const PA = window.LOOKBACK_PATHS || {}, bets = [], fields = {};
      const add = (bt, kind, home, fs) => {
        const pa = PA[bt.id] || {};
        bets.push({ id: bt.id, t: bt.title, a: bt.open[0], z: bt.open[1], kind, home, fields: fs, who: bt.who, cost: bt.cost, evidenceThen: bt.evidenceThen, baseRate: bt.baseRate, outcomes: bt.outcomes, sources: (bt.sources || []).slice(0, 4), takes: pa.takes || null, placeNote: pa.placeNote, hubs: pa.hubs });
      };
      (window.LOOKBACK_SHARED || []).forEach(s => { fields[s.id] = { name: s.name, temperament: s.temperament || null }; (s.bets || []).forEach(bt => add(bt, 'shared', s.id, [s.id])); });
      (window.LOOKBACK_DOMAINS || []).forEach(d => { fields[d.id] = { name: d.name, temperament: d.temperament || null }; (d.bets || []).forEach(bt => add(bt, 'domain', d.id, [d.id])); });
      (window.LOOKBACK_CROSSINGS || []).forEach(bt => { const fs = (bt.domains || ['writing']).slice(); add(bt, 'cross', fs[0], fs.concat(bt.shared || []).filter((f, i, a) => a.indexOf(f) === i)); });
      return { fields, bets };
    });
    c.bets.forEach(x => { x.who = clip(x.who, 260); x.cost = clip(x.cost, 300); x.evidenceThen = clip(x.evidenceThen, 300); x.baseRate = clip(x.baseRate, 300); x.placeNote = clip(x.placeNote, 300); x.hubs = clip(x.hubs, 260); if (x.outcomes) for (const k in x.outcomes) x.outcomes[k] = clip(x.outcomes[k], 220); });
    for (const k in c.fields) { const t = c.fields[k].temperament; c.fields[k].temperament = typeof t === 'string' ? clip(t, 400) : t ? clip(JSON.stringify(t), 400) : null; }
    fs.writeFileSync(path.join(out, 'catalog.js'), '// Shared path catalog for the vertical page, exported from next/domains.js and next/paths.js.\nwindow.LOOKBACK_CATALOG = ' + JSON.stringify(c) + ';\n');
    console.log('catalog', c.bets.length, 'bets', Object.keys(c.fields).length, 'fields', 'temperament sample:', JSON.stringify(Object.values(c.fields)[3].temperament).slice(0, 160));
  } else {
    const rd = src === 'example' ? null : JSON.parse(fs.readFileSync(src, 'utf8'));
    const prof = await p.evaluate(rd => {
      rd = rd || window.__lookbackPrompts.exampleReading;
      const A = rd.A, S = A.sheet || {};
      return {
        archetype: S.archetype || '', temperament: S.temperament || '', profile: S.profile || '',
        suits: Object.fromEntries((S.suits || []).map(s => [s.domain, s.fit])),
        traits: (S.traits || []).map(t => ({ name: t.name, level: t.level })),
        extraFields: A.extraFields.map(f => ({ id: f.id, name: f.name })),
        extraPaths: A.extraPaths.map(x => ({ id: x.id, t: x.title, home: x.field, fields: [x.field], a: x.open[0], z: x.open[1], kind: 'extra' })),
        places: A.places.map(x => ({ where: x.where, from: x.from, to: x.to })),
        entries: A.entries.map(e => ({ year: e.year, field: e.field, kind: e.kind, pathId: e.pathId, quote: e.quote })),
        paths: Object.fromEntries(Object.entries(rd.paths).map(([k, r]) => [k, { open: r.open, cost: r.cost, odds: r.odds, worth: r.worth, walked: r.walked, regret: r.regret, why: r.why, regretWhy: r.regretWhy, firstMonth: r.firstMonth, leans: r.leans }]))
      };
    }, rd);
    prof.id = id; prof.name = name; prof.blurb = blurb;
    fs.mkdirSync(path.join(out, 'profiles'), { recursive: true });
    fs.writeFileSync(path.join(out, 'profiles', id + '.js'), '// Profile for the vertical page: a reading produced by the app\'s own prompts and validators.\n(window.LOOKBACK_PROFILES = window.LOOKBACK_PROFILES || []).push(' + JSON.stringify(prof) + ');\n');
    console.log('profile', id, 'entries', prof.entries.length, 'paths', Object.keys(prof.paths).length, 'suits', JSON.stringify(prof.suits));
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
