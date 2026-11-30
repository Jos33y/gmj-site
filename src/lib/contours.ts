// Procedural contour mountain rising out of a street grid, computed at build time.
// Deterministic: the same seed always draws the same mountain, so builds are stable.
//
// Height field: one main peak (the Mountain), two shoulders and low ridged noise.
// Contours: marching squares on a grid, segments joined into polylines, smoothed with
// Catmull-Rom to cubic Beziers. Streets: two slightly skewed families of lines, like
// the Abule Egba grid, plus the Lagos-Abeokuta Expressway as one long diagonal.

export interface ContourOptions {
  width?: number;
  height?: number;
  seed?: number;
  levels?: number;
  cols?: number;
  peak?: [number, number]; // 0..1 position of the summit
}

export interface ContourLine { level: number; t: number; d: string; length: number }
export interface Street { d: string; major: boolean }
export interface MountainDrawing {
  width: number; height: number;
  lines: ContourLine[];
  streets: Street[];
  summit: [number, number];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed: number) {
  const rnd = mulberry32(seed);
  const size = 256;
  const perm = new Uint8Array(size * 2);
  const vals = new Float32Array(size);
  for (let i = 0; i < size; i++) { perm[i] = i; vals[i] = rnd(); }
  for (let i = size - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j]!, perm[i]!]; }
  for (let i = 0; i < size; i++) perm[i + size] = perm[i]!;
  const h = (x: number, y: number) => vals[perm[(perm[x & 255]! + y) & 511]!]!;
  const s = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    const u = s(xf), v = s(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function contourMountain(o: ContourOptions = {}): MountainDrawing {
  const W = o.width ?? 1200, H = o.height ?? 720;
  const seed = o.seed ?? 111111; // 11-11-2011
  const levels = o.levels ?? 16;
  const cols = o.cols ?? 150;
  const rows = Math.round((cols * H) / W);
  const [px, py] = o.peak ?? [0.5, 0.46];
  const noise = makeNoise(seed);
  const aspect = W / H;

  const field = (u: number, v: number) => {
    // u, v in 0..1; distances corrected for aspect so the peak is round, not stretched
    const dx = (u - px) * aspect, dy = v - py;
    const main = Math.exp(-(dx * dx + dy * dy) / 0.085);
    const sh1 = 0.42 * Math.exp(-(((u - px + 0.2) * aspect) ** 2 + (v - py - 0.12) ** 2) / 0.05);
    const sh2 = 0.34 * Math.exp(-(((u - px - 0.24) * aspect) ** 2 + (v - py - 0.1) ** 2) / 0.04);
    let n = 0, amp = 0.5, f = 2.2;
    for (let k = 0; k < 3; k++) { n += amp * (1 - Math.abs(noise(u * f * aspect, v * f) * 2 - 1)); amp *= 0.5; f *= 2.1; }
    const base = main + sh1 + sh2;
    return base * (0.88 + 0.2 * n) + 0.04 * n;
  };

  const grid: number[][] = [];
  let maxH = 0, mi = 0, mj = 0;
  for (let j = 0; j <= rows; j++) {
    const row: number[] = [];
    for (let i = 0; i <= cols; i++) { const hv = field(i / cols, j / rows); row.push(hv); if (hv > maxH) { maxH = hv; mi = i; mj = j; } }
    grid.push(row);
  }

  const lines: ContourLine[] = [];
  const sx = W / cols, sy = H / rows;
  for (let L = 0; L < levels; L++) {
    const t = (L + 1) / (levels + 1);
    const iso = 0.12 + t * (maxH * 0.96 - 0.12);
    const segs: [number, number, number, number][] = [];
    const interp = (a: number, b: number) => (iso - a) / (b - a);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = grid[j]![i]!, b = grid[j]![i + 1]!, c = grid[j + 1]![i + 1]!, d = grid[j + 1]![i]!;
      const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const top: [number, number] = [i + interp(a, b), j];
      const right: [number, number] = [i + 1, j + interp(b, c)];
      const bottom: [number, number] = [i + interp(d, c), j + 1];
      const left: [number, number] = [i, j + interp(a, d)];
      const add = (p: [number, number], q: [number, number]) => segs.push([p[0], p[1], q[0], q[1]]);
      switch (idx) {
        case 1: case 14: add(left, bottom); break;
        case 2: case 13: add(bottom, right); break;
        case 3: case 12: add(left, right); break;
        case 4: case 11: add(top, right); break;
        case 5: add(left, top); add(bottom, right); break;
        case 6: case 9: add(top, bottom); break;
        case 7: case 8: add(left, top); break;
        case 10: add(top, right); add(left, bottom); break;
      }
    }
    for (const poly of joinSegments(segs)) {
      if (poly.length < 6) continue;
      const pts = poly.map(([x, y]) => [x * sx, y * sy] as [number, number]);
      const { d, length } = smoothPath(pts);
      lines.push({ level: L, t, d, length });
    }
  }

  // Streets: two families, skewed a few degrees off true, spacing loosely irregular.
  const rnd = mulberry32(seed + 7);
  const streets: Street[] = [];
  const fam = (angleDeg: number, spacing: number) => {
    const a = (angleDeg * Math.PI) / 180, nx = -Math.sin(a), ny = Math.cos(a);
    const reach = Math.hypot(W, H);
    for (let off = -reach; off < reach; off += spacing * (0.7 + rnd() * 0.6)) {
      const cx = W / 2 + nx * off, cy = H / 2 + ny * off;
      const x1 = cx - Math.cos(a) * reach, y1 = cy - Math.sin(a) * reach;
      const x2 = cx + Math.cos(a) * reach, y2 = cy + Math.sin(a) * reach;
      streets.push({ d: `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`, major: rnd() < 0.12 });
    }
  };
  fam(-4, 46);
  fam(84, 52);
  streets.push({ d: `M${r1(-40)} ${r1(H * 0.98)}L${r1(W + 40)} ${r1(H * 0.58)}`, major: true }); // the Expressway

  return { width: W, height: H, lines, streets, summit: [r1((mi / cols) * W), r1((mj / rows) * H)] };
}

function joinSegments(segs: [number, number, number, number][]): [number, number][][] {
  const key = (x: number, y: number) => `${Math.round(x * 1000)},${Math.round(y * 1000)}`;
  const ends = new Map<string, number[]>();
  segs.forEach(([x1, y1, x2, y2], i) => {
    for (const k of [key(x1, y1), key(x2, y2)]) { const l = ends.get(k); if (l) l.push(i); else ends.set(k, [i]); }
  });
  const used = new Uint8Array(segs.length);
  const out: [number, number][][] = [];
  for (let s = 0; s < segs.length; s++) {
    if (used[s]) continue;
    used[s] = 1;
    const [x1, y1, x2, y2] = segs[s]!;
    const poly: [number, number][] = [[x1, y1], [x2, y2]];
    for (const dir of [1, -1]) {
      for (;;) {
        const [cx, cy] = dir === 1 ? poly[poly.length - 1]! : poly[0]!;
        const next = (ends.get(key(cx, cy)) ?? []).find((i) => !used[i]);
        if (next === undefined) break;
        used[next] = 1;
        const [a, b, c, d] = segs[next]!;
        const p: [number, number] = key(a, b) === key(cx, cy) ? [c, d] : [a, b];
        if (dir === 1) poly.push(p); else poly.unshift(p);
      }
    }
    out.push(poly);
  }
  return out;
}

function smoothPath(pts: [number, number][]): { d: string; length: number } {
  // Thin to every other point, then Catmull-Rom to cubic Bezier.
  const p = pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1);
  const closed = Math.hypot(p[0]![0] - p[p.length - 1]![0], p[0]![1] - p[p.length - 1]![1]) < 1;
  let d = `M${r1(p[0]![0])} ${r1(p[0]![1])}`;
  let length = 0;
  const at = (i: number) => p[closed ? (i + p.length - 1) % (p.length - 1) : Math.max(0, Math.min(p.length - 1, i))]!;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = at(i - 1), p1 = p[i]!, p2 = p[i + 1]!, p3 = at(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${r1(c1x)} ${r1(c1y)} ${r1(c2x)} ${r1(c2y)} ${r1(p2[0])} ${r1(p2[1])}`;
    length += Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  }
  return { d: closed ? d + 'Z' : d, length };
}
