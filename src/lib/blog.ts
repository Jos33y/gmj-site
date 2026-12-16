import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export const kindLabel: Record<Post['data']['kind'], string> = {
  story: 'The ministry\'s story',
  'visitor-guide': 'Visitor guide',
  'service-notes': 'Service notes',
  'new-month': 'New month',
  testimonies: 'Testimonies',
};
/** Published posts, newest first. Drafts show only in `npm run dev`. */
export async function posts(): Promise<Post[]> {
  const all = await getCollection('posts', (p) => import.meta.env.DEV || !p.data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
export const postDate = (d: Date) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' }).format(d);
export function readingMinutes(body = ''): number {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
}
