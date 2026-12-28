# Irtaqi · ارتقِ

Memorise Juz Amma one ayah at a time, in Arabic, a few minutes a day. Same spirit as [Hsab](https://github.com/jouamou/hsab) and [Hilal](https://github.com/jouamou/hilal): no build step, no account, no ads, works offline.

**Open it:** https://jouamou.github.io/irtaqi/

The name comes from the hadith «يُقال لصاحب القرآن اقرأ وارتقِ ورتّل» (Abu Dawud 1464, Tirmidhi 2914): recite and ascend. Each ayah is a rung on a rope ladder. Each surah has a shamsa, the illuminated rosette of old mushafs, with exactly one petal per ayah.

## How it teaches
| In the app | Idea behind it |
| --- | --- |
| Listen, read with words veiled, choose the next word, recite from memory | Support fades until recall is unaided |
| Rungs sag as a review comes due, and tighten once recited | Spaced repetition (1, 2, 5, 12, 30, 60, 120 days), after «تعاهدوا القرآن» |
| «What do you already know?» at the start | Nobody starts from zero |
| A wird tied to a prayer | A habit holds better on a fixed anchor |
| Joining each ayah to the one before | Fixes the usual weak point in hifz |
| A forgotten ayah is heard and tried again at once | Mistakes teach, they do not punish |
| Days kept never go back to zero | Steadiness without guilt |

## Look and motion
- Two colours only, a deep green and a pale green. Everything else is one fading into the other, so full strength always marks what matters now.
- Motion answers a touch or shows a change: rungs tremble like strings when stroked, words light up with the recitation, the chosen word travels to its place, veils lift under a sweeping finger, the ladder moves down a rung as you climb. The device's reduced motion setting is respected.
- The daily wird opens with a held button: stop, intend, begin.
- Ayah size can be changed in Settings.

## Rewards and adab
- Rewards are petals, rungs and sourced hadiths. No points, no ranking, no chance-based prizes. The app says plainly that reward is with Allah alone.
- The ayah on screen always stays in its true order; a wrong word is never placed in it.
- No music, no sound effects, no pictures of living beings.
- It helps memorisation and does not replace reciting to a qualified teacher.

## Sources
- Quran text: [Tanzil](https://tanzil.net), Uthmani 1.1, verbatim, CC BY 3.0. Riwaya: Hafs from Asim.
- Recitation: Mahmoud Khalil al-Husary, teaching mushaf, streamed from [everyayah.com](https://everyayah.com) and kept on the device. Word timings: quran.com API.
- Meaning: al-Tafsir al-Muyassar, King Fahd Complex, via alquran.cloud.
- Hadith wording: [hadith-api](https://github.com/fawazahmed0/hadith-api), cut by script.
- Fonts: Readex Pro and Amiri Quran (SIL Open Font License).

## Privacy
Progress stays in the browser. The page's security policy allows one outside address, the recitation host. Save a copy from Settings now and then.

## Files
`app.js` screens · `motion.js` animations · `learn.js` learning logic · `quran.js` text, meaning and timings (generated) · `hadith.js` (generated) · `sw.js` offline use. Bump the version in `sw.js` when files are added. `tests/build-data.mjs` is the script that generated the data.

Tests: `node --test "tests/*.test.mjs"`
