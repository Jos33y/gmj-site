// KJV passages for the references the site quotes (src/content/passages.json, built by tools/passages.ts).
import passages from '@/content/passages.json';

export interface Verse { ref: string; text: string }
const all = passages as Record<string, Verse[]>;

export function passage(ref: string): Verse[] {
  return all[ref] ?? [];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** Verse text as HTML: words the translators supplied ([in brackets]) are set in italics, as printed Bibles do. */
export function verseHtml(text: string): string {
  return esc(text).replace(/\[([^\]]+)\]/g, '<em>$1</em>');
}
