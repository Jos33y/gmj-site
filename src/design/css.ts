// Builds the :root custom properties from tokens.ts at build time.
import { sky, seal, neutral, role, skyGradient, font, typeScale, space, radius, motion, layout } from './tokens';

const kebab = (s: string) => s.replace(/([a-z])([A-Z0-9])/g, '$1-$2').replace(/([0-9])([a-z])/g, '$1-$2').toLowerCase();
const VW_MIN = 360;
const VW_MAX = 1440;

export function fluid(min: number, max: number): string {
  if (min === max) return `${min / 16}rem`;
  const slope = (max - min) / (VW_MAX - VW_MIN);
  const base = min - slope * VW_MIN;
  return `clamp(${min / 16}rem, ${(base / 16).toFixed(4)}rem + ${(slope * 100).toFixed(4)}vw, ${max / 16}rem)`;
}

export function rootCss(): string {
  const v: string[] = [];
  for (const [k, c] of Object.entries(sky)) v.push(`--sky-${kebab(k)}: ${c};`);
  for (const [k, c] of Object.entries(seal)) v.push(`--seal-${kebab(k)}: ${c};`);
  for (const [k, c] of Object.entries(neutral)) v.push(`--n-${kebab(k)}: ${c};`);
  for (const [group, vals] of Object.entries(role))
    for (const [k, c] of Object.entries(vals)) v.push(`--${group}-${kebab(k)}: ${c};`);
  v.push(`--sky-gradient: linear-gradient(180deg, ${skyGradient.map(([s, c]) => `${c} ${s * 100}%`).join(', ')});`);
  v.push(`--font-display: ${font.display};`, `--font-body: ${font.body};`);
  for (const [name, min, max, lh] of typeScale) v.push(`--step-${name}: ${fluid(min, max)};`, `--lh-${name}: ${lh};`);
  for (const [k, px] of Object.entries(space)) v.push(`--space-${k}: ${px / 16}rem;`);
  for (const [k, px] of Object.entries(radius)) v.push(`--radius-${k}: ${px}px;`);
  for (const [k, val] of Object.entries(motion)) v.push(`--${kebab(k).startsWith('ease') ? kebab(k) : 'dur-' + kebab(k)}: ${val};`);
  v.push(`--content: ${layout.content}px;`, `--prose: ${layout.prose}px;`, `--gutter: max(5vw, ${layout.gutterMin}px);`);
  return `:root{${v.join('')}}`;
}

// WCAG 2.x relative luminance and contrast, used by /design to verify pairs at build time.
function lum(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
}
export function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}
