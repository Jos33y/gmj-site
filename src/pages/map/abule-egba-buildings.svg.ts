// Prerendered to /map/abule-egba-buildings.svg: every building footprint around the mountain,
// as one quiet layer under the hero. Static and cacheable. Data (c) OpenStreetMap contributors.
import type { APIRoute } from 'astro';
import { STREETS_W, STREETS_H, buildings } from '@/lib/abuleEgba';
import { sky } from '@/design/tokens';

export const prerender = true;

export const GET: APIRoute = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STREETS_W} ${STREETS_H}" width="${STREETS_W}" height="${STREETS_H}"><path fill="${sky.night800}" d="${buildings.join('')}"/></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
