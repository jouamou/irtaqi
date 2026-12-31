import { Q, ORDER, BASMALA } from './quran.js';
import { HADITH } from './hadith.js';
import * as L from './learn.js';
import * as M from './motion.js';
import * as C from './cheer.js';
import * as K from './kite.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), tabs = $('#tabs'), dlg = $('#dlg'), file = $('#file'), body = document.body;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('ar-EG', { useGrouping: false }), ar = n => nf.format(n), pr = new Intl.PluralRules('ar');
// forms: one, two, few (3 to 10), many (11 and up)
const count = (n, [one, two, few, many]) => n === 1 ? one : n === 2 ? two : `${ar(n)} ${pr.select(n) === 'few' ? few : many}`;
const AYAT = ['آية واحدة', 'آيتان', 'آيات', 'آية'], AYAT_G = ['آية واحدة', 'آيتين', 'آيات', 'آية'], DAYS_G = ['يومًا واحدًا', 'يومين', 'أيام', 'يومًا'];
const WHEN = { fajr: 'بعد الفجر', dhuhr: 'بعد الظهر', asr: 'بعد العصر', maghrib: 'بعد المغرب', isha: 'بعد العشاء', sleep: 'قبل النوم' };

/* ---------- state ---------- */
let S = L.fresh(), tab = 'home', ses = null;
// Several learners can share a device. The first keeps the original key, so older progress stays in place.
const slot = id => id ? `irtaqi-${id}` : 'irtaqi', load = id => { try { return L.clean(JSON.parse(localStorage.getItem(slot(id))), Q, ORDER); } catch { return L.fresh(); } };
let F = { cur: 0, list: [{ id: 0, name: '' }] };
try { const x = JSON.parse(localStorage.getItem('irtaqi-family')), l = x.list.filter(m => Number.isInteger(m.id) && m.id >= 0).map(m => ({ id: m.id, name: String(m.name || '').slice(0, 20) })); if (l.length) F = { cur: l.some(m => m.id === x.cur) ? x.cur : l[0].id, list: l }; } catch { /* one learner */ }
S = load(F.cur);
const day = () => L.today();
const saveF = () => { try { localStorage.setItem('irtaqi-family', JSON.stringify(F)); } catch { toast('تعذّر الحفظ على هذا الجهاز'); } };
function save() { try { localStorage.setItem(slot(F.cur), JSON.stringify(S)); } catch { toast('تعذّر الحفظ على هذا الجهاز'); } }
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
const at = k => k.split(':').map(Number), key = (c, i) => `${c}:${i}`, words = (c, i) => Q[c].a[i].w.split('|');

/* ---------- drawing ---------- */
const I = { car: 'M3.500 17v-4.500l2-5.500c.3-.8.900-1.200 1.700-1.200h9.600c.8 0 1.400.4 1.700 1.200l2 5.500V17zM3.500 12.500h17M5.500 17v2.500M18.500 17v2.500M7 14.800h1.500M15.500 14.800H17', pause: 'M7 5.500h3.500v13H7zM13.500 5.500H17v13h-3.500z', gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5v5M8 14.5v5', x: 'M6 6l12 12M18 6L6 18', play: 'M8 5.500v13l11-6.500z', stop: 'M7 7h10v10H7z', ladder: 'M7 3v18M17 3v18M7 7.500h10M7 12h10M7 16.500h10', sun: 'M12 3c2 3 2 5 0 7-2-2-2-4 0-7zM12 21c2-3 2-5 0-7-2 2-2 4 0 7zM3 12c3-2 5-2 7 0-2 2-4 2-7 0zM21 12c-3-2-5-2-7 0 2 2 4 2 7 0z', knot: 'M3 12h5M16 12h5M8 12a4 4 0 118 0 4 4 0 11-8 0z', down: 'M7 10l5 5 5-5', flower: 'M12 21v-9M12 12c-4 0-6-2-6-6 4 0 6 2 6 6zM12 12c4 0 6-2 6-6-4 0-6 2-6 6zM12 18c-2.500 0-4-1-4.500-3M12 18c2.500 0 4-1 4.500-3', kite: 'M12 2l6 7-6 10-6-10zM6 9h12M12 2v17M12 19c3 0 0 3 3 3', fast: 'M3 5.500v13l9-6.500zM12 5.500v13l9-6.500z', two: 'M8 20v-7M8 13c-3 0-4.500-1.700-4.500-5C6.500 8 8 9.700 8 13zM8 13c3 0 4.500-1.700 4.500-5C9.500 8 8 9.700 8 13zM17 20v-5M17 15c-2 0-3-1.200-3-3.500 2 0 3 1.200 3 3.500zM17 15c2 0 3-1.200 3-3.500-2 0-3 1.200-3 3.500z' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const f1 = n => n.toFixed(1), pol = (r, a) => `${f1(r * Math.sin(a))} ${f1(-r * Math.cos(a))}`;
// The shamsa has exactly one petal per ayah, so every surah gets its own.
function shamsa(c, fresh = [], all = false) {
  const on = all ? Q[c].a.map(() => true) : L.known(S, c, Q), n = on.length, two = n > 9;
  const petals = on.map((k, i) => {
    const a = i * 2 * Math.PI / n, odd = Math.min(i, n - i) % 2, tip = two && odd ? 76 : 95, w = Math.min(.62, Math.PI / n * (two ? 1.75 : 1.5)), mid = two && odd ? 50 : 62; // mirrored, so odd counts stay balanced
    return `<path data-i="${i}" class="petal ${k ? 'k' + odd : 'off'}${fresh.includes(i) ? ' born' : ''}" d="M${pol(27, a)}Q${pol(mid, a - w)} ${pol(tip, a)}Q${pol(mid, a + w)} ${pol(27, a)}Z"/>`;
  }).join('');
  const hub = Array.from({ length: 16 }, (_, i) => pol(i % 2 ? 13 : 18, i * Math.PI / 8)).join('L');
  return `<g class="${on.every(Boolean) ? 'full' : ''}${fresh.length && on.every(Boolean) ? ' whole' : ''}">${petals}<path class="hub" d="M${hub}Z"/></g>`;
}
const shamsaSvg = (c, cls = '', all) => `<svg class="${cls}" viewBox="-107 -107 214 214" aria-hidden="true">${shamsa(c, [], all)}</svg>`;

// The ladder: a window of six rungs. A rung sags as its review gets closer.
function scene(c, fresh = []) {
  const on = L.known(S, c, Q), n = on.length, now = on.indexOf(false);
  if (S.kid) return K.scene(on.map((got, i) => { const k = key(c, i), due = got && S.a[k].d <= day(); return { key: k, got, due, fresh: fresh.includes(i), num: ar(i + 1), label: `الآية ${ar(i + 1)}، ${got ? due ? 'عقدتها ارتخت، نراجعها' : 'محفوظة' : 'التالية'}` }; }), { c, name: Q[c].name, was: on.filter(Boolean).length - fresh.length });
  const show = Math.min(6, n);
  const mid = fresh.length ? Math.max(...fresh) : now < 0 ? n - 1 : now, from = Math.max(0, Math.min(n - show, mid - 3)), t = day();
  const X = y => 58 + (y - 150) * .16, Y = j => 448 - (j + .5) * (250 / show);
  const rungs = Array.from({ length: show }, (_, j) => {
    const i = from + j, y = Y(j), h = X(y), l = 180 - h, r = 180 + h, x = S.a[key(c, i)], drop = x ? 3 + 17 * L.slack(x, t) : 3, d = `M${f1(l)} ${f1(y)}Q180 ${f1(y + drop * 2)} ${f1(r)} ${f1(y)}`, nx = r + 28;
    const cls = x ? 'got' : i === now ? 'next' : 'wait', state = x ? (x.d <= t ? 'محفوظة، حان وقت مراجعتها' : 'محفوظة') : i === now ? 'التالية' : 'لم تُحفظ بعد';
    return `<g class="rung ${cls}${fresh.includes(i) ? ' fresh' : ''}" role="button" tabindex="0" data-ayah="${key(c, i)}" data-l="${f1(l)}" data-r="${f1(r)}" data-y="${f1(y)}" data-drop="${f1(drop)}" aria-label="الآية ${ar(i + 1)}، ${state}"><rect class="hit" x="${f1(l)}" y="${f1(y - 18)}" width="${f1(nx - l + 20)}" height="40"/><path class="line" d="${d}" pathLength="1"/><text class="num" x="${f1(nx)}" y="${f1(y + (cls === 'next' ? 9 : 5))}">${ar(i + 1)}</text></g>`;
  }).join('');
  return `<svg class="scene" viewBox="0 0 360 462" role="group" aria-label="سلّم سورة ${Q[c].name}">${Array.from({ length: 9 }, (_, i) => `<circle class="halo" cx="180" cy="88" r="${96 + i * 34}" stroke-opacity="${(.2 - i * .02).toFixed(2)}"/>`).join('')}<path class="rail" d="M${180 - X(178)} 178L${180 - X(462)} 462M${180 + X(178)} 178L${180 + X(462)} 462"/><g transform="translate(180 88) scale(.84)">${shamsa(c, fresh)}</g><g class="rungs">${rungs}</g></svg>`;
}

// The garden: the stem rises with the ayahs learnt, its leaves show how firm they are, and it leans when a review is due.
function plant(c) {
  const on = L.known(S, c, Q), k = on.filter(Boolean).length, n = on.length, t = day(), b = L.firmness(S, c, Q);
  if (S.kid) return K.small(c, k, n, k ? Q[c].a.filter((_, i) => S.a[key(c, i)]?.d <= t).length / k : 0);
  if (!k) return '<svg viewBox="0 0 120 176" aria-hidden="true"><path class="earth" d="M0 166H120"/><ellipse class="seed" cx="60" cy="161" rx="4" ry="5.500"/></svg>';
  const lean = Q[c].a.filter((_, i) => S.a[key(c, i)]?.d <= t).length / k, h = 34 + 78 * k / n, side = c % 2 ? 1 : -1, x = 60 + side * 24 * lean, y = 166 - h + 20 * lean, sc = .24 + .17 * k / n;
  const at = u => { const v = 1 - u, cy = 166 - h * .95; return [v * v * 60 + 2 * v * u * 60 + u * u * x, v * v * 166 + 2 * v * u * cy + u * u * y]; };
  const leaves = Array.from({ length: Math.min(6, Math.round(b)) }, (_, j) => { const [lx, ly] = at(.14 + j * .1), d = j % 2 ? 1 : -1; return `<path class="leaf" d="M${f1(lx)} ${f1(ly)}q${d * 7} -13 ${d * 19} -11q${d * -5} 11 ${d * -19} 11z"/>`; }).join('');
  return `<svg viewBox="0 0 120 176" aria-hidden="true"><path class="earth" d="M0 166H120"/><g class="stem"><path class="stalk" d="M60 166Q60 ${f1(166 - h * .95)} ${f1(x)} ${f1(y)}"/>${leaves}<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(side * 38 * lean)}) scale(${sc.toFixed(2)})"><circle class="behind" r="17"/>${shamsa(c)}</g></g></svg>`;
}
// One seed per ayah or day, laid out the way a sunflower packs its seeds.
const seeds = n => { const c = 94 / Math.sqrt(n), d = Math.min(9, c * .44); return `<svg class="hero" viewBox="-107 -107 214 214" aria-hidden="true"><g class="turn">${Array.from({ length: n }, (_, k) => { const q = c * Math.sqrt(k + .5), a = k * 2.399963; return `<circle cx="${f1(q * Math.cos(a))}" cy="${f1(q * Math.sin(a))}" r="${f1(d)}"/>`; }).join('')}</g></svg>`; };
// Days are rays, like a rising sun.
const rays = n => `<svg class="hero" viewBox="-107 -107 214 214" aria-hidden="true"><g class="turn">${Array.from({ length: n }, (_, k) => { const a = k * 2 * Math.PI / n; return `<path d="M${pol(44, a)}L${pol(k % 2 && n > 14 ? 78 : 98, a)}" stroke-width="${f1(Math.min(9, 150 / n))}"/>`; }).join('')}<circle r="30"/></g></svg>`;

/* ---------- recitation ---------- */
const au = new Audio(); au.crossOrigin = 'anonymous'; au.preload = 'auto';
let run = 0, stopNow = () => {}, mic = null, tempo = () => {};
if ('preservesPitch' in au) au.preservesPitch = true; // faster, but in the sheikh's own voice
const url = (c, i) => `https://everyayah.com/data/Husary_Muallim_128kbps/${String(c).padStart(3, '0')}${String(i + 1).padStart(3, '0')}.mp3`;
// Fetch today's recitations ahead, one at a time, so the session also works offline.
const keep = list => { if (navigator.serviceWorker?.controller && !navigator.connection?.saveData) list.reduce((p, [c, i]) => p.then(() => fetch(url(c, i)).then(() => {}, () => {})), Promise.resolve()); };
function hush() { run++; au.pause(); stopNow(); stopNow = tempo = () => {}; mic?.(); mic = null; }
// Plays an ayah, or one word of it, and lights each word as the sheikh reaches it.
function recite(c, i, { box, btn, word = -1, to = 0, then } = {}) {
  hush(); const me = run, t = Q[c].a[i].t, last = t.at(-1), spans = box ? $$('.w', box) : [], label = btn && $('span', btn), idle = label?.textContent;
  let lit = -2; const voice = word < 0 ? box : null, stage = box?.closest('.stage');
  const paint = j => { if (j === lit) return; lit = j; spans.forEach((s, x) => { s.classList.toggle('now', x === j); s.classList.toggle('said', x < j); }); if (voice && j >= 0) M.ring(stage); };
  voice?.classList.add('voice');
  if (btn) { btn.classList.add('on'); btn.dataset.on = '1'; $('path', btn).setAttribute('d', I.stop); label.textContent = 'استمع'; }
  let pause, was = 1; tempo = () => { au.defaultPlaybackRate = au.playbackRate = L.rate(S); pause?.updatePlaybackRate?.(L.rate(S) / was); }; stopNow = () => { paint(-1); voice?.classList.remove('voice'); pause?.cancel?.(); if (btn) { btn.classList.remove('on'); delete btn.dataset.on; $('path', btn).setAttribute('d', I.play); label.textContent = idle; } };
  const end = () => { if (me !== run) return; hush(); then?.(); };
  const fail = () => { if (me === run) { hush(); toast('تعذّر تشغيل التلاوة. تأكد من الاتصال'); } };
  au.onended = end; au.onerror = fail;
  const tick = () => {
    if (me !== run) return; const ms = au.currentTime * 1000;
    if (word >= 0) { paint(word); if (ms >= t[word * 2 + 1] + 60) return end(); }
    else { let j = -1; for (let k = 0; k < t.length; k += 2) if (ms >= t[k]) j = k / 2; if (to && ms >= t[to * 2 - 1]) return end(); const mine = ms > last + 250; if (mine) voice?.classList.remove('voice'); paint(mine ? -1 : j); if (label) label.textContent = mine ? 'ردّد الآن' : 'استمع'; if (mine && btn && !pause) { was = L.rate(S); pause = M.drain(btn, (au.duration * 1000 - ms) / was) || true; } }
    requestAnimationFrame(tick);
  };
  au.src = url(c, i); tempo();
  if (word > 0) au.addEventListener('loadedmetadata', () => { if (me === run) au.currentTime = t[word * 2] / 1000; }, { once: true });
  au.play().then(() => { if (me === run) requestAnimationFrame(tick); }, e => { if (e.name === 'NotAllowedError') { if (me === run) hush(); } else fail(); });
}
const times = r => `<span dir="ltr">${ar(r)}×</span>`, speedName = r => `سرعة التلاوة: ${r === 1 ? 'العادية' : r === 2 ? 'ضعف العادية' : 'مرة ونصف'}. المس للتغيير`;
const speedBtn = () => S.kid ? '' : `<button class="speed" data-speed aria-label="${speedName(S.rate)}" ${S.rate > 1 ? 'data-fast' : ''}>${ic('fast')}${times(S.rate)}</button>`;
document.addEventListener('click', e => { if (!e.target.closest?.('[data-speed]')) return; S.rate = L.faster(S.rate); save(); tempo(); $$('[data-speed]').forEach(b => { b.toggleAttribute('data-fast', S.rate > 1); b.setAttribute('aria-label', speedName(S.rate)); $('span', b).textContent = `${ar(S.rate)}×`; }); });
const playBtn = (id, t = 'استماع') => `<div class="player"><button class="play" id="${id}">${ic('play')}<span>${t}</span></button>${speedBtn()}</div>`;
const wirePlay = (id, box, c, i) => { const b = $('#' + id); b.onclick = () => b.dataset.on ? hush() : recite(c, i, { box: box(), btn: b }); return b; };

const first = w => w.replace(/[^\u0621-\u064A\u0671]/g, '')[0].replace('ٱ', 'ا');
const ayah = (c, i, { hide = () => false, ask = -1, cls = '', id = '', hint = false } = {}) => { const w = words(c, i), z = w.length <= 4 ? 's' : w.length > 9 ? 'l' : ''; return `<p class="quran ayah ${z} ${cls}" ${id ? `id="${id}"` : ''}>${w.map((x, j) => `<span class="w${hide(j) ? ' hid' : ''}${j === ask ? ' ask' : ''}" data-w="${j}"${hint ? ` data-l="${first(x)}"` : ''}${hide(j) ? ' data-veil' : ''}${hide(j) ? ' role="button" tabindex="0" aria-label="كلمة مستورة"' : ''}>${x}</span>`).join(' ')} <span class="end">\u06DD${ar(i + 1)}</span></p>`; };
const basmala = (c, i) => i === 0 && c !== 1 ? `<p class="quran bas">${BASMALA}</p>` : '';
const reveal = s => { s.classList.remove('hid', 'ask'); for (const a of ['aria-label', 'role', 'tabindex', 'data-veil']) s.removeAttribute(a); };
// Veils lift for a moment under a tap, or one after another as a finger sweeps along the line.
const timers = new WeakMap();
function lift(s) { if (!s?.isConnected) return; s.classList.remove('hid'); clearTimeout(timers.get(s)); timers.set(s, setTimeout(() => s.hasAttribute('data-veil') && s.classList.add('hid'), 1500)); }
function peeks(box) {
  const go = e => { if (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons) return; lift(document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-veil]')); };
  box.classList.add('sweep'); box.onpointerdown = box.onpointermove = go; $$('.hid', box).forEach(s => s.onclick = () => lift(s));
}
const openAll = box => { const h = $$('[data-veil]', box); h.forEach(w => { reveal(w); w.onclick = null; }); M.rise(h); };

/* ---------- screens ---------- */
function dress(sky, bare) {
  body.classList.toggle('sky', sky); body.classList.toggle('bare', bare); tabs.hidden = bare;
  $('meta[name=theme-color]').content = getComputedStyle(body).getPropertyValue('--ground').trim();
}
const TABS = [['home', 'ladder', 'الورد'], ['suras', 'flower', 'البستان'], ['firm', 'knot', 'ثباتي']], KID_TABS = [['home', 'kite', 'طائرتي'], ['suras', 'sun', 'سمائي'], ['firm', 'knot', 'أيامي']];
const plain = () => !S.kid && S.classic; // the classic way: listen, repeat, recite, and nothing else
const theme = () => { M.quiet(plain()); document.documentElement.dataset.size = S.size; document.documentElement.toggleAttribute('data-kid', S.kid); };
function bar() {
  if (tabs.dataset.kid !== String(S.kid)) { tabs.dataset.kid = S.kid; tabs.innerHTML = `<div>${(S.kid ? KID_TABS : TABS).map(([k, i, t]) => `<button class="tab" data-tab="${k}">${ic(i)}${t}</button>`).join('')}<i></i></div>`; }
  $$('.tab', tabs).forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('i', tabs).style.transform = `translateX(${-100 * TABS.findIndex(t => t[0] === tab)}%)`;
}
function render() {
  theme(); hush(); if (!S.ready) return intro(F.list.length > 1 ? 1 : 0); if (ses) return step();
  dress(tab === 'home', false); ({ home, suras, firm })[tab]();
  bar();
}
tabs.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); scrollTo(0, 0); } };

const zero = n => n ? ar(n) : '–'; // the Arabic zero alone reads as a stray dot
const tasks = (r, n) => [r && `مراجعة ${count(r, AYAT_G)}`, n && (n === 1 ? 'آية جديدة' : n === 2 ? 'آيتان جديدتان' : `${ar(n)} آيات جديدة`)].filter(Boolean).join('، و');
// Said about what was really done in this wird, not in general.
function word(end) {
  const n = end.fresh.length + end.rev; if (end.passed && !n) return `أضفت ${count(end.passed, AYAT_G)} إلى محفوظك.`;
  if (S.kid) return end.away ? 'أهلًا برجوعك! الرجوع شجاعة.' : end.slips ? 'حاولت مرة أخرى ونجحت. أحسنت!' : end.fresh.length ? 'سمّعها لمن تحب في البيت.' : 'شددت العقد، وحفظك صار أثبت.';
  if (end.away) return 'رجعت بعد انقطاع، والرجوع أصعب خطوة. بارك الله فيك.';
  if (end.slips) return 'تعثّرت ثم أعدت المحاولة، وهكذا يثبت الحفظ.';
  return n > 1 && end.firm === n ? `${count(n, AYAT)} من حفظك دون تردّد. بارك الله فيك.` : end.fresh.length ? 'اقرأ بما حفظته اليوم في صلاتك القادمة.' : 'راجعت ما حان وقته، والحفظ يثبت بالتعاهد.';
}
const who = () => F.list.find(m => m.id === F.cur)?.name || '';
// Today's choice: follow the program, learn something new, or revise. It returns to the program the next day.
let way = 'day'; const WAYS = [['day', 'البرنامج'], ['new', 'جديد'], ['old', 'مراجعة']];
const AIM = { 93: 'من الناس إلى الضحى', 87: 'من الناس إلى الأعلى', 78: 'جزء عمّ كاملًا' }, TERM = { 1: 'شهر', 3: '٣ أشهر', 6: '٦ أشهر', 12: 'سنة' };
const date = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat('ar-EG', { ...o, timeZone: 'UTC' }).format(new Date(d * 864e5));
const daily = (to, m) => { const n = Math.max(1, Math.round(L.ahead(S, Q, ORDER, to) / (m * 30.44))); return `${count(n, AYAT)} في اليوم`; };
function another(then) {
  const l = ORDER.filter(c => !L.done(S, c, Q));
  sheet('أي سورة تتعلّم؟', `<div class="chips" id="sr">${l.map(c => { const k = L.known(S, c, Q).filter(Boolean).length; return `<button class="chip" data-v="${c}" aria-pressed="${c === S.cur}">${Q[c].name} <small>${k ? `${ar(k)} من ${ar(Q[c].a.length)}` : ar(Q[c].a.length)}</small></button>`; }).join('')}</div>`);
  pick($('#sr'), v => { S.cur = +v; save(); leave(() => then()); });
}
// The goal, the day to reach it by, and every surah on the way as a stage.
const METHOD = () => `<div id="mt"><p class="lab">طريقة التعلّم</p>${seg('طريقة التعلّم', [[1, 'كلاسيكية'], [0, 'بالألعاب']], +S.classic)}<p class="soft small">الكلاسيكية: استماع وترديد ثم تسميع، بلا ألعاب.</p></div>`;
const wireMethod = () => pick($('#mt .chips'), v => { S.classic = v === '1'; save(); theme(); });
function mine() {
  const open = ORDER.length && L.AIMS.filter(a => L.ahead(S, Q, ORDER, a)); let to = open.includes(S.prog?.to) ? S.prog.to : open.at(-1), m = S.prog?.m, set = false;
  const draw = () => {
    const fit = to ? L.fits(S, Q, ORDER, to) : []; if (!fit.includes(m)) m = fit.includes(6) ? 6 : fit.at(-1);
    const same = S.prog && S.prog.to === to && S.prog.m === m && !set, pr = same ? S.prog : to && L.program(to, m, day()), all = L.aimed(ORDER, to || 78).flatMap(c => L.known(S, c, Q));
    sheet('برنامجي', to ? `<div id="to"><p class="lab">الهدف</p>${seg('الهدف', open.map(a => [a, AIM[a]]), to)}</div><div id="mo"><p class="lab">المدة</p>${seg('المدة', fit.map(x => [x, TERM[x]]), m)}</div>
    <div class="mean"><b>${date(pr.end)}</b><p>نحو ${daily(to, Math.max(1, pr.end - day()) / 30.44)}، تبدأ أخفّ في أول أسبوعين. وإن فاتك يوم توزّع نصيبه على ما بقي.</p>${same && L.late(S, Q, ORDER, day()) ? '<p>الباقي كثير على هذا الموعد. اختر مدة أطول ليخفّ الورد.</p>' : ''}</div>
    ${same && !L.late(S, Q, ORDER, day()) ? '' : '<button class="btn" id="set">اعتماد البرنامج</button>'}<div><p class="lab">المراحل</p><div class="gems stages">${goal('المحفوظ من الهدف', all.filter(Boolean).length, all.length)}${L.stages(S, Q, ORDER, day(), pr).filter(x => x.day).map((x, n) => `<div class="stagec${n ? '' : ' now'}"><b>${Q[x.c].name}</b><span>${date(x.day, { day: 'numeric', month: 'long' })}</span></div>`).join('')}</div></div>${METHOD()}${S.prog ? '<button class="btn plain" id="off">بلا موعد</button>' : ''}`
      : `<p>اكتمل جزء عمّ. وردك الآن مراجعة تثبّته.</p>${METHOD()}`);
    wireMethod(); if (!to) return;
    const keep = f => v => { const y = dlg.scrollTop; f(+v); draw(); dlg.scrollTop = y; };
    pick($('#to .chips'), keep(v => { to = v; })); pick($('#mo .chips'), keep(v => { m = v; set = S.prog?.m === v && L.late(S, Q, ORDER, day()); }));
    if ($('#set')) $('#set').onclick = () => { S.prog = pr; if (!L.aimed(ORDER, to).includes(S.cur) || L.done(S, S.cur, Q)) S.cur = L.aimed(ORDER, to).find(c => !L.done(S, c, Q)); way = 'day'; save(); leave(render); toast('بدأ برنامجك'); };
    if ($('#off')) $('#off').onclick = () => { S.prog = null; save(); leave(render); };
  };
  draw();
}
function home(end) {
  const free = !S.kid && L.total(S) > 0; if (!free) way = 'day';
  const p = L.plan(S, Q, ORDER, day(), false, way), n = p.review.length + p.fresh.length, more = L.nextNew(S, Q, ORDER, 1);
  const c = end?.c ?? S.cur, last = Math.max(0, ...Object.keys(S.days).map(Number)), away = last && day() - last > 3;
  const size = Q[c].a.length, got = L.known(S, c, Q).filter(Boolean).length, rest = size - got; let h, t, b;
  if (end) {
    const k = end.fresh.length;
    h = end.full ? `اكتملت سورة ${Q[c].name}` : k ? (k === 1 ? 'صعدت درجة' : k === 2 ? 'صعدت درجتين' : `صعدت ${ar(k)} درجات`) : end.passed && !end.rev ? 'زاد محفوظك' : 'ثبتت الدرجات';
    if (S.kid && !end.full && !(end.passed && !k && !end.rev)) h = k ? 'ارتفعت طائرتك!' : 'طائرتك ثابتة في السماء';
    t = word(end); b = `<button class="btn" id="ok">${end.gem ? (S.kid ? 'هدية تنتظرك' : plain() ? 'حديث جديد' : 'برعم جديد ينتظرك') : 'تم'}</button>`;
  } else if (n) {
    const min = Math.max(1, Math.round(p.review.length * .35 + p.fresh.reduce((t, f) => t + (S.heard.includes(key(...f)) ? .6 : 2.3), 0)));
    h = way === 'new' ? 'تعلّم الجديد' : way === 'old' ? 'مراجعة المحفوظ' : away ? 'أهلًا بعودتك' : who() ? `ورد ${esc(who())}` : 'ورد اليوم'; t = `${tasks(p.review.length, p.fresh.length)}. ${min === 1 ? 'نحو دقيقة' : min === 2 ? 'نحو دقيقتين' : `نحو ${ar(min)} ${min <= 10 ? 'دقائق' : 'دقيقة'}`}${S.when && !away ? `، ${WHEN[S.when]}` : ''}.`;
    if (S.kid && !away) h = who() ? `هيا نطير يا ${esc(who())}` : 'هيا نطير';
    b = `<button class="btn" id="go">${S.kid ? 'هيا!' : way === 'new' ? 'بدء التعلّم' : way === 'old' ? 'بدء المراجعة' : 'بدء الورد'}</button>`; if (way === 'new') t = `${t.replace(/\.$/, '')}، من سورة ${Q[p.fresh[0][0]].name}.`;
  } else {
    const tm = L.plan({ ...S, days: {} }, Q, ORDER, day() + 1), todo = S.goodDay !== day(), f = tm.fresh[0], extra = more.length && !free ? '<button class="btn alt" id="more">آية إضافية</button>' : '';
    h = !more.length ? 'اكتمل جزء عمّ' : todo ? 'مهمة اليوم' : 'تم ورد اليوم';
    t = todo ? C.mission(day(), S.kid, Q[c].name) : `غدًا: ${tasks(tm.review.length, tm.fresh.length) || 'لا شيء مستحق'}.${f ? ` والآية الجديدة تبدأ بكلمة <span class="quran peek">${words(...f)[0]}</span>` : ''}`;
    b = todo ? `<div class="duo"><button class="btn" id="did">أنجزتها</button>${extra}</div>` : extra;
  }
  const aim = end || S.kid ? '' : way === 'new' ? '<button class="know aim" id="sw">سورة أخرى</button>' : way === 'day' && more.length ? `<button class="know aim" id="aim">${!S.prog ? 'ضع هدفًا وموعدًا' : !L.ahead(S, Q, ORDER, S.prog.to) ? 'بلغت هدفك، اختر هدفًا جديدًا' : `${AIM[S.prog.to]}، ${date(S.prog.end)}`}</button>` : '';
  app.innerHTML = `<div class="home"><div class="top"><button class="where" id="where" aria-label="سورة ${Q[c].name}، تفاصيل السورة"><span>${Q[c].name} <small>${!got ? count(size, AYAT) : rest && rest < 4 ? `بقيت ${count(rest, AYAT)}` : `${ar(got)} من ${ar(size)}`}</small></span></button><button class="ib" id="car" aria-label="وضع السيارة">${ic('car')}</button><button class="ib" id="fam" aria-label="المتعلّمون في هذا الجهاز">${ic('two')}</button></div>${scene(c, end?.fresh)}<section class="panel" aria-live="polite"><h2>${h}</h2><p>${t}</p>${aim}${!end && free ? `<div id="wy">${seg('ما تريده اليوم', WAYS, way)}</div>` : ''}${b}</section></div>`;
  $('#where').onclick = () => sura(c); $('#fam').onclick = family; $('#car').onclick = () => garage();
  const gust = S.kid && K.fly($('.scene'), k => ayahSheet(...at(k))), pluck = S.kid || M.strings($('.scene'), k => ayahSheet(...at(k)));
  if (S.kid) { if (end) setTimeout(() => { if (!$('.kite')) return; gust(); M.scatterFrom($('.kite'), 10 + 6 * end.fresh.length, .8); }, 900); }
  else if (end?.fresh.length) { M.climb($('.rungs'), 250 / Math.min(6, size)); end.fresh.forEach((i, n) => setTimeout(() => { pluck(key(c, i)); if (!n) M.scatterFrom($('.fresh .line'), 10 + 4 * end.fresh.length, .8); }, 1050 + n * 140)); }
  else if (end) Q[c].a.forEach((_, i) => setTimeout(() => pluck(key(c, i)), 250 + i * 70));
  if ($('#wy')) pick($('#wy .chips'), v => { way = v; if (way === 'new') { L.advance(S, Q, ORDER); save(); } home(); }); if ($('#aim')) $('#aim').onclick = mine; if ($('#sw')) $('#sw').onclick = () => another(home);
  if ($('#go')) $('#go').onclick = () => plain() ? begin(p) : still(p); if ($('#more')) $('#more').onclick = () => begin({ ...L.plan(S, Q, ORDER, day(), true), review: [] });
  if ($('#did')) $('#did').onclick = e => { M.scatterFrom(e.currentTarget, 26); buzz(); S.good++; S.goodDay = day(); save(); render(); $('.panel h2').textContent = 'تقبّل الله منك'; };
  if ($('#ok')) $('#ok').onclick = () => end.gem ? bud(end.gem) : render();
  if (!end) keep([...p.review.map(at), ...L.nextNew(S, Q, ORDER, 4)]);
}

/* ---------- celebrations ---------- */
// Full screen, for a finished surah or a milestone. Touching the screen throws petals.
function feast(f, then) {
  dress(true, true); const c = f.sura;
  const [art, h, t] = f.juz ? [shamsaSvg(78, 'hero', true), 'اكتمل جزء عمّ', 'الحمد لله الذي بنعمته تتم الصالحات.'] : c && S.kid ? [K.sailSvg(c, 'hero'), `وصلت طائرة سورة ${Q[c].name}!`, 'حفظت السورة كلها. اقرأ بها في صلاتك.'] : c ? [shamsaSvg(c, 'hero', true), `اكتملت سورة ${Q[c].name}`, 'كل ورقة هنا آية حفظتها. اقرأ بها في صلاتك القادمة.']
    : f.ayahs ? [S.kid ? K.flock(f.ayahs) : seeds(f.ayahs), `${count(f.ayahs, AYAT)} في حفظك`, S.kid ? 'كل طائرة هنا آية حفظتها أنت!' : 'كل نقطة هنا آية حفظتها أنت.'] : [rays(f.days), `واظبت ${count(f.days, DAYS_G)}`, 'كل شعاع يوم جئت فيه، ولو لدقائق.'];
  const also = [(c || f.juz) && f.ayahs && `وفي حفظك الآن ${count(f.ayahs, AYAT)}.`, (c || f.juz || f.ayahs) && f.days && `وواظبت ${count(f.days, DAYS_G)}.`].filter(Boolean).join(' ');
  app.innerHTML = `<div class="feast"><div class="sky-art">${art}</div><h1 tabindex="-1">${h}</h1><p>${t}${also ? ` ${also}` : ''}</p><p class="soft hint">${S.kid ? 'المس السماء وأطلق الطائرات' : 'المس الشاشة وانثر الأوراق'}</p><button class="btn" id="nx">متابعة</button></div>`;
  scrollTo(0, 0); $('.feast h1').focus({ preventScroll: true }); buzz();
  const ps = $$('.hero .petal'); if (ps.length) M.bloom(ps); M.turnIn($('.hero .turn') || $('.hero g')); M.rise($$('.feast h1, .feast p, .feast .btn'), 110, 900);
  const box = $('.feast'); box.onpointerdown = e => { if (!e.target.closest('button')) M.scatter(e.clientX, e.clientY, 9, .8); };
  [350, 900, 1500].forEach((ms, i) => setTimeout(() => box.isConnected && M.scatterFrom($('.hero'), 16 + i * 6, 1.1), ms));
  $('#nx').onclick = then;
}
// A hadith comes folded in a bud, and opens under the learner's own hand.
function bud(k) {
  dress(true, true); let n = 0;
  if (plain()) { app.innerHTML = `<div class="feast"><div class="sky-art"><div><p class="hadith">«${esc(HADITH[k].q)}»</p><p class="soft small">${HADITH[k].src}</p></div></div><button class="btn" id="nx">تم</button></div>`; $('#nx').onclick = render; return; }
  app.innerHTML = `<div class="feast bud"><button class="sky-art" id="bud" aria-label="${S.kid ? 'طائرة مطويّة، المسها لتنفتح' : 'برعم، المسه ليتفتح'}">${S.kid ? K.sailSvg(94, 'hero') : `<svg class="hero" viewBox="-107 -107 214 214" aria-hidden="true"><path class="stalk" d="M0 20Q6 70 0 128"/>${shamsa(94, [], true)}</svg>`}</button><h1 tabindex="-1">${S.kid ? 'هدية مطويّة' : 'برعم جديد'}</h1><p id="bt" role="status">${S.kid ? 'المسها ثلاث مرات لتنفتح.' : 'المسه ثلاث مرات ليتفتح.'}</p></div>`;
  scrollTo(0, 0); const open = M.folded($$('.petal')), b = $('#bud'); $('.bud h1').focus({ preventScroll: true });
  b.onclick = () => {
    if (n > 2) return; n++; buzz(); open([.22, .55, 1][n - 1]); $('#bt').textContent = ['', 'مرتان أخريان.', 'مرة واحدة.', ''][n]; if (n < 3) return;
    M.scatterFrom(b, 22); b.disabled = true;
    setTimeout(() => { if (!b.isConnected) return; $('.bud').classList.add('open'); $('.bud h1').remove(); $('#bt').outerHTML = `<p class="hadith">${`«${HADITH[k].q}»`.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</p><p class="soft small">${HADITH[k].src}</p><button class="btn" id="nx">تم</button>`; M.rise($$('.hadith span'), 45, 1200); $('#nx').onclick = render; }, 520);
  };
}

/* ---------- learners ---------- */
function family() {
  const all = F.list.map(m => ({ ...m, s: m.id === F.cur ? S : load(m.id) })), sum = all.reduce((t, m) => t + L.total(m.s), 0);
  sheet('المتعلّمون', `${sum && all.length > 1 ? `<div class="mid together">${seeds(sum)}<p>معًا في هذا البيت: ${count(sum, AYAT)}</p></div>` : '<p class="soft">لكل واحد في البيت سلّمه وبستانه، على هذا الجهاز نفسه.</p>'}<div class="folk">${all.map(m => `<button class="chip" data-id="${m.id}" aria-pressed="${m.id === F.cur}">${esc(m.name || 'أنا')}<small>${m.s.ready ? count(L.total(m.s), AYAT).replace(/^٠ آية$/, 'لم يبدأ') : 'لم يبدأ'}</small></button>`).join('')}</div>
  <div><label class="lab" for="nm">إضافة متعلّم</label><input id="nm" class="field" maxlength="20" autocomplete="off" placeholder="الاسم"><div id="kd">${seg('نوع المتعلّم', [[1, 'طفل'], [0, 'كبير']], 1)}</div></div><button class="btn" id="add">إضافة</button><p class="soft small">الأسماء تبقى في هذا الجهاز وحده.</p>${all.length > 1 ? `<div><label class="lab" for="me">اسم المتعلّم الحالي</label><input id="me" class="field" maxlength="20" autocomplete="off" value="${esc(who())}" placeholder="الاسم"></div><button class="btn plain" id="del">حذف المتعلّم الحالي</button>` : ''}`);
  let kid = true; pick($('#kd .chips'), v => { kid = v === '1'; });
  const go = id => { F.cur = id; saveF(); S = load(id); tab = 'home'; way = 'day'; dlg.close(); render(); scrollTo(0, 0); };
  $('.folk').onclick = e => { const b = e.target.closest('[data-id]'); if (b) go(+b.dataset.id); };
  $('#add').onclick = () => {
    const name = $('#nm').value.trim(); if (!name) { $('#nm').focus(); return toast('اكتب الاسم أولًا'); }
    const id = Math.max(...F.list.map(m => m.id)) + 1; F.list.push({ id, name }); F.cur = id; saveF(); S = { ...L.fresh(), kid, size: kid ? 2 : 1 }; save(); pre.clear(); pw = kid ? 'maghrib' : 'fajr'; pg = 1; tab = 'home'; dlg.close(); render();
  };
  if ($('#me')) $('#me').onchange = e => { F.list.find(m => m.id === F.cur).name = e.target.value.trim().slice(0, 20); saveF(); render(); };
  if ($('#del')) $('#del').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = `سيُمحى تقدّم «${who() || 'أنا'}» كله. المس مرة أخرى للتأكيد`; return; } localStorage.removeItem(slot(F.cur)); F.list = F.list.filter(m => m.id !== F.cur); go(F.list[0].id); };
}

function suras() {
  const t = day();
  app.innerHTML = `<div class="top"><h1>${S.kid ? 'سمائي' : 'البستان'}</h1></div><p class="soft">${S.kid ? 'كل سورة طائرة. احفظ آية لتطير، وراجع لتبقى عالية.' : 'كل سورة زهرة، وكل ورقة فيها آية. تعلو بالحفظ، وتورق بالمراجعة، وتميل حين تنتظرك.'}</p><div class="suras">${ORDER.map(c => {
    const k = L.known(S, c, Q).filter(Boolean).length, n = Q[c].a.length, d = Q[c].a.some((_, i) => S.a[key(c, i)]?.d <= t);
    return `<button class="sura" data-c="${c}">${plant(c)}<b>${Q[c].name}</b><small class="${d ? 'due' : ''}">${d ? 'تنتظرك' : k === n ? 'مكتملة' : k ? `${ar(k)} من ${ar(n)}` : count(n, AYAT)}</small></button>`;
  }).join('')}</div>`;
  $$('.sura').forEach(b => b.onclick = () => sura(+b.dataset.c)); const st = $$('.stem'); M.grow(st); M.sway($('.suras'), st);
}

const goal = (w, g, n) => `<div class="gem shut"><b>${w}</b><svg class="bar" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect x="${100 - 100 * g / n}" width="${100 * g / n}" height="6"/></svg><span>${ar(g)} / ${ar(n)}</span></div>`;
// The next marks, nearest first: seeing the end close makes the last steps lighter.
function near() {
  const k = L.known(S, S.cur, Q), t = L.total(S), d = L.dayCount(S), a = C.ahead(C.AYAHS, t), e = C.ahead(C.DAYS, d);
  return [[`سورة ${Q[S.cur].name}`, k.filter(Boolean).length, k.length], a && [count(a, AYAT), t, a], e && [count(e, ['', '', 'أيام من الورد', 'يومًا من الورد']), d, e]].filter(x => x && x[1] < x[2]).sort((x, y) => y[1] / y[2] - x[1] / x[2]);
}
// A child sees days and gifts only. The figures are for the parents.
function days() {
  const t = day(), d = L.dayCount(S), nm = new Intl.DateTimeFormat('ar', { weekday: 'short', timeZone: 'UTC' }), next = near()[0], got = L.GEMS.filter(g => S.gems.includes(g[0]));
  app.innerHTML = `<div class="top"><h1>أيامي</h1><button class="know" id="gear">للوالدين</button></div>
  <h2>${d ? `طارت طائرتك ${count(d, DAYS_G)}` : 'لم تطر الطائرة بعد'}</h2><div class="week">${Array.from({ length: 7 }, (_, i) => t - 6 + i).map(x => { const n = nm.format(new Date(x * 864e5)); return `<div class="${x === t ? 't' : ''}"><svg viewBox="-50 -62 100 150" aria-hidden="true">${K.sail(x, !S.days[x])}</svg><span aria-label="${n}، ${S.days[x] ? 'تم الورد' : 'لا ورد'}">${n.replace(/^ال/, '')}</span></div>`; }).join('')}</div>
  ${next ? `<h2>قريبًا تصل</h2><div class="gems">${goal(...next)}</div>` : ''}<h2>هداياي</h2>${got.length ? `<div class="gems">${got.map(([k, w]) => `<div class="gem"><b class="small soft">${w}</b><p class="q">«${esc(HADITH[k].q)}»</p><span class="soft small">${HADITH[k].src}</span></div>`).join('')}</div>` : '<p class="soft">احفظ أول آية لتصلك أول هدية.</p>'}
  <p class="note">الأجر عند الله وحده.</p>`;
  $('#gear').onclick = settings;
}
function firm() {
  if (S.kid) return days();
  const t = day(), v = Object.values(S.a), lv = [v.filter(x => x.b >= 4).length, v.filter(x => x.b >= 2 && x.b < 4).length, v.filter(x => x.b < 2).length], d = L.dayCount(S);
  const wk = Array.from({ length: 7 }, (_, i) => t - 6 + i), nm = new Intl.DateTimeFormat('ar', { weekday: 'short', timeZone: 'UTC' });
  app.innerHTML = `<div class="top"><h1>ثباتي</h1><button class="ib" id="gear" aria-label="الإعدادات">${ic('gear')}</button></div>
  <div class="trio"><div><b>${zero(lv[0])}</b><span>راسخة</span></div><div><b>${zero(lv[1])}</b><span>ثابتة</span></div><div><b>${zero(lv[2])}</b><span>جديدة</span></div></div>
  <h2>${d ? `واظبت ${count(d, DAYS_G)}` : 'لم يبدأ الورد بعد'}</h2><p class="soft small">هذا العدد لا يعود إلى الصفر إن فاتك يوم.</p><div class="week">${wk.map(x => { const nmx = nm.format(new Date(x * 864e5)); return `<div class="${x === t ? 't' : ''}"><svg viewBox="0 0 44 46" aria-hidden="true"><path class="${S.days[x] ? '' : 'none'}" d="${S.days[x] ? 'M27 4L17 42' : 'M20.500 32L18 42'}"/></svg><span aria-label="${nmx}، ${S.days[x] ? 'تم الورد' : 'لا ورد'}">${nmx.replace(/^ال/, '')}</span></div>`; }).join('')}</div>
  ${S.good ? `<p class="soft small">وأنجزت ${count(S.good, ['مهمة واحدة', 'مهمتين', 'مهمات', 'مهمة'])} خارج التطبيق.</p>` : ''}<h2>الأقرب إليك</h2><div class="gems">${near().map(([w, h, n]) => goal(w, h, n)).join('')}</div>
  <h2>الكنوز</h2><p class="soft small">أحاديث في فضل القرآن، تنفتح مع تقدّمك.</p>
  <div class="gems">${[...L.GEMS].sort((a, b) => S.gems.includes(b[0]) - S.gems.includes(a[0])).map(([k, w, f]) => { const [h, n] = f(S, Q, ORDER), g = Math.min(h, n); return S.gems.includes(k) ? `<div class="gem"><b class="small soft">${w}</b><p class="q">«${esc(HADITH[k].q)}»</p><span class="soft small">${HADITH[k].src}</span></div>` : goal(w, g, n); }).join('')}</div>
  <p class="note">الأجر عند الله وحده. ما تراه هنا علامات تعين على المداومة، لا أكثر.</p>`;
  $('#gear').onclick = settings;
}

/* ---------- sheets ---------- */
function sheet(title, html) { hush(); dlg.innerHTML = `<div class="sh"><h2 id="dt">${title}</h2><button class="ib" id="cls" aria-label="إغلاق">${ic('x')}</button></div><div class="sb">${html}</div>`; $('#cls').onclick = () => dlg.close(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
dlg.addEventListener('close', () => hush()); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
function ayahSheet(c, i) {
  const x = S.a[key(c, i)], left = x && x.d - day();
  sheet(`${Q[c].name}، الآية ${ar(i + 1)}`, `<div class="mid tap">${basmala(c, i)}${ayah(c, i, { id: 'ay' })}${playBtn('pl')}<p class="soft small">المس كلمةً لسماعها وحدها.</p></div><div class="mean"><b>المعنى</b><p>${esc(Q[c].a[i].m)}</p></div>${x ? `<p class="soft small">${left <= 0 ? 'حان وقت مراجعتها.' : `المراجعة القادمة ${left === 1 ? 'غدًا' : `بعد ${count(left, DAYS_G)}`}.`}</p>` : ''}`);
  if (x && !ses) { $('.sb').insertAdjacentHTML('beforeend', '<button class="btn alt" id="rv">مراجعتها الآن</button>'); $('#rv').onclick = () => leave(() => revise([key(c, i)])); }
  wirePlay('pl', () => $('#ay'), c, i); $$('#ay .w').forEach(s => s.onclick = () => recite(c, i, { box: $('#ay'), word: +s.dataset.w }));
}
function sura(c) {
  const a = Q[c].a, all = L.done(S, c, Q), none = !L.known(S, c, Q).some(Boolean);
  sheet(`سورة ${Q[c].name}`, `<div class="mid">${S.kid ? K.sailSvg(c, 'big') : shamsaSvg(c, 'big')}<p class="soft">${Q[c].place}، ${count(a.length, AYAT)}</p>${playBtn('all', 'استماع للسورة')}<p class="soft small">${S.kid ? 'المس أي آية لتبدأ منها.' : 'المس ورقةً في الشمسة لتبدأ من آيتها.'}</p></div><div>${c === 1 ? '' : `<p class="quran bas mid">${BASMALA}</p>`}<p class="quran mushaf">${a.map((_, i) => `<span class="v">${words(c, i).map(w => `<span class="w">${w}</span>`).join(' ')} \u06DD${ar(i + 1)}</span>`).join(' ')}</p></div>${all ? '' : `<button class="btn" id="cur">${c === S.cur ? 'متابعة هذه السورة' : 'حفظ هذه السورة الآن'}</button>`}${none ? '' : `<button class="btn alt" id="rv">${all ? 'مراجعة السورة الآن' : 'مراجعة ما حفظته منها'}</button>`}${all ? '' : `<button class="btn alt" id="had">${none ? 'أحفظها من قبل' : 'أحفظ بقيتها من قبل'}</button>`}`);
  if ($('#rv')) $('#rv').onclick = () => leave(() => revise(a.map((_, i) => key(c, i)).filter(k => S.a[k])));
  const b = $('#all'), vs = $$('.v', dlg), ps = S.kid ? [] : $$('.big .petal', dlg), sing = i => ps.forEach((p, x) => p.classList.toggle('sing', x === i)), go = i => { sing(i); if (i >= a.length || !dlg.open) return hush(); recite(c, i, { box: vs[i], btn: b, then: () => go(i + 1) }); };
  b.onclick = () => { if (b.dataset.on) { hush(); sing(-1); } else go(0); };
  ps.forEach((p, i) => p.onclick = () => { go(i); vs[i].scrollIntoView({ block: 'nearest' }); }); if (S.kid) vs.forEach((v, i) => v.onclick = () => go(i)); else M.bloom(ps);
  if ($('#cur')) $('#cur').onclick = () => { S.cur = c; save(); tab = 'home'; dlg.close(); render(); };
  if ($('#had')) $('#had').onclick = () => { had([c]); save(); dlg.close(); render(); toast('أضيفت إلى المراجعة'); };
}
// Known before: marked as learnt, with first reviews spread over the coming days.
function had(list) { let n = 0; for (const c of list) Q[c].a.forEach((_, i) => { S.a[key(c, i)] ??= { b: 1, l: day() - 1, d: day() + Math.floor(n++ / 6) }; }); if (L.done(S, S.cur, Q)) { const x = L.nextNew(S, Q, ORDER, 1)[0]; if (x) S.cur = x[0]; } }

const seg = (name, list, v) => `<div class="chips" role="group" aria-label="${name}">${list.map(([k, t]) => `<button class="chip" data-v="${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join('')}</div>`;
const pick = (box, fn) => box.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', box).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); };
const SIZES = [[1, 'عادي'], [2, 'كبير'], [3, 'أكبر']];
const GOALS = [[1, 'آية'], [2, 'آيتان'], [3, 'ثلاث آيات']];
function settings() {
  // For the parents: how it is going, and which ayahs to listen to with the child.
  const weak = S.kid ? Object.keys(S.a).filter(k => S.a[k].b < 2).sort((p, q) => S.a[p].b - S.a[q].b || S.a[p].d - S.a[q].d).slice(0, 4) : [];
  sheet(S.kid ? 'للوالدين' : 'الإعدادات', `${S.kid ? `<div class="mean"><b>${who() ? esc(who()) : 'تقدّم الطفل'}</b><p>${L.total(S) ? `في الحفظ ${count(L.total(S), AYAT)}، منها ${count(Object.values(S.a).filter(x => x.b >= 2).length, AYAT).replace(/^٠ آية$/, 'لا شيء بعد')} ثابتة. وواظب ${count(L.dayCount(S), DAYS_G)}.` : 'لم يبدأ الحفظ بعد.'}</p><p>اجلس معه واستمع إليه. بعد كشف الآية اختر أنت كيف كانت قراءته.</p></div>` : ''}${weak.length ? `<div id="wk"><p class="lab">آيات يحسن أن تسمعها منه</p><div class="chips">${weak.map(k => `<button class="chip" data-k="${k}">${Q[at(k)[0]].name} ${ar(at(k)[1] + 1)}</button>`).join('')}</div></div>` : ''}${S.kid ? '' : `<div id="r"><p class="lab">سرعة التلاوة</p>${seg('سرعة التلاوة', L.RATES.map(r => [r, times(r)]), S.rate)}</div>`}<div id="z"><p class="lab">حجم الآيات</p>${seg('حجم الآيات', SIZES, S.size)}<p class="quran ayah l mid">${words(1, 1).join(' ')}</p></div>${S.kid ? '' : `${METHOD()}<div><p class="lab">برنامجي</p><button class="btn alt" id="pg">${S.prog ? `${AIM[S.prog.to]}، ${date(S.prog.end)}` : 'ضع هدفًا وموعدًا'}</button></div>`}${S.prog && !S.kid ? '' : `<div id="g"><p class="lab">الجديد كل يوم</p>${seg('الجديد كل يوم', GOALS, S.goal)}</div>`}<div id="w"><p class="lab">موعد الورد</p>${seg('موعد الورد', Object.entries(WHEN), S.when)}</div><div id="k"><p class="lab">النسخة</p>${seg('النسخة', [[0, 'كبير'], [1, 'طفل']], +S.kid)}</div>
  <div><p class="lab">نسخة احتياطية</p><p class="soft small">تقدّمك محفوظ في هذا الجهاز وحده.${F.list.length > 1 ? ' النسخة للمتعلّم الحالي.' : ''}</p></div><button class="btn alt" id="out">حفظ نسخة</button><button class="btn alt" id="in">فتح نسخة محفوظة</button>
  <div class="mean"><b>عن «ارتقِ»</b><p>الرواية: حفص عن عاصم. التلاوة: المصحف المعلّم للشيخ محمود خليل الحصري، من <a href="https://everyayah.com" target="_blank" rel="noopener noreferrer">everyayah.com</a>. نص القرآن: <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer">مشروع تنزيل</a>. المعنى: التفسير الميسّر، مجمع الملك فهد.</p><p>لا حساب ولا إعلانات. يتصل التطبيق بالإنترنت لجلب التلاوة فقط.</p><p>هذا التطبيق معين على الحفظ، ولا يغني عن القراءة على شيخ متقن يصحّح التلاوة.</p></div><button class="btn plain" id="wipe">البدء من جديد</button>`);
  pick($('#z .chips'), v => { S.size = +v; document.documentElement.dataset.size = v; save(); }); if ($('#g')) pick($('#g .chips'), v => { S.goal = +v; save(); }); if ($('#mt')) { wireMethod(); $('#pg').onclick = mine; } pick($('#w .chips'), v => { S.when = v; save(); }); pick($('#k .chips'), v => { S.kid = v === '1'; S.size = S.kid ? Math.max(2, S.size) : S.size; save(); theme(); if (!ses) { ({ home, suras, firm })[tab](); bar(); } settings(); });
  if ($('#r')) pick($('#r .chips'), v => { S.rate = +v; save(); }); if ($('#wk')) $('#wk').onclick = e => { const b = e.target.closest('[data-k]'); if (b) ayahSheet(...at(b.dataset.k)); };
  $('#out').onclick = () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.href = u; a.download = `irtaqi-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5e3); };
  $('#in').onclick = () => file.click();
  $('#wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = `سيُمحى ${F.list.length > 1 ? `تقدّم «${who() || 'أنا'}»` : 'تقدّمك'} كله. المس مرة أخرى للتأكيد`; return; } S = L.fresh(); save(); tab = 'home'; dlg.close(); render(); };
  dlg.addEventListener('close', () => { if (!ses) render(); }, { once: true });
}
file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.v !== 1 || !x.a) throw 0; S = L.clean(x, Q, ORDER); S.ready = true; save(); if (dlg.open) dlg.close(); render(); toast('فُتحت النسخة'); } catch { toast('هذا الملف ليس نسخة من «ارتقِ»'); } };

/* ---------- first use ---------- */
const pre = new Set(); let pw = 'fajr', pg = 1, pt = 78, pm = 12;
function intro(n) {
  dress(true, true);
  const rest = () => ({ ...S, a: Object.fromEntries([...pre].flatMap(c => Q[c].a.map((_, i) => [key(c, i), 1]))) }), aims = S.kid || n !== 2 ? [] : L.AIMS.filter(a => L.ahead(rest(), Q, ORDER, a)), fit = () => aims.length ? L.fits(rest(), Q, ORDER, pt) : [], per = () => Math.max(1, Math.round(L.ahead(rest(), Q, ORDER, pt) / (pm * 30.44)));
  if (aims.length) { if (!aims.includes(pt)) pt = aims.at(-1); if (pm && !fit().includes(pm)) pm = fit().at(-1); }
  const goalText = () => aims.length && pm ? `${WHEN[pw]}، نحو ${count(per(), AYAT)} في اليوم، وأتمّ ${pt === 78 ? 'جزء عمّ' : `ما ${AIM[pt]}`} في ${date(L.program(pt, pm, day()).end, { month: 'long', year: 'numeric' })}.` : `${WHEN[pw]}، سأحفظ ${count(pg, AYAT_G)} وأراجع ما سبق.`;
  app.innerHTML = `<div class="intro">${[
    () => `<svg class="mark" viewBox="-107 -107 214 214" aria-hidden="true">${shamsa(94, [], true)}</svg><div class="fill"></div><h1 class="name">ارتقِ</h1><p>حفظ جزء عمّ آيةً آية، في دقائق كل يوم. كل آية تحفظها درجة في السلّم، وكل سورة شمسة تكتمل بآياتها.</p><div class="fill"></div><div class="duo"><button class="btn" id="nx">البداية</button><button class="btn alt" id="kid">البداية لطفل</button></div><button class="btn plain" id="in">فتح نسخة محفوظة</button>`,
    () => `<div class="fill"></div><h1>${who() ? `أهلًا ${esc(who())}، ما` : 'ما'} الذي تحفظه الآن؟</h1><p>لن تبدأ من الصفر. ما تختاره يدخل في المراجعة مباشرة.</p><div class="fill"></div><div class="panel"><div class="scroll chips" id="pre">${ORDER.map(c => `<button class="chip" data-c="${c}" aria-pressed="${pre.has(c)}">${Q[c].name}</button>`).join('')}</div></div><button class="btn" id="nx">${pre.size ? 'التالي' : 'لا شيء بعد'}</button>${F.list.length > 1 ? '<button class="btn plain" id="who">المتعلّمون</button>' : ''}`,
    () => `<div class="fill"></div><h1>متى يكون وردك؟</h1><p>ربط الورد بصلاة ثابتة يجعل تذكّره أسهل.</p><div class="fill"></div><div class="panel"><div id="w">${seg('موعد الورد', Object.entries(WHEN), pw)}</div>${aims.length ? `<br><p class="lab">الهدف</p><div id="to">${seg('الهدف', aims.map(a => [a, AIM[a]]), pt)}</div><br><p class="lab">المدة</p><div id="mo">${seg('المدة', [...fit().map(x => [x, TERM[x]]), [0, 'بلا موعد']], pm)}</div>` : `<br><p class="lab">الجديد كل يوم</p><div id="g">${seg('الجديد كل يوم', GOALS, pg)}</div>`}<p class="vow" id="vow" aria-live="polite">${goalText()}</p></div><button class="btn" id="nx">${pre.size && !S.kid ? 'التالي' : 'إلى السلّم'}</button>`,
    () => `<div class="fill"></div><h1>بم تبدأ اليوم؟</h1><p>لك أن تختار كل يوم من الشاشة الأولى.</p><div class="fill"></div><button class="btn" data-way="day">البرنامج: جديد ومراجعة</button><button class="btn alt" data-way="new">سورة جديدة</button><button class="btn alt" data-way="old">مراجعة ما أحفظه</button>`,
  ][n]()}</div>`;
  scrollTo(0, 0);
  if (n === 0) M.bloom($$('.mark .petal'));
  if (n === 0) { $('#in').onclick = () => file.click(); $('#kid').onclick = () => { S.kid = true; S.size = 2; theme(); pw = 'maghrib'; intro(1); }; }
  if ($('#who')) $('#who').onclick = family;
  if (n === 1) $('#pre').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const c = +b.dataset.c, on = !pre.has(c); on ? pre.add(c) : pre.delete(c); b.setAttribute('aria-pressed', on); $('#nx').textContent = pre.size ? 'التالي' : 'لا شيء بعد'; };
  if (n === 2) { const up = () => $('#vow').textContent = goalText(); pick($('#w .chips'), v => { pw = v; up(); }); if ($('#g')) pick($('#g .chips'), v => { pg = +v; up(); }); if ($('#to')) { pick($('#to .chips'), v => { pt = +v; intro(2); $('.intro').classList.add('stay'); }); pick($('#mo .chips'), v => { pm = +v; up(); }); } }
  const finish = () => { S.when = pw; S.goal = pg; S.ready = true; if (aims.length && pm) S.prog = L.program(pt, pm, day()); had(ORDER.filter(c => pre.has(c))); L.advance(S, Q, ORDER); save(); navigator.storage?.persist?.(); };
  if (n === 3) { $$('[data-way]').forEach(b => b.onclick = () => { way = b.dataset.way; render(); }); return; }
  $('#nx').onclick = () => { if (n < 2) return intro(n + 1); finish(); if (pre.size && !S.kid) intro(3); else render(); };
}

/* ---------- the session ---------- */
// Stop, be present, begin: held once at the start of the daily wird.
function still(p) {
  dress(true, true);
  app.innerHTML = `<div class="pause"><div class="top"><button class="ib" id="quit" aria-label="رجوع">${ic('x')}</button></div><ol><li>توقّف.</li><li>انوِ.</li><li>ابدأ.</li></ol><p class="soft">أعوذ بالله من الشيطان الرجيم</p><button class="press" id="press"><svg viewBox="-56 -56 112 112" aria-hidden="true"><circle r="50"/><circle r="36"/><circle class="fillr" r="50" pathLength="1"/><circle class="dot" r="18"/></svg><span role="status">اضغط مطوّلًا</span></button></div>`;
  if (S.kid) { $('.pause ol').outerHTML = `<div class="lift">${K.sailSvg(at(p.review[0] || key(...p.fresh[0]))[0], 'liftk')}</div><h1>شدّ الخيط</h1>`; $('.pause .soft').prepend('وقل: '); $('#press span').textContent = 'اضغط طويلًا'; }
  const box = $('.pause'), b = $('#press'), say = $('span', b); let t, full = false;
  const off = () => { clearTimeout(t); box.classList.remove('hold'); if (!full) say.textContent = S.kid ? 'اضغط طويلًا' : 'اضغط مطوّلًا'; };
  b.onpointerdown = () => { box.classList.add('hold'); t = setTimeout(() => { full = true; say.textContent = S.kid ? 'ارفع إصبعك لتطير' : 'ارفع إصبعك'; buzz(); }, 1200); };
  // Starting on release keeps it a real user gesture, which phones require before playing audio.
  b.onpointerup = () => { if (full) { K.launch($('.liftk')); return begin(p, true); } off(); }; b.onpointercancel = b.onpointerleave = () => { full = false; off(); };
  b.onclick = e => { if (e.detail === 0) begin(p, true); }; b.oncontextmenu = e => e.preventDefault();
  $('#quit').onclick = () => { clearTimeout(t); render(); };
}
// The same ayah is met in different ways, and nobody can tell which comes next.
const R = Math.random, learn = (c, i) => {
  const k = key(c, i), n = words(c, i).length; if (S.heard.includes(k)) return [{ t: 'recite', k }]; // heard in the car already
  if (plain()) return [{ t: 'listen', k }, { t: 'recite', k }];
  const g = L.draw(n, { heard: !!L.heard(Q, c, i), kid: S.kid, lately: S.lately }); L.remember(S, g);
  return [{ t: 'listen', k }, ...g.map(t => t === 'veil' ? { t, k, r: 1 } : t === 'veil2' ? { t: 'veil', k, r: 2 } : { t, k }), { t: 'recite', k }];
};
const ask = k => { if (plain()) return { t: 'recite', k, old: true }; const n = words(...at(k)).length, x = R(); return { t: 'recite', k, old: true, cut: n > 3 && x < .3, hint: !S.kid && n > 2 && x > .8 }; };
function begin(p, calm) {
  const st = []; let gap = 1 + Math.floor(R() * 3), was = '';
  p.review.forEach((k, x) => {
    st.push(ask(k)); if (plain() || --gap > 0 || p.review.length < 2) return; gap = 2 + Math.floor(R() * 3); // a change of game, at no fixed place
    const seen = p.review.slice(0, x + 1).sort(() => R() - .5), ok = { after: y => S.a[key(at(y)[0], at(y)[1] + 1)] && L.following(Q, ...at(y)), ear: y => L.heard(Q, ...at(y)), stop: y => words(...at(y)).length > 3, gap: y => words(...at(y)).length > 2, ...(S.kid ? {} : { mean: y => L.meaning(Q, ...at(y)) }) };
    for (const t of Object.keys(ok).filter(t => t !== was).sort(() => R() - .5)) { const y = seen.find(ok[t]); if (y) { st.push({ t, k: y, side: true }); was = t; break; } }
  });
  p.fresh.forEach(f => st.push(...learn(...f)));
  const f = p.fresh.at(-1); if (f && f[1] > 0) st.push({ t: 'link', k: key(...f), from: Math.max(0, p.fresh[0][1] - 1) });
  start(st, calm, f?.[0]);
}
function start(st, calm, c) {
  const d = day(), last = Math.max(0, ...Object.keys(S.days).map(Number)); if (!st.length) return;
  ses = { st, i: 0, calm, fresh: [], rev: 0, firm: 0, slips: 0, passed: 0, said: d, away: last > 0 && d - last > 3, c: c ?? at(st[0].k)[0] }; step();
}
// Revising by choice, whenever the learner likes.
const revise = list => start(list.flatMap(k => { const g = plain() || list.length > 1 && R() < .5 ? [] : L.draw(words(...at(k)).length, { heard: !!L.heard(Q, ...at(k)), kid: S.kid, lately: S.lately }).sort(() => R() - .5).slice(0, 1); L.remember(S, g); return [...g.map(t => t === 'veil2' ? { t: 'veil', k, r: 2, side: true } : { t, k, r: 1, side: true }), ask(k)]; }), true);
// The close event stops the audio, so what follows a sheet starts only after it.
const leave = fn => { dlg.addEventListener('close', fn, { once: true }); dlg.close(); };
// Known already: pass the ayah in one touch, or recite it once first. Another new ayah takes its place.
function know(s) {
  if (s.side || s.t === 'link') return next(); if (s.old) return judge(s, 2);
  const [c, i] = at(s.k), rest = Q[c].a.map((_, x) => key(c, x)).filter(k => !S.a[k]);
  const drop = keep => { ses.st = ses.st.filter((x, n) => n <= ses.i || keep(x)); };
  const pass = keys => {
    drop(x => !keys.includes(x.k)); keys.forEach((k, n) => { S.a[k] ??= { b: 1, l: day(), d: day() + 2 + Math.floor(n / 6) }; }); ses.passed += keys.length; S.days[day()] ??= [0, 0];
    const wait = new Set(ses.st.slice(ses.i + 1).map(x => x.k)), f = ses.st.slice(ses.i + 1).some(x => x.t === 'listen') ? null : L.nextNew(S, Q, ORDER, 60).find(f => !wait.has(key(...f)));
    if (f) { ses.st.push(...learn(...f)); if (f[1] > 0) ses.st.push({ t: 'link', k: key(...f), from: f[1] - 1 }); }
    save(); ses.cheer = 'ما شاء الله'; next();
  };
  sheet('تحفظ هذه الآية؟', `<p class="soft">ستدخل في المراجعة بعد يومين، وتأتيك آية جديدة مكانها.</p><button class="btn" id="yes">نعم، إلى التي بعدها</button>${s.t === 'recite' ? '' : '<button class="btn alt" id="once">أسمّعها مرة واحدة أولًا</button>'}${rest.length > 1 ? `<button class="btn alt" id="rest">أحفظ بقية سورة ${Q[c].name}</button>` : ''}<button class="btn plain" id="no">أكمل التعلّم</button>`);
  $('#yes').onclick = () => leave(() => pass([s.k])); $('#no').onclick = () => dlg.close(); if ($('#rest')) $('#rest').onclick = () => leave(() => pass(rest));
  if ($('#once')) $('#once').onclick = () => leave(() => { drop(x => x.k !== s.k || x.t === 'recite'); ses.st.forEach(x => { if (x.k === s.k && x.t === 'recite') x.had = true; }); next(); });
}
const next = () => { hush(); buzz(); ses.i++; ses.i < ses.st.length ? step() : finish(); };
const buzz = () => navigator.userActivation?.hasBeenActive && navigator.vibrate?.(8);
function log(j) { const d = (S.days[day()] ??= [0, 0]); d[j]++; }
function finish() {
  const end = { c: ses.c, fresh: ses.fresh.filter(k => at(k)[0] === ses.c).map(k => at(k)[1]), passed: ses.passed, rev: ses.rev, firm: ses.firm, slips: ses.slips, away: ses.away }; end.full = ses.fresh.length > 0 && L.done(S, ses.c, Q);
  end.gem = L.nextGem(S, Q, ORDER); if (end.gem) S.gems.push(end.gem);
  const hit = C.reached(S), f = { ayahs: hit.ayahs && L.total(S), days: hit.days && L.dayCount(S), sura: end.full ? ses.c : 0, juz: end.full && L.surahs(S, Q, ORDER) === ORDER.length }; C.mark(S);
  L.advance(S, Q, ORDER); way = 'day';
  save(); ses = null; tab = 'home'; render(); const show = () => { dress(true, false); home(end); };
  if (!plain() && (f.sura || f.ayahs || f.days)) feast(f, show); else show();
}
function frame(title, sub, stage, act) {
  M.settle(); dress(false, true); const p = ses.i / ses.st.length, was = ses.was ?? 0; ses.was = p;
  app.innerHTML = `<div class="ses"><div class="top"><button class="ib" id="quit" aria-label="إنهاء الورد">${ic('x')}</button><div class="way"><div class="prog" role="img" aria-label="الخطوة ${ar(ses.i + 1)} من ${ar(ses.st.length)}"><i></i></div>${S.kid ? `<div class="rider" aria-hidden="true">${K.sailSvg(ses.c)}</div>` : ''}${ses.cheer ? `<b role="status">${ses.cheer}</b>` : ''}</div><button class="know" id="know">${ses.st[ses.i].side || ses.st[ses.i].t === 'link' ? 'تخطٍّ' : 'أحفظها'}</button></div><div class="lead"><h1 tabindex="-1">${title}</h1><p>${sub}</p></div><div class="stage">${stage}</div><div class="act">${act}</div></div>`;
  ses.cheer = ''; const bar = $('.prog i'); bar.style.transform = `scaleX(${was})`; bar.getBoundingClientRect(); bar.style.transform = `scaleX(${p})`;
  const rider = $('.rider'); if (rider) { rider.style.transform = `translateX(${-was * 100}%)`; rider.getBoundingClientRect(); rider.style.transform = `translateX(${-p * 100}%)`; }
  scrollTo(0, 0); $('.lead h1').focus({ preventScroll: true });
  $('#quit').onclick = () => { hush(); if (ses.fresh.length || ses.rev || ses.passed) return finish(); ses = null; render(); };
  $('#know').onclick = () => know(ses.st[ses.i]);
}
const place = (c, i) => `${Q[c].name}، الآية ${ar(i + 1)}`;
const cue = (c, i) => i ? `<p class="quran cue">${words(c, i - 1).join(' ')} \u06DD${ar(i)}</p>` : basmala(c, i);
function step() { hush(); const s = ses.st[ses.i], [c, i] = at(s.k); ({ listen, veil, lamp, ear, stop, gap, letters, vanish, touch, gather, fill, recite: fromHeart, link, after, mean: meant })[s.t](s, c, i); }
// A child hears the ayah three times, and ties one bow each time.
function thrice(s, c, i) {
  let n = 0; frame('استمع وردّد', `${place(c, i)}. اعقد ثلاث عقد.`, `${basmala(c, i)}${ayah(c, i, { id: 'ay', cls: 'tap' })}${playBtn('pl', 'مرة أخرى')}`, `<div class="ties" id="ties" role="img" aria-label="لا عقد بعد">${`<svg viewBox="-19 -13 38 26" aria-hidden="true">${K.bow}</svg>`.repeat(3)}</div><p class="say" id="say" role="status"></p><button class="btn alt" id="nx">التالي</button>`);
  const b = $('#pl'), say = () => recite(c, i, { box: $('#ay'), btn: b, then: () => { if (!b.isConnected || n > 2) return; const k = $$('#ties svg')[n++]; k.classList.add('tied'); buzz(); M.scatterFrom(k, n > 2 ? 12 : 4, .5); $('#ties').setAttribute('aria-label', `العقد: ${ar(n)} من ${ar(3)}`); $('#say').textContent = ['', 'عقدة أولى، مرة أخرى!', 'بقيت عقدة واحدة!', 'ثلاث عقد. أحسنت!'][n]; if (n > 2) $('#nx').className = 'btn'; } });
  b.onclick = () => b.dataset.on ? hush() : say(); $$('#ay .w').forEach(w => w.onclick = () => recite(c, i, { box: $('#ay'), word: +w.dataset.w })); $('#nx').onclick = next; say();
}
// The finger reads: words are touched in their order, and each one is heard.
function touch(s, c, i) {
  frame('إصبعك يقرأ', 'المس الكلمة المضيئة، واسمعها، ثم قلها.', `<div class="touch">${ayah(c, i, { id: 'ay', cls: 'tap' })}</div>`, `<p class="say" id="say" role="status"></p><button class="btn plain" id="skip"${s.side ? ' hidden' : ''}>تخطٍّ</button>`);
  const ws = $$('#ay .w'); let q = 0; ws[0].classList.add('turn'); $('#skip').onclick = next;
  ws.forEach((w, j) => { w.setAttribute('role', 'button'); w.tabIndex = 0; w.onclick = () => {
    if (j > q) { $('#say').textContent = 'الكلمة المضيئة أولًا'; return; }
    const last = j === q && q === ws.length - 1; if (j === q) { w.classList.remove('turn'); w.classList.add('read'); ws[++q]?.classList.add('turn'); $('#say').textContent = ''; }
    recite(c, i, { box: $('#ay'), word: j, then: last ? () => recite(c, i, { box: $('#ay') }) : undefined });
    if (last) { M.scatterFrom($('#ay'), 14, .7); buzz(); $('#say').textContent = 'قرأها إصبعك كلها. والآن اسمعها كاملة'; $('#skip').outerHTML = '<button class="btn" id="nx">التالي</button>'; $('#nx').onclick = next; }
  }; });
}
// Words float as clouds below, and are gathered into the ayah one after another. Only the right word enters it.
function gather(s, c, i) {
  const w = words(c, i); let q = 0; frame('اجمع الغيوم', 'أي كلمة تأتي الآن؟ المس غيمتها.', `${cue(c, i)}${ayah(c, i, { id: 'ay', hide: () => true, ask: 0 })}${playBtn('pl', 'أسمعني الآية')}`, '<p class="say" id="say" role="status"></p><div class="opts quran clouds" id="op"></div>');
  wirePlay('pl', () => $('#ay'), c, i); const sp = $$('#ay .w'), put = () => {
    const end = Math.min(w.length, q + 4); $('#op').innerHTML = w.slice(q, end).map((x, j) => [x, j]).sort(() => R() - .5).map(([x]) => `<button class="opt">${x}</button>`).join(''); let left = end - q;
    $$('#op .opt').forEach(b => b.onclick = () => {
      if (b.textContent !== w[q]) { b.animate([{ transform: 'none' }, { transform: M.calm() ? 'none' : 'translateX(-7px)' }, { transform: M.calm() ? 'none' : 'translateX(7px)' }, { transform: 'none' }], 240); $('#say').textContent = 'هذه تأتي بعد قليل'; return; }
      const j = q++; b.disabled = true; buzz(); $('#say').textContent = ''; reveal(sp[j]); M.fly(sp[j], b); b.classList.add('gone'); sp[q]?.classList.add('ask'); recite(c, i, { box: $('#ay'), word: j }); if (--left) return;
      setTimeout(() => { if (!b.isConnected) return; if (q < w.length) return put(); M.scatterFrom($('#ay'), 14, .7); $('.act').innerHTML = '<p class="say">اجتمعت الآية كلها!</p><button class="btn" id="nx">التالي</button>'; $('#nx').onclick = next; }, 460);
    });
  };
  put();
}
function listen(s, c, i) {
  if (S.kid) return thrice(s, c, i); const once = ses.st[ses.i + 1]?.again;
  // Changing the way of learning here rebuilds what is left of the wird.
  const other = once ? '' : `<button class="btn plain" id="other">${plain() ? 'تعلّمها بالألعاب' : 'بالطريقة الكلاسيكية'}</button>`, swap = () => { if (once) return; $('#other').onclick = () => { hush(); S.classic = !S.classic; save(); theme(); const rest = ses.st.slice(ses.i), ks = [...new Set(rest.filter(x => x.t !== 'link').map(x => x.k))]; ses.st = [...ses.st.slice(0, ses.i), ...ks.flatMap(k => learn(...at(k))), ...rest.filter(x => x.t === 'link')]; step(); }; };
  if (plain()) {
    let n = 1; frame('استمع وردّد', `${place(c, i)}${ses.i === 0 ? '. أعوذ بالله من الشيطان الرجيم' : ''}`, `${basmala(c, i)}${ayah(c, i, { id: 'ay', cls: 'tap' })}${playBtn('pl', 'إعادة')}<details class="mean"><summary>المعنى</summary><p>${esc(Q[c].a[i].m)}</p></details>`, `<p class="say" id="say" role="status">المرة ${ar(1)} من ${ar(3)}</p><button class="btn" id="nx">أسمّعها من حفظي</button>${other}`);
    const b = $('#pl'), say = () => recite(c, i, { box: $('#ay'), btn: b, then: () => { if (!b.isConnected || n > 2) return; $('#say').textContent = `المرة ${ar(++n)} من ${ar(3)}`; say(); } });
    b.onclick = () => b.dataset.on ? hush() : say(); $$('#ay .w').forEach(w => w.onclick = () => recite(c, i, { box: $('#ay'), word: +w.dataset.w })); $('#nx').onclick = next; swap(); return say();
  }
  frame(place(c, i), ses.i === 0 && !ses.calm ? 'أعوذ بالله من الشيطان الرجيم' : 'استمع، ثم ردّد في الوقفة بعد الشيخ.', `${basmala(c, i)}${ayah(c, i, { id: 'ay', cls: 'tap' })}${playBtn('pl', 'إعادة')}<details class="mean"><summary>المعنى</summary><p>${esc(Q[c].a[i].m)}</p></details>`, `<button class="btn" id="nx">التالي</button>${other}`);
  const b = wirePlay('pl', () => $('#ay'), c, i); $$('#ay .w').forEach(w => w.onclick = () => recite(c, i, { box: $('#ay'), word: +w.dataset.w }));
  $('#nx').onclick = next; swap(); b.click();
}
function veil(s, c, i) {
  frame('اقرأها بصوتك', s.r === 1 ? 'سُترت بعض الكلمات. مرّر إصبعك عليها إن احتجت.' : 'سُتر أكثرها الآن.', `${ayah(c, i, { id: 'ay', hide: j => s.r === 1 ? j % 3 === 1 : j % 3 !== 0 })}${playBtn('pl')}`, '<button class="btn" id="nx">قرأتها</button>');
  peeks($('#ay')); wirePlay('pl', () => $('#ay'), c, i); $('#nx').onclick = next;
}
// The ayah on screen is always in its true order: a wrong word is never placed in it.
function fill(s, c, i) {
  const w = words(c, i), ask = L.asks(w.length).filter(j => j > 0); let q = 0, slips = 0;
  frame('ما الكلمة التالية؟', place(c, i), `${cue(c, i)}${ayah(c, i, { id: 'ay', hide: j => j >= ask[0], ask: ask[0] })}`, '<p class="say" id="say" role="status"></p><div class="opts quran" id="op"></div>');
  const sp = $$('#ay .w');
  const put = () => {
    const j = ask[q]; sp[j].classList.add('ask'); let miss = 0;
    $('#op').innerHTML = L.choices(Q, c, i, j, Math.random, S.kid ? 2 : 3).map(x => `<button class="opt">${x}</button>`).join('');
    $$('.opt').forEach(b => b.onclick = () => {
      if (b.textContent !== w[j]) { b.classList.add('out'); $('#say').textContent = 'ليست هذه، حاول مرة أخرى'; slips++; if (++miss > 1) $$('.opt').forEach(o => o.textContent === w[j] && o.classList.add('hint')); return; }
      $$('.opt').forEach(o => o.disabled = true); buzz(); $('#say').textContent = ''; q++;
      const more = []; for (let x = j; x < (ask[q] ?? w.length); x++) { reveal(sp[x]); if (x > j) more.push(sp[x]); }
      M.fly(sp[j], b); b.classList.add('gone'); M.rise(more, 50); if (S.kid) recite(c, i, { box: $('#ay'), word: j });
      setTimeout(() => { if (!b.isConnected) return; if (q < ask.length) put(); else { M.scatterFrom(sp[j], slips ? 5 : 12, .6); $('.act').innerHTML = `<p class="say">${slips ? 'أكملتها بعد المحاولة' : 'كلها من أول مرة'}</p><button class="btn" id="nx">التالي</button>`; $('#nx').onclick = next; $('#nx').focus({ preventScroll: true }); } }, 460);
    });
  };
  put();
}
function fromHeart(s, c, i) {
  const n = words(c, i).length, k = s.cut ? Math.max(1, Math.round(n * .4)) : 0;
  frame(k ? 'أكمل بعد الشيخ' : s.hint ? 'بالحروف الأولى' : 'من حفظك', k ? place(c, i) : i ? `${Q[c].name}، ما بعد هذه الآية` : `أول سورة ${Q[c].name}`, `${k ? '' : cue(c, i)}${ayah(c, i, { id: 'ay', hide: j => j >= k, hint: s.hint })}${!plain() && navigator.mediaDevices?.getUserMedia ? `<button class="voiceb" id="mic">${ic(S.kid ? 'kite' : 'flower')}<span>${S.kid ? 'طائرة ترتفع بصوتك' : 'زهرة تتفتح بصوتك'}</span></button>` : ''}`, `<p class="say" id="say">${k ? 'يبدأ الشيخ، ثم أكمل أنت بصوت مسموع.' : S.kid ? 'اقرأها بصوت مسموع، واطلب من أحد أن يستمع إليك.' : 'اقرأها بصوت تسمعه، ثم اكشفها للمقارنة.'}</p><button class="btn" id="show">كشف الآية</button>`);
  peeks($('#ay')); if ($('#mic')) $('#mic').onclick = () => voiceFlower(c, i);
  if (k) recite(c, i, { box: $('#ay'), to: k, then: () => { if ($('#say')) $('#say').textContent = 'دورك الآن، أكمل الآية.'; } });
  $('#show').onclick = () => {
    hush(); $('#know')?.remove(); $('.vf')?.remove(); $('#mic')?.remove(); openAll($('#ay')); $('.stage').insertAdjacentHTML('beforeend', playBtn('pl')); wirePlay('pl', () => $('#ay'), c, i);
    $('.act').innerHTML = `<p class="say">كيف كانت؟</p><div class="grades">${(S.kid ? ['قرأتها وحدي', 'ساعدوني', 'نعيدها'] : ['أتقنتها', 'تردّدت', 'نسيتها']).map((x, n) => `<button class="btn${n ? ' alt' : ''}" data-g="${2 - n}">${x}</button>`).join('')}</div>`;
    $$('[data-g]').forEach(b => b.onclick = () => judge(s, +b.dataset.g)); $('[data-g="2"]').focus({ preventScroll: true });
  };
}
// The flower opens while a voice is heard. It measures loudness only and does not judge the recitation.
async function voiceFlower(c, i) {
  hush(); const me = run, b = $('#mic'); b.disabled = true;
  let stop; const need = Math.max(1.2, Q[c].a[i].t.at(-1) / 1000 * .45); let sum = 0, last = performance.now(), open = null, svg = null;
  try {
    stop = await M.listenTo(v => {
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; if (!open || !svg.isConnected) return;
      if (v > .09 && sum < need) { sum += dt; open(Math.min(1, sum / need)); if (sum >= need) { M.scatterFrom(svg, 16, .7); $('.vf p').textContent = S.kid ? 'ارتفعت بصوتك!' : 'تفتّحت بصوتك'; } }
      if (!S.kid) svg.style.transform = `scale(${(1 + v * .12).toFixed(3)})`;
    });
  } catch { b.disabled = false; return toast('لم يُسمح باستعمال الميكروفون'); }
  if (me !== run || !b.isConnected) return stop(); mic = stop;
  b.outerHTML = `<div class="vf">${S.kid ? K.sailSvg(c) : shamsaSvg(c, '', true)}<p class="soft small" role="status">اقرأ الآن. لا يُسجَّل صوتك ولا يغادر الجهاز.</p></div>`; svg = $('.vf svg'); open = S.kid ? p => { svg.style.transform = `translateY(${(70 * (1 - p)).toFixed(1)}px) rotate(${(8 * Math.sin(p * 14)).toFixed(1)}deg)`; } : M.folded($$('.vf .petal')); open(0);
}
function judge(s, g) {
  if (g < 2 && !s.again) S.hard++; if (g === 2 && !s.again) ses.firm++; if (g === 0) ses.slips++;
  ses.cheer = C.praise(g, ses.said++);
  const retry = g === 0 && !s.again;
  if (s.old) { if (g < 2 || S.a[s.k].d <= day()) S.a[s.k] = L.grade(S.a[s.k], g, day()); S.rev++; ses.rev++; log(1); }
  else if (!retry && (!s.again || s.nu)) { S.a[s.k] ??= s.had && g === 2 ? { b: 1, l: day(), d: day() + 2 } : L.grade(null, g, day()); ses.fresh.push(s.k); ses.c = at(s.k)[0]; log(0); }
  // Forgotten: hear it again and try once more, now, without a penalty.
  if (retry) ses.st.splice(ses.i + 1, 0, { t: 'listen', k: s.k }, { t: 'recite', k: s.k, again: true, nu: !s.old });
  save(); next();
}
function link(s, c, i) {
  const a = Array.from({ length: i - s.from + 1 }, (_, x) => s.from + x);
  frame('صِل الآيات', 'اقرأها متتابعة من حفظك.', `<div id="ln">${s.from === 0 ? basmala(c, 0) : ''}${a.map(x => ayah(c, x, { hide: j => x > s.from || j > 0, cls: 'l' })).join('')}</div>`, '<button class="btn" id="show">كشف الآيات</button>');
  peeks($('#ln')); $('#show').onclick = () => { openAll($('#ln')); $('.act').innerHTML = '<button class="btn" id="nx">وصلتها</button><button class="btn plain" id="re">إعادة</button>'; $('#nx').onclick = next; $('#re').onclick = step; };
}
function meant(s, c, i) {
  const o = L.meaning(Q, c, i); if (!o) return next();
  frame('أيّ آية هذا معناها؟', `من سورة ${Q[c].name}`, `<div class="mean"><p>${esc(Q[c].a[i].m.replace(/^\([^)]*\)\s*/, ''))}</p></div>`, `<p class="say" id="say" role="status"></p><div class="opts one quran">${o.map(j => `<button class="opt" data-j="${j}">${words(c, j).join(' ')}</button>`).join('')}</div>`);
  $$('.opt').forEach(b => b.onclick = () => { if (+b.dataset.j !== i) { b.classList.add('out'); $('#say').textContent = 'هذه آية أخرى، حاول مرة أخرى'; return; } $$('.opt').forEach(x => x.disabled = true); b.classList.add('yes'); M.scatterFrom(b, 9, .6); setTimeout(() => b.isConnected && next(), 1100); });
}
// A lamp in the dark: words show only where the finger carries the light, so each one is read in its turn.
function lamp(s, c, i) {
  frame('المصباح', S.kid ? 'أضئ الكلمات بإصبعك، واقرأ كل كلمة تراها.' : 'مرّر الضوء على الآية من أولها، واقرأ بصوتك.', `<i class="glow"></i>${ayah(c, i, { id: 'ay' })}`, '<p class="say" id="say" role="status"></p><button class="btn alt" id="nx">إضاءة الآية كلها</button>');
  dress(true, true); const stage = $('.stage'), glow = $('.glow'), ws = $$('#ay .w'), lit = new Set(), end = $('#ay .end'); let done = false; stage.classList.add('dark'); end.style.opacity = .2;
  const all = () => { if (done) return; done = true; stage.classList.add('lit'); ws.forEach(w => { w.style.opacity = ''; }); end.style.opacity = ''; $('#say').textContent = lit.size === ws.length ? 'أضأتها كلها' : ''; const b = $('#nx'); b.className = 'btn'; b.textContent = 'التالي'; b.onclick = next; };
  const move = e => {
    if (done) return; const o = stage.getBoundingClientRect(); glow.style.opacity = 1; glow.style.transform = `translate(${e.clientX - o.x - 90}px,${e.clientY - o.y - 90}px)`;
    ws.forEach((w, j) => { const r = w.getBoundingClientRect(), dx = Math.max(r.x - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.y + r.height * .25 - e.clientY, 0, e.clientY - r.bottom + r.height * .1), v = Math.max(0, 1 - Math.hypot(dx, dy) / 58); if (v > .8) lit.add(j); w.style.opacity = Math.max(lit.has(j) ? .34 : .05, v).toFixed(2); });
    if (lit.size === ws.length) { M.scatterFrom($('#ay'), 14, .7); buzz(); all(); }
  };
  ws.forEach(w => { w.style.opacity = .05; }); stage.onpointerdown = stage.onpointermove = move; $('#nx').onclick = all;
}
// The sheikh stops somewhere in the ayah: touch the last word he said.
function stop(s, c, i) {
  const n = words(c, i).length, to = 2 + Math.floor(R() * (n - 2)), say = () => { M.ring($('.stage')); recite(c, i, { to }); };
  frame('أين وقف الشيخ؟', 'استمع وتابع، ثم المس آخر كلمة قالها.', `<button class="orb small" id="orb" aria-label="إعادة الاستماع"><svg viewBox="-56 -56 112 112" aria-hidden="true"><circle r="50"/><circle r="36"/><path d="M-9 -15v30l25 -15z"/></svg></button>${speedBtn()}${ayah(c, i, { id: 'ay', cls: 'tap' })}`, `<p class="say" id="say" role="status">المس الدائرة لتعيد الاستماع</p><button class="btn plain" id="skip"${s.side ? ' hidden' : ''}>تخطٍّ</button>`);
  $('#orb').onclick = say; $('#skip').onclick = next; say();
  $$('#ay .w').forEach((w, j) => { w.setAttribute('role', 'button'); w.tabIndex = 0; w.onclick = () => {
    if ($('#nx')) return; if (j !== to - 1) { $('#say').textContent = j < to - 1 ? 'وقف بعدها، استمع مرة أخرى' : 'وقف قبلها، استمع مرة أخرى'; return say(); }
    hush(); buzz(); w.classList.add('now'); M.scatterFrom(w, 10, .6); $('#say').textContent = 'نعم، هنا وقف'; $('#skip').outerHTML = '<button class="btn" id="nx">التالي</button>'; $('#nx').onclick = next;
  }; });
}
// One word is missing from a random place.
function gap(s, c, i) {
  const w = words(c, i), at = w.map((_, j) => j).sort(() => R() - .5).slice(0, w.length > 5 ? 2 : 1); let q = 0;
  frame('الكلمة الغائبة', place(c, i), ayah(c, i, { id: 'ay', hide: j => at.includes(j), ask: at[0] }), '<p class="say" id="say" role="status"></p><div class="opts quran" id="op"></div>');
  const sp = $$('#ay .w'), put = () => {
    const j = at[q]; sp[j].classList.add('ask'); $('#op').className = `opts quran${S.kid ? ' pair' : ''}`; $('#op').innerHTML = L.choices(Q, c, i, j, R, S.kid ? 2 : 3).map(x => `<button class="opt">${x}</button>`).join('');
    $$('.opt').forEach(b => b.onclick = () => {
      if (b.textContent !== w[j]) { b.classList.add('out'); $('#say').textContent = 'ليست هذه، حاول مرة أخرى'; return; }
      $$('.opt').forEach(o => o.disabled = true); buzz(); $('#say').textContent = ''; reveal(sp[j]); M.fly(sp[j], b); b.classList.add('gone'); if (S.kid) recite(c, i, { box: $('#ay'), word: j }); q++;
      setTimeout(() => { if (!b.isConnected) return; if (q < at.length) return put(); M.scatterFrom(sp[j], 9, .6); $('.act').innerHTML = '<button class="btn" id="nx">التالي</button>'; $('#nx').onclick = next; }, 460);
    });
  };
  put();
}
// Only the first letter of each word is left as a reminder.
function letters(s, c, i) {
  frame('بالحروف الأولى', 'لكل كلمة حرفها الأول. اقرأ الآية كاملة بصوتك.', ayah(c, i, { id: 'ay', hide: () => true, hint: true }), '<p class="say">المس كلمة إن احتجت إليها.</p><button class="btn" id="nx">قرأتها</button>');
  peeks($('#ay')); $('#nx').onclick = next;
}
// Each reading takes a few more words away, until the whole ayah is recited unseen.
function vanish(s, c, i) {
  frame('الكلمات تختفي', 'اقرأ الآية بصوتك. بعد كل قراءة تغيب كلمات.', ayah(c, i, { id: 'ay' }), '<p class="say" id="say" role="status"></p><button class="btn" id="nx">قرأتها</button>');
  const left = $$('#ay .w').sort(() => R() - .5), part = Math.ceil(left.length / 3); peeks($('#ay'));
  $('#nx').onclick = () => {
    if (!left.length) return next(); buzz();
    left.splice(0, part).forEach((w, x) => setTimeout(() => { w.dataset.veil = ''; w.classList.add('hid'); w.setAttribute('role', 'button'); w.tabIndex = 0; w.setAttribute('aria-label', 'كلمة مستورة'); w.onclick = () => lift(w); }, x * 90));
    $('#say').textContent = left.length ? 'اقرأها مرة أخرى' : 'والآن كلها من حفظك';
  };
}
// One word is heard, and found among three of the same ayah.
function ear(s, c, i) {
  const h = L.heard(Q, c, i, Math.random, S.kid ? 2 : 3); if (!h) return next(); const w = words(c, i), say = () => recite(c, i, { word: h.right, btn: null, box: $('#e') });
  frame('أيّ كلمة سمعت؟', place(c, i), `<div id="e" class="stage"><button class="orb" id="orb" aria-label="إعادة الكلمة"><svg viewBox="-56 -56 112 112" aria-hidden="true"><circle r="50"/><circle r="36"/><path d="M-9 -15v30l25 -15z"/></svg></button></div>`, `<p class="say" id="say" role="status">المس الدائرة لتسمعها مرة أخرى</p><div class="opts quran${S.kid ? ' pair' : ''}" id="op">${h.all.map(j => `<button class="opt" data-j="${j}">${w[j]}</button>`).join('')}</div><button class="btn plain" id="skip"${s.side ? ' hidden' : ''}>تخطٍّ</button>`);
  const orb = $('#orb'); orb.onclick = () => { M.ring($('#e')); say(); }; $('#skip').onclick = next; orb.click();
  $$('.opt').forEach(b => b.onclick = () => {
    if (+b.dataset.j !== h.right) { b.classList.add('out'); $('#say').textContent = 'استمع مرة أخرى، وانتبه لأول حرف'; return say(); }
    $$('.opt').forEach(x => x.disabled = true); b.classList.add('yes'); buzz(); M.scatterFrom(b, 9, .6); $('.stage').innerHTML = ayah(c, i, { id: 'ay' }); $('#say').textContent = 'هذا مكانها في الآية'; $('#op').remove(); $('#skip').outerHTML = '<button class="btn" id="nx">التالي</button>'; $('#nx').onclick = next; recite(c, i, { box: $('#ay'), word: h.right });
  });
}
// Which ayah comes next? The right one then joins the first, in its true place.
function after(s, c, i) {
  const o = L.following(Q, c, i); if (!o) return next();
  frame('ما الآية التالية؟', `من سورة ${Q[c].name}`, `<div id="ln">${ayah(c, i, { cls: 'l' })}</div>`, `<p class="say" id="say" role="status"></p><div class="opts one quran">${o.map(j => `<button class="opt" data-j="${j}">${words(c, j).join(' ')}</button>`).join('')}</div>`);
  $$('.opt').forEach(b => b.onclick = () => {
    if (+b.dataset.j !== i + 1) { b.classList.add('out'); $('#say').textContent = 'هذه في موضع آخر من السورة، حاول مرة أخرى'; return; }
    buzz(); $('#ln').insertAdjacentHTML('beforeend', ayah(c, i + 1, { cls: 'l' })); const j = $('#ln').lastElementChild; M.fly(j, b); M.scatterFrom(j, 9, .6);
    $('.act').innerHTML = '<p class="say">اتصلت الآيتان. اقرأهما معًا.</p><button class="btn" id="nx">التالي</button>'; $('#nx').onclick = next; $('#nx').focus({ preventScroll: true });
  });
}

/* ---------- car mode ---------- */
// Listen and repeat by ear alone. The silence recorded after each ayah is the turn to repeat, played again until the turn is
// long enough. So the player never stops and no clock is needed, and it goes on with the screen off. No ayah is shown: nothing to read on the road.
let road = null; const kept = new Set();
function garage(mode, stay) {
  hush(); dress(true, true); const have = L.total(S) > 0, go = !!S.trip, ways = [go && ['go', 'متابعة'], have && ['day', 'البرنامج'], [have ? 'new' : 'day', 'جديد'], have && ['old', 'مراجعة']].filter(Boolean);
  if (!ways.some(w => w[0] === mode)) mode = go ? 'go' : have ? way : 'day';
  const p = mode === 'go' ? { ...L.resume(S, Q, ORDER, day(), S.road), t: S.trip.t, w: S.trip.w } : { ...L.drive(S, Q, ORDER, day(), S.road, mode), tail: [], t: {}, w: mode }, all = [...new Set(p.list)], f = p.fresh[0] && at(p.fresh[0]);
  const about = mode === 'go' ? `تتابع من سورة ${place(...at(p.list[0]))}` : [tasks(mode === 'new' ? 0 : p.old, p.fresh.length), p.again && `تثبيت ${count(p.again, AYAT_G)}`].filter(Boolean).join('، و'), more = f && !(mode === 'go' && p.list[0] === p.fresh[0]) ? `الجديد يبدأ من سورة ${place(...f)}` : '';
  app.innerHTML = `<div class="ses car${stay ? ' stay' : ''}"><div class="top"><button class="ib" id="quit" aria-label="رجوع">${ic('x')}</button></div><div class="lead"><h1 tabindex="-1">وضع السيارة</h1><p>يقرأ الشيخ آية، ثم يسكت لتردّدها. لا تحتاج إلى النظر ولا إلى اللمس.</p></div><div class="stage">${ways.length > 1 ? `<div id="md">${seg('ما تسمعه في الطريق', ways, mode)}</div>` : ''}<p class="what">${about}${more ? `<br><span class="soft">${more}</span>` : ''}</p>${mode === 'new' ? '<button class="know" id="sw">سورة أخرى</button>' : ''}<div id="rd">${seg('مدة الطريق', L.ROADS.map(m => [m, `${ar(m)} دقيقة`.replace(/^١٠ دقيقة/, '١٠ دقائق')]), S.road)}</div><p class="soft small" id="net" role="status"></p></div><div class="act"><p class="say">ابدأ قبل أن تتحرك، ثم ضع الهاتف جانبًا.</p><button class="btn" id="go">${mode === 'go' ? 'متابعة الطريق' : 'ابدأ الطريق'}</button></div></div>`;
  if (!stay) { scrollTo(0, 0); $('.lead h1').focus({ preventScroll: true }); }
  $('#quit').onclick = render; if ($('#md')) pick($('#md .chips'), v => garage(v, true)); if ($('#sw')) $('#sw').onclick = () => another(() => garage('new', true));
  pick($('#rd .chips'), v => { S.road = +v; save(); garage(mode, true); }); $('#go').onclick = () => ride(p);
  // Everything needed is brought in before leaving, so a weak signal on the road does no harm.
  if (navigator.serviceWorker?.controller) {
    const box = $('.car'), here = () => box.isConnected, say = () => { if (here()) { const n = all.filter(k => kept.has(k)).length; $('#net').textContent = n === all.length ? 'التلاوة محفوظة في الجهاز، ولا تحتاج إلى الإنترنت في الطريق.' : `تُحفظ التلاوة للطريق: ${ar(n)} من ${ar(all.length)}`; } };
    say(); all.reduce((q, k) => q.then(() => { if (kept.has(k) || (!here() && !road)) return; return fetch(url(...at(k))).then(async r => { if (r.ok) { await r.arrayBuffer(); kept.add(k); say(); } }, () => {}); }), Promise.resolve());
  }
}
function ride({ list, tail, t, w }) {
  hush(); const me = run, ms = navigator.mediaSession, times = Object.fromEntries(Object.entries(t).filter(([k]) => !S.a[k])), met = new Set(), left = list.map(k => L.span(Q, k)); for (let x = left.length - 2; x >= 0; x--) left[x] += left[x + 1];
  let n = 0, lost = false, owed = null; road = true;
  app.innerHTML = `<div class="ses car"><div class="top"><button class="ib" id="quit" aria-label="إنهاء الطريق">${ic('x')}</button><div class="way"><div class="prog" aria-hidden="true"><i></i></div></div></div><div class="lead"><h1 id="now">استمع</h1><p id="spot"></p></div><div class="stage"><button class="orb wheel" id="pp"><svg viewBox="-56 -56 112 112" aria-hidden="true"><circle r="50"/><path transform="translate(-24 -24) scale(2)" d="${I.pause}"/></svg></button></div><div class="act"><p class="say" id="say" role="status"></p><div class="duo"><button class="btn alt" id="re">أعدها</button><button class="btn alt" id="nx">التالية</button></div></div></div>`;
  scrollTo(0, 0); const turn = on => { $('#now').textContent = on ? 'ردّد الآن' : 'استمع'; $('.car').classList.toggle('mine', on); };
  const face = () => { if (me !== run) return; const off = au.paused || lost; $('#pp path').setAttribute('d', off ? I.play : I.pause); $('#pp').setAttribute('aria-label', off ? 'متابعة' : 'إيقاف مؤقت'); if (ms) ms.playbackState = off ? 'paused' : 'playing'; };
  const go = () => { lost = false; $('#say').textContent = ''; if (au.error) return play(n); au.play().catch(() => face()); };
  const play = x => {
    const l = [...list.slice(x), ...tail]; S.trip = l.length ? { w, l, t: times } : null; save(); // the place is kept at every ayah, however the drive ends
    if (x >= list.length) return arrive(met); n = x; lost = false; owed = null; const [c, i] = at(list[n]), m = Math.max(1, Math.round(left[n] / 6e4 / L.rate(S)));
    turn(false); $('#say').textContent = ''; $('#spot').textContent = `${place(c, i)}. بقي نحو ${m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : `${ar(m)} ${m <= 10 ? 'دقائق' : 'دقيقة'}`}.`; $('.prog i').style.transform = `scaleX(${n / list.length})`;
    if (ms && window.MediaMetadata) ms.metadata = new MediaMetadata({ title: `سورة ${place(c, i)}`, artist: 'الشيخ محمود خليل الحصري', album: 'ارتقِ', artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] });
    au.src = url(c, i); tempo(); go();
  };
  const skip = () => { let x = n + 1; while (list[x] === list[n]) x++; play(x); }, again = () => { if (au.error) return play(n); owed = null; au.currentTime = 0; turn(false); go(); };
  tempo = () => { au.defaultPlaybackRate = au.playbackRate = L.rate(S); };
  au.onplay = au.onpause = () => { if (!au.ended) face(); };
  au.ontimeupdate = () => { if (me === run) turn(au.currentTime * 1000 > Q[at(list[n])[0]].a[at(list[n])[1]].t.at(-1) + 250); };
  au.onended = () => {
    if (me !== run) return; const k = list[n], said = Q[at(k)[0]].a[at(k)[1]].t.at(-1) / 1000; owed ??= said + 1 - (au.duration - said);
    if (owed > .4) { const from = Math.max(said + 1, au.duration - owed); if (au.duration - from > .3) { owed -= au.duration - from; au.currentTime = from; return go(); } }
    met.add(k); times[k] = (times[k] || 0) + 1; L.repeated(S, k, times[k], day()); save(); play(n + 1);
  };
  // No signal: go on with what is already on the device, or wait for the signal to return.
  au.onerror = () => { if (me !== run) return; kept.delete(list[n]); const x = list.findIndex((k, j) => j > n && kept.has(k)); if (x > 0) return play(x); lost = true; face(); $('#say').textContent = 'انقطع الاتصال. تتابع التلاوة حين يعود.'; };
  const back = () => { if (me === run && lost) play(n); }; addEventListener('online', back);
  // Buttons on the steering wheel, the headset and the lock screen.
  const keys = { play: go, pause: () => au.pause(), nexttrack: skip, previoustrack: again }, wire = on => { for (const k in keys) try { ms?.setActionHandler(k, on ? keys[k] : null); } catch { /* not offered here */ } };
  wire(true); stopNow = () => { road = null; wire(false); if (ms) { ms.metadata = null; ms.playbackState = 'none'; } au.onplay = au.onpause = au.ontimeupdate = null; removeEventListener('online', back); };
  $('#pp').onclick = () => au.paused || lost ? go() : au.pause(); $('#nx').onclick = skip; $('#re').onclick = again; $('#quit').onclick = () => arrive(met);
  play(0);
}
// The end of the road: what was repeated counts, and new ayahs wait in the wird to be recited from memory.
function arrive(met) {
  hush(); const ks = [...met]; if (!ks.length) return render();
  const nu = ks.filter(k => !S.a[k] && S.heard.includes(k)).length, old = ks.filter(k => S.a[k]).length, gem = L.nextGem(S, Q, ORDER); if (gem) S.gems.push(gem);
  const hit = C.reached(S), f = { ayahs: hit.ayahs && L.total(S), days: hit.days && L.dayCount(S) }; C.mark(S); save(); tab = 'home'; dress(true, true);
  app.innerHTML = `<div class="ses car"><div class="stage"><div class="lead"><h1 tabindex="-1">تقبّل الله منك</h1><p>ردّدت ${count(ks.length, AYAT_G)} في الطريق.${old ? ` حُسبت لك مراجعة ${count(old, AYAT_G)}.` : ''}</p>${nu ? `<p>${nu === 1 ? 'والآية الجديدة تنتظرك في الورد: سمّعها من حفظك لتصعد بها' : 'والآيات الجديدة تنتظرك في الورد: سمّعها من حفظك لتصعد بها'}.</p>` : ''}${S.trip ? '<p>حُفظ مكانك، وتتابع منه في المرة القادمة.</p>' : ''}</div></div><div class="act"><button class="btn" id="ok">${gem ? S.kid ? 'هدية تنتظرك' : plain() ? 'حديث جديد' : 'برعم جديد ينتظرك' : 'تم'}</button></div></div>`;
  $('.lead h1').focus({ preventScroll: true }); const last = () => gem ? bud(gem) : render(); $('#ok').onclick = () => !plain() && (f.ayahs || f.days) ? feast(f, last) : last();
}

document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('span.w[role=button]')) { e.preventDefault(); e.target.click(); } });
let seen = day(); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!road) hush(); } else if (!ses && !road && !dlg.open && S.ready && seen !== day()) { seen = day(); way = 'day'; render(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
render();
