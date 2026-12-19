// 2026 on the Mountain: status cards for WhatsApp (1080 x 1920, drawn in the browser). One card for
// "your month" (or several months), and the whole year as five cards that post as a run of
// statuses: the year's word, the numbers, your months, the five most watched (order only), and
// Cross Over Night. Every card ends on the ministry's name and the page's address.

export interface MonthData { name: string; tone: string; theme: string; prophecy: string | null }
export interface YearData {
  theme: string; verse: string; ref: string;
  numbers: { figure: string; text: string }[];
  top: { title: string; meta: string }[];
  crossOver: string; // "From 9pm in Lagos, on the mountain and online."
  address: string;
}

const W = 1080, H = 1920, X = 96, MW = W - X * 2;
// Colours as the panels wear them: background, ink, accent.
export const palette: Record<string, [string, string, string]> = {
  night: ['#020824', '#FFFFFF', '#F6B92B'], deep: ['#16206E', '#FFFFFF', '#F6B92B'], royal: ['#1C2784', '#FFFFFF', '#F6B92B'],
  cyan: ['#6FC3DC', '#1C2784', '#1C2784'], white: ['#FFFFFF', '#0E1530', '#2F40BB'], gold: ['#F6B92B', '#2B0A33', '#2B0A33'], plum: ['#2B0A33', '#FFFFFF', '#F6B92B'],
};

let fonts: { display: string; body: string; loud: string } | null = null;
let seal: HTMLImageElement | null | undefined;
const loadImg = (src: string) => new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

export async function ready() {
  if (!fonts) {
    const css = getComputedStyle(document.documentElement);
    const v = (n: string) => css.getPropertyValue(n).trim();
    fonts = { display: v('--font-display'), body: v('--font-body'), loud: v('--font-loud') };
    await Promise.all([document.fonts.load(`400 80px ${fonts.loud}`), document.fonts.load(`500 80px ${fonts.display}`), document.fonts.load(`italic 500 40px ${fonts.display}`), document.fonts.load(`400 36px ${fonts.body}`), document.fonts.load(`600 36px ${fonts.body}`)]).catch(() => {});
  }
  if (seal === undefined) seal = await loadImg('/brand/seal.svg');
  return fonts;
}

function lines(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) { out.push(line); line = w; } else line = test;
  }
  if (line) out.push(line);
  return out;
}
function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number): number {
  for (const l of lines(ctx, text, max)) { ctx.fillText(l, x, y); y += lh; }
  return y;
}
/** Loud type, as large as fits in at most `rows` lines; returns the baseline after the last line. */
function loud(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, start: number, rows: number, color: string): number {
  let size = start;
  ctx.font = `400 ${size}px ${fonts!.loud}`;
  while (size > 60 && (lines(ctx, text, max).length > rows || Math.max(...lines(ctx, text, max).map((l) => ctx.measureText(l).width)) > max)) { size -= 6; ctx.font = `400 ${size}px ${fonts!.loud}`; }
  ctx.fillStyle = color;
  const ls = lines(ctx, text, max);
  ls.forEach((l, k) => ctx.fillText(l, x, y + k * size * 0.94));
  return y + (ls.length - 1) * size * 0.94;
}
function ring(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, lit: (i: number) => 'hi' | 'past' | 'next', ink: string, hi: string, turn = 0, w = 1) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (-90 + turn + i * 30 + 2.2) * Math.PI / 180, b = (-90 + turn + (i + 1) * 30 - 2.2) * Math.PI / 180;
    const s = lit(i);
    ctx.beginPath(); ctx.arc(cx, cy, r, a, b);
    ctx.strokeStyle = s === 'hi' ? hi : ink; ctx.globalAlpha = s === 'hi' ? 1 : s === 'past' ? 0.55 : 0.2;
    ctx.lineWidth = (s === 'hi' ? 34 : s === 'past' ? 18 : 12) * w; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function base(ctx: CanvasRenderingContext2D, bg: string, ink: string, label: string) {
  ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1;
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  if (seal) ctx.drawImage(seal, X, 110, 132, 132);
  ctx.fillStyle = ink; ctx.font = `600 38px ${fonts!.body}`;
  ctx.fillText(label, X, 340);
}
function foot(ctx: CanvasRenderingContext2D, ink: string) {
  ctx.textAlign = 'center'; ctx.fillStyle = ink; ctx.globalAlpha = 1;
  ctx.font = `600 32px ${fonts!.body}`; ctx.fillText('Good Morning Jesus Global Prayer Ministries', W / 2, H - 150);
  ctx.font = `400 30px ${fonts!.body}`; ctx.globalAlpha = 0.86;
  ctx.fillText('Mountain in the City, Abule Egba, Lagos', W / 2, H - 104);
  ctx.fillText(`${location.host}/2026`, W / 2, H - 60);
  ctx.globalAlpha = 1; ctx.textAlign = 'start';
}
const owner = (name: string) => (name ? `${name}’s 2026 on the Mountain` : 'My 2026 on the Mountain');

/** Your month, or several. */
export function drawMonths(ctx: CanvasRenderingContext2D, months: MonthData[], chosen: number[], name: string, mornings: number, year: YearData) {
  const f = fonts!;
  const sel = [...chosen].sort((a, b) => a - b);
  if (sel.length === 1) {
    const i = sel[0]!, m = months[i]!;
    const [bg, ink, hi] = palette[m.tone] ?? palette.deep!;
    base(ctx, bg, ink, owner(name));
    // The ring rises from the card's foot, turned so the chosen month's arc sits at the top.
    ring(ctx, W / 2, 2060, 640, (k) => (k === i ? 'hi' : k < i ? 'past' : 'next'), ink, hi, -(i * 30 + 15));
    loud(ctx, `${m.name.toUpperCase()}.`, X - 4, 590, MW, 250, 1, hi);
    ctx.fillStyle = ink; ctx.font = `500 64px ${f.display}`;
    let y = wrap(ctx, 'The month God answered me.', X, 700, MW, 76);
    y += 36; ctx.font = `600 34px ${f.body}`; ctx.globalAlpha = 0.86;
    y = wrap(ctx, m.theme, X, y, MW - 120, 46); ctx.globalAlpha = 1;
    if (m.prophecy) {
      y += 30; ctx.font = `italic 500 42px ${f.display}`;
      y = wrap(ctx, `“${m.prophecy}”`, X, y, MW - 160, 56);
      ctx.font = `600 30px ${f.body}`; ctx.fillText('Prophet S.S.A. Oruku', X, y + 10); y += 60;
    }
    if (mornings > 1) { ctx.font = `600 34px ${f.body}`; ctx.fillText(`I said good morning to Jesus on ${mornings} mornings.`, X, y + 20); }
    foot(ctx, ink);
    return;
  }
  const [bg, ink, hi] = palette.night!;
  base(ctx, bg, ink, owner(name));
  const all = sel.length === 12;
  const names = all ? 'Every month.' : sel.map((i) => (sel.length > 3 ? months[i]!.name.slice(0, 3) : months[i]!.name)).join(', ') + '.';
  let y = loud(ctx, names.toUpperCase(), X - 4, 560, MW, 230, 2, hi);
  ctx.fillStyle = ink; ctx.font = `500 64px ${f.display}`;
  y = wrap(ctx, all ? 'Every month of 2026, God answered me.' : 'The months God answered me.', X, y + 110, MW, 76);
  y += 30;
  if (sel.length <= 5) {
    for (const i of sel) {
      const m = months[i]!;
      ctx.font = `600 32px ${f.body}`; ctx.fillStyle = hi; ctx.fillText(m.name, X, y);
      ctx.font = `500 36px ${f.display}`; ctx.fillStyle = ink;
      y = wrap(ctx, m.theme, X, y + 46, MW - 60, 46) + 20;
    }
  } else {
    ctx.font = `600 34px ${f.body}`; ctx.globalAlpha = 0.86; y = wrap(ctx, `The year: ${year.theme}.`, X, y, MW, 46); ctx.globalAlpha = 1;
    ctx.font = `italic 500 42px ${f.display}`; y = wrap(ctx, `“${year.verse}” ${year.ref}`, X, y + 20, MW - 80, 56);
  }
  if (mornings > 1) { ctx.font = `600 34px ${f.body}`; ctx.fillText(`I said good morning to Jesus on ${mornings} mornings.`, X, y + 24); }
  // The whole ring, each chosen month lit.
  ring(ctx, W / 2, 1500, 230, (k) => (sel.includes(k) ? 'hi' : 'next'), ink, hi, 0, 0.8);
  foot(ctx, ink);
}

/** Card 1: the year's word. */
function drawYear(ctx: CanvasRenderingContext2D, y0: YearData, name: string) {
  const f = fonts!; const [bg, ink, hi] = palette.night!;
  base(ctx, bg, ink, owner(name));
  let y = loud(ctx, `${y0.theme.toUpperCase()}.`, X - 4, 540, MW, 170, 4, ink);
  ctx.fillStyle = ink; ctx.font = `italic 500 52px ${f.display}`;
  y = wrap(ctx, `“${y0.verse}”`, X, y + 110, MW - 40, 66);
  ctx.fillStyle = hi; ctx.font = `600 34px ${f.body}`; ctx.fillText(y0.ref, X, y + 6);
  ring(ctx, W / 2, 1500, 230, () => 'next', ink, hi, 0, 0.8);
  ctx.textAlign = 'center'; ctx.fillStyle = ink; ctx.font = `400 150px ${f.loud}`; ctx.fillText('2026', W / 2, 1555); ctx.textAlign = 'start';
  foot(ctx, ink);
}
/** Card 2: the numbers. */
function drawNumbers(ctx: CanvasRenderingContext2D, y0: YearData, name: string) {
  const f = fonts!; const [bg, ink, hi] = palette.royal!;
  base(ctx, bg, ink, owner(name));
  // Each block: the figure (cap height about 0.8 of its size), then its line, then air.
  let y = 600;
  for (const n of y0.numbers) {
    ctx.fillStyle = hi; ctx.font = `400 200px ${f.loud}`; ctx.fillText(n.figure, X - 6, y);
    ctx.fillStyle = ink; ctx.font = `500 48px ${f.display}`;
    y = wrap(ctx, n.text, X, y + 76, MW, 58) - 58 + 250;
  }
  foot(ctx, ink);
}
/** Card 4: the five the family watched most (order only). */
function drawTop(ctx: CanvasRenderingContext2D, y0: YearData, name: string) {
  const f = fonts!; const [bg, ink, hi] = palette.white!;
  base(ctx, bg, ink, owner(name));
  let y = loud(ctx, 'THE FIVE THE FAMILY WATCHED MOST.', X - 4, 500, MW, 130, 3, '#1C2784') + 90;
  y0.top.forEach((t, k) => {
    ctx.fillStyle = hi; ctx.font = `400 120px ${f.loud}`; ctx.fillText(String(k + 1), X, y + 60);
    ctx.fillStyle = ink; ctx.font = `500 46px ${f.display}`;
    const after = wrap(ctx, t.title, X + 120, y, MW - 120, 54);
    ctx.globalAlpha = 0.74; ctx.font = `400 30px ${f.body}`; ctx.fillText(t.meta, X + 120, after + 2); ctx.globalAlpha = 1;
    y = Math.max(after + 40, y + 120) + 46;
  });
  foot(ctx, ink);
}
/** Card 5: Cross Over Night, inside the closed ring. */
function drawCrossOver(ctx: CanvasRenderingContext2D, y0: YearData, name: string) {
  const f = fonts!; const [bg, ink, hi] = palette.night!;
  base(ctx, bg, ink, owner(name));
  loud(ctx, 'CROSS OVER NIGHT.', X - 4, 520, MW, 190, 2, hi);
  const cx = W / 2, cy = 1130, r = 300;
  ctx.lineWidth = 26; ctx.strokeStyle = hi; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = '#6FC3DC'; ctx.beginPath(); ctx.arc(cx, cy, r + 40, 0, Math.PI * 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = ink;
  ctx.font = `400 300px ${f.loud}`; ctx.fillText('31', cx, cy + 90);
  ctx.font = `600 44px ${f.body}`; ctx.fillText('December', cx, cy + 160);
  ctx.font = `500 46px ${f.display}`; wrap(ctx, y0.crossOver, cx, cy + 440, MW, 58);
  ctx.globalAlpha = 0.86; ctx.font = `400 34px ${f.body}`; ctx.fillText(y0.address, cx, cy + 560); ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
  foot(ctx, ink);
}

export async function wholeYear(months: MonthData[], chosen: number[], name: string, mornings: number, year: YearData): Promise<HTMLCanvasElement[]> {
  await ready();
  const make = (fn: (ctx: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = W; c.height = H; fn(c.getContext('2d')!); return c; };
  return [
    make((c) => drawYear(c, year, name)),
    make((c) => drawNumbers(c, year, name)),
    make((c) => drawMonths(c, months, chosen, name, mornings, year)),
    make((c) => drawTop(c, year, name)),
    make((c) => drawCrossOver(c, year, name)),
  ];
}
