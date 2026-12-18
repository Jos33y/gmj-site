// Building 04: the wall in the shape of the new house's front. A body of full-width courses with the
// glass gable rising over it, narrower course by course to the peak. Confirmed names fill it from the
// foundation up, left to right; the next block after the last name waits for the visitor's own; plum
// blocks fill the rest. Widths are in "units" (about a rem each); the page sets the capacity from the
// wall's real width, so a long name always gets a block wide enough to read.

export type WallName = { wall_name: string; place?: string | null };
export type Block = { kind: 'name' | 'you' | 'ghost'; u: number; text?: string; place?: string };
export type Course = { w: number; blocks: Block[]; gable: boolean }; // w: share of the full width, 0 to 1

const GABLE = [0.84, 0.68, 0.52, 0.36, 0.2];

// Seeded so the server and the browser draw the same plum blocks (11-11-2011, the founding call).
function rand(seed = 111111) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export const nameUnits = (n: WallName) =>
  Math.max(5, Math.ceil(Math.max(n.wall_name.length * 0.62, (n.place?.length ?? 0) * 0.5) + 2.4));

/** Lay the wall for a given full-course capacity in units (the wall's width in rem). */
export function layWall(names: WallName[], cap: number, minBody = 6): Course[] {
  // The house keeps its shape; names climb from the foundation through the body and up the gable.
  // Only when it is full does the body gain a course, so the house grows taller with the family.
  for (let nBody = minBody; ; nBody++) {
    const r = rand();
    const queue: Block[] = [
      ...names.map((n) => ({ kind: 'name' as const, u: Math.min(nameUnits(n), cap), text: n.wall_name, place: n.place ?? undefined })),
      { kind: 'you', u: Math.min(10, cap) },
    ];
    const fill = (w: number, gable: boolean, row: number): Course => {
      const room = Math.max(4, Math.round(cap * w));
      const blocks: Block[] = [];
      let used = 0;
      // Running bond: every other course of the body starts with half a block.
      if (row % 2 && !gable) { const h = 2 + Math.round(r() * 1.5); blocks.push({ kind: 'ghost', u: h }); used += h; }
      // A name too long for what is left after the half block takes the whole course instead of leaving it empty.
      if (queue.length && used && used + queue[0]!.u > room) { blocks.length = 0; used = 0; }
      while (queue.length && used + queue[0]!.u <= room) { const b = queue.shift()!; blocks.push(b); used += b.u; }
      // A name wider than what is left starts the next course; the gap fills with plum.
      while (used < room) {
        const left = room - used;
        const u = left <= 9 ? left : Math.min(left, 4 + Math.round(r() * 5));
        blocks.push({ kind: 'ghost', u }); used += u;
      }
      return { w, blocks, gable };
    };
    const up: Course[] = [];
    let row = 0;
    // No names yet: the foundation opens with YOUR NAME in its middle, like the door of the house.
    if (!names.length) {
      const you: Block = { kind: 'you', u: Math.min(16, cap) };
      const side = Math.max(0, Math.round(cap) - you.u);
      const l = Math.floor(side / 2), rr = side - l;
      const split = (n: number): Block[] => { const out: Block[] = []; while (n > 0) { const u = n <= 9 ? n : Math.min(n, 4 + Math.round(r() * 5)); out.push({ kind: 'ghost', u }); n -= u; } return out; };
      queue.length = 0;
      up.push({ w: 1, gable: false, blocks: [...split(l), you, ...split(rr)] });
      row++;
    }
    while (up.length < nBody) up.push(fill(1, false, row++));
    for (const w of GABLE) up.push(fill(w, true, row++));
    if (!queue.length || nBody > 400) return up.reverse(); // listed top to bottom for the page
  }
}
