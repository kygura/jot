# Lookback

A look-back tool for the years since 2016. Each domain (writing, music, markets, athletics, or one you add) gets a lane. Behind your own entries it draws that field's outside waves: movements, fads, market cycles, structural shifts.

For any year and domain it asks three things:

1. **Input.** Were you gathering the input the field demands and that you can't fake? For writing that's lived experience; for markets it's real risk, journaled; for athletics it's sprint and skill work, week after week.
2. **Place and temperament.** Were you where the field happens, with the temperament it rewards?
3. **Wave.** Was the field's wave quiet, rising, at the top, or falling?

You rate the first two from 0 to 3. The third comes from the wave data. When a year produced nothing, this shows whether you missed on effort, on place or on timing.

**Shared waves** (AI, crypto) run behind every lane, because they moved the ground whatever you were chasing. For each one you log when you first noticed it and how far you went.

**The fan.** From any year, every bet that was open fans out to when it closed. The path you actually walked (your main field each year) is one orange line through it: what entropy did, drawn.

**Temperament.** Read from your own record, not a questionnaire: staying power, how often your main field switched, breadth, how often waves pulled you in, follow-through on bets, and how deep you went when you noticed something. The same bet carries different odds for a drifter and for someone who digs in.

**Where paths intersect.** For each pair of fields (shared waves included) Lookback marks the years when both had a wave rising or at its top, names the waves on each side, and lists the researched crossing bets that join them, such as a markets newsletter or music for fitness content. A grid shows every pair across 2016 to now. A pair with no named bet may still be an opening nobody has named.

**Not done.** Omissions leave no trace, so Lookback lists them: bets on waves you had noticed, and bets in fields you were already working in, that you didn't take. Each shows roughly what it paid, typical and high.

**Judging attempts.** Outcomes are mostly luck. An attempt is scored on whether it was a reasonable bet given what you knew then, and on how long you kept drawing: years of real input in that field. Persistence buys more draws, not a guaranteed win.

**Research loops.** Opened inside Claude, the page can research for you. Claude uses your Exa search connector to build a new domain (profile, waves, bets) or to find more bets open in a given year. Results carry a tag and their sources. Opened as a plain file, these controls stay hidden.

**Branches.** Pick any year and Lookback lists the bets that were open then: who each one suited, what it cost, what was knowable at the time, the base rate, and the low, typical and high outcomes, with sources. It sets these against your own record for that year. Looking back, you mark which ones you took. On the current year it lists what is open now. "Seen but not taken" collects bets on waves you had already noticed before the bet closed.

## Files

- `index.html`: page and styles
- `lookback.js`: rendering, scoring, local storage, import/export
- `middleware.js`, `login/`, `api/login.js`, `api/_lib/session.js`: the password gate
- `sync.js`, `api/state.js`: syncing between devices
- `api/runs.js`, `api/mcp.js`, `api/_lib/runs.js`: simulation runs over an API
- `domains.js`: shared waves, domain profiles, wave curves and bets (researched, with sources and confidence levels)

## Run

Open `index.html` in a browser, or `npm install && npm run dev`. `npm run build` writes every page to `dist/` (Vite, multi-page); Vercel builds this folder and sends `/` to the current page in `next/`. Data lives in the browser's localStorage. Export it as JSON from the Setup section.

## Sign-in and sync

On Vercel the whole site sits behind one owner password (`middleware.js`). Without a session cookie, pages go to `/login/` and `/api/*` answers 401. Two settings in the Vercel project, for Production and Preview:

- `LOOKBACK_PASSWORD`: the password. Without it every page answers 503 (locked, not open). Changing it signs every device out.
- A Blob store connected to the project (Storage → Create → Blob), which sets `BLOB_READ_WRITE_TOKEN`. Without it the site still works, but nothing syncs.

`sync.js` keeps each app's localStorage keys (calendar in `next/`, vertical paths) in step with one private blob per app through `/api/state`: changes go up two seconds later, and a newer copy on the server replaces the local one when a page opens. Last write wins, so if two devices are edited offline, only the later edit is kept. `npm run dev` runs no middleware, but the API functions still check the session themselves.

## Runs API

Simulations (`explore/path-runs/`) run through an API, so a new one is a request, not a commit. Each run is stored whole in the Blob store under `runs/`: the words, the query, every range used, the seed and the results. It gets a page at `/explore/path-runs/?run=<id>`, behind the site password.

- `/api/mcp`: a connector for Claude, with `describe_model`, `run_simulation`, `get_run` and `list_runs`.
- `/api/runs`: the same over HTTP. `POST {text, query}` runs one, `GET` lists them, `GET ?id=` returns one, `GET ?model` lists the lanes and ranges.

Setup, once:

1. In the Vercel project, set `LOOKBACK_API_KEY` to a long random string (at least 24 characters; `openssl rand -hex 32`), then redeploy. Without it, key access answers 503. The key opens runs and nothing else. Changing it cuts off whoever had it.
2. Connect a Blob store, as above. Without one, runs still answer but aren't saved.
3. On claude.ai, add a custom connector with the URL `https://<your site>/api/mcp`. Choose request headers for sign-in and add `Authorization` with the value `Bearer <the key>`, or `x-api-key` with the key alone.

A query can add to the model for its own run: `ranges` change a figure, `fields` describe a new lane, `shocks` describe an event that moves the odds. `notes` in the answer says what was dropped or changed on the way in. There is no rate limit beyond the key, and one request is capped at about 5 million lives.

A query can also name `waves`: a lane, a source (Wikipedia page views, MusicBrainz releases by genre tag, or a FRED series) and what to look up. `api/_lib/live.js` fetches them when the run starts, along with software job postings, and the figures are saved with the run. If a source doesn't answer, the run goes ahead and `notes` says what was missing. Allow a minute or more.

## Wave data

Each wave is a list of `[decimal year, intensity 0–1]` points. The curves are estimates anchored on dated events, with sources and a confidence level on each wave. They are not measured series yet. Anything dated 2026 is the least verified. Several outcome figures and base rates are marked unknown, with a proxy where one exists.
