import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../cheer.js';
import { Q, ORDER } from '../quran.js'; import { HADITH } from '../hadith.js'; import * as L from '../learn.js';
test('data: 38 surahs, 571 ayahs, every word timed in order', () => {
  assert.equal(ORDER.length, 38); let n = 0;
  for (const c of ORDER) for (const a of Q[c].a) { n++; assert.equal(a.t.length, a.w.split('|').length * 2); assert.ok(a.m.length > 5); for (let i = 0; i < a.t.length; i += 2) { assert.ok(a.t[i + 1] >= a.t[i]); if (i) assert.ok(a.t[i] >= a.t[i - 2]); } }
  assert.equal(n, 571);
});
test('every gem has a sourced hadith', () => { for (const [k] of L.GEMS) assert.ok(HADITH[k].q && HADITH[k].src); assert.equal(Object.keys(HADITH).length, L.GEMS.length); });
test('spacing grows, halves on hesitation, restarts on forgetting', () => {
  let x = L.grade(null, 2, 100); assert.equal(x.d, 101); x = L.grade(x, 2, 101); assert.equal(x.d, 103); x = L.grade(x, 2, 103); assert.equal(x.d, 108);
  assert.equal(L.grade(x, 1, 108).d, 111); assert.deepEqual(L.grade(x, 0, 108), { b: 0, l: 108, d: 109 });
  for (let i = 0; i < 20; i++) x = L.grade(x, 2, x.d); assert.equal(x.b, 6);
});
test('slack', () => { const x = { b: 2, l: 100, d: 105 }; assert.equal(L.slack(x, 100), 0); assert.equal(L.slack(x, 105), 1); assert.equal(L.slack(x, 900), 1.5); });
test('choices: right word once, three different options, for every word', () => {
  for (const c of ORDER) Q[c].a.forEach((a, i) => a.w.split('|').forEach((w, j) => { const o = L.choices(Q, c, i, j); assert.equal(o.length, 3); assert.equal(new Set(o.map(L.bare)).size, 3); assert.equal(o.filter(x => x === w).length, 1); }));
});
test('meaning questions have one right answer', () => { let n = 0; for (const c of ORDER) Q[c].a.forEach((a, i) => { const m = L.meaning(Q, c, i); if (m) { n++; assert.equal(new Set(m).size, 3); assert.ok(m.includes(i)); } }); assert.ok(n > 300); });
test('asks end on the last word', () => { for (let n = 1; n < 30; n++) { const a = L.asks(n); assert.equal(a.at(-1), n - 1); assert.equal(new Set(a).size, a.length); } });
test('a learner who never forgets finishes the juz with bounded sessions', () => {
  const S = L.fresh(); S.goal = 2; let day = 20000, worst = 0;
  for (; L.total(S) < 571 && day < 21000; day++) { const p = L.plan(S, Q, ORDER, day); worst = Math.max(worst, p.review.length); p.review.forEach(k => S.a[k] = L.grade(S.a[k], 2, day)); p.fresh.forEach(([c, i]) => S.a[`${c}:${i}`] = L.grade(null, 2, day)); S.days[day] = [p.fresh.length, p.review.length]; }
  assert.equal(L.total(S), 571); assert.ok(worst <= L.CAP); assert.equal(L.plan(S, Q, ORDER, day).fresh.length, 0); console.log('days to finish', day - 20000);
});
test('clean drops junk and keeps good entries', () => {
  const o = L.clean({ cur: 999, goal: 77, a: { '1:0': { b: 1, l: 20000, d: 20002 }, '1:9': { b: 1, l: 1, d: 2 }, '114:0': { b: 1, l: 'x', d: 3 } }, days: { 20000: [1, 0], bad: [1] }, gems: ['irtaq', '<img>'], when: '<b>' }, Q, ORDER);
  assert.deepEqual(Object.keys(o.a), ['1:0']); assert.equal(o.cur, 1); assert.equal(o.goal, 1); assert.deepEqual(o.gems, ['irtaq']); assert.equal(o.when, ''); assert.deepEqual(o.days, { 20000: [1, 0] });
  assert.deepEqual(L.clean(null, Q, ORDER), L.fresh());
});
test('gems come one by one', () => { const S = L.fresh(); assert.equal(L.nextGem(S, Q, ORDER), undefined); S.a['1:0'] = L.grade(null, 2, 1); assert.equal(L.nextGem(S, Q, ORDER), 'irtaq'); });
test('what comes next: the true next ayah is always there, once', () => { let n = 0; for (const c of ORDER) Q[c].a.forEach((a, i) => { const o = L.following(Q, c, i); if (o) { n++; assert.equal(o.filter(j => j === i + 1).length, 1); assert.ok(!o.includes(i)); assert.equal(new Set(o.map(j => L.bare(Q[c].a[j].w))).size, 3); } }); assert.ok(n > 400, String(n)); });
test('heard word: options differ and come from the ayah', () => { let n = 0; for (const c of ORDER) Q[c].a.forEach((a, i) => { const o = L.heard(Q, c, i); if (o) { n++; const w = a.w.split('|'); assert.ok(o.all.includes(o.right)); assert.equal(new Set(o.all.map(j => L.bare(w[j]))).size, 3); } }); assert.ok(n > 350, String(n)); });
test('two choices for children, right word once', () => { const w = Q[1].a[0].w.split('|'); w.forEach((x, j) => { const o = L.choices(Q, 1, 0, j, Math.random, 2); assert.equal(o.length, 2); assert.equal(o.filter(y => y === x).length, 1); }); });
test('a child at one ayah a day finishes, with short sessions and no pile-up', () => {
  const S = L.fresh(); S.kid = true; let day = 20000, left = 0;
  for (; L.total(S) < 571 && day < 21500; day++) { const p = L.plan(S, Q, ORDER, day); assert.ok(p.review.length <= L.KID_CAP); left = Math.max(left, p.left); p.review.forEach(k => S.a[k] = L.grade(S.a[k], 2, day)); p.fresh.forEach(([c, i]) => S.a[`${c}:${i}`] = L.grade(null, 2, day)); S.days[day] = [p.fresh.length, p.review.length]; }
  assert.equal(L.total(S), 571); assert.ok(left <= L.HEAVY); console.log('child: days', day - 20000, 'most left over', left);
});
test('each milestone is celebrated once, the biggest first', () => {
  const S = L.fresh(); assert.deepEqual(C.reached(S), { ayahs: 0, days: 0 });
  Q[78].a.slice(0, 26).forEach((_, i) => S.a[`78:${i}`] = L.grade(null, 2, 1)); [1, 2, 3].forEach(d => S.days[d] = [1, 0]);
  assert.deepEqual(C.reached(S), { ayahs: 25, days: 3 }); C.mark(S); assert.deepEqual(C.reached(S), { ayahs: 0, days: 0 }); assert.deepEqual(S.feats, ['a10', 'a25', 'd3']);
  assert.deepEqual(L.clean({ feats: ['a10', '<b>'], kid: true, good: 4 }, Q, ORDER).feats, ['a10']);
});
test('missions exist for every day', () => { for (let d = 0; d < 30; d++) for (const k of [true, false]) { const m = C.mission(d, k, 'الفيل'); assert.ok(m.length > 10 && !m.includes('{')); } });
test('games vary, fit the ayah, go from gentle to hard and avoid the last ones', () => {
  const gentle = ['veil', 'lamp', 'ear', 'stop'], seen = new Set(), S = L.fresh(); let same = 0, prev = '';
  for (let x = 0; x < 600; x++) { const g = L.draw(8, { lately: S.lately }); assert.ok(g.length >= 2 && g.length <= 3); assert.equal(new Set(g).size, g.length); const h = g.map(y => gentle.includes(y)); assert.deepEqual(h, [...h].sort((a, b) => b - a)); assert.ok(!S.lately.includes(g[0])); same += g.join() === prev; prev = g.join(); seen.add(prev); L.remember(S, g); assert.ok(S.lately.length <= 4); }
  assert.equal(same, 0); assert.ok(seen.size > 40, String(seen.size)); assert.deepEqual(L.draw(1), []); assert.deepEqual(L.draw(2), ['fill']); for (let x = 0; x < 99; x++) assert.ok(!L.draw(9, { kid: true }).includes('veil2'));
  assert.deepEqual(L.clean({ lately: ['ear', '<b>'] }, Q, ORDER).lately, ['ear']);
});
test('speed: three steps in turn, junk refused, and a child always hears the original pace', () => {
  assert.deepEqual([1, 1.5, 2].map(L.faster), [1.5, 2, 1]); assert.equal(L.rate({ kid: false, rate: 2 }), 2); assert.equal(L.rate({ kid: true, rate: 2 }), 1);
  assert.equal(L.clean({ rate: 1.5 }, Q, ORDER).rate, 1.5); for (const r of [9, '2', null, undefined]) assert.equal(L.clean({ rate: r }, Q, ORDER).rate, 1);
});
test('children have their own games, and grown-ups never get them', () => {
  const kids = new Set(), grown = new Set(); for (let x = 0; x < 400; x++) { L.draw(8, { kid: true }).forEach(g => kids.add(g)); L.draw(8).forEach(g => grown.add(g)); }
  assert.deepEqual([...kids].sort(), ['ear', 'fill', 'gap', 'gather', 'lamp', 'stop', 'touch']); assert.ok(!grown.has('touch') && !grown.has('gather')); for (const g of ['veil', 'veil2', 'letters', 'vanish']) assert.ok(grown.has(g) && !kids.has(g));
  for (let x = 0; x < 200; x++) { const g = L.draw(20, { kid: true }); assert.equal(g.length, 2); assert.ok(!g.includes('touch') && !g.includes('gather')); }
});
test('car mode: fills the time, new ayahs three times and then joined, old ones first', () => {
  const len = l => l.reduce((t, k) => t + L.span(Q, k), 0) / 6e4, S = L.fresh();
  for (const m of L.ROADS) { const p = L.drive(S, Q, ORDER, 100, m); assert.ok(len(p.list) >= m && len(p.list) < m + 1.5, `${m} ${len(p.list)}`); }
  let p = L.drive(S, Q, ORDER, 100, 20); assert.deepEqual(p.list.slice(0, 8), ['1:0', '1:0', '1:0', '1:1', '1:1', '1:1', '1:0', '1:1']); assert.equal(p.fresh.length, 5); assert.equal(p.old, 0);
  ['1:0', '1:1', '1:2'].forEach(k => S.a[k] = L.grade(null, 2, 99)); p = L.drive(S, Q, ORDER, 100, 20); assert.deepEqual(p.list.slice(0, 8), ['1:0', '1:1', '1:2', '1:3', '1:3', '1:3', '1:2', '1:3']); assert.equal(p.old, 3);
  for (const c of ORDER) Q[c].a.forEach((_, i) => S.a[`${c}:${i}`] = L.grade(null, 2, 99)); p = L.drive(S, Q, ORDER, 100, 30); assert.deepEqual(p.fresh, []); assert.ok(p.old > 30);
  assert.ok(len(L.drive({ ...L.fresh(), rate: 2 }, Q, ORDER, 100, 10).list) >= 20);
});
test('car mode counts: day kept, one review per ayah a drive, new ayahs wait to be recited', () => {
  const S = L.fresh(); S.a['1:0'] = L.grade(null, 2, 99); for (const n of [1, 2, 3]) { L.repeated(S, '1:0', n, 100); L.repeated(S, '1:1', n, 100); L.repeated(S, '1:2', n, 100); }
  assert.equal(S.rev, 1); assert.deepEqual(S.days[100], [0, 1]); assert.deepEqual(S.heard, ['1:1', '1:2']); assert.equal(L.total(S), 1);
  assert.deepEqual(L.plan(S, Q, ORDER, 100).fresh, [[1, 1], [1, 2]]); S.a['1:1'] = L.grade(null, 2, 100); assert.deepEqual(L.plan(S, Q, ORDER, 100).fresh, [[1, 2]]);
  assert.deepEqual(L.clean({ ...S, heard: ['1:1', '1:2', '<b>'], road: 7 }, Q, ORDER).heard, ['1:2']); assert.equal(L.clean({ road: 7 }, Q, ORDER).road, 20);
});
test('car mode goes on: from the same ayah, then further, never back to the beginning', () => {
  const S = L.fresh(); let p = L.drive(S, Q, ORDER, 100, 20); assert.equal(p.fresh[0], '1:0');
  S.trip = { w: 'day', l: p.list.slice(9), t: {} }; const r = L.resume(S, Q, ORDER, 100, 20); assert.deepEqual(r.list.slice(0, p.list.length - 9), p.list.slice(9)); assert.ok(r.list.length > p.list.length - 9); assert.ok(r.fresh.includes('1:5'), String(r.fresh));
  const s = L.resume(S, Q, ORDER, 100, 10); assert.deepEqual([...s.list, ...s.tail], p.list.slice(9)); assert.ok(s.tail.length);
  p.fresh.forEach(k => S.heard.push(k)); p = L.drive(S, Q, ORDER, 101, 20); assert.equal(p.fresh[0], '1:5');
  // Known ayahs take turns from one drive to the next.
  const T = L.fresh(); for (const c of ORDER.slice(0, 12)) Q[c].a.forEach((_, i) => T.a[`${c}:${i}`] = { b: 1, l: 90, d: 200 }); const one = L.drive(T, Q, ORDER, 100, 10, 'old').list; one.forEach(k => L.repeated(T, k, 1, 100)); const two = L.drive(T, Q, ORDER, 101, 10, 'old').list; assert.ok(!two.slice(0, 10).some(k => one.includes(k)));
  assert.equal(L.drive(T, Q, ORDER, 100, 20, 'new').old, 0); assert.ok(L.drive(T, Q, ORDER, 100, 20, 'new').fresh.length > 5); assert.equal(L.drive(T, Q, ORDER, 100, 20, 'old').fresh.length, 0);
  assert.equal(L.clean({ trip: { w: 'x', l: ['1:0', '<b>', '5:5'], t: { '1:0': 2, z: 1 } } }, Q, ORDER).trip.l.length, 1); assert.equal(L.clean({ trip: { l: [] } }, Q, ORDER).trip, null);
});
test('every way of driving gives something to hear, for any learner', () => {
  const all = {}; for (const c of ORDER) Q[c].a.forEach((_, i) => all[`${c}:${i}`] = { b: 1, l: 90, d: 95 });
  for (const S of [L.fresh(), { ...L.fresh(), heard: Object.keys(all) }, { ...L.fresh(), a: all }, { ...L.fresh(), heard: Q[78].a.slice(0, 12).map((_, i) => `78:${i}`) }]) for (const w of ['day', 'new', 'old']) for (const m of L.ROADS) assert.ok(L.drive(S, Q, ORDER, 100, m, w).list.length > 5);
});
test('the program reaches its goal by its day, starts light, and a missed week is made up', () => {
  for (const to of L.AIMS) for (const m of L.fits(L.fresh(), Q, ORDER, to)) for (const miss of [false, true]) {
    const S = L.fresh(); S.prog = L.program(to, m, 20000); let day = 20000, early = 0, late = 0;
    for (; L.ahead(S, Q, ORDER, to) && day < 21000; day++) { if (miss && day > 20015 && day < 20020) continue; const p = L.plan(S, Q, ORDER, day); p.review.forEach(k => S.a[k] = L.grade(S.a[k], 2, day)); p.fresh.forEach(([c, i]) => S.a[`${c}:${i}`] = L.grade(null, 2, day)); S.days[day] = [p.fresh.length, 0]; if (day < 20007) early += p.fresh.length; else if (day >= 20014 && day < 20021) late += p.fresh.length; L.advance(S, Q, ORDER); }
    console.log(to, m, miss ? 'missed days' : '', 'ends', day - S.prog.end, 'first week', early, 'third', late); assert.ok(process.env.LOOK || day - S.prog.end <= 0, `${to} ${m}`); if (!miss && !process.env.LOOK) assert.ok(early <= late || early <= 7);
  }
});
test('stages end on the day of the goal; the choice of the day is respected', () => {
  const S = L.fresh(); S.prog = L.program(78, 12, 100); const g = L.stages(S, Q, ORDER, 100); assert.equal(g.length, 38); assert.equal(g.at(-1).day, S.prog.end); assert.equal(g[0].c, 1);
  Q[1].a.forEach((_, i) => S.a[`1:${i}`] = { b: 1, l: 90, d: 95 }); L.advance(S, Q, ORDER); assert.equal(S.cur, 114); const n = L.plan(S, Q, ORDER, 100, false, 'new'), o = L.plan(S, Q, ORDER, 100, false, 'old');
  assert.equal(n.review.length, 0); assert.equal(n.fresh.length, 3); assert.equal(o.fresh.length, 0); assert.equal(o.review.length, 7); assert.ok(L.clean(S, Q, ORDER).prog.end === S.prog.end); assert.equal(L.clean({ prog: { to: 5 } }, Q, ORDER).prog, null); assert.equal(L.clean({}, Q, ORDER).classic, true);
});
