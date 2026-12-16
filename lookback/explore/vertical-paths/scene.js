// Character creation scene: five beats the person answers in their own words, and the read of the character sheet
// after each one. Shared by the page (live, inside claude.ai) and by tools/ (to pre-play a profile).
(function () {
  'use strict';
  const BEATS = [
    { key: 'origin', title: 'Origin', ask: 'Where did you start? The place, the people, what was around you.' },
    { key: 'craft', title: 'Craft', ask: 'What did you make or practise when nobody asked you to?' },
    { key: 'trial', title: 'First trial', ask: 'When did it first get hard, and what did you do?' },
    { key: 'gamble', title: 'The gamble', ask: 'A time you put money, time or pride on an uncertain outcome.' },
    { key: 'now', title: 'Now', ask: 'What are you carrying into the next few years?' }
  ];
  const DOMAINS = ['music', 'writing', 'markets', 'athletics', 'ai', 'crypto', 'conventional'];
  // each trait as a scale between two plain poles
  const TRAITS = [
    ['tolerance for obscurity', 'needs to be seen', 'fine unseen'],
    ['patience with slow feedback', 'wants it now', 'can wait years'],
    ['steadiness under pressure', 'rattled', 'steady'],
    ['risk appetite', 'cautious', 'bold'],
    ['conscientiousness', 'loose', 'methodical'],
    ['need for novelty', 'likes the familiar', 'restless'],
    ['competitiveness', 'unbothered', 'driven to win'],
    ['openness', 'conventional', 'curious'],
    ['extraversion', 'solitary', 'social'],
    ['agreeableness', 'contrary', 'accommodating'],
    ['physical durability', 'fragile', 'durable']
  ];
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  const flat = s => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').toLowerCase();
  const textOf = answers => answers.map((a, i) => BEATS[i].title + ': ' + a).join('\n\n');

  // rewards: { domainId: ["what the field tends to reward", ...] } from the catalog
  function prompt(answers, rewards) {
    return [
      'Return JSON only: no prose, no code fences. Shape:',
      '{"class":"a short plain title for this person, like a character class, not flattering (3 to 5 words)","temperament":"two to four plain words",',
      ' "multiclass":[{"domain":"' + DOMAINS.join('|') + '","fit":0..1,"why":"one plain sentence, second person (you)"}],',
      ' "traits":[{"name":"<trait>","level":0..1,"confidence":"low|medium|high","quote":"<short exact quote or empty>"}],',
      ' "changed":"one sentence, second person, on what the latest beat changed in the read","unknown":"the one thing the writing has not shown yet that matters most"}',
      '',
      'Rules:',
      '- Read only what the person wrote. Everything is a matter of degree: no level or fit is ever 0 or 1.',
      '- Where the writing is silent on a trait, keep it near 0.5 with low confidence and an empty quote.',
      '- fit: how well what this person has shown matches what that domain tends to reward (REWARDS below). Judge temperament and habits as shown, not stated wishes. One entry for every domain.',
      '- traits: one entry for each of: ' + TRAITS.map(t => t[0]).join(', ') + '.',
      '- quote: copied exactly from their writing, at most 15 words.',
      '- No advice, no praise. Plain words.',
      '',
      'REWARDS: ' + JSON.stringify(rewards),
      '',
      'THEIR WRITING (beats so far, the last one is new):',
      textOf(answers),
      '',
      'Return JSON only.'
    ].join('\n');
  }
  function norm(raw, answers) {
    if (!raw || typeof raw !== 'object') return null;
    const hay = flat(textOf(answers));
    const q = s => { s = str(s, 160).replace(/^["“]|["”]$/g, ''); return s && hay.indexOf(flat(s)) >= 0 ? s : ''; };
    const byD = {}; (Array.isArray(raw.multiclass) ? raw.multiclass : []).forEach(m => { if (m && DOMAINS.indexOf(m.domain) >= 0) byD[m.domain] = { domain: m.domain, fit: clamp(num(m.fit, 0.5), 0.02, 0.98), why: str(m.why, 220) }; });
    const byT = {}; (Array.isArray(raw.traits) ? raw.traits : []).forEach(t => { if (t && typeof t.name === 'string') byT[t.name.toLowerCase()] = t; });
    const out = {
      klass: str(raw.class, 60) || 'Unread', temperament: str(raw.temperament, 60),
      multiclass: DOMAINS.map(d => byD[d] || { domain: d, fit: 0.5, why: '' }).sort((a, b) => b.fit - a.fit),
      traits: TRAITS.map(([name, lo, hi]) => { const t = byT[name] || {}; const c = ['low', 'medium', 'high'].indexOf(t.confidence) >= 0 ? t.confidence : 'low'; return { name, lo, hi, level: clamp(num(t.level, 0.5), 0.02, 0.98), confidence: c, quote: q(t.quote) }; }),
      changed: str(raw.changed, 240), unknown: str(raw.unknown, 200)
    };
    return out;
  }
  window.LOOKBACK_SCENE = { BEATS, DOMAINS, TRAITS, prompt, norm, textOf };
})();
