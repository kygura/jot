// What both drawings of the timeline share: a line's short form, its date in few letters, and how much rests on it.
import { sayDate, dayNo } from './lines.js';

export const short = (from, to) => sayDate(from, to).replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]+/g, '$1');
// The first sentence, ended at a comma or a joining word when it is too long. It never stops in the middle of a phrase
// unless there is no other place to stop, and only then does it say so with three dots.
export function brief(body, max = 90) {
  const t = body.replace(/\s+/g, ' ').trim(), s = t.match(/.*?[.!?](?=\s|$)|.+$/g) || ['']; let out = s[0];
  if (out.length < 24 && s[1] && (out + s[1]).length <= max) out += s[1];
  out = out.trim(); if (out.length <= max) return out.replace(/\.$/, '');
  let cut = 0; for (const m of out.matchAll(/[,;:]\s|\s(?:and|but|because|so|with|while|that|where|which)\s/g)) if (m.index <= max && m.index >= 18) cut = m.index;
  return cut ? out.slice(0, cut) : out.slice(0, out.lastIndexOf(' ', max)) + '…';
}
// id -> how many later lines need it, directly or through another
export function weights(links) {
  const next = new Map(), out = new Map(); for (const k of links) if (k.needs) next.set(k.from, [...(next.get(k.from) || []), k.to]);
  for (const id of next.keys()) { const seen = new Set(), todo = [id]; while (todo.length) for (const x of next.get(todo.pop()) || []) if (x !== id && !seen.has(x)) { seen.add(x); todo.push(x); } out.set(id, seen.size); }
  return out;
}
export function gap(a, b) { // "8 months later"
  const d = dayNo(b) - dayNo(a), n = Math.abs(d), m = Math.round(n / 30.44), y = Math.round(m / 12), s = (k, w) => k + ' ' + w + (k === 1 ? '' : 's');
  return d ? (n < 45 ? s(n, 'day') : m < 24 ? (m === 12 ? '1 year' : s(m, 'month')) : s(y, 'year')) + (d > 0 ? ' later' : ' earlier') : '';
}
