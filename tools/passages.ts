// Extracts the KJV text for every scripture reference the site quotes, so pages ship only
// the verses they use. Run after updating the programme data:
//   npx tsx tools/passages.ts
// Source: the 1769 King James Version (public domain), from the `kjv` package.
import { readFileSync, writeFileSync } from 'node:fs';
import { normaliseRefs } from '../src/lib/scripture';

const kjv: Record<string, string> = JSON.parse(readFileSync('node_modules/kjv/json/verses-1769.json', 'utf8'));
const data = JSON.parse(readFileSync('src/content/programmes.json', 'utf8'));

const raw: string[] = [];
if (data.year?.scripture) raw.push(data.year.scripture);
for (const m of data.months) if (m.scripture) raw.push(m.scripture);
for (const t of data.themes) if (t.scripture) raw.push(t.scripture);
// Verses quoted on fixed pages
raw.push('James 5:16', 'Revelation 12:11');

// The KJV file names the book "Psalms" for every psalm; the site says "Psalm 34:10".
const kjvBook = (b: string) => (b === 'Psalm' ? 'Psalms' : b);

export interface Verse { ref: string; text: string }
const out: Record<string, Verse[]> = {};
const missing: string[] = [];

for (const ref of new Set(raw.flatMap((r) => normaliseRefs(r)))) {
  const m = ref.match(/^(.+?) (\d+):(.+)$/);
  if (!m) { missing.push(ref); continue; }
  const [, book, chapter, spec] = m as unknown as [string, string, string, string];
  const verses: Verse[] = [];
  for (const part of spec.split(',').map((p) => p.trim())) {
    const [a, b] = part.split('-').map(Number) as [number, number | undefined];
    for (let v = a; v <= (b ?? a); v++) {
      const text = kjv[`${kjvBook(book)} ${chapter}:${v}`];
      if (!text) { missing.push(`${ref} (verse ${v})`); continue; }
      // Square brackets mark words the translators supplied; printed Bibles set them in italics.
      verses.push({ ref: `${chapter}:${v}`, text: text.replace(/^#\s*/, '') });
    }
  }
  if (verses.length) out[ref] = verses;
}

writeFileSync('src/content/passages.json', JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length} passages written${missing.length ? `, not found: ${missing.join('; ')}` : ''}`);
