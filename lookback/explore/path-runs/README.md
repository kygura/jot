# Path runs

Compares life paths by running many made-up lives through each one. Open `index.html`: it shows a stored run of the arts against the sciences, 2018 to 2026, and runs new queries in the browser.

![Odds of a living by start year](pictures/start.png)

## From words to a run

1. **Read.** Your text becomes a structured query: lanes, start years, made-up people, when AI arrives, claims to test, what was left out, and what was unclear. A quote is kept only if it appears word for word in your text.
2. **Edit.** Change any part, or paste the query as JSON. `index.html#q=<url-encoded JSON>` opens with a query loaded.
3. **Run.** The page draws the results and gives each claim a verdict.

Who reads depends on where the page is:

- On the deployed site, **Ask Claude** sends the question to a Claude routine, which reads it, runs it and writes an answer. See Runs in the main README.
- On claude.ai, Claude reads the text through the artifact's `sample` capability and the page runs the query itself.
- Otherwise the page matches words. That finds what is named and misses what is implied.

New runs don't belong in this folder. They are saved on the server and open with `?run=<id>`. The stored example is only what the page shows before you ask for anything.

## The model (`model.js`)

One person walks one lane, quarter by quarter. In the audience lanes (music, following, writing, own software, athletics, crypto trading) they keep trying until a living arrives or they stop. In the job lanes they learn, look, then work. The same person meets the same luck with and without AI, so the gap between the two is AI alone.

## Waves

No wave is written into the model. A query names where to look and `api/_lib/live.js` fetches it for that run: Wikipedia page views (attention, from mid-2015), MusicBrainz releases by genre tag (how crowded it got) or a FRED series such as Bitcoin's price. Hiring demand is fetched the same way. The curve's shape and dates come from the source. How much a wave helps someone riding it is a guess, with its range in `PARAMS`.

The browser can't reach these sources itself, so a page opened as a file runs new waves only from figures already stored.

## Ranges and verdicts

Every number is a low to high range in `PARAMS`, marked as sourced, a judgement a source points towards (`leaning`), or a guess (`assumption`). Most are not sourced. Each batch draws many versions from those ranges, so results come out as a spread.

Verdicts: **holds** (true in 80% of versions or more), **disagrees** (20% or fewer), **open** (between), **built in** (the answer mostly follows from a range the model was given) and **not tested**.

What to keep in mind:

- It compares paths. It isn't fitted to anyone and can't predict a life.
- Starts from 2021 run past today, on guesses.
- Leaving a degree counts as leaving the path, even if the next thing goes well.
- Hiring data is American and before 2020 it is taken as level.

Raise `VERSION` when a change would give the same query a different result. Saved runs keep their own ranges and results.

## Tools

- `tools/answer.mjs` is what the routine uses: `read`, `model`, `run`, `send`, `fail`.
- `node tools/run.mjs runs/two-paths.json` reruns the stored batch (about a minute, and it fetches fresh figures, so results can shift a little) and writes `runs/two-paths.js`.
- `node tools/pictures.mjs` retakes `pictures/` from the page. Needs Playwright.
