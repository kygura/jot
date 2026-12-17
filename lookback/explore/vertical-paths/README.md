# Vertical paths

A phone-first take on the paths view. Open `index.html`.

- **Overview:** time runs down the page. The walked line is the spine; its colour follows the field of each thing the person did. Key paths branch off it at the year they opened, thicker and darker the better they fit. Quieter paths are faded stubs.
- **Node page:** tap a path to open it. You get the read for this person, their own words about it, the first month, what it takes, how it usually goes, who the field tends to reward, where it works, and sources. At the bottom, **Branches from here** lists the paths that share a field with it and open while it is open. Each one opens its own page, so you can follow a line as deep as it goes. Back and the breadcrumb step out, and the browser's back button works.
- **Character creation** (`#create`): five beats (origin, craft, first trial, the gamble, now), each answered in your own words. After each one the model reads everything so far and the sheet below fills in: a class, temperament, a fit bar per field, and trait scales between two plain poles. Tap a bar or a trait to see why, or the exact words it came from. Nothing is picked from a list. It needs the model, so it only reads inside claude.ai (`window.claude`); elsewhere it says so. Answers are kept in this browser. After beat five, **See your paths** opens the overview with fit taken from your sheet (paths aren't judged one by one yet).
- **Replay** (`#<profile>/scene`): how a stored profile's sheet was built, beat by beat, with the change at each step.
- **Fit** = half the reading's fit between this person and the path's field (`sheet.suits`), half the path's odds of sticking with it. It's still a heuristic, not a model of who each domain rewards.

## Profiles

Each file in `profiles/` is one person, and `index.html` loads each one with a `<script>` tag. `catalog.js` holds the paths every profile shares.

- `polymath.js`: the made-up example person from `next/` (Bahía Blanca, then Buenos Aires).
- `manchester.js`: a made-up person in south Manchester, 2016 to 2026: years of solo beat-making, a weekly blog that became a paid music-and-money newsletter, a trading journal that led to a funded account. Written so music, writing and markets fit high. Notebook in `tools/notebooks/manchester.txt`; it also carries a `scene` (the five beats and the sheet after each).

Outside `#create` the page makes no model calls. A profile is a reading produced ahead of time by the app's own prompts and checked by its own validators (`next/index.html?debug`). For `manchester.js`, the answers to prompt A (the read) and prompt B (each path) came from a stand-in model in a Claude Code session, as did the five scene sheets (`node tools/scene-tool.cjs prompts|finish`, checked by `scene.js`'s own `norm`). No web search was used, and the place and research steps (L, R, C, D) weren't run.

To add one:

```
mkdir /tmp/p && cp tools/notebooks/<name>.txt /tmp/p/notebook.txt
node tools/run.cjs A /tmp/p          # answer /tmp/p/A.prompt with a model -> /tmp/p/A.out (JSON)
node tools/run.cjs B /tmp/p          # answer each B-<i>.prompt -> B-<i>.out
node tools/run.cjs finish /tmp/p     # validates everything -> /tmp/p/reading.json
cd tools && node export.cjs profile .. <id> /tmp/p/reading.json "<Name>" "<one line>"
```

Then add `<script src="profiles/<id>.js"></script>` to `index.html`. To refresh `catalog.js` after `next/domains.js` or `next/paths.js` change, run `node export.cjs catalog ..` from `tools/`. The tools need Playwright.
