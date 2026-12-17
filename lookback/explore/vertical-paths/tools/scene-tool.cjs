// Pre-plays the character creation scene for a profile.
// usage: node scene-tool.cjs prompts <beats.json> <catalog.js> <workdir>   -> workdir/S-<n>.prompt (n = 1..5)
//        node scene-tool.cjs finish  <beats.json> <workdir>                -> workdir/scene.json (validated sheets)
const fs = require('fs'), path = require('path'), vm = require('vm');
const here = __dirname;
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'scene.js'), 'utf8'), ctx);
const S = ctx.window.LOOKBACK_SCENE;
const [, , step, beatsFile, a3, a4] = process.argv;
const beats = JSON.parse(fs.readFileSync(beatsFile, 'utf8'));
const answers = beats.map(b => b.text);
if (step === 'prompts') {
  const cx = { window: {} }; vm.createContext(cx); vm.runInContext(fs.readFileSync(a3, 'utf8'), cx);
  const rewards = rewardsFrom(cx.window.LOOKBACK_CATALOG);
  for (let n = 1; n <= answers.length; n++) fs.writeFileSync(path.join(a4, 'S-' + n + '.prompt'), S.prompt(answers.slice(0, n), rewards));
  console.log('wrote', answers.length, 'prompts');
} else if (step === 'finish') {
  const out = beats.map((b, i) => {
    const raw = JSON.parse(fs.readFileSync(path.join(a3, 'S-' + (i + 1) + '.out'), 'utf8'));
    const sheet = S.norm(raw, answers.slice(0, i + 1));
    if (!sheet) throw new Error('sheet ' + (i + 1) + ' rejected');
    const kept = sheet.traits.filter(t => t.quote).length, asked = (raw.traits || []).filter(t => t && t.quote).length;
    console.log('beat', i + 1, b.key, '|', sheet.klass, '|', sheet.multiclass.slice(0, 3).map(m => m.domain + ' ' + m.fit).join(', '), '| quotes kept', kept + '/' + asked);
    return { key: b.key, text: b.text, sheet };
  });
  fs.writeFileSync(path.join(a3, 'scene.json'), JSON.stringify(out));
}
function rewardsFrom(cat) {
  const r = {};
  for (const id of S.DOMAINS) { const f = cat.fields[id]; let t = f && f.temperament; try { t = t && t[0] === '[' ? JSON.parse(t) : t; } catch (e) { /* keep text */ } r[id] = t || null; }
  return r;
}
module.exports = { rewardsFrom };
