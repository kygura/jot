// What one refresh found for the example person (next/example.js), looked up by hand on 27 December 2026 the way
// prompts/routine.md says to. The person is made up; the events, links and quotes are real. `near` is a line's date.
export const FOUND_AT = Date.parse('2026-12-27T14:30:00Z');
export const FOUND = [
  { key: 'gpt3-open-access', from: '2021-11-18', to: '2021-11-18', near: 'November 2020', text: 'OpenAI dropped the waiting list for GPT-3, so anyone in a supported country could sign up and build with it.', url: 'https://openai.com/index/api-no-waitlist/', title: 'OpenAI’s API now available with no waitlist', quote: 'Our progress with safeguards makes it possible to remove the waitlist for GPT‑3.', why: 'A year after the line calls it a toy, it was open to developers, a year before ChatGPT.' },
  { key: 'spotify-phonk-playlist', from: '2021-05-01', to: '2021-05-31', near: 'June 2022', text: 'Spotify put out its own phonk playlist, nearly all drift phonk.', url: 'https://en.wikipedia.org/wiki/Phonk', title: 'Phonk, Wikipedia', quote: 'Spotify released its official curated phonk playlist in May 2021', why: 'The genre already had an official playlist a year before the two phonk tracks came out.' },
  { key: 'booktok-views', from: '2024-10-01', to: '2024-10-31', near: 'January 2021', text: 'The BookTok hashtag was reported to have passed 309 billion views, with about 52 million posts.', url: 'https://en.wikipedia.org/wiki/BookTok', title: 'BookTok, Wikipedia', quote: 'the #BookTok had been viewed over 309 billion times on TikTok with about 52 million posts', why: 'It is what the romance readers in the bookshop were an early sign of.' },
  { key: 'spain-blocks-prediction-markets', from: '2026-05-26', to: '2026-05-26', near: 'May 2024', text: 'Spain blocked Polymarket and Kalshi for a time, saying they had no gambling licence.', url: 'https://www.rte.ie/news/business/2026/0526/1575288-prediction-ban-spain/', title: 'Spain blocks prediction markets Polymarket, Kalshi over lack of gambling licences, RTÉ', quote: 'temporarily banned so-called prediction markets Polymarket and Kalshi for operating in the country without a gambling licence', why: 'The football bet was on a prediction market.' },
  { key: 'spain-firms-ai-use', from: '2026-01-01', to: '2026-03-31', near: 'May 2024', text: 'Spain’s statistics office found that 33.6% of firms with 10 or more staff used AI. That leaves out most small shops.', url: 'https://www.ine.es/dyngs/Prensa/es/ETICCE20251T2026.htm', title: 'Encuesta sobre el uso de TIC y del comercio electrónico en las empresas, INE', quote: 'El 33,6% de las empresas de 10 o más empleados utilizaron inteligencia artificial en el primer trimestre de 2026', why: 'The newsletter is about how small shops use AI, and this is the official count for the firms just above them.' },
  { key: 'substack-spain-paid', from: '2026-02-19', to: '2026-02-19', near: 'August 2021', text: 'Substack hired its first head of partnerships in Spain and said the country had more than 150,000 paid subscriptions.', url: 'https://www.reasonwhy.es/actualidad/substack-refuerza-apuesta-espana-fichaje-marcos-garcia-expansion-programa-creadores', title: 'Substack refuerza su apuesta por España, Reason Why', quote: 'Hoy España alberga decenas de miles de publicaciones en Substack y más de 150.000 suscripciones de pago', why: 'The first newsletter stopped on the belief that nobody would pay.' }
];
// What rests on what in the example, worked out by hand the way a run would. Lines are named by their date or id.
// `on` is the part of the earlier line the later one rests on. The fixed lines are tied to dates the person had no say in.
export const FIXED = ['ex-s1', 'April 2020', 'November 2020', 'January 2021', 'ex-s3'];
const K = (from, to, needs, on, why) => ({ from, to, needs, on, why });
export const LINKS = [
  K('September 2018', 'ex-s1', true, 'bookshop', 'the double shifts were at that job'),
  K('September 2018', 'August 2021', true, 'newsletter', 'it had to start before it could stop'),
  K('September 2018', 'September 2021', false, 'bookshop', 'the bookshop moved you to its Madrid shop'),
  K('September 2018', 'June 2022', true, 'Started business', 'the degree takes four years'),
  K('September 2018', 'May 2024', true, 'bookshop', 'you used ChatGPT for that job'),
  K('May 2019', 'April 2020', false, 'calisthenics', 'the muscle-up came out of those months on the bar'),
  K('May 2019', 'April 2023', true, 'athletics club', 'you were racing because of the club'),
  K('April 2020', 'June 2022', false, 'beats', 'you learned the beat program in lockdown'),
  K('June 2022', 'ex-s5', true, 'phonk', 'these are the evenings behind the two tracks'),
  K('August 2021', 'May 2024', false, 'newsletter', 'you began it again after stopping'),
  K('April 2023', 'ex-s2', true, 'hamstring', 'the leg was the reason'),
  K('April 2023', 'ex-s4', true, 'hamstring', 'the physio was for that injury'),
  K('April 2023', 'September 2025', false, 'hamstring', 'the jogging is what is left of the sprinting'),
  K('May 2024', 'September 2025', true, 'ChatGPT', 'the scripts grew out of using it at work'),
  K('ex-s3', 'February 2025', true, 'recipe', 'the trays use the recipe you wrote down')
];
