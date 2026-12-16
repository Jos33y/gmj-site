// The next five weeks as a grid of days, from this week's Monday: which programmes fall on each
// day, which day is today, and which day holds the next session. Built at build time and again in
// the browser, so the grid is never a day stale.
import { occurrences, lagos, lagosDate, type Occurrence } from './engine';
import { fmtTime } from './format';

export type Tone = 'prophetic-hour' | 'thursday' | 'three-day' | 'cross-over' | 'special';
export interface Day {
  date: string; // YYYY-MM-DD, Lagos
  n: number;
  month: string | null; // short month name on the first cell and on the 1st
  tones: Tone[];
  label: string; // for screen readers: "Monday 21 December: Prophetic Hour, 7:00am"
  past: boolean;
  today: boolean;
  next: boolean;
  live: boolean;
}

const REG: Tone[] = ['prophetic-hour', 'thursday', 'three-day', 'cross-over'];
const tone = (k: Occurrence['kind']): Tone => ((REG as string[]).includes(k) ? (k as Tone) : 'special');
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86400e3).toISOString().slice(0, 10);

export function monthGrid(now: Date, weeks = 5): Day[][] {
  const today = lagosDate(now);
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday 0
  const first = addDays(today, -dow);
  const from = lagos(first), to = lagos(addDays(first, weeks * 7));
  const occ = occurrences(from, to);

  const byDay = new Map<string, { tones: Set<Tone>; items: string[]; starts: Date[]; live: boolean }>();
  let next: { day: string; at: number } | null = null;
  for (const o of occ) {
    for (const s of o.sessions) {
      if (s.allDay) continue;
      const d = lagosDate(s.start);
      if (d < first || d >= addDays(first, weeks * 7)) continue;
      const e = byDay.get(d) ?? { tones: new Set(), items: [], starts: [], live: false };
      e.tones.add(tone(o.kind));
      const item = `${o.title}, ${fmtTime(s.start)}`;
      if (!e.items.includes(item)) e.items.push(item);
      if (s.start <= now && s.end > now) e.live = true;
      byDay.set(d, e);
      if (s.start > now && (!next || s.start.getTime() < next.at)) next = { day: d, at: s.start.getTime() };
    }
  }

  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const mon = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
  const out: Day[][] = [];
  for (let w = 0; w < weeks; w++) {
    const row: Day[] = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(first, w * 7 + i);
      const at = new Date(`${date}T12:00:00Z`);
      const e = byDay.get(date);
      const n = at.getUTCDate();
      const tones = e ? REG.filter((t) => e.tones.has(t)).concat(e.tones.has('special') ? ['special'] : []) : [];
      row.push({
        date, n, tones,
        month: (w === 0 && i === 0) || n === 1 ? mon.format(at) : null,
        label: `${fmt.format(at)}${e ? `: ${e.items.join('; ')}` : ''}`,
        past: date < today,
        today: date === today,
        next: !e?.live && next?.day === date && !byDay.get(date)?.live,
        live: !!e?.live,
      });
    }
    out.push(row);
  }
  return out;
}
