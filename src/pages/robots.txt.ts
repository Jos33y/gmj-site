// Search engines are kept out of previews. On the live domain set ALLOW_INDEXING=true.
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const allow = process.env.ALLOW_INDEXING === 'true';
  const body = allow
    ? `User-agent: *\nDisallow: /pray/moderate\nDisallow: /design\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
