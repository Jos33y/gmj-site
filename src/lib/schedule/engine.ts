// Schedule engine: turns the rules in src/content/schedule.ts into concrete occurrences,
// and decides what the homepage "Next Up" hero should show at any moment.
// Pure functions of (config, now). No I/O, so it runs at build time and in the browser.
import { rules, seasons as seasonData, themes as themeData, type Kind, type Session, type SeasonEvent } from '@/content/schedule';
import { normaliseRefs } from '@/lib/scripture';

export const LAGOS_OFFSET_HOURS = 1; // WAT, no daylight saving

export interface Occurrence {
  id: string;
  kind: Kind;
  title: string;
  theme?: string;
  tagline?: string;
  scripture: string[]; // full references, for example "Proverbs 23:18"
  start: Date; // first session start
  end: Date; // last session end
  leadIn: Date; // from when it can own Next Up
  sessions: { label: string; start: Date; end: Date; theme?: string; allDay?: boolean; stream?: Date }[];
  online: boolean;
  inPerson: boolean;
  streamStart?: Date;
}

export type NextUpState = 'live' | 'upcoming' | 'just-ended';
export interface NextUp { state: NextUpState; occurrence: Occurrence; session?: Occurrence['sessions'][number] }

// ---- Lagos time helpers -------------------------------------------------------------

/** Instant for a Lagos wall-clock date and time. */
export function lagos(date: string, time = '00:00'): Date {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const [hh, mm] = time.split(':').map(Number) as [number, number];
  return new Date(Date.UTC(y, m - 1, d, hh - LAGOS_OFFSET_HOURS, mm));
}
/** Lagos calendar date (YYYY-MM-DD) of an instant. */
export function lagosDate(t: Date): string {
  return new Date(t.getTime() + LAGOS_OFFSET_HOURS * 3600e3).toISOString().slice(0, 10);
}
export function addDays(date: string, n: number): string {
  const t = new Date(`${date}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
function weekday(date: string): number { return new Date(`${date}T00:00:00Z`).getUTCDay(); }
function ym(date: string): string { return date.slice(0, 7); }
function lastDayOfMonth(y: number, m: number): string {
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); // m is 1-based here
}
export function nthWeekday(y: number, m: number, n: number, wd: number): string {
  const first = `${y}-${String(m).padStart(2, '0')}-01`;
  const shift = (wd - weekday(first) + 7) % 7;
  return addDays(first, shift + (n - 1) * 7);
}
function session(date: string, s: Session, offsetDays = 0) {
  const d = addDays(date, offsetDays);
  const start = lagos(d, s.start);
  let end = lagos(d, s.end);
  if (end <= start) end = lagos(addDays(d, 1), s.end); // passes midnight
  return { label: s.label, start, end, ...(s.stream ? { stream: lagos(d, s.stream) } : {}) };
}

function themeFor(kind: Kind, date: string) {
  return themeData.find((t) => t.kind === kind && t.date === date);
}

// ---- Occurrence generation ----------------------------------------------------------

/** All occurrences that overlap [from, to], sorted by start. */
export function occurrences(from: Date, to: Date): Occurrence[] {
  const out: Occurrence[] = [];
  const firstDay = addDays(lagosDate(from), -3);
  const lastDay = addDays(lagosDate(to), 3);

  // 3-Day Programmes, by month
  const programmeThursdays = new Set<string>();
  {
    const [y0, m0] = firstDay.split('-').map(Number) as [number, number];
    const [y1, m1] = lastDay.split('-').map(Number) as [number, number];
    for (let y = y0, m = m0; y < y1 || (y === y1 && m <= m1); m === 12 ? (y++, m = 1) : m++) {
      const wed = nthWeekday(y, m, rules.threeDay.nthWeekday.n, rules.threeDay.nthWeekday.weekday);
      if (rules.threeDay.skipMonths.includes(ym(wed))) continue;
      programmeThursdays.add(addDays(wed, 1));
      const t = themeFor('three-day', wed);
      const sessions = rules.threeDay.days.flatMap((d, i) => d.sessions.map((s) => ({ ...session(wed, s, d.offsetDays), theme: t?.days?.[i] })));
      out.push({
        id: `three-day-${wed}`, kind: 'three-day', title: rules.threeDay.title, theme: t?.theme, tagline: t?.tagline, scripture: normaliseRefs(t?.scripture),
        start: sessions[0]!.start, end: sessions[sessions.length - 1]!.end,
        leadIn: lagos(addDays(wed, -rules.threeDay.leadInDays)), sessions, online: true, inPerson: true,
      });
    }
  }

  for (let d = firstDay; d <= lastDay; d = addDays(d, 1)) {
    const wd = weekday(d);
    if (wd === rules.propheticHour.weekday) {
      const s = session(d, { label: rules.propheticHour.title, start: rules.propheticHour.start, end: rules.propheticHour.end });
      const t = themeFor('prophetic-hour', d);
      out.push({ id: `prophetic-hour-${d}`, kind: 'prophetic-hour', title: Number(d.slice(8)) <= 7 ? rules.named.firstMonday : rules.propheticHour.title, theme: t?.theme, scripture: normaliseRefs(t?.scripture),
        tagline: rules.propheticHour.tagline, start: s.start, end: s.end, leadIn: lagos(addDays(d, -1), '12:00'),
        sessions: [s], online: true, inPerson: false });
    }
    if (wd === rules.thursday.weekday && !(rules.thursday.skipInProgrammeWeek && programmeThursdays.has(d))) {
      const s = session(d, { label: rules.thursday.title, start: rules.thursday.start, end: rules.thursday.end });
      const t = themeFor('thursday', d);
      const day = Number(d.slice(8)), [yy, mm] = d.split('-').map(Number) as [number, number];
      const title = day <= 7 ? rules.named.firstThursday : addDays(d, 7) > lastDayOfMonth(yy, mm) ? rules.named.lastThursday : rules.thursday.title;
      out.push({ id: `thursday-${d}`, kind: 'thursday', title, theme: t?.theme, tagline: t?.tagline, scripture: normaliseRefs(t?.scripture),
        start: s.start, end: s.end, leadIn: lagos(addDays(d, -1), '12:00'), sessions: [s], online: true, inPerson: true,
        streamStart: lagos(d, rules.thursday.streamStart) });
    }
    const [y, m] = d.split('-').map(Number) as [number, number];
    if (d === lastDayOfMonth(y, m)) {
      const s = session(d, { label: rules.crossOver.title, start: rules.crossOver.start, end: rules.crossOver.end });
      const t = themeFor('cross-over', d);
      const title = m === 12 ? 'Cross Over Night' : rules.crossOver.title;
      out.push({ id: `cross-over-${d}`, kind: 'cross-over', title, theme: t?.theme, tagline: t?.tagline, scripture: normaliseRefs(t?.scripture),
        start: s.start, end: s.end, leadIn: new Date(s.start.getTime() - rules.crossOver.leadInHours * 3600e3),
        sessions: [s], online: true, inPerson: true });
    }
  }

  for (const ev of seasonData) out.push(seasonOccurrence(ev));

  return out
    .filter((o) => o.end > from && o.start < to)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

function seasonOccurrence(ev: SeasonEvent): Occurrence {
  const days: string[] = [];
  for (let d = ev.start; d <= ev.end; d = addDays(d, 1)) days.push(d);
  const sessions = ev.dailySessions
    ? days.flatMap((d) => ev.dailySessions!.map((s) => session(d, s)))
    : days.map((d) => ({ label: d, start: lagos(d, '06:00'), end: lagos(d, '23:59'), allDay: true }));
  return {
    id: ev.id, kind: ev.kind, title: ev.title, theme: ev.theme, tagline: ev.tagline, scripture: normaliseRefs(ev.scripture),
    start: lagos(ev.start), end: lagos(addDays(ev.end, 1)),
    leadIn: lagos(ev.leadInFrom ?? ev.start), sessions, online: true, inPerson: true,
  };
}

// ---- Next Up ------------------------------------------------------------------------

// Priority when several things are in their lead-in window (brief, section 6):
// live now > annual season (rally to finale) > 3-day programme > cross over > thursday > prophetic hour
const priority: Record<Kind, number> = {
  covenant: 0, anniversary: 0, shiloh: 1, special: 1, outreach: 1,
  'three-day': 2, 'cross-over': 3, thursday: 4, 'prophetic-hour': 5,
};
export const JUST_ENDED_HOURS = 3;

export function nextUp(now: Date): NextUp | null {
  const window = occurrences(new Date(now.getTime() - 2 * 86400e3), new Date(now.getTime() + 45 * 86400e3));

  // 1. Anything with a session live right now. Seasons only count as live during real sessions.
  const live = window
    .map((o) => ({ o, s: o.sessions.find((s) => !s.allDay && s.start <= now && now < s.end) }))
    .filter((x) => x.s)
    .sort((a, b) => priority[a.o.kind] - priority[b.o.kind]);
  if (live[0]) return { state: 'live', occurrence: live[0].o, session: live[0].s };

  // 2. Annual season in its lead-in or running window owns the hero.
  const season = window
    .filter((o) => isSeason(o.kind) && o.leadIn <= now && now < o.end)
    .sort((a, b) => priority[a.kind] - priority[b.kind])[0];
  if (season) return { state: 'upcoming', occurrence: season, session: season.sessions.find((s) => s.end > now) };

  // 3. Just ended, for a few hours.
  const ended = window.filter((o) => o.end <= now && now.getTime() - o.end.getTime() < JUST_ENDED_HOURS * 3600e3)
    .sort((a, b) => b.end.getTime() - a.end.getTime())[0];

  // 4. Highest priority thing in its lead-in window, otherwise simply the soonest.
  const upcoming = window.filter((o) => o.start > now || o.sessions.some((s) => s.start > now));
  const inLeadIn = upcoming.filter((o) => o.leadIn <= now).sort((a, b) => priority[a.kind] - priority[b.kind] || a.start.getTime() - b.start.getTime());
  const pick = inLeadIn[0] ?? upcoming[0];
  // Replay is the lowest priority: only when nothing is in its lead-in window.
  if (ended && !inLeadIn[0]) {
    return { state: 'just-ended', occurrence: ended };
  }
  if (!pick) return null;
  return { state: 'upcoming', occurrence: pick, session: pick.sessions.find((s) => s.start > now) };
}

function isSeason(k: Kind) { return k === 'covenant' || k === 'anniversary' || k === 'shiloh'; }

/** Upcoming occurrences for listings (programmes page, footer strip). */
export function upcoming(now: Date, days = 35): Occurrence[] {
  return occurrences(now, new Date(now.getTime() + days * 86400e3)).filter((o) => o.end > now);
}
