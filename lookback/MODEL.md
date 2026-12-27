# Lookback: the factor model (draft for review)

Before any more screens: what decides whether a path was open to someone, and whether it was worth walking. Nothing here is built yet.

## The three questions per path

For a path P (a bet like "start a paid newsletter", "go deep on calisthenics", "trade crypto") at a time t, for a person X:

1. **Was it open to X?** Could X actually have walked it then, or was a door shut?
2. **What would it have taken from X?** The same bet costs different people very different amounts.
3. **What would it have given X, by X's own measure?** A big outcome can be worth little if it ate what X cares about.

The old pages answered none of these for a person. They gave the field's online average and called it a judgment.

## Factors

Every factor is a fuzzy filter. Nothing is a hard rule or a gate. A factor can bear on any of three things, by degree:
- **openness:** how reachable the path was
- **cost:** what the path takes from this person
- **odds:** how likely they keep at it long enough for luck to land

A factor that looks like a wall, such as a legal ban or an age cutoff, still only makes a path very hard. People route around these with a VPN, a move or a late start, at a price.

| Factor | What it is | Mostly moves | Where it comes from |
|---|---|---|---|
| **Time / wave** | Where the field's wave was: rising, peak, falling | Sets how big the room is | Research (already mapped: 4 fields, 3 shared waves) |
| **Input** | The thing you can't fake: hours, reps, pages, trades logged | Odds, cost | The person's record |
| **Temperament** | Risk appetite, tolerance for obscurity and slow feedback, solitude vs crowd, need for structure, how they react to losing | Odds | The person's record (what they kept doing, what they dropped and when) plus their own words. Never a quiz score. |
| **Class and economic position** | Runway (months you can go without income), savings you can risk, debt, family who depend on you or who catch you | Cost, openness (capital minimums, unpaid internships, tuition) | The person |
| **Culture** | What the people around you reward or punish: family expectations (degree first), what counts as a real job, local taste, whether the field has status where you live | Cost (social), odds | The person, plus research on the local scene |
| **Place** | Local scene and institutions, legal access (exchanges, brokers, betting), whether you can get paid from abroad, currency, cost of living | Openness, cost | Research, keyed to where the person actually was |
| **Language and reach** | Which audiences you can reach in your own voice | Openness: strong for writing and rap, negligible for sprinting | The person |
| **Body and age** | Physical capacity, injury, age windows (college sport, early-career hiring) | Openness and odds in athletics, cost elsewhere | The person, plus research on age curves |
| **Network** | People who can open a door: an editor, a producer, a coach, a trader | Openness, cost (lowers it) | The person |
| **Obligations and health** | Dependents, illness, care duties, a job you can't drop | Cost, openness | The person |
| **What was knowable** | What X had noticed, and how deep they went | Decides whether a missed bet was a real omission or an invisible one | The person's record (noticed / read / tried / went deep) |
| **Draws** | How many attempts, how long they persisted | Turns odds into outcomes | The person's record |

## How they combine

They don't add up into a single score, and none of them is decisive alone.

- **Openness for X** = how reachable the path was, a matter of degree. Each factor narrows or widens it. Several factors pulling the same way can make a path nearly closed, but the tool never treats it as closed.
- **Cost to X** = the path's own demands (hours, years, money at risk, body, strain on ties, how reversible it is), priced in X's terms. Three years without income costs a different amount to someone with six months of runway than to someone living at home with no debt.
- **Odds for X** = the field's base rate, moved by fit (temperament, input, network) and by draws. Mostly luck, but persistence buys more draws.
- **Worth to X** = what the outcomes buy (money, freedom, craft, standing, health, meaning) weighed against what the cost takes, using **X's own weights**. The tool asks for the weights; it doesn't guess them.

The verdict on a past move is about the process: was it a reasonable bet given what X knew, could afford and wanted, and did X keep at it? The verdict is not about whether it paid off.

## What the tool can and can't know

Three sources, kept apart and labelled on screen:

1. **Research:** waves, bets, base rates, outcomes, place facts. It can be checked and cited.
2. **The person's record:** what they did, when and how much. It is entered by them.
3. **The person's own statements:** runway, obligations, what they want, how they'd describe their temperament. Also entered by them.

Anything in the person's column that hasn't been entered stays blank and the tool says so. It doesn't fill it from averages.

## What's mapped and what isn't

- **Fetched:** waves from 2016 to today for writing, music, markets, athletics, AI, crypto and the conventional path (`api/_lib/waves.js`).
- **Mapped (research, December 2026):** 69 bets with cost, what was knowable, base rate and low/typical/high outcomes. A first pass at each bet's process (hours, years, money, body, ties, reversibility, what it leaves, what the good outcome buys), mostly medium to low confidence.
- **Not mapped:** everything on the person's side, and how each bet depends on each factor (how strongly each factor moves its openness, cost and odds). Place is a list of factors, not data.

## Questions for you

Answered: every factor is a fuzzy filter. There are no gates.

1. Temperament: read from the record only, or the record plus your own words?
2. Class: is runway plus obligations enough, or do you want the fuller picture (family money, schooling, who you could call)?
3. "Worth it": should the tool ask for your weights once (money, freedom, craft, standing, health, people), or per path?
4. Anything missing from the table?
