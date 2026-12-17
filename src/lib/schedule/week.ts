// The four regular rows of "Every week on the mountain", with what is happening now or next for each.
// Used at build time and again in the browser with the visitor's clock, so it is never stale.
import { upcoming, lagosDate, type Occurrence } from './engine';
import { fmtDay, fmtTime } from './format';
import { rules } from '@/content/schedule';

export interface WeekRow {
  kind: Occurrence['kind'];
  when: string;
  time: string; // usual start, HH:MM
  title: string;
  where: string;
  status: string; // "Live now, until 2:00pm" / "Continues Thu 17 Dec, 6:00am" / "Next: Mon 21 Dec"
  note: string | null;
  live: boolean;
  localStart: string | null; // ISO, for the visitor's own time
}

const hhmm = (d: Date) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Lagos' }).format(d);
const weekday = (d: Date) => new Date(`${lagosDate(d)}T12:00:00Z`).getUTCDay();

export function weekRows(now: Date): WeekRow[] {
  const list = upcoming(now, 70);
  const base = [
    { kind: 'prophetic-hour', when: 'Every Monday', time: rules.propheticHour.start, title: rules.propheticHour.title, where: 'Online' },
    { kind: 'thursday', when: 'Every Thursday', time: rules.thursday.start, title: rules.thursday.title, where: 'On the mountain, streamed from 8:00am' },
    { kind: 'three-day', when: 'Third week of the month', time: '07:00', title: rules.threeDay.title, where: 'Wednesday from 7:00am, Thursday from 6:00am, Friday vigil from 9:00pm' },
    { kind: 'cross-over', when: 'Last night of the month', time: rules.crossOver.start, title: rules.crossOver.title, where: 'On the mountain and online' },
  ] as const;

  return base.map((b) => {
    const o = list.find((x) => x.kind === b.kind);
    const s = o?.sessions.find((x) => !x.allDay && x.end > now);
    let status = '', live = false;
    if (o && s) {
      const at = hhmm(s.start) === b.time ? '' : `, ${fmtTime(s.start)}`;
      const vigil = /vigil/i.test(s.label) ? ' vigil' : '';
      if (s.start <= now) { live = true; status = `Live now, until ${fmtTime(s.end)}`; }
      else if (o.start <= now) status = `Continues ${fmtDay(s.start)}, ${fmtTime(s.start)}${vigil}`;
      else status = `Next: ${fmtDay(s.start)}${at}`;
    }
    // In programme week, Thursday belongs to the 3-Day Programme: say so rather than skip silently.
    let note: string | null = null;
    if (b.kind === 'thursday' && o) {
      const p = list.find((x) => x.kind === 'three-day' && x.start < o.start);
      const thu = p?.sessions.find((x) => weekday(x.start) === 4 && x.end > now);
      if (thu) note = `${fmtDay(thu.start)} is part of the 3-Day Programme, from ${fmtTime(thu.start)}.`;
    }
    return { ...b, status, note, live, localStart: s && !live ? s.start.toISOString() : null };
  });
}
