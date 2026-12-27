// Retired 27 December 2026. The waves in here were set by hand and stop in 2026. Kept only so the old page beside it still opens; no job reads it. The live ones: api/_lib/waves.js, and next/domains.js for the bets.
// Generated from researched JSON (see README). Waves: [decimal year, 0..1 intensity relative to that wave's own peak].
// Shared waves run behind every lane. Bets: options that were open at a time, with evidence and outcome ranges.
window.LOOKBACK_SHARED = [
 {
  "id": "ai",
  "name": "AI",
  "confidence": "medium",
  "note": "Intensity = public attention/heat relative to its own peak (1.0 = peak, late-2025 to spring-2026 plateau). Points are hand-set from dated events, not a measured series (no Google Trends pull). 2016-2025 milestones are well documented. Many 2026 items come from newsletters/aggregators (GPT-5.5 April 2026, valuations, Nvidia flat YTD) and are NOT verified against primary sources; treat 2026 points as low confidence. Not financial advice: bets describe what happened and the evidence available, not what to do.",
  "sources": [
   "https://arxiv.org/abs/1706.03762",
   "https://openai.com/index/better-language-models/",
   "https://arxiv.org/abs/2005.14165",
   "https://openai.com/index/chatgpt/",
   "https://openai.com/index/gpt-4-research/",
   "https://arxiv.org/abs/2302.06590",
   "https://www.science.org/doi/10.1126/science.adh2586",
   "https://www.fool.com/investing/2026/02/23/if-youd-invested-1000-in-nvda-10-years-ago-heres-h/",
   "https://247wallst.com/investing/2025/12/29/if-you-invested-10000-in-nvidia-10-years-ago-heres-how-much-you-would-have-today/",
   "https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/04/generative-ai-digest-ai-drawn-into-geopolitics",
   "https://www.mitrade.com/insights/news/live-news/article-3-1938195-20260728"
  ],
  "points": [
   [
    2016.0,
    0.05
   ],
   [
    2016.2,
    0.1
   ],
   [
    2016.5,
    0.07
   ],
   [
    2017.0,
    0.07
   ],
   [
    2017.45,
    0.1
   ],
   [
    2017.9,
    0.09
   ],
   [
    2018.5,
    0.09
   ],
   [
    2018.8,
    0.11
   ],
   [
    2019.1,
    0.13
   ],
   [
    2019.6,
    0.12
   ],
   [
    2020.2,
    0.12
   ],
   [
    2020.45,
    0.2
   ],
   [
    2020.9,
    0.17
   ],
   [
    2021.45,
    0.19
   ],
   [
    2021.9,
    0.2
   ],
   [
    2022.25,
    0.24
   ],
   [
    2022.65,
    0.35
   ],
   [
    2022.91,
    0.62
   ],
   [
    2023.1,
    0.8
   ],
   [
    2023.2,
    0.92
   ],
   [
    2023.45,
    0.78
   ],
   [
    2023.88,
    0.82
   ],
   [
    2024.15,
    0.75
   ],
   [
    2024.5,
    0.76
   ],
   [
    2024.78,
    0.8
   ],
   [
    2025.07,
    0.9
   ],
   [
    2025.3,
    0.85
   ],
   [
    2025.6,
    0.9
   ],
   [
    2025.83,
    0.97
   ],
   [
    2025.97,
    0.95
   ],
   [
    2026.3,
    1.0
   ],
   [
    2026.6,
    0.95
   ],
   [
    2026.9,
    0.93
   ]
  ],
  "signals": [
   {
    "t": 2016.2,
    "text": "Mar 2016: DeepMind's AlphaGo beats Lee Sedol 4-1; mainstream press covers 'AI beats Go'."
   },
   {
    "t": 2017.45,
    "text": "Jun 2017: 'Attention Is All You Need' (Transformer) posted to arXiv; low public attention, high researcher attention."
   },
   {
    "t": 2018.8,
    "text": "Oct 2018: Google's BERT; language models start topping NLP benchmarks."
   },
   {
    "t": 2019.1,
    "text": "Feb 2019: OpenAI GPT-2 announced but withheld in full as 'too dangerous'; first widely noticed language-model story."
   },
   {
    "t": 2020.45,
    "text": "Jun 2020: GPT-3 paper (May) and API private beta (Jun 11); developers post demos writing code, essays, and web pages."
   },
   {
    "t": 2021.45,
    "text": "Jun 2021: GitHub Copilot technical preview; code completion by a language model in a mainstream editor."
   },
   {
    "t": 2022.25,
    "text": "Apr 2022: DALL-E 2 and later Midjourney open beta (Jul) make image generation visible to non-specialists."
   },
   {
    "t": 2022.65,
    "text": "Aug 22 2022: Stable Diffusion released openly; anyone can run image generation locally."
   },
   {
    "t": 2022.91,
    "text": "Nov 30 2022: ChatGPT launches; widely reported at ~100M users by Jan 2023."
   },
   {
    "t": 2023.2,
    "text": "Mar 14 2023: GPT-4 released (passes bar exam in OpenAI's report); Microsoft had announced a multi-billion investment in Jan 2023."
   },
   {
    "t": 2025.07,
    "text": "Jan 20-27 2025: DeepSeek-R1 release; Nvidia loses roughly $590B of market cap in a day (Jan 27), a record one-day loss at the time."
   },
   {
    "t": 2025.83,
    "text": "Oct 2025: Nvidia first company to pass a $5T market cap (reported)."
   },
   {
    "t": 2026.3,
    "text": "Apr 2026: OpenAI GPT-5.5 reported, aimed at agentic coding/computer use (aggregator sources; unverified against OpenAI primary)."
   }
  ],
  "bets": [
   {
    "id": "ai-self-study-dl",
    "title": "Teach yourself deep learning / ML",
    "open": [
     2016.0,
     2027
    ],
    "who": "Anyone comfortable with basic programming and some maths; works as a side-project while employed.",
    "cost": "Roughly 200-1,000 hours over 6-24 months; courses (fast.ai, Coursera/Stanford, later Karpathy lectures) are free or under a few hundred dollars; main cost is time and the risk of learning skills that become commoditised.",
    "evidenceThen": "2016: AlphaGo, ImageNet-era vision wins, free Coursera ML course; 2017: fast.ai course and Transformer paper; 2020: GPT-3 showed scaling working. Hiring demand for ML skills was visible in job postings throughout.",
    "baseRate": "Unknown. Proxy: MOOC completion rates are typically single-digit percent; of finishers, a minority convert it into a paid ML role. Treat as a low-odds route to an ML job, higher odds as a skill boost in a current job.",
    "outcomes": {
     "low": "Drop out or finish with no portfolio; time spent, no career change.",
     "typical": "Gain working literacy and a few projects; use ML in an existing role or as a stepping stone to analytics/data roles.",
     "high": "Land an ML engineer/research engineer role or get hired by an AI company on portfolio alone (a few documented cases; not a representative share)."
    },
    "sources": [
     "https://course.fast.ai/",
     "https://www.coursera.org/specializations/deep-learning"
    ],
    "confidence": "medium"
   },
   {
    "id": "ai-masters",
    "title": "Do an ML/AI master's degree",
    "open": [
     2016.0,
     2027
    ],
    "who": "Early-career people with a STEM background who want a credential to get past hiring filters, or who want a route into research.",
    "cost": "1-2 years; from about $7-10k all-in for online programs (e.g. Georgia Tech OMSCS, widely cited at under ~$10k total) to $50-100k+ for US on-campus; opportunity cost of lost salary.",
    "evidenceThen": "By 2016-17 ML job postings and big-tech ML teams were growing; the 2017 Transformer and 2020 GPT-3 results showed the field's frontier moving to people with deep training.",
    "baseRate": "Unknown. Proxy: most graduates of ML master's programs in 2018-2022 found some data/ML-related job; only a minority entered frontier-lab research roles, which mostly required a PhD or standout work.",
    "outcomes": {
     "low": "Debt or lost income with a job market that, after 2022-23 layoffs, under-valued generalist ML credentials.",
     "typical": "ML/data-science role with a salary premium over a generic software role (exact premium not verified here).",
     "high": "Entry to a frontier lab or well-funded AI startup with equity that later repriced sharply (see early-lab bet)."
    },
    "sources": [
     "https://omscs.gatech.edu/",
     "https://www.levels.fyi/"
    ],
    "confidence": "low"
   },
   {
    "id": "ai-join-early-lab",
    "title": "Join an early AI lab or AI startup",
    "open": [
     2016.0,
     2023.5
    ],
    "who": "Engineers, researchers, and operators willing to take a pay/stability risk for equity; needed to get through a selective hiring bar.",
    "cost": "Possible pay cut vs big tech, equity illiquid, startup failure risk; relocation (often SF/London).",
    "evidenceThen": "OpenAI founded Dec 2015; DeepMind acquired by Google 2014; Anthropic founded 2021 by ex-OpenAI staff. After GPT-3 (2020) it was visible that scaling labs were raising large rounds; after ChatGPT (late 2022) the window of 'early' rapidly closed.",
    "baseRate": "Unknown. Proxy: general venture base rate where most startups fail or return under cost; AI-lab employees who joined pre-2022 are a heavily survivor-biased group.",
    "outcomes": {
     "low": "Startup folds or is acqui-hired at roughly cost; equity worth little.",
     "typical": "Competitive salary, valuable experience, equity of uncertain value.",
     "high": "Equity in a lab whose valuation rose by orders of magnitude (e.g. OpenAI tender offers reported at $86B in early 2024 versus ~$29B in 2023; later rounds reported far higher)."
    },
    "sources": [
     "https://www.reuters.com/technology/openai-completes-deal-that-values-business-more-than-80-billion-nyt-reports-2024-02-16/",
     "https://www.anthropic.com/company"
    ],
    "confidence": "medium"
   },
   {
    "id": "ai-build-on-gpt-api",
    "title": "Build a product on GPT-3 / GPT-4 style APIs",
    "open": [
     2020.45,
     2027
    ],
    "who": "Developers, designers, or domain experts who can ship a small product and find distribution; solo or tiny team.",
    "cost": "Low upfront (API fees, a few weeks of build); risk that the model provider ships the same feature or API prices drop and commoditise the product.",
    "evidenceThen": "Jun 2020: GPT-3 API beta with public demos; 2021: Copilot showed a paid product; Nov 2022-Mar 2023: ChatGPT and GPT-4 with a public API (ChatGPT API Mar 1 2023) made building trivially cheap.",
    "baseRate": "Unknown. Proxy: the vast majority of 'GPT wrapper' apps launched 2023 did not become durable businesses; a small number scaled to large revenue.",
    "outcomes": {
     "low": "Product copied by the platform or by competitors; little revenue.",
     "typical": "Small side income or a portfolio piece that leads to a job.",
     "high": "Breakout companies (e.g. Jasper reached a reported $1.5B valuation in Oct 2022; Cursor/Anysphere reported at tens of billions by late 2025), though several early wrappers later stalled."
    },
    "sources": [
     "https://openai.com/index/openai-api/",
     "https://techcrunch.com/2022/10/18/ai-content-platform-jasper-raises-125m-at-a-1b-valuation/"
    ],
    "confidence": "medium"
   },
   {
    "id": "ai-literate-specialist",
    "title": "Become the AI-literate person in your own field",
    "open": [
     2022.9,
     2027
    ],
    "who": "Professionals (law, medicine, design, finance, writing, engineering, teaching) who already have domain knowledge and want to be fast with AI tools.",
    "cost": "Weeks to a few months of regular practice; subscription costs of roughly $20-200/month; risk of over-reliance or errors (hallucination) in high-stakes work.",
    "evidenceThen": "2023 controlled studies: Copilot users completed a coding task 55.8% faster (Peng et al.); ChatGPT cut writing task time ~40% and raised quality ~18% (Noy & Zhang, Science 2023).",
    "baseRate": "Unknown. Proxy: surveys and field studies show productivity gains concentrated among less-experienced workers; no good figure on career outcomes.",
    "outcomes": {
     "low": "Little measurable benefit or quality problems from unverified output.",
     "typical": "Moderate time savings on routine tasks; skill becomes baseline expectation rather than a differentiator.",
     "high": "Become the go-to person for AI-enabled workflows, with promotion or consulting income (anecdotal)."
    },
    "sources": [
     "https://arxiv.org/abs/2302.06590",
     "https://www.science.org/doi/10.1126/science.adh2586"
    ],
    "confidence": "medium"
   },
   {
    "id": "ai-buy-nvda",
    "title": "Hold AI-exposed stocks (Nvidia as the example)",
    "open": [
     2016.0,
     2027
    ],
    "who": "Anyone with a brokerage account and tolerance for large drawdowns; outcome depends heavily on entry date.",
    "cost": "Capital at risk; single-stock concentration risk; NVDA fell roughly 50%+ twice (Q4 2018 and 2022) before its run.",
    "evidenceThen": "2016-17: Nvidia GPUs were already the default hardware for deep learning and data-centre revenue was growing fast; Nov 2022: ChatGPT demonstrated demand, with the stock about 50% below its late-2021 peak.",
    "baseRate": "Not meaningful as a base rate: this is the best-known winner picked in hindsight. Proxy: most individual stocks underperform an index over a decade.",
    "outcomes": {
     "low": "Bought near the late-2021 or Oct 2025 peak area and sat through 40-60% drawdowns, or sold during them.",
     "typical": "Index-fund holders got a smaller AI-linked share via top weights (mega-cap tech).",
     "high": "Split-adjusted ~$0.76 (Feb 2016) to ~$188 (Feb 2026), about 24,000%+ per aggregator articles; ~$16.9 (Nov 30 2022) to ~$139 reported by mid-2025 (about 8x). By late July 2026 Nvidia was reportedly only ~4% up year-to-date (unverified)."
    },
    "sources": [
     "https://www.fool.com/investing/2026/02/23/if-youd-invested-1000-in-nvda-10-years-ago-heres-h/",
     "https://fourweekmba.com/ai-1000-in-nvidia-when-chatgpt-launched-is-worth-8202-today/",
     "https://www.mitrade.com/insights/news/live-news/article-3-1938195-20260728"
    ],
    "confidence": "medium"
   },
   {
    "id": "ai-native-company",
    "title": "Start an AI-native company or service",
    "open": [
     2023.2,
     2027
    ],
    "who": "Founders/operators with a distribution edge or deep domain problem; technical co-founder helps but cheap APIs lower the bar.",
    "cost": "Months to years of full-time effort; modest startup capital possible due to API pricing; heavy competition and platform risk; funding concentrated in a few companies.",
    "evidenceThen": "Mar 2023 GPT-4; sharp drops in API price per token through 2023-25; Y Combinator batches heavily AI-focused; venture funding to AI startups reported at record levels in 2024-25.",
    "baseRate": "Unknown. Proxy: historically ~90% of VC-backed startups fail to return capital; AI funding is concentrated, so the median new AI startup is probably worse off than headline valuations suggest.",
    "outcomes": {
     "low": "Product commoditised by a model update; shut down within 1-2 years.",
     "typical": "Small profitable niche tool or acqui-hire.",
     "high": "Rapid revenue ramp and multi-billion valuations for a handful (coding and agent companies reported most prominently)."
    },
    "sources": [
     "https://www.ycombinator.com/",
     "https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/02/generative-ai-digest-a-fast-start-to-2026"
    ],
    "confidence": "low"
   },
   {
    "id": "ai-now-agents-evals",
    "title": "NOW: Build and oversee AI agent workflows in your field",
    "open": [
     2025.5,
     2027
    ],
    "who": "Developers and operators who already use AI tools daily and can verify output; also managers redesigning workflows.",
    "cost": "A few months of practice; tool subscriptions; risk of security and reliability failures (prompt injection, wrong actions) and of vendor churn as models change every few months.",
    "evidenceThen": "2025-26: coding agents became mainstream; reported April 2026 release of GPT-5.5 for agentic coding and computer use (unverified aggregator). Several 'agent' demos in early 2026 drew attention but also security concerns (unverified).",
    "baseRate": "Unknown; too early. Proxy: adoption of previous waves (cloud, mobile) rewarded early skilled adopters but most pilots failed to scale.",
    "outcomes": {
     "low": "Skills tied to tools that are replaced within a year; unreliable agents cause costly mistakes.",
     "typical": "Moderate productivity gains and an edge on peers who have not adopted.",
     "high": "Lead a team or business that gets 2-5x throughput on routine work (anecdotal)."
    },
    "sources": [
     "https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/04/generative-ai-digest-ai-drawn-into-geopolitics",
     "https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/03/generative-ai-digest-openclaw-and-moltbook-make-a-splash"
    ],
    "confidence": "low"
   },
   {
    "id": "ai-now-valuation-exposure",
    "title": "NOW: Decide whether and how to hold AI exposure at 2026 valuations",
    "open": [
     2025.8,
     2027
    ],
    "who": "Investors with a long horizon who can tolerate a 40-60% drawdown; described as an option only, not advice.",
    "cost": "Capital at risk; valuations were already very high (Nvidia ~$5T in Oct 2025; OpenAI/Anthropic private valuations reported in the hundreds of billions to ~$1T on secondary markets, unverified).",
    "evidenceThen": "Evidence is mixed: revenue growth at labs and chip makers is real, but July 2026 reporting says Nvidia was only ~4% up YTD while Apple outperformed; history (2000 dot-com, 2022 NVDA -50%) shows large drawdowns following peaks.",
    "baseRate": "Unknown. Proxy: after earlier tech booms, leading firms often survived but entry-at-peak holders waited years to break even.",
    "outcomes": {
     "low": "Entry near peak followed by multi-year drawdown or a capital-spending pullback.",
     "typical": "Roughly market-like returns with higher volatility.",
     "high": "Continued compounding if AI revenue growth keeps pace with capex."
    },
    "sources": [
     "https://www.mitrade.com/insights/news/live-news/article-3-1938195-20260728",
     "https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/04/generative-ai-digest-ai-drawn-into-geopolitics"
    ],
    "confidence": "low"
   }
  ]
 },
 {
  "id": "crypto",
  "name": "Crypto",
  "confidence": "medium",
  "note": "Intensity = public attention/heat relative to its own peak (1.0 = Nov 2021 mania peak; Dec 2017 and Oct 2025 are close behind). Points hand-set from dated events, not a Google Trends pull. Prices through Oct 2025 are well documented. 2026: BTC fell below $70k on Feb 5 and ~ $60k Feb 6 2026 (multiple outlets). Dec 2026 price is UNVERIFIED and conflicting: search results report $58-62k range on Dec 1, a drop under $41k on Dec 5-6 (quantum-computing fears), and a rebound above $51k on Dec 9. Treat any late-2026 number as low confidence. No financial advice; the bets describe what happened.",
  "sources": [
   "https://www.aljazeera.com/economy/2026/2/5/bitcoin-plunge-continues-erasing-gains-since-trumps-election",
   "https://fortune.com/2026/02/20/bitcoin-ethereum-price-today-worst-starts-in-history-rebound-in-sight/",
   "https://cryptobriefing.com/bitcoin-climbs-back-above-51000/",
   "https://www.fool.com/investing/2026/12/04/what-bitcoin-needs-for-a-2027-rebound/",
   "https://www.bloomberg.com/news/articles/2026-02-06/bitcoin-selloff-explained-what-triggered-the-crypto-selloff-and-what-comes-next",
   "https://www.sec.gov/newsroom/press-releases/2024-1",
   "https://www.congress.gov/bill/119th-congress/senate-bill/1582"
  ],
  "points": [
   [
    2016.0,
    0.1
   ],
   [
    2016.52,
    0.12
   ],
   [
    2017.0,
    0.15
   ],
   [
    2017.5,
    0.3
   ],
   [
    2017.68,
    0.35
   ],
   [
    2017.95,
    0.9
   ],
   [
    2018.1,
    0.6
   ],
   [
    2018.5,
    0.25
   ],
   [
    2018.95,
    0.15
   ],
   [
    2019.3,
    0.22
   ],
   [
    2019.47,
    0.3
   ],
   [
    2019.9,
    0.15
   ],
   [
    2020.2,
    0.22
   ],
   [
    2020.5,
    0.25
   ],
   [
    2020.85,
    0.4
   ],
   [
    2021.1,
    0.65
   ],
   [
    2021.3,
    0.85
   ],
   [
    2021.38,
    0.6
   ],
   [
    2021.55,
    0.55
   ],
   [
    2021.85,
    1.0
   ],
   [
    2022.1,
    0.65
   ],
   [
    2022.35,
    0.7
   ],
   [
    2022.5,
    0.45
   ],
   [
    2022.86,
    0.75
   ],
   [
    2023.0,
    0.4
   ],
   [
    2023.45,
    0.35
   ],
   [
    2023.8,
    0.45
   ],
   [
    2024.03,
    0.7
   ],
   [
    2024.2,
    0.75
   ],
   [
    2024.3,
    0.6
   ],
   [
    2024.6,
    0.5
   ],
   [
    2024.85,
    0.8
   ],
   [
    2024.93,
    0.85
   ],
   [
    2025.05,
    0.85
   ],
   [
    2025.25,
    0.65
   ],
   [
    2025.55,
    0.8
   ],
   [
    2025.77,
    0.88
   ],
   [
    2025.78,
    0.75
   ],
   [
    2025.9,
    0.55
   ],
   [
    2026.1,
    0.55
   ],
   [
    2026.4,
    0.4
   ],
   [
    2026.7,
    0.35
   ],
   [
    2026.93,
    0.4
   ]
  ],
  "signals": [
   {
    "t": 2016.52,
    "text": "Jul 9 2016: Bitcoin's second halving; Jun 2016 DAO hack on Ethereum raised then tested the 'smart contract' idea."
   },
   {
    "t": 2017.68,
    "text": "Sep 4 2017: China bans ICOs; 2017 ICO funding reported in the billions of dollars, with a 2017 Satis Group report estimating ~78% of ICOs were scams."
   },
   {
    "t": 2017.95,
    "text": "Dec 10-17 2017: CME and Cboe launch BTC futures; BTC peaks near $19.7k on Dec 17."
   },
   {
    "t": 2018.95,
    "text": "Dec 15 2018: BTC bottoms near $3.2k, about 84% below the 2017 top."
   },
   {
    "t": 2020.2,
    "text": "Mar 12-13 2020: COVID crash, BTC falls to ~$3.8k within a day."
   },
   {
    "t": 2020.5,
    "text": "Jun-Aug 2020: Compound's COMP token launches (Jun 15), starting 'DeFi summer'; DeFi locked value rises from ~$1B to billions."
   },
   {
    "t": 2020.95,
    "text": "Dec 16 2020: BTC passes its 2017 high (~$20k) for the first time."
   },
   {
    "t": 2021.2,
    "text": "Mar 11 2021: Beeple's NFT sells at Christie's for ~$69M; Feb 8 Tesla discloses $1.5B BTC purchase."
   },
   {
    "t": 2021.29,
    "text": "Apr 14 2021: Coinbase direct listing (reference ~$250/share, ~$85B); BTC ~$64.9k that day."
   },
   {
    "t": 2021.85,
    "text": "Nov 10 2021: BTC all-time high ~$69k; ETH ~$4.8k."
   },
   {
    "t": 2022.35,
    "text": "May 2022: Terra/UST stablecoin collapses, wiping tens of billions; Celsius and Three Arrows fail in June-July."
   },
   {
    "t": 2022.86,
    "text": "Nov 11 2022: FTX files for bankruptcy; BTC bottoms near $15.5k around Nov 21."
   },
   {
    "t": 2024.03,
    "text": "Jan 10 2024: SEC approves spot Bitcoin ETFs; BTC reaches ~$73.8k record in Mar 2024."
   },
   {
    "t": 2024.93,
    "text": "Dec 5 2024: BTC passes $100k after the Nov 5 US election."
   },
   {
    "t": 2025.55,
    "text": "Jul 18 2025: GENIUS Act (US stablecoin law) signed; Oct 6 2025: BTC record ~$126k."
   },
   {
    "t": 2026.1,
    "text": "Feb 5-6 2026: BTC falls below $70k and touches ~$60k, erasing gains since the Nov 2024 election (multiple outlets)."
   }
  ],
  "bets": [
   {
    "id": "crypto-hold-btc-2016",
    "title": "Buy and hold Bitcoin from 2016-17",
    "open": [
     2016.0,
     2018.0
    ],
    "who": "Anyone able to hold through repeated 70-85% drawdowns and manage self-custody or exchange risk.",
    "cost": "Capital at risk; exchange hacks (e.g. Mt. Gox 2014) and lost-key risk; no cash flows.",
    "evidenceThen": "BTC had been around since 2009; second halving Jul 2016; price roughly $430 (Jan 2016) and ~$960 (Jan 2017). Prior 80%+ drawdowns (2011, 2013-15) were visible.",
    "baseRate": "Unknown. Proxy: adoption surveys; many who bought in Dec 2017 near $19.7k saw ~84% falls and about three years to recover; holders from early 2016 were up many-fold by late 2025.",
    "outcomes": {
     "low": "Bought near Dec 2017 at ~$19k, sold after the Dec 2018 ~$3.2k low (about -84%).",
     "typical": "Held through volatility; roughly 10x-100x from 2016 entries to Oct 2025 high (~$126k) on paper.",
     "high": "Held from ~$430 to ~$126k at the Oct 2025 peak (about 290x), though later down to ~$51-60k in Dec 2026 (unverified)."
    },
    "sources": [
     "https://www.coingecko.com/en/coins/bitcoin/historical_data",
     "https://www.aljazeera.com/economy/2026/2/5/bitcoin-plunge-continues-erasing-gains-since-trumps-election"
    ],
    "confidence": "medium"
   },
   {
    "id": "crypto-ico-2017",
    "title": "Buy tokens in ICOs (2017 mania)",
    "open": [
     2017.0,
     2018.1
    ],
    "who": "Speculators comfortable reading whitepapers and accepting total-loss risk; early crypto-natives.",
    "cost": "Entire stake could go to zero; many ICOs required sending ETH to unaudited contracts; regulatory risk (SEC actions from Jul 2017 DAO report; China ban Sep 2017).",
    "evidenceThen": "ETH-based ICOs raised billions in 2017; SEC DAO report (Jul 25 2017) and China ban (Sep 4 2017) were warnings; Satis Group's 2017 study estimated ~78% of ICOs were scams.",
    "baseRate": "Low. Proxy: academic and industry reviews found most 2017 ICO tokens trading far below issue price within a year or two; a small number (e.g. early Ethereum, Chainlink) returned large multiples.",
    "outcomes": {
     "low": "Total loss (scam or abandoned project).",
     "typical": "Token fell 80-99% from peak by 2019.",
     "high": "A handful (e.g. Ethereum Jun 2014 presale, Chainlink 2017) returned dozens to hundreds of times from ICO price."
    },
    "sources": [
     "https://www.sec.gov/litigation/investreport/34-81207.pdf",
     "https://www.coindesk.com/ico-tracker"
    ],
    "confidence": "medium"
   },
   {
    "id": "crypto-defi-farming-2020",
    "title": "DeFi yield farming and liquidity provision",
    "open": [
     2020.45,
     2022.4
    ],
    "who": "Technically comfortable users who can use wallets, understand smart contract risk, and monitor positions.",
    "cost": "Gas fees on Ethereum could consume small positions; smart contract exploits; impermanent loss; token reward values often fell.",
    "evidenceThen": "Jun 2020 COMP launch; Uniswap, Aave, Yearn grew; DeFi total locked value grew from ~$1B to roughly $180B (Nov 2021) before collapsing.",
    "baseRate": "Unknown. Proxy: high reported APYs often paid in tokens that dropped sharply; Chainalysis counted billions in DeFi hacks in 2021-22.",
    "outcomes": {
     "low": "Lost funds in an exploit or rug pull, or farmed tokens that fell 90%+.",
     "typical": "Modest net gain or loss after fees, depending on exit timing.",
     "high": "Early liquidity providers and governance-token earners (Uniswap UNI airdrop Sep 2020 worth thousands at the time) cashed out near late-2021 highs."
    },
    "sources": [
     "https://defillama.com/",
     "https://blog.chainalysis.com/reports/2022-defi-hacks/"
    ],
    "confidence": "low"
   },
   {
    "id": "crypto-nft-2021",
    "title": "Trade or create NFTs (2021 peak)",
    "open": [
     2021.0,
     2022.4
    ],
    "who": "Artists with audiences, collectors with spare capital, communities that can build around a collection.",
    "cost": "Gas fees and mint prices; floor prices illiquid; wash trading and scam risk; opportunity cost.",
    "evidenceThen": "Mar 11 2021 Beeple $69M sale; OpenSea volume exploded in Aug 2021; Bored Ape Yacht Club launched Apr 2021 (mint ~0.08 ETH).",
    "baseRate": "Low. Proxy: a 2023 dappGambl analysis reported ~95% of NFT collections had effectively zero market cap; treat this source as medium-low reliability.",
    "outcomes": {
     "low": "Held collection that went to zero or could not be sold.",
     "typical": "Bought near peak and sold at a large loss; creators earned small sums.",
     "high": "Early minters of top collections or established artists sold for tens to thousands of ETH in 2021."
    },
    "sources": [
     "https://www.christies.com/en/lot/lot-6290592",
     "https://dappgambl.com/nfts/"
    ],
    "confidence": "low"
   },
   {
    "id": "crypto-work-industry",
    "title": "Work in the crypto industry",
    "open": [
     2017.0,
     2027
    ],
    "who": "Engineers (Solidity/Rust), security researchers, compliance, product and growth staff, often with token or equity pay.",
    "cost": "Career volatility: hiring surged in 2021 and layoffs followed (Coinbase cut 18% of staff in Jun 2022); regulatory uncertainty; token-denominated pay swings.",
    "evidenceThen": "Coinbase direct listing Apr 14 2021 and venture funding peaked in 2021; the bear market and FTX collapse (Nov 2022) showed counterparty risk. In 2024-25 spot ETFs and US stablecoin law (GENIUS Act, Jul 18 2025) revived institutional hiring.",
    "baseRate": "Unknown. Proxy: crypto firms' headcount followed price cycles; a sizable share of 2021-22 hires were laid off in 2022-23.",
    "outcomes": {
     "low": "Employer collapses (e.g. FTX, Celsius) and pay or tokens are lost.",
     "typical": "Higher-than-average pay with cyclical layoffs; transferable skills in security and payments.",
     "high": "Early employees at winners (Coinbase, Circle-class firms) with large equity or token upside."
    },
    "sources": [
     "https://www.coinbase.com/blog/a-message-from-brian-armstrong-to-coinbase-employees",
     "https://www.congress.gov/bill/119th-congress/senate-bill/1582"
    ],
    "confidence": "medium"
   },
   {
    "id": "crypto-post-ftx-btc-etf",
    "title": "Buy Bitcoin after the 2022 bottom or the 2024 ETF approval",
    "open": [
     2022.9,
     2027
    ],
    "who": "Investors who wanted exposure through a regulated vehicle or exchange; ETF route removes self-custody risk.",
    "cost": "Capital at risk; ETFs charge fees (low, roughly 0.2-0.25%); price drawdowns of 25-35% inside a single year were common.",
    "evidenceThen": "Nov 2022: FTX collapse with BTC near $15.5k, sentiment at a low; Jun 2023 BlackRock filed for a spot ETF; Jan 10 2024 SEC approved spot Bitcoin ETFs.",
    "baseRate": "Unknown. Proxy: every earlier post-bottom entry (2015, 2019) produced a multi-year gain, but that does not predict the next cycle.",
    "outcomes": {
     "low": "Bought ~$100-126k in Dec 2024-Oct 2025 and saw ~50-60% unrealised loss by Dec 2026 (unverified price).",
     "typical": "Entered at $30-70k in 2023-24; roughly flat to moderately up by Dec 2026 depending on price (unverified).",
     "high": "Bought ~$16k in Nov 2022 and held to the ~$126k Oct 2025 peak, about 7.5x."
    },
    "sources": [
     "https://www.sec.gov/newsroom/press-releases/2024-1",
     "https://www.aljazeera.com/economy/2026/2/5/bitcoin-plunge-continues-erasing-gains-since-trumps-election"
    ],
    "confidence": "medium"
   },
   {
    "id": "crypto-memecoins-2024",
    "title": "Trade memecoins (2024-25)",
    "open": [
     2024.0,
     2026.0
    ],
    "who": "Very high risk-tolerance traders able to act on-chain within minutes; small-stake entertainment capital.",
    "cost": "High probability of total loss; rug pulls, insiders, bots, and thin liquidity; time spent monitoring.",
    "evidenceThen": "Pump.fun launched Jan 2024 making token creation trivial; Solana memecoins ran in 2024; TRUMP coin launched Jan 17 2025 and fell sharply after its spike; LIBRA (Feb 2025) became a scandal.",
    "baseRate": "Very low. Proxy: a Solidus Labs analysis reported ~98% of Pump.fun tokens showed pump-and-dump traits (medium-low reliability, unverified here).",
    "outcomes": {
     "low": "Total loss of stake in minutes to days.",
     "typical": "Small net loss after fees and slippage.",
     "high": "Rare early entries into winners returned 10-1,000x; most such profits came to insiders and bots."
    },
    "sources": [
     "https://pump.fun/",
     "https://www.bloomberg.com/news/articles/2025-02-17/libra-memecoin-crash"
    ],
    "confidence": "low"
   },
   {
    "id": "crypto-now-drawdown-or-stablecoins",
    "title": "NOW: Choose between BTC after a ~60% drawdown and stablecoin/payments work",
    "open": [
     2025.55,
     2027
    ],
    "who": "Two profiles: long-horizon investors who can sit through volatility (option only, not advice); builders and compliance/fintech staff interested in stablecoin rails after the GENIUS Act.",
    "cost": "Investor route: capital at risk with BTC down ~60% from the Oct 2025 high at ~$51k (Dec 9 2026, unverified) with prior drawdowns of -84% (2018) and -77% (2022) as references. Builder route: time and regulatory-compliance burden.",
    "evidenceThen": "Past BTC cycles: peak to trough 12-14 months; the Oct 2025 peak was followed by 4+ months of decline into Feb 2026 and continued weakness (a Dec 2026 report cited quantum-computing fears). Stablecoin use is growing and the GENIUS Act (Jul 18 2025) gives a US legal framework.",
    "baseRate": "Unknown. Proxy: after 2018 and 2022 troughs, 24-36 months to a new high; no guarantee the pattern repeats.",
    "outcomes": {
     "low": "Further drawdown toward earlier cycle-bottom ratios (BTC -75% to -85% from peak implies roughly $19-32k).",
     "typical": "Sideways range for months with high volatility.",
     "high": "Recovery to prior highs if ETF inflows and institutional demand return."
    },
    "sources": [
     "https://www.fool.com/investing/2026/12/04/what-bitcoin-needs-for-a-2027-rebound/",
     "https://cryptobriefing.com/bitcoin-climbs-back-above-51000/",
     "https://www.congress.gov/bill/119th-congress/senate-bill/1582"
    ],
    "confidence": "low"
   }
  ]
 },
 {
  "id": "conventional",
  "name": "Conventional path",
  "confidence": "low",
  "note": "Intensity = how well the conventional degree -> entry-level job route was paying off for new US graduates, 1 = best year in the window (about early-to-mid 2019: recent-grad unemployment 3.6% in Mar 2019 and 3.9% in Dec 2019, about 41% underemployed, with a strong labor market). The curve is a hand-set composite judged from dated series, NOT a measured index. Anchors: NY Fed Labor Market for Recent College Graduates (ages 22-27 with a bachelor's or higher; Sep 2015 unemployment just below 5% and underemployment 44.1%; Mar 2019 3.6%; Mar 2025 5.8%, highest since 2021; Q4 2025 about 5.7% with underemployment 42.5%, highest since 2020; Mar 2026 5.6% vs about 4.2% for all adults; Q3 2026 5.2% and 42.5%), NACE hiring projections (Class of 2022 +26.6% to +31.6%; Class of 2023 fall +14.7% cut to +3.9% in spring; Class of 2025 fall +7.3% cut to +0.6%; Class of 2026 fall +1.6%, spring update +5.6%), Indeed Hiring Lab (entry-level postings peaked 2022, down 7.5% YoY in May 2026), Handshake (postings -15-16% and applications per posting +26-30%, Aug 2024-Aug 2025), BLS earnings by education (2025: bachelor's $1,578/week and 2.8% unemployment vs high school $966 and 4.3%), and student debt ($1.656T, NY Fed Q3 2026). The 2020 dip, the 2021-22 rebound and the 2016-18 ramp are inferred from memory of the NY Fed series and from NACE; the NY Fed interactive's numeric series could not be opened, so 2016-2024 points are low-to-medium confidence. Key sign that the premium story is not one-way: the degree still pays on average (BLS 2025 bachelor's weekly earnings are about 63% above high school; recent grads' 5.6% unemployment is still below the 7.2% for same-age non-grads in Mar 2026), but the old recent-grad advantage over the overall unemployment rate has been gone since about 2021 and the first-job squeeze is concentrated in entry-level and software roles. The two series that move the curve most are unemployment relative to all workers and entry-level postings; wage premium and debt move it less. US focus. EU: Eurostat reports 82.3% of people aged 20-34 who left education 1-3 years earlier (ISCED 3-8, so not only graduates) were employed in 2024, from 69.6% in Italy to 91.6% in the Netherlands; a 2025 figure of 83.0% appears only in secondary reporting. OECD Education at a Glance 2025: tertiary workers earn about 54% more than upper-secondary on average (Chile 112%). Latin America: ILO reports youth (15-24) unemployment nearly three times the adult rate and 56% of young workers informal; no graduate-specific series was found, so there is no like-for-like LatAm graduate comparison here. 2026 values (all Q1-Q3 2026 NY Fed numbers, the 4.2% overall rate, NACE Apr 2026, Indeed Jul 2026) come from news reports and aggregator pages for the NY Fed items and are not checked against the NY Fed interactive itself. Not advice.",
  "sources": [
   "https://www.newyorkfed.org/research/college-labor-market",
   "https://www.newyorkfed.org/newsevents/news/research/2016/an160129",
   "https://news.bloomberglaw.com/new-york-brief/unemployment-for-recent-college-grads-remains-high-ny-fed-says",
   "https://www.fingerlakes1.com/2026/11/10/college-graduate-unemployment-eases-but-many-still-work-in-jobs-that-dont-require-degrees/",
   "https://incontext.indiana.edu/2025/sept-oct/article1.asp",
   "https://www.yahoo.com/news/recent-college-grads-face-toughest-203938026.html",
   "https://naceweb.org/about-us/press/2026/outlook-brightens-for-college-class-of-2026-entry-level-hiring",
   "https://naceweb.org/research/reports/job-outlook/2026/",
   "https://hiringlab.indeed.com/2026/07/23/the-labor-market-is-tilting-toward-seniority/",
   "http://hiringlab.indeed.com/2026/04/23/new-grads-looking-for-work-the-struggle-is-real/",
   "https://www.bls.gov/emp/tables/unemployment-earnings-education.htm",
   "https://www.newyorkfed.org/newsevents/news/research/2026/20261110",
   "https://www.stlouisfed.org/on-the-economy/2026/aug/how-does-college-premium-change-over-career",
   "https://www.burningglassinstitute.org/s/Talent-Disrupted-03052024.pdf",
   "https://digitaleconomy.stanford.edu/news/canariesaug26/",
   "https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20240821-1",
   "https://www.oecd.org/en/about/news/press-releases/2025/09/educational-attainment-at-an-all-time-high-but-barriers-to-access-and-low-completion-rates-must-be-addressed-says-oecd.html",
   "https://www.ilo.org/resource/news/employment-holds-steady-latin-america-and-caribbean-informality-and"
  ],
  "points": [
   [
    2016.0,
    0.6
   ],
   [
    2016.6,
    0.64
   ],
   [
    2017.5,
    0.7
   ],
   [
    2018.5,
    0.8
   ],
   [
    2019.2,
    1.0
   ],
   [
    2019.9,
    0.97
   ],
   [
    2020.3,
    0.4
   ],
   [
    2020.8,
    0.42
   ],
   [
    2021.4,
    0.68
   ],
   [
    2022.0,
    0.88
   ],
   [
    2022.5,
    0.9
   ],
   [
    2023.0,
    0.82
   ],
   [
    2023.6,
    0.7
   ],
   [
    2024.2,
    0.58
   ],
   [
    2024.8,
    0.5
   ],
   [
    2025.2,
    0.4
   ],
   [
    2025.6,
    0.34
   ],
   [
    2025.95,
    0.27
   ],
   [
    2026.2,
    0.26
   ],
   [
    2026.5,
    0.3
   ],
   [
    2026.8,
    0.33
   ],
   [
    2026.9,
    0.33
   ]
  ],
  "signals": [
   {
    "t": 2016.08,
    "text": "Jan 29 2016: NY Fed launches its College Labor Market page. Recent-grad unemployment just below 5% (Sep 2015, down from 7.1% in Mar 2011), underemployment 44.1%, median recent-grad wage $43,000 vs $25,000 for same-age high-school-only workers; business management, fine arts and criminal justice over 60% underemployed, nursing and engineering under 20%."
   },
   {
    "t": 2019.2,
    "text": "Mar 2019: recent-grad unemployment 3.6% (NY Fed, reported May 2026). Dec 2019: 3.9% for ages 22-27 with a bachelor's vs 3.6% for all workers 16-65, underemployment about 41% (NY Fed page snapshots)."
   },
   {
    "t": 2020.7,
    "text": "Fall 2020: Council of Graduate Schools reports graduate applications +7.3% and first-time graduate enrollment +1.8% (domestic first-time +12.9%, international -37.4%); staying in school was a common response to the COVID labor market."
   },
   {
    "t": 2022.0,
    "text": "Class of 2022: NACE employers project +26.6% to +31.6% more new-graduate hires than 2021 (sources differ on the figure); Indeed entry-level postings peak in 2022 and trend down afterward."
   },
   {
    "t": 2023.6,
    "text": "2023: NACE Class of 2023 fall projection +14.7% is cut to +3.9% in the spring update; late 2022 onward, a bootcamp industry source says the sector 'began to crash' (IT Brew, Oct 2024)."
   },
   {
    "t": 2024.15,
    "text": "Feb 2024: Strada and Burning Glass Institute 'Talent Disrupted' finds 52% of bachelor's graduates underemployed one year after graduating and 45% still underemployed ten years later; major and internships explain most of the differences."
   },
   {
    "t": 2025.05,
    "text": "Jan 20 2025: US federal civilian hiring freeze (an Oct 15 2025 order largely kept it, with agency hiring committees); Jan 2025-Jan 2026 about 386,826 federal workers left and about 122,000 joined, 55% fewer hires than 2024 (Pew analysis cited by Fortune)."
   },
   {
    "t": 2025.22,
    "text": "Mar-May 2025: NY Fed recent-grad unemployment 5.8% in March, highest since 2021, and above the overall rate of about 4%; NACE Class of 2025 projection falls from +7.3% (fall 2024) to +0.6% (spring)."
   },
   {
    "t": 2025.65,
    "text": "Aug 2025: Handshake postings -15-16% YoY and applications per posting +26-30%; Stanford 'Canaries in the Coal Mine' finds a 16% relative employment decline for ages 22-25 in the most AI-exposed jobs (Aug 2026 revision: about 19%, ADP data through Jun 2026)."
   },
   {
    "t": 2025.95,
    "text": "Q4 2025: NY Fed recent-grad unemployment about 5.7% and underemployment 42.5%, the highest since 2020; the recent-grad rate has run above the overall rate since about 2021."
   },
   {
    "t": 2026.35,
    "text": "Apr-May 2026: NACE spring update lifts the Class of 2026 hiring projection to +5.6% (from +1.6% in fall 2025); NY Fed Mar 2026 recent-grad unemployment 5.6% vs 3.6% in Mar 2019; Indeed says entry-level postings are -7.5% YoY (May 2026) and the share of software-development postings that are entry-level is about 4.5% (Q1 2026)."
   },
   {
    "t": 2026.85,
    "text": "Nov 2026: NY Fed Q3 2026 recent-grad unemployment falls to 5.2%, lowest in over a year, while underemployment ticks up to 42.5%; student loan balances are $1.656T (NY Fed, Nov 10 2026)."
   }
  ],
  "bets": [
   {
    "id": "conv-bachelors-2016-2020",
    "title": "Enroll in a four-year bachelor's degree (2016-2020 entry)",
    "open": [
     2016.0,
     2020.7
    ],
    "who": "Recent high school graduates (or later starters) able to enroll full-time and finish; outcomes depend heavily on major, internships and finishing.",
    "cost": "Four to six years of tuition and forgone earnings; at graduation borrowers in the Class of 2024 averaged about $29,890 in debt (U.S. News survey via a secondary source; roughly $29,000-$30,000 across College Board, LendingTree and others; 2016-20 cohort figures not checked). Total US student debt is $1.656T (NY Fed, Q3 2026).",
    "evidenceThen": "2016: NY Fed showed recent-grad unemployment just under 5%, median wage $43,000 vs $25,000 without a degree, underemployment 44.1%. Pre-pandemic NY Fed Dec 2019: recent-grad unemployment 3.9% vs 3.6% for all workers. Graduates of this cohort hit the COVID shock (2020) or the 2022-23 hiring boom depending on graduation year.",
    "baseRate": "Six-year completion for the fall 2019 cohort was 61.1% (National Student Clearinghouse, Dec 2025), so roughly 39% had not finished within six years (9.0% were still enrolled); the fall 2017 cohort eight-year rate was 64.8%. Strada/Burning Glass: 52% of graduates underemployed one year out, 45% ten years out.",
    "outcomes": {
     "low": "No degree after six years (about 39%, some still enrolled) with debt and no credential; or a degree plus first job outside degree level that persists (45% underemployed at year ten).",
     "typical": "Degree in a mid-demand major; roughly 40-44% of recent grads in jobs that do not typically need a degree (NY Fed 41-44% over the window); long-run weekly earnings in 2025 of $1,578 vs $966 for high school only and 2.8% vs 4.3% unemployment (BLS).",
     "high": "Engineering, nursing or similar: underemployment under 20% (NY Fed) and early-career pay well above the $43,000 median of 2015."
    },
    "sources": [
     "https://www.newyorkfed.org/newsevents/news/research/2016/an160129",
     "https://www.studentclearinghouse.org/news/college-completion-rates-hold-steady-at-recent-highs/",
     "https://www.highereddive.com/news/college-completion-rate-holds-steady-above-61/806963/",
     "https://www.burningglassinstitute.org/s/Talent-Disrupted-03052024.pdf",
     "https://www.bls.gov/emp/tables/unemployment-earnings-education.htm",
     "https://wtop.com/news/2026/06/how-much-student-loan-debt-does-the-average-college-graduate-have/",
     "https://www.newyorkfed.org/newsevents/news/research/2026/20261110"
    ],
    "confidence": "medium"
   },
   {
    "id": "conv-bachelors-business-humanities",
    "title": "Pick business or humanities as the bachelor's major",
    "open": [
     2016.0,
     2027
    ],
    "who": "Students who want a broad degree without a licensed or technical track; later outcomes depend on internships, network and graduate study.",
    "cost": "Same tuition as other majors but lower early-career pay and a higher chance of working below degree level; many humanities graduates add graduate school (NY Fed: 50.2% of history bachelor's holders also hold a graduate degree, Feb 2022 data).",
    "evidenceThen": "NY Fed Jan 2016: underemployment over 60% for business management, fine arts and criminal justice (nursing and engineering under 20%); anthropology and geography unemployment nearly 9%. In 2024 data (released Feb 2026) anthropology had the highest recent-grad unemployment among 73 majors at 7.9%; criminal justice and performing arts had underemployment near two-thirds; education majors had very low unemployment (special education 0.7%, elementary 1.2%).",
    "baseRate": "All recent grads: unemployment 5.6% and underemployment about 42% (2024 data, NY Fed). Strada/Burning Glass found major and internships explained more of the underemployment differences than any other factor. A figure for business or humanities specifically in 2026 could not be extracted from the NY Fed table.",
    "outcomes": {
     "low": "Anthropology-type unemployment near 8-9% and a first job outside degree level that sticks (45% still underemployed at year ten across all majors).",
     "typical": "Underemployed in the first job at above-average rates (over 60% for business management in the 2016 NY Fed data), then moving into college-level work or graduate school.",
     "high": "Finance, accounting or sales track with internships, entering at or above the overall median recent-grad wage ($43,000 in 2015, current figure not verified)."
    },
    "sources": [
     "https://www.newyorkfed.org/newsevents/news/research/2016/an160129",
     "https://e.vnexpress.net/news/tech/tech-news/us-s-computer-science-grads-face-5th-highest-unemployment-rate-5048578.html",
     "http://hiringlab.indeed.com/2026/04/23/new-grads-looking-for-work-the-struggle-is-real/",
     "https://www.newyorkfed.org/research/college-labor-market",
     "https://www.burningglassinstitute.org/s/Talent-Disrupted-03052024.pdf"
    ],
    "confidence": "low"
   },
   {
    "id": "conv-cs-degree",
    "title": "Computer science degree (boom, then the 2023-26 entry-level squeeze)",
    "open": [
     2016.0,
     2027
    ],
    "who": "Students with quantitative aptitude who can finish a demanding major; hiring odds depend on graduation year, internships and the entry-level software market.",
    "cost": "Four years of tuition (same as other bachelor's) plus a recent signal of weaker returns for new entrants; second-fall retention for CS bachelor's students entering fall 2024 was 85.0%, lowest among the top ten majors (NSC).",
    "evidenceThen": "2016-2022: software was the default 'safe' major and entry pay was the highest of any bachelor's (NACE 2026 projected class-of-2026 CS bachelor's about $81,535; CS master's $94,212). By 2025-26: NY Fed recent-grad CS unemployment 7.0% (2024 data, fifth highest of 73 majors) and computer engineering 7.8% (up from 2.3% in 2022), though underemployment stayed below 20% vs 42% overall; Indeed says software-development postings are about 27.5% below the pre-pandemic level and entry-level is only about 4.5% of software postings (Q1 2026); CS undergraduate enrollment fell 8.4% YoY in spring 2026 (NSC).",
    "baseRate": "CS and computer engineering recent-grad unemployment about 7% in 2024 data vs 5.6% for all recent grads (NY Fed). 62% of 130 universities in a CRA survey reported falling CS enrollment in 2025-26 (secondary report, not checked). Stanford 'Canaries' (Aug 2026 revision): ages 22-25 in AI-exposed jobs are about 19% below peers' employment trend.",
    "outcomes": {
     "low": "Unemployed or underemployed after graduating into the 2024-26 entry-level squeeze; computer engineering 7.8% unemployment in 2024 data.",
     "typical": "Landed a college-level job (underemployment under 20%) at about $81,000 projected class-of-2026 starting pay (NACE, via vnexpress, a secondary source), with a longer search than 2019-22 cohorts.",
     "high": "Graduated in 2019-2022 into record software hiring (NACE Class of 2022 +26.6% to +31.6%) and a median software developer wage of $134,040 in May 2025 (BLS)."
    },
    "sources": [
     "https://e.vnexpress.net/news/tech/tech-news/us-s-computer-science-grads-face-5th-highest-unemployment-rate-5048578.html",
     "https://www.studentclearinghouse.org/nscblog/computer-science-enrollment-is-cooling/",
     "https://fortune.com/2026/08/06/computer-science-enrollment-plunging-ai-college-campus/",
     "https://hiringlab.indeed.com/2026/07/23/the-labor-market-is-tilting-toward-seniority/",
     "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm",
     "https://digitaleconomy.stanford.edu/news/canariesaug26/"
    ],
    "confidence": "medium"
   },
   {
    "id": "conv-masters",
    "title": "Master's degree after the bachelor's",
    "open": [
     2016.0,
     2027
    ],
    "who": "Bachelor's holders in fields where a master's is a hiring filter (CS, data, engineering, business) or who want to wait out a weak entry market; weak payoff for generalist programs.",
    "cost": "One to two years of tuition and forgone earnings; graduate debt figure not verified here (memory: often $50,000-$100,000 on-campus, far less in low-cost online programs).",
    "evidenceThen": "BLS 2025: master's holders earned a median $1,876/week vs $1,578 for bachelor's (+19%) with 2.6% vs 2.8% unemployment. Indeed: master's recipients' job-search profiles reached 169 in 2025 (2018 = 100), up 61% from 2023, so many are entering the same entry-level pool. CGS: first-time master's enrollment +2.8% in fall 2020. NACE 2026: CS master's projected starting pay $94,212 vs $81,535 for bachelor's.",
    "baseRate": "Not isolated by the NY Fed (its recent-grad figures include graduate degree holders). Premium is an average and does not control for selection into master's programs.",
    "outcomes": {
     "low": "Debt without a pay or hiring gain, or entering a crowded post-master's pool (Indeed profile growth of 61% from 2023 to 2025).",
     "typical": "About a 19% weekly-earnings premium over a bachelor's (BLS 2025) and a marginally lower unemployment rate.",
     "high": "Technical master's (CS) with starting pay about $94,000 (about $12,700 above the bachelor's number, NACE 2026) and access to roles that filter on the credential."
    },
    "sources": [
     "https://www.bls.gov/emp/tables/unemployment-earnings-education.htm",
     "http://hiringlab.indeed.com/2026/04/23/new-grads-looking-for-work-the-struggle-is-real/",
     "https://e.vnexpress.net/news/tech/tech-news/us-s-computer-science-grads-face-5th-highest-unemployment-rate-5048578.html",
     "https://www.highereddive.com/news/graduate-school-applications-rose-73-in-fall-2020-report-finds/608435/"
    ],
    "confidence": "low"
   },
   {
    "id": "conv-trades-apprenticeship",
    "title": "Trades apprenticeship (electrician as the example)",
    "open": [
     2016.0,
     2027
    ],
    "who": "School leavers or career-changers who can do physical, technical work and accept years of low starting pay; no degree required.",
    "cost": "Mostly paid on-the-job training of 4-5 years (about 2,000 hours a year); entry education is a high school diploma (BLS). Little or no tuition debt is typical but a figure was not verified.",
    "evidenceThen": "BLS May 2025: electrician median pay $63,190 ($30.38/hour), growth 9% for 2025-35, 'much faster than average'. The BLS bachelor's-and-higher median in Q1 2025 was $1,754/week ($91,200/year) vs $953/week for high school graduates, so the trade median is below the all-bachelor's median but without the degree cost or the entry-level hiring squeeze.",
    "baseRate": "National active registered apprentices about 700,388 vs 702,191 the prior fiscal year, reportedly the first decline in 10 years (Bloomberg Law, undated). Completion rate not verified; state records show record apprentice counts (Wisconsin 18,524 in 2025; Michigan 23,200).",
    "outcomes": {
     "low": "Drop out of the apprenticeship or local slowdown in construction; pay stays near the early-apprentice wage (apprentice wage figure not verified).",
     "typical": "Journeyperson electrician at about $63,000 median pay, no tuition debt.",
     "high": "Master electrician or contractor with income well above the median (above the 75th percentile; figure not verified)."
    },
    "sources": [
     "https://www.bls.gov/ooh/construction-and-extraction/electricians.htm",
     "https://www.bls.gov/opub/ted/2025/median-weekly-earnings-by-educational-attainment-first-quarter-2025.htm",
     "https://news.bloomberglaw.com/daily-labor-report/labor-department-losing-ground-on-key-trump-jobs-initiative",
     "https://urbanmilwaukee.com/2026/02/22/wisconsin-sets-apprenticeship-record-for-fourth-year-in-a-row/"
    ],
    "confidence": "medium"
   },
   {
    "id": "conv-public-sector",
    "title": "Public-sector or government job",
    "open": [
     2016.0,
     2027
    ],
    "who": "Graduates (and non-graduates) willing to go through slow application processes for stability, benefits and mission work.",
    "cost": "Application time, usually modest pay vs private equivalents (not verified here); policy risk, as federal hiring and the workforce were cut sharply in 2025.",
    "evidenceThen": "Pre-2025 federal hiring was steady (memory, not verified). 2025: federal hiring freeze from Jan 20 2025, cancelled internships and rescinded offers, and an Oct 15 2025 order largely kept the freeze with agency hiring committees. From Jan 2025 to Jan 2026 about 386,826 workers left (net -264,000) and about 122,000 joined, a 55% fall in hires from 2024 (Pew via Fortune). 2026: OPM launched an Early Career Talent Network (Mar 2026) and set a governmentwide goal of at least 33% of FY2027 federal hires being early-career (Federal News Network, Aug 2026, not opened in full).",
    "baseRate": "Unknown. Federal hires still fell by about 6,000 jobs in June 2026 per BLS (secondary report). No verified entry-level conversion rate for Pathways.",
    "outcomes": {
     "low": "Offer rescinded or application never reaches an offer during the 2025-26 freeze.",
     "typical": "A slow application path with uncertain timing; pay and benefits not verified.",
     "high": "Convert an internship or fellowship to a full-time federal role as the early-career push ramps up in FY2027."
    },
    "sources": [
     "https://fortune.com/2026/03/31/doge-cuts-opm-scott-kupor-federal-government-hiring-gen-z/",
     "https://federalnewsnetwork.com/hiring-retention/2026/08/agencies-told-to-prioritize-hiring-early-career-employees-tech-talent/",
     "https://unex-careerhub.ucsd.edu/blog/2026/02/10/the-u-s-federal-government-hiring-freeze-is-ending/",
     "https://www.thenation.com/article/politics/trump-hiring-freeze-public-service-workers-internships/"
    ],
    "confidence": "low"
   },
   {
    "id": "conv-nursing-healthcare",
    "title": "Nursing or another licensed healthcare degree",
    "open": [
     2016.0,
     2027
    ],
    "who": "Students able to complete clinical training and licensing; steady local demand, shift-based work.",
    "cost": "Four-year degree (or shorter associate route; tuition not verified here) plus licensing; Indeed says 92% of nursing roles require specific certifications.",
    "evidenceThen": "NY Fed Jan 2016: nursing recent-grad unemployment 2% and underemployment under 20%. Latest: nursing has the lowest underemployment of any tracked major at 12.8% (NY Fed via Indeed, Apr 2026), vs 42% for all recent grads; nursing unemployment 1.4% (2023 data, CNBC via search summary). BLS May 2025: registered nurse median pay $97,550, growth 6% for 2025-35.",
    "baseRate": "Recent-grad underemployment 12.8% for nursing vs 42% overall (NY Fed). Licensing exam pass rates and program completion rates not checked.",
    "outcomes": {
     "low": "Does not finish the program or pass licensing; or a weak local market and long shifts with burnout (not quantified here).",
     "typical": "Licensed RN; unemployment about 1.4% and median pay about $97,550.",
     "high": "Specialist or advanced-practice route with higher pay (not quantified here)."
    },
    "sources": [
     "https://www.newyorkfed.org/newsevents/news/research/2016/an160129",
     "http://hiringlab.indeed.com/2026/04/23/new-grads-looking-for-work-the-struggle-is-real/",
     "https://www.bls.gov/ooh/healthcare/registered-nurses.htm",
     "https://www.cbsnews.com/news/college-majors-unemployment-rate-wage"
    ],
    "confidence": "medium"
   },
   {
    "id": "conv-coding-bootcamp",
    "title": "Coding bootcamp (boom 2015-2022, bust 2023-24)",
    "open": [
     2016.0,
     2023.0
    ],
    "who": "Career changers and non-CS graduates who wanted a fast route into software for roughly $10,000-$13,000 and 12-24 weeks; works best in a hot hiring market with a portfolio.",
    "cost": "About $13,000 average per credential in 2023 (BestColleges); a typical example is $10,000 for under a year (IT Brew); plus weeks of forgone income.",
    "evidenceThen": "2015-16 graduates rose from just over 10,000 to almost 18,000; 2016 US tuition revenue was about $200M; 2023 nearly 60,000 graduates. 2017: eight schools closed (including Dev Bootcamp) and Flatiron School settled over inflated placement and salary claims. A 2022 survey of 2U bootcamp graduates found salaries up 17%. In 2023-24, Kenzie Academy and Codeup closed, 2U's bootcamp enrollments fell 40% in its last filing and 2U pivoted away from bootcamps in Dec 2024.",
    "baseRate": "Placement rates were self-reported and in some cases inflated; no audited national placement rate found. BLS projected an 11% decline in computer programming jobs for 2022-32 (cited by BestColleges).",
    "outcomes": {
     "low": "No tech job within a year; $10,000+ spent and a program that may have closed.",
     "typical": "A junior role in a hot market (2019-22), salary gain around 17% in one 2U survey, but harder after 2023.",
     "high": "Placed with a company at software pay (BLS 2025 software developer median $134,040, mostly for degree-holders)."
    },
    "sources": [
     "https://bestcolleges.com/news/rise-and-fall-of-coding-bootcamps",
     "https://itbrew.com/stories/2024/10/03/has-the-software-boot-camp-craze-faltered",
     "https://www.ssti.org/node/85391",
     "https://classcentral.com/report/2u-axes-trilogy-bootcamps-layoffs"
    ],
    "confidence": "low"
   },
   {
    "id": "conv-stay-in-school-covid",
    "title": "Stay in school (grad program or extra year) during COVID",
    "open": [
     2020.2,
     2021.7
    ],
    "who": "Seniors and recent graduates facing the 2020 hiring freeze; costs depended on funding and field.",
    "cost": "One or two more years of tuition and forgone income; some students funded it with loans.",
    "evidenceThen": "Fall 2020: graduate applications +7.3% and first-time graduate enrollment +1.8% (domestic first-time +12.9%, master's +2.8%, doctoral -3.8%) per the Council of Graduate Schools. NACE projected +26.6% to +31.6% hiring for the Class of 2022, so a student who graduated in 2022 instead of 2020 entered a much stronger market. Class of 2020 NACE spring hiring was cut sharply (memory, about -18%, not verified).",
    "baseRate": "Unknown for outcomes. Evidence is cohort timing, not a controlled comparison: pre-pandemic recent-grad unemployment was 3.6-3.9% (2019); by 2025 it was 5.8%.",
    "outcomes": {
     "low": "Extra tuition and debt in a field without a post-2022 hiring recovery; no degree premium (BLS 2025 master's premium is 19% weekly).",
     "typical": "Entered the labor market in 2021-22 at a stronger hiring moment than 2020.",
     "high": "Master's in a technical field then 2022-2023 hiring at higher pay (NACE 2026 CS master's $94,212 vs bachelor's $81,535 for the class of 2026; cohort-specific figure not verified)."
    },
    "sources": [
     "https://www.highereddive.com/news/graduate-school-applications-rose-73-in-fall-2020-report-finds/608435/",
     "https://insidehighered.com/news/2021/10/18/graduate-enrollment-grew-2020-despite-pandemic",
     "https://naceweb.org/research/reports/job-outlook/2026/",
     "https://www.bls.gov/emp/tables/unemployment-earnings-education.htm"
    ],
    "confidence": "low"
   }
  ]
 }
];
window.LOOKBACK_DOMAINS = [
 {
  "id": "writing",
  "name": "Writing",
  "summary": "Fiction, essays, nonfiction, reporting, investigation, newsletters. Making something true out of what you have seen.",
  "input": "Lived experience and close observation: things you have seen, done or checked yourself",
  "inputQ": "Was something real happening in your life or around you that you were watching closely and taking notes on?",
  "place": "Near the material: a beat, a scene, a place or a community you can get into. Then a quiet desk and a deadline for the hours.",
  "placeQ": "Were you close enough to the people and events you wrote about, and did you have the time and quiet to write it up?",
  "temperament": [
   "Curious about strangers",
   "Skeptical of your own first version",
   "Fine alone for long stretches",
   "Thick-skinned about edits",
   "Finishes and sends it"
  ],
  "becoming": "Someone who notices details, asks the second question, keeps notes, and does the checking others skip.",
  "subject": "What you know first-hand that most writers don't: a trade, a sport, a scene, a job, a place, a loss. Your other domains are the supply.",
  "practice": [
   "Write a fixed amount most days, even badly",
   "Go and look: interview, visit, sit in on things",
   "Read widely, and take apart pieces you admire",
   "Publish on a schedule so strangers can react",
   "Revise hard; cut a third"
  ],
  "feedback": "Slow and noisy. Editors and a few honest readers in weeks; real standing in years. Newsletters give faster signals (opens, replies, paid conversions).",
  "costs": [
   "Low and irregular pay early",
   "Isolation",
   "Rejection, often silent",
   "Legal, safety and personal risk in investigative work",
   "A shrinking staff-job market and a platform-dependent audience"
  ],
  "onTrack": "You have more material than time, strangers send you tips or replies, and someone pays or asks for the next piece.",
  "feeds": [
   {
    "to": "markets",
    "how": "Sourcing, document-reading and skepticism carry over to reading filings, narratives and promoters"
   },
   {
    "to": "music",
    "how": "Criticism, lyrics, liner notes and scene reporting come from the same habit of attention"
   },
   {
    "to": "athletics",
    "how": "Sports writing and memoir need first-hand time in the sport; training also teaches the daily habit of showing up"
   }
  ],
  "waves": [
   {
    "id": "newsletters",
    "name": "Independent newsletters",
    "confidence": "medium",
    "note": "Intensity follows Substack paid subscriptions on a compressed (square-root) scale, 1 = about 5 million (March 2025). Substack launched in 2017 and had about 25,000 paid subscriptions at its first birthday (Oct 2018), about 250,000 in Dec 2020, 1 million on 15 Nov 2021, 3 million in Feb 2024, 4 million in Nov 2024 and 5 million in March 2025. The 2020-21 writer exodus (high-profile reporters going independent) is why the curve bends up in 2020. It kept growing after 2022, so the earlier draft's decline was wrong. The 2 million date is conflicting (a TechCrunch timeline says Feb 2022; likely early 2023), so that stretch is approximate. Substack is one platform; Beehiiv, Ghost and others are not counted. Nothing newer than '5 million and counting' could be verified for 2026, so the end is held flat.",
    "sources": "Axios on 1M paid, 15 Nov 2021: https://www.axios.com/2021/11/15/substack-1-million-paid-subscriptions ; Nieman Lab: https://niemanlab.org/2021/11/substack-celebrates-one-million-paid-subscriptions ; TechCrunch first birthday, Oct 2018: https://techcrunch.com/2018/10/16/substack-one-year/ ; Tubefilter on 5M, March 2025: https://www.tubefilter.com/2025/03/12/substack-five-million-paid-subscribers-journalist-reporter-newsletter/ ; Wikipedia summary: https://en.wikipedia.org/wiki/Substack",
    "points": [
     [
      2016,
      0
     ],
     [
      2017.8,
      0.02
     ],
     [
      2018.8,
      0.07
     ],
     [
      2020.0,
      0.15
     ],
     [
      2020.95,
      0.22
     ],
     [
      2021.87,
      0.45
     ],
     [
      2022.9,
      0.6
     ],
     [
      2024.1,
      0.77
     ],
     [
      2024.85,
      0.89
     ],
     [
      2025.2,
      1
     ],
     [
      2026.9,
      0.98
     ]
    ]
   },
   {
    "id": "osint",
    "name": "Open-source investigation",
    "confidence": "medium",
    "note": "Bellingcat started in July 2014 and made its name on the MH17 shoot-down. Mainstream newsrooms adopted the method: the New York Times Visual Investigations team launched in April 2017, and won the 2020 Pulitzer for International Reporting (announced 4 May 2020) for proving Russian pilots bombed Syrian hospitals. Skripal suspects were identified in Sept 2018. Russia's full invasion of Ukraine (24 Feb 2022) and the Bucha investigations in April 2022 were the peak of demand and attention. Later years are an informed estimate: the method is now standard, but the surge has faded. 2026 is unverified and held flat-ish. Intensity is editorial judgment, not a measured series.",
    "sources": "Bellingcat history: https://en.wikipedia.org/wiki/Bellingcat ; Reuters Institute on Bellingcat in Ukraine: https://reutersinstitute.politics.ox.ac.uk/news/how-bellingcat-collects-verifies-and-archives-digital-evidence-war-crimes-ukraine ; Reuters Institute on NYT Visual Investigations: https://reutersinstitute.politics.ox.ac.uk/news/new-york-timess-malachy-browne-future-visual-investigations-age-ai ; Medill on the 2020 Pulitzer: https://magazine.medill.northwestern.edu/2020/evan-hill-bsj07 ; Nieman Reports: https://niemanreports.org/open-source-journalism/",
    "points": [
     [
      2016,
      0.3
     ],
     [
      2017.3,
      0.35
     ],
     [
      2018.7,
      0.5
     ],
     [
      2020.35,
      0.6
     ],
     [
      2022.15,
      0.9
     ],
     [
      2022.3,
      1
     ],
     [
      2023.0,
      0.85
     ],
     [
      2024.0,
      0.75
     ],
     [
      2025.0,
      0.7
     ],
     [
      2026.9,
      0.65
     ]
    ]
   },
   {
    "id": "newsrooms",
    "name": "Newsroom jobs",
    "confidence": "medium",
    "note": "Level of US newsroom employment, 1 = 2016. Pew (from BLS data) found newsroom employment fell 26% from 2008 to 2020 (newspapers down 57%, digital-native outlets up 144%), with most of the drop before 2014 and the period after fairly flat, so the earlier draft's steep 2016-2022 slide was too sharp. Later points are estimates from layoff news: Challenger counted 4,902 announced news job cuts in 2024 and 2,254 in 2025; the Washington Post cut about a third of its staff on 4 Feb 2026. No BLS headcount for 2021-26 was verified, and the 2016 baseline is not a sourced number.",
    "sources": "Pew, US newsroom employment fell 26% since 2008: https://www.pewresearch.org/short-reads/2021/07/13/u-s-newsroom-employment-has-fallen-26-since-2008/ ; Challenger, 2025 year-end report: https://www.challengergray.com/blog/2025-year-end-challenger-report-highest-q4-layoffs-since-2008-lowest-ytd-hiring-since-2010/ ; Washington Post layoffs: https://www.opb.org/article/2026/02/04/bezos-orders-layoffs-washington-post/",
    "points": [
     [
      2016,
      1
     ],
     [
      2017,
      0.97
     ],
     [
      2018,
      0.94
     ],
     [
      2019,
      0.9
     ],
     [
      2020,
      0.85
     ],
     [
      2021,
      0.85
     ],
     [
      2022,
      0.83
     ],
     [
      2023,
      0.75
     ],
     [
      2024,
      0.7
     ],
     [
      2025,
      0.68
     ],
     [
      2026.1,
      0.6
     ],
     [
      2026.9,
      0.58
     ]
    ],
    "headwind": true
   },
   {
    "id": "aitext",
    "name": "AI-generated text and the training fight",
    "confidence": "medium",
    "note": "Language models were a curiosity until ChatGPT launched on 30 Nov 2022. Within months, AI-written submissions forced the sci-fi magazine Clarkesworld to close submissions (20 Feb 2023), and AI-written e-books appeared on Amazon. Authors then sued over training on pirated books, ending in the $1.5 billion Anthropic settlement announced 5 Sept 2025 (final approval reported in 2026). This is a pressure wave on the supply of text and on writers' pay and rights, not a measured series; the curve is editorial judgment. The 2026 level is held flat because no usage or revenue series for it was verified.",
    "sources": "Axios on Clarkesworld, 21 Feb 2023: https://www.axios.com/2023/02/21/chatgpt-science-fiction-mag-ai-clarkesworld ; NPR on the Anthropic authors settlement, 5 Sept 2025: https://www.npr.org/2025/09/05/nx-s1-5529404/anthropic-settlement-copyright-ai-authors ; Bloomberg Law: https://news.bloomberglaw.com/antitrust/anthropic-to-pay-1-5-billion-to-settle-author-copyright-claims",
    "points": [
     [
      2016,
      0
     ],
     [
      2019.1,
      0.02
     ],
     [
      2020.5,
      0.05
     ],
     [
      2022.9,
      0.45
     ],
     [
      2023.15,
      0.65
     ],
     [
      2023.75,
      0.75
     ],
     [
      2024.5,
      0.8
     ],
     [
      2025.7,
      0.95
     ],
     [
      2026.9,
      0.95
     ]
    ]
   }
  ],
  "bets": [
   {
    "id": "leave-staff-for-substack-2020",
    "title": "Leave a staff job and go independent on Substack",
    "wave": "newsletters",
    "open": [
     2020.5,
     2022.5
    ],
    "who": "Established reporters or columnists with an existing audience and some savings.",
    "cost": "Giving up salary, benefits and an editor; 1-2 years of income risk; doing your own publishing and billing.",
    "evidenceThen": "Substack had about 250,000 paid subscriptions in Dec 2020 and passed 1 million on 15 Nov 2021; a few high-profile writers had publicly gone independent.",
    "baseRate": "unknown. Proxy: Press Gazette counted 52 Substack accounts known to earn at least $500,000 a year, out of a platform with millions of subscriptions; Substack does not publish per-writer earnings.",
    "outcomes": {
     "low": "Few paying readers; many writers report earning a few hundred dollars a month or less.",
     "typical": "A small paid list; reported paid conversion of free subscribers ranges from a median of about 1% to about 3% depending on the study.",
     "high": "Six or seven figures a year for the best-known names; more than 50 writers are reported above $1 million, from estimates not platform data."
    },
    "sources": [
     "https://www.axios.com/2021/11/15/substack-1-million-paid-subscriptions",
     "https://pressgazette.co.uk/newsletters/highest-earning-substacks/",
     "https://bestwriting.com/substack-statistics"
    ],
    "confidence": "low"
   },
   {
    "id": "start-paid-newsletter-now",
    "title": "Start a paid newsletter from zero",
    "wave": "newsletters",
    "open": [
     2018,
     2027
    ],
    "who": "People with a niche, expertise or access others lack, and patience to build an audience over years.",
    "cost": "Evenings and weekends for 1-3 years before any income; platform fee of 10% of paid revenue on Substack.",
    "evidenceThen": "Platform at 5 million paid subscriptions (March 2025) and roughly 35 million total subscriptions (Sept 2025, third-party report); growth has not been checked for 2026.",
    "baseRate": "unknown. Proxy: median paid conversion of 0.83% to 3% of free subscribers, so 1,000 free readers gives roughly 8 to 30 payers.",
    "outcomes": {
     "low": "Under a few hundred free subscribers and no paid ones after a year.",
     "typical": "A modest list with a small paid tier that covers costs or a side income.",
     "high": "A full-time income, reached by a minority; Substack's own commission revenue was estimated at about $45 million in 2025."
    },
    "sources": [
     "https://www.tubefilter.com/2025/03/12/substack-five-million-paid-subscribers-journalist-reporter-newsletter/",
     "https://sacra.com/research/substack",
     "https://bestwriting.com/substack-statistics"
    ],
    "confidence": "low"
   },
   {
    "id": "osint-skills-2017-22",
    "title": "Teach yourself open-source investigation",
    "wave": "osint",
    "open": [
     2017,
     2022
    ],
    "who": "Curious, patient people, often without journalism training, who like verifying images, maps and records.",
    "cost": "Hundreds of unpaid hours on free tools and volunteer projects; exposure to graphic material; no guaranteed job.",
    "evidenceThen": "Bellingcat's MH17 work (2014-16), the NYT Visual Investigations team (April 2017), Skripal identifications (Sept 2018) and a free Bellingcat toolkit and open volunteer community showed the method worked and could be learned.",
    "baseRate": "unknown. Proxy: no count of how many learners got paid work; reporting says newsrooms hired some self-taught researchers with no journalism degree.",
    "outcomes": {
     "low": "Skills stayed a hobby or volunteer work; paid roles were scarce before 2022.",
     "typical": "Used the skill to strengthen reporting or freelance work, or contributed to Bellingcat-style projects.",
     "high": "Hired onto a newsroom or Bellingcat team after the 2022 Ukraine invasion; the NYT team won a 2020 Pulitzer."
    },
    "sources": [
     "https://reutersinstitute.politics.ox.ac.uk/news/how-bellingcat-collects-verifies-and-archives-digital-evidence-war-crimes-ukraine",
     "https://gijn.org/stories/bellingcat-new-online-investigations-toolkit",
     "https://magazine.medill.northwestern.edu/2020/evan-hill-bsj07"
    ],
    "confidence": "low"
   },
   {
    "id": "join-visual-investigations-desk",
    "title": "Join a visual-investigations or OSINT desk",
    "wave": "osint",
    "open": [
     2017.3,
     2027
    ],
    "who": "Reporters or analysts who combine video, satellite imagery, data and field reporting.",
    "cost": "Few seats, high competition; staff roles sit inside an industry that is cutting jobs.",
    "evidenceThen": "NYT Visual Investigations launched April 2017; its Syria hospitals work won the 2020 Pulitzer for International Reporting. In 2026 at least one outlet (RFE/RL) was advertising an OSINT editor role.",
    "baseRate": "unknown. Proxy: a handful of dedicated teams exist worldwide, each with small headcounts.",
    "outcomes": {
     "low": "No seat opened; work stayed freelance or project-based.",
     "typical": "A short contract or fellowship, or an OSINT role inside a larger investigations team.",
     "high": "A permanent seat on a prize-winning team."
    },
    "sources": [
     "https://reutersinstitute.politics.ox.ac.uk/news/new-york-timess-malachy-browne-future-visual-investigations-age-ai",
     "https://magazine.medill.northwestern.edu/2020/evan-hill-bsj07",
     "https://gijn.org/jobs/osint-editor/"
    ],
    "confidence": "low"
   },
   {
    "id": "stay-staff-reporter",
    "title": "Build a career as a staff newsroom reporter",
    "wave": "newsrooms",
    "open": [
     2016,
     2023
    ],
    "who": "People who want editors, a beat, institutional backing and a salary.",
    "cost": "Low early pay; layoff risk in a shrinking market.",
    "evidenceThen": "Pew found US newsroom employment already down 26% from 2008 to 2020 (newspapers down 57%), with most of the drop by 2014.",
    "baseRate": "unknown. Proxy: about 85,000 US newsroom jobs in 2020 by BLS data cited by Pew; later headcount not verified.",
    "outcomes": {
     "low": "Laid off in a cull; Challenger counted 4,902 announced news job cuts in 2024.",
     "typical": "Moved between outlets, or into newsletters, communications or freelance work.",
     "high": "Kept a beat or editorship; digital-native newsrooms grew 144% from 2008 to 2020."
    },
    "sources": [
     "https://www.pewresearch.org/short-reads/2021/07/13/u-s-newsroom-employment-has-fallen-26-since-2008/",
     "https://www.challengergray.com/blog/2025-year-end-challenger-report-highest-q4-layoffs-since-2008-lowest-ytd-hiring-since-2010/",
     "https://www.opb.org/article/2026/02/04/bezos-orders-layoffs-washington-post/"
    ],
    "confidence": "medium"
   },
   {
    "id": "booktok-fiction-2020-23",
    "title": "Write romance or fantasy aimed at BookTok readers",
    "wave": null,
    "open": [
     2020.5,
     2024
    ],
    "who": "Fiction writers in romance, romantasy and YA, willing to post publicly and finish books fast.",
    "cost": "Years of unpaid writing; time making videos; no guarantee of discovery.",
    "evidenceThen": "BookScan counted 20 million print copies sold by about 80 BookTok-linked authors in 2021, up from 9 million in 2020; US print sales hit a record in 2021.",
    "baseRate": "unknown. Proxy: Authors Guild survey, median book income of about $2,000 for all published authors in 2022 and $10,000 for full-time authors.",
    "outcomes": {
     "low": "Book earns little; It Ends with Us itself sold about 21,000 copies in 2016 before it took off.",
     "typical": "Small sales and median-range income, with BookTok attention mostly lifting backlist rather than new titles.",
     "high": "Colleen Hoover's three titles ranked 1-3 among 2022 US bestsellers after she sold 237,000 copies of her whole catalogue before BookTok; Lightlark had a 200,000-copy first print."
    },
    "sources": [
     "https://www.publishersweekly.com/pw/print/20230109/91245-print-book-sales-fell-6-5-in-2022.html",
     "https://tubefilter.com/2022/01/28/tiktok-booktok-2021-book-sales-data-bookscan/",
     "https://authorsguild.org/news/key-takeaways-from-2023-author-income-survey/"
    ],
    "confidence": "medium"
   },
   {
    "id": "ai-assisted-content-for-pay",
    "title": "Sell AI-generated or AI-heavy fiction and e-books",
    "wave": "aitext",
    "open": [
     2023,
     2027
    ],
    "who": "People chasing fast, low-cost volume on submission markets and Amazon.",
    "cost": "Cheap to start; platform and market restrictions; reputation damage if flagged.",
    "evidenceThen": "By Feb 2023 Reuters reported 200+ Kindle titles credited to ChatGPT; Clarkesworld closed submissions on 20 Feb 2023 after a flood of AI stories.",
    "baseRate": "unknown. Proxy: markets closed or tightened rules after the flood; no earnings data verified.",
    "outcomes": {
     "low": "Rejected or banned from submission markets.",
     "typical": "Little income; the volume swamped editors and readers rather than building an audience.",
     "high": "No verified high outcome; I did not find reliable earnings."
    },
    "sources": [
     "https://www.axios.com/2023/02/21/chatgpt-science-fiction-mag-ai-clarkesworld",
     "https://www.npr.org/2025/09/05/nx-s1-5529404/anthropic-settlement-copyright-ai-authors"
    ],
    "confidence": "low"
   }
  ]
 },
 {
  "id": "music",
  "name": "Music",
  "summary": "Making and releasing music, inside a scene or building one.",
  "input": "Finished songs, many of them, plus hours of listening to the records you want to sound like",
  "inputQ": "Were you finishing and releasing music most weeks, and studying what you wanted to sound like?",
  "place": "Inside a scene where your sound is being shaped, in person or online, with people who make it and a room where you can be loud.",
  "placeQ": "Were you inside a scene and putting work out, not just listening to it?",
  "temperament": [
   "Obsessive about the work",
   "High output",
   "Takes a release flopping without stopping",
   "Collaborative",
   "Reads the room"
  ],
  "becoming": "Someone who finishes and releases constantly, and is known by other people who make music.",
  "subject": "Your references, your city, your circle. Taste is the subject.",
  "practice": [
   "Finish and release on a fixed cadence",
   "Rebuild reference tracks to learn how they work",
   "Collaborate outside your circle",
   "Play live or stream",
   "Check credits and splits before release"
  ],
  "feedback": "Two speeds. Plays and shares come in days, but standing among other artists and real income take years.",
  "costs": [
   "Gear and hours",
   "Irregular income, most artists earn little from streams",
   "Platform dependence: sound, rules and payouts change with the app",
   "Fast scenes burn out quickly"
  ],
  "onTrack": "Other artists ask to work with you, and strangers know your songs without being told to.",
  "feeds": [
   {
    "to": "writing",
    "how": "Lyrics and scene life are writing material"
   },
   {
    "to": "markets",
    "how": "Catalogue, royalties and licensing behave like assets, and sound cycles behave like trends"
   }
  ],
  "waves": [
   {
    "id": "cloudrap",
    "name": "SoundCloud / cloud rap",
    "confidence": "medium",
    "note": "Cloud rap is a 2010s tag; the mainstream peak was SoundCloud rap in 2017-18. Dated moments: SoundCloud cut 173 jobs (40%) on 2017-07-06; Lil Pump 'Gucci Gang' entered the Hot 100 top 10 on 2017-11-18 (peak No. 7); Billboard counted 16 rappers with a first top-10 hit in 2017. From memory, not re-checked here: XXXTentacion 'Sad!' reached No. 1 after his death in June 2018, and Juice WRLD died Dec 2019. The later underground line (rage/plugg) reached the top with Playboi Carti 'MUSIC' debuting No. 1 on the Billboard 200 the week of 2025-03-29 (298,000 units). Curve is the SoundCloud-rap mainstream wave only; rage is a smaller second bump. 2026 not checked.",
    "sources": [
     "https://www.billboard.com/pro/rappers-first-top-10-hot-100-hit-2017/",
     "https://techcrunch.com/2017/07/06/soundcloud-the-youtube-for-audio-cuts-173-jobs-closes-san-francisco-london-offices",
     "https://stereogum.com/?p=1953958",
     "https://thefader.com/2025/03/24/playboi-carti-music-no1-billboard"
    ],
    "points": [
     [
      2016,
      0.55
     ],
     [
      2016.6,
      0.7
     ],
     [
      2017.5,
      0.88
     ],
     [
      2017.9,
      1
     ],
     [
      2018.5,
      0.95
     ],
     [
      2018.95,
      0.8
     ],
     [
      2019.5,
      0.6
     ],
     [
      2019.95,
      0.5
     ],
     [
      2020.5,
      0.35
     ],
     [
      2021.5,
      0.25
     ],
     [
      2022.5,
      0.2
     ],
     [
      2024,
      0.2
     ],
     [
      2025.2,
      0.3
     ],
     [
      2026.9,
      0.25
     ]
    ]
   },
   {
    "id": "tiktok",
    "name": "TikTok-driven breakouts",
    "confidence": "medium",
    "note": "Short video became the main discovery channel for new songs, about 2019-22; Brazilian funk, phonk and montagem hits below spread the same way. Old Town Road (2019) and musical.ly merging into TikTok (2018) are from memory, not re-checked here. The curve is a judgement, not measured. A 2026 industry article notes viral videos do not automatically become revenue or careers.",
    "sources": [
     "https://popmatters.com/brazilian-funk-verging-global-breakthrough",
     "https://interspacemusic.com/blog/brazilian-phonk-money-splits-problem-montagem-argentina-400-million-spotify/",
     "https://billboard.com.br/?p=201383"
    ],
    "points": [
     [
      2016,
      0
     ],
     [
      2017,
      0.05
     ],
     [
      2018,
      0.2
     ],
     [
      2019,
      0.6
     ],
     [
      2020,
      0.9
     ],
     [
      2021,
      0.95
     ],
     [
      2022,
      0.9
     ],
     [
      2023,
      0.85
     ],
     [
      2024,
      0.8
     ],
     [
      2025,
      0.75
     ],
     [
      2026.9,
      0.7
     ]
    ]
   },
   {
    "id": "funk",
    "name": "Brazilian funk, montagem and phonk",
    "confidence": "low",
    "note": "The 2023-early 2024 funk wave is best read as Brazilian funk (automotivo, montagem) crossing over via TikTok. Dated moments: 'Automotivo Bibi Fogosa' released 2023-06-22, No. 1 on Spotify Ukraine in July 2023, led Spotify Global Viral, peaked No. 82 on Global Top 100; 'Ta OK' (Dennis, MC Kevin o Chris, Maluma, Karol G) sat at No. 20 on Billboard Global Excl. US the week of 2023-08-19. I found no chart that cleanly peaks in early 2024. Drift phonk is the earlier layer (TikTok from 2020; Billboard feature Nov 2022). The bigger chart moments came after: 'Passo Bem Solto' (released 2024-04-23, re-released 2025-02-18) hit No. 34 on the Global 200 the week of 2025-05-03; 'Montagem - PR Funk' reached about 400 million Spotify plays by July 2026; Billboard Brasil reports #brazilianphonk posts in Europe up 62% Feb-May 2026 and Spotify says Brazilian funk royalties grew 36% in 2025. So the draft's fall in 2025 looks wrong. If you meant Western funk (disco-funk pop), that is a different wave I did not chart. 2026 values are unverified.",
    "sources": [
     "https://popmatters.com/brazilian-funk-verging-global-breakthrough",
     "https://en.wikipedia.org/wiki/Bibi_Babydoll",
     "https://www.billboard.com/charts/billboard-global-excl-us/2023-08-19/",
     "https://en.wikipedia.org/wiki/Passo_Bem_Solto",
     "https://interspacemusic.com/blog/brazilian-phonk-money-splits-problem-montagem-argentina-400-million-spotify/",
     "https://billboard.com.br/?p=201383",
     "https://www.pressreader.com/usa/billboard/20221119/281801402954838",
     "https://theconversation.com/how-a-global-crisis-drift-racing-and-memphis-hip-hop-gave-us-phonk-the-music-of-the-tiktok-generation-224960"
    ],
    "points": [
     [
      2016,
      0.03
     ],
     [
      2019,
      0.08
     ],
     [
      2020,
      0.2
     ],
     [
      2021,
      0.35
     ],
     [
      2022.5,
      0.5
     ],
     [
      2022.9,
      0.55
     ],
     [
      2023.5,
      0.72
     ],
     [
      2023.9,
      0.7
     ],
     [
      2024.3,
      0.7
     ],
     [
      2024.9,
      0.8
     ],
     [
      2025.35,
      0.95
     ],
     [
      2025.9,
      0.9
     ],
     [
      2026.5,
      1
     ],
     [
      2026.9,
      0.9
     ]
    ]
   },
   {
    "id": "ai",
    "name": "AI-generated music",
    "confidence": "medium",
    "note": "Share of new uploads, not listening. Deezer: about 10% of daily uploads Jan 2025, 28% Sept 2025 (30,000 tracks/day), 34% Nov 2025, 44% (75,000/day) April 2026, over 50% (about 90,000/day) July 2026; yet fully AI tracks are only about 0.5% of Deezer streams. UMG settled with Udio in late Oct 2025 and Warner with Suno on 2025-11-25, moving toward licensed AI products. Pre-2025 points (Suno public launch around 2023-24) are rough.",
    "sources": [
     "https://www.musicbusinessworldwide.com/90000-ai-tracks-flood-deezer-daily-passing-half-of-new-music-uploads-for-the-first-time/",
     "https://newsroom-deezer.com/2025/09/28-fully-ai-generated-music/",
     "https://techcrunch.com/2026/07/21/music-streamer-deezer-says-more-than-50-of-daily-uploads-are-ai-generated/",
     "https://billboard.com/pro/suno-warner-music-sign-ai-licensing-deal-settle-lawsuit/",
     "https://hypebeast.com/2025/10/umg-x-udio-settle-launch-licensed-ai-music-platform-in-2026"
    ],
    "points": [
     [
      2016,
      0
     ],
     [
      2022,
      0.01
     ],
     [
      2023,
      0.05
     ],
     [
      2024,
      0.15
     ],
     [
      2025,
      0.2
     ],
     [
      2025.7,
      0.5
     ],
     [
      2025.9,
      0.65
     ],
     [
      2026.3,
      0.85
     ],
     [
      2026.55,
      1
     ],
     [
      2026.9,
      1
     ]
    ]
   }
  ],
  "bets": [
   {
    "id": "b-soundcloud",
    "wave": "cloudrap",
    "title": "Release rap on SoundCloud",
    "open": [
     2016,
     2018
    ],
    "who": "Teenage or early-20s rappers and producers already in an online scene, able to put out several songs a month.",
    "cost": "Little money, a laptop and a mic; a lot of hours. Platform risk: SoundCloud cut 40% of staff in July 2017.",
    "evidenceThen": "By 2016 SoundCloud-born rappers were signing deals, and in 2017 streaming counted toward the Hot 100 for the first time.",
    "baseRate": "unknown; no count of SoundCloud uploaders who broke out. Proxy: Billboard counted 16 rap acts with a first top-10 hit in 2017, against millions of uploaders.",
    "outcomes": {
     "low": "Songs got a few hundred plays and the account went quiet.",
     "typical": "A small local following and some collaborations, with no income.",
     "high": "A song in the Hot 100 top 10 (Lil Pump 'Gucci Gang', peak No. 7, Nov 2017) and a label deal."
    },
    "sources": [
     "https://www.billboard.com/pro/rappers-first-top-10-hot-100-hit-2017/",
     "https://techcrunch.com/2017/07/06/soundcloud-the-youtube-for-audio-cuts-173-jobs-closes-san-francisco-london-offices",
     "https://stereogum.com/?p=1953958"
    ],
    "confidence": "medium"
   },
   {
    "id": "b-tiktok-native",
    "wave": "tiktok",
    "title": "Make songs built for TikTok clips",
    "open": [
     2019,
     2022
    ],
    "who": "Producers and artists comfortable writing a 15-second hook first and posting daily.",
    "cost": "Daily posting time; the song is shaped around the clip, and ownership of the viral part can be unclear.",
    "evidenceThen": "By 2019-20 label A&R was reporting TikTok as a top discovery source; viral hits like 'Bumbum TamTam' (2017) and 'Tubarao Te Amo' (2022) showed the path.",
    "baseRate": "unknown; no public count. Proxy: labels sign only a small fraction of viral sounds, and Billboard Brasil notes viral videos do not automatically become revenue or careers.",
    "outcomes": {
     "low": "A clip got views but the song did not stream.",
     "typical": "A few thousand sounds uses and a small bump in streams that faded in weeks.",
     "high": "A global chart entry and a label deal, often signed after the track was already viral."
    },
    "sources": [
     "https://popmatters.com/brazilian-funk-verging-global-breakthrough",
     "https://billboard.com.br/?p=201383",
     "https://interspacemusic.com/blog/brazilian-phonk-money-splits-problem-montagem-argentina-400-million-spotify/"
    ],
    "confidence": "low"
   },
   {
    "id": "b-phonk",
    "wave": "funk",
    "title": "Produce drift phonk",
    "open": [
     2021,
     2024
    ],
    "who": "Beatmakers who like Memphis samples and car-video culture, working fast and alone.",
    "cost": "Free to start; the sound was crowded by 2023 and credits for sampled vocals were often unclear.",
    "evidenceThen": "Drift phonk was growing on TikTok from 2020, and Billboard called it the most popular phonk subgenre in Nov 2022.",
    "baseRate": "unknown; no source gives a share of phonk producers with a good outcome.",
    "outcomes": {
     "low": "Tracks uploaded with a few hundred plays among thousands of similar ones.",
     "typical": "Some playlist and TikTok placements and a small monthly income.",
     "high": "A track in the millions of streams or a label signing; named top producers were Russian and Eastern European."
    },
    "sources": [
     "https://theconversation.com/how-a-global-crisis-drift-racing-and-memphis-hip-hop-gave-us-phonk-the-music-of-the-tiktok-generation-224960",
     "https://www.pressreader.com/usa/billboard/20221119/281801402954838"
    ],
    "confidence": "low"
   },
   {
    "id": "b-montagem",
    "wave": "funk",
    "title": "Make Brazilian funk and montagem edits",
    "open": [
     2023,
     2027
    ],
    "who": "Producers who can work with Rio or Sao Paulo vocalists or rebuild a funk beat, and tolerate messy credits.",
    "cost": "Low gear cost; real risk is splits and metadata. Vocalist, beat maker and editor may sit in three countries with no agreement.",
    "evidenceThen": "In mid-2023 'Automotivo Bibi Fogosa' was No. 1 in Ukraine on Spotify; 'Ta OK' reached No. 20 on Billboard Global Excl. US that August.",
    "baseRate": "unknown. Proxy: the vocalist MC GW is credited on roughly 3,000 songs in 2026, so most songs are one of many.",
    "outcomes": {
     "low": "Edits posted that never left a few thousand plays.",
     "typical": "A few viral snippets, and royalties delayed or lost to missing credits.",
     "high": "'Montagem - PR Funk' reached about 400 million Spotify plays (beat by Argentine producer S3BZS); 'Passo Bem Solto' hit No. 34 on the Global 200 in May 2025."
    },
    "sources": [
     "https://interspacemusic.com/blog/brazilian-phonk-money-splits-problem-montagem-argentina-400-million-spotify/",
     "https://en.wikipedia.org/wiki/Passo_Bem_Solto",
     "https://en.wikipedia.org/wiki/Bibi_Babydoll",
     "https://www.billboard.com/charts/billboard-global-excl-us/2023-08-19/"
    ],
    "confidence": "low"
   },
   {
    "id": "b-indie-release",
    "wave": "tiktok",
    "title": "Release independently through a distributor",
    "open": [
     2016,
     2027
    ],
    "who": "Artists who can finish music steadily and do their own promotion for years.",
    "cost": "Distribution fees, ads or playlist spend if any, and years of low income.",
    "evidenceThen": "Anyone could upload to Spotify; the open question was whether a small catalogue could earn a living.",
    "baseRate": "About 0.6%: Spotify's 2025 Loud & Clear data (via MBW) has about 81,100 artists earning $10,000+ from Spotify against roughly 13 million uploaders.",
    "outcomes": {
     "low": "Under $10,000 a year from Spotify, which is the large majority.",
     "typical": "Cents per stream, a few hundred to a few thousand dollars a year.",
     "high": "Over $100,000 a year (about 13,800 artists in 2025) or over $1 million (about 1,500)."
    },
    "sources": [
     "https://musicbusinessworldwide.com/80-artists-generated-10m-each-from-spotify-last-year-1500-generated-1m-heres-the-full-breakdown",
     "https://newsroom.spotify.com/loud-and-clear/"
    ],
    "confidence": "medium"
   },
   {
    "id": "b-rage",
    "wave": "cloudrap",
    "title": "Make rage or underground rap",
    "open": [
     2020,
     2027
    ],
    "who": "Producers and rappers in the Discord, SoundCloud and plugg circles around Playboi Carti and similar artists.",
    "cost": "Time inside an online scene; the sound can feel like a copy of the leaders.",
    "evidenceThen": "Carti's 'Whole Lotta Red' debuted No. 1 in Dec 2020 while many fans disliked it; the sound was still underground.",
    "baseRate": "unknown.",
    "outcomes": {
     "low": "Beats and verses shared in small servers with no outside audience.",
     "typical": "Placements with small artists and a few thousand streams a month.",
     "high": "Playboi Carti's 'MUSIC' debuted No. 1 on the Billboard 200 with 298,000 units in March 2025, with songs in the Hot 100 top 10."
    },
    "sources": [
     "https://thefader.com/2025/03/24/playboi-carti-music-no1-billboard"
    ],
    "confidence": "low"
   },
   {
    "id": "b-ai",
    "wave": "ai",
    "title": "Make or release AI-assisted music",
    "open": [
     2024,
     2027
    ],
    "who": "Producers or non-musicians willing to use tools like Suno or Udio, as sketching aid or full songs.",
    "cost": "Subscription fees; legal uncertainty over training data; platforms are filtering or labelling AI tracks.",
    "evidenceThen": "In 2024 the tools made full songs in seconds, and the labels were suing Suno and Udio.",
    "baseRate": "unknown. Proxy: AI tracks are over 50% of Deezer's daily uploads (July 2026) but about 0.5% of its streams.",
    "outcomes": {
     "low": "Tracks uploaded with almost no plays, among tens of thousands a day.",
     "typical": "Background-music style plays and small income, possibly flagged or demonetised.",
     "high": "Not established in the sources I found; a licensed route opened as Warner settled with Suno (2025-11-25) and UMG with Udio (Oct 2025)."
    },
    "sources": [
     "https://www.musicbusinessworldwide.com/90000-ai-tracks-flood-deezer-daily-passing-half-of-new-music-uploads-for-the-first-time/",
     "https://techcrunch.com/2026/07/21/music-streamer-deezer-says-more-than-50-of-daily-uploads-are-ai-generated/",
     "https://newsroom-deezer.com/2025/09/28-fully-ai-generated-music/",
     "https://billboard.com/pro/suno-warner-music-sign-ai-licensing-deal-settle-lawsuit/",
     "https://hypebeast.com/2025/10/umg-x-udio-settle-launch-licensed-ai-music-platform-in-2026"
    ],
    "confidence": "low"
   }
  ]
 },
 {
  "id": "markets",
  "name": "Markets",
  "summary": "Trading and speculation: putting money behind a view and living with the result.",
  "input": "Real money at risk, with a written record of why",
  "inputQ": "Did you have real money at risk, and write down why before each trade?",
  "place": "Close to serious traders and honest data, away from hype rooms; enough capital to take small, survivable bets.",
  "placeQ": "Were you around people who trade seriously, with the calm to follow your own rules?",
  "temperament": [
   "Detached from being right",
   "Cuts small losses",
   "Patient",
   "Follows rules under stress",
   "Distrusts good stories"
  ],
  "becoming": "Someone who sizes positions, writes down why, reviews every loss, and survives long enough to get good.",
  "subject": "Prices, flows and crowd behaviour. Each cycle is the same crowd psychology in a new instrument.",
  "practice": [
   "Trade journal: thesis, size, exit, before entry",
   "Small size, defined risk",
   "Review every loss, and every win you can't explain",
   "One strategy at a time",
   "Track results against just holding an index"
  ],
  "feedback": "Fast but noisy. Over short spans luck hides skill, so judge process over at least a few hundred decisions.",
  "costs": [
   "Money",
   "Sleep",
   "Attention",
   "Mood tied to P&L",
   "Taxes and fees"
  ],
  "onTrack": "Your losses are small and boring, and your journal predicts your mistakes.",
  "feeds": [
   {
    "to": "writing",
    "how": "Booms and busts are stories; journaling and research are writing practice"
   },
   {
    "to": "athletics",
    "how": "Training builds calm under stress, which carries into drawdowns"
   }
  ],
  "waves": [
   {
    "id": "retail",
    "name": "Retail trading boom",
    "confidence": "high",
    "note": "Zero commissions (Schwab and others, Oct 2019); lockdown accounts 2020; GameStop squeeze peaked 28 Jan 2021 and Robinhood restricted buying; cooled 2022; SPX 0DTE options grew to a record 62.4% of SPX volume in Aug 2025 (full-year 2025 average 59%, Cboe). A sharp AI-stock selloff in Nov to Dec 2026 is reported by several outlets but I could not verify details.",
    "sources": [
     "Cboe 0DTE share reports; Cboe 2025 full-year volume release; GameStop short-squeeze coverage (Jan 2021)",
     "https://www.cboe.com/insights/posts/spx-0-dte-options-jump-to-record-62-share-in-august",
     "https://ir.cboe.com/news/news-details/2026/Cboe-Global-Markets-Reports-Trading-Volume-for-December-and-Full-Year-2025/default.aspx",
     "https://www.cboe.com/insights/posts/the-state-of-the-options-industry-2025"
    ],
    "points": [
     [
      2016,
      0.12
     ],
     [
      2018,
      0.18
     ],
     [
      2019.8,
      0.3
     ],
     [
      2020.3,
      0.55
     ],
     [
      2020.9,
      0.8
     ],
     [
      2021.07,
      1
     ],
     [
      2021.6,
      0.75
     ],
     [
      2022.5,
      0.4
     ],
     [
      2023.5,
      0.4
     ],
     [
      2024.5,
      0.55
     ],
     [
      2025.3,
      0.75
     ],
     [
      2025.65,
      0.85
     ],
     [
      2026.5,
      0.75
     ],
     [
      2026.95,
      0.65
     ]
    ]
   },
   {
    "id": "prediction",
    "name": "Prediction markets",
    "confidence": "medium",
    "note": "Small until the 2024 US election (Kalshi won its court fight in Oct 2024, vote 5 Nov 2024), then grew fast on sports and event markets. Combined Kalshi plus Polymarket volume hit a record about $50.6B in July 2026 (World Cup month); Kalshi $37.7B. Volume figures differ by tracker, and about 25% of historical Polymarket volume is estimated to be wash trading. I found no figures for Aug to Dec 2026, so late 2026 is a guess. Intensity mixes attention and volume.",
    "sources": [
     "The Block volume dashboard report; DeFi Rate monthly records; Prediction News",
     "https://www.theblock.co/news/web3/2026-08-03-kalshi-polymarket-volume-july-410382",
     "https://predictionnews.com/story/kalshi-and-polymarket-combined-volume-hit-record-50-billion-in-july",
     "https://defirate.com/news/kalshi-hits-12b-polymarket-10b-all-time-highs-march-ncaa-tournament-surge/",
     "https://defirate.com/news/kalshi-sets-17-9b-record-may-world-cup-lifts-polymarket-us-weekly-high/"
    ],
    "points": [
     [
      2016,
      0.02
     ],
     [
      2020.85,
      0.1
     ],
     [
      2022,
      0.05
     ],
     [
      2023.5,
      0.08
     ],
     [
      2024.75,
      0.25
     ],
     [
      2024.85,
      0.4
     ],
     [
      2025.3,
      0.35
     ],
     [
      2025.75,
      0.5
     ],
     [
      2026.2,
      0.7
     ],
     [
      2026.5,
      0.95
     ],
     [
      2026.58,
      1
     ],
     [
      2026.95,
      0.85
     ]
    ]
   },
   {
    "id": "aistocks",
    "name": "AI-stock mania",
    "confidence": "low",
    "note": "Started with ChatGPT (30 Nov 2022), took off with Nvidia's May 2023 results, and peaked in attention around late 2025 as Nvidia became the largest company. Reports for Nov to Dec 2026 describe a sharp AI-stock selloff (Nasdaq worst November in years, Nvidia down more than 25% in the month); search results were inconsistent, so treat 2026 as unverified. Pre-2023 and post-2025 values are estimates.",
    "sources": [
     "News coverage of Nvidia results and Nasdaq moves; FourWeekMBA daily roundups, Dec 2026 (unverified)",
     "https://fourweekmba.com/ai-daily-roundup-10-dec-2026-ai-stocks-fall-nvidia/",
     "https://www.axios.com/2026/02/28/nvidia-ai-rally-nasdaq-stocks",
     "https://www.nbcnews.com/business/markets/tech-stocks-plunge-ai-angst-rcna248866"
    ],
    "points": [
     [
      2016,
      0.04
     ],
     [
      2020,
      0.08
     ],
     [
      2022.8,
      0.1
     ],
     [
      2022.95,
      0.25
     ],
     [
      2023.4,
      0.5
     ],
     [
      2024.2,
      0.75
     ],
     [
      2025.05,
      0.8
     ],
     [
      2025.8,
      1
     ],
     [
      2026.3,
      0.85
     ],
     [
      2026.85,
      0.75
     ],
     [
      2026.95,
      0.7
     ]
    ]
   }
  ],
  "bets": [
   {
    "id": "index-dca",
    "title": "Buy a broad index fund every month from 2016",
    "open": [
     2016,
     2027
    ],
    "who": "Anyone with steady income and no view",
    "cost": "Small monthly sums, near-zero fees, and the nerve not to sell in March 2020 or 2022.",
    "evidenceThen": "Decades of data that most active managers trail their index after fees; no insider edge needed.",
    "baseRate": "Most active funds and most individual traders underperform a low-cost index over long spans (Barber and Odean find households lose to the market through trading). The index itself fell about 34% in Feb-Mar 2020 and about 25% in 2022 before recovering.",
    "outcomes": {
     "low": "Sold near the March 2020 or 2022 lows and locked in the loss.",
     "typical": "The S&P 500 went from about 2,240 at end-2016 to roughly 7,400 in early Dec 2026 (price only, about 3.3x; early-Dec 2026 figures vary by source).",
     "high": "Same path with dividends reinvested and contributions kept up through every drawdown."
    },
    "sources": [
     "https://www.indmoney.com/blog/us-stocks/us-stock-market-wrapped-2026",
     "https://faculty.haas.berkeley.edu/odean/papers%20current%20versions/justhowmuchdoindividualinvestorslose_rfs_2009.pdf"
    ],
    "confidence": "medium",
    "wave": "retail"
   },
   {
    "id": "meme-jan-2021",
    "title": "Trade GameStop and other meme stocks in January 2021",
    "open": [
     2021,
     2021.2
    ],
    "who": "Retail traders on Reddit and Robinhood",
    "cost": "Whatever was staked; the position could go to near zero in weeks.",
    "evidenceThen": "Heavy short interest in GME plus loud social-media momentum; no earnings case.",
    "baseRate": "Latecomers to speculative spikes generally lose; one commentary argued retail was a net seller of GME on the days before the $483 intraday high on 28 Jan 2021. I did not find a verified figure for the share of retail traders who lost money.",
    "outcomes": {
     "low": "Bought near the 28 Jan peak and watched the stock fall to roughly $40 by late Feb 2021, a loss near 90%.",
     "typical": "Not measured; reported results were widely spread and skewed to losses for late buyers.",
     "high": "Bought under about $20 in early Jan and sold near the top, roughly 20x or more; few did."
    },
    "sources": [
     "https://www.colorado.edu/today/2021/02/03/gamestop-may-not-be-david-and-goliath-story-you-think-researcher-says",
     "https://wiwi.uni-paderborn.de/fileadmin-wiwi/cetar/TAF_Working_Paper_Series/TAF_WP_058_HassoMuellerPelsterWarkulat2021_rev.pdf"
    ],
    "confidence": "medium",
    "wave": "retail"
   },
   {
    "id": "day-trading",
    "title": "Day trade for a living",
    "open": [
     2016,
     2027
    ],
    "who": "People with time, a screen and some capital, often drawn in by a hot market",
    "cost": "Fees, taxes, lost wages, stress, and the account itself.",
    "evidenceThen": "Zero commissions, 0DTE options and social media made it feel cheap and easy; early wins in a rising market looked like skill.",
    "baseRate": "Taiwan 1992-2006 (Barber, Lee, Liu, Odean): day traders lose money in aggregate net of fees and only a small group is persistently profitable. Brazil 2013-2015 futures (Chague, De-Losso, Giovannetti, 19,646 first-time day traders): only 1.1% of those who persisted earned more than the minimum wage.",
    "outcomes": {
     "low": "Account drained within months; most who quit early fall here.",
     "typical": "Net losses after costs, per both studies.",
     "high": "A small persistent group beats costs; the Taiwan data shows top-ranked traders keeping an edge, but they are rare."
    },
    "sources": [
     "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101",
     "https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf"
    ],
    "confidence": "high",
    "wave": "retail"
   },
   {
    "id": "retail-options",
    "title": "Buy short-dated options, 2020 to now",
    "open": [
     2020,
     2027
    ],
    "who": "Retail traders using Robinhood-style apps, later 0DTE index options",
    "cost": "Premiums decay to zero; spreads and fees add up; leverage makes losses fast.",
    "evidenceThen": "A rising market in 2020-21 rewarded call buying; 0DTE SPX options reached a record 62.4% of SPX volume in Aug 2025.",
    "baseRate": "I found no verified single figure for retail option profitability. Academic work on retail options (Bryzgalova, Pavlova, Sikorskaya) reports large average losses, but I did not verify its numbers here.",
    "outcomes": {
     "low": "Premium bought at tops expired worthless; repeated total losses on single positions.",
     "typical": "Unverified; expected to be net negative after costs.",
     "high": "Large gains on well-timed 2020-21 calls, hard to repeat once volatility fell."
    },
    "sources": [
     "https://www.cboe.com/insights/posts/spx-0-dte-options-jump-to-record-62-share-in-august",
     "https://ir.cboe.com/news/news-details/2026/Cboe-Global-Markets-Reports-Trading-Volume-for-December-and-Full-Year-2025/default.aspx"
    ],
    "confidence": "low",
    "wave": "retail"
   },
   {
    "id": "crypto-hold",
    "title": "Hold bitcoin through the cycles",
    "open": [
     2016,
     2027
    ],
    "who": "Anyone willing to hold a volatile asset with no cash flows",
    "cost": "Drawdowns of 70-80% in 2018 and 2022; self-custody or exchange risk (FTX failed 11 Nov 2022).",
    "evidenceThen": "Rising adoption, ETF approval (10 Jan 2024), and a repeating four-year pattern of tops and bottoms.",
    "baseRate": "No clean base rate. Buyers at cycle tops waited years to recover after 2017 and 2021. Another crypto cycle top was 6 Oct 2025 (about $126k); the price was about $47k on 14 Dec 2026 (CoinGecko).",
    "outcomes": {
     "low": "Bought near $69k (Nov 2021) or $126k (Oct 2025) and sold during a drawdown: losses of 30% to 60% or more.",
     "typical": "Depends on entry date: large gains from 2016-2020 entries, losses from late-2021 and late-2025 entries.",
     "high": "Bought in 2016 near a few hundred dollars and held, a gain on the order of 100x at about $47k."
    },
    "sources": [
     "https://www.coingecko.com/en/coins/bitcoin",
     "https://cryptobriefing.com/bitcoin-down-32-percent-year-after-record/",
     "https://www.sofi.com/learn/content/bitcoin-price-history/"
    ],
    "confidence": "medium",
    "wave": null
   },
   {
    "id": "prediction-markets",
    "title": "Trade event contracts on Kalshi or Polymarket, 2024 on",
    "open": [
     2024,
     2027
    ],
    "who": "People with a view on politics, sports or data releases",
    "cost": "Capital locked until resolution, fees, and resolution-rule disputes; legal status varies by state and country.",
    "evidenceThen": "Kalshi's Oct 2024 court win, the Nov 2024 election, then sports markets; combined volume hit about $50.6B in July 2026 (World Cup month).",
    "baseRate": "No published share of profitable traders that I could verify. Volume is inflated by wash trading (one study estimates about 25% of Polymarket's history), so volume does not equal profit.",
    "outcomes": {
     "low": "Paid the spread and fees on many small bets with no edge, net negative.",
     "typical": "Unknown; a zero-sum contract between traders, minus costs.",
     "high": "Specialists with faster or better information on a niche market, reported anecdotally."
    },
    "sources": [
     "https://www.theblock.co/news/web3/2026-08-03-kalshi-polymarket-volume-july-410382",
     "https://predictionnews.com/story/kalshi-and-polymarket-combined-volume-hit-record-50-billion-in-july"
    ],
    "confidence": "low",
    "wave": "prediction"
   },
   {
    "id": "ai-stocks",
    "title": "Concentrate in AI stocks, 2023 on",
    "open": [
     2023,
     2027
    ],
    "who": "Investors chasing the ChatGPT-era leaders such as Nvidia",
    "cost": "Concentration risk and valuation risk; a few names carry most of the index.",
    "evidenceThen": "ChatGPT (30 Nov 2022) and Nvidia's May 2023 results showed real demand for chips.",
    "baseRate": "Past concentrated tech booms (1999-2000) ended with large drawdowns for late buyers, but timing is unknowable in advance.",
    "outcomes": {
     "low": "Bought late-2025 highs; reports describe an AI-stock selloff in Nov to Dec 2026 with Nvidia down more than 25% in November (unverified).",
     "typical": "Index holders got the AI exposure at lower risk.",
     "high": "Early 2023 buyers of leaders saw multiples of their money."
    },
    "sources": [
     "https://fourweekmba.com/ai-daily-roundup-10-dec-2026-ai-stocks-fall-nvidia/",
     "https://www.axios.com/2026/02/28/nvidia-ai-rally-nasdaq-stocks"
    ],
    "confidence": "low",
    "wave": "aistocks"
   },
   {
    "id": "prop-firm",
    "title": "Pay for a funded-trader challenge at a prop firm",
    "open": [
     2019,
     2027
    ],
    "who": "Traders without capital who pay a fee for a simulated evaluation",
    "cost": "Challenge fees, often repeated; rules on drawdown and daily loss can end the account quickly.",
    "evidenceThen": "Marketing promises of large funded accounts for a small fee.",
    "baseRate": "I found no independent data on pass or payout rates; firm claims are marketing. The business model depends on fees from many failed attempts.",
    "outcomes": {
     "low": "Several failed challenges, a net loss of the fees.",
     "typical": "Unverified; assume most fail.",
     "high": "A few traders reach payouts; no verified count."
    },
    "sources": [],
    "confidence": "low",
    "wave": "retail"
   }
  ]
 },
 {
  "id": "athletics",
  "name": "Athletics",
  "summary": "Becoming a raw, capable athlete: sprinting, hurdles, jumps and bodyweight strength skills. The clock and the bar tell you the truth.",
  "input": "Years of sprint, jump and strength sessions, each done fresh and fast, plus enough sleep and food to recover. Speed and skill cannot be crammed.",
  "inputQ": "In a typical week that year, did you do hard sprint, jump or strength sessions while fresh, and recover well enough to repeat them?",
  "place": "A track (or a straight, flat surface), a gym or park with bars and rings, and a club or coach who watches you move.",
  "placeQ": "Did you have a track, a bar and people who would watch and correct you within easy reach?",
  "temperament": [
   "Patient with slow, boring technique work",
   "Okay being bad at something in public",
   "Honest about pain versus injury",
   "Comfortable with the stopwatch and the tape measure"
  ],
  "becoming": "A person who moves well and fast, who trusts their body under load, and whose week is built around training and recovery.",
  "subject": "Your own body in motion. Progress shows up as seconds, centimetres, kilos and skills you can or cannot yet do.",
  "practice": [
   "Sprint and jump drills at full speed, with long rests",
   "Strength work: pulls, pushes, squats, hamstrings, core",
   "Skill ladders: progressions toward a muscle-up, front lever, planche or handstand",
   "Filmed technique review with a coach or club",
   "Test the same distance or skill every 6-12 weeks",
   "Easy days, sleep and tendon-friendly build-up"
  ],
  "feedback": "Very fast and hard to fool: a timer, a tape or a hold either happens or it does not. Slow to change in adults, and injuries (hamstring, Achilles, elbows, shoulders) show up quickly.",
  "costs": [
   "Time: 4-8 hours a week, often at track hours or in the evening",
   "Soft-tissue injury risk: hamstrings, Achilles, elbows and shoulders",
   "Meet and club fees, spikes, bars or rings, coaching",
   "Hard to find adult beginner groups in some places",
   "Ego cost of being slow next to teenagers"
  ],
  "onTrack": "Your 60 m or 100 m time, a jump distance or a skill hold improves over a few months, and you are not carrying a nagging injury.",
  "feeds": [
   {
    "to": "writing",
    "how": "A body that is tested daily gives you plain, physical material and a cleared head; training blocks are a model for drafting in short, repeated sessions"
   },
   {
    "to": "music",
    "how": "Rhythm, breath and timing carry over; performers gain stamina and posture; the discipline of daily reps is the same"
   },
   {
    "to": "markets",
    "how": "Training builds tolerance for losing streaks and boredom, and for following a rule when you do not feel like it"
   }
  ],
  "ageCurve": true,
  "ageCurveNotes": "Sprint speed and bodyweight power peak earlier and fall faster than endurance. Evidence is thin and mixed, so treat the table as my interpolation, not a published formula. WHAT THE SOURCES SAY: (1) Elite sprint peak is in the 20s. A sports science chapter cited via search says 100 m world records imply a peak between about 20 and 30; a FiveThirtyEight piece cited the 15 US sprinters at Rio 2016 as averaging 27.1 years (secondhand snippet; I did not open the original). Haugen et al. 2018 (IJSPP) quantified peak age and the five-year run-up in sprinters, but I did not retrieve its numbers. A few elite sprinters stay competitive into the late 30s and early 40s (Gatlin 9.74 at 33+; Kim Collins 9.93 at 40+; per a search snippet, unverified). (2) World Masters Athletics 2023 age factors (the official age-grading tables, which multiply your time to get an equivalent open-class time) are, for the men's 100 m: 35 = 0.9999, 40 = 0.9668, 45 = 0.9345, 50 = 0.9031, 55 = 0.8726, 60 = 0.8429, 65 = 0.8139, 70 = 0.7858, 75 = 0.7584, 80 = 0.7317, 90 = 0.6396. Women's 100 m: 35 = 1.0000, 40 = 0.9810, 45 = 0.9441, 50 = 0.9080, 55 = 0.8726, 60 = 0.8379, 65 = 0.8038, 70 = 0.7705, 75 = 0.7377, 80 = 0.7040. That is roughly 3-4% per decade early on and 3% per five years later, in time terms. The factors come from age-group records, which are set by the best few people alive at each age, so average adults decline faster than the table. Hurdle factors jump around because hurdle height and spacing change by age group (men's short hurdles: 35 = 0.9957, 40 = 0.9609, 45 = 0.9244, 50 = 0.9662, 55 = 0.9230), so do not read them as a smooth curve. (3) A 2021 masters study found 100 m decline over 80 years of age was about 0.35 s per year pooled and much steeper after 100 (small samples; Frontiers 2021). (4) Power falls faster than strength or endurance in masters (see the earlier masters reviews linked below). RECOMMENDED CURVE, sprint speed and power, share of personal lifetime peak capacity for a person who trained steadily: age 14 = 0.80, 16 = 0.88, 18 = 0.94, 22 = 0.99, 25 to 28 = 1.00, 32 = 0.97, 35 = 0.95, 40 = 0.92, 45 = 0.89, 50 = 0.86, 55 = 0.83, 60 = 0.80, 65 = 0.77, 70 = 0.73, 75 = 0.69, 80 = 0.64. Short peak, then a slow slide of about 0.5-1% a year (roughly the WMA slope scaled to a 0.95 start at 35). CALISTHENICS STRENGTH-TO-WEIGHT SKILLS (pulls, planche, front lever): age 14 = 0.65, 18 = 0.88, 22 = 0.97, 25 to 35 = 1.00, 40 = 0.94, 45 = 0.88, 50 = 0.82, 55 = 0.76, 60 = 0.70, 70 = 0.55. Strength lasts longer than sprint speed; this curve is my guess from general masters strength data, not a calisthenics-specific study (I found none). Tendons, elbows and shoulders, not muscle, often set the pace for adults. ADULT BEGINNERS: no cohort data found on first-, second- and third-year 100 m times. The only anecdote I found is one self-reported 33-year-old going from 12.89 to 12.61 in his first season; one marathonhandbook page gives 15-17 s for untrained adult men and 18-20 s for untrained women (rough, unsourced); a forum thread says a 25-plus athlete cutting 10.7 to 10.2 is almost unheard of. Beginners at any age usually gain fastest in the first 1-3 years because technique and coordination are the weak links; the ceiling is set by the early years of life, genetics and starting age. For skills, coaching blogs claim a tuck planche in 1-6 months, a full planche in 1-3+ years, and a first muscle-up in 6-12 months (no surveys found). SOURCES: WMA 2023 age factors https://world-masters-athletics.org/wp-content/uploads/2022/09/2023-WMA-Appendix-B.pdf ; masters 80+ and centenarian sprint decline https://www.frontiersin.org/articles/10.3389/fphys.2021.730995/full ; masters decline review (Ganse and Degens) https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2018.01100/epub ; longitudinal masters power vs endurance https://e-space.mmu.ac.uk/628434/1/Age-Related Declines in Lower Limb Muscle Function are Similar in Power and Endurance Athletes of Both Sexes - A Longitudinal Study of Master Athletes.pdf ; Haugen et al. 2018 peak age https://vuir.vu.edu.au/37279/ ; sprinter percentile and peak-age paper (not opened in full) https://pmc.ncbi.nlm.nih.gov/articles/PMC11571461 ; sprinters aging curve https://fivethirtyeight.com/features/some-of-the-best-american-sprinters-are-blowing-up-the-aging-curve/ ; average 100 m by age and skill https://marathonhandbook.com/average-100-meter-time/ ; forum beginner thread https://forum.charliefrancis.com/t/what-can-i-expect-from-sprint-training/38396 .",
  "waves": [
   {
    "id": "calisthenics",
    "name": "Calisthenics and street workout",
    "confidence": "low",
    "note": "Street workout grew from around 2011 on YouTube and in parks; the World Street Workout and Calisthenics Federation was founded in 2011 (timeline source) and Battle of the Bars says it ran from 2012-13, with about 37,000 onlookers at the January 2013 LA Fit Expo (organiser's own claim). A Spanish source says the 'street workout' name faded from about 2016 while 'calisthenics' kept growing (single secondary source). Home-workout demand jumped in 2020 (one source: +82% in US searches for home-gym equipment). Strava's Year in Sport reported strength activity up about 50% in 2025 and, per a search summary, a further Strava report dated 1 Dec 2026; calisthenics is not named in either, so it is context only. I found no Google Trends or Instagram/TikTok time series for calisthenics. This curve is my reading of those milestones, not measured data; 2022-2026 values are the least certain.",
    "sources": "Street workout overview https://en.wikipedia.org/wiki/Street_workout ; timeline and federation date https://gravity.fitness/blogs/lifestyle/the-history-of-calisthenics-in-a-timeline ; terminology claim https://calisteniapp.com/articles/Definitions-of-\"Calisthenics\"-and-\"Street-Workout\"-similarities-differences-context-and-historical-evolution ; Battle of the Bars https://worldcalisthenics.org/ ; creators on YouTube https://gravity.fitness/blogs/lifestyle/why-calisthenics-is-taking-over-the-fitness-influencer-scene ; home gym demand https://www.garagegymreviews.com/home-gym-equipment-trends-2024 ; Strava strength up https://www.techradar.com/au/health-fitness/fitness-apps/stravas-year-in-sports-says-strength-training-is-up-50-percent-and-after-seeing-its-workout-builder-sync-up-with-my-garmin-watch-i-can-see-why",
    "points": [
     [
      2016,
      0.45
     ],
     [
      2017.5,
      0.52
     ],
     [
      2019,
      0.62
     ],
     [
      2020.2,
      0.78
     ],
     [
      2020.9,
      0.9
     ],
     [
      2021.8,
      0.85
     ],
     [
      2023,
      0.8
     ],
     [
      2024.5,
      0.85
     ],
     [
      2025.9,
      0.95
     ],
     [
      2026.9,
      1.0
     ]
    ]
   },
   {
    "id": "trackattention",
    "name": "Track and field attention and pro leagues",
    "confidence": "low",
    "note": "No audience series was found; this curve follows the dated events. Rio 2016 and the 2017 London Worlds ended the Bolt era. Tokyo 2021 had an empty stadium; Marcell Jacobs won the men's 100 m in 9.80 on 1 Aug 2021. Sha'Carri Richardson won the 2023 world 100 m in 10.65 (Budapest, Aug 2023). Paris 2024 had a men's 100 m final won by Noah Lyles in 9.784 over Kishane Thompson 9.789 (4 Aug 2024). Athlos, a women's-only meet funded by Alexis Ohanian, held its first edition in New York in Sept 2024 with a $663,000 purse and a second on 10 Oct 2025. Grand Slam Track (Michael Johnson) held its first meet in Kingston on 4-6 April 2025 with $12.6 million in season prize money, held only three of four meets, then filed for Chapter 11 on 11 Dec 2025 owing about $40.7 million. Athlos announced a larger 2026 season (London on 18 Sept) and then cancelled the planned 2 Oct New York meet. The new World Athletics Ultimate Championship ran in Budapest on 11-13 Sept 2026: Kenny Bednarek won the men's 100 m in 9.85 and Melissa Jefferson-Wooden the women's in 10.62. Diamond League changes were not researched. Values are my estimate of public attention relative to the Paris 2024 peak (1.0); 2026 values are unverified.",
    "sources": "Tokyo men's 100 m report https://worldathletics.org/news/report/tokyo-olympic-games-men-100m-report ; Richardson 2023 https://olympics.com/en/news/world-athletics-championships-2023-sha-carri-richardson-crowned-women-s-100m-champion-at-track-worlds-in-championship-record-10-65 ; Paris 2024 men's 100 m https://olympics.com/en/news/noah-lyles-wins-paris-2024-athletics-olympic-mens-100m-gold ; Athlos 2024 prize money https://www.aol.com/lucrative-prizes-won-world-top-101949253.html ; Athlos 2025 https://www.si.com/track-and-field/athlos-nyc-inaugural-women-track-event-ohanian-gabby-thomas ; Athlos 2026 prize pot https://marathonhandbook.com/athlos-adds-london-meet-and-2-1-million-prize-pot-for-2026/ ; Athlos cancels NY meet https://marathonhandbook.com/athlos-cancels-new-york-meet/ ; Grand Slam Track Kingston https://en.wikipedia.org/wiki/2025_Kingston_Slam ; Grand Slam Track bankruptcy https://africa.espn.com/olympics/trackandfield/story/_/id/47286330/grand-slam-track-files-bankruptcy-johnson-vows-press-on ; Ultimate Championship 2026 results https://www.nbcsports.com/olympics/news/world-athletics-ultimate-championship-results-2026",
    "points": [
     [
      2016,
      0.5
     ],
     [
      2016.65,
      0.6
     ],
     [
      2017.6,
      0.55
     ],
     [
      2018.5,
      0.25
     ],
     [
      2019.8,
      0.3
     ],
     [
      2020.5,
      0.15
     ],
     [
      2021.6,
      0.6
     ],
     [
      2022.6,
      0.4
     ],
     [
      2023.65,
      0.55
     ],
     [
      2024.6,
      1.0
     ],
     [
      2025.3,
      0.8
     ],
     [
      2025.95,
      0.5
     ],
     [
      2026.7,
      0.6
     ],
     [
      2026.9,
      0.5
     ]
    ]
   },
   {
    "id": "masters",
    "name": "Masters athletics participation",
    "confidence": "low",
    "note": "The 2024 World Masters Athletics Championships in Gothenburg had 8,028 athletes from 110 countries (organiser page and results listing); organisers had aimed for 7,000. A Wikipedia-derived page gives 4,951 at the 1989 outdoor Worlds and over 11,000 at 1993, so the 2024 record is not an all-time high for a single event. I found no annual series of masters entries, no figures for Toronto 2022 or other recent championships, and no USATF Masters meet counts. The curve is a guess: a dip in 2020-21 when meets were cancelled, then recovery to the 2024 event. 2025-26 values are unverified.",
    "sources": "WMA Gothenburg 2024 participants https://www.2024wmac.com/about ; Gothenburg host report https://goteborgco.se/en/meetings-and-events-with-impact-3/best-practice-cases/world-masters-athletics-championships-2024-uniting-the-world-in-gothenburg/ ; championship history https://en.wikipedia.org/wiki/World_Masters_Athletics_Championships ; USATF at WMA 2024 https://usatf.org/news/2024/team-usa-shines-at-the-2024-world-masters-athletic",
    "points": [
     [
      2016,
      0.6
     ],
     [
      2018.6,
      0.7
     ],
     [
      2020.2,
      0.35
     ],
     [
      2021.3,
      0.4
     ],
     [
      2022.6,
      0.65
     ],
     [
      2023.5,
      0.75
     ],
     [
      2024.55,
      1.0
     ],
     [
      2025.5,
      0.85
     ],
     [
      2026.9,
      0.85
     ]
    ]
   }
  ],
  "bets": [
   {
    "id": "adult-club",
    "title": "Join an athletics club as an adult beginner",
    "open": [
     2016,
     2027
    ],
    "who": "An adult with no track background who can jog and is willing to be coached alongside teenagers and masters runners.",
    "cost": "A club fee, 2-3 evenings a week, spikes and kit, cold nights, and starting at the back of the group.",
    "evidenceThen": "Most clubs are built around juniors and distance runners, with sprint groups often small. Track attention rose around Paris 2024 (a men's 100 m final decided by 5 thousandths of a second).",
    "baseRate": "Unknown. No retention data for adult beginners at athletics clubs was found. Proxy only: about 54% of gym memberships survive a year (earlier domain research); BJJ blogs claim about 50% quit in 90 days (low quality).",
    "outcomes": {
     "low": "Goes a few times, finds no sprint group or feels out of place, stops within a few months.",
     "typical": "Trains for a season or two, runs a first meet, plateaus or gets a soft-tissue injury (unquantified).",
     "high": "A coach, a training group and several years of steady training; the base for masters competition (no figures)."
    },
    "sources": [
     "https://olympics.com/en/news/noah-lyles-wins-paris-2024-athletics-olympic-mens-100m-gold",
     "https://athletechnews.com/gyms-face-2-high-risk-windows-for-cancellations-hfa-retention-data/",
     "https://forum.charliefrancis.com/t/older-beginner-and-have-no-idea-where-to-start/45523"
    ],
    "confidence": "low",
    "wave": "trackattention"
   },
   {
    "id": "masters-sprints",
    "title": "Compete in masters sprints and score by age grade",
    "open": [
     2016,
     2027
    ],
    "who": "Anyone aged 35 or over (the masters age groups start at 35) who is healthy enough to sprint and wants to race in an age group.",
    "cost": "Entry fees, travel to indoor and outdoor meets, a coach or a training group, and the risk of hamstring and calf tears at speed.",
    "evidenceThen": "The WMA age-grading tables were updated in January 2023. The 2024 World Masters Championships in Gothenburg had 8,028 athletes from 110 countries. For the men's 100 m the 2023 factor is 0.9031 at 50-54 and 0.8429 at 60-64 (e.g. a 13.12 at 50-54 grades to about 11.85).",
    "baseRate": "Unknown. No data on the share of new masters sprinters who finish a season or place at national or world level. Proxy: the age factors give the target: a masters athlete aged 50 who runs 13.0 grades to about 11.7, which is roughly an open 100 m level for a good club sprinter.",
    "outcomes": {
     "low": "Pulls a hamstring early in the first or second season and loses the year.",
     "typical": "Races a few meets a year, improves for 1-3 seasons, then slides with age (unquantified).",
     "high": "National or world age-group medals; the 2024 USATF team won 247 medals at Gothenburg, though that is the whole team, not new starters."
    },
    "sources": [
     "https://world-masters-athletics.org/wp-content/uploads/2022/09/2023-WMA-Appendix-B.pdf",
     "https://www.2024wmac.com/about",
     "https://usatf.org/news/2024/team-usa-shines-at-the-2024-world-masters-athletic"
    ],
    "confidence": "low",
    "wave": "masters"
   },
   {
    "id": "target-100m",
    "title": "Train toward a specific 100 m time",
    "open": [
     2016,
     2027
    ],
    "who": "An adult who can already run reasonably fast and wants a number such as 13, 12.5 or 12 seconds.",
    "cost": "2-4 hard sessions a week for years, a track with timing, injury risk, and patience as gains get smaller.",
    "evidenceThen": "Elite sprinting was well documented: Jacobs won in 9.80 in 2021, Lyles in 9.784 in 2024, and Bednarek 9.85 at the 2026 Ultimate Championship. Adult beginner benchmarks are weak.",
    "baseRate": "Unknown. No dataset of adult beginner 100 m progression was found. Proxies: one self-reported 33-year-old went from 12.89 to 12.61 in a season; a marathonhandbook page says untrained adult men run 15-17 s and women 18-20 s; a coaching site lists 11.6 s (men) as an intermediate and 11.2 s as advanced target; a forum says a 25+ athlete going 10.7 to 10.2 is nearly unheard of.",
    "outcomes": {
     "low": "Stuck at an untrained or lightly trained time (about 14-17 s for men by the proxy), or injured before a proper test.",
     "typical": "Drops roughly a few tenths to a second or two over 1-3 years of training, depending on start (anecdote only).",
     "high": "A strong club-level time for the age group; elite times are not reachable for a late starter on any evidence found."
    },
    "sources": [
     "https://forum.charliefrancis.com/t/what-can-i-expect-from-sprint-training/38396",
     "https://marathonhandbook.com/average-100-meter-time/",
     "https://www.nbcsports.com/olympics/news/world-athletics-ultimate-championship-results-2026",
     "https://olympics.com/en/news/noah-lyles-wins-paris-2024-athletics-olympic-mens-100m-gold"
    ],
    "confidence": "low",
    "wave": null
   },
   {
    "id": "calisthenics-skills",
    "title": "Learn calisthenics skills: muscle-up, front lever, planche, handstand",
    "open": [
     2016,
     2027
    ],
    "who": "An adult with a pull-up bar or park and enough pulling and pushing strength to start a progression, often in their 20s to 40s.",
    "cost": "Three or four sessions a week for months or years, bars or rings, and elbow, wrist and shoulder tendon strain.",
    "evidenceThen": "Street workout had been growing since about 2011; Battle of the Bars ran from 2012-13; YouTube gave free progressions. From 2020 more people trained at home or in parks.",
    "baseRate": "Unknown. No survey or sample size was found. Rough claims from coaching communities: tuck planche in 1-6 months, straddle in 6 months to 2 years, full planche in 1-3+ years; front lever 7 weeks to 4 months for one person versus 9 months to 2+ years in a blog; a first muscle-up usually takes at least 6-12 months, and one beginner could not do 8 strict pull-ups or dips at the start.",
    "outcomes": {
     "low": "Plateaus on strict pull-ups and dips, or has to stop with elbow or shoulder pain.",
     "typical": "A first muscle-up and a tuck front lever or tuck planche within a year or two (informal claims, not measured).",
     "high": "Full front lever, planche and handstand skills after several years; a small number compete in street workout battles."
    },
    "sources": [
     "https://www.skool.com/calisthenics-masterclass-free/why-planche-is-harder-than-front-lever-for-me",
     "https://www.yahoo.com/lifestyle/guy-filmed-himself-learning-muscleup-161100079.html",
     "https://www.gymnasticbodies.com/forum/topic/35781-how-fast-to-progress",
     "https://worldcalisthenics.org/",
     "https://en.wikipedia.org/wiki/Street_workout"
    ],
    "confidence": "low",
    "wave": "calisthenics"
   },
   {
    "id": "calisthenics-creator",
    "title": "Become a calisthenics content creator during the 2019-2021 boom",
    "open": [
     2019,
     2022
    ],
    "who": "A strong calisthenics athlete willing to film, edit, post and teach for years with little pay at first.",
    "cost": "Hundreds of hours of unpaid filming and editing, a camera, and dependence on platform algorithms and sponsors.",
    "evidenceThen": "YouTube reported 8,000+ fitness channels in early 2020, with fitness video views up 27% in 2019 and 30% in the first week of 2020 (fitness overall, not calisthenics). Hampton Liu launched Hybrid Calisthenics at the end of 2019 and has about 1.84 million subscribers (date of that figure unclear).",
    "baseRate": "Unknown. No data on how many calisthenics channels reached a living income. The visible creators (Chris Heria about 1.2 million subscribers, per a 2026 list; Hampton Liu) are survivors of a much larger group.",
    "outcomes": {
     "low": "A few hundred followers, little or no income, stops posting within a year.",
     "typical": "A small audience and a trickle of sponsorship or coaching income (unquantified).",
     "high": "A channel with over a million subscribers and a paid programme or app business; rare, and no failure counts exist for comparison."
    },
    "sources": [
     "https://www.youtube.com/trends/articles/fitness-community-in-depth",
     "https://news.yahoo.com/hampton-liu-approachable-accessible-fitness-influencers-184954792.html",
     "https://videos.feedspot.com/calisthenics_youtube_channels/",
     "https://gravity.fitness/blogs/lifestyle/why-calisthenics-is-taking-over-the-fitness-influencer-scene"
    ],
    "confidence": "low",
    "wave": "calisthenics"
   },
   {
    "id": "coach-others",
    "title": "Coach or train others in sprinting or calisthenics",
    "open": [
     2016,
     2027
    ],
    "who": "A trained athlete or experienced lifter with patience and some qualification, coaching clubs, schools or private clients.",
    "cost": "Unpaid or low-paid hours at the start, certification fees, and evenings and weekends at the track.",
    "evidenceThen": "Strava said strength activity was up about 50% in its latest Year in Sport; track had new pro leagues in 2025-26 that mostly paid athletes, not coaches, and one folded into bankruptcy. Coaching demand for adult beginners has not been measured in what I found.",
    "baseRate": "Unknown. No data on coach pay, retention or demand was researched.",
    "outcomes": {
     "low": "A few paying clients or a volunteer club role; no real income.",
     "typical": "A part-time role alongside another job (unquantified).",
     "high": "A full-time coaching practice, school or club position, or an online programme (no figures)."
    },
    "sources": [
     "https://www.techradar.com/au/health-fitness/fitness-apps/stravas-year-in-sports-says-strength-training-is-up-50-percent-and-after-seeing-its-workout-builder-sync-up-with-my-garmin-watch-i-can-see-why",
     "https://africa.espn.com/olympics/trackandfield/story/_/id/47286330/grand-slam-track-files-bankruptcy-johnson-vows-press-on"
    ],
    "confidence": "low",
    "wave": null
   },
   {
    "id": "ncaa-walkon",
    "title": "Go through college track as an older walk-on",
    "open": [
     2016,
     2026.5
    ],
    "who": "A person who first enrols in a US college after their teens and wants to run NCAA track.",
    "cost": "Tuition, years of time, and competing against athletes who started at 18.",
    "evidenceThen": "Before 2026 NCAA Division I used four seasons of competition within five years of enrolment, with waivers, so older entrants existed. On 23 June 2026 Division I adopted an age-based model: about five years, but only if you enter college by the academic year after your 19th birthday; waivers and redshirts were largely removed. The rule was reported as legally contested, and sources I read are commentary.",
    "baseRate": "Unknown. No count of adult first-year walk-ons in NCAA track was found. Under the new rule, a late entrant would probably have little or no Division I eligibility (my reading of the coverage, not stated outright).",
    "outcomes": {
     "low": "Not eligible or not selected; trains alone.",
     "typical": "Joins a club or a lower division team instead (no data).",
     "high": "Makes a Division I or II roster before the age cap applies (no figures, and the route narrowed in 2026)."
    },
    "sources": [
     "https://www.letsrun.com/news/2026/07/the-end-of-the-28-year-old-freshman-inside-the-ncaas-new-age-cap/",
     "https://www.ncaa.org/eligibility-center/division-i-age-based-eligibility-rules/",
     "https://marathonhandbook.com/ncaa-scraps-the-redshirt-in-favor-of-a-five-year-age-based-clock/"
    ],
    "confidence": "low",
    "wave": null
   }
  ]
 }
];
window.LOOKBACK_CROSSINGS = [
 {
  "id": "x-ico-whitepaper-writing-2017",
  "title": "Write whitepapers and copy for ICO projects",
  "open": [
   2017.3,
   2018.6
  ],
  "domains": [
   "writing",
   "markets"
  ],
  "shared": [
   "crypto"
  ],
  "who": "A writer who can explain technical or financial ideas; no coding needed.",
  "cost": "Reputation risk and no regulatory cover; payment often in project tokens whose value was not controlled by the writer (memory-only claim).",
  "evidenceThen": "ICO funding ran at about $5.5B for 2017 and $6.3B in Q1 2018 alone (CoinDesk); Quartz reported in 2017 that whitepapers could be bought on Fiverr for $100, so the low end was already commoditised.",
  "baseRate": "unknown. Proxy: no count of working ICO writers exists; the supply side was already priced at $100 per whitepaper on Fiverr.",
  "outcomes": {
   "low": "A few $100 gigs per project on Fiverr-style listings; paid in tokens that, for many projects, lost value (memory-only).",
   "typical": "Freelance copy at general copywriting rates, roughly $50-$100 an hour for experienced writers (Contra, 2026 snapshot), if clients paid in cash.",
   "high": "A founding-team or advisory role at a project that raised money; no sourced figure for writers specifically."
  },
  "sources": [
   "https://coindesk.com/6-3-billion-2018-ico-funding-already-outpaced-2017/",
   "https://qz.com/1135177/the-ico-boom-means-whitepapers-can-now-be-outsourced-on-fiverr-for-100",
   "https://contra.com/blog/what-s-the-average-hourly-rate-for-copywriting-in-today-s-market"
  ],
  "confidence": "low"
 },
 {
  "id": "x-sports-betting-content-2018",
  "title": "Write or make content on sports betting after US legalization",
  "open": [
   2018.4,
   2027
  ],
  "domains": [
   "writing",
   "markets",
   "athletics"
  ],
  "shared": [],
  "who": "A writer or analyst with sports knowledge and an edge in odds, models or simply audience.",
  "cost": "Output tied to sportsbook affiliate income, which carries a conflict of interest; one-state regulation shifts.",
  "evidenceThen": "Murphy v. NCAA (May 2018) opened state-by-state legalization; Axios (2020) reported media companies moving into betting; sportsbooks reportedly paid $100-$500 per referred bettor (Business Insider, citing Gambling.com Group's CEO); DraftKings agreed to pay $50M for Dan Le Batard's podcasts.",
  "baseRate": "unknown. Proxy: no figure on how many betting writers earn a living; 38 states plus DC had some legal sports betting by the time of the sourced summary.",
  "outcomes": {
   "low": "Unpaid or low-paid picks content; affiliate income depends on referrals converting.",
   "typical": "Affiliate-driven publisher or staff roles (Action Network model); no sourced writer salary.",
   "high": "Large media-rights deals for the best-known personalities, e.g. $50M DraftKings deal for Le Batard's podcasts."
  },
  "sources": [
   "https://www.axios.com/2020/09/15/media-companies-sports-betting",
   "https://businessinsider.in/finance/news/sports-betting-platforms-pay-publishers-up-to-500-for-each-gambler-they-refer-and-it-shows-how-legal-wagering-could-shake-up-media/articleshow/72945086.cms",
   "https://www.cjr.org/special_report/sports-betting.php"
  ],
  "confidence": "low"
 },
 {
  "id": "x-finance-youtube-2019",
  "title": "Start a markets or personal-finance YouTube channel",
  "open": [
   2019.5,
   2022.3
  ],
  "domains": [
   "markets",
   "writing"
  ],
  "shared": [],
  "who": "Someone with enough market or money knowledge to explain it on camera, and willingness to post weekly.",
  "cost": "Hundreds of hours of unpaid video work before income; income swings with ad rates and with bull/bear markets.",
  "evidenceThen": "Finance has high ad rates per view (reported); Graham Stephan's 2020 income reported at $5.1M (Wikipedia, tracing to Yahoo Finance); Andrei Jikh's own 2021 breakdown totalled about $3.4M (ads $1.16M, affiliate $1.75M, sponsors $0.19M, Patreon $0.21M).",
  "baseRate": "unknown. Proxy: only a handful of channels publish income; 2-4M subscriber channels are the visible survivors.",
  "outcomes": {
   "low": "No income for most channels; no sourced median.",
   "typical": "Small ad plus affiliate income; Meet Kevin's claimed $3M/month is an unverified forum post and is not used.",
   "high": "$3-6M a year for the top few (Stephan 2020 $5.1M; Jikh 2021 ~$3.4M, self-reported)."
  },
  "sources": [
   "https://en.wikipedia.org/wiki/Graham_Stephan",
   "https://insights.masterworks.com/?p=4524",
   "https://www.gobankingrates.com/money/making-money/how-much-do-financial-influencers-make-what-money-advice-is-really-worth/"
  ],
  "confidence": "medium"
 },
 {
  "id": "x-crypto-journalism-2021",
  "title": "Join or build a crypto news or research outlet during the bull market",
  "open": [
   2020.8,
   2022.3
  ],
  "domains": [
   "writing",
   "markets"
  ],
  "shared": [
   "crypto"
  ],
  "who": "A reporter or analyst who could cover on-chain data, token markets and exchanges.",
  "cost": "Employer and sector concentration: outlet revenue followed token prices.",
  "evidenceThen": "Bull market of 2021; The Block admitted growing too quickly in the bull market (Cointelegraph).",
  "baseRate": "unknown. Proxy: after the bear market, The Block cut 27 staff (about a third) in March 2023, CoinDesk cut 45% of editorial in Aug 2023, Forkast suspended editorial in Nov 2023.",
  "outcomes": {
   "low": "Laid off within 12-24 months of joining in 2023 (The Block 27 staff; CoinDesk ~20 people).",
   "typical": "Staff or contract work through the cycle; no sourced pay.",
   "high": "Independent research or newsletter brand that outlasted outlets (e.g. Bankless claims 300K newsletter subscribers, undated, from its own sponsor page)."
  },
  "sources": [
   "https://www.axios.com/2023/03/31/the-block-layoffs-leadership-shakeup",
   "https://www.theblock.co/news/business/2023-08-14-coindesk-lays-off-45-of-editorial-staff-as-it-eyes-deal-to-sell-company-244665",
   "https://theblock.co/news/macro/2023-12-01-forkast-layoff-cryptoslam-265619",
   "https://sponsors.bankless.com"
  ],
  "confidence": "medium"
 },
 {
  "id": "x-music-nft-drop-2021",
  "title": "Release music as an NFT drop",
  "open": [
   2021.0,
   2022.2
  ],
  "domains": [
   "music"
  ],
  "shared": [
   "crypto"
  ],
  "who": "An artist with an existing fanbase or an electronic/producer scene presence; wallets and platform fees to manage.",
  "cost": "Minting and platform fees; exposure to one volatile market; strong concentration of buyers.",
  "evidenceThen": "Kings of Leon raised roughly $2M (reports range $1.45M-$2M) from a March 2021 NFT album; Water & Music tracked about 1,500 drops and over $86M primary sales in 2021, with monthly sales peaking at $26.8M in March 2021.",
  "baseRate": "unknown. Proxy: top 10 music NFT sales were 65% of the market (Water & Music); median price per tracked NFT fell from $1,000 to $825 Feb-Dec 2021; Water & Music cautions its artist earnings may be inflated.",
  "outcomes": {
   "low": "Sold few or no editions; no sourced median.",
   "typical": "Sales at around $825 median per unit by Dec 2021.",
   "high": "3LAU's Ultraviolet auction $11.7M from 33 buyers (Feb 2021); about $18M primary sales in 2021."
  },
  "sources": [
   "https://waterandmusic.com/music-nft-sales-in-2021-what-we-learned",
   "https://opensea.io/blog/articles/2021-music-nft-sales-analysis",
   "https://www.nme.com/news/music/kings-of-leon-have-generated-2million-from-nft-sales-of-their-new-album-2899349"
  ],
  "confidence": "medium"
 },
 {
  "id": "x-move-to-earn-2022",
  "title": "Join the move-to-earn fitness craze (STEPN)",
  "open": [
   2022.0,
   2022.5
  ],
  "domains": [
   "athletics",
   "markets"
  ],
  "shared": [
   "crypto"
  ],
  "who": "Walkers and runners with money to buy an NFT sneaker; early buyers also traded the tokens.",
  "cost": "Upfront NFT sneaker purchase; token price risk.",
  "evidenceThen": "STEPN claimed 2.3M monthly active users in early May 2022 (own claim); GMT rose over 1,900% March to May (reported).",
  "baseRate": "unknown. Proxy: on-chain Dune data showed daily active users falling from 58,000 (21 June) to 5,800 (15 Sept 2022); monthly users down about 95% by early 2023; GST token down over 99% from peak.",
  "outcomes": {
   "low": "Entered near the top and lost most of the purchase price; GST -99% from peak.",
   "typical": "Earned small token income while prices were falling.",
   "high": "Early joiners in March-May 2022 who sold before the peak; no sourced figure."
  },
  "sources": [
   "https://cryptoslate.com/is-move-to-earn-dead-stepns-gst-token-tumbles-98-in-2-months/",
   "https://www.banklesstimes.com/news/2023/03/03/stepn-user-growth-disappoints-as-gst-and-gmt-prices-plunge/",
   "https://capital.com/stepn-gmt-gst-token-price-fall-user-count-down-layoffs"
  ],
  "confidence": "medium"
 },
 {
  "id": "x-paid-finance-newsletter",
  "title": "Start an independent paid markets newsletter",
  "open": [
   2018.5,
   2027
  ],
  "domains": [
   "writing",
   "markets"
  ],
  "shared": [],
  "who": "A practitioner (analyst, fund manager) with a niche beat; 1-3 years to build an audience.",
  "cost": "Evenings and weekends for a long time; Substack takes 10% of paid revenue.",
  "evidenceThen": "Substack had 5M paid subscriptions by March 2025 and raised $100M at $1.1B in July 2025; at least 50 creators earn over $1M a year. Marc Rubinstein's Net Interest lists 96K+ subscribers at $300 a year.",
  "baseRate": "unknown. Proxy: 50 writers above $1M of 50,000 earning money on the platform (about 0.1%).",
  "outcomes": {
   "low": "No paid subscribers after a year.",
   "typical": "Small paid tier; paid conversion usually a low single-digit percent of free readers.",
   "high": "Net Interest at $300/yr for paid; a third-party blog's guess of $260K a year is secondhand and unverified."
  },
  "sources": [
   "https://axios.com/2025/07/17/substack-newsletter-funding-creator-economy",
   "https://sacra.com/research/substack",
   "https://substack.com/@netinterest",
   "https://pressgazette.co.uk/newsletters/highest-earning-substacks/"
  ],
  "confidence": "medium"
 },
 {
  "id": "x-music-journalism-after-pitchfork",
  "title": "Write about music independently after the Pitchfork folding",
  "open": [
   2024.0,
   2027
  ],
  "domains": [
   "writing",
   "music"
  ],
  "shared": [],
  "who": "A music writer or critic left without staff outlets; or an industry person who can write about the music business.",
  "cost": "Loss of editorial support; income depends on a newsletter or freelance fees.",
  "evidenceThen": "Condé Nast folded Pitchfork into GQ on 17 Jan 2024; at least 12 staffers laid off (AP), including editor-in-chief Puja Patel. Music-business newsletters such as Water & Music exist as independent models.",
  "baseRate": "unknown. Proxy: the Substack figures (50 creators over $1M on a platform with 50,000 earning).",
  "outcomes": {
   "low": "Freelance fees from shrinking outlets.",
   "typical": "A small paid newsletter; no sourced music-writing figure.",
   "high": "A music-business or scene newsletter with paying industry readers; no sourced income."
  },
  "sources": [
   "https://mixmag.net/read/mass-layoffs-pitchfork-merges-into-gq-redundancy-conde-nast-news",
   "https://theconversation.com/the-death-of-pitchfork-is-worrying-news-for-music-journalism-and-the-women-who-read-it-221702",
   "https://www.waterandmusic.com/music-nft-sales-in-2021-what-we-learned"
  ],
  "confidence": "low"
 },
 {
  "id": "x-ai-music-startup-2023",
  "title": "Join or build an AI music startup",
  "open": [
   2023.0,
   2027
  ],
  "domains": [
   "music",
   "markets"
  ],
  "shared": [
   "ai"
  ],
  "who": "Producers, engineers and ML people; musicians willing to work for a company that labels sued.",
  "cost": "Legal risk: three record labels sued Suno over training data (2024).",
  "evidenceThen": "Suno raised $250M at $2.45B valuation in Nov 2025 (Menlo Ventures, NVentures); reported $200M annual revenue (WSJ via TechCrunch) or $140M ARR end of Sept 2025 (other sources); ARR $50M at start of 2025.",
  "baseRate": "unknown. Proxy: Suno is one winner; the lawsuits are unresolved in sources seen.",
  "outcomes": {
   "low": "Product made redundant by a lawsuit or by labels' licensing deals (not sourced; memory-only).",
   "typical": "Salaried role at a startup.",
   "high": "A $2.45B outcome for a company at Suno's level (valuation, not payout)."
  },
  "sources": [
   "https://techcrunch.com/2025/11/19/legally-embattled-ai-music-startup-suno-raises-at-2-45b-valuation-on-200m-revenue/",
   "https://musicbusinessworldwide.com/suno-just-raised-250m-at-a-2-45bn-valuation-and-its-generating-200m-in-annual-revenue"
  ],
  "confidence": "medium"
 },
 {
  "id": "x-ai-assisted-tracks-2024",
  "title": "Release AI-assisted tracks on streaming platforms",
  "open": [
   2024.0,
   2027
  ],
  "domains": [
   "music"
  ],
  "shared": [
   "ai"
  ],
  "who": "Anyone with a prompt and a distributor account; producers using AI for sketches or stems.",
  "cost": "Distributor fees; policy risk as platforms tighten rules on AI uploads and fraud.",
  "evidenceThen": "Deezer: AI tracks went from 10% of daily uploads (Jan 2025) to 28% (Sept 2025), 44% (April 2026, about 75,000 a day) and over 50% by July 2026 (about 90,000 a day). Spotify counts only tracks with 1,000+ streams in 12 months towards royalties from April 2024.",
  "baseRate": "unknown. Proxy: Deezer says AI is 1-3% of streams and 85% of those in 2025 were fraudulent.",
  "outcomes": {
   "low": "Under 1,000 streams a year and no royalties under Spotify's threshold; Spotify says tracks of 1-1,000 streams earn $0.03 a month on average.",
   "typical": "AI streams are 1-3% of Deezer's total streams.",
   "high": "Not sourced."
  },
  "sources": [
   "https://techcrunch.com/2026/07/21/music-streamer-deezer-says-more-than-50-of-daily-uploads-are-ai-generated/",
   "https://www.musicbusinessworldwide.com/75000-ai-generated-tracks-now-flood-deezer-daily-representing-44-of-all-new-uploads-to-the-platform/",
   "https://support.spotify.com/ie/artists/article/track-monetization-eligibility/"
  ],
  "confidence": "medium"
 },
 {
  "id": "x-music-for-fitness-content-2019",
  "title": "Produce music for sports and fitness video content",
  "open": [
   2019.0,
   2027
  ],
  "domains": [
   "music",
   "athletics"
  ],
  "shared": [],
  "who": "A producer able to deliver tracks to a library or to creators; short runs of work.",
  "cost": "Tracks sold for a flat fee give up upside; library can reject tracks.",
  "evidenceThen": "Epidemic Sound states a fixed fee of $2,000-$8,000 per track (Q1 2026) with a 50/50 split of streaming royalties and a $4.2M yearly bonus pool in 2026 (company page).",
  "baseRate": "unknown. Proxy: no acceptance rate found.",
  "outcomes": {
   "low": "Not accepted to the library, no fee.",
   "typical": "Fixed fee of $2,000-$8,000 per accepted track (company figure).",
   "high": "Bonus pool is about $4.2M in 2026 shared across artists, so not large per head."
  },
  "sources": [
   "https://www.epidemicsound.com/blog/make-a-living-in-music-how-epidemic-sound-works-with-music-creators",
   "https://corporate.epidemicsound.com/about-us/how-we-work-with-artists"
  ],
  "confidence": "low"
 },
 {
  "id": "x-calisthenics-content-2017",
  "title": "Build a calisthenics or sprint coaching channel and app",
  "open": [
   2017.0,
   2027
  ],
  "domains": [
   "athletics",
   "writing"
  ],
  "shared": [],
  "who": "A trained athlete or coach who can film and explain; app development optional.",
  "cost": "Years of filming and editing; income depends on a few conversion points (app, apparel).",
  "evidenceThen": "Chris Heria's channel (THENX) reached 4.8-7.8M subscribers depending on source; Heria Pro app priced at $11.99 a month or $119.99 a year.",
  "baseRate": "unknown. Proxy: public lists show only survivors; Heria's reported business of about $8M is an unverified estimate.",
  "outcomes": {
   "low": "Small channel with little income; no sourced median.",
   "typical": "Low-thousands audience.",
   "high": "Multi-million subscribers plus app subscription; ~ $8M business estimate (unverified)."
  },
  "sources": [
   "https://fourthwall.com/blog/chris-heria-creator-bio",
   "https://apps.apple.com/us/app/id1356721066?l=en-us",
   "https://www.builtbyfoundry.io/blog/chris-heria-thenx-heria-pro-calisthenics-app"
  ],
  "confidence": "low"
 },
 {
  "id": "x-prediction-market-analysis-2024",
  "title": "Write about prediction markets and sports contracts",
  "open": [
   2024.0,
   2027
  ],
  "domains": [
   "markets",
   "athletics",
   "writing"
  ],
  "shared": [
   "crypto"
  ],
  "who": "A writer or analyst comfortable with odds, probabilities and market structure; some trading.",
  "cost": "Legal risk: at least 20 states moved to stop contracts as unlicensed gambling by Nov 2026 (Contrary).",
  "evidenceThen": "Kalshi plus Polymarket traded about $44B in 2025 (The Block); Kalshi valued at $11B; sports about 85% of Kalshi's nominal volume in 2025 and 78% in July 2026.",
  "baseRate": "unknown. Proxy: no figures on writers' income.",
  "outcomes": {
   "low": "Audience stays small; regulation could shut the market.",
   "typical": "Not sourced.",
   "high": "Not sourced."
  },
  "sources": [
   "https://www.theblock.co/post/383733/prediction-markets-kalshi-polymarket-duopoly-2025",
   "https://research.contrary.com/cutting-edges/2026/prediction-markets-hit-record-volumes-2026-but-face-legal",
   "https://sacra.com/research/kalshi-at-74-percent-of-us-prediction-markets"
  ],
  "confidence": "low"
 },
 {
  "id": "x-ai-tools-for-traders-2023",
  "title": "Build or use AI tools for trading",
  "open": [
   2023.0,
   2027
  ],
  "domains": [
   "markets"
  ],
  "shared": [
   "ai"
  ],
  "who": "A programmer or quant able to test strategies out-of-sample.",
  "cost": "Capital, data and time; model risk.",
  "evidenceThen": "Chague et al.: of Brazilian day traders who persisted over 300 days, 97% lost money; 1.1% earned more than the minimum wage. Brazil day trading hit about 100,000 active a day in COVID; R$9.9B losses to Dec 2023.",
  "baseRate": "97% lost money (Brazil, futures, 2013-2015).",
  "outcomes": {
   "low": "Lost money: 97% of persistent day traders in the Brazil study.",
   "typical": "Tools built, not reported profit.",
   "high": "1.1% earned above the minimum wage; 0.5% above a bank teller's starting salary."
  },
  "sources": [
   "https://econpapers.repec.org/paper/spawpaper/2019wpecon47.htm",
   "https://periodicos.fgv.br/rbfin/article/view/94291"
  ],
  "confidence": "medium"
 }
];
