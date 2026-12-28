// Encouragement: what gets celebrated, what gets said, and one small mission a day.
// Nothing here is random or a surprise prize: every celebration marks something the learner really did.
export const AYAHS = [10, 25, 50, 100, 150, 200, 300, 400, 500], DAYS = [3, 7, 14, 30, 40, 60, 100, 150, 200, 300, 365];

// Praise goes to the effort made, never to talent. Said in turn, so it does not wear out.
const FIRM = ['أحسنت', 'ما شاء الله', 'بارك الله فيك', 'ثبّتك الله', 'زادك الله حفظًا'];
export const praise = (g, n) => g === 2 ? FIRM[n % FIRM.length] : g === 1 ? 'خطوة جيدة، وبالتكرار تثبت' : 'لا بأس، نعيدها معًا';

const GROWN = [
  'اقرأ بما حفظته اليوم في صلاتك القادمة.', 'سمّع آية اليوم لأحد أهلك.', 'استمع إلى سورة {s} كاملة وأنت تتابع المكتوب.',
  'اقرأ معنى آية اليوم، ثم أخبر به أحدًا.', 'اقرأ من المصحف صفحة واحدة بتمهّل.', 'راجع سورة تحفظها وأنت تمشي.', 'ادعُ لمن علّمك أول سورة حفظتها.'];
const KIDS = [
  'سمّع آية اليوم لمن تحب في البيت.', 'اقرأ بما حفظته في صلاتك القادمة.', 'علّم أحدًا كلمة من آية اليوم.',
  'استمع إلى سورة {s} قبل النوم.', 'ابحث عن آية اليوم في المصحف.', 'ادعُ لمن يعلّمك القرآن.', 'اختر مكانًا هادئًا لوردك غدًا.'];
export const mission = (day, kid, sura) => { const l = kid ? KIDS : GROWN; return l[day % l.length].replace('{s}', sura); };

// Milestones passed and not celebrated yet, the biggest of each kind.
export function reached(S) {
  const top = (list, n, k) => { const v = list.filter(x => x <= n).at(-1); return v && !S.feats.includes(k + v) ? v : 0; };
  return { ayahs: top(AYAHS, Object.keys(S.a).length, 'a'), days: top(DAYS, Object.keys(S.days).length, 'd') };
}
export function mark(S) {
  const add = (list, n, k) => list.forEach(x => { if (x <= n && !S.feats.includes(k + x)) S.feats.push(k + x); });
  add(AYAHS, Object.keys(S.a).length, 'a'); add(DAYS, Object.keys(S.days).length, 'd');
}
export const ahead = (list, n) => list.find(x => x > n);
export const cleanFeats = x => [...AYAHS.map(n => 'a' + n), ...DAYS.map(n => 'd' + n)].filter(k => Array.isArray(x) && x.includes(k));
