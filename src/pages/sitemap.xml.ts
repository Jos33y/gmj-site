// Every public page, including each programme and service in the Watch archive.
import type { APIRoute } from 'astro';
import { services, programmeList } from '@/content/watch';
import { posts } from '@/lib/blog';

const fixed = ['/', '/programmes', '/watch', '/pray', '/testimonies', '/visit', '/about', '/2026', '/covenant-of-his-mercy', '/anniversary', '/give', '/building', '/blog', '/privacy'];

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string, lastmod?: string) =>
    `<url><loc>${new URL(path, site).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  const body = [
    ...fixed.map((p) => url(p)),
    ...(await posts()).map((p) => url(`/blog/${p.id}`, p.data.date.toISOString().slice(0, 10))),
    ...programmeList.map((p) => url(`/watch/${p.slug}`)),
    ...services.map((s) => url(`/watch/${s.slug}`, s.date)),
  ].join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
