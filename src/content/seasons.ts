// Covenant of His Mercy and the Anniversary, year by year, from the YouTube archive.
import { services } from './watch';
import type { Service } from '@/lib/watch/parse';

export interface Day { service: Service; label: string; rally: boolean }
export interface Edition { year: number; theme: string | null; days: Day[]; hours: number; views: number; first: string; last: string }

const isRally = (s: Service) => /rally|street|palliative/i.test(s.title);
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

/** The edition's theme: the title most of its days carry, without edition marks such as "II" or a year. */
function themeOf(days: Service[], kind: 'covenant' | 'anniversary'): string | null {
  const counts = new Map<string, number>();
  for (const s of days) {
    if (isRally(s) || !s.theme) continue;
    const t = s.theme.replace(/\s+(II|III|\d{4})$/i, '').trim();
    if (kind === 'covenant' && /^(the )?covenant of his mercy$/i.test(t)) continue;
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  let best: string | null = null, n = 0;
  for (const [t, c] of counts) if (c > n) { best = t; n = c; }
  return best;
}

export function editions(kind: 'covenant' | 'anniversary'): Edition[] {
  const years = new Map<number, Service[]>();
  for (const s of services.filter((x) => x.kind === kind)) {
    const y = Number(s.date.slice(0, 4));
    (years.get(y) ?? years.set(y, []).get(y)!).push(s);
  }
  return [...years.entries()].sort((a, b) => b[0] - a[0]).map(([year, list]) => {
    const sorted = [...list].sort((a, b) => (a.start < b.start ? -1 : 1));
    let d = 0;
    const days = sorted.map((s) => {
      const rally = isRally(s);
      return { service: s, rally, label: rally ? 'Rally' : `Day ${++d}` };
    });
    return {
      year,
      theme: themeOf(sorted, kind),
      days,
      hours: Math.round(sorted.reduce((n, s) => n + s.seconds, 0) / 3600),
      views: sorted.reduce((n, s) => n + s.views, 0),
      first: sorted[0]!.date,
      last: sorted[sorted.length - 1]!.date,
    };
  });
}

/** "15th Anniversary" for 2026: the ministry was called on 11 November 2011. */
export const anniversaryName = (year: number) => `${ordinal(year - 2011)} Anniversary`;
