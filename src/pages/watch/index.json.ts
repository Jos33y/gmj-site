// Compact list of every service for search and filters on the Watch pages.
import type { APIRoute } from 'astro';
import { services } from '@/content/watch';
import type { Row } from '@/lib/watch/rows';

export const GET: APIRoute = () => {
  const rows: Row[] = services.map((s) => [s.slug, s.kind, s.programme, s.title, s.date, s.seconds, s.day ?? 0]);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};
