import { iconSvg } from '@/lib/icons';
// Archive rows. Used at build time and in the browser, so filtered results look exactly
// like the first page that arrived with the HTML.

/** Compact record in /watch/index.json: [slug, kind, programme, title, date, seconds, day, video id] */
export type Row = [string, string, string, string, string, number, number, string];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const TZ = { timeZone: 'UTC' } as const; // dates are already Lagos calendar dates

export function length(secs: number): string {
  const m = Math.round(secs / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} hr ${r} min` : `${h} hr`;
}

export function monthLabel(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', ...TZ }).format(new Date(`${date}T12:00:00Z`));
}

export function rowHtml([slug, kind, programme, title, date, secs, day, vid]: Row): string {
  const d = new Date(`${date}T12:00:00Z`);
  const dn = d.getUTCDate();
  const wd = new Intl.DateTimeFormat('en-GB', { weekday: 'short', ...TZ }).format(d);
  const prog = day && kind === 'three-day' ? `${programme}, day ${day}` : programme;
  const sameAsProg = title === programme;
  return `<li class="row k-${kind}"><a href="/watch/${slug}">`
    + `<span class="r-date"><span class="r-dn">${dn}</span><span class="r-wd">${wd}</span></span>`
    + `<span class="r-thumb">${vid ? `<img src="https://i.ytimg.com/vi/${vid}/mqdefault.jpg" alt="" width="320" height="180" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`
    + `<span class="r-text">${sameAsProg ? '' : `<span class="r-prog">${esc(prog)}</span>`}<span class="r-title">${esc(sameAsProg ? prog : title)}</span></span>`
    + `<span class="r-len">${iconSvg(secs < 0 ? 'live' : 'duration')}${secs < 0 ? 'Live' : length(secs)}</span>`
    + `</a></li>`;
}

/** Rows grouped under month headings, newest first. */
export function listHtml(rows: Row[]): string {
  let out = '', month = '';
  for (const r of rows) {
    const m = r[4].slice(0, 7);
    if (m !== month) {
      if (month) out += '</ol></section>';
      out += `<section class="month"><h3 class="m-head">${monthLabel(r[4])}</h3><ol class="rows">`;
      month = m;
    }
    out += rowHtml(r);
  }
  return month ? out + '</ol></section>' : '';
}

export function matches(r: Row, words: string[], year: string): boolean {
  if (year && !r[4].startsWith(year)) return false;
  if (!words.length) return true;
  const hay = `${r[2]} ${r[3]} ${monthLabel(r[4])} ${r[6] ? `day ${r[6]}` : ''}`.toLowerCase();
  return words.every((w) => hay.includes(w));
}
