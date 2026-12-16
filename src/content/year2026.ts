// "2026 on the Mountain": the year month by month, built from the programme data and the YouTube archive.
import programmes from './programmes.json';
import { services } from './watch';
import { photos } from './photos';
import { normaliseRefs } from '@/lib/scripture';
import { passage } from '@/lib/passage';
import type { Service } from '@/lib/watch/parse';

type Photo = (typeof photos)[keyof typeof photos];

export interface Chapter {
  month: string; // 2026-05
  name: string; // May
  theme: string; // the month's word
  label: string; // what the theme is: "The word for May"
  scripture: string | null; // first reference
  verse: string | null; // its first verse, KJV
  prophecy: string | null;
  threeDay: string | null;
  crossOver: Service | null;
  watched: Service | null; // most watched stream that month
  services: number;
  hours: number;
  season: { title: string; text: string } | null; // May and November chapters
  photos: Photo[];
}

const YEAR = 2026;
const inYear = services.filter((s) => s.date.startsWith(String(YEAR)) && s.kind !== 'declaration');
const themes = programmes.themes as { kind: string; date: string; theme: string }[];

const seasons: Record<string, { title: string; text: string }> = {
  '05': {
    title: 'Covenant of His Mercy',
    text: 'Six days on the mountain, from 11 to 16 May, under the theme "The Mystery of His Mercy: The Only Option". It began with the publicity rally through Abule Egba and closed with a day in white.',
  },
  '11': {
    title: 'Fifteen years of His faithfulness',
    text: 'The ministry was called on 11 November 2011. Fifteen years on, the family marched through Abule Egba in GMJ@15 prints and filled the hall from 9 to 12 November to give thanks.',
  },
};

const monthPhotos: Record<string, Photo[]> = {
  '01': [photos.prophetPreaching, photos.womenLaughing],
  '05': [photos.covenantArms, photos.covenantWhite],
  '06': [photos.programmePrayer],
  '11': [photos.anniversaryBanner, photos.rallyStreet],
};

function firstVerse(raw: string | null | undefined): { ref: string | null; text: string | null } {
  const ref = normaliseRefs(raw ?? '')[0] ?? null;
  if (!ref) return { ref: null, text: null };
  const v = passage(ref)[0];
  return { ref, text: v ? v.text.replace(/\[([^\]]+)\]/g, '$1') : null };
}

export const chapters: Chapter[] = Array.from({ length: 12 }, (_, i) => {
  const mm = String(i + 1).padStart(2, '0');
  const month = `${YEAR}-${mm}`;
  const name = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(YEAR, i, 15)));
  const word = programmes.months.find((m) => m.month === month);
  const shiloh = themes.find((t) => t.kind === 'shiloh' && t.date.startsWith(month));
  const list = inYear.filter((s) => s.date.startsWith(month));
  const watched = list.reduce<Service | null>((a, b) => (!a || b.views > a.views ? b : a), null);
  const { ref, text } = firstVerse(word?.scripture);
  return {
    month,
    name,
    theme: word?.theme ?? shiloh?.theme ?? 'Shiloh Experience',
    label: word ? `The word for ${name}` : 'The year began with Shiloh',
    scripture: ref,
    verse: text,
    prophecy: word?.prophecy ? word.prophecy.charAt(0).toUpperCase() + word.prophecy.slice(1).replace(/([^.!?])$/, '$1.') : null,
    threeDay: themes.find((t) => t.kind === 'three-day' && t.date.startsWith(month))?.theme ?? null,
    crossOver: list.find((s) => s.kind === 'cross-over') ?? null,
    watched,
    services: list.length,
    hours: Math.round(list.reduce((n, s) => n + s.seconds, 0) / 3600),
    season: seasons[mm] ?? null,
    photos: monthPhotos[mm] ?? [],
  };
});

export const totals = {
  services: inYear.length,
  hours: Math.round(inYear.reduce((n, s) => n + s.seconds, 0) / 3600),
  views: inYear.reduce((n, s) => n + s.views, 0),
  threeDay: new Set(inYear.filter((s) => s.kind === 'three-day').map((s) => s.date.slice(0, 7))).size,
  crossOvers: inYear.filter((s) => s.kind === 'cross-over').length,
};

export const yearTheme = {
  ...programmes.year,
  verse: firstVerse(programmes.year.scripture),
};
