// The Next Up card in the homepage hero: what is on or next, said plainly, with a countdown target.
// Used at build time and again in the browser every minute (the countdown itself ticks every second).
import { nextUp, lagosDate, type Occurrence } from './engine';
import { fmtTime } from './format';

const TZ = 'Africa/Lagos';
const day = (d: Date, o: Intl.DateTimeFormatOptions, tz = TZ) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: tz }).format(d);

export type DotState = 'done' | 'live' | 'next' | 'later';
export interface Card {
  state: 'live' | 'upcoming' | 'just-ended';
  label: string; // Live now / Next up / Just ended / Day 2 of 6
  title: string; // the programme
  theme: string | null; // that day's theme, when the data has one
  dots: { label: string; state: DotState }[]; // one per day of a multi-day programme
  when: string; // "Day 2, Thursday 17 December" or "Monday 21 December"
  time: string; // "6:00am", or "6:00am to 2:00pm" while live
  target: string | null; // ISO: what the countdown counts to
  counting: 'starts' | 'ends' | null;
  online: boolean;
  inPerson: boolean;
  startISO: string | null; // for the visitor's own time
}

export function nextCard(now: Date): Card | null {
  const n = nextUp(now);
  if (!n) return null;
  const o: Occurrence = n.occurrence;
  const timed = o.sessions.filter((s) => !s.allDay);
  const multi = new Set(timed.map((s) => lagosDate(s.start))).size > 1 && timed.length <= 7;
  const s = n.state === 'live' ? n.session! : timed.find((x) => x.end > now) ?? timed[timed.length - 1] ?? o.sessions[0]!;
  const idx = timed.indexOf(s);
  const dots = multi ? timed.map((x) => ({
    label: day(x.start, { weekday: 'short' }),
    state: (x.start <= now && now < x.end ? 'live' : x.end <= now ? 'done' : x === s ? 'next' : 'later') as DotState,
  })) : [];

  const date = day(s.start, { weekday: 'long', day: 'numeric', month: 'long' });
  const when = n.state === 'just-ended' ? day(o.start, { weekday: 'long', day: 'numeric', month: 'long' })
    : multi && idx >= 0 ? `Day ${idx + 1}, ${date}` : date;
  const live = n.state === 'live';
  const label = live ? 'Live now' : n.state === 'just-ended' ? 'Just ended' : 'Next up';
  return {
    state: n.state,
    label,
    title: o.title,
    theme: s.theme ?? o.theme ?? null,
    dots,
    when,
    time: n.state === 'just-ended' ? `${fmtTime(o.start)} to ${fmtTime(o.end)}` : s.allDay ? 'All day' : live ? `${fmtTime(s.start)} to ${fmtTime(s.end)}` : fmtTime(s.start),
    target: n.state === 'just-ended' || s.allDay ? null : (live ? s.end : s.start).toISOString(),
    counting: n.state === 'just-ended' || s.allDay ? null : live ? 'ends' : 'starts',
    online: o.online,
    inPerson: o.inPerson,
    startISO: s.allDay ? null : s.start.toISOString(),
  };
}

/** "07:42:10" under a day away, "1 day 21 hours" under two, otherwise "3 days". */
export function countdown(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000));
  if (t >= 2 * 86400) return `${Math.round(t / 86400)} days`;
  if (t >= 86400) { const hh = Math.floor((t - 86400) / 3600); return `1 day${hh ? ` ${hh} hour${hh === 1 ? '' : 's'}` : ''}`; }
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
