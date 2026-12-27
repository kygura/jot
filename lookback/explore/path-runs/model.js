// The run model: one made-up person walks one lane, quarter by quarter, from one start year. Thousands of
// such lives make a batch. Nothing here is fitted to a person. Every number the model leans on is in PARAMS
// as a low-high range with its source, or marked as an assumption. A batch draws many "worlds" from those
// ranges, so results come out as a spread: luck inside a world, and what nobody knows across worlds.
// Plain script: the page loads it with <script>, node imports it for its globals.
(function () {
  'use strict';
  const NOW = 2026.95, LIVING = 44000, SHOCK = 2022.9;

  // ---- sources (read December 2026)
  const SRC = {
    fred: ['Indeed software postings, via FRED', 'https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE'],
    canaries: ['Stanford, Canaries, Aug 2026', 'https://digitaleconomy.stanford.edu/news/canariesaug26/'],
    canariesTiming: ['Stanford on timing, Feb 2026', 'https://digitaleconomy.stanford.edu/news/canaries-interest-rates-and-timinga-more-on-recent-drivers-of-employment-changes-for-young-workers'],
    fed: ['NY Fed, outcomes by major', 'https://www.newyorkfed.org/research/college-labor-market'],
    nces: ['NCES, STEM attrition 2003-09', 'https://nces.ed.gov/pubs2014/2014001rev.pdf'],
    nsb: ['NSF, STEM persistence 2021', 'https://ncses.nsf.gov/pubs/nsb20261/table/TAL-14'],
    ditto: ['Ditto, 5,039 independent artists, 2026', 'https://dittomusic.com/en/independent-music-report-2026'],
    spotify: ['Spotify payouts 2025, via MBW', 'https://musicbusinessworldwide.com/80-artists-generated-10m-each-from-spotify-last-year-1500-generated-1m-heres-the-full-breakdown'],
    authors: ['Authors Guild income survey 2023', 'https://authorsguild.org/news/key-takeaways-from-2023-author-income-survey/'],
    creators: ['NeoReach creator earnings 2025', 'https://www.netinfluencer.com/over-half-of-full-time-creators-earn-below-us-living-wage-despite-250b-industry-neoreach-finds/'],
    apps: ['RevenueCat subscription apps 2026', 'https://www.revenuecat.com/state-of-subscription-apps-2026/'],
    deezer: ['Deezer AI uploads, via TechCrunch, Jul 2026', 'https://techcrunch.com/2026/07/21/music-streamer-deezer-says-more-than-50-of-daily-uploads-are-ai-generated/'],
    cisac: ['CISAC forecast to 2028', 'https://www.cisac.org/Newsroom/news-releases/global-economic-study-shows-human-creators-future-risk-generative-ai'],
    freelance: ['Demirci, Hannane & Zhu, 2025', 'https://pubsonline.informs.org/doi/10.1287/mnsc.2024.05420'],
    upwork: ['Hui, Reshef & Zhou, Upwork', 'https://www.cesifo.org/DocDL/cesifo1_wp10601.pdf'],
    metr: ['METR, Feb 2026', 'https://metr.org/blog/2026-02-24-uplift-update/'],
    slop: ['Kapwing, AI video in new feeds', 'https://kapwing.com/blog/ai-slop-report-the-global-rise-of-low-quality-ai-videos/'],
    luck: ['Janosov et al., luck in creative careers', 'https://ar5iv.labs.arxiv.org/html/1909.07956'],
    happy: ['Steiner & Schneider, The happy artist', 'https://ideas.repec.org/a/kap/jculte/v37y2013i2p225-246.html'],
    poropat: ['Poropat 2009, personality and grades', 'https://research-repository.griffith.edu.au/items/6bf37c65-b7fa-5f87-9046-89ba519cf530'],
    feist: ['Feist 1998, personality in art and science', 'https://journals.sagepub.com/doi/10.1207/s15327957pspr0204_5'],
    track: ['USATF Foundation survey, via CNN, 2012', 'https://money.cnn.com/2012/07/10/news/economy/olympic-athletes-financial/'],
    daytrade: ['Chague et al., day trading for a living', 'https://econpapers.repec.org/paper/spawpaper/2019wpecon47.htm']
  };

  // ---- the ranges. basis: 'sourced' (the range is the source's own figures), 'leaning' (a source points
  // the way, the range is a judgement) or 'assumption' (no figure found)
  const P = (id, group, lo, hi, what, basis, src, log) => ({ id, group, lo, hi, what, basis, src: src || [], log: !!log });
  const PARAMS = [
    // chance of a living (44k a year from the lane) by year six for an average starter who never quits
    P('liveArtist', 'Making a living', 0.01, 0.06, 'Recording artist: makes a living by year six if they never quit. 4% of independents earn $15k or more; 22% call music a full-time job.', 'leaning', ['ditto', 'spotify'], true),
    P('liveProducer', 'Making a living', 0.012, 0.08, 'Producer: the same. No separate figure found, so a wider range than the artist’s.', 'assumption', ['ditto'], true),
    P('liveWriter', 'Making a living', 0.015, 0.09, 'Writer: the same. Full-time authors’ median from all writing work is about $20k, and only 35% are full-time.', 'leaning', ['authors'], true),
    P('liveCreator', 'Making a living', 0.015, 0.08, 'Online following: the same. 43% of full-time creators clear $44k, but that counts only those who lasted.', 'leaning', ['creators'], true),
    P('liveBuilder', 'Making a living', 0.04, 0.14, 'Own software: the same. In two years 17.3% of new apps reach $1k a month and 4.6% reach $10k.', 'leaning', ['apps'], true),
    P('liveAthlete', 'Making a living', 0.0005, 0.008, 'Athlete: the same. Half of US top-ten track athletes earned under $15k.', 'leaning', ['track'], true),
    P('signArtist', 'First money', 0.10, 0.30, 'Artist: $1k a year or more within two years. 26% of independents earn that.', 'leaning', ['ditto']),
    P('signProducer', 'First money', 0.12, 0.38, 'Producer: the same.', 'assumption', []),
    P('signWriter', 'First money', 0.15, 0.40, 'Writer: the same.', 'assumption', []),
    P('signCreator', 'First money', 0.15, 0.45, 'Online following: the same.', 'assumption', []),
    P('signBuilder', 'First money', 0.14, 0.24, 'Own software: the same, set near the 17.3% who reach $1k a month.', 'leaning', ['apps']),
    P('signAthlete', 'First money', 0.02, 0.08, 'Athlete: the same.', 'assumption', []),
    P('ability', 'Luck and ability', 0.6, 1.2, 'How far apart people’s ability puts their odds. Set so luck and ability weigh about the same, as measured across creative careers.', 'leaning', ['luck']),
    P('tailMusic', 'Luck and ability', 0.8, 1.3, 'How top-heavy music income is above a living. Spotify’s tiers give 0.8 to 0.95 (lower is more top-heavy).', 'leaning', ['spotify']),
    P('tailMedia', 'Luck and ability', 0.9, 1.4, 'The same for writing and online followings.', 'assumption', []),
    P('tailBuilder', 'Luck and ability', 0.6, 1.1, 'The same for own software. RevenueCat’s tiers give about 0.6.', 'leaning', ['apps']),
    P('loseLiving', 'Luck and ability', 0.02, 0.07, 'Chance per quarter that a living from an audience slips back to side money.', 'assumption', []),
    // staying
    P('quit', 'Staying with it', 0.10, 0.40, 'Audience lanes: yearly chance an average person stops. No measured rate found; 32% of independents considered quitting last year.', 'assumption', ['ditto']),
    P('drought', 'Staying with it', 0.2, 1.5, 'How much a year and a half with no money raises the chance of stopping, more for the impatient.', 'assumption', []),
    P('temper', 'Staying with it', 0.2, 1.0, 'How strongly a fitting temperament lowers stopping, in every lane.', 'assumption', []),
    P('consArts', 'Staying with it', -0.2, 0.5, 'What conscientiousness does to the odds in audience lanes. The evidence points both ways, so the range crosses zero.', 'leaning', ['feist']),
    P('consStudy', 'Staying with it', 0.15, 0.45, 'What conscientiousness does to finishing a course (correlation with grades about 0.22).', 'leaning', ['poropat']),
    P('openArts', 'Staying with it', 0, 0.5, 'What openness does to the odds in audience lanes.', 'leaning', ['feist']),
    // study and hiring
    P('dropCs', 'Study and hiring', 0.40, 0.59, 'Computer science degree: leave the major or the college. 59% in the 2003-09 cohort; 45% across STEM more recently.', 'sourced', ['nces', 'nsb']),
    P('dropMaths', 'Study and hiring', 0.30, 0.45, 'Maths degree: the same. 38% in the 2003-09 cohort.', 'leaning', ['nces', 'nsb']),
    P('dropSelf', 'Study and hiring', 0.30, 0.85, 'Self-taught or bootcamp: never finish.', 'assumption', []),
    P('hireCs', 'Study and hiring', 0.28, 0.42, 'Computer science graduate: chance per quarter of a degree-level job at early-2020 demand. Set against 7.0% unemployed and 19.1% underemployed in 2024.', 'leaning', ['fed']),
    P('hireMaths', 'Study and hiring', 0.22, 0.34, 'Maths graduate: the same. 5.8% unemployed, 26.2% underemployed.', 'leaning', ['fed']),
    P('hireSelf', 'Study and hiring', 0.08, 0.24, 'Self-taught: the same.', 'assumption', []),
    P('swing', 'Study and hiring', 0.3, 0.7, 'How much junior software hiring follows the swing in software job postings, fetched for each run.', 'leaning', ['fred']),
    P('swingMaths', 'Study and hiring', 0.1, 0.4, 'The same for maths graduates, who spread over more fields.', 'assumption', ['fred']),
    P('giveUp', 'Study and hiring', 0.05, 0.12, 'Chance per quarter of giving up a job search.', 'assumption', []),
    P('layoff', 'Study and hiring', 0.01, 0.03, 'Chance per quarter of losing the job.', 'assumption', []),
    P('leaveJob', 'Study and hiring', 0.004, 0.018, 'Chance per quarter that an average person walks away from the job.', 'assumption', []),
    // the AI shock: size at mid-2026
    P('aiJunior', 'The AI shock', 0.10, 0.50, 'Cut in junior software hiring from AI by mid-2026, on top of the postings swing. Employment of exposed 22-25s is 19% short; new hires must have fallen further than the headcount.', 'leaning', ['canaries']),
    P('aiStart', 'The AI shock', 2022.9, 2024.2, 'When that cut starts: at ChatGPT, or in 2024 as the stricter comparison finds.', 'sourced', ['canaries', 'canariesTiming']),
    P('aiMaths', 'The AI shock', 0.2, 0.9, 'Maths graduates’ share of that cut.', 'assumption', []),
    P('aiArtist', 'The AI shock', 0.76, 1.0, 'Artist: what is left of the odds. The 24% loss is a trade body’s forecast for 2028; AI is 1 to 3% of Deezer streams today.', 'leaning', ['cisac', 'deezer']),
    P('aiProducer', 'The AI shock', 0.6, 1.0, 'Producer: the same, wider because beats are easier to replace.', 'assumption', ['cisac']),
    P('aiWriter', 'The AI shock', 0.67, 0.98, 'Writer: the same. Freelance studies run from 2% fewer jobs to 21% fewer posts, and one count says 33%.', 'leaning', ['upwork', 'freelance']),
    P('aiCreator', 'The AI shock', 0.75, 1.15, 'Online following: the same. 21% of a new YouTube feed was AI-made; no income figure found.', 'assumption', ['slop']),
    P('aiSpeed', 'The AI shock', 0.85, 1.8, 'Own software: how much faster one person ships. Trials run from 19% slower to 18% faster; the high end is an assumption.', 'leaning', ['metr']),
    P('aiCrowd', 'The AI shock', 0.5, 0.95, 'Own software: what crowding leaves. Launches went from 2,000 to 15,000 a month in three years.', 'leaning', ['apps']),
    P('volume', 'The AI shock', 5, 50, 'Going for volume with AI: how many times more pieces.', 'assumption', [], true),
    P('volumePay', 'The AI shock', 0.005, 0.035, 'What one AI-made track draws next to a human one. Half of uploads, 1 to 3% of streams.', 'sourced', ['deezer'], true),
    P('volumePayText', 'The AI shock', 0.01, 0.2, 'The same for writing and online video.', 'assumption', [], true),
    // timing and what comes next
    P('ride', 'Timing', 1.3, 6, 'Riding a wave: how many times better the odds are at its highest point. No source gives this for any wave.', 'assumption', [], true),
    P('late', 'Timing', 0, 0.6, 'How much of that is left for someone who joins after the top.', 'assumption', []),
    P('chance', 'Timing', 0.05, 0.35, 'Chance that someone ends up on their lane’s wave without planning it.', 'assumption', []),
    P('peak', 'Timing', 1.5, 2.6, 'The two most active years: effort against the person’s own average. The total stays the same.', 'assumption', []),
    P('peakJob', 'Timing', 0.2, 0.8, 'How strongly effort carries over into finishing a course and getting hired (1 is one for one).', 'assumption', []),
    P('liveTrader', 'Making a living', 0.002, 0.02, 'Crypto trader: makes a living by year six if they never quit. In a Brazilian study of day traders, 1.1% of those who kept going earned more than the minimum wage. Losses aren’t counted.', 'leaning', ['daytrade'], true),
    P('signTrader', 'First money', 0.03, 0.15, 'Crypto trader: $1k a year or more within two years.', 'assumption', []),
    P('aiNext', 'Timing', -0.3, 0.6, 'After 2026: how the AI effect changes per year (eases or grows).', 'assumption', []),
    P('hireNext', 'Timing', -0.08, 0.15, 'After the last posting figure: how postings change per year.', 'assumption', []),
    // money and meaning
    P('dayJob', 'Money and meaning', 18000, 38000, 'Yearly pay from the day job while trying (64% of independents have one).', 'assumption', ['ditto']),
    P('fallback', 'Money and meaning', 35000, 50000, 'Yearly pay after leaving the lane.', 'assumption', []),
    P('study', 'Money and meaning', -14000, 6000, 'Yearly balance while on a degree: part-time pay minus fees.', 'assumption', []),
    P('meanFit', 'Money and meaning', 0.1, 0.35, 'How much a fitting temperament adds to how worthwhile the days feel.', 'assumption', []),
    P('meanArts', 'Money and meaning', 0.03, 0.12, 'Extra for artistic work. Artists are measurably more satisfied, and pay and hours don’t explain it.', 'leaning', ['happy']),
    P('meanBroke', 'Money and meaning', 0, 0.2, 'What it costs while there is no money from it.', 'assumption', [])
  ];
  const PID = Object.fromEntries(PARAMS.map((p, i) => [p.id, i]));

  // ---- lanes. kind 'job': learn, look, work. kind 'crowd': an audience decides.
  const LANES = [
    { id: 'producer', path: 'arts', name: 'Music producer', kind: 'crowd', live: 'liveProducer', sign: 'signProducer', tail: 'tailMusic', ai: 'aiProducer', aiFrom: 2023.9, vol: 'volumePay' },
    { id: 'artist', path: 'arts', name: 'Rapper or musician', kind: 'crowd', live: 'liveArtist', sign: 'signArtist', tail: 'tailMusic', ai: 'aiArtist', aiFrom: 2023.9, vol: 'volumePay' },
    { id: 'creator', path: 'arts', name: 'Online following', kind: 'crowd', live: 'liveCreator', sign: 'signCreator', tail: 'tailMedia', ai: 'aiCreator', aiFrom: 2023.2, vol: 'volumePayText' },
    { id: 'writer', path: 'arts', name: 'Writer', kind: 'crowd', live: 'liveWriter', sign: 'signWriter', tail: 'tailMedia', ai: 'aiWriter', aiFrom: 2022.9, vol: 'volumePayText' },
    { id: 'cs', path: 'science', name: 'Computer science degree', kind: 'job', learn: 15, drop: 'dropCs', hire: 'hireCs', pay: 87000, swing: 'swing', degree: true },
    { id: 'maths', path: 'science', name: 'Maths degree', kind: 'job', learn: 15, drop: 'dropMaths', hire: 'hireMaths', pay: 70000, swing: 'swingMaths', aiShare: 'aiMaths', degree: true },
    { id: 'selftaught', path: 'science', name: 'Self-taught developer', kind: 'job', learn: 4, drop: 'dropSelf', hire: 'hireSelf', pay: 65000, swing: 'swing' },
    { id: 'builder', path: 'science', name: 'Own software', kind: 'crowd', live: 'liveBuilder', sign: 'signBuilder', tail: 'tailBuilder', ai: 'builder', aiFrom: 2023.2, plain: true },
    { id: 'athlete', path: 'athletics', name: 'Athlete', kind: 'crowd', live: 'liveAthlete', sign: 'signAthlete', tail: 'tailMedia', ai: null, plain: true },
    { id: 'trader', path: 'trading', name: 'Crypto trader', kind: 'crowd', live: 'liveTrader', sign: 'signTrader', tail: 'tailMusic', ai: null, plain: true }
  ];
  const LANE = Object.fromEntries(LANES.map(l => [l.id, l]));
  const PATHS = { arts: 'The arts', science: 'The sciences', athletics: 'Athletics', trading: 'Trading', other: 'Other paths' };

  // ---- made-up people, on the same trait scales as the character sheet
  const T = (obscurity, patience, steadiness, risk, conscientiousness, novelty, openness) => ({ obscurity, patience, steadiness, risk, conscientiousness, novelty, openness });
  const PEOPLE = [
    { id: 'free', name: 'Free spirit', note: 'curious, restless, bold, loose with routine', t: T(0.6, 0.4, 0.5, 0.75, 0.3, 0.8, 0.85) },
    { id: 'middle', name: 'In between', note: 'the middle of every scale', t: T(0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5) },
    { id: 'method', name: 'Methodical', note: 'patient, steady, likes structure', t: T(0.5, 0.75, 0.65, 0.3, 0.85, 0.3, 0.45) },
    { id: 'speculator', name: 'Speculator', note: 'the sheet of the first stored run', t: T(0.9, 0.88, 0.76, 0.52, 0.9, 0.36, 0.65) },
    { id: 'polymath', name: 'Polymath', note: 'the sheet of the second stored run', t: T(0.8, 0.64, 0.6, 0.2, 0.64, 0.72, 0.72) }
  ];
  const PERSON = Object.fromEntries(PEOPLE.map(p => [p.id, p]));

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  function lerp(pts, t) {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
    return pts[pts.length - 1][1];
  }
  // ---- what a run fetched (api/_lib/live.js): hiring demand and the waves its query names. The model holds no
  // series of its own. Without them, hiring is held level at 100 and nobody rides a wave.
  function postings(t, next, pts) {
    if (!pts || !pts.length || t < pts[0][0]) return 100; // the series starts in 2020; level before that (assumption)
    const [t1, v1] = pts[pts.length - 1];
    return t <= t1 ? lerp(pts, t) : v1 * clamp(1 + next * (t - t1), 0.4, 2.2);
  }
  // a wave's height, 0 to 1 of the highest it reached in the data. A price counts by how much it rose over a year.
  function height(s) {
    let p = s.points;
    if (s.read === 'growth') p = p.filter(([t]) => t >= p[0][0] + 1).map(([t, v]) => [t, Math.max(0, Math.log(v / lerp(s.points, t - 1)))]);
    else p = p.map(([t]) => { const near = p.filter(x => Math.abs(x[0] - t) <= 0.5); return [t, near.reduce((s, x) => s + x[1], 0) / near.length]; }); // over a year, so a bump isn’t a wave
    const top = Math.max(...p.map(x => x[1])); return top > 0 ? p.map(([t, v]) => [t, v / top]) : [];
  }
  // one wave seen from one start: its height each quarter of the run, and when it is highest in that stretch
  function sight(w, start, years) {
    const n = Math.round(years * 4), t0 = start + 0.7, h = Array.from({ length: n }, (_, q) => (t0 + q / 4 < w.h[0][0] - 1 ? 0 : lerp(w.h, t0 + q / 4)));
    const top = h.indexOf(Math.max(...h)); return { name: w.name, h, top, ahead: top >= 2 && h[top] >= 0.4 && h[top] >= 1.5 * h[0] }; // ahead: a real climb was still to come, not a bump on the way down
  }

  // 0 before the shock, 1 at mid-2026, then easing or growing
  function ramp(t, from, next) {
    if (t <= from) return 0;
    if (t <= 2026.5) return (t - from) / (2026.5 - from);
    return clamp(1 + next * (t - 2026.5), 0.2, 2);
  }

  // ---- repeatable chance: the same person meets the same luck with and without AI
  function u(seed, q, c) {
    let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(q + 1, 0xc2b2ae35) ^ Math.imul(c + 17, 0x27d4eb2f);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    return ((h >>> 0) + 0.5) / 4294967296;
  }
  const gauss = (s, q, c) => Math.sqrt(-2 * Math.log(u(s, q, c))) * Math.cos(6.283185307 * u(s, q, c + 101));

  // What a query adds to the model for its own run: changed ranges, new fields and new shocks. New ranges go
  // after the built-in ones, so the built-in draws, and every run without additions, stay the same.
  function setup(query) {
    const over = Object.fromEntries((query.ranges || []).map(r => [r.id, r]));
    const own = (r, basis) => ({ basis: basis || 'assumption', src: [], source: r.source || '' });
    const params = PARAMS.map(p => (over[p.id] ? Object.assign({}, p, own(over[p.id], over[p.id].basis), { lo: over[p.id].lo, hi: over[p.id].hi, what: p.what + ' Changed for this run' + (over[p.id].why ? ': ' + over[p.id].why : '.') }) : p));
    const add = (id, r, what, f, log) => { params.push(Object.assign(P(id, f.name, r[0], r[1], f.name + ': ' + what + (f.why ? ' ' + f.why : ''), 'assumption', [], log), own(f, f.basis))); return id; };
    const lanes = LANES.concat((query.fields || []).map(f => {
      const k = x => f.id + '.' + x, l = { id: f.id, path: f.path, name: f.name, kind: f.kind, plain: f.path !== 'arts', custom: true };
      if (f.kind === 'crowd') return Object.assign(l, { live: add(k('live'), f.live, 'makes a living by year six if they never quit.', f, true), sign: add(k('sign'), f.sign, 'some money within two years.', f), tail: 'tailMedia', ai: add(k('ai'), f.ai, 'what AI leaves of the odds by mid-2026.', f), aiFrom: 2022.9 });
      return Object.assign(l, { learn: Math.max(1, Math.round(f.learnYears * 4) - 1), degree: f.degree, pay: f.pay, drop: add(k('drop'), f.drop, 'never finishes learning.', f), hire: add(k('hire'), f.hire, 'chance per quarter of a job.', f), swing: add(k('swing'), f.swing, 'how much hiring follows software postings.', f), aiShare: add(k('aiShare'), f.aiShare, 'its share of AI’s cut to junior software hiring.', f) });
    }));
    const shocks = (query.shocks || []).map((s, i) => ({ name: s.name, from: s.from, full: s.full, on: Object.fromEntries(s.effects.map(e => [e.lane, add('shock' + i + '.' + e.lane, [e.lo, e.hi], 'what it leaves of the odds for ' + (lanes.find(l => l.id === e.lane) || {}).name + '.', s)])) }));
    const data = query.data || [], own1 = data.find(d => d.id === 'postings');
    const waves = data.filter(d => d.lane && d.points.length > 1).map(d => ({ name: d.name, lane: d.lane, h: height(d) })).filter(w => w.h.length);
    const seen = {}, sights = (lane, start) => (seen[lane.id + start] = seen[lane.id + start] || waves.filter(w => w.lane === lane.id).map(w => sight(w, start, query.years)));
    return { postings: own1 && own1.points.length ? own1.points : null, waves, sights, params, lanes, lane: Object.fromEntries(lanes.map(l => [l.id, l])), shocks };
  }
  // what a query's own shocks leave of the odds at a time
  const shocked = (shocks, lane, v, t) => shocks.reduce((m, s) => (s.on[lane.id] && t > s.from ? m * (1 + (v[s.on[lane.id]] - 1) * Math.min(1, (t - s.from) / Math.max(0.01, s.full - s.from))) : m), 1);

  function world(seed, w, params) {
    const v = {};
    (params || PARAMS).forEach((p, i) => { const x = u(seed * 7919 + w, i, 900); v[p.id] = p.log ? Math.exp(Math.log(p.lo) + (Math.log(p.hi) - Math.log(p.lo)) * x) : p.lo + (p.hi - p.lo) * x; });
    return v;
  }
  // one made-up person of a type: the type's sheet with some scatter, plus an ability nobody can see
  function person(type, seed) {
    const t = {}; let i = 0;
    for (const k in type.t) t[k] = clamp(type.t[k] + 0.1 * gauss(seed, i++, 700), 0.02, 0.98);
    t.ability = gauss(seed, i, 700);
    t.fitArts = (t.openness + t.novelty + t.obscurity + t.patience + t.risk) / 5;
    t.fitJob = (t.conscientiousness + (1 - t.novelty) + t.patience + t.steadiness) / 4;
    return t;
  }

  // ---- states of a quarter
  const S = { learn: 0, look: 1, trying: 2, side: 3, living: 4, left: 5 };
  // what someone does with their time: when their busy years fall and which wave they ride
  function plan(v, seed, n, opt) {
    // effort: two busier years somewhere in the run, placed by chance unless opt.peak (0 to 1) says where
    const spare = n - 8, up = spare > 0 ? Math.min(v.peak, (n - 0.2 * spare) / 8) : 1, down = spare > 0 ? (n - 8 * up) / spare : 1, busy = Math.round((opt.peak === undefined ? u(seed, 0, 21) : opt.peak) * Math.max(0, spare));
    const effort = q => (q >= busy && q < busy + 8 ? up : down);
    // the wave they ride, if any. opt.catch: 'early' joins a year before the top, 'late' half a year after it, 'none' never does
    const ws = opt.sights || [];
    let on = null, joined = 0;
    if (ws.length && opt.catch !== 'none') {
      if (opt.catch) { on = ws.reduce((a, b) => (b.h[b.top] > a.h[a.top] ? b : a)); joined = opt.catch === 'early' ? Math.max(0, on.top - 4) : on.top + 2; }
      else if (u(seed, 0, 22) < v.chance) { on = ws[Math.floor(u(seed, 0, 23) * ws.length)]; joined = Math.floor(u(seed, 0, 24) * n); }
    }
    const lift = q => (on && q >= joined ? 1 + (v.ride - 1) * on.h[q] * (on.ahead && joined <= on.top ? 1 : v.late) : 1);
    return { effort, lift };
  }
  // how the moment treats an audience lane: a slow start, effort, the wave, AI and any added shock
  function climate(lane, v, t, q, opt, effort, lift) {
    let m = Math.min(1, (q + 1) / 8);
    m *= effort(q) * lift(q);
    if (opt.ai && lane.ai) {
      const k = ramp(t - (opt.shift || 0), lane.aiFrom, v.aiNext), full = lane.ai === 'builder' ? v.aiSpeed * v.aiCrowd : v[lane.ai];
      m *= Math.max(0.1, 1 + (full - 1) * k);
      if (opt.volume && lane.vol) m *= Math.max(0.02, 1 + (v.volume * v[lane.vol] - 1) * Math.min(1, k));
    }
    if (opt.shocks) m *= shocked(opt.shocks, lane, v, t);
    return m;
  }
  // One life. opt: { ai, stay (never quits), volume (goes for volume with AI), trace }
  function life(lane, start, who, v, seed, years, opt) {
    const n = Math.round(years * 4), t0 = start + 0.7, late = opt.shift || 0; // everyone starts in September; late moves the AI shock
    const r = { living: false, first: -1, sign: -1, leftAt: -1, state: S.trying, money: 0, laneMoney: 0, last: 0, mean: 0, onPath: 0, finished: -1, hired: -1 };
    const trace = opt.trace ? [] : null;
    const { effort, lift } = plan(v, seed, n, opt);
    const temper = f => Math.exp(-v.temper * (f - 0.5) * 2);
    let st, annual = 0;
    const next = v.aiNext;
    if (lane.kind === 'job') {
      const drop = 1 - Math.pow(1 - v[lane.drop], 1 / lane.learn), consS = Math.exp(-v.consStudy * (who.conscientiousness - 0.5) * 2 * 1.4), tm = temper(who.fitJob);
      let learned = 0, worked = false; st = S.learn;
      for (let q = 0; q < n; q++) {
        const t = t0 + q / 4;
        if (st === S.learn) {
          if (!opt.stay && u(seed, q, 1) < drop * consS * tm * Math.pow(effort(q), -v.peakJob)) { st = S.left; r.leftAt = q; }
          else if (++learned > lane.learn) { st = S.look; r.finished = q; }
        }
        if (st === S.look) {
          let h = v[lane.hire] * Math.pow(postings(t, v.hireNext, opt.postings) / 100, v[lane.swing]) * Math.exp(0.35 * v.ability * who.ability);
          if (worked) h *= 1.3; // experienced workers show no AI gap in the payroll data
          else if (opt.ai) h *= Math.max(0.1, 1 - v.aiJunior * (lane.aiShare ? v[lane.aiShare] : 1) * ramp(t - late, v.aiStart, next));
          h *= Math.pow(effort(q), v.peakJob) * lift(q);
          if (opt.shocks) h *= shocked(opt.shocks, lane, v, t);
          if (u(seed, q, 2) < h) {
            st = S.living; if (!worked) { r.hired = q - r.finished; annual = lane.pay * Math.exp(0.35 * (0.5 * who.ability + 0.87 * gauss(seed, 0, 3))); worked = true; }
          } else if (!opt.stay && u(seed, q, 4) < v.giveUp * tm * (1.5 - who.patience)) { st = S.left; r.leftAt = q; }
        } else if (st === S.living || st === S.side) {
          annual *= 1.008;
          if (u(seed, q, 5) < v.layoff) st = S.look;
          else if (!opt.stay && u(seed, q, 6) < v.leaveJob * tm) { st = S.left; r.leftAt = q; }
        }
        if (st === S.living || st === S.side) st = annual >= LIVING ? S.living : S.side;
        const earned = st === S.living || st === S.side ? annual : 0;
        r.laneMoney += earned / 4;
        const inc = (st === S.left ? v.fallback : earned || (st === S.learn && lane.degree ? v.study : v.dayJob)) / 4; r.money += inc; if (q >= n - 4) r.last += inc;
        if (earned && r.sign < 0) r.sign = q;
        if (st === S.living && r.first < 0) r.first = q;
        if (st !== S.left) r.onPath++;
        r.mean += (st === S.left ? 0.4 : 0.5 + v.meanFit * (who.fitJob - 0.5) * 2 - (earned || st === S.learn ? 0 : v.meanBroke)) / 4;
        if (trace) trace.push(st);
      }
    } else {
      const grow = n0 => { let s = 0; for (let q = 0; q < n0; q++) s += Math.min(1, (q + 1) / 8); return s; };
      const hLive = -Math.log(1 - v[lane.live]) / grow(24), hSign = -Math.log(1 - v[lane.sign]) / grow(8);
      const quitQ = 1 - Math.pow(1 - v.quit, 0.25), fit = lane.plain ? (who.fitArts + who.fitJob) / 2 : who.fitArts, tm = temper(fit);
      const able = Math.exp(v.ability * who.ability - v.ability * v.ability / 2) * Math.exp((v.consArts * (who.conscientiousness - 0.5) + v.openArts * (who.openness - 0.5)) * 2);
      let dry = 0, last = S.trying; st = S.trying;
      for (let q = 0; q < n; q++) {
        const t = t0 + q / 4;
        if (st !== S.left) {
          const m = able * climate(lane, v, t, q, opt, effort, lift);
          if (st !== S.living && u(seed, q, 11) < hLive * m) {
            st = S.living; annual = Math.min(3e6, LIVING * Math.pow(1 - u(seed, q, 12), -1 / v[lane.tail]));
          } else if (st === S.trying && u(seed, q, 13) < hSign * m) {
            st = S.side; annual = clamp(4000 * Math.exp(gauss(seed, q, 14)), 1000, 30000);
          } else if (st === S.living && u(seed, q, 15) < v.loseLiving) { st = S.side; annual = clamp(8000 * Math.exp(gauss(seed, q, 16)), 1000, 30000); }
          dry = st === S.trying ? dry + 1 : 0;
          let h = quitQ * tm * (st === S.living ? 0.15 : st === S.side ? 0.6 : 1);
          if (dry > 6) h *= 1 + v.drought * (1.5 - who.patience);
          if (!opt.stay && st === last && u(seed, q, 17) < h) { st = S.left; r.leftAt = q; }
          last = st;
        }
        const earned = st === S.side || st === S.living ? annual : 0;
        r.laneMoney += earned / 4;
        const inc = (st === S.left ? v.fallback : st === S.living ? earned : v.dayJob + earned) / 4; r.money += inc; if (q >= n - 4) r.last += inc;
        if (earned && r.sign < 0) r.sign = q;
        if (st === S.living && r.first < 0) r.first = q;
        if (st !== S.left) r.onPath++;
        r.mean += (st === S.left ? 0.4 : 0.5 + v.meanFit * (fit - 0.5) * 2 + (lane.path === 'arts' ? v.meanArts * (opt.volume ? 0 : 1) : 0) - (earned ? 0 : v.meanBroke)) / 4;
        if (trace) trace.push(st);
      }
    }
    r.state = st; r.living = st === S.living; if (trace) r.trace = trace;
    return r;
  }

  // The exact chance that this person, with these ranges, ends the run on a living: the same steps as life(), but
  // carrying the odds of every state along instead of drawing one. Livings in the arts are rare, so counting
  // drawn ones would drown the comparisons in noise.
  function odds(lane, start, who, v, seed, years, opt) {
    const n = Math.round(years * 4), t0 = start + 0.7, late = opt.shift || 0, next = v.aiNext, temper = f => Math.exp(-v.temper * (f - 0.5) * 2), { effort, lift } = plan(v, seed, n, opt);
    if (lane.kind === 'job') {
      const drop = 1 - Math.pow(1 - v[lane.drop], 1 / lane.learn), consS = Math.exp(-v.consStudy * (who.conscientiousness - 0.5) * 2 * 1.4), tm = temper(who.fitJob), give = Math.min(1, v.giveUp * tm * (1.5 - who.patience)), leave = Math.min(1, v.leaveJob * tm);
      const pay = lane.pay * Math.exp(0.35 * (0.5 * who.ability + 0.87 * gauss(seed, 0, 3))), need = Math.min(n, Math.max(0, Math.ceil(Math.log(LIVING / pay) / Math.log(1.008) - 1e-9)));
      let learn = 1, fresh = 0, look = new Float64Array(need + 1), work = new Float64Array(need + 1); // by quarters worked, up to the raise that makes it a living
      for (let q = 0; q < n; q++) {
        const t = t0 + q / 4;
        if (learn) { learn *= 1 - Math.min(1, drop * consS * tm * Math.pow(effort(q), -v.peakJob)); if (q >= lane.learn) { fresh = learn; learn = 0; } }
        let h = v[lane.hire] * Math.pow(postings(t, v.hireNext, opt.postings) / 100, v[lane.swing]) * Math.exp(0.35 * v.ability * who.ability) * Math.pow(effort(q), v.peakJob) * lift(q);
        if (opt.shocks) h *= shocked(opt.shocks, lane, v, t);
        const h1 = Math.min(1, opt.ai ? h * Math.max(0.1, 1 - v.aiJunior * (lane.aiShare ? v[lane.aiShare] : 1) * ramp(t - late, v.aiStart, next)) : h), h2 = Math.min(1, h * 1.3);
        const l2 = new Float64Array(need + 1), w2 = new Float64Array(need + 1);
        w2[0] += fresh * h1; fresh *= (1 - h1) * (1 - give);
        for (let k = 0; k <= need; k++) {
          if (look[k]) { w2[k] += look[k] * h2; l2[k] += look[k] * (1 - h2) * (1 - give); }
          if (work[k]) { const up = Math.min(need, k + 1); l2[up] += work[k] * v.layoff; w2[up] += work[k] * (1 - v.layoff) * (1 - leave); }
        }
        look = l2; work = w2;
      }
      return work[need];
    }
    const grow = n0 => { let s = 0; for (let q = 0; q < n0; q++) s += Math.min(1, (q + 1) / 8); return s; };
    const hLive = -Math.log(1 - v[lane.live]) / grow(24), hSign = -Math.log(1 - v[lane.sign]) / grow(8), quitQ = 1 - Math.pow(1 - v.quit, 0.25), fit = lane.plain ? (who.fitArts + who.fitJob) / 2 : who.fitArts, tm = temper(fit);
    const able = Math.exp(v.ability * who.ability - v.ability * v.ability / 2) * Math.exp((v.consArts * (who.conscientiousness - 0.5) + v.openArts * (who.openness - 0.5)) * 2);
    let a = 1, b = 0, c = 0; // no money yet, some money, a living
    for (let q = 0; q < n; q++) {
      const m = able * climate(lane, v, t0 + q / 4, q, opt, effort, lift), pl = Math.min(1, hLive * m), ps = Math.min(1, hSign * m), base = quitQ * tm;
      const stay = x => 1 - Math.min(1, x), dry = q + 1 > 6 ? 1 + v.drought * (1.5 - who.patience) : 1;
      // someone whose state just changed doesn't stop in the same quarter
      const a2 = a * (1 - pl) * (1 - ps) * stay(base * dry), b2 = a * (1 - pl) * ps + b * (1 - pl) * stay(base * 0.6) + c * v.loseLiving, c2 = (a + b) * pl + c * (1 - v.loseLiving) * stay(base * 0.15);
      a = a2; b = b2; c = c2;
    }
    return c;
  }

  // where someone who started in `start` stood when the AI shock arrived (ChatGPT, November 2022)
  function shockAt(lane, start, shift) {
    const y = SHOCK + (shift || 0) - (start + 0.7);
    if (y < 0) return 'started after it';
    if (lane.kind === 'job') {
      const l = (lane.learn + 1) / 4;
      if (y < l) return lane.degree ? 'year ' + (Math.floor(y) + 1) + ' of the degree' : 'still learning';
      return y - l < 1 ? 'first year on the job market' : 'year ' + (Math.floor(y - l) + 1) + ' after learning';
    }
    return 'year ' + (Math.floor(y) + 1) + ' of trying';
  }

  // ---- a batch
  const quant = (a, p) => { if (!a.length) return NaN; const s = Float64Array.from(a).sort(), i = (s.length - 1) * p, l = Math.floor(i); return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l); };
  const sum = a => a.reduce((s, x) => s + x, 0);
  const band = a => [quant(a, 0.1), quant(a, 0.5), quant(a, 0.9)];

  // Runs the query lane by lane so a page can show progress: call step() until it returns null, then result().
  function batch(query, size) {
    const W = (size && size.worlds) || 100, K = (size && size.people) || 30, seed = query.seed || 1, N = query.years, shift = query.shift || 0;
    const cfg = setup(query), shocks = cfg.shocks.length ? cfg.shocks : null, both = query.ai || shocks;
    const lanes = query.lanes.map(id => cfg.lane[id]).filter(Boolean), starts = query.starts, people = query.people.map(id => PERSON[id]).filter(Boolean);
    const worlds = Array.from({ length: W }, (_, w) => world(seed, w, cfg.params));
    const cells = {}, spare = {};
    const M = ['live', 'liveOff', 'ever', 'stay', 'lost', 'fin', 'h1', 'h1Off', 'vol', 'left', 'pk0', 'pk1', 'pk2', 'early', 'late', 'none'];
    let li = 0, lives = 0;
    function step() {
      if (li >= lanes.length) return null;
      const lane = lanes[li++], big = []; // money of lives on this lane
      starts.forEach((start, si) => people.forEach((type, ti) => {
        const c = { w: Object.fromEntries(M.map(k => [k, new Float32Array(W)])), money: [], mean: new Float32Array(W), cash: new Float32Array(W), last: new Float32Array(W), end: new Int32Array(6), sign: [] };
        for (let w = 0; w < W; w++) for (let k = 0; k < K; k++) {
          const ps = seed * 1000003 + w * 1009 + k * 9176, who = person(type, ps), ls = ps * 31 + cfg.lanes.indexOf(lane) * 131 + 7;
          const env = { ai: query.ai, shift, shocks, postings: cfg.postings, sights: cfg.sights(lane, start) }, also = (k, o) => { m[k][w] += odds(lane, start, who, worlds[w], ls, N, Object.assign({}, env, o)); lives++; };
          const m = c.w, on = life(lane, start, who, worlds[w], ls, N, env), off = both ? life(lane, start, who, worlds[w], ls, N, { ai: false, postings: env.postings, sights: env.sights }) : on;
          const stay = life(lane, start, who, worlds[w], ls, N, Object.assign({}, env, { stay: true }));
          lives += 3;
          also('live', {}); if (both) also('liveOff', { ai: false, shocks: null }); else m.liveOff[w] = m.live[w];
          m.ever[w] += on.first >= 0; m.stay[w] += stay.first >= 0; m.left[w] += on.leftAt >= 0;
          m.lost[w] += stay.first >= 0 && on.first < 0;
          if (on.finished >= 0 && on.finished + 4 <= N * 4) { m.fin[w]++; m.h1[w] += on.hired >= 0 && on.hired <= 4; m.h1Off[w] += off.hired >= 0 && off.hired <= 4; }
          if (lane.vol && query.ai) also('vol', { volume: true });
          if (N > 2) [0, 0.5, 1].forEach((p, i) => also('pk' + i, { peak: p }));
          if (env.sights.length) ['early', 'late', 'none'].forEach(k => also(k, { catch: k }));
          c.end[on.state]++; c.mean[w] += on.mean / K; c.cash[w] += on.money / K; c.last[w] += on.last / K;
          if (k < 6) c.money.push(on.money); if (on.sign >= 0) c.sign.push(on.sign);
          big.push(on.laneMoney);
        }
        cells[lane.id + '|' + si + '|' + ti] = c;
      }));
      big.sort((a, b) => b - a); const tot = sum(big);
      spare[lane.id] = { top1: tot ? sum(big.slice(0, Math.ceil(big.length / 100))) / tot : 0 };
      return li / lanes.length;
    }

    // mean over chosen cells, one value per world
    const pick = (ls, sis, tis) => { const o = []; ls.forEach(l => sis.forEach(s => tis.forEach(t => o.push(cells[l.id + '|' + s + '|' + t])))); return o; };
    const SI = starts.map((_, i) => i), TI = people.map((_, i) => i);
    const rate = (cs, k) => Array.from({ length: W }, (_, w) => sum(cs.map(c => c.w[k][w])) / (cs.length * K));
    const ratio = (cs, a, b) => Array.from({ length: W }, (_, w) => { const d = sum(cs.map(c => c.w[b][w])); return d ? sum(cs.map(c => c.w[a][w])) / d : NaN; });
    const mean = (cs, k) => Array.from({ length: W }, (_, w) => sum(cs.map(c => c[k][w])) / cs.length);
    const pooled = (cs, k) => sum(rate(cs, k)) / W;
    const share = (a, f) => { const b = a.filter(x => !Number.isNaN(x)); return b.length ? b.filter(f).length / b.length : NaN; };

    function result() {
      const paths = [...new Set(lanes.map(l => l.path))], of = p => lanes.filter(l => l.path === p);
      const row = cs => { const on = pooled(cs, 'live'), off = pooled(cs, 'liveOff'); return { live: band(rate(cs, 'live')), mid: on, off, ai: off ? on / off - 1 : 0 }; };
      const entry = cs => { const f = sum(cs.map(c => sum(c.w.fin))); return f ? { on: sum(cs.map(c => sum(c.w.h1))) / f, off: sum(cs.map(c => sum(c.w.h1Off))) / f } : null; };
      const res = {
        lives, worlds: W, people: K, years: N, starts, living: LIVING,
        paths: paths.map(p => ({ id: p, name: PATHS[p], byStart: SI.map(s => row(pick(of(p), [s], TI))), all: row(pick(of(p), SI, TI)) })),
        lanes: lanes.map(l => {
          const all = pick([l], SI, TI), money = [].concat(...all.map(c => c.money)), end = [0, 0, 0, 0, 0, 0]; all.forEach(c => c.end.forEach((x, i) => { end[i] += x; }));
          const n = sum(end), signs = [].concat(...all.map(c => c.sign));
          return {
            id: l.id, name: l.name, path: l.path, kind: l.kind, all: row(all), byStart: SI.map(s => Object.assign(row(pick([l], [s], TI)), { at: shockAt(l, starts[s], shift), entry: l.kind === 'job' ? entry(pick([l], [s], TI)) : null })),
            byPerson: TI.map(t => row(pick([l], SI, [t]))), end: end.map(x => x / n), top1: spare[l.id].top1,
            money: [0.1, 0.25, 0.5, 0.75, 0.9, 0.99].map(p => Math.round(quant(money, p))), signShare: signs.length / n, sign: signs.length ? quant(signs, 0.5) / 4 : null
          };
        }),
        people: people.map(p => ({ id: p.id, name: p.name, note: p.note }))
      };
      res.waves = cfg.waves.filter(w => lanes.some(l => l.id === w.lane)).map(w => ({ name: w.name, lane: w.lane, ahead: starts.map(s => cfg.sights(cfg.lane[w.lane], s).find(x => x.name === w.name).ahead) }));
      res.lanes.forEach((z, i) => {
        const l = lanes[i], cs = pick([l], SI, TI);
        if (N > 2) z.active = [0, 1, 2].map(k => pooled(cs, 'pk' + k));
        if (cfg.sights(l, starts[0]).length) { const ok = SI.filter(s => cfg.sights(l, starts[s]).some(x => x.ahead)), k = s => pick([l], s, TI); z.caught = { early: ok.length ? pooled(k(ok), 'early') : null, earlyNone: ok.length ? pooled(k(ok), 'none') : null, late: pooled(cs, 'late'), none: pooled(cs, 'none'), starts: ok.map(s => starts[s]) }; }
      });
      res.tests = tests({ sights: cfg.sights, ai: query.ai, res, lanes, of, paths, starts, people, SI, TI, pick, rate, ratio, mean, pooled, share, W, K, N, worlds });
      return res;
    }
    return { step, result, total: lanes.length };
  }

  // ---- what each claim is tested on. holds = share of worlds in which it comes out true.
  const pc = x => (x < 0.095 ? (x * 100).toFixed(1) : Math.round(x * 100)) + '%';
  const usd = x => '$' + Math.round(x / 1000).toLocaleString('en-US') + 'k';
  const TESTS = {
    timing: 'The year you start matters more than temperament',
    active: 'When your most active years fall matters more than temperament',
    wave: 'Catching a wave matters more than temperament',
    slow: 'The arts pay back slower and less often',
    discipline: 'The arts need more discipline than the sciences',
    luck: 'Luck and slow feedback push out people who would have made it',
    meaning: 'The arts are more worthwhile for a free spirit',
    leverage: 'AI favours artists who care less about the craft',
    entry: 'AI closed the way into software jobs',
    ship: 'AI helps people who build their own software',
    keys: 'The gains go mostly to a few',
    capture: 'AI took structured work and spared creative work'
  };
  const verdict = h => (Number.isNaN(h) ? 'untested' : h >= 0.8 ? 'holds' : h <= 0.2 ? 'disagrees' : 'open');
  function tests(x) {
    const { lanes, of, SI, TI, pick, rate, ratio, mean, pooled, share, people, W, K, res } = x, out = {};
    const arts = of('arts'), sci = of('science'), A = pick(arts, SI, TI), C = pick(sci, SI, TI), jobs = sci.filter(l => l.kind === 'job');
    const put = (id, h, text, rests, built) => { out[id] = { id, title: TESTS[id], holds: Number.isNaN(h) ? null : h, verdict: built ? 'built' : verdict(h), text, rests }; };
    const none = (id, why) => { out[id] = { id, title: TESTS[id], holds: null, verdict: 'untested', text: why, rests: '' }; };
    // how many times better the best of some groups does than the worst, in each version
    const swingW = (groups, keys) => { const rs = groups.map((g, i) => rate(g, keys ? keys[i] : 'live')); return Array.from({ length: W }, (_, w) => { const v = rs.map(r => r[w]); return Math.max(...v) / Math.max(1e-12, Math.min(...v)); }); };
    if (SI.length > 1 && TI.length > 1 && (arts.length || sci.length)) {
      const by = ['arts', 'science'].filter(p => of(p).length).map(p => {
        const ls = of(p), s = swingW(SI.map(i => pick(ls, [i], TI))), t = swingW(TI.map(i => pick(ls, SI, [i])));
        return { p, s, t, h: share(s.map((y, w) => y - t[w]), d => d > 0) };
      });
      res.split = by.map(b => ({ path: b.p }));
      const swing = gs => { const v = gs.map(g => pooled(g, 'live')); return Math.max(...v) / Math.max(1e-9, Math.min(...v)); }, tx = z => z.toFixed(1) + '×';
      by.forEach((b, i) => { const ls = of(b.p); Object.assign(res.split[i], { startX: swing(SI.map(j => pick(ls, [j], TI))), temperX: swing(TI.map(j => pick(ls, SI, [j]))), laneX: ls.length > 1 ? swing(ls.map(z => pick([z], SI, TI))) : null }); });
      const j0 = res.lanes.filter(l => l.kind === 'job').map(l => ({ l, e: l.byStart.map((s, i) => [x.starts[i], s.entry]).filter(z => z[1]) })).filter(z => z.e.length > 1)[0];
      const jobText = j0 ? ' Timing shows most in the job hunt: after a ' + j0.l.name.toLowerCase().replace('self-taught developer', 'self-taught start') + ' begun in ' + j0.e[0][0] + ', ' + pc(j0.e[0][1].on) + ' of finishers have a job within a year; begun in ' + j0.e[j0.e.length - 1][0] + ', ' + pc(j0.e[j0.e.length - 1][1].on) + '.' : '';
      const say = b => (b.path === 'arts' ? 'in the arts ' : 'in the sciences ') + tx(b.startX) + ' by start year, ' + tx(b.temperX) + ' by temperament' + (b.laneX ? ', ' + tx(b.laneX) + ' by which lane' : '');
      // the same people in the same luck, with only their two busiest years moved, or only the wave
      const side = b => of(b.p), most = b => (b.p === 'arts' ? 'in the arts ' : 'in the sciences ');
      if (x.N > 2) {
        const r = by.map((b, i) => { const cs = pick(side(b), SI, TI), k = ['pk0', 'pk1', 'pk2'], v = swingW(k.map(() => cs), k), p = k.map(y => pooled(cs, y)); res.split[i].activeX = Math.max(...p) / Math.max(1e-9, Math.min(...p)); return { h: share(v.map((y, w) => y - b.t[w]), d => d > 0), best: ['at the start', 'in the middle', 'at the end'][p.indexOf(Math.max(...p))] }; });
        put('active', sum(r.map(y => y.h)) / r.length, 'Moving the two busiest years to the start, middle or end of the run changes the odds of a living ' + by.map((b, i) => most(b) + tx(res.split[i].activeX) + ', best ' + r[i].best).join('; ') + '. Temperament: ' + by.map((b, i) => most(b) + tx(res.split[i].temperX)).join('; ') + '. It beats temperament in ' + r.map((y, i) => pc(y.h) + ' of versions ' + most(by[i]).trim()).join(' and ') + '. Total effort is the same each time.', 'How much busier those years are is assumed. What they meet, such as hiring, AI and any wave, is what gives them leverage.');
      } else none('active', 'Needs runs longer than two years.');
      const rider = lanes.map(l => ({ l, si: SI.filter(i => x.sights(l, x.starts[i]).some(s => s.ahead)) })).filter(y => y.si.length);
      if (rider.length) {
        // each wave against temperament on its own lane, in every version
        const trials = [].concat(...rider.map(y => { const e = rate(pick([y.l], y.si, TI), 'early'), z = rate(pick([y.l], y.si, TI), 'none'), tm = swingW(TI.map(i => pick([y.l], y.si, [i]))); return e.map((a, w) => ({ size: x.worlds[w].ride, win: a / z[w] > tm[w] })); }));
        by.forEach((b, i) => { const m = rider.filter(y => y.l.path === b.p), z = [].concat(...m.map(y => pick([y.l], y.si, TI))); if (z.length) res.split[i].waveX = pooled(z, 'early') / Math.max(1e-9, pooled(z, 'none')); });
        // how big a wave has to be: the size that best splits the worlds where it wins from the ones where it doesn't
        const size = trials.map(r => r.size), some = share(trials, r => r.win), sorted = [...trials].sort((p, q) => p.size - q.size);
        let miss = trials.filter(r => !r.win).length, least = miss, cutAt = sorted[0].size; // start by calling every size a win, then raise the bar
        sorted.forEach((r, i) => { miss += r.win ? 1 : -1; if (miss < least && sorted[i + 1]) { least = miss; cutAt = sorted[i + 1].size; } });
        put('wave', some, 'Getting on a wave about a year before its top gives ' + rider.map(y => { const z = pick([y.l], y.si, TI); return pc(pooled(z, 'early')) + ' a living as a ' + y.l.name.toLowerCase() + ', against ' + pc(pooled(z, 'none')) + ' without it'; }).join('; ') + '. ' + (some > 0.02 && some < 0.98 ? 'It beats temperament once the wave, at its top, makes the odds about ' + cutAt.toFixed(1) + ' times better.' : some >= 0.98 ? 'It beats temperament at every wave size tried, from ' : 'It doesn’t beat temperament at any wave size tried, from ') + (some > 0.02 && some < 0.98 ? '' : Math.min(...size).toFixed(1) + ' to ' + Math.max(...size).toFixed(1) + ' times.'), 'When each wave rose and fell was fetched for this run. How much a wave lifts anyone’s odds is a guess, because no source gives it.');
      } else none('wave', res.waves.length ? 'Every wave named had already reached its top by the start years tried.' : 'No wave was fetched. Name one, such as a genre, and the lane it belongs to.');
      put('timing', sum(by.map(b => b.h)) / by.length, 'How far the odds of a living move from the worst choice to the best: ' + res.split.map(say).join('; ') + '. Start year beats temperament in ' + by.map(b => pc(b.h) + ' of versions ' + (b.p === 'arts' ? 'in the arts' : 'in the sciences')).join(' and ') + '.' + jobText, 'Hiring demand was fetched for this run. How strongly temperament moves the odds is assumed.');
    } else ['timing', 'active', 'wave'].forEach(k => none(k, 'Needs an arts or science lane, at least two start years and two kinds of people.'));
    if (arts.length && sci.length) {
      const a = rate(A, 'live'), c = rate(C, 'live');
      put('slow', share(a.map((y, w) => c[w] - y), d => d > 0), pc(pooled(A, 'live')) + ' of arts runs make a living after ' + x.N + ' years, against ' + pc(pooled(C, 'live')) + ' in the sciences.', 'Hiring is set near sourced figures. The arts odds are judgements drawn from income surveys. Leaving a degree counts as leaving the path, even if the next thing goes well.');
      // discipline: the lift from in-between to methodical-level conscientiousness alone
      const study = lanes.filter(l => l.kind === 'job');
      const la = x.worlds.map(v => Math.exp(v.consArts * 0.7));
      const ls = x.worlds.map(v => (study.length ? sum(study.map(l => Math.pow(1 - v[l.drop], Math.exp(-0.98 * v.consStudy - 0.175 * v.temper) - 1))) / study.length : 1));
      const mm = a => band(a).filter((_, i) => i !== 1).map(y => y.toFixed(2) + '×').join(' to ');
      put('discipline', share(la.map((y, w) => y - ls[w]), d => d > 0), 'Moving conscientiousness from middling to high multiplies the chance of a living in the arts by ' + mm(la) + ', and of finishing a course by ' + mm(ls) + '. The measured link is with study; in the arts the evidence points both ways.', 'Set by two ranges the studies only loosely pin down.');
      const free = people.findIndex(p => p.id === 'free');
      if (free >= 0) {
        const ma = mean(pick(arts, SI, [free]), 'mean'), ms = mean(pick(sci, SI, [free]), 'mean'), ca = mean(pick(arts, SI, [free]), 'cash'), cs = mean(pick(sci, SI, [free]), 'cash');
        const price = band(ma.map((y, w) => (cs[w] - ca[w]) / x.N))[1], la = mean(pick(arts, SI, [free]), 'last'), lc = mean(pick(sci, SI, [free]), 'last'), gap = band(la.map((y, w) => lc[w] - y))[1];
        put('meaning', share(ma.map((y, w) => y - ms[w]), d => d > 0), 'A free spirit’s years come out ' + (sum(ma) >= sum(ms) ? 'more' : 'less') + ' worthwhile in the arts, and ' + (price >= 0 ? 'cost about ' + usd(price) + ' a year in income' : 'even bring in about ' + usd(-price) + ' a year more') + ' over the whole stretch, because studying pays nothing. In the last year the sciences are ' + (gap >= 0 ? usd(gap) + ' ahead' : usd(-gap) + ' behind') + '. Whether that is a good price is yours to say.', 'Artists’ higher satisfaction is sourced. How much temperament adds is assumed, so this mostly restates the claim.', true);
      } else none('meaning', 'Add the free spirit to the people to test this.');
    } else ['slow', 'discipline', 'meaning'].forEach(k => none(k, 'Needs both the arts and the sciences.'));
    if (arts.length) {
      const l = ratio(A, 'lost', 'stay'), lc = sci.length ? ratio(C, 'lost', 'stay') : null;
      put('luck', share(l, d => d > 0.5), 'Of the arts starters who would have reached a living by staying, ' + pc(band(l)[1]) + ' had quit first' + (lc ? ' (sciences: ' + pc(band(lc)[1]) + ', mostly by leaving the course)' : '') + '. Holds means more than half.', 'No measured quitting rate was found, so this leans on an assumption.');
      if (res.lanes && A.some(c => sum(c.w.vol))) {
        const v = rate(A, 'vol'), a = rate(A, 'live'), g = band(v.map((y, w) => y / a[w]).filter(isFinite));
        put('leverage', share(v.map((y, w) => y - a[w]), d => d > 0), 'Going for volume with AI gives ' + pc(pooled(A, 'vol')) + ' a living, against ' + pc(pooled(A, 'live')) + ' for people who keep making their own work. ' + (share(v.map((y, w) => y - a[w]), d => d > 0) < 0.5 ? 'In most worlds the extra pieces don’t make up for how little each one draws; it pays only if a listener treats them nearly like human work.' : 'The extra pieces make up for how little each one draws.'), 'What an AI track draws is sourced for music (half of uploads, 1 to 3% of streams), assumed for writing and video.');
      } else none('leverage', 'Turn the AI shock on to test this.');
    } else ['luck', 'leverage'].forEach(k => none(k, 'Needs an arts lane.'));
    const dev = jobs.filter(l => l.id !== 'maths'), late = SI.filter(i => dev.every(l => x.starts[i] + 0.7 + (l.learn + 1) / 4 >= SHOCK));
    if (x.ai && dev.length && late.length && x.res.paths && pooled(pick(dev, late, TI), 'fin')) {
      const cs = pick(dev, late, TI), on = ratio(cs, 'h1', 'fin'), off = ratio(cs, 'h1Off', 'fin'), cut = on.map((y, w) => 1 - y / off[w]);
      put('entry', share(cut, d => d > 0.5), 'Of people who finished learning after ChatGPT, ' + pc(band(on)[1]) + ' had a software job within a year. Without AI it would be ' + pc(band(off)[1]) + '. Harder, not closed. Holds means AI cut it by more than half.', 'The hiring swing is sourced. AI’s own share of it is disputed, so the range is wide (a 10 to 50% cut by 2026). That range all but rules out “closed” from the start.', true);
    } else none('entry', 'Needs a software lane and a start late enough to finish after 2022.');
    const b = lanes.find(l => l.id === 'builder');
    if (x.ai && b && pooled(pick([b], SI, TI), 'liveOff')) {
      const cs = pick([b], SI, TI), on = rate(cs, 'live'), off = rate(cs, 'liveOff');
      put('ship', share(x.worlds.map(v => v.aiSpeed * v.aiCrowd), d => d > 1), pc(pooled(cs, 'live')) + ' make a living from their own software, against ' + pc(pooled(cs, 'liveOff')) + ' without AI. One person ships faster, and so does everyone else: launches are up about sevenfold.', 'Both the speed-up and the crowding are loosely sourced.');
    } else none('ship', 'Needs the own-software lane.');
    const crowd = lanes.filter(l => l.kind === 'crowd' && l.path !== 'athletics');
    if (crowd.length) {
      const t = crowd.map(l => res.lanes.find(z => z.id === l.id)).sort((p, q) => q.top1 - p.top1);
      none('keys', 'The top 1% of runs take ' + pc(t[t.length - 1].top1) + ' to ' + pc(t[0].top1) + ' of the money in the audience lanes, before and after AI alike. The model has no figure for whether AI made that worse, so it can’t test that part.');
    } else none('keys', 'Needs a lane where an audience decides.');
    if (x.ai && arts.length && jobs.length && pooled(A, 'liveOff')) {
      const J = pick(jobs, SI, TI), rel = cs => { const on = rate(cs, 'live'), off = rate(cs, 'liveOff'); return on.map((y, w) => (off[w] ? 1 - y / off[w] : NaN)); };
      const a = rel(A), j = rel(J), wr = lanes.find(l => l.id === 'writer');
      put('capture', share(j.map((y, w) => y - a[w]), d => d > 0), 'AI takes ' + pc(Math.max(0, 1 - pooled(J, 'live') / pooled(J, 'liveOff'))) + ' off the odds of a living in the study-then-job lanes and ' + pc(Math.max(0, 1 - pooled(A, 'live') / pooled(A, 'liveOff'))) + ' off the arts' + (wr ? '; writing alone loses ' + pc(Math.max(0, 1 - pooled(pick([wr], SI, TI), 'live') / pooled(pick([wr], SI, TI), 'liveOff'))) : '') + '.', 'Loosely sourced on both sides.');
    } else none('capture', 'Needs an arts lane, a job lane and the AI shock.');
    return out;
  }

  // a handful of single lives, to look at one by one
  function singles(query, laneId, start, count) {
    const cfg = setup(query), lane = cfg.lane[laneId], out = [];
    for (let i = 0; i < count; i++) {
      const type = PERSON[query.people[i % query.people.length]], ps = (query.seed || 1) * 1000003 + i * 1009 + (i % query.people.length) * 77 + 5, v = world(query.seed || 1, i, cfg.params);
      out.push(Object.assign({ who: type.name }, life(lane, start, person(type, ps), v, ps * 31 + cfg.lanes.indexOf(lane) * 131 + 7, query.years, { ai: query.ai, shift: query.shift || 0, shocks: cfg.shocks.length ? cfg.shocks : null, postings: cfg.postings, sights: cfg.sights(lane, start), trace: true })));
    }
    return out;
  }

  // raise it when a change here would give the same query a different result
  const VERSION = 2;
  globalThis.LOOKBACK_RUNS = { VERSION, setup, height, NOW, SHOCK, LIVING, SRC, PARAMS, LANES, LANE, PATHS, PEOPLE, PERSON, TESTS, S, batch, singles, life, odds, person, world, postings, shockAt, verdict };
})();
