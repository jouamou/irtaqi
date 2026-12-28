// usage: node build.mjs <rawDir> <outDir>
import fs from 'fs';
const [,, raw, out] = process.argv, R = f => JSON.parse(fs.readFileSync(raw + '/' + f, 'utf8'));
const T = {}; for (const l of fs.readFileSync(raw + '/tanzil.txt', 'utf8').split('\n')) { const m = l.match(/^(\d+)\|(\d+)\|(.+)$/); if (m) (T[m[1]] ??= [])[m[2] - 1] = m[3].trim(); }
const list = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)];
const taf = {}; for (const a of R('fat.json').data.ayahs) taf['1:' + a.numberInSurah] = a.text; for (const a of R('muy.json').data.ayahs) taf[a.surah.number + ':' + a.numberInSurah] = a.text;
const names = Object.fromEntries(R('ch.json').chapters.map(c => [c.id, c]));
const S = {};
for (const c of list) {
  const seg = R(`seg/${c}.json`).audio_files, by = Object.fromEntries(seg.map(f => [f.verse_key, f.segments]));
  S[c] = { name: ({ 82: 'الانفطار', 84: 'الانشقاق' })[c] ?? names[c].name_arabic, place: names[c].revelation_place === 'makkah' ? 'مكية' : 'مدنية', a: T[c].map((t, i) => {
    let tk = t.split(' '); if (i === 0 && c !== 1) tk = tk.slice(4);
    const w = []; for (const x of tk) /^[\u06D6-\u06ED]+$/.test(x) ? w[w.length - 1] += ' ' + x : w.push(x);
    const s = by[`${c}:${i + 1}`]; if (s.length !== w.length || !taf[`${c}:${i + 1}`]) throw Error(c + ':' + (i + 1));
    return { w: w.join('|'), t: s.map(x => [x[2], x[3]]).flat(), m: taf[`${c}:${i + 1}`].trim() }; }) };
}
const head = `// Quran text: Tanzil Quran Text (Uthmani, Version 1.1), Copyright (C) 2007-2026 Tanzil Project, CC BY 3.0, https://tanzil.net
// Verbatim text, changing it is not allowed. Words are separated by "|" only to mark the reciter's word timings.
// m: al-Tafsir al-Muyassar (King Fahd Complex). t: start and end of each word, in ms, in the al-Husary teaching recitation.
`;
fs.writeFileSync(out + '/quran.js', head + `export const ORDER = ${JSON.stringify(list)};\nexport const BASMALA = ${JSON.stringify(T[1][0])};\nexport const Q = {\n${list.map(c => `${c}:${JSON.stringify(S[c])}`).join(',\n')}\n};\n`);
const H = [['irtaq', 'abudawud', 1464, 'رواه أبو داود (١٤٦٤)، وقال الترمذي: حسن صحيح'], ['khayr', 'bukhari', 5027, 'رواه البخاري (٥٠٢٧)'], ['dawam', 'bukhari', 6465, 'رواه البخاري (٦٤٦٥)'], ['ajran', 'muslim', 1862, 'رواه مسلم (٧٩٨)'], ['taahud', 'bukhari', 5033, 'رواه البخاري (٥٠٣٣)'], ['thuluth', 'bukhari', 5013, 'رواه البخاري (٥٠١٣)'], ['muawwidhat', 'muslim', 1891, 'رواه مسلم (٨١٤)'], ['raf', 'muslim', 1897, 'رواه مسلم (٨١٧)'], ['shafi', 'muslim', 1874, 'رواه مسلم (٨٠٤)'], ['utrujja', 'bukhari', 7560, 'رواه البخاري (٧٥٦٠)'], ['harf', 'tirmidhi', 2910, 'رواه الترمذي (٢٩١٠)، وقال: حسن صحيح غريب']];
const B = {}, o = {}; for (const [k, b, n, src] of H) { const t = (B[b] ??= R(b + '.json').hadiths).find(x => x.hadithnumber === n).text.replace(/[\u200e\u200f]/g, ''); const q = [...t.matchAll(/"([^"]+)"/g)].map(m => m[1].trim()); console.log(k, q.length, JSON.stringify(q)); o[k] = { q, src }; }
fs.writeFileSync(raw + '/hadith.json', JSON.stringify(o));
// hadith.js: wording is cut from the source collections by script, never typed.
const cut = (...x) => { const [s, a, b] = x.map(v => v.normalize('NFC')); const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('cut ' + a); return s.slice(i, j + b.length); };
const get = (b, n) => (B[b] ??= R(b + '.json').hadiths).find(x => x.hadithnumber === n).text.replace(/[\u200e\u200f]/g, '');
o.irtaq.src = 'رواه أبو داود (١٤٦٤) والترمذي (٢٩١٤) وقال: حسن صحيح';
o.shafi.q = [cut(o.shafi.q[0], 'اقْرَءُوا', 'لأَصْحَابِهِ')]; o.utrujja.q = [cut(o.utrujja.q[0], 'مَثَلُ', 'وَرِيحُهَا طَيِّبٌ')];
o.fatiha = { q: [cut(get('bukhari', 4474), 'هِيَ السَّبْعُ', 'أُوتِيتُهُ')], src: 'رواه البخاري (٤٤٧٤)' };
o.sakina = { q: [cut(get('muslim', 6853), 'وَمَا اجْتَمَعَ', 'فِيمَنْ عِنْدَهُ')], src: 'رواه مسلم (٢٦٩٩)' };
o.muawwidhat.q = [o.muawwidhat.q[0].replace(/\{\s*/g, '﴿').replace(/\s*\}/g, '﴾')];
fs.writeFileSync(out + '/hadith.js', '// Wording taken by script from the hadith collections (github.com/fawazahmed0/hadith-api).\nexport const HADITH = ' + JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { q: v.q[0], src: v.src }])), null, 1) + ';\n');
