// Prerendered at build time to /map/land-110m.svg: the land, hatched like contour lines.
// Served as a static, cacheable file so the homepage HTML stays small.
import type { APIRoute } from 'astro';
import { MAP_W, MAP_H, landPath } from '@/lib/worldmap';
import { sky, neutral } from '@/design/tokens';

export const prerender = true;

export const GET: APIRoute = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}">
<defs><pattern id="h" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M0 2H6" stroke="${neutral.mist}" stroke-opacity="0.55" stroke-width="1"/></pattern>
<clipPath id="f"><rect width="${MAP_W}" height="${MAP_H}"/></clipPath></defs>
<path clip-path="url(#f)" d="${landPath()}" fill="url(#h)" stroke="${sky.indigo600}" stroke-width="0.6" stroke-opacity="0.6"/>
</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
