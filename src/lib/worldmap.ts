// Shared world map geometry for the morning map: equirectangular, poles cropped.
// Used at build time only (d3-geo and world-atlas never reach the browser).
import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import type { Topology, GeometryCollection } from 'topojson-specification';

export const MAP_W = 1000;
export const NORTH = 84;
export const SOUTH = -58;
const s = MAP_W / (2 * Math.PI);
export const MAP_H = Math.round(s * ((NORTH - SOUTH) * Math.PI) / 180);
export const projection = geoEquirectangular().scale(s).translate([MAP_W / 2, s * (NORTH * Math.PI) / 180]);

export function landPath(): string {
  const topo = land110 as unknown as Topology<{ land: GeometryCollection }>;
  const d = geoPath(projection)(feature(topo, topo.objects.land)) ?? '';
  return d.replace(/(\d+\.\d)\d+/g, '$1');
}

export function project(lon: number, lat: number): [number, number] {
  const [x, y] = projection([lon, lat])!;
  return [+x.toFixed(1), +y.toFixed(1)];
}
