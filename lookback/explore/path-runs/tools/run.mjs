// Reads a stored text and reading, checks it the way the page does, runs a big batch and saves both for the page.
// usage: node tools/run.mjs runs/two-paths.json [worlds] [people]   -> runs/two-paths.js
import { readFileSync, writeFileSync } from 'node:fs';
import '../model.js';
import '../intent.js';
const [, , file, worlds, people] = process.argv, I = globalThis.LOOKBACK_INTENT, R = globalThis.LOOKBACK_RUNS;
const src = JSON.parse(readFileSync(file, 'utf8')), query = I.norm(src.reading, src.text);
const count = o => JSON.stringify(o).split('"quote":"').length - 1 - (JSON.stringify(o).split('"quote":""').length - 1);
console.log('quotes kept ' + count(query) + '/' + count(src.reading));
const b = R.batch(I.toRun(query), { worlds: +worlds || 200, people: +people || 100 });
for (let p; (p = b.step()) !== null;) console.log(Math.round(p * 100) + '%');
const result = JSON.parse(JSON.stringify(b.result(), (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(4) : v)));
const out = file.replace(/\.json$/, '.js');
writeFileSync(out, '// Written by tools/run.mjs from ' + file.split('/').pop() + '. Same seed, same result.\nglobalThis.LOOKBACK_STORED = ' + JSON.stringify({ text: src.text, readBy: src.readBy, query, result }) + ';\n');
for (const t of Object.values(result.tests)) console.log(t.verdict.padEnd(10), t.title + ' | ' + t.text);
console.log(result.lives.toLocaleString('en-US') + ' lives -> ' + out);
