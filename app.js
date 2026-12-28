import { Q, ORDER, BASMALA } from './quran.js';
import { HADITH } from './hadith.js';
import * as L from './learn.js';
import * as M from './motion.js';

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
try { S = L.clean(JSON.parse(localStorage.getItem('irtaqi')), Q, ORDER); } catch { /* first visit */ }
const day = () => L.today();
function save() { try { localStorage.setItem('irtaqi', JSON.stringify(S)); } catch { toast('تعذّر الحفظ على هذا الجهاز'); } }
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
const at = k => k.split(':').map(Number), key = (c, i) => `${c}:${i}`, words = (c, i) => Q[c].a[i].w.split('|');

/* ---------- drawing ---------- */
const I = { gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5v5M8 14.5v5', x: 'M6 6l12 12M18 6L6 18', play: 'M8 5.500v13l11-6.500z', stop: 'M7 7h10v10H7z', ladder: 'M7 3v18M17 3v18M7 7.500h10M7 12h10M7 16.500h10', sun: 'M12 3c2 3 2 5 0 7-2-2-2-4 0-7zM12 21c2-3 2-5 0-7-2 2-2 4 0 7zM3 12c3-2 5-2 7 0-2 2-4 2-7 0zM21 12c-3-2-5-2-7 0 2 2 4 2 7 0z', knot: 'M3 12h5M16 12h5M8 12a4 4 0 118 0 4 4 0 11-8 0z', down: 'M7 10l5 5 5-5' };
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
  const on = L.known(S, c, Q), n = on.length, now = on.indexOf(false), show = Math.min(6, n);
  const mid = fresh.length ? Math.max(...fresh) : now < 0 ? n - 1 : now, from = Math.max(0, Math.min(n - show, mid - 3)), t = day();
  const X = y => 58 + (y - 150) * .16, Y = j => 448 - (j + .5) * (250 / show);
  const rungs = Array.from({ length: show }, (_, j) => {
    const i = from + j, y = Y(j), h = X(y), l = 180 - h, r = 180 + h, x = S.a[key(c, i)], drop = x ? 3 + 17 * L.slack(x, t) : 3, d = `M${f1(l)} ${f1(y)}Q180 ${f1(y + drop * 2)} ${f1(r)} ${f1(y)}`, nx = r + 28;
    const cls = x ? 'got' : i === now ? 'next' : 'wait', state = x ? (x.d <= t ? 'محفوظة، حان وقت مراجعتها' : 'محفوظة') : i === now ? 'التالية' : 'لم تُحفظ بعد';
    return `<g class="rung ${cls}${fresh.includes(i) ? ' fresh' : ''}" role="button" tabindex="0" data-ayah="${key(c, i)}" data-l="${f1(l)}" data-r="${f1(r)}" data-y="${f1(y)}" data-drop="${f1(drop)}" aria-label="الآية ${ar(i + 1)}، ${state}"><rect class="hit" x="${f1(l)}" y="${f1(y - 18)}" width="${f1(nx - l + 20)}" height="40"/><path class="line" d="${d}" pathLength="1"/><text class="num" x="${f1(nx)}" y="${f1(y + (cls === 'next' ? 9 : 5))}">${ar(i + 1)}</text></g>`;
  }).join('');
  return `<svg class="scene" viewBox="0 0 360 462" role="group" aria-label="سلّم سورة ${Q[c].name}">${Array.from({ length: 9 }, (_, i) => `<circle class="halo" cx="180" cy="88" r="${96 + i * 34}" stroke-opacity="${(.2 - i * .02).toFixed(2)}"/>`).join('')}<path class="rail" d="M${180 - X(178)} 178L${180 - X(462)} 462M${180 + X(178)} 178L${180 + X(462)} 462"/><g transform="translate(180 88) scale(.84)">${shamsa(c, fresh)}</g><g class="rungs">${rungs}</g></svg>`;
}

/* ---------- recitation ---------- */
const au = new Audio(); au.crossOrigin = 'anonymous'; au.preload = 'auto';
let run = 0, stopNow = () => {};
const url = (c, i) => `https://everyayah.com/data/Husary_Muallim_128kbps/${String(c).padStart(3, '0')}${String(i + 1).padStart(3, '0')}.mp3`;
// Fetch today's recitations ahead, one at a time, so the session also works offline.
const keep = list => { if (navigator.serviceWorker?.controller && !navigator.connection?.saveData) list.reduce((p, [c, i]) => p.then(() => fetch(url(c, i)).then(() => {}, () => {})), Promise.resolve()); };
function hush() { run++; au.pause(); stopNow(); stopNow = () => {}; }
// Plays an ayah, or one word of it, and lights each word as the sheikh reaches it.
function recite(c, i, { box, btn, word = -1, then } = {}) {
  hush(); const me = run, t = Q[c].a[i].t, last = t.at(-1), spans = box ? $$('.w', box) : [], label = btn && $('span', btn), idle = label?.textContent;
  let lit = -2; const voice = word < 0 && box, stage = box?.closest('.stage');
  const paint = j => { if (j === lit) return; lit = j; spans.forEach((s, x) => { s.classList.toggle('now', x === j); s.classList.toggle('said', x < j); }); if (voice && j >= 0) M.ring(stage); };
  voice?.classList.add('voice');
  if (btn) { btn.classList.add('on'); btn.dataset.on = '1'; $('path', btn).setAttribute('d', I.stop); label.textContent = 'استمع'; }
  let pause; stopNow = () => { paint(-1); voice?.classList.remove('voice'); pause?.cancel?.(); if (btn) { btn.classList.remove('on'); delete btn.dataset.on; $('path', btn).setAttribute('d', I.play); label.textContent = idle; } };
  const end = () => { if (me !== run) return; hush(); then?.(); };
  const fail = () => { if (me === run) { hush(); toast('تعذّر تشغيل التلاوة. تأكد من الاتصال'); } };
  au.onended = end; au.onerror = fail;
  const tick = () => {
    if (me !== run) return; const ms = au.currentTime * 1000;
    if (word >= 0) { paint(word); if (ms >= t[word * 2 + 1] + 60) return end(); }
    else { let j = -1; for (let k = 0; k < t.length; k += 2) if (ms >= t[k]) j = k / 2; const mine = ms > last + 250; if (mine) voice?.classList.remove('voice'); paint(mine ? -1 : j); if (label) label.textContent = mine ? 'ردّد الآن' : 'استمع'; if (mine && btn && !pause) pause = M.drain(btn, au.duration * 1000 - ms) || true; }
    requestAnimationFrame(tick);
  };
  au.src = url(c, i);
  if (word > 0) au.addEventListener('loadedmetadata', () => { if (me === run) au.currentTime = t[word * 2] / 1000; }, { once: true });
  au.play().then(() => { if (me === run) requestAnimationFrame(tick); }, e => { if (e.name === 'NotAllowedError') { if (me === run) hush(); } else fail(); });
}
const playBtn = (id, t = 'استماع') => `<button class="play" id="${id}">${ic('play')}<span>${t}</span></button>`;
const wirePlay = (id, box, c, i) => { const b = $('#' + id); b.onclick = () => b.dataset.on ? hush() : recite(c, i, { box: box(), btn: b }); return b; };

const ayah = (c, i, { hide = () => false, ask = -1, cls = '', id = '' } = {}) => { const w = words(c, i), z = w.length <= 4 ? 's' : w.length > 9 ? 'l' : ''; return `<p class="quran ayah ${z} ${cls}" ${id ? `id="${id}"` : ''}>${w.map((x, j) => `<span class="w${hide(j) ? ' hid' : ''}${j === ask ? ' ask' : ''}" data-w="${j}"${hide(j) ? ' data-veil' : ''}${hide(j) ? ' role="button" tabindex="0" aria-label="كلمة مستورة"' : ''}>${x}</span>`).join(' ')} <span class="end">\u06DD${ar(i + 1)}</span></p>`; };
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
const TABS = [['home', 'ladder', 'الورد'], ['suras', 'sun', 'السور'], ['firm', 'knot', 'ثباتي']];
function render() {
  document.documentElement.dataset.size = S.size;
  hush(); if (!S.ready) return intro(0); if (ses) return step();
  dress(tab === 'home', false); ({ home, suras, firm })[tab]();
  if (!tabs.firstChild) tabs.innerHTML = `<div>${TABS.map(([k, i, t]) => `<button class="tab" data-tab="${k}">${ic(i)}${t}</button>`).join('')}<i></i></div>`;
  $$('.tab', tabs).forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('i', tabs).style.transform = `translateX(${-100 * TABS.findIndex(t => t[0] === tab)}%)`;
}
tabs.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); scrollTo(0, 0); } };

const zero = n => n ? ar(n) : '–'; // the Arabic zero alone reads as a stray dot
const tasks = (r, n) => [r && `مراجعة ${count(r, AYAT_G)}`, n && (n === 1 ? 'آية جديدة' : n === 2 ? 'آيتان جديدتان' : `${ar(n)} آيات جديدة`)].filter(Boolean).join('، و');
function home(end) {
  const p = L.plan(S, Q, ORDER, day()), n = p.review.length + p.fresh.length, more = L.nextNew(S, Q, ORDER, 1);
  const c = end?.c ?? S.cur, last = Math.max(0, ...Object.keys(S.days).map(Number)), away = last && day() - last > 3;
  const got = L.known(S, c, Q).filter(Boolean).length; let h, t, b;
  if (end) {
    const k = end.fresh.length;
    h = end.full ? `اكتملت شمسة سورة ${Q[c].name}` : k ? (k === 1 ? 'صعدت درجة' : k === 2 ? 'صعدت درجتين' : `صعدت ${ar(k)} درجات`) : 'ثبتت الدرجات';
    t = end.full ? 'اقرأ بها في صلاتك القادمة ليثبت حفظها.' : k ? 'اقرأ بما حفظته اليوم في صلاتك القادمة.' : 'راجعت ما حان وقته، والحفظ يثبت بالتعاهد.';
    b = `${end.gem ? '<button class="btn" id="gem">فتح كنز جديد</button>' : ''}<button class="btn ${end.gem ? 'plain' : ''}" id="ok">تم</button>`;
  } else if (n) {
    const min = Math.max(1, Math.round(p.review.length * .35 + p.fresh.length * 2));
    h = away ? 'أهلًا بعودتك' : 'ورد اليوم'; t = `${tasks(p.review.length, p.fresh.length)}. ${min === 1 ? 'نحو دقيقة' : min === 2 ? 'نحو دقيقتين' : `نحو ${ar(min)} ${min <= 10 ? 'دقائق' : 'دقيقة'}`}${S.when && !away ? `، ${WHEN[S.when]}` : ''}.`;
    b = '<button class="btn" id="go">بدء الورد</button>';
  } else {
    const tm = L.plan({ ...S, days: {} }, Q, ORDER, day() + 1); h = more.length ? 'تم ورد اليوم' : 'اكتمل جزء عمّ'; t = `غدًا: ${tasks(tm.review.length, tm.fresh.length) || 'لا شيء مستحق'}.`;
    b = more.length ? '<button class="btn alt" id="more">آية إضافية</button>' : '';
  }
  app.innerHTML = `<div class="home"><div class="top"><button class="where" id="where" aria-label="سورة ${Q[c].name}، تفاصيل السورة"><span>${Q[c].name} <small>${got ? `${ar(got)} من ${ar(Q[c].a.length)}` : count(Q[c].a.length, AYAT)}</small></span></button><button class="ib" id="gear" aria-label="الإعدادات">${ic('gear')}</button></div>${scene(c, end?.fresh)}<section class="panel" aria-live="polite"><h2>${h}</h2><p>${t}</p>${b}</section></div>`;
  $('#where').onclick = () => sura(c); $('#gear').onclick = settings;
  const pluck = M.strings($('.scene'), k => ayahSheet(...at(k)));
  if (end?.fresh.length) { M.climb($('.rungs'), 250 / Math.min(6, Q[c].a.length)); end.fresh.forEach((i, n) => setTimeout(() => pluck(key(c, i)), 1050 + n * 140)); }
  else if (end) Q[c].a.forEach((_, i) => setTimeout(() => pluck(key(c, i)), 250 + i * 70));
  if ($('#go')) $('#go').onclick = () => still(p); if ($('#more')) $('#more').onclick = () => begin({ ...L.plan(S, Q, ORDER, day(), true), review: [] });
  if ($('#ok')) $('#ok').onclick = render; if ($('#gem')) $('#gem').onclick = () => { gem(end.gem); dlg.addEventListener('close', render, { once: true }); };
  if (!end) keep([...p.review.map(at), ...L.nextNew(S, Q, ORDER, 4)]);
}

function suras() {
  const t = day();
  app.innerHTML = `<div class="top"><h1>السور</h1></div><p class="soft">لكل سورة شمسة، ولكل آية ورقة فيها.</p><div class="suras">${ORDER.map(c => {
    const k = L.known(S, c, Q).filter(Boolean).length, n = Q[c].a.length, d = Q[c].a.some((_, i) => S.a[key(c, i)]?.d <= t);
    return `<button class="sura" data-c="${c}">${shamsaSvg(c)}<b>${Q[c].name}</b><small class="${d ? 'due' : ''}">${d ? 'للمراجعة' : k === n ? 'مكتملة' : k ? `${ar(k)} من ${ar(n)}` : count(n, AYAT)}</small></button>`;
  }).join('')}</div>`;
  $$('.sura').forEach(b => b.onclick = () => sura(+b.dataset.c));
}

function firm() {
  const t = day(), v = Object.values(S.a), lv = [v.filter(x => x.b >= 4).length, v.filter(x => x.b >= 2 && x.b < 4).length, v.filter(x => x.b < 2).length], d = L.dayCount(S);
  const wk = Array.from({ length: 7 }, (_, i) => t - 6 + i), nm = new Intl.DateTimeFormat('ar', { weekday: 'short', timeZone: 'UTC' });
  app.innerHTML = `<div class="top"><h1>ثباتي</h1><button class="ib" id="gear" aria-label="الإعدادات">${ic('gear')}</button></div>
  <div class="trio"><div><b>${zero(lv[0])}</b><span>راسخة</span></div><div><b>${zero(lv[1])}</b><span>ثابتة</span></div><div><b>${zero(lv[2])}</b><span>جديدة</span></div></div>
  <h2>${d ? `واظبت ${count(d, DAYS_G)}` : 'لم يبدأ الورد بعد'}</h2><p class="soft small">هذا العدد لا يعود إلى الصفر إن فاتك يوم.</p><div class="week">${wk.map(x => { const nmx = nm.format(new Date(x * 864e5)); return `<div class="${x === t ? 't' : ''}"><svg viewBox="0 0 44 46" aria-hidden="true"><path class="${S.days[x] ? '' : 'none'}" d="${S.days[x] ? 'M27 4L17 42' : 'M20.500 32L18 42'}"/></svg><span aria-label="${nmx}، ${S.days[x] ? 'تم الورد' : 'لا ورد'}">${nmx.replace(/^ال/, '')}</span></div>`; }).join('')}</div>
  <h2>الكنوز</h2><p class="soft small">أحاديث في فضل القرآن، تنفتح مع تقدّمك.</p>
  <div class="gems">${[...L.GEMS].sort((a, b) => S.gems.includes(b[0]) - S.gems.includes(a[0])).map(([k, w, f]) => { const [h, n] = f(S, Q, ORDER), g = Math.min(h, n); return S.gems.includes(k) ? `<div class="gem"><b class="small soft">${w}</b><p class="q">«${esc(HADITH[k].q)}»</p><span class="soft small">${HADITH[k].src}</span></div>` : `<div class="gem shut"><b>${w}</b><svg class="bar" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect x="${100 - 100 * g / n}" width="${100 * g / n}" height="6"/></svg><span>${ar(g)} / ${ar(n)}</span></div>`; }).join('')}</div>
  <p class="note">الأجر عند الله وحده. ما تراه هنا علامات تعين على المداومة، لا أكثر.</p>`;
  $('#gear').onclick = settings;
}

/* ---------- sheets ---------- */
function sheet(title, html) { hush(); dlg.innerHTML = `<div class="sh"><h2 id="dt">${title}</h2><button class="ib" id="cls" aria-label="إغلاق">${ic('x')}</button></div><div class="sb">${html}</div>`; $('#cls').onclick = () => dlg.close(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
dlg.addEventListener('close', () => hush()); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
const gem = k => { sheet('كنز جديد', `<div class="mid"><p class="hadith">${`«${HADITH[k].q}»`.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</p><p class="soft small">${HADITH[k].src}</p></div><p class="soft small">تجده دائمًا في «ثباتي».</p>`); M.rise($$('.hadith span'), 45, 1200); };
function ayahSheet(c, i) {
  const x = S.a[key(c, i)], left = x && x.d - day();
  sheet(`${Q[c].name}، الآية ${ar(i + 1)}`, `<div class="mid tap">${basmala(c, i)}${ayah(c, i, { id: 'ay' })}${playBtn('pl')}<p class="soft small">المس كلمةً لسماعها وحدها.</p></div><div class="mean"><b>المعنى</b><p>${esc(Q[c].a[i].m)}</p></div>${x ? `<p class="soft small">${left <= 0 ? 'حان وقت مراجعتها.' : `المراجعة القادمة ${left === 1 ? 'غدًا' : `بعد ${count(left, DAYS_G)}`}.`}</p>` : ''}`);
  wirePlay('pl', () => $('#ay'), c, i); $$('#ay .w').forEach(s => s.onclick = () => recite(c, i, { box: $('#ay'), word: +s.dataset.w }));
}
function sura(c) {
  const a = Q[c].a, all = L.done(S, c, Q), none = !L.known(S, c, Q).some(Boolean);
  sheet(`سورة ${Q[c].name}`, `<div class="mid">${shamsaSvg(c, 'big')}<p class="soft">${Q[c].place}، ${count(a.length, AYAT)}</p>${playBtn('all', 'استماع للسورة')}<p class="soft small">المس ورقةً في الشمسة لتبدأ من آيتها.</p></div><div>${c === 1 ? '' : `<p class="quran bas mid">${BASMALA}</p>`}<p class="quran mushaf">${a.map((_, i) => `<span class="v">${words(c, i).map(w => `<span class="w">${w}</span>`).join(' ')} \u06DD${ar(i + 1)}</span>`).join(' ')}</p></div>${all ? '' : `<button class="btn" id="cur">${c === S.cur ? 'متابعة هذه السورة' : 'حفظ هذه السورة الآن'}</button>`}${none ? '<button class="btn alt" id="had">أحفظها من قبل</button>' : ''}`);
  const b = $('#all'), vs = $$('.v', dlg), ps = $$('.big .petal', dlg), sing = i => ps.forEach((p, x) => p.classList.toggle('sing', x === i)), go = i => { sing(i); if (i >= a.length || !dlg.open) return hush(); recite(c, i, { box: vs[i], btn: b, then: () => go(i + 1) }); };
  b.onclick = () => { if (b.dataset.on) { hush(); sing(-1); } else go(0); };
  ps.forEach((p, i) => p.onclick = () => { go(i); vs[i].scrollIntoView({ block: 'nearest' }); }); M.bloom(ps);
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
  sheet('الإعدادات', `<div id="z"><p class="lab">حجم الآيات</p>${seg('حجم الآيات', SIZES, S.size)}<p class="quran ayah l mid">${words(1, 1).join(' ')}</p></div><div id="g"><p class="lab">الجديد كل يوم</p>${seg('الجديد كل يوم', GOALS, S.goal)}</div><div id="w"><p class="lab">موعد الورد</p>${seg('موعد الورد', Object.entries(WHEN), S.when)}</div>
  <div><p class="lab">نسخة احتياطية</p><p class="soft small">تقدّمك محفوظ في هذا الجهاز وحده.</p></div><button class="btn alt" id="out">حفظ نسخة</button><button class="btn alt" id="in">فتح نسخة محفوظة</button>
  <div class="mean"><b>عن «ارتقِ»</b><p>الرواية: حفص عن عاصم. التلاوة: المصحف المعلّم للشيخ محمود خليل الحصري، من <a href="https://everyayah.com" target="_blank" rel="noopener noreferrer">everyayah.com</a>. نص القرآن: <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer">مشروع تنزيل</a>. المعنى: التفسير الميسّر، مجمع الملك فهد.</p><p>لا حساب ولا إعلانات. يتصل التطبيق بالإنترنت لجلب التلاوة فقط.</p><p>هذا التطبيق معين على الحفظ، ولا يغني عن القراءة على شيخ متقن يصحّح التلاوة.</p></div><button class="btn plain" id="wipe">البدء من جديد</button>`);
  pick($('#z .chips'), v => { S.size = +v; document.documentElement.dataset.size = v; save(); }); pick($('#g .chips'), v => { S.goal = +v; save(); }); pick($('#w .chips'), v => { S.when = v; save(); });
  $('#out').onclick = () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.href = u; a.download = `irtaqi-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5e3); };
  $('#in').onclick = () => file.click();
  $('#wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'سيُمحى تقدّمك كله. المس مرة أخرى للتأكيد'; return; } S = L.fresh(); save(); tab = 'home'; dlg.close(); render(); };
  dlg.addEventListener('close', () => { if (!ses) render(); }, { once: true });
}
file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.v !== 1 || !x.a) throw 0; S = L.clean(x, Q, ORDER); S.ready = true; save(); if (dlg.open) dlg.close(); render(); toast('فُتحت النسخة'); } catch { toast('هذا الملف ليس نسخة من «ارتقِ»'); } };

/* ---------- first use ---------- */
const pre = new Set(); let pw = 'fajr', pg = 1;
function intro(n) {
  dress(true, true);
  const goalText = () => `${WHEN[pw]}، سأحفظ ${count(pg, AYAT_G)} وأراجع ما سبق.`;
  app.innerHTML = `<div class="intro">${[
    () => `<svg class="mark" viewBox="-107 -107 214 214" aria-hidden="true">${shamsa(94, [], true)}</svg><div class="fill"></div><h1 class="name">ارتقِ</h1><p>حفظ جزء عمّ آيةً آية، في دقائق كل يوم. كل آية تحفظها درجة في السلّم، وكل سورة شمسة تكتمل بآياتها.</p><div class="fill"></div><button class="btn" id="nx">البداية</button><button class="btn plain " id="in">فتح نسخة محفوظة</button>`,
    () => `<div class="fill"></div><h1>ما الذي تحفظه الآن؟</h1><p>لن تبدأ من الصفر. ما تختاره يدخل في المراجعة مباشرة.</p><div class="fill"></div><div class="panel"><div class="scroll chips" id="pre">${ORDER.map(c => `<button class="chip" data-c="${c}" aria-pressed="${pre.has(c)}">${Q[c].name}</button>`).join('')}</div></div><button class="btn" id="nx">${pre.size ? 'التالي' : 'لا شيء بعد'}</button>`,
    () => `<div class="fill"></div><h1>متى يكون وردك؟</h1><p>ربط الورد بصلاة ثابتة يجعل تذكّره أسهل.</p><div class="fill"></div><div class="panel"><div id="w">${seg('موعد الورد', Object.entries(WHEN), pw)}</div><br><p class="lab">الجديد كل يوم</p><div id="g">${seg('الجديد كل يوم', GOALS, pg)}</div><p class="vow" id="vow" aria-live="polite">${goalText()}</p></div><button class="btn" id="nx">إلى السلّم</button>`,
  ][n]()}</div>`;
  scrollTo(0, 0);
  if (n === 0) M.bloom($$('.mark .petal'));
  if (n === 0) $('#in').onclick = () => file.click();
  if (n === 1) $('#pre').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const c = +b.dataset.c, on = !pre.has(c); on ? pre.add(c) : pre.delete(c); b.setAttribute('aria-pressed', on); $('#nx').textContent = pre.size ? 'التالي' : 'لا شيء بعد'; };
  if (n === 2) { const up = () => $('#vow').textContent = goalText(); pick($('#w .chips'), v => { pw = v; up(); }); pick($('#g .chips'), v => { pg = +v; up(); }); }
  $('#nx').onclick = () => { if (n < 2) return intro(n + 1); S.when = pw; S.goal = pg; S.ready = true; had(ORDER.filter(c => pre.has(c))); save(); navigator.storage?.persist?.(); render(); };
}

/* ---------- the session ---------- */
// Stop, be present, begin: held once at the start of the daily wird.
function still(p) {
  dress(true, true);
  app.innerHTML = `<div class="pause"><div class="top"><button class="ib" id="quit" aria-label="رجوع">${ic('x')}</button></div><ol><li>توقّف.</li><li>انوِ.</li><li>ابدأ.</li></ol><p class="soft">أعوذ بالله من الشيطان الرجيم</p><button class="press" id="press"><svg viewBox="-56 -56 112 112" aria-hidden="true"><circle r="50"/><circle r="36"/><circle class="fillr" r="50" pathLength="1"/><circle class="dot" r="18"/></svg><span role="status">اضغط مطوّلًا</span></button></div>`;
  const box = $('.pause'), b = $('#press'), say = $('span', b); let t, full = false;
  const off = () => { clearTimeout(t); box.classList.remove('hold'); if (!full) say.textContent = 'اضغط مطوّلًا'; };
  b.onpointerdown = () => { box.classList.add('hold'); t = setTimeout(() => { full = true; say.textContent = 'ارفع إصبعك'; buzz(); }, 1200); };
  // Starting on release keeps it a real user gesture, which phones require before playing audio.
  b.onpointerup = () => { if (full) return begin(p, true); off(); }; b.onpointercancel = b.onpointerleave = () => { full = false; off(); };
  b.onclick = e => { if (e.detail === 0) begin(p, true); }; b.oncontextmenu = e => e.preventDefault();
  $('#quit').onclick = () => { clearTimeout(t); render(); };
}
function begin(p, calm) {
  const st = p.review.map(k => ({ t: 'recite', k, old: true })), m = p.review.length > 1 ? p.review.filter(k => L.meaning(Q, ...at(k))) : [];
  if (m.length) st.push({ t: 'mean', k: m[Math.floor(Math.random() * m.length)] });
  for (const [c, i] of p.fresh) { const k = key(c, i), n = words(c, i).length; st.push({ t: 'listen', k }); if (n > 2) st.push({ t: 'veil', k, r: 1 }, { t: 'veil', k, r: 2 }); if (n > 1) st.push({ t: 'fill', k }); st.push({ t: 'recite', k }); }
  const f = p.fresh.at(-1); if (f && f[1] > 0) st.push({ t: 'link', k: key(...f), from: Math.max(0, p.fresh[0][1] - 1) });
  if (!st.length) return; ses = { st, i: 0, calm, fresh: [], rev: 0, c: f?.[0] ?? at(p.review[0])[0] }; step();
}
const next = () => { hush(); buzz(); ses.i++; ses.i < ses.st.length ? step() : finish(); };
const buzz = () => navigator.userActivation?.hasBeenActive && navigator.vibrate?.(8);
function log(j) { const d = (S.days[day()] ??= [0, 0]); d[j]++; }
function finish() {
  const end = { c: ses.c, fresh: ses.fresh.map(k => at(k)[1]) }; end.full = ses.fresh.length > 0 && L.done(S, ses.c, Q);
  end.gem = L.nextGem(S, Q, ORDER); if (end.gem) S.gems.push(end.gem);
  if (L.done(S, S.cur, Q)) { const x = L.nextNew(S, Q, ORDER, 1)[0]; if (x) S.cur = x[0]; }
  save(); ses = null; tab = 'home'; render(); home(end);
}
function frame(title, sub, stage, act) {
  dress(false, true); const p = ses.i / ses.st.length, was = ses.was ?? 0; ses.was = p;
  app.innerHTML = `<div class="ses"><div class="top"><button class="ib" id="quit" aria-label="إنهاء الورد">${ic('x')}</button><div class="prog" role="img" aria-label="الخطوة ${ar(ses.i + 1)} من ${ar(ses.st.length)}"><i></i></div></div><div class="lead"><h1 tabindex="-1">${title}</h1><p>${sub}</p></div><div class="stage">${stage}</div><div class="act">${act}</div></div>`;
  const bar = $('.prog i'); bar.style.transform = `scaleX(${was})`; bar.getBoundingClientRect(); bar.style.transform = `scaleX(${p})`;
  scrollTo(0, 0); $('.lead h1').focus({ preventScroll: true });
  $('#quit').onclick = () => { hush(); if (ses.fresh.length || ses.rev) return finish(); ses = null; render(); };
}
const place = (c, i) => `${Q[c].name}، الآية ${ar(i + 1)}`;
const cue = (c, i) => i ? `<p class="quran cue">${words(c, i - 1).join(' ')} \u06DD${ar(i)}</p>` : basmala(c, i);
function step() { hush(); const s = ses.st[ses.i], [c, i] = at(s.k); ({ listen, veil, fill, recite: fromHeart, link, mean: meant })[s.t](s, c, i); }
function listen(s, c, i) {
  frame(place(c, i), ses.i === 0 && !ses.calm ? 'أعوذ بالله من الشيطان الرجيم' : 'استمع، ثم ردّد في الوقفة بعد الشيخ.', `${basmala(c, i)}${ayah(c, i, { id: 'ay', cls: 'tap' })}${playBtn('pl', 'إعادة')}<details class="mean"><summary>المعنى</summary><p>${esc(Q[c].a[i].m)}</p></details>`, '<button class="btn" id="nx">التالي</button>');
  const b = wirePlay('pl', () => $('#ay'), c, i); $$('#ay .w').forEach(w => w.onclick = () => recite(c, i, { box: $('#ay'), word: +w.dataset.w }));
  $('#nx').onclick = next; b.click();
}
function veil(s, c, i) {
  frame('اقرأها بصوتك', s.r === 1 ? 'سُترت بعض الكلمات. مرّر إصبعك عليها إن احتجت.' : 'سُتر أكثرها الآن.', `${ayah(c, i, { id: 'ay', hide: j => s.r === 1 ? j % 3 === 1 : j % 3 !== 0 })}${playBtn('pl')}`, '<button class="btn" id="nx">قرأتها</button>');
  peeks($('#ay')); wirePlay('pl', () => $('#ay'), c, i); $('#nx').onclick = next;
}
// The ayah on screen is always in its true order: a wrong word is never placed in it.
function fill(s, c, i) {
  const w = words(c, i), ask = L.asks(w.length).filter(j => j > 0); let q = 0;
  frame('ما الكلمة التالية؟', place(c, i), `${cue(c, i)}${ayah(c, i, { id: 'ay', hide: j => j >= ask[0], ask: ask[0] })}`, '<p class="say" id="say" role="status"></p><div class="opts quran" id="op"></div>');
  const sp = $$('#ay .w');
  const put = () => {
    const j = ask[q]; sp[j].classList.add('ask'); let miss = 0;
    $('#op').innerHTML = L.choices(Q, c, i, j).map(x => `<button class="opt">${x}</button>`).join('');
    $$('.opt').forEach(b => b.onclick = () => {
      if (b.textContent !== w[j]) { b.classList.add('out'); $('#say').textContent = 'ليست هذه، حاول مرة أخرى'; if (++miss > 1) $$('.opt').forEach(o => o.textContent === w[j] && o.classList.add('hint')); return; }
      $$('.opt').forEach(o => o.disabled = true); buzz(); $('#say').textContent = ''; q++;
      const more = []; for (let x = j; x < (ask[q] ?? w.length); x++) { reveal(sp[x]); if (x > j) more.push(sp[x]); }
      M.fly(sp[j], b); b.classList.add('gone'); M.rise(more, 50);
      setTimeout(() => { if (!b.isConnected) return; if (q < ask.length) put(); else { $('.act').innerHTML = '<button class="btn" id="nx">التالي</button>'; $('#nx').onclick = next; $('#nx').focus({ preventScroll: true }); } }, 460);
    });
  };
  put();
}
function fromHeart(s, c, i) {
  frame('من حفظك', i ? `${Q[c].name}، ما بعد هذه الآية` : `أول سورة ${Q[c].name}`, `${cue(c, i)}${ayah(c, i, { id: 'ay', hide: () => true })}`, '<p class="say">اقرأها بصوت تسمعه، ثم اكشفها للمقارنة.</p><button class="btn" id="show">كشف الآية</button>');
  peeks($('#ay'));
  $('#show').onclick = () => {
    openAll($('#ay')); $('.stage').insertAdjacentHTML('beforeend', playBtn('pl')); wirePlay('pl', () => $('#ay'), c, i);
    $('.act').innerHTML = '<p class="say">كيف كانت؟</p><div class="grades"><button class="btn" data-g="2">أتقنتها</button><button class="btn alt" data-g="1">تردّدت</button><button class="btn alt" data-g="0">نسيتها</button></div>';
    $$('[data-g]').forEach(b => b.onclick = () => judge(s, +b.dataset.g)); $('[data-g="2"]').focus({ preventScroll: true });
  };
}
function judge(s, g) {
  if (g < 2 && !s.again) S.hard++;
  const retry = g === 0 && !s.again;
  if (s.old) { S.a[s.k] = L.grade(S.a[s.k], g, day()); S.rev++; ses.rev++; log(1); }
  else if (!retry && (!s.again || s.nu)) { S.a[s.k] ??= L.grade(null, g, day()); ses.fresh.push(s.k); log(0); }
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
  $$('.opt').forEach(b => b.onclick = () => { if (+b.dataset.j !== i) { b.classList.add('out'); $('#say').textContent = 'هذه آية أخرى، حاول مرة أخرى'; return; } $$('.opt').forEach(x => x.disabled = true); b.classList.add('yes'); setTimeout(() => b.isConnected && next(), 900); });
}

document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('span.w[role=button]')) { e.preventDefault(); e.target.click(); } });
let seen = day(); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else if (!ses && !dlg.open && S.ready && seen !== day()) { seen = day(); render(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
render();
