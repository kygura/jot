// Takes the pictures in pictures/ from the page itself, with the stored run.
// usage: node tools/pictures.mjs   (needs Playwright)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const at = p => new URL(p, import.meta.url), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 });
await pg.goto(at('../index.html').href);
await pg.evaluate(() => document.fonts.ready);
await pg.addStyleTag({ content: 'section{margin:0;padding:20px}.top{display:none!important}' });
for (const n of ['start', 'waves', 'shock', 'entry', 'people', 'moves', 'luck', 'claims']) await pg.locator('#f-' + n).screenshot({ path: at('../pictures/' + n + '.png').pathname });
await b.close();
