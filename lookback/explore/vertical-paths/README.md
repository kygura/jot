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

- `speculator-run1.js` (Speculator): the first run of the live flow, the same steps a new "You" goes through: the sheet after each of seven answers (five beats, then two questions the model asked), the timeline roots, four branches under each root and a second level under three of them. The person is made up (south Manchester, 2016 to 2026: beats, a music-and-money newsletter, a funded trading account). With no API credits, the model's side was written by hand in a Claude Code session against the exact prompts `/api/node` builds. Every answer then went through the endpoint's own schema and validators (`api/_lib/gen.js`), which keep only quotes that appear word for word in the person's writing. Inputs and raw outputs are in `tools/sim/speculator-run1/`; rebuild with `node tools/sim-tool.mjs build tools/sim/speculator-run1 profiles/speculator-run1.js`. Its stored branches seed the page's store once per `genVersion`, so opening a node shows them without a model call.

- `polymath-run1.js` (Polymath): the same flow for the calendar app's example person (Bahía Blanca, then Buenos Aires; beats, newsletters, a bookshop job, AI scripts). Its notebook is the dated text from `next/example.js`; the seven answers were written in that person's voice from it. Inputs and raw outputs are in `tools/sim/polymath-run1/`.

The hand-built examples (`polymath.js`, the first `manchester.js`) are gone. Production carries only these runs. Profiles are named for the kind of path they show, not for where the person lives; place stays in the data as an input.

To play a new run: write `tools/sim/<name>/input.json` (`id`, `name`, `blurb`, `places`, `notebook`, `answers`), then repeat `node tools/sim-tool.mjs prompt tools/sim/<name>` and save the answer to the printed step as `out/<step>.json` until the run is complete. Add `out/kids-<node id>.json` for any node you want a deeper level under, then build.

The older tools below (`run.cjs`, `scene-tool.cjs`) read a notebook through the calendar app's prompts instead.

To add one:

```
mkdir /tmp/p && cp tools/notebooks/<name>.txt /tmp/p/notebook.txt
node tools/run.cjs A /tmp/p          # answer /tmp/p/A.prompt with a model -> /tmp/p/A.out (JSON)
node tools/run.cjs B /tmp/p          # answer each B-<i>.prompt -> B-<i>.out
node tools/run.cjs finish /tmp/p     # validates everything -> /tmp/p/reading.json
cd tools && node export.cjs profile .. <id> /tmp/p/reading.json "<Name>" "<one line>"
```

Then add `<script src="profiles/<id>.js"></script>` to `index.html`. To refresh `catalog.js` after `next/domains.js` or `next/paths.js` change, run `node export.cjs catalog ..` from `tools/`. The tools need Playwright.
