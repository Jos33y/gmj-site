import { test } from 'node:test';
import assert from 'node:assert/strict';
import { themeOf, dateInText, titleCase, clean, seconds, buildServices, serviceDate, type RawVideo } from './parse';

const v = (o: Partial<RawVideo> & { title: string; actualStart: string; duration: string }): RawVideo => ({
  id: Math.random().toString(36).slice(2), description: '', publishedAt: o.actualStart, live: 'none',
  scheduledStart: null, actualEnd: null, views: 10, thumb: '', ...o,
});

test('themes come out of the many title shapes', () => {
  assert.equal(themeOf('CROSS OVER SERVICE - THEME: THE POWER OF YOUR EXPECTATIONS', ''), 'THE POWER OF YOUR EXPECTATIONS');
  assert.equal(themeOf('CROSS OVER SERVICE-THEME: THEME: DEFEATING THE SPIRIT OF NO TO PROGRESS', ''), 'DEFEATING THE SPIRIT OF NO TO PROGRESS');
  assert.equal(themeOf('CROSS OVER SERVICE ||THEME: IT IS FINISHED|| MINISTERING: PROPHET S.S.A ORUKU', ''), 'IT IS FINISHED');
  assert.equal(themeOf('3 DAYS MONTHLY PROGRAMME (DAY 3 VIGIL)', "Welcome to today's 3 DAYS MONTHLY PROGRAMME (DAY 3 VIGIL) THEME: WAGING WAR AGAINST THE EVIL KING RULING OVER YOUR LIFE | MINISTERING: PROPHET S.S.A ORUKU | 17TH JULY, 2026."),
    'WAGING WAR AGAINST THE EVIL KING RULING OVER YOUR LIFE');
  assert.equal(themeOf('ANOINTING THAT BREAKS THE YOKE OF TOILING & LIMITATION - PROPHET S.S.A ORUKU | 10 - 11 - 2022', ''), 'ANOINTING THAT BREAKS THE YOKE OF TOILING & LIMITATION');
  assert.equal(themeOf('PROPHETIC HOUR | 14TH DECEMBER, 2026 | MINISTERING: PROPHET S.S.A ORUKU', ''), null);
  assert.equal(themeOf('THURSDAY SERVICE', ''), null);
  assert.equal(themeOf('SEPTEMBER 16th 2021', ''), null);
});

test('a theme cut short in the title is taken whole from the description', () => {
  assert.equal(themeOf('YOU AND YOUR PROPHET FORUM (UPPER ROOM EXPERIENCE) |THEME:YOU AND YOUR PROPHE', 'YOU AND YOUR PROPHET FORUM |THEME:YOU AND YOUR PROPHET | MINISTERING: PROPHET S.S.A ORUKU'), 'YOU AND YOUR PROPHET');
});

test('their typing slips are corrected', () => {
  assert.equal(clean('3 DAYS QUATERLY PROGRAMME'), '3 DAYS QUARTERLY PROGRAMME');
  assert.equal(clean('PROPHERTIC HOUR'), 'PROPHETIC HOUR');
  assert.equal(clean('Goodmorning Jesus Street evangelism'), 'GOOD MORNING JESUS STREET EVANGELISM');
  assert.equal(clean('Loose Him and Let Him Go(series 4)'), 'LOOSE HIM AND LET HIM GO (SERIES 4)');
});

test('title case keeps small words small and the Prophet\'s initials intact', () => {
  assert.equal(titleCase('THE MYSTERY OF HIS MERCY: THE ONLY OPTION'), 'The Mystery of His Mercy: The Only Option');
  assert.equal(titleCase("EMANCIPATION FROM PHARAOH'S OPPRESSION"), "Emancipation from Pharaoh's Oppression");
  assert.equal(titleCase('WITH PROPHET S.S.A ORUKU'), 'With Prophet S.S.A. Oruku');
});

test('dates written in titles, including impossible ones', () => {
  assert.equal(dateInText('CROSS OVER SERVICE | 30TH NOVEMBER, 2026'), '2026-11-30');
  assert.equal(dateInText('SEPTEMBER 16th 2021'), '2021-09-16');
  assert.equal(dateInText('CROSSOVER SERVICE | 28tht February 2022'), '2022-02-28');
  assert.equal(dateInText('CROSS OVER SERVICE | 31ST NOVEMBER, 2023'), null);
  assert.equal(seconds('PT4H21M20S'), 15680);
  assert.equal(seconds('P0D'), 0);
});

test('a night service that crosses midnight belongs to the evening it began', () => {
  assert.equal(serviceDate(v({ title: 'CROSS OVER SERVICE', actualStart: '2026-08-31T21:46:00Z', duration: 'PT2H' })), '2026-08-31');
  assert.equal(serviceDate(v({ title: 'CROSS OVER SERVICE', actualStart: '2026-09-01T00:34:00Z', duration: 'PT2H' })), '2026-08-31');
});

test('parts of one stream become one service, and programmes are recognised', () => {
  const s = buildServices([
    v({ title: 'CROSS OVER SERVICE - THEME: DEALING WITH THE EATERS OF FLESH', actualStart: '2026-08-31T21:46:00Z', duration: 'PT2H38M' }),
    v({ title: 'CROSS OVER SERVICE - THEME: DEALING WITH THE EATERS OF FLESH', actualStart: '2026-09-01T00:34:00Z', duration: 'PT2H52M' }),
    v({ title: 'PROPHETIC HOUR WITH PROPHET S.S.A ORUKU', actualStart: '2026-11-30T06:00:00Z', duration: 'PT1H44M' }),
    v({ title: '3 DAYS MONTHLY PROGRAMME (DAY 2) THEME: THE ANCIENT OF DAYS', actualStart: '2026-09-17T07:30:00Z', duration: 'PT7H' }),
    v({ title: 'Welcome to today', actualStart: '2026-11-26T07:00:00Z', duration: 'PT5H' }),
  ]);
  const by = Object.fromEntries(s.map((x) => [x.slug, x]));
  assert.equal(s.length, 4);
  assert.equal(by['2026-08-31-cross-over']!.parts.length, 2);
  assert.equal(by['2026-08-31-cross-over']!.title, 'Dealing with the Eaters of Flesh');
  assert.equal(by['2026-11-30-prophetic-hour']!.kind, 'prophetic-hour');
  assert.equal(by['2026-09-17-3-day-programme-day-2']!.day, 2);
  assert.equal(by['2026-11-26-thursday-service']!.kind, 'thursday'); // no keyword, but Thursday morning
});

test('a short clip during a service joins it; one on its own is a clip', () => {
  const s = buildServices([
    v({ title: 'NIGHT VIGIL | 24th September 2021', actualStart: '2021-09-24T21:00:00Z', duration: 'PT6H' }),
    v({ title: 'NIGHT VIGIL | 24th September 2021', actualStart: '2021-09-25T01:00:00Z', duration: 'PT4M' }),
    v({ title: 'Let somebody shout Hosanna! Claim these prophetic declarations', actualStart: '2025-08-11T17:01:00Z', duration: 'PT3M23S' }),
  ]);
  assert.equal(s.length, 2);
  assert.equal(s.find((x) => x.kind === 'declaration')!.title.startsWith('Let Somebody Shout Hosanna'), true);
});

test('programme counts read naturally', async () => {
  const { countOf } = await import('./parse');
  assert.equal(countOf('cross-over', 62), '62 Cross Over services');
  assert.equal(countOf('special', 55), '55 special services');
  assert.equal(countOf('three-day', 161), '161 3-Day Programme services');
});

test('a stream that broke into two videos is one service in two parts (16 Dec 2026)', () => {
  const t = '3 DAYS MONTHLY PROGRAMME (DAY 1) THEME: MY STORY MUST CHANGE';
  const s = buildServices([
    v({ title: t, actualStart: '2026-12-16T06:04:00Z', actualEnd: '2026-12-16T06:59:45Z', duration: 'PT55M45S' }),
    v({ title: t, actualStart: '2026-12-16T07:08:00Z', actualEnd: '2026-12-16T11:56:59Z', duration: 'PT4H48M59S' }),
  ]);
  assert.equal(s.length, 1);
  const w = s[0]!;
  assert.equal(w.slug, '2026-12-16-3-day-programme-day-1');
  assert.equal(w.title, 'My Story Must Change');
  assert.deepEqual(w.parts.map((p) => p.seconds), [3345, 17339]); // earliest first
  assert.equal(w.seconds, 3345 + 17339);
});

test('a part still streaming at sync time is kept, marked live', () => {
  const t = '3 DAYS MONTHLY PROGRAMME (DAY 1) THEME: MY STORY MUST CHANGE';
  const s = buildServices([
    v({ title: t, actualStart: '2026-12-16T06:04:00Z', duration: 'PT55M45S' }),
    v({ title: t, actualStart: '2026-12-16T07:08:00Z', duration: 'P0D', live: 'live' }),
  ]);
  assert.equal(s.length, 1);
  assert.deepEqual(s[0]!.parts.map((p) => p.live), [false, true]);
  assert.equal(s[0]!.live, true);
});

test('a daytime live stream keeps its own date when the description was copied from the day before', () => {
  const day2 = v({ title: '3 DAYS MONTHLY PROGRAMME (DAY 2) THEME: DIVINE TOUCH FROM THE GOD OF ALL POSSIBILITIES', description: 'MINISTERING: PROPHET S.S.A ORUKU | 18TH NOVEMBER, 2026.', actualStart: '2026-11-19T07:38:20Z', duration: 'PT5H14M55S' });
  assert.equal(serviceDate(day2), '2026-11-19');
  // A night service that carries on after 5am still belongs to the night before.
  const tail = v({ title: 'CROSS OVER NIGHT | 30th September, 2022', actualStart: '2022-10-01T04:13:27Z', duration: 'PT1H44M' });
  assert.equal(serviceDate(tail), '2022-09-30');
});
