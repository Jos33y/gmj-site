// The real streets of Abule Egba for the hero (src/content/streets.json, from OpenStreetMap).
import data from '@/content/streets.json';

export const STREETS_W = data.width;
export const STREETS_H = data.height;
export const streets = data.streets as { d: string; cls: 'major' | 'main' | 'street' | 'lane'; name: string }[];
export const buildings = data.buildings as string[];

/** Lagos coordinates to the hero's 1200 x 720 space. */
export function project(lat: number, lon: number): [number, number] {
  const [, minlon, maxlat] = data.bounds as [number, number, number, number];
  return [(lon - minlon) * data.cos * data.scale + data.offset[0], (maxlat - lat) * data.scale + data.offset[1]];
}
