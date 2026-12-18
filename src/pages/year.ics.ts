// The ministry's year as one calendar file: every confirmed big date of the year the planner shows.
// Opening it on a phone or laptop offers to add them all to the visitor's own calendar.
import type { APIRoute } from 'astro';
import { site } from '@/config/site';
import { lagos, addDays } from '@/lib/schedule/engine';
import { plannerYear, yearEntries } from '@/lib/schedule/year';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const day = (d: string) => d.replace(/-/g, '');
const utc = (t: Date) => t.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
// Lines longer than 75 octets are folded, as the calendar format requires.
const fold = (l: string) => l.length <= 74 ? l : l.match(/.{1,73}/g)!.join('\r\n ');

const notes: Record<string, string> = {
  shiloh: '21 days of prayer and fasting. Sessions on the mountain morning, afternoon, evening and midnight.',
  hours: 'The 3-Day Programme: Wednesday from 7am, Thursday from 6am, the Friday vigil from 9pm till dawn.',
  covenant: 'A week of mercy on the mountain, opened by a rally through Abule Egba.',
  anniversary: 'The ministry was called on 11 November 2011. Programme as announced.',
  crossover: 'Into the new year in prayer, on the mountain and online.',
};

export const GET: APIRoute = () => {
  const y = plannerYear(new Date());
  const where = `${site.address.street}, ${site.address.area}, ${site.address.city}`;
  const stamp = utc(new Date());
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Good Morning Jesus Global Prayer Ministries//Mountain in the City//EN',
    'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(`${site.place} ${y}`)}`, 'X-WR-TIMEZONE:Africa/Lagos'];
  for (const e of yearEntries(y)) {
    e.dates.forEach((d, i) => {
      out.push('BEGIN:VEVENT', `UID:${e.id}-${d.start}@mountain-in-the-city`, `DTSTAMP:${stamp}`);
      if (e.time) {
        const start = lagos(d.start, e.time.start);
        let end = lagos(d.end, e.time.end);
        if (end <= start) end = lagos(addDays(d.end, 1), e.time.end);
        out.push(`DTSTART:${utc(start)}`, `DTEND:${utc(end)}`);
      } else {
        out.push(`DTSTART;VALUE=DATE:${day(d.start)}`, `DTEND;VALUE=DATE:${day(addDays(d.end, 1))}`);
      }
      out.push(`SUMMARY:${esc(e.name)}`, `DESCRIPTION:${esc(`${notes[e.id]} Live on YouTube: ${site.channels.youtube}/live`)}`, `LOCATION:${esc(where)}`, 'END:VEVENT');
    });
  }
  out.push('END:VCALENDAR');
  return new Response(out.map(fold).join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
