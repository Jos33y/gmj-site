// The ministry's year at a glance: the big dates of one calendar year, for the Programmes planner (03)
// and the whole-year calendar file (/year.ics). Seasons set by hand in schedule.ts win; otherwise the
// standing rules fill in: Shiloh 21 days from 2 January (Joseey, 18 Dec 2026), 72 Hours with God in the
// third week of March, June, September and December, Covenant in mid-May and the Anniversary on
// 11 November (programmes as announced), Cross Over Night on 31 December.
import { seasons } from '@/content/schedule';
import { addDays, lagosDate, nthWeekday } from './engine';

export type Span = { start: string; end: string }; // YYYY-MM-DD, inclusive
export type YearEntry = {
  id: 'shiloh' | 'hours' | 'covenant' | 'anniversary' | 'crossover';
  name: string;
  month: string; // what the planner prints in the month column
  dates: Span[]; // confirmed dates, each can go in a calendar
  approx?: Span; // where it falls when the dates are not yet announced (drawn hatched)
  announced: boolean; // the programme's own dates are set (the Anniversary's day is always 11 November)
  time?: { start: string; end: string }; // Lagos wall clock, for a timed calendar entry (end may pass midnight)
};

/** The year the planner shows: from 1 December it looks ahead to the next one. */
export function plannerYear(now: Date): number {
  const [y, m] = lagosDate(now).split('-').map(Number) as [number, number];
  return m === 12 ? y + 1 : y;
}

const season = (id: string) => seasons.find((s) => s.id === id);

export function yearEntries(y: number): YearEntry[] {
  const sh = season(`shiloh-${y}`);
  const cv = season(`covenant-${y}`);
  const an = season(`anniversary-${y}`);
  const hours = [3, 6, 9, 12].map((m) => { const start = nthWeekday(y, m, 3, 3); return { start, end: addDays(start, 2) }; });
  return [
    { id: 'shiloh', name: 'Shiloh Experience', month: 'January', announced: true,
      dates: [sh ? { start: sh.start, end: sh.end } : { start: `${y}-01-02`, end: `${y}-01-22` }] },
    { id: 'hours', name: '72 Hours with God', month: 'Every quarter', announced: true, dates: hours },
    { id: 'covenant', name: 'Covenant of His Mercy', month: 'May', announced: !!cv,
      dates: cv ? [{ start: cv.start, end: cv.end }] : [], approx: { start: `${y}-05-10`, end: `${y}-05-16` } },
    { id: 'anniversary', name: `${ordinal(y - 2011)} Anniversary`, month: 'November', announced: !!an,
      dates: an ? [{ start: an.start, end: an.end }] : [{ start: `${y}-11-11`, end: `${y}-11-11` }] },
    { id: 'crossover', name: 'Cross Over Night', month: 'December', announced: true,
      dates: [{ start: `${y}-12-31`, end: `${y}-12-31` }], time: { start: '21:00', end: '05:00' } },
  ];
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]!);
}

const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
/** "2 to 22 January", "17 to 19 March", "11 November". */
export function spanText(s: Span): string {
  if (s.start === s.end) return fmt(s.start, { day: 'numeric', month: 'long' });
  const sameMonth = s.start.slice(0, 7) === s.end.slice(0, 7);
  return `${fmt(s.start, sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'long' })} to ${fmt(s.end, { day: 'numeric', month: 'long' })}`;
}
export const weekdayOf = (d: string) => fmt(d, { weekday: 'long' });
/** Day of the year, 0-based, for placing a date on the ribbon. */
export const dayOfYear = (d: string) => (Date.parse(`${d}T00:00:00Z`) - Date.parse(`${d.slice(0, 4)}-01-01T00:00:00Z`)) / 86400e3;
