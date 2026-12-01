// The Watch archive, built from data/youtube/videos.json (refreshed by npm run sync:youtube).
// Read from disk at build time so the large list never reaches the browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildServices, programmes, kindOrder, type RawVideo, type Service, type WatchKind } from '@/lib/watch/parse';

interface Synced { channel: { id: string; title: string; handle: string; subscribers: number; videoCount: number }; syncedAt: string; videos: RawVideo[] }
const raw = JSON.parse(readFileSync(join(process.cwd(), 'data/youtube/videos.json'), 'utf8')) as Synced;

export const channel = raw.channel;
export const syncedAt = raw.syncedAt;
export const services: Service[] = buildServices(raw.videos); // newest first
export const bySlug = new Map(services.map((s) => [s.slug, s]));

export const programmeList = kindOrder
  .map((k) => ({ kind: k, ...programmes[k], count: services.filter((s) => s.kind === k).length }))
  .filter((p) => p.count > 0);

export function ofKind(kind: WatchKind | null): Service[] {
  return kind ? services.filter((s) => s.kind === kind) : services.filter((s) => s.kind !== 'declaration');
}

/** The service before and after this one in the same programme. */
export function neighbours(s: Service): { prev?: Service; next?: Service } {
  const list = ofKind(s.kind);
  const i = list.indexOf(s);
  return { next: list[i - 1], prev: list[i + 1] };
}

/** The other days of a 3-Day Programme or season this service belongs to. */
export function siblings(s: Service): Service[] {
  if (!['three-day', 'covenant', 'anniversary', 'shiloh'].includes(s.kind)) return [];
  const t = new Date(s.date).getTime();
  return services
    .filter((x) => x.kind === s.kind && Math.abs(new Date(x.date).getTime() - t) <= 7 * 86400e3)
    .sort((a, b) => (a.start < b.start ? -1 : 1));
}

export function hoursText(secs: number): string {
  const m = Math.round(secs / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} hr ${r} min` : `${h} hr`;
}

/** Which sky the service happened under, from its Lagos start hour. */
export function skyOf(s: Service): 'night' | 'dawn' | 'day' {
  const h = (new Date(s.start).getUTCHours() + 1) % 24;
  if (h >= 19 || h < 5) return 'night';
  if (h < 9) return 'dawn';
  return 'day';
}

export const embed = (id: string, autoplay = true) => `https://www.youtube-nocookie.com/embed/${id}?rel=0${autoplay ? '&autoplay=1' : ''}`;
export const ytUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
