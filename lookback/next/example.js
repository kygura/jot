// Example notebook for a made-up person, and a hand-written reading of it in the exact schema the live reader returns.
// Used only when the notebook is empty or no model reader is available. Nothing here describes a real person.
window.LOOKBACK_EXAMPLE = (function () {
  const text = [
    "March 2016",
    "I put my first tape on SoundCloud tonight. Eight tracks, recorded on my phone in the closet at my parents' place, half in Spanish and half in English. I live in a mid-size city where nothing happens unless it happens online. Nobody has played it except my cousin and he doesn't count.",
    "",
    "October 2016",
    "Last year of school. Exams eat everything, so the SoundCloud page sits still. I keep writing film reviews for the school paper though, and the teacher said I write better than I talk.",
    "",
    "November 2017",
    "My cousin showed me bitcoin on his phone, and the number was ridiculous. He had already put money into some token he couldn't explain and lost most of it. I had about 40 dollars saved and kept it. I think I understood that something was happening, but I was late and broke.",
    "",
    "April 2018",
    "Started business at the public university because it is ten minutes by bus and costs almost nothing. I still live at home with my parents and my little sister. I took a part-time job at a bookshop downtown, three afternoons a week. I also started a Spanish newsletter about the bands in our city. Forty people read it, half of them relatives.",
    "",
    "May 2019",
    "Joined the university athletics club. I had never run on a track before and my first hundred was 12.9. By the end of the month it was 12.4. The coach is a retired teacher who does it for free. I started watching calisthenics videos on the bus, front levers mostly, and trying them on the bar in the park.",
    "",
    "April 2020",
    "Lockdown. Back in my room with the whole family home, and the dollar rate going crazy again. I made beats on a free program and tried a few songs built for TikTok, thirty seconds each. I don't like them. On the balcony I finally got a muscle-up, filmed it, and put clips online. About eight hundred people follow now. It feels odd to film instead of train.",
    "",
    "November 2020",
    "People keep sharing something called GPT-3. It wrote a paragraph in Spanish that was almost fine. I read two articles about it and told myself it's a toy, and not for someone who never took a math course past school algebra. Wrote nothing, tried nothing.",
    "",
    "January 2021",
    "Everyone I know is posting about GameStop. I watched it on Reddit all week and did not trade; my broker app wouldn't even let me buy US shares then. In March I started putting a small amount into an index fund every month. At the bookshop I keep seeing teenagers buy romance novels because of something they saw on TikTok. I thought about writing one and didn't.",
    "",
    "August 2021",
    "Stopped the newsletter. A year of it and I couldn't charge anyone, since paid subscriptions don't work from here unless I open a company in the US, which I am not doing. I got tired of writing for forty people.",
    "",
    "September 2021",
    "We moved from Bahía Blanca to Buenos Aires because Dad found work through my aunt. The bookshop moved me to its shop here and the university let me finish the last year online. Everything is bigger here, and so is the rent.",
    "",
    "June 2022",
    "Graduated. The bookshop gave me more hours but not a contract. In the evenings I made phonk beats, two tracks, and put them out through a distributor for a few dollars. About two thousand plays. I still do it because I like building them, not because of the plays.",
    "",
    "April 2023",
    "Tore my hamstring in a 100 m race, 11.6 that day, the best I had run. Four months of nothing, then slow physio that costs money we do not have. Stopped going to the club. Dad's hours at work were cut the same month, so I paid for the physio myself from the bookshop money and did not buy anything else.",
    "",
    "May 2024",
    "Started using ChatGPT at the bookshop for product descriptions and the inventory sheet, and it works better than I expected. I began a free newsletter again, this time in Spanish about how small shops in the city use AI. I also put 30 dollars on a prediction market for a football result, then lost interest within a month. I coach my two cousins on the pull-up bar on Saturdays, nothing formal.",
    "",
    "February 2025",
    "On Sundays I cook for the whole family, and the empanadas from my grandmother's recipe are what everyone asks for. I started selling a tray of twelve to the bookshop staff on Fridays: eight trays the first week, enough for my bus fare and a bit more. I like it more than I expected, because people tell me straight away if it's good. Since January I also help two neighbours' kids with their English homework twice a week for a little money; the older one finally passed her exam.",
    "",
    "September 2025",
    "A friend is doing a master's in Madrid. I looked at the cost for a week, thinking about doing the same, then decided to stay. The family needs the bookshop income and I would be in debt for years. I am trying to get a few AI scripts to track stock for the shop, with no one to ask. The hamstring is mostly fine, I jog twice a week.",
    "",
    "June 2026",
    "I notice I am trying to decide what to do next and I don't know whether I want more money, more time, or just to be good at one thing. I like making things alone at night. I get bored when it turns into numbers for strangers. Mum's health is okay but she worries about money more than she lets on."
  ].join("\n");

  const E = (year, field, kind, pathId, quote) => ({ year, field, kind, pathId, quote });
  const entries = [
    E(2016.2, "music", "did", "b-soundcloud", "I put my first tape on SoundCloud tonight"),
    E(2016.8, "writing", "did", null, "I keep writing film reviews for the school paper"),
    E(2017.85, "crypto", "noticed", "crypto-hold-btc-2016", "My cousin showed me bitcoin on his phone"),
    E(2017.88, "crypto", "noticed", "crypto-ico-2017", "some token he couldn't explain and lost most of it"),
    E(2018.3, "conventional", "did", "conv-bachelors-2016-2020", "Started business at the public university"),
    E(2018.32, "writing", "did", "start-paid-newsletter-now", "I also started a Spanish newsletter about the bands in our city"),
    E(2018.34, "other", "did", null, "I took a part-time job at a bookshop downtown"),
    E(2019.4, "athletics", "did", "adult-club", "Joined the university athletics club"),
    E(2019.5, "athletics", "did", "calisthenics-skills", "trying them on the bar in the park"),
    E(2020.3, "music", "did", "b-tiktok-native", "tried a few songs built for TikTok"),
    E(2020.34, "music", "dropped", "b-tiktok-native", "I don't like them"),
    E(2020.3, "athletics", "did", "calisthenics-creator", "I finally got a muscle-up, filmed it, and put clips online"),
    E(2020.85, "ai", "noticed", "ai-build-on-gpt-api", "People keep sharing something called GPT-3"),
    E(2021.05, "markets", "noticed", "meme-jan-2021", "I watched it on Reddit all week and did not trade"),
    E(2021.15, "writing", "considered", "booktok-fiction-2020-23", "I thought about writing one and didn't"),
    E(2021.2, "markets", "did", "index-dca", "I started putting a small amount into an index fund every month"),
    E(2021.6, "writing", "dropped", "start-paid-newsletter-now", "Stopped the newsletter"),
    E(2021.7, "other", "did", null, "We moved from Bahía Blanca to Buenos Aires"),
    E(2022.45, "music", "did", "b-phonk", "In the evenings I made phonk beats"),
    E(2022.47, "music", "did", "b-indie-release", "put them out through a distributor"),
    E(2023.3, "athletics", "did", "target-100m", "Tore my hamstring in a 100 m race"),
    E(2023.45, "athletics", "dropped", "adult-club", "Stopped going to the club"),
    E(2024.35, "ai", "did", "ai-literate-specialist", "Started using ChatGPT at the bookshop"),
    E(2024.37, "writing", "did", "start-paid-newsletter-now", "I began a free newsletter again"),
    E(2024.4, "markets", "did", "prediction-markets", "put 30 dollars on a prediction market"),
    E(2024.45, "markets", "dropped", "prediction-markets", "then lost interest within a month"),
    E(2024.42, "athletics", "did", "coach-others", "I coach my two cousins on the pull-up bar"),
    E(2025.1, "cooking", "did", "x-empanada-stall", "I started selling a tray of twelve to the bookshop staff on Fridays"),
    E(2025.15, "tutoring", "did", "x-english-tutoring", "I also help two neighbours' kids with their English homework"),
    E(2025.7, "conventional", "considered", "conv-masters", "I looked at the cost for a week"),
    E(2025.74, "conventional", "dropped", "conv-masters", "then decided to stay"),
    E(2025.72, "ai", "did", "ai-now-agents-evals", "I am trying to get a few AI scripts to track stock for the shop")
  ];

  const F = (read, lean, confidence, quotes, periods) => ({ read, lean, confidence, quotes, periods: periods || [] });
  const Pd = (from, to, label, lean, read, quotes) => ({ from, to, label, lean, read, quotes });
  const factors = {
    temperament: F("Patient with slow feedback and likes making things alone; gets bored once work turns into numbers for strangers, and drops things that stop feeling like making.", 0.3, "medium",
      ["I like making things alone at night.", "I get bored when it turns into numbers for strangers."]),
    class: F("Modest family money: lives at home, studied at a nearly free public university, and the family leans on the bookshop income. There is little room to lose cash on a bet.", -0.6, "high",
      ["costs almost nothing", "I paid for the physio myself from the bookshop money", "The family needs the bookshop income"],
      [Pd(2016, 2023.3, "modest", -0.5, "Modest but steady: a nearly free university, living at home, a small bookshop wage.", ["costs almost nothing"]),
       Pd(2023.3, 2024.6, "money tight", -0.9, "Dad's hours were cut the month the physio began, and the bookshop money went to the physio and nothing else.", ["Dad's hours at work were cut the same month", "I paid for the physio myself from the bookshop money"]),
       Pd(2024.6, 2027.9, "steadier", -0.6, "Back to modest, with the family leaning on the bookshop income.", ["The family needs the bookshop income"])]),
    culture: F("Family reads a degree and a steady wage as the real thing; creative work gets quiet tolerance rather than reward. The writing doesn't say more than that.", -0.2, "low",
      ["Started business at the public university"]),
    place: F("A mid-size city with little local scene until 2021, then the capital, where there is far more going on. Throughout, the peso is unstable and dollars are hard to get, so paid newsletter tools and US brokers need workarounds.", -0.4, "medium",
      ["a mid-size city where nothing happens unless it happens online", "paid subscriptions don't work from here", "my broker app wouldn't even let me buy US shares then"],
      [Pd(2016, 2021.7, "town", -0.7, "A mid-size city where little happens unless it happens online.", ["a mid-size city where nothing happens unless it happens online"]),
       Pd(2021.7, 2027.9, "moved", -0.2, "The capital: bigger scenes and more work, though the dollar problem stays and rent is higher.", ["We moved from Bahía Blanca to Buenos Aires", "Everything is bigger here"])]),
    language: F("Writes and makes music in both Spanish and English, which opens a wide reach for writing and rap.", 0.5, "high",
      ["half in Spanish and half in English", "It wrote a paragraph in Spanish that was almost fine."]),
    body: F("Fast and trainable in their twenties, with one serious setback: a torn hamstring in 2023 that cost months and money. Mostly recovered.", 0.1, "medium",
      ["Tore my hamstring in a 100 m race", "The hamstring is mostly fine, I jog twice a week."],
      [Pd(2016, 2023.3, "fit", 0.4, "Fast and quick to improve, 12.9 to 11.6 in four years.", ["my first hundred was 12.9. By the end of the month it was 12.4."]),
       Pd(2023.3, 2024.4, "injury", -0.7, "A torn hamstring and four months of nothing, then slow physio.", ["Four months of nothing"]),
       Pd(2024.4, 2027.9, "mostly back", -0.1, "Mostly recovered, jogging rather than sprinting.", ["The hamstring is mostly fine, I jog twice a week."])]),
    network: F("Thin. Family, a cousin, a volunteer coach and a bookshop. No one in music, trading, writing or tech who could open a door.", -0.5, "medium",
      ["The coach is a retired teacher who does it for free.", "with no one to ask"]),
    obligations: F("Lives with parents and a younger sister, helps cover costs when the father's hours were cut, and worries about the mother's stress over money. Can't take a long unpaid stretch.", -0.5, "high",
      ["Dad's hours at work were cut the same month", "she worries about money more than she lets on"],
      [Pd(2016, 2023.3, "at home", -0.3, "Living with parents and a younger sister, with time of their own.", ["I still live at home with my parents and my little sister"]),
       Pd(2023.3, 2027.9, "duties", -0.6, "Helping cover costs after the father's hours were cut, and watching the mother's worry about money.", ["Dad's hours at work were cut the same month", "she worries about money more than she lets on"])]),
    knowledge: F("Noticed bitcoin late in 2017 and GPT-3 in 2020, both only as someone watching. No sign of reading deeply into either until ChatGPT arrived in 2024.", -0.2, "medium",
      ["I was late and broke.", "I read two articles about it and told myself it's a toy"],
      [Pd(2016, 2024.3, "watching", -0.4, "Noticed bitcoin and GPT-3 only as someone watching, and wrote both off.", ["I was late and broke.", "I read two articles about it and told myself it's a toy"]),
       Pd(2024.3, 2027.9, "ChatGPT", 0.1, "Using ChatGPT daily at the bookshop and trying scripts of their own.", ["Started using ChatGPT at the bookshop"])]),
    persistence: F("Keeps at the things they enjoy for years (sprinting, calisthenics, beats) and lets go of things that bring no feedback or income, such as the newsletter after a year.", 0.5, "medium",
      ["I still do it because I like building them, not because of the plays.", "I got tired of writing for forty people."])
  };

  const values = {
    money: 0.55, freedom: 0.7, craft: 0.85, standing: 0.25, health: 0.5, people: 0.6, confidence: "medium",
    quotes: ["I don't know whether I want more money, more time, or just to be good at one thing.", "I still do it because I like building them, not because of the plays.", "I like making things alone at night."]
  };

  const unknown = [
    "How much money the family actually has to fall back on if a bet goes badly, and whether anyone could catch you.",
    "Whether you would move again, or abroad, for the right path.",
    "What a good year would look like to you: income, time, or work you are proud of.",
    "What the people around you say when you pick work that is not a steady job.",
    "Why you stopped the first newsletter: money, tiredness, or no one reading."
  ];


  const T = (name, level, confidence, read, quotes) => ({ name, level, confidence, read, quotes });
  const sheet = {
    archetype: "quiet maker, short on slack",
    traits: [
      T("conscientiousness", 0.7, "medium", "Shows up for the things they like (club, bar, beats) and keeps a job, exams and a degree going alongside.", ["I coach my two cousins on the pull-up bar on Saturdays", "Graduated."]),
      T("risk appetite", 0.25, "medium", "Bets small and keeps the rest: 40 dollars kept, 30 dollars tried once, a small monthly index buy.", ["I had about 40 dollars saved and kept it.", "put 30 dollars on a prediction market"]),
      T("openness", 0.7, "medium", "Tries many forms (rap, film reviews, beats, sprinting, calisthenics, AI scripts) and notices new things, if late.", ["I made beats on a free program", "Started using ChatGPT at the bookshop"]),
      T("extraversion", 0.35, "low", "Prefers working alone at night; the crowd-facing work (filming, writing for strangers) wears on them.", ["I like making things alone at night.", "It feels odd to film instead of train."]),
      T("agreeableness", 0.6, "low", "Carries family needs without complaint and coaches cousins for nothing. Little else to go on.", ["I paid for the physio myself from the bookshop money"]),
      T("steadiness under pressure", 0.55, "low", "Absorbed an injury and a cut in the father's hours without quitting everything, but the writing shows little else.", ["did not buy anything else"]),
      T("patience with slow feedback", 0.75, "medium", "Stays with things for years with little reward, such as beats, sprinting and a forty-reader newsletter for a year.", ["I still do it because I like building them, not because of the plays.", "A year of it"]),
      T("need for novelty", 0.55, "low", "Moves across fields but returns to the same few; can't tell more from the writing.", []),
      T("tolerance for obscurity", 0.5, "medium", "Put up with small audiences for a long time, then wrote that forty readers wore them out.", ["I got tired of writing for forty people."]),
      T("competitiveness", 0.45, "low", "Times and records matter some (12.9 to 11.6), but nothing about beating others.", ["11.6 that day, the best I had run"]),
      T("physical durability", 0.45, "medium", "Trains hard and fast, but a torn hamstring cost four months and money; mostly recovered.", ["Four months of nothing", "The hamstring is mostly fine, I jog twice a week."])
    ],
    suits: [
      { domain: "music", fit: 0.72, why: "Beats and tracks reward patience with slow feedback, working alone, and two languages, all of which show up; small money needed and a bedroom is enough." },
      { domain: "athletics", fit: 0.66, why: "Sprinting and calisthenics reward daily discipline and staying unhurt; your writing shows the discipline, and the one injury shows the body's limit." },
      { domain: "writing", fit: 0.6, why: "Writing rewards patience with obscurity and a voice in two languages; you have both, but you tired of forty readers and paid tiers don't work from where you live." },
      { domain: "ai", fit: 0.5, why: "Applied AI rewards curiosity and steady tinkering, which you show at the bookshop; it also rewards being early and having people to ask, and you have neither." },
      { domain: "conventional", fit: 0.55, why: "Degrees and steady jobs reward conscientiousness and low risk, which you have, but they don't feed the part of you that likes making things alone." },
      { domain: "markets", fit: 0.3, why: "Trading rewards risk appetite, capital and attention to numbers; you bet small, have little to lose, and wrote that numbers for strangers bore you." },
      { domain: "crypto", fit: 0.25, why: "Crypto rewards speed, nerve and early contacts; you noticed it late, with almost no money, and a cousin's loss put you off." }
    ]
  };

  const P = (id, open, cost, odds, worth, walked, why, leans) => [id, { open, cost, odds, worth, walked, why, leans }];
  const paths = Object.fromEntries([
    // AI
    P("ai-self-study-dl", 0.72, 0.3, 0.3, 0.5, "no", "Free courses need only a laptop and English, and you have both. Your notes show interest in 2020 but no hours put in, and you wrote that math stopped at school algebra.", ["knowledge", "language", "persistence"]),
    P("ai-masters", 0.22, 0.82, 0.25, 0.4, "no", "A foreign master's means debt on a family whose income is already stretched, and you weighed one in 2025 and chose to stay. It is not shut, but it is costly for you in a way it is not for most applicants.", ["class", "obligations", "place"]),
    P("ai-join-early-lab", 0.1, 0.55, 0.12, 0.4, "no", "No ML degree, no one you know in the field, and no labs in your city. By the time you noticed GPT-3 the early window was already closing.", ["network", "place", "knowledge"]),
    P("ai-build-on-gpt-api", 0.5, 0.4, 0.28, 0.55, "partly", "You wrote GPT-3 off as a toy in 2020, but from 2024 you used ChatGPT daily at the bookshop, a smaller version of this. API fees are charged in dollars, which weigh more in your pesos.", ["knowledge", "place", "class"]),
    P("ai-literate-specialist", 0.78, 0.22, 0.58, 0.72, "partly", "The bookshop and your writing give you a field of your own, and you began in 2024 with a Spanish newsletter on how local shops use AI. It uses what you already have: the job, two languages, evenings.", ["language", "knowledge", "persistence"]),
    P("ai-buy-nvda", 0.3, 0.45, 0.3, 0.25, "no", "Buying US shares needs a broker that accepts your money and dollars you rarely have. You never wrote about wanting single stocks, only a small monthly index buy.", ["place", "class", "temperament"]),
    P("ai-native-company", 0.3, 0.7, 0.18, 0.45, "no", "No savings, no team, and a household that depends on your wage make a company a heavy bet for you. A very small service for local shops is the only version in reach.", ["class", "obligations", "network"]),
    P("ai-now-agents-evals", 0.62, 0.28, 0.45, 0.66, "partly", "You are already writing scripts for the shop's stock and have no one to ask, which is slow but real practice. It fits your job, your evenings and what you like doing alone.", ["temperament", "knowledge", "network"]),
    P("ai-now-valuation-exposure", 0.35, 0.4, 0.3, 0.15, "no", "You hold a small index fund and wrote nothing about spare cash to decide with, so this is mostly not your question yet.", ["class", "place"]),
    // Crypto
    P("crypto-hold-btc-2016", 0.42, 0.3, 0.35, 0.4, "no", "You saw bitcoin in November 2017, after most of the first run, with about 40 dollars saved and a cousin who had just lost money. It was reachable, but late and with almost nothing to put in.", ["knowledge", "class", "network"]),
    P("crypto-ico-2017", 0.3, 0.6, 0.1, 0.1, "no", "Your cousin lost most of what he put in, and you had almost nothing to risk. You also wrote about being broke, not about trusting any project.", ["network", "class", "temperament"]),
    P("crypto-defi-farming-2020", 0.3, 0.55, 0.15, 0.2, "no", "It needed capital and comfort with wallets, and your notes show neither. Lockdown at home with little cash made it a poor fit.", ["class", "knowledge"]),
    P("crypto-nft-2021", 0.4, 0.35, 0.15, 0.2, "no", "Cheap to try from your room, but you wrote nothing about wanting it and the work felt like numbers for strangers, which you said bores you.", ["temperament", "knowledge"]),
    P("crypto-work-industry", 0.5, 0.35, 0.38, 0.4, "no", "Where you live, with a weak peso and dollars hard to reach, stablecoin and remote crypto work is a real door, and you read and write in two languages. You wrote nothing about wanting to work in it.", ["place", "language", "temperament"]),
    P("crypto-post-ftx-btc-etf", 0.62, 0.28, 0.4, 0.4, "no", "A phone app and small amounts make this reachable now, and your worry about the dollar rate gives it a reason. You did not buy, and your writing shows a preference for slow, boring savings.", ["place", "temperament", "class"]),
    P("crypto-memecoins-2024", 0.5, 0.5, 0.08, 0.08, "no", "Open to anyone with a phone, but it pays speed and nerve. Your notes show patience, small bets and a quick loss of interest when something turns into numbers.", ["temperament", "class"]),
    P("crypto-now-drawdown-or-stablecoins", 0.55, 0.28, 0.4, 0.42, "no", "Stablecoin payments work is close to your everyday problem of getting dollars. There is no sign yet that you have looked at it.", ["place", "knowledge", "language"]),
    // Conventional
    P("conv-bachelors-2016-2020", 0.82, 0.38, 0.68, 0.55, "yes", "You enrolled in 2018 at a nearly free public university ten minutes away, living at home with a part-time job. It was the cheapest door open to you, and your family counted it as a real job.", ["class", "culture", "place"]),
    P("conv-bachelors-business-humanities", 0.82, 0.3, 0.6, 0.5, "yes", "You chose business, which fits your family's idea of a safe job but not your own interest in making things. It did not cost you much.", ["culture", "class", "temperament"]),
    P("conv-cs-degree", 0.5, 0.45, 0.4, 0.45, "no", "A computing course existed at your university, and you chose business as nearer and shorter. Entry jobs for graduates thinned after 2023, so the payoff you skipped is smaller than it looked.", ["knowledge", "culture", "class"]),
    P("conv-masters", 0.28, 0.72, 0.4, 0.4, "no", "The cost of a master's abroad against a household living on the bookshop income closed most of it for you. You looked at it for a week in 2025 and stayed.", ["class", "obligations", "place"]),
    P("conv-trades-apprenticeship", 0.55, 0.3, 0.45, 0.35, "no", "Reachable through local work, but you wrote nothing about wanting it, and your hamstring injury shows the body cost is real.", ["body", "culture", "network"]),
    P("conv-public-sector", 0.58, 0.25, 0.55, 0.3, "no", "Your family values steady pay, and a public job would suit that. You wrote that you want your evenings for making things, and wages there lag a weak peso.", ["culture", "temperament", "place"]),
    P("conv-nursing-healthcare", 0.45, 0.5, 0.45, 0.35, "no", "A licensed degree is slow and costly for a family with little slack, and nothing in your notes points toward care work.", ["class", "temperament", "obligations"]),
    P("conv-coding-bootcamp", 0.35, 0.58, 0.28, 0.3, "no", "Bootcamps are priced in dollars, which is heavy in pesos, and the boom was over by the time you had a free year. You did not write about wanting an office job in code.", ["class", "place", "temperament"]),
    P("conv-stay-in-school-covid", 0.72, 0.15, 0.7, 0.45, "yes", "You were already enrolled and living at home when lockdown hit, so staying cost nothing extra. Few paths were cheaper in 2020.", ["class", "place"]),
    // Writing
    P("leave-staff-for-substack-2020", 0.08, 0.8, 0.1, 0.25, "no", "You had no staff job, no large following and no savings to leave on. This path assumed all three.", ["class", "network"]),
    P("start-paid-newsletter-now", 0.38, 0.35, 0.3, 0.45, "partly", "You wrote a free Spanish newsletter in 2018 and again in 2024, and stopped the first because paid tiers don't work from your country without a US company. You like the writing but tire of forty readers.", ["place", "persistence", "language"]),
    P("osint-skills-2017-22", 0.6, 0.15, 0.3, 0.35, "no", "Free to learn from home, but your notes show no interest in investigation and you get bored when work becomes numbers for strangers.", ["temperament", "knowledge"]),
    P("join-visual-investigations-desk", 0.12, 0.5, 0.12, 0.4, "no", "These desks sit in big newsrooms abroad, and you know no one in the trade. The writing doesn't mention wanting this.", ["network", "place", "knowledge"]),
    P("stay-staff-reporter", 0.25, 0.5, 0.2, 0.3, "no", "Staff newsroom jobs were shrinking, and your city offers few. Your family would find it a respectable job, but it pays poorly in pesos.", ["place", "culture", "class"]),
    P("booktok-fiction-2020-23", 0.62, 0.2, 0.2, 0.35, "no", "You watched teenagers buy romance at the bookshop because of TikTok and thought about writing one. It costs only evenings and you have a Spanish and English voice, but you did not start.", ["knowledge", "language", "persistence"]),
    P("ai-assisted-content-for-pay", 0.72, 0.2, 0.15, 0.18, "no", "Easy to start from your room, but the money is thin and falls fast. Your notes say you prefer making things yourself.", ["temperament", "class"]),
    // Music
    P("b-soundcloud", 0.82, 0.18, 0.28, 0.55, "yes", "You uploaded a tape from your closet in 2016, half in Spanish and half in English. It cost nothing, and you let it sit when exams came.", ["language", "persistence", "class"]),
    P("b-tiktok-native", 0.72, 0.2, 0.18, 0.25, "partly", "You tried a few thirty-second songs in lockdown and wrote that you don't like them. It is open to you, but it asks for something you don't enjoy.", ["temperament", "persistence"]),
    P("b-phonk", 0.78, 0.18, 0.3, 0.55, "yes", "You made two tracks in 2022 and still make them for the pleasure of building them. The evenings are cheap, and it fits how you like to work alone.", ["temperament", "persistence", "class"]),
    P("b-montagem", 0.65, 0.2, 0.2, 0.3, "no", "Beats are cheap from a bedroom, and you have the Spanish-speaking ear for it, but you wrote nothing about this scene.", ["language", "knowledge"]),
    P("b-indie-release", 0.82, 0.18, 0.28, 0.5, "yes", "You put two tracks out through a distributor for a few dollars, about two thousand plays. It costs little and fits how little you can risk.", ["class", "persistence"]),
    P("b-rage", 0.5, 0.25, 0.18, 0.25, "no", "Open to anyone with a laptop, but the scene works on online crowds and contacts you don't have, and you wrote nothing about wanting it.", ["network", "temperament"]),
    P("b-ai", 0.7, 0.2, 0.15, 0.2, "no", "Cheap and easy to try, but you wrote that you like building the sounds yourself, so the work would not give you what you value.", ["temperament", "knowledge"]),
    // Markets
    P("index-dca", 0.5, 0.2, 0.68, 0.62, "partly", "You started a small monthly buy in 2021 through a local app. It fits a household with little slack, but a weak peso and limited US access make it uneven, and it is a small sum.", ["class", "place", "temperament"]),
    P("meme-jan-2021", 0.18, 0.4, 0.08, 0.08, "no", "You watched it all week and your broker would not let you buy US shares. Even if it had, you had almost nothing to put in.", ["place", "class"]),
    P("day-trading", 0.28, 0.65, 0.08, 0.12, "no", "It needs capital you don't have and a taste for fast numbers you said bores you, and the family could not absorb losses.", ["class", "temperament", "obligations"]),
    P("retail-options", 0.15, 0.6, 0.08, 0.08, "no", "Options need a US-style account and money you can lose. Neither fits your savings or your place.", ["place", "class"]),
    P("crypto-hold", 0.52, 0.28, 0.4, 0.4, "no", "Holding bitcoin was reachable from a phone, and your worry about the dollar rate gives it a reason. You noticed it late and with little cash, and you did not buy.", ["knowledge", "class", "place"]),
    P("prediction-markets", 0.42, 0.3, 0.12, 0.1, "partly", "You put 30 dollars into one in 2024 and lost interest within a month. It was cheap to try, but it asks for numbers-for-strangers attention you said you lack.", ["temperament", "persistence"]),
    P("ai-stocks", 0.3, 0.45, 0.3, 0.25, "no", "You would need dollar access and savings you don't have, and you wrote nothing about picking stocks.", ["place", "class"]),
    P("prop-firm", 0.35, 0.6, 0.08, 0.08, "no", "Challenge fees are charged in dollars and the odds are poor. With little to lose, a fee is a big cost for you.", ["class", "place"]),
    // Athletics
    P("adult-club", 0.82, 0.18, 0.7, 0.7, "yes", "You joined the university club in 2019 with a free volunteer coach, close to home and cheap. It fits your habit of keeping at things you enjoy.", ["class", "persistence", "body"]),
    P("masters-sprints", 0.12, 0.15, 0.4, 0.25, "no", "Masters sprinting starts around 35, so you are years early and it is mostly not yet yours. It could be a late door.", ["body"]),
    P("target-100m", 0.78, 0.3, 0.55, 0.65, "yes", "You went from 12.9 to 11.6 in four years of club training, until the 2023 hamstring tear. It cost mainly time and a body injury you then paid to repair yourself.", ["body", "persistence", "class"]),
    P("calisthenics-skills", 0.88, 0.14, 0.6, 0.62, "yes", "A balcony and a park bar are all it needs, and you got a muscle-up in 2020. It suits how you like to make something alone.", ["temperament", "persistence", "class"]),
    P("calisthenics-creator", 0.48, 0.3, 0.12, 0.28, "partly", "You posted clips in lockdown and reached about eight hundred people, then wrote that filming felt odd compared with training. The audience depends on contacts and time you don't have.", ["temperament", "network", "persistence"]),
    P("coach-others", 0.55, 0.2, 0.35, 0.45, "partly", "You coach two cousins on Saturdays with no pay or title. It costs little and fits your wish to be good at one thing, but it is not yet a way to earn.", ["network", "persistence", "culture"]),
    P("ncaa-walkon", 0.05, 0.6, 0.05, 0.1, "no", "A US college route needs a US visa, test scores and fees, and a path for older athletes that mostly does not exist from where you live.", ["place", "class", "body"]),
    // Crossings
    P("x-ico-whitepaper-writing-2017", 0.35, 0.4, 0.1, 0.1, "no", "Writing for token projects needed contacts and trust in them, and your cousin had just lost money to one. You wrote nothing about wanting it.", ["network", "knowledge"]),
    P("x-sports-betting-content-2018", 0.3, 0.4, 0.15, 0.2, "no", "The market was US-centred and legal where you aren't. You wrote no interest in betting.", ["place", "temperament"]),
    P("x-finance-youtube-2019", 0.4, 0.3, 0.12, 0.2, "no", "It is open to anyone with a phone, but you wrote that you tire of writing for forty readers, and you had little money or expertise to talk about.", ["persistence", "knowledge", "class"]),
    P("x-crypto-journalism-2021", 0.4, 0.35, 0.18, 0.3, "no", "Your two languages helped, but you came to crypto late and with no contacts. The outlets also paid in tokens.", ["network", "language", "knowledge"]),
    P("x-music-nft-drop-2021", 0.4, 0.28, 0.08, 0.12, "no", "Cheap to try with your beats, but you wrote that you found the scene hollow and had no audience to sell to.", ["network", "temperament"]),
    P("x-move-to-earn-2022", 0.45, 0.2, 0.05, 0.05, "no", "It needed money up front for shoes and the earnings faded fast. It did not fit a household with little slack.", ["class"]),
    P("x-paid-finance-newsletter", 0.3, 0.4, 0.25, 0.3, "no", "Paid tiers don't work from your country, and you have little to say on finance beyond a small index fund.", ["place", "knowledge"]),
    P("x-music-journalism-after-pitchfork", 0.6, 0.2, 0.3, 0.5, "no", "You wrote about your city's bands in Spanish in 2018 and liked it, and there is room now. It pays little, but you have the voice and the languages.", ["language", "persistence", "knowledge"]),
    P("x-ai-music-startup-2023", 0.1, 0.6, 0.1, 0.25, "no", "Startups need a team, funding and a base in a hub. You have none of those and little money to risk.", ["network", "class", "place"]),
    P("x-ai-assisted-tracks-2024", 0.65, 0.2, 0.15, 0.18, "no", "It is easy to start, but you like building sounds yourself, so the work would not give you what you value.", ["temperament"]),
    P("x-music-for-fitness-content-2019", 0.7, 0.15, 0.3, 0.5, "partly", "You made beats and trained at the same time, and put clips online. The two interests share one bedroom, and it costs almost nothing.", ["persistence", "class", "temperament"]),
    P("x-calisthenics-content-2017", 0.5, 0.28, 0.18, 0.32, "partly", "You started posting clips in lockdown, not in 2017, and the audience stayed around eight hundred. It is a crowded channel for someone without time or contacts.", ["network", "persistence"]),
    P("x-prediction-market-analysis-2024", 0.4, 0.25, 0.18, 0.22, "no", "You tried a market briefly and lost interest. Writing about them needs an audience and numbers-for-strangers attention you said you lack.", ["temperament", "network"]),
    P("x-ai-tools-for-traders-2023", 0.3, 0.3, 0.1, 0.1, "no", "You have little trading experience or money and a dislike of numbers for strangers, so the field gives you little to build on.", ["knowledge", "temperament"])
  ]);


  // ---- places, extra fields and paths, local reads, regret, first months (all hand-written for this made-up person)
  const places = [
    { from: 2016, to: 2021.7, where: "Bahía Blanca, Argentina", kind: "mid-size city", confidence: "medium",
      quotes: ["a mid-size city where nothing happens unless it happens online", "We moved from Bahía Blanca to Buenos Aires"] },
    { from: 2021.7, to: 2027.9, where: "Buenos Aires, Argentina", kind: "big city", confidence: "high",
      quotes: ["We moved from Bahía Blanca to Buenos Aires", "Everything is bigger here"] }
  ];
  const extraFields = [
    { id: "cooking", name: "Cooking", quotes: ["On Sundays I cook for the whole family", "people tell me straight away if it's good"] },
    { id: "tutoring", name: "Tutoring kids", quotes: ["I also help two neighbours' kids with their English homework twice a week for a little money"] }
  ];
  const extraPaths = [
    { id: "x-empanada-stall", title: "Sell home-cooked food to people you know", field: "cooking", open: [2025.1, 2027.9], kind: "did", quotes: ["I started selling a tray of twelve to the bookshop staff on Fridays"] },
    { id: "x-english-tutoring", title: "Tutor school kids in English", field: "tutoring", open: [2024.9, 2027.9], kind: "did", quotes: ["I also help two neighbours' kids with their English homework twice a week for a little money"] }
  ];
  const AT = Date.UTC(2026, 11, 1);
  const R = (who, cost, evidenceThen, baseRate, low, typical, high, takes, leaves, forWhom, confidence) => ({
    who, cost, evidenceThen, baseRate, outcomes: { low, typical, high }, takes, leaves, for: forWhom, sources: [], confidence: confidence || "low", at: AT
  });
  const extra = {
    "x-empanada-stall": R("Anyone who cooks well and already has a small group of regular buyers, such as colleagues, neighbours or a sports club.",
      "A few hours of cooking on a weekend, ingredients up front, and in many cities a permit or a food-handling certificate once it grows past friends.",
      "Selling homemade food through messaging groups and workplace orders has been common in Buenos Aires since the 2020 lockdown, when many people turned to it for extra income.",
      "unknown. Most such sellers stay small and part-time; few turn it into a full income or a licensed business.",
      "A little pocket money for a few months, then it fades when the cook gets busy or tired.",
      "A steady few trays a week that covers one expense, such as the bus fare or phone bill.",
      "A small licensed kitchen or a stall with a regular spot, which takes a permit, money for equipment and most weekends.",
      { hoursWeek: [4, 8], years: [0.5, 2], money: [30, 400], body: 1, ties: 1, reversible: 3, forgoes: "Weekend time and rest." },
      "A small steady customer list, and proof that strangers will pay for what you make.",
      "At its best it pays for itself and gives quick, honest feedback from people who eat the food. Not worth it if it uses the only free time you have for making things alone.", "low"),
    "x-english-tutoring": R("Anyone with a solid level of English and patience with kids, in a place where families pay for extra English.",
      "A few hours a week, a quiet table, and nothing else at the start; higher rates ask for a certificate or a track record.",
      "Private English lessons have been in steady demand in Argentina for years, and parents pay for exam help; no figures were gathered for this example.",
      "unknown. Informal tutors rarely keep records; most stay small and rely on word of mouth.",
      "A couple of students who stop when the school year ends.",
      "Two to six regular students and a small, steady extra income.",
      "A tutoring practice that fills a diary, with a certificate and a group of families who refer others.",
      { hoursWeek: [3, 8], years: [0.5, 5], money: [0, 200], body: 0, ties: 1, reversible: 3, forgoes: "A few afternoons or evenings." },
      "References, a feel for teaching, and a skill that carries into coaching and other work with people.",
      "At its best it is easy to start, pays in time-for-money, and uses what you already have. Less suited to someone who wants to be alone to make things.", "low")
  };
  const sibs = {
    "x-cook-for-caterer": Object.assign({ sib: true, title: "Cook part-time for a local caterer or small kitchen", field: "cooking", open: [2024.5, 2027.9] },
      R("People who already cook well and can take weekend or evening shifts.",
        "Weekend and evening shifts, long standing hours, and a modest hourly wage.",
        "Small caterers and shared kitchens in the capital often hire extra hands for events, paid by the shift; no figures were gathered for this example.",
        "unknown.",
        "Occasional shifts at a low wage.", "A few shifts a month that cover a bill.", "A steady kitchen job with a path to running a station.",
        { hoursWeek: [8, 20], years: [0.5, 3], money: [0, 50], body: 2, ties: 1, reversible: 3, forgoes: "Weekends and evenings, mostly spent on your feet." },
        "Kitchen skills, a few paid references, and a sense of whether you want this as work.",
        "Pays a little and teaches fast. Costs the evenings you use for making things.", "low")),
    "x-teach-online": Object.assign({ sib: true, title: "Teach English or Spanish online to adults abroad", field: "tutoring", open: [2021, 2027.9] },
      R("People with a laptop, a decent connection and a clear accent in a language others are learning.",
        "A few hours a week of lessons, a quiet corner and a payments account that accepts dollars.",
        "Online tutoring platforms have paid tutors in dollars to teach from anywhere since the early 2020s; rates vary widely and fees are taken from each lesson.",
        "unknown. Most new tutors on platforms get few students at first.",
        "A profile that gets almost no bookings.", "A handful of regular students and a small dollar income.", "A full diary at a good hourly rate.",
        { hoursWeek: [4, 15], years: [0.5, 4], money: [0, 100], body: 0, ties: 0, reversible: 3, forgoes: "Evenings, and the time to build a profile." },
        "A skill you can sell from any city and dollar income reachable from a laptop.",
        "At its best it turns two languages and a bedroom into dollars; less suited to the quiet, make-it-alone evenings you prize.", "low"))
  };
  Object.keys(sibs).forEach(id => { extra[id] = sibs[id]; });

  // local reads, per place and field: scene, market, reach, access (0..1), then what that means
  const SUB = "https://support.substack.com/hc/en-us/articles/360041314672-Are-there-any-countries-or-geographies-where-payments-aren-t-supported-on-Substack";
  const LF = (years, scene, market, reach, access, read, events, sources, confidence) => ({ years, scene, market, reach, access, read, events: events || [], sources: sources || [], confidence: confidence || "low" });
  const local = {
    "bahia-blanca-argentina": { where: "Bahía Blanca, Argentina", from: 2016, to: 2021.7, spans: [[2016, 2021.7]], fields: {
      music: LF([2016, 2021.7], 0.3, 0.15, 0.85, 0.7, "A few bars and a small rap and trap crowd, and almost nobody paying an unknown act. The local market was shut, but the global scene was open: streaming and a laptop reached Spanish-speaking listeners anywhere.", [{ t: 2020.2, text: "Lockdown starts in March 2020: venues close and online becomes the only stage." }], [], "medium"),
      writing: LF([2016, 2021.7], 0.25, 0.1, 0.8, 0.35, "No local outlet paid freelancers, and the city paper was small. Free publishing reached Spanish readers anywhere, but paid newsletter payouts did not work from Argentina without a US company.", [], [SUB], "medium"),
      markets: LF([2016, 2021.7], 0.1, 0.05, 0.5, 0.15, "Hardly anyone traded locally, and currency controls limited who could buy dollars or foreign shares. Global brokers were mostly out of reach for a person with pesos.", [{ t: 2019.7, text: "Currency controls restart in September 2019, limiting dollar purchases." }, { t: 2020.8, text: "The gap between the official and the parallel dollar rate widens past 100%." }], [], "low"),
      athletics: LF([2016, 2021.7], 0.45, 0.1, 0.3, 0.6, "A university club and cheap public tracks gave a real local scene for sprinting, and park bars for calisthenics. Nobody paid for either locally, and a global audience was reachable only through video.", [], [], "low"),
      ai: LF([2016, 2021.7], 0.1, 0.15, 0.85, 0.8, "No local AI community to speak of; courses and tools were online, mostly in English and free. Anything priced in dollars weighed heavily in pesos.", [], [], "low"),
      crypto: LF([2016, 2021.7], 0.2, 0.2, 0.6, 0.35, "Local interest rose with the dollar gap, and people held crypto informally as a dollar substitute. Exchanges worked but rules and fees changed often, and cards in dollars were hard to get.", [], [], "low"),
      conventional: LF([2016, 2021.7], 0.7, 0.5, 0.2, 0.8, "A free public university ten minutes away and a regional job market. A degree was the safe route, and wages lagged prices.", [], [], "medium")
    } },
    "buenos-aires-argentina": { where: "Buenos Aires, Argentina", from: 2021.7, to: 2027.9, spans: [[2021.7, 2027.9]], fields: {
      music: LF([2021.7, 2027.9], 0.8, 0.45, 0.9, 0.9, "A deep scene: rap, trap and freestyle events nearly every week and producers who share rooms. The local market still pays little to unknown acts, but contacts are a bus ride away and the global reach is as wide as before.", [{ t: 2022.5, text: "A Buenos Aires studio session, BZRP Music Session #52, becomes a global hit." }], [], "medium"),
      writing: LF([2021.7, 2027.9], 0.65, 0.4, 0.85, 0.4, "Magazines, newsletters and small publishers exist, and freelance pay is low but real. Paid newsletter payouts are still awkward from Argentina.", [], [SUB], "low"),
      markets: LF([2021.7, 2027.9], 0.35, 0.15, 0.6, 0.3, "More people trade, and local certificates let you hold foreign shares in pesos, with limits. Global brokers are still hard to fund from here.", [{ t: 2025.3, text: "Limits on individuals buying dollars are lifted in April 2025." }], [], "low"),
      athletics: LF([2021.7, 2027.9], 0.6, 0.15, 0.35, 0.7, "More clubs and a sprint track in the city, and coaches who charge. Still no local pay for amateur sprinting.", [], [], "low"),
      ai: LF([2021.7, 2027.9], 0.55, 0.35, 0.9, 0.85, "Meetups, firms and a few startups, and a first local market for people who can use AI tools at work. Global reach is wide, and tool fees in dollars still weigh heavily.", [], [], "low"),
      crypto: LF([2021.7, 2027.9], 0.6, 0.45, 0.7, 0.5, "A large local crypto crowd, and many people paid in dollars through stablecoins; remote crypto work is common.", [], [], "low"),
      conventional: LF([2021.7, 2027.9], 0.8, 0.5, 0.3, 0.85, "Large universities and many employers, with more jobs overall; entry roles for graduates thinned after 2023, and rents are high.", [], [], "medium"),
      cooking: LF([2023, 2027.9], 0.7, 0.45, 0.15, 0.7, "A culture of stalls, delivery apps and office food orders. Neighbours and colleagues pay small sums for home-cooked food, and growing past that needs a permit.", [], [], "low"),
      tutoring: LF([2023, 2027.9], 0.7, 0.55, 0.7, 0.8, "English is in steady demand and private lessons pay well compared with a shop wage. Online platforms add reach beyond the city, paid in dollars.", [], [], "low")
    } }
  };

  // regret for every skipped path: the person's own values decide. [kind, one plain sentence]
  const RG = {
    "ai-self-study-dl": ["real", "Free, in both your languages, and you noticed GPT-3 in 2020; the thing in the way was a belief that you were bad at math, not money or place."],
    "x-music-journalism-after-pitchfork": ["real", "You already wrote about your city's bands in 2018 and liked it, it costs evenings only, and nothing but the habit of stopping stood in the way."],
    "x-teach-online": ["real", "Your two languages, a laptop and a few evenings were enough, and you already tutor two neighbours' kids; the online version reaches dollar buyers."],
    "ai-masters": ["felt", "A foreign master's would have cost the income your family relies on, so most of the loss is the picture of the other life."],
    "crypto-hold-btc-2016": ["felt", "You saw bitcoin after the first run with 40 dollars and a cousin who had just lost; the number you picture is the high tail, not a likely outcome for you."],
    "crypto-work-industry": ["felt", "It looks like a door because of the dollar rate, but you wrote nothing about wanting the work, and it would take the numbers you tire of."],
    "conv-cs-degree": ["felt", "You chose the nearer, cheaper business degree, and entry jobs for computing graduates thinned after 2023, so the payoff you skipped is smaller than it looked."],
    "conv-masters": ["felt", "You weighed it for a week in 2025 and the debt would have landed on a family that needs your wage."],
    "booktok-fiction-2020-23": ["felt", "A breakout romance novel is the high tail; the likely result was a few readers, and you tired of writing for forty."],
    "meme-jan-2021": ["felt", "You watched it all week with no way to buy and almost nothing to put in; the huge number you picture was never within your reach."],
    "x-cook-for-caterer": ["felt", "A kitchen shift would have eaten the evenings you use for making things alone, and it pays little."]
  };
  const none = ["ai-join-early-lab", "ai-buy-nvda", "ai-native-company", "ai-now-valuation-exposure", "crypto-ico-2017", "crypto-defi-farming-2020", "crypto-nft-2021", "crypto-post-ftx-btc-etf", "crypto-memecoins-2024", "crypto-now-drawdown-or-stablecoins", "conv-trades-apprenticeship", "conv-public-sector", "conv-nursing-healthcare", "conv-coding-bootcamp", "leave-staff-for-substack-2020", "osint-skills-2017-22", "join-visual-investigations-desk", "stay-staff-reporter", "ai-assisted-content-for-pay", "b-montagem", "b-rage", "b-ai", "day-trading", "retail-options", "crypto-hold", "ai-stocks", "prop-firm", "masters-sprints", "ncaa-walkon", "x-ico-whitepaper-writing-2017", "x-sports-betting-content-2018", "x-finance-youtube-2019", "x-crypto-journalism-2021", "x-music-nft-drop-2021", "x-move-to-earn-2022", "x-paid-finance-newsletter", "x-ai-music-startup-2023", "x-ai-assisted-tracks-2024", "x-prediction-market-analysis-2024", "x-ai-tools-for-traders-2023"];

  // what the first month would look like, for paths whose window reaches now (described, not urged)
  const FM = {
    "ai-self-study-dl": "About five evenings a week on one free course in Spanish or English, one notebook of exercises, and no money spent.",
    "ai-masters": "A month of reading programme pages and fees, with the same bookshop shifts and nothing yet changed.",
    "ai-build-on-gpt-api": "A few evenings wiring the shop's stock sheet to an API, with a small dollar bill at the end of the month.",
    "ai-literate-specialist": "Writing up how the bookshop uses AI for one article a week, and asking two other shops what they do.",
    "ai-buy-nvda": "A broker account that accepts pesos, a first small purchase of a foreign share through a local certificate, and watching it.",
    "ai-native-company": "Writing down one small service a shop might pay for and asking three shop owners, while keeping the bookshop wage.",
    "ai-now-agents-evals": "Two or three evenings a week on the stock-tracking scripts, plus one small test of whether each one gets it right.",
    "ai-now-valuation-exposure": "Reading how much of the index fund is in a few AI firms, and deciding nothing.",
    "crypto-work-industry": "A few applications to remote stablecoin or support roles, and a pile of reading about how those firms pay.",
    "crypto-post-ftx-btc-etf": "A small monthly buy through a local exchange, sitting beside the index fund.",
    "crypto-now-drawdown-or-stablecoins": "Learning how a stablecoin wallet works with a small sum, and watching what it costs to move it.",
    "conv-bachelors-business-humanities": "The degree is behind you, so a month would be the bookshop job and nothing new to enrol in.",
    "conv-cs-degree": "Reading syllabi and open entry dates, and asking two graduates what entry jobs look like now.",
    "conv-masters": "Collecting scholarship pages and fee tables, and sitting with the family numbers again.",
    "conv-trades-apprenticeship": "Visiting one workshop and asking what a first-year apprentice does and is paid.",
    "conv-public-sector": "Reading exam calendars and the pay scale for one entry grade, with evenings still free.",
    "conv-nursing-healthcare": "Reading course lists and the cost of the first year, and asking one nurse about shifts.",
    "start-paid-newsletter-now": "One free issue a week in Spanish on small shops and AI, and a look at how a payment link might work from Argentina.",
    "join-visual-investigations-desk": "Building one small dated visual piece from public data, to show someone later.",
    "ai-assisted-content-for-pay": "Trying a few paid writing gigs from a marketplace, at a low rate per piece.",
    "b-indie-release": "Finishing one track and putting it out for a few dollars, with the usual couple of hundred plays.",
    "b-montagem": "A few evenings making short, fast tracks in that style, shared with a small group.",
    "b-rage": "Trying the sound in the same bedroom setup, and posting snippets to see who answers.",
    "b-ai": "A few evenings with a generator for sketches, then building the sounds yourself on top.",
    "index-dca": "The small monthly buy goes through again, and nothing else changes.",
    "day-trading": "A paper account for a month, with no money in it.",
    "retail-options": "Reading how options work with no account opened.",
    "crypto-hold": "A small monthly purchase of bitcoin through a local exchange beside the index fund.",
    "prediction-markets": "A look at a market or two, possibly a few dollars again, and probably the same loss of interest.",
    "ai-stocks": "A small purchase of AI-heavy shares through a local certificate, watched for a month.",
    "prop-firm": "Reading the rules and fees of a challenge, with no fee paid.",
    "adult-club": "Back on the track two evenings a week at the pace the hamstring allows, with a free coach.",
    "masters-sprints": "Jogging and mobility work, and a note of the age when masters races start.",
    "target-100m": "Easy running and hamstring work, no timed races, and a look at what a comeback would take.",
    "calisthenics-skills": "The usual Saturday bar sessions at the park, working one skill at a time.",
    "coach-others": "The same Saturdays with the cousins, maybe one more child, and no money changing hands.",
    "x-sports-betting-content-2018": "Reading what a betting-content site pays, and passing.",
    "x-paid-finance-newsletter": "Writing one issue on how an index fund works for a small saver, free to read.",
    "x-music-journalism-after-pitchfork": "Writing four short pieces in Spanish about bands in Buenos Aires, pitched to two small outlets.",
    "x-ai-music-startup-2023": "Writing the idea down on one page and showing it to nobody.",
    "x-ai-assisted-tracks-2024": "A few sketches with a generator, then rebuilding them by hand.",
    "x-music-for-fitness-content-2019": "A short clip each week of a workout with your own beat under it.",
    "x-calisthenics-content-2017": "One clip a week from the park bar, about the same audience as before.",
    "x-prediction-market-analysis-2024": "A short note on one market, free to read, and a look at who reads it.",
    "x-ai-tools-for-traders-2023": "Reading what such tools do, with no building.",
    "x-empanada-stall": "Two or three more regular buyers in the bookshop and a first look at the permit rules.",
    "x-english-tutoring": "The same two kids twice a week, and perhaps a third whose parents ask.",
    "x-cook-for-caterer": "One trial weekend shift at a small kitchen, to see the pace.",
    "x-teach-online": "A profile on one platform, three trial lessons at a low price, and a check of how dollars reach a peso account."
  };
  // judgements for the extra paths, in the same form as the researched 69
  const extraPaths_judged = [
    P("x-empanada-stall", 0.8, 0.12, 0.45, 0.6, "partly", "You are already selling a tray a week to colleagues, which fits your habit of keeping at small things and costs a weekend. The limit is the permit and the hours you want for making things alone.", ["persistence", "obligations", "class"]),
    P("x-english-tutoring", 0.75, 0.1, 0.5, 0.5, "partly", "You already help two neighbours' kids, in your two languages, for small pay. It uses time you have and teaches you something about coaching.", ["language", "network", "temperament"]),
    P("x-cook-for-caterer", 0.55, 0.3, 0.5, 0.35, "no", "Kitchens hire for weekends and evenings, which are the hours you use for making things alone, and the wage is small.", ["temperament", "obligations"]),
    P("x-teach-online", 0.7, 0.15, 0.45, 0.55, "no", "From Buenos Aires or earlier, a laptop, two languages and quiet evenings were enough to start, and the pay arrives in dollars. You wrote nothing about doing it, and it needs a profile, not a crowd.", ["language", "place", "persistence"])
  ];

  paths["ai-self-study-dl"].odds = 0.4; paths["ai-self-study-dl"].worth = 0.55;
  paths["x-music-journalism-after-pitchfork"].odds = 0.38;
  extraPaths_judged.forEach(([id, v]) => { paths[id] = v; });
  Object.keys(RG).forEach(id => { paths[id].regret = RG[id][0]; paths[id].regretWhy = RG[id][1]; });
  none.forEach(id => { paths[id].regret = "none"; paths[id].regretWhy = ""; });
  Object.keys(FM).forEach(id => { paths[id].firstMonth = FM[id]; });
  const closure = {
    text: "The real misses cluster around cheap, solitary work in your own two languages that was open from your bedroom: learning AI from free courses in 2020, writing about local music, teaching online. Each stalled on a belief or a habit, not on money or place. The rest, the master's, the bitcoin you saw too late, GameStop, were shut by cost, by the dollar or by thin odds, and you can let those go.",
    at: AT
  };
  // ---- calendar spans: lines the made-up person wrote about stretches of time, and hand-written judgements of them
  const spans = [
    { id: "ex-s1", from: "2020-03-02", to: "2020-03-19", at: 1584600000000,
      text: "Double shifts at the bookshop for three weeks because two of the others were off sick, and I never once looked at the markets. All I heard was people at the counter saying everything was falling. I had nothing invested anyway." },
    { id: "ex-s5", from: "2022-06-06", to: "2022-06-26", at: 1656300000000,
      text: "Three weeks of evenings on the two phonk tracks after my shift, laptop on the bed. I redid the second drop four times. Put them both out the last weekend." },
    { id: "ex-s2", from: "2023-06-05", to: "2023-08-18", at: 1692400000000,
      text: "Drifting. After work I lay on the sofa with the leg up and scrolled, most days without a plan. I opened the beat program twice and closed it again. Physio on Tuesdays and Thursdays was the only thing with a time attached." },
    { id: "ex-s4", from: "2023-09-04", to: "2023-10-15", at: 1697400000000,
      text: "Back at the bookshop full time and the physio is finished. I jog slowly twice a week. My cousin kept sending me crypto charts and I told him I was fine; I let the monthly index buy run and did not open anything else." },
    { id: "ex-s3", from: "2024-12-23", to: "2025-01-03", at: 1736000000000,
      text: "Overnight bus to Bahía Blanca for the holidays. Stayed at my grandmother's, cooked with her every day and wrote down her empanada recipe with the real amounts. I left the laptop at home." }
  ];
  const CF = (field, state, read, sources) => ({ field, state, read, sources: sources || [] });
  const EF = (pathId, lean, why) => ({ pathId, lean, why });
  const W = "https://en.wikipedia.org/wiki/";
  const spanJ = {
    "ex-s1": { kind: "working", place: "Bahía Blanca, Argentina", at: 1584700000000,
      read: "Three weeks of extra paid hours with your head down and no eye on prices, during the fastest fall in decades. For someone who bets small and had nothing to put in, being away cost very little.",
      quotes: ["Double shifts at the bookshop", "I never once looked at the markets", "I had nothing invested anyway"],
      conditions: [
        CF("markets", "dislocation", "US stocks fell by about a third in five weeks to a low on 23 March. For a cautious person who bets small, that was a time to look, not to chase, and there was little to be in with; missing it was a small chance lost, not a real one.", [W + "2020_stock_market_crash"]),
        CF("crypto", "dislocation", "Bitcoin dropped by about half in two days in mid-March. You held none, so nothing was lost by not watching.", [])
      ],
      effects: [
        EF("index-dca", -0.2, "The March low was a rare cheap point to start a monthly index buy, and you were not looking; small, because you had almost nothing to put in."),
        EF("retail-options", 0, "A frenzy you were never going to join, with your temperament and no spare cash."),
        EF("conv-bachelors-2016-2020", 0.2, "The extra wages kept the nearly free degree and the family budget going.")
      ] },
    "ex-s5": { kind: "working", place: "Buenos Aires, Argentina", at: 1656400000000,
      read: "Three weeks of evenings given to two tracks, redone until they were right and then put out. This is the kind of slow making you wrote that you keep at for its own sake.",
      quotes: ["evenings on the two phonk tracks", "I redid the second drop four times", "Put them both out the last weekend"],
      conditions: [
        CF("crypto", "dislocation", "Crypto was in a rout after the Terra collapse in May, with lenders freezing withdrawals in mid-June. You held none and were making music; nothing there called for you.", [W + "Terra_(blockchain)"])
      ],
      effects: [
        EF("b-phonk", 0.7, "The two tracks were finished in these weeks."),
        EF("b-indie-release", 0.5, "Putting both out through a distributor took the release step."),
        EF("crypto-work-industry", 0, "The crypto turmoil passed you by, and it did not need you.")
      ] },
    "ex-s2": { kind: "drifting", place: "Buenos Aires, Argentina", at: 1692500000000,
      read: "Weeks with no plan after the injury. The club had stopped, the beats sat untouched, and the physio was the one fixed point. The leg was healing, but little else was being fed.",
      quotes: ["Drifting", "I opened the beat program twice and closed it again", "Physio on Tuesdays and Thursdays"],
      conditions: [
        CF("markets", "trend", "US stocks climbed through the summer on low volatility. Nothing there needed anyone to be in the game, and a small monthly index buy was all you had running.", [])
      ],
      effects: [
        EF("target-100m", -0.6, "The tear and the months after took away the training this path needs."),
        EF("adult-club", -0.5, "You had stopped going to the club and did not go back in these weeks."),
        EF("b-phonk", -0.3, "The beats stayed untouched, a path you liked going quiet."),
        EF("index-dca", 0.1, "The small monthly buy kept running without you.")
      ] },
    "ex-s4": { kind: "sitting out", place: "Buenos Aires, Argentina", at: 1697500000000,
      read: "A steady stretch of work, rehab and a slow return to jogging, with the one small standing buy left alone. You turned down the charts on purpose, and there was little to catch anyway.",
      quotes: ["I jog slowly twice a week", "I told him I was fine", "I let the monthly index buy run"],
      conditions: [
        CF("crypto", "chop", "Bitcoin sat in a narrow range for weeks, with unusually low volatility. For a cautious person who bets small there was nothing to catch, and sitting out cost nothing.", []),
        CF("markets", "chop", "US stocks slid and bounced within a modest band. Letting a monthly buy run was enough for your way of investing.", [])
      ],
      effects: [
        EF("index-dca", 0.2, "Leaving the monthly buy alone was the whole job in a choppy stretch."),
        EF("crypto-post-ftx-btc-etf", 0, "No opening was lost: the range gave nothing that needed you."),
        EF("target-100m", 0.15, "Slow jogging again was the first step back toward training.")
      ] },
    "ex-s3": { kind: "travelling", place: "Bahía Blanca, Argentina", at: 1736100000000,
      read: "Ten days away from the laptop, cooking beside your grandmother. Learning the recipe with the real amounts is the groundwork for the Friday trays that began a few weeks later; the newsletter and the AI work simply paused.",
      quotes: ["cooked with her every day", "wrote down her empanada recipe with the real amounts", "I left the laptop at home"],
      conditions: [],
      effects: [
        EF("x-empanada-stall", 0.5, "The recipe, with its amounts, was the groundwork for the trays you began selling soon after."),
        EF("start-paid-newsletter-now", -0.2, "No issues went out while you were away, a small gap in a free newsletter."),
        EF("ai-literate-specialist", -0.1, "The tinkering at the bookshop paused for the holidays.")
      ] }
  };
  return { text, spans, reading: { A: { entries, factors, values, unknown, sheet, places, extraFields, extraPaths }, paths, local, extra, closure, steps: {}, spanJ } };
})();
