// "2026 on the Mountain": the year told as achievements, built from the programme data (the monthly
// flyers) and the YouTube archive. Each month lands on the one thing it can be proud of; view counts
// are never shown, only order (Joseey, 19 Dec), so no minister ever sees a low number.
import programmes from './programmes.json';
import { services } from './watch';
import { photos } from './photos';
import { normaliseRefs } from '@/lib/scripture';
import { passage } from '@/lib/passage';
import { programmes as kinds } from '@/lib/watch/parse';
import type { Service } from '@/lib/watch/parse';

type Photo = (typeof photos)[keyof typeof photos];
export type Tone = 'night' | 'deep' | 'royal' | 'cyan' | 'white' | 'gold' | 'plum';

export interface Chapter {
  i: number; // 0 to 11
  month: string; // 2026-05
  name: string; // May
  tone: Tone;
  headline: string; // the achievement, set loud
  detail: string; // one or two sentences of what happened
  disc: { photo: Photo } | { figure: string; label: string }; // what sits inside the ring
  theme: string; // the month's word
  label: string; // "The word for May"
  quote: { text: string; ref: string } | null; // one verse (or the clause that carries the word), KJV
  prophecy: string | null; // as the Prophet gave it on the month's flyer
  watch: { service: Service; label: string } | null; // the one service to press play on
}

const YEAR = 2026;
const inYear = services.filter((s) => s.date.startsWith(String(YEAR)) && s.kind !== 'declaration');
const bySlug = (slug: string) => inYear.find((s) => s.slug === slug) ?? null;
const prettyDate = (iso: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

/** One verse from a reference, optionally cut to the clause that carries the month's word. */
function verse(ref: string, v: string, from?: string, to?: string): { text: string; ref: string } | null {
  const all = passage(normaliseRefs(ref)[0] ?? ref);
  const found = all.find((x) => x.ref === v);
  if (!found) return null;
  let text = found.text.replace(/\[([^\]]+)\]/g, '$1');
  if (from) { const a = text.indexOf(from); if (a >= 0) text = text.slice(a); }
  if (to) { const b = text.indexOf(to); if (b >= 0) text = text.slice(0, b + to.length); }
  text = text.charAt(0).toUpperCase() + text.slice(1);
  text = text.replace(/[,;:]$/, '').replace(/([^.!?])$/, '$1.');
  const book = (normaliseRefs(ref)[0] ?? ref).replace(/ \d+:.*$/, '');
  return { text, ref: `${book} ${v}` };
}

interface Story { tone: Tone; headline: string; detail: string; disc: Chapter['disc']; quote: Chapter['quote']; watch?: string }

// The achievements. Facts checked against the archive on 19 Dec 2026: April holds the most hours of
// any month (71.2), 31 July the longest Cross Over (8 h 6 min), 10 September the longest service
// (9 h 28 min) and the most watched, 12 May the most watched of the first half, and the three
// "Ancient Gates" services sit fourth to sixth of the year.
const stories: Story[] = [
  { tone: 'deep', headline: 'Twenty-one days.', detail: 'The year began on its knees: Shiloh, 21 days of prayer and fasting from 2 January, with the word for the whole year spoken over the family on its first day.',
    disc: { figure: '21', label: 'days of Shiloh' }, quote: null, watch: '2026-01-15-thursday-service' },
  { tone: 'white', headline: 'By this time tomorrow.', detail: 'Three days on the mountain in the third week, and a word that every delayed blessing would be released.',
    disc: { photo: photos.womenLaughing }, quote: verse('Deut 28:3-6', '28:3'), watch: '2026-02-19-3-day-programme-day-2' },
  { tone: 'royal', headline: '72 hours with God.', detail: 'The first of the year’s four 72-hour programmes: Jesus the Healer, the Only Option.',
    disc: { figure: '72', label: 'hours with God' }, quote: verse('Haggai 2:9', '2:9', undefined, 'than of the former'), watch: '2026-03-26-thursday-service' },
  { tone: 'cyan', headline: 'More hours than any month.', detail: 'April gave more time to prayer and the word than any other month of the year, and the 3-Day Programme stood against the storm: Power to Calm the Storm of Life.',
    disc: { figure: '71', label: 'hours of prayer and the word' }, quote: verse('Heb 4:16', '4:16'), watch: '2026-04-30-cross-over' },
  { tone: 'white', headline: 'Six days of mercy.', detail: 'The Covenant of His Mercy, 11 to 16 May: rallies through Abule Egba, then six days on the mountain, the last of them the Prophet’s birthday. Its second day was the most watched service of the first half of the year.',
    disc: { photo: photos.covenantWhite }, quote: verse('Ps 102:13', '102:13'), watch: '2026-05-12-covenant-of-his-mercy' },
  { tone: 'deep', headline: 'It ought not to be so.', detail: 'The second 72 Hours with God, from Wednesday morning to the Friday vigil till dawn.',
    disc: { photo: photos.programmePrayer }, quote: verse('Luke 1:26-36', '1:30'), watch: '2026-06-18-3-day-programme-day-2' },
  { tone: 'cyan', headline: 'The longest Cross Over.', detail: 'On the last night of July the family prayed into August for more than eight hours: Waging War Against Pharaoh from the Waters.',
    disc: { figure: '8', label: 'hours into August' }, quote: verse('Rev 3:7-8', '3:8', 'behold', 'no man can shut it'), watch: '2026-07-31-cross-over' },
  { tone: 'royal', headline: 'Delay and rejection, dealt with.', detail: 'The 3-Day Programme took on the spirit of delay and rejection, and the month closed with a Cross Over that ran past midnight into September.',
    disc: { figure: '08', label: 'August' }, quote: verse('1 Sam 16:13', '16:13', 'the Spirit of the LORD'), watch: '2026-08-31-cross-over' },
  { tone: 'gold', headline: 'The most watched service of 2026.', detail: 'Anointing That Breaks the Yoke, Thursday 10 September: nine and a half hours on the mountain, the longest service of the year, and the one the family watched more than any other.',
    disc: { figure: '9½', label: 'hours on the mountain' }, quote: verse('Prov 23:18', '23:18'), watch: '2026-09-10-thursday-service' },
  { tone: 'white', headline: 'One word, three weeks.', detail: 'Breaking the Ancient Gates of Limitation ran from one Thursday to the next and on into the 3-Day Programme, and all three are among the most watched services of the year.',
    disc: { figure: '3', label: 'weeks, one word' }, quote: verse('Ps 34:10', '34:10'), watch: '2026-10-08-thursday-service' },
  { tone: 'plum', headline: 'Fifteen years.', detail: 'The busiest month of the year and the most watched. The family marched through Abule Egba in GMJ@15 prints, filled the hall from 9 to 12 November to give thanks, and took Jesus to the street.',
    disc: { photo: photos.anniversaryBanner }, quote: verse('1 Pet 5:10', '5:10', 'make you perfect'), watch: '2026-11-11-anniversary' },
  { tone: 'deep', headline: 'My story must change.', detail: 'The year’s fourth 72 Hours with God, and the last word of the year before Cross Over Night.',
    disc: { figure: '31', label: 'December, Cross Over Night' }, quote: verse('Prov 23:18', '23:18'), watch: '2026-12-17-3-day-programme-day-2' },
];

const months = programmes.months as { month: string; theme: string; scripture: string; prophecy: string }[];
const themes = programmes.themes as { kind: string; date: string; theme: string }[];

export const chapters: Chapter[] = stories.map((s, i) => {
  const mm = String(i + 1).padStart(2, '0');
  const month = `${YEAR}-${mm}`;
  const name = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(YEAR, i, 15)));
  const word = months.find((m) => m.month === month);
  const shiloh = themes.find((t) => t.kind === 'shiloh' && t.date.startsWith(month));
  const service = s.watch ? bySlug(s.watch) : null;
  return {
    i,
    month,
    name,
    tone: s.tone,
    headline: s.headline,
    detail: s.detail,
    disc: s.disc,
    theme: word?.theme ?? shiloh?.theme ?? 'Shiloh Experience: 21 Days Prayer & Fasting',
    label: word ? `The word for ${name}` : 'The word for the year',
    quote: s.quote,
    prophecy: word?.prophecy || (i === 0 ? programmes.year.prophecy : null) || null,
    watch: service ? { service, label: `${service.theme ?? kinds[service.kind].label}, ${prettyDate(service.date)}` } : null,
  };
});

const viewsIn = (mm: string) => inYear.filter((s) => s.date.slice(5, 7) === mm).reduce((n, s) => n + s.views, 0);

export const totals = {
  services: inYear.length,
  hours: Math.round(inYear.reduce((n, s) => n + s.seconds, 0) / 3600),
  views: inYear.reduce((n, s) => n + s.views, 0),
  // How many times January's viewing November reached, rounded down to a half: said as "twice".
  growth: Math.floor((viewsIn('11') / Math.max(1, viewsIn('01'))) * 2) / 2,
};

/** The five the family watched most, one per word or season (the anniversary days count once). Order only. */
export const top5: { service: Service; title: string; meta: string }[] = (() => {
  const seen = new Set<string>();
  const out: { service: Service; title: string; meta: string }[] = [];
  for (const s of [...inYear].sort((a, b) => b.views - a.views)) {
    const key = s.kind === 'anniversary' || s.kind === 'covenant' ? s.kind : (s.theme ?? s.slug).replace(/\s+Part\s+\d+$/i, '').toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const title = s.kind === 'anniversary' ? 'The 15th Anniversary' : s.theme ?? kinds[s.kind].label;
    out.push({ service: s, title, meta: `${kinds[s.kind].label}, ${prettyDate(s.date)}` });
    if (out.length === 5) break;
  }
  return out;
})();

export const yearTheme = {
  ...programmes.year,
  verse: verse('Joel 2:25', '2:25', undefined, 'hath eaten') ?? { text: '', ref: 'Joel 2:25' },
};
