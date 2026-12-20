# Vertical paths

A phone-first take on the paths view. Open `index.html`.

- **Overview:** time runs down the page. The walked line is the spine; its colour follows the field of each thing the person did. Key paths branch off it at the year they opened, thicker and darker the better they fit. Quieter paths are faded stubs.
- **Open a node:** the timeline never moves. On a phone, tapping a path slides up a sheet over it; on a wide screen, hovering shows a short peek and clicking opens a side panel. The sheet says what the path is for this person, then **Branches from here**: paths the model grows there and then from the character's sheet, answers and notebook (`/api/node`). Tap a branch to step into it inside the same sheet; the breadcrumb and ‹ step back out, × or a tap outside closes, and the browser's back button follows along. Grown branches show as twigs off the opened lane and stay in this browser. If the model can't be reached, the sheet falls back to catalog paths that share a field, with a retry.
- **Character** (`#create`): five open questions (origin, craft, first trial, the gamble, now), each answered in your own words. After each one the model fills in the sheet: class, temperament, a fit bar per field, trait scales with the exact words behind them. After the fifth, the model keeps asking open questions aimed at what your writing hasn't shown yet (up to twelve in all). Nothing is picked from a list. **See your paths** builds the "You" timeline: its root paths are grown from your sheet, answers and notebook.
- **Notebook** (`#notebook`): free, fuzzy writing, dates as vague as you like. It stays in this browser and goes with every read.
- **Replay** (`#<profile>/scene`): how a stored profile's sheet was built, beat by beat.
- **Fit** = half the sheet's fit for the path's fields, half the path's odds of sticking with it. A heuristic.

## The model

`/api/node` (`lookback/api/node.js`, prompts and checks in `lookback/api/_lib/gen.js`) makes one Claude call per read: `sheet` (fill the sheet, ask the next question), `roots` (the paths of a new timeline) or `children` (branches of an opened node). It needs `ANTHROPIC_API_KEY` in the Vercel project's environment variables; without it the endpoint answers 503 and the page says so. The browser sends only the character (sheet, answers, notebook) and the trail of opened nodes; prompts are built on the server. Quotes the model returns are kept only if they appear word for word in the person's writing, and years, odds and worth are clamped. Calls are refused from other sites, but there's no rate limit, so anyone on the site can spend on the key.

## Profiles

Each file in `profiles/` is one person, and `index.html` loads each one with a `<script>` tag. `catalog.js` holds the paths every profile shares.

- `polymath.js`: the made-up example person from `next/` (Bahía Blanca, then Buenos Aires).
- `manchester.js`: a made-up person in south Manchester, 2016 to 2026: years of solo beat-making, a weekly blog that became a paid music-and-money newsletter, a trading journal that led to a funded account. Written so music, writing and markets fit high. Notebook in `tools/notebooks/manchester.txt`; it also carries a `scene` (the five beats and the sheet after each).

A stored profile is a reading produced ahead of time by the app's own prompts and checked by its own validators (`next/index.html?debug`). For `manchester.js`, the answers to prompt A (the read) and prompt B (each path) came from a stand-in model in a Claude Code session, as did the five scene sheets (`node tools/scene-tool.cjs prompts|finish`, checked by `scene.js`'s own `norm`). No web search was used, and the place and research steps (L, R, C, D) weren't run.

To add one:

```
mkdir /tmp/p && cp tools/notebooks/<name>.txt /tmp/p/notebook.txt
node tools/run.cjs A /tmp/p          # answer /tmp/p/A.prompt with a model -> /tmp/p/A.out (JSON)
node tools/run.cjs B /tmp/p          # answer each B-<i>.prompt -> B-<i>.out
node tools/run.cjs finish /tmp/p     # validates everything -> /tmp/p/reading.json
cd tools && node export.cjs profile .. <id> /tmp/p/reading.json "<Name>" "<one line>"
```

Then add `<script src="profiles/<id>.js"></script>` to `index.html`. To refresh `catalog.js` after `next/domains.js` or `next/paths.js` change, run `node export.cjs catalog ..` from `tools/`. The tools need Playwright.
