// The Watch "On air" board: what is live now, what is next, or what has just ended, worked out from
// the schedule engine. Pure, so it runs at build time (the no-JS text) and every 30 seconds in the browser.
import { occurrences, lagosDate } from '@/lib/schedule/engine';
import { fmtTime } from '@/lib/schedule/format';

export interface Stream { kind: string; title: string; label: string; theme?: string; start: Date; end: Date }
export interface OnAir {
  state: 'live' | 'next' | 'ended';
  big: string; // the loud line, in caps: TONIGHT 9:00PM.
  what: string; // the programme and session: 3-Day Programme, Friday vigil
  theme?: string;
  when: string; // the Lagos times in words
  stream: Stream;
  next?: Stream; // after a service has ended, the one after it
  week: (Stream & { on: boolean; first: boolean })[];
}

const ENDED_FOR = 3 * 3600e3; // "Just ended" holds for three hours, unless the next one is close

/** Every streamed session from a day ago to five weeks ahead, by its live-stream start. */
export function streams(now: Date, kind?: string): Stream[] {
  const all = occurrences(new Date(now.getTime() - 86400e3), new Date(now.getTime() + 35 * 86400e3))
    .filter((o) => o.online)
    .flatMap((o) => o.sessions.filter((s) => !s.allDay).map((s) => ({
      kind: o.kind,
      title: o.title,
      label: s.label === o.title || s.label === o.title.replace(/ Service$/, '') ? '' : s.label,
      theme: s.theme ?? o.theme,
      start: s.stream ?? (o.streamStart && o.streamStart > s.start && o.streamStart < s.end ? o.streamStart : s.start),
      end: s.end,
    })))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  // A programme page shows its own programme when the schedule has one coming.
  const own = kind ? all.filter((s) => s.kind === kind) : [];
  return own.some((s) => s.end > now) ? own : all;
}

const lagosHour = (d: Date) => Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Lagos' }).format(d));
export const weekday = (d: Date, style: 'long' | 'short' = 'long') => new Intl.DateTimeFormat('en-GB', { weekday: style, timeZone: 'Africa/Lagos' }).format(d);

/** TONIGHT, TODAY, TOMORROW or the weekday, as the visitor in Lagos would say it. */
export function dayWord(d: Date, now: Date): string {
  const night = lagosHour(d) >= 17;
  if (lagosDate(d) === lagosDate(now)) return night ? 'Tonight' : 'Today';
  if (lagosDate(d) === lagosDate(new Date(now.getTime() + 86400e3))) return night ? 'Tomorrow night' : 'Tomorrow';
  return weekday(d);
}

const lowerDay = (w: string) => (/^(Tonight|Today|Tomorrow)/.test(w) ? w.toLowerCase() : w);
export const whatOf = (s: Stream) => (s.label ? `${s.title}, ${s.label}` : s.title);

export function onAir(now: Date, kind?: string): OnAir | null {
  const list = streams(now, kind);
  const live = list.find((s) => s.start <= now && now < s.end);
  const upcoming = list.filter((s) => s.start > now);
  const next = upcoming[0];
  const ended = [...list].reverse().find((s) => s.end <= now && now.getTime() - s.end.getTime() < ENDED_FOR);
  const week = (first?: Stream) => list.filter((s) => s.end > now).slice(0, 4).map((s) => ({ ...s, on: s.start <= now, first: s === first }));

  if (live) return {
    state: 'live', big: 'Live now.', what: whatOf(live), theme: live.theme, stream: live,
    when: `Since ${fmtTime(live.start)}, until ${fmtTime(live.end)} Lagos time.`, week: week(live),
  };
  // Just ended, unless the next stream starts within the hour.
  if (ended && !(next && next.start.getTime() - now.getTime() < 3600e3)) return {
    state: 'ended', big: 'Just ended.', what: whatOf(ended), theme: ended.theme, stream: ended, next,
    when: next ? `Next live: ${whatOf(next)}, ${lowerDay(dayWord(next.start, now))} at ${fmtTime(next.start)} Lagos time.` : '',
    week: week(next),
  };
  if (!next) return null;
  return {
    state: 'next', big: `${dayWord(next.start, now)} ${fmtTime(next.start)}.`, what: whatOf(next), theme: next.theme, stream: next,
    when: `Live from ${fmtTime(next.start)} Lagos time, ${new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Lagos' }).format(next.start)}.`,
    week: week(next),
  };
}

/** "in 3 hr 12 min" while it is under a day away; empty otherwise. */
export function countdown(to: Date, now: Date): string {
  const m = Math.round((to.getTime() - now.getTime()) / 60000);
  if (m <= 0 || m >= 24 * 60) return '';
  const h = Math.floor(m / 60), r = m % 60;
  return h ? `Starts in ${h} hr${r ? ` ${r} min` : ''}.` : `Starts in ${r} min.`;
}

/** The visitor's own time, when they are outside Lagos time. */
export function localNote(d: Date): string {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!tz || fmtTime(d, tz) === fmtTime(d)) return '';
  return `That is ${fmtTime(d, tz)} ${weekday(d) === new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: tz }).format(d) ? '' : `on ${new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: tz }).format(d)} `}where you are.`.replace('  ', ' ');
}
