# Irtaqi · ارتقِ

Memorise Juz Amma one ayah at a time, in Arabic, a few minutes a day. Same spirit as [Hsab](https://github.com/jouamou/hsab) and [Hilal](https://github.com/jouamou/hilal): no build step, no account, no ads, works offline.

**Open it:** https://jouamou.github.io/irtaqi/

The name comes from the hadith «يُقال لصاحب القرآن اقرأ وارتقِ ورتّل» (Abu Dawud 1464, Tirmidhi 2914): recite and ascend. Each ayah is a rung on a ladder that stands in the arch of the app's icon. Each surah has a shamsa, the illuminated rosette of old mushafs, with exactly one petal per ayah.

## How it teaches
| In the app | Idea behind it |
| --- | --- |
| Listen, read with words veiled, choose the next word, recite from memory | Support fades until recall is unaided |
| Twelve or so games drawn at random: the lamp, the word you heard, where the sheikh stopped, the missing word, first letters, vanishing words and more | The same ayah met in different ways is remembered better, and not knowing what comes next keeps attention fresh. The order stays gentle to hard |
| «أحفظها» on every ayah, and revising any ayah or surah at any time | No time spent on what is already known, and the learner stays in charge |
| A flower that opens while you recite aloud | Saying it aloud fixes it better than reading in silence |
| One small mission a day, away from the screen | What is learnt gets used: in prayer, with family |
| «Two ayahs left», the nearest marks, the first word of tomorrow's ayah | A close end and an open question both bring people back |
| Rungs sag as a review comes due, and tighten once recited | Spaced repetition (1, 2, 5, 12, 30, 60, 120 days), after «تعاهدوا القرآن» |
| «What do you already know?» at the start | Nobody starts from zero |
| A wird tied to a prayer | A habit holds better on a fixed anchor |
| Joining each ayah to the one before | Fixes the usual weak point in hifz |
| A forgotten ayah is heard and tried again at once | Mistakes teach, they do not punish |
| Days kept never go back to zero | Steadiness without guilt |

## Look and motion
- The same calm look as Hilal, Hsab and Himma: a pale ground, white rounded cards, one green taken from the icon and its lighter tint. The full green always marks what matters now. Dark mode follows the device.
- One main button per screen. On the home screen, the choice of the day, the goal and the surah wait behind a single line.
- Motion answers a touch or shows a change: rungs tremble like strings when stroked, words light up with the recitation, the chosen word travels to its place, veils lift under a sweeping finger, the ladder moves down a rung as you climb. The device's reduced motion setting is respected.
- The surahs: each one is a flower on its own card. Its petals fill as the ayahs are learnt, and the card says when a review is due.
- Celebrations are kept for real marks: a finished surah, 10, 25, 50 ayahs, 3, 7, 14 days. Petals can be thrown and pushed by hand, and are cleared before the next ayah is read.
- The daily wird opens with a held button: stop, intend, begin.
- Ayah size can be changed in Settings.
- Grown-ups can hear the recitation at 1x, 1.5x or 2x, in the sheikh's own pitch, from the button beside every play button. Children always hear the original pace.

## A program with a goal, and the choice of the day
- The goal is part of the juz or all of it, by a date. The daily share is worked out each day from what is left, starts lighter for two weeks, and a missed day spreads over the rest. Each surah is a stage with its own date.
- On any day the home screen offers the program, something new, or revision. It returns to the program the next day.
- Grown-ups learn the classic way: listen and repeat three times, recite from memory, join. No games, petals or celebrations. The games are one touch away, in Settings, in the program, or while learning an ayah.

## Car mode
The car on the home screen starts 10, 20 or 30 minutes of listening and repeating, by ear alone. Start it before driving off.
- It goes on from the very ayah where the last drive stopped, or follows the program, or takes only new ayahs, or only known ones.
- The program opens with ayahs due for review, then up to five new ones: each three times, then joined to those before it. The next drive starts new ayahs after the last one heard, and brings other known ones. Once ten are waiting to be recited, it repeats those.
- The turn to repeat is as long as the ayah itself. It is made by replaying the silence recorded after each ayah, so the player never stops and is made to go on with the screen off.
- Steering wheel, headset and lock screen buttons work: pause, next ayah, hear it again.
- The recitation is saved on the device before leaving, so a weak signal does not matter.
- It keeps the day and counts reviews, and so counts towards the marks and treasures. Hearing is not memorising: new ayahs wait in the wird, and join the ladder once recited from memory.

## Children and families
Several learners can share one device, each with their own ladder and surahs, and one shared total for the home. Learners are never ranked. The children's version is its own world, not a bigger copy: each surah is a kite that climbs with every ayah, and each ayah is a bow on its tail that loosens when a review is due. It has its own two colours, its own games (the finger that reads, gathering the clouds), three listens with a bow tied each time, shorter reviews, two choices instead of three, and a page for the parents with the ayahs worth listening to.

## Rewards and adab
- Rewards are petals, rungs, flowers and sourced hadiths. Praise is for effort. No points, no ranking, no chance-based prizes. The app says plainly that reward is with Allah alone.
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
Progress and learners' names stay in the browser. The voice flower asks for the microphone only when touched, measures loudness only, records nothing, and does not judge the recitation. The page's security policy allows one outside address, the recitation host. Save a copy from Settings now and then.

## Files
`app.js` screens · `motion.js` animations · `kite.js` the children's kites · `cheer.js` praise, milestones and missions · `learn.js` learning logic · `quran.js` text, meaning and timings (generated) · `hadith.js` (generated) · `sw.js` offline use. Bump the version in `sw.js` when files are added. `tests/build-data.mjs` is the script that generated the data.

Tests: `node --test "tests/*.test.mjs"`
