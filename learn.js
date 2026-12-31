// Learning logic only: no screen, no storage. Days are whole numbers in local time.
import { cleanFeats } from './cheer.js';
export const GAPS = [1, 2, 5, 12, 30, 60, 120];
// How fast the recitation plays. Grown-ups choose; children always hear it as the sheikh read it.
export const RATES = [1, 1.5, 2], rate = S => S.kid ? 1 : S.rate, faster = r => RATES[(RATES.indexOf(r) + 1) % RATES.length];
// Minutes on the road.
export const ROADS = [10, 20, 30];
export const CAP = 15, KID_CAP = 10, HEAVY = 30;
export const today = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
export const fresh = () => ({ v: 1, cur: 1, goal: 1, when: '', size: 1, rate: 1, a: {}, days: {}, rev: 0, hard: 0, gems: [], feats: [], kid: false, good: 0, goodDay: 0, lately: [], heard: [], past: [], trip: null, road: 20, prog: null, classic: true, ready: false });

// b: how firm (index in GAPS), l: last recited, d: due. g: 2 firm, 1 hesitated, 0 forgot.
export function grade(x, g, day) {
  if (!x) return { b: 0, l: day, d: day + 1 };
  const b = g === 2 ? Math.min(x.b + 1, GAPS.length - 1) : g === 1 ? x.b : 0;
  return { b, l: day, d: day + (g === 1 ? Math.ceil(GAPS[b] / 2) : GAPS[b]) };
}
// 0 = taut rope, 1 = due, a little more when late.
export const slack = (x, day) => Math.max(0, Math.min(1.5, (day - x.l) / Math.max(1, x.d - x.l)));
export const due = (S, day) => Object.keys(S.a).filter(k => S.a[k].d <= day).sort((p, q) => slack(S.a[q], day) - slack(S.a[p], day) || S.a[p].d - S.a[q].d);
export const known = (S, c, Q) => Q[c].a.map((_, i) => !!S.a[`${c}:${i}`]);
export const done = (S, c, Q) => known(S, c, Q).every(Boolean);
export const nextNew = (S, Q, ORDER, n, skip = () => false) => {
  const out = [], from = ORDER.indexOf(S.cur);
  for (const c of [...ORDER.slice(from), ...ORDER.slice(0, from)]) {
    known(S, c, Q).forEach((k, i) => { if (!k && out.length < n && !skip(`${c}:${i}`)) out.push([c, i]); });
    if (out.length) break; // one surah at a time
  }
  return out;
};
// The program: a goal, and a day to reach it by. The daily share is worked out again each day from what is left, so a missed
// day spreads itself over the rest. It starts light: six tenths in the first week, eight in the second.
export const AIMS = [93, 87, 78], MONTHS = [1, 3, 6, 12], FAST = 8;
export const aimed = (ORDER, to) => ORDER.slice(0, ORDER.indexOf(to) + 1);
export const ahead = (S, Q, ORDER, to) => aimed(ORDER, to).reduce((t, c) => t + known(S, c, Q).filter(k => !k).length, 0);
export const fits = (S, Q, ORDER, to) => { const n = ahead(S, Q, ORDER, to); return MONTHS.filter(m => n && n / (m * 30) <= 3.5 && (n / (m * 30) >= .9 || m === 1)); };
export const program = (to, m, day) => ({ to, m, from: day, end: day + Math.round(m * 30.44) });
export function quota(S, Q, ORDER, day) {
  if (!S.prog || S.kid) return S.goal; const left = ahead(S, Q, ORDER, S.prog.to), days = S.prog.end - day; if (!left) return 0;
  const x = Math.min(FAST, (left + (S.days[day]?.[0] || 0)) / Math.max(1, days)), age = day - S.prog.from, y = x * (days < 14 ? 1 : age < 7 ? .6 : age < 14 ? .8 : 1);
  return Math.max(1, days < 14 ? Math.ceil(y) : Math.floor(y) + ((day * .618034) % 1 < y % 1 ? 1 : 0));
}
// The day it ends at the fastest pace allowed, when that is later than the day chosen.
export const late = (S, Q, ORDER, day) => !!S.prog && ahead(S, Q, ORDER, S.prog.to) > Math.max(1, S.prog.end - day) * FAST;
// Every surah of the goal is a stage, with the day it should be complete.
export function stages(S, Q, ORDER, day, prog = S.prog) {
  const all = aimed(ORDER, prog.to), left = c => known(S, c, Q).filter(k => !k).length, sum = ahead(S, Q, ORDER, prog.to), days = Math.max(1, prog.end - day); let n = 0;
  const done = all.filter(c => !left(c)), next = all.filter(left).sort((p, q) => (q === S.cur) - (p === S.cur));
  return [...done.map(c => ({ c, day: 0 })), ...next.map(c => ({ c, day: day + Math.ceil((n += left(c)) / sum * days) }))];
}
// After a finished surah: the next one of the program, or else the next in line.
export function advance(S, Q, ORDER) {
  if (!done(S, S.cur, Q)) return; const c = (S.prog && !S.kid && aimed(ORDER, S.prog.to).find(c => !done(S, c, Q))) || nextNew(S, Q, ORDER, 1)[0]?.[0]; if (c) S.cur = c;
}
// way: "day" follows the program, "new" learns more, "old" revises what is known.
export function plan(S, Q, ORDER, day, extra = false, way = 'day') {
  const all = due(S, day), share = quota(S, Q, ORDER, day), cap = S.kid ? KID_CAP : S.prog ? Math.min(30, Math.max(CAP, share * 7)) : CAP, learnt = S.days[day]?.[0] || 0;
  const at = k => k.split(':').map(Number), skip = k => S.heard.includes(k);
  if (way === 'new') { const n = Math.max(3, share), w = S.heard.filter(k => !S.a[k] && at(k)[0] === S.cur).slice(0, n).map(at); return { review: [], left: 0, fresh: [...w, ...nextNew(S, Q, ORDER, n - w.length, skip).filter(f => !w.length || f[0] === S.cur)] }; }
  if (way === 'old') return { review: [...new Set([...all, ...Object.keys(S.a).sort((p, q) => S.a[p].l - S.a[q].l || S.a[p].b - S.a[q].b)])].slice(0, 10), left: 0, fresh: [] };
  const n = extra ? 1 : all.length > (S.prog && !S.kid ? 2 * cap : HEAVY) ? 0 : Math.max(0, share - learnt);
  // Ayahs repeated in the car are waiting to be recited from memory, so they come on top of the daily goal.
  const wait = S.heard.filter(k => !S.a[k]).map(at), f = nextNew(S, Q, ORDER, Math.max(0, n - (extra ? 0 : wait.length)), skip);
  return { review: all.slice(0, cap), left: Math.max(0, all.length - cap), fresh: [...wait.slice(0, Math.max(5, n)), ...f] };
}
// Car mode: what to hear and repeat, in order, for about so many minutes. The turn to repeat lasts as long as the ayah and a
// second more. The recording itself leaves only three or four seconds, enough for short ayahs alone.
export const TAIL = 3500;
export const span = (Q, k) => { const [c, i] = k.split(':'), t = Q[c].a[i].t.at(-1); return t + Math.max(TAIL, t + 1000); };
const tally = (S, list) => { const met = [...new Set(list)]; return { list, fresh: met.filter(k => !S.a[k] && !S.heard.includes(k)), again: met.filter(k => !S.a[k] && S.heard.includes(k)).length, old: met.filter(k => S.a[k]).length }; };
export const BACKLOG = 10;
export function drive(S, Q, ORDER, day, min, way = 'day') {
  const full = min * 6e4 * rate(S), list = [], heard = S.heard.filter(k => !S.a[k]); let t = 0;
  const add = k => { if (t < full) { list.push(k); t += span(Q, k); } };
  // New ayahs begin after the last one heard, so every drive goes further. In the program, once ten are waiting to be
  // recited from memory, those are repeated instead.
  const got = new Set(S.heard), blocks = [];
  if (way !== 'old' && (way === 'new' || heard.length < BACKLOG)) for (let b = way === 'new' ? Math.ceil(min / 10) : 1; b > 0; b--) {
    const nu = nextNew(S, Q, ORDER, 5, k => got.has(k)).filter(([, i], x, l) => i === l[0][1] + x).map(([c, i]) => `${c}:${i}`); if (!nu.length) break;
    blocks.push(nu); nu.forEach(k => got.add(k));
  }
  if (!blocks.length && way !== 'old' && heard.length) blocks.push(heard.slice(-5));
  // Old: those due first, then the least firm; those heard on a recent drive wait for the others. Taken five at a time, in the order of the mushaf.
  const turn = new Map(S.past.map((k, x) => [k, x])), rank = k => turn.get(k) ?? -1;
  let old = way === 'new' ? [] : [...new Set([...due(S, day), ...Object.keys(S.a).sort((p, q) => S.a[p].b - S.a[q].b || S.a[p].l - S.a[q].l)])].sort((p, q) => rank(p) - rank(q)), o = 0;
  if (!blocks.length && !old.length) return way === 'day' ? tally(S, []) : drive(S, Q, ORDER, day, min);
  const at = k => { const [c, i] = k.split(':').map(Number); return ORDER.indexOf(c) * 1000 + i; };
  const some = () => { old.slice(o, o + 5).sort((p, q) => at(p) - at(q)).forEach(add); o += 5; if (o >= old.length) o = 0; };
  if (blocks.length && old.length) do some(); while (o && t < full / 3);
  // Each new ayah three times, then together with those before it.
  for (const nu of blocks) {
    const [c, from] = nu[0].split(':').map(Number), was = `${c}:${from - 1}`, tie = S.a[was] || got.has(was) ? [was] : [];
    nu.forEach((k, x) => { add(k); add(k); add(k); if (x || tie.length) [...tie, ...nu.slice(0, x + 1)].forEach(add); });
  }
  while (t < full) { if (old.length) some(); blocks.flat().forEach(add); }
  return tally(S, list);
}
// Going on from where the last drive stopped: what was left of it first, then further along. What does not fit is kept for next time.
export function resume(S, Q, ORDER, day, min) {
  const full = min * 6e4 * rate(S), l = S.trip.l; let t = 0, n = 0; while (n < l.length && t < full) t += span(Q, l[n++]);
  const list = l.slice(0, n), rest = (full - t) / 6e4 / rate(S);
  if (rest > 1) { const ks = [...new Set(l)], old = ks.filter(k => S.a[k]); list.push(...drive({ ...S, heard: [...new Set([...S.heard, ...ks.filter(k => !S.a[k])])], past: [...S.past.filter(k => !old.includes(k)), ...old] }, Q, ORDER, day, rest, S.trip.w).list); }
  return { ...tally(S, list), tail: l.slice(n) };
}
// One ayah heard and repeated to its end. A known one counts as a review, once a drive; a new one waits, after three times,
// to be recited from memory, and only then becomes learnt. The day is kept either way.
export function repeated(S, k, times, day) {
  const d = (S.days[day] ??= [0, 0]);
  if (S.a[k]) { if (times === 1) { S.rev++; d[1]++; } S.past = [...S.past.filter(x => x !== k), k]; } else if (times >= 3 && !S.heard.includes(k)) S.heard.push(k);
}
export const bare = s => s.replace(/[^\u0621-\u064A\u0671]/g, '').replace(/[أإآٱ]/g, 'ا');
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Which words to ask for: at most five, spread over the ayah.
export const asks = n => n <= 5 ? Array.from({ length: n }, (_, i) => i) : Array.from({ length: 5 }, (_, i) => Math.round((i + 1) * (n - 1) / 5));
export function choices(Q, c, i, w, r = Math.random, n = 3) {
  const words = Q[c].a[i].w.split('|'), right = words[w], seen = new Set([bare(right)]), out = [];
  const pool = [...shuffle(words, r), ...shuffle(Q[c].a.flatMap(x => x.w.split('|')), r), ...shuffle(Q[1].a.flatMap(x => x.w.split('|')), r)];
  for (const x of pool) { if (out.length === n - 1) break; if (!seen.has(bare(x))) { seen.add(bare(x)); out.push(x); } }
  return shuffle([right, ...out], r);
}
// Meaning question. The tafsir may cover neighbouring ayahs together, so those are never offered as wrong answers.
export function meaning(Q, c, i, r = Math.random) {
  const a = Q[c].a, me = a[i];
  if (a.filter(x => bare(x.w) === bare(me.w)).length > 1) return null;
  const seen = new Set([bare(me.w)]), out = [];
  for (const j of shuffle(a.map((_, j) => j).filter(j => j !== i && a[j].m !== me.m), r)) { if (out.length === 2) break; const k = bare(a[j].w); if (!seen.has(k)) { seen.add(k); out.push(j); } }
  return out.length === 2 ? shuffle([i, ...out], r) : null;
}
// What comes after this ayah? None when the ayah repeats in its surah, since it would then have two answers.
export function following(Q, c, i, r = Math.random) {
  const a = Q[c].a; if (i > a.length - 2 || a.filter(x => bare(x.w) === bare(a[i].w)).length > 1) return null;
  const seen = new Set([bare(a[i].w), bare(a[i + 1].w)]), out = [];
  for (const j of shuffle(a.map((_, j) => j), r)) { if (out.length === 2) break; const k = bare(a[j].w); if (!seen.has(k)) { seen.add(k); out.push(j); } }
  return out.length === 2 ? shuffle([i + 1, ...out], r) : null;
}
// Which word was heard? Three words of the same ayah that differ in their letters, and that occur in it once.
export function heard(Q, c, i, r = Math.random, n = 3) {
  const w = Q[c].a[i].w.split('|'), b = w.map(bare), once = shuffle(w.map((_, j) => j).filter(j => b[j].length > 2 && b.filter(x => x === b[j]).length === 1), r).slice(0, n);
  return once.length === n ? { right: once[0], all: shuffle(once, r) } : null;
}
// Games for one ayah, drawn at random: gentle ones first, harder ones after. Those met lately wait their turn.
const GENTLE = { veil: 3, lamp: 4, ear: 3, stop: 4 }, HARD = { fill: 2, gap: 3, letters: 3, vanish: 4, veil2: 4 };
// Children have their own set, made of touching, hearing and gathering. The second number is the longest ayah it suits.
const KID_GENTLE = { touch: [2, 12], lamp: [4, 99], ear: [3, 99], stop: [4, 99] }, KID_HARD = { gather: [3, 12], gap: [3, 99], fill: [2, 99] };
export const GAMES = [...Object.keys(GENTLE), ...Object.keys(HARD), 'touch', 'gather'];
export function draw(n, { heard = true, kid = false, lately = [], r = Math.random } = {}) {
  const pool = o => { const a = shuffle(Object.keys(o).filter(g => { const [a, b] = [o[g], 99].flat(); return n >= a && n <= b && (g !== 'ear' || heard); }), r); return [...a.filter(g => !lately.includes(g)), ...a.filter(g => lately.includes(g))]; };
  const a = pool(kid ? KID_GENTLE : GENTLE), b = pool(kid ? KID_HARD : HARD), third = !kid && n > 4 && r() < .6, more = third && r() < .5;
  return [...a.slice(0, third && more ? 2 : 1), ...b.slice(0, third && !more ? 2 : 1)];
}
export const remember = (S, g) => { S.lately = [...S.lately, ...g].slice(-4); };
export const firmness = (S, c, Q) => { const v = Q[c].a.map((_, i) => S.a[`${c}:${i}`]).filter(Boolean); return v.length ? v.reduce((t, x) => t + x.b, 0) / v.length : 0; };
export const dayCount = S => Object.keys(S.days).length;
export const total = S => Object.keys(S.a).length;
export const surahs = (S, Q, ORDER) => ORDER.filter(c => done(S, c, Q)).length;
const have = (S, c, Q) => [known(S, c, Q).filter(Boolean).length, Q[c].a.length];
// Each gem says how far along it is: [have, need].
export const GEMS = [
  ['irtaq', 'أول آية', S => [total(S), 1]],
  ['ajran', 'أول تعثّر', S => [S.hard, 1]],
  ['khayr', 'أول سورة', (S, Q, O) => [surahs(S, Q, O), 1]],
  ['dawam', 'ثلاثة أيام من الورد', S => [dayCount(S), 3]],
  ['fatiha', 'سورة الفاتحة', (S, Q) => have(S, 1, Q)],
  ['taahud', 'عشر مراجعات', S => [S.rev, 10]],
  ['muawwidhat', 'المعوذتان', (S, Q) => [113, 114].map(c => have(S, c, Q)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]])],
  ['thuluth', 'سورة الإخلاص', (S, Q) => have(S, 112, Q)],
  ['utrujja', 'سبعة أيام من الورد', S => [dayCount(S), 7]],
  ['harf', 'أربعون آية', S => [total(S), 40]],
  ['raf', 'عشر سور', (S, Q, O) => [surahs(S, Q, O), 10]],
  ['shafi', 'مئتا آية', S => [total(S), 200]],
  ['sakina', 'جزء عمّ كاملًا', (S, Q, O) => [surahs(S, Q, O), O.length]],
];
export const nextGem = (S, Q, O) => GEMS.find(([k, , f]) => { const [h, n] = f(S, Q, O); return !S.gems.includes(k) && h >= n; })?.[0];

// Only known fields in known shapes get in, from this phone or from a saved copy.
export function clean(x, Q, ORDER) {
  const o = fresh(), int = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d;
  if (!x || typeof x !== 'object') return o;
  for (const c of ORDER) Q[c].a.forEach((_, i) => { const k = `${c}:${i}`, e = x.a?.[k]; if (e && [e.l, e.d].every(n => int(n, 1, 99999, 0)) && e.d > e.l) o.a[k] = { b: int(e.b, 0, GAPS.length - 1, 0), l: e.l, d: e.d }; });
  for (const [k, v] of Object.entries(x.days || {})) if (/^\d{5}$/.test(k) && Array.isArray(v)) o.days[k] = [int(v[0], 0, 999, 0), int(v[1], 0, 9999, 0)];
  o.cur = ORDER.includes(x.cur) ? x.cur : 1; o.goal = int(x.goal, 1, 5, 1); o.size = int(x.size, 1, 3, 1); o.rate = RATES.includes(x.rate) ? x.rate : 1; o.rev = int(x.rev, 0, 1e7, 0); o.hard = int(x.hard, 0, 1e7, 0);
  o.when = typeof x.when === 'string' && /^[a-z]{0,8}$/.test(x.when) ? x.when : ''; o.ready = x.ready === true;
  o.kid = x.kid === true; o.good = int(x.good, 0, 1e6, 0); o.goodDay = int(x.goodDay, 0, 99999, 0); o.feats = cleanFeats(x.feats); o.lately = (Array.isArray(x.lately) ? x.lately : []).filter(g => GAMES.includes(g)).slice(-4);
  o.road = ROADS.includes(x.road) ? x.road : 20; o.heard = ORDER.flatMap(c => Q[c].a.map((_, i) => `${c}:${i}`)).filter(k => Array.isArray(x.heard) && x.heard.includes(k) && !o.a[k]);
  const real = k => typeof k === 'string' && /^\d+:\d+$/.test(k) && ORDER.includes(+k.split(':')[0]) && !!Q[k.split(':')[0]].a[+k.split(':')[1]], ks = (v, n) => (Array.isArray(v) ? v : []).filter(real).slice(0, n);
  o.classic = x.classic !== false; o.past = [...new Set(ks(x.past, 2000))].filter(k => o.a[k]);
  const l = ks(x.trip?.l, 800); if (l.length) o.trip = { w: ['day', 'new', 'old'].includes(x.trip.w) ? x.trip.w : 'day', l, t: Object.fromEntries(Object.entries(x.trip.t || {}).filter(([k, v]) => real(k) && int(v, 1, 9999, 0))) };
  const p = x.prog; if (p && AIMS.includes(p.to) && MONTHS.includes(p.m) && int(p.from, 1, 99999, 0) && int(p.end, 1, 99999, 0) && p.end > p.from) o.prog = { to: p.to, m: p.m, from: p.from, end: p.end };
  o.gems = GEMS.map(g => g[0]).filter(k => Array.isArray(x.gems) && x.gems.includes(k));
  return o;
}
