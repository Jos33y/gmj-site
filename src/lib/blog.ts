import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export const kindLabel: Record<Post['data']['kind'], string> = {
  story: 'The ministry\'s story',
  'visitor-guide': 'Visitor guide',
  'service-notes': 'Service notes',
  'new-month': 'New month',
  testimonies: 'Testimonies',
};
/** Each kind wears the colours of the part of the site it belongs to. */
export const kindTone: Record<Post['data']['kind'], { bg: string; ink: string; accent: string; soft: string }> = {
  'service-notes': { bg: '#2F40BB', ink: '#FFFFFF', accent: '#F6B92B', soft: '#E3E7FF' }, // the seal's royal blue
  'visitor-guide': { bg: '#FBDDA0', ink: '#140103', accent: '#7A0710', soft: '#4A050B' }, // Visit, dawn
  story: { bg: '#140103', ink: '#FFFFFF', accent: '#F6B92B', soft: '#F3E7EA' }, // About, night
  'new-month': { bg: '#16206E', ink: '#FFFFFF', accent: '#F6B92B', soft: '#DCE4FF' }, // deep mountain blue
  testimonies: { bg: '#2B0A33', ink: '#FFFFFF', accent: '#F6B92B', soft: '#E9D9F2' }, // Praise, plum
};
export const toneStyle = (k: Post['data']['kind']) => { const t = kindTone[k]; return `--k-bg:${t.bg};--k-ink:${t.ink};--k-acc:${t.accent};--k-soft:${t.soft};--k-rule:${t.bg === '#FBDDA0' ? t.accent : t.bg}`; };

/** Published posts, newest first. Drafts show only in `npm run dev`. */
export async function posts(): Promise<Post[]> {
  const all = await getCollection('posts', (p) => import.meta.env.DEV || !p.data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
export const postDate = (d: Date) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' }).format(d);
export function readingMinutes(body = ''): number {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
}
