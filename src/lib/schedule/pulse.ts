// The sound of the month: the mountain's real month drawn as a sound wave, two hours to a bar.
// Quiet days still breathe (prayer here never stops); the services rise as peaks in their own colour.
// Pure, so the hero draws it at build time and the browser redraws it when the month turns.
import { occurrences, lagos, lagosDate, addDays } from '@/lib/schedule/engine';

export const SLOT_HOURS = 2;
export interface Bar { h: number; k: string } // height 0..1, kind ('' when quiet)
export interface Peak { x: number; text: string; k: string; tier: number } // x 0..1 along the month; tier 1 sits above when names would touch
export interface Pulse { key: string; month: string; days: number; bars: Bar[]; peaks: Peak[]; mondays: { x: number; d: number }[] }

const AMP: Record<string, number> = { 'prophetic-hour': 0.56, thursday: 0.8, 'three-day': 0.9, 'cross-over': 1, shiloh: 0.66, covenant: 0.9, anniversary: 0.9, special: 0.62, outreach: 0.5 };
// A small deterministic hash, so the wave has texture but is the same on every visit.
const rnd = (i: number) => { let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967295; };

export function monthPulse(now: Date): Pulse {
  const today = lagosDate(now);
  const first = `${today.slice(0, 7)}-01`;
  const next = addDays(first, 40).slice(0, 7) + '-01';
  const days = Math.round((lagos(next).getTime() - lagos(first).getTime()) / 86400e3);
  const t0 = lagos(first).getTime(), span = days * 86400e3;
  const n = (days * 24) / SLOT_HOURS;
  const bars: Bar[] = Array.from({ length: n }, (_, i) => ({ h: 0.05 + rnd(i + days * 977) * 0.08, k: '' }));
  const occ = occurrences(lagos(first), lagos(next)).filter((o) => o.online || o.inPerson);
  const peaks: Peak[] = [];
  const seen = new Set<string>();
  const quarterly = ['03', '06', '09', '12'].includes(first.slice(5, 7));

  for (const o of occ) {
    const amp = AMP[o.kind] ?? 0.6;
    for (const s of o.sessions) {
      const a = Math.max(0, Math.floor((s.start.getTime() - t0) / (SLOT_HOURS * 3600e3)));
      const b = Math.min(n - 1, Math.ceil((s.end.getTime() - t0) / (SLOT_HOURS * 3600e3)) - 1);
      const vigil = s.end.getTime() - s.start.getTime() > 6 * 3600e3 && s.start.getUTCHours() + 1 >= 20;
      for (let i = a; i <= b; i++) {
        const edge = i === a || i === b ? 0.8 : 1;
        const h = Math.min(1, (vigil ? Math.min(1, amp + 0.1) : amp) * edge * (0.9 + rnd(i * 31 + 7) * 0.12));
        if (h > bars[i]!.h) bars[i] = { h, k: o.kind };
      }
    }
    // One name per kind of gathering, on its first peak in the month.
    const label = o.kind === 'prophetic-hour' ? 'Monday dawn' : o.kind === 'thursday' ? 'Thursday'
      : o.kind === 'three-day' ? (quarterly ? '72 hours' : 'Three days') : o.kind === 'cross-over' ? (o.title === 'Cross Over Night' ? 'Cross Over Night' : 'Last night')
      : o.kind === 'shiloh' ? 'Shiloh, 21 days' : o.kind === 'covenant' ? 'Covenant' : o.kind === 'anniversary' ? 'Anniversary' : '';
    if (label && !seen.has(o.kind) && o.start.getTime() >= t0) {
      seen.add(o.kind);
      const mid = o.kind === 'three-day' || o.kind === 'shiloh' || o.kind === 'covenant' || o.kind === 'anniversary'
        ? (o.start.getTime() + Math.min(o.end.getTime(), t0 + span)) / 2 : o.sessions[0]!.start.getTime() + 3600e3;
      peaks.push({ x: Math.min(0.97, (mid - t0) / span), text: label, k: o.kind, tier: 0 });
    }
  }
  // A gathering swells in and fades out: the bars either side of every service rise a little with it.
  const core = bars.map((b) => b.h);
  bars.forEach((b, i) => {
    if (b.k) return;
    let best = 0, kind = '';
    for (const [d, f] of [[1, 0.62], [2, 0.36], [3, 0.18]] as const) {
      for (const j of [i - d, i + d]) {
        const nb = bars[j];
        if (nb?.k && core[j]! * f > best) { best = core[j]! * f; kind = nb.k; }
      }
    }
    if (best > b.h) bars[i] = { h: best * (0.85 + rnd(i * 13 + 3) * 0.25), k: kind };
  });
  // Names that would touch: the later one steps up a line.
  peaks.sort((a, b) => a.x - b.x);
  let last = -1;
  for (const pk of peaks) { if (last >= 0 && pk.x - peaks[last]!.x < 0.16 && peaks[last]!.tier === 0) pk.tier = 1; else pk.tier = 0; last = peaks.indexOf(pk); }
  const mondays: { x: number; d: number }[] = [];
  for (let d = 0; d < days; d++) {
    const date = addDays(first, d);
    if (new Date(`${date}T12:00:00Z`).getUTCDay() === 1) mondays.push({ x: (d + 0.5) / days, d: d + 1 });
  }
  const month = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(`${first}T12:00:00Z`));
  return { key: first.slice(0, 7), month, days, bars, peaks, mondays };
}

/** Where now sits along the month, 0..1. */
export function monthPosition(now: Date): number {
  const first = `${lagosDate(now).slice(0, 7)}-01`;
  const next = addDays(first, 40).slice(0, 7) + '-01';
  return (now.getTime() - lagos(first).getTime()) / (lagos(next).getTime() - lagos(first).getTime());
}
