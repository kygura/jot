# Lookback

A look-back tool for the years since 2016. Each domain (writing, music, markets, athletics, or one you add) gets a lane. Behind your own entries it draws that field's outside waves: movements, fads, market cycles, structural shifts.

For any year and domain it asks three things:

1. **Input.** Were you gathering the input the field demands and that you can't fake? For writing that's lived experience; for markets it's real risk, journaled; for athletics it's sprint and skill work, week after week.
2. **Place and temperament.** Were you where the field happens, with the temperament it rewards?
3. **Wave.** Was the field's wave quiet, rising, at the top, or falling?

You rate the first two from 0 to 3. The third comes from the wave data. When a year produced nothing, this shows whether you missed on effort, on place or on timing.

**Shared waves** (AI, crypto) run behind every lane, because they moved the ground whatever you were chasing. For each one you log when you first noticed it and how far you went.

**Branches.** Pick any year and Lookback lists the bets that were open then: who each one suited, what it cost, what was knowable at the time, the base rate, and the low, typical and high outcomes, with sources. It sets these against your own record for that year. Looking back, you mark which ones you took. On the current year it lists what is open now. "Seen but not taken" collects bets on waves you had already noticed before the bet closed.

## Files

- `index.html`: page and styles
- `lookback.js`: rendering, scoring, local storage, import/export
- `domains.js`: shared waves, domain profiles, wave curves and bets (researched, with sources and confidence levels)

## Run

Open `index.html` in a browser. No build step. Data stays in the browser's localStorage. Export it as JSON from the Setup section.

## Wave data

Each wave is a list of `[decimal year, intensity 0–1]` points. The curves are estimates anchored on dated events, with sources and a confidence level on each wave. They are not measured series yet. Anything dated 2026 is the least verified. Several outcome figures and base rates are marked unknown, with a proxy where one exists.
