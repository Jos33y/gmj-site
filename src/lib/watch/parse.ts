// Turns the channel's raw video list into services people can browse.
// Titles are typed live by the media team, so they vary a lot: this reads the programme,
// theme, day and date out of them, and joins the parts of one stream into one service.
import { lagosDate, addDays } from '@/lib/schedule/engine';

export interface RawVideo {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  live: string;
  scheduledStart: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  duration: string;
  views: number;
  thumb: string;
}

export type WatchKind =
  | 'prophetic-hour' | 'thursday' | 'three-day' | 'cross-over' | 'covenant'
  | 'anniversary' | 'shiloh' | 'outreach' | 'special' | 'declaration';

export const programmes: Record<WatchKind, { label: string; slug: string; blurb: string }> = {
  'prophetic-hour': { label: 'Prophetic Hour', slug: 'prophetic-hour', blurb: 'Monday mornings with Prophet S.S.A. Oruku, online.' },
  thursday: { label: 'Thursday Service', slug: 'thursday-service', blurb: 'The weekly service on the mountain, every Thursday morning.' },
  'three-day': { label: '3-Day Programme', slug: '3-day-programme', blurb: 'Wednesday to Friday in the third week of the month, ending with the vigil.' },
  'cross-over': { label: 'Cross Over Service', slug: 'cross-over', blurb: 'The last night of every month, praying into the new one.' },
  covenant: { label: 'Covenant of His Mercy', slug: 'covenant-of-his-mercy', blurb: 'The annual Covenant of His Mercy season.' },
  anniversary: { label: 'Anniversary', slug: 'anniversary', blurb: 'The ministry anniversary programmes each November.' },
  shiloh: { label: 'Shiloh', slug: 'shiloh', blurb: 'The Shiloh season at the start of the year.' },
  outreach: { label: 'Jesus on the Street', slug: 'outreach', blurb: 'Street evangelism, crusades and rallies.' },
  special: { label: 'Special services', slug: 'special-services', blurb: 'Praise Nights, the Upper Room Experience, conferences and other services.' },
  declaration: { label: 'Short clips', slug: 'clips', blurb: 'Prophetic declarations and short moments from services.' },
};
/** "62 Cross Over services", "200 Thursday services", "55 special services" */
export function countOf(kind: WatchKind, n: number): string {
  const label = programmes[kind].label;
  const noun = /services$/i.test(label) ? label.toLowerCase() : /Service$/.test(label) ? label.replace(/Service$/, 'services') : `${label} services`;
  return `${n.toLocaleString('en-GB')} ${noun}`;
}
export const kindOrder: WatchKind[] = ['prophetic-hour', 'thursday', 'three-day', 'cross-over', 'covenant', 'anniversary', 'shiloh', 'special', 'outreach', 'declaration'];

// ---------- small text helpers ----------

const TYPOS: [RegExp, string][] = [
  [/\bQUA?TERLY\b/g, 'QUARTERLY'], [/\bSUERNATURAL\b/g, 'SUPERNATURAL'], [/\bUPROOTHING\b/g, 'UPROOTING'],
  [/\bTRANFERER\b/g, 'TRANSFERER'], [/\bP?ROPHE?R?TIC\b/g, 'PROPHETIC'], [/\bMINISTRING\b/g, 'MINISTERING'],
  [/\bTHME\b/g, 'THEME'], [/\bANNIVESARY\b/g, 'ANNIVERSARY'], [/\bRFEJECTION\b/g, 'REJECTION'], [/\bYOUT\b/g, 'YOUR'],
  [/\bRECIEVE\b/g, 'RECEIVE'], [/\bPHAROAH\b/g, 'PHARAOH'], [/#(?=\w)/g, ''], [/(\w)\(/g, '$1 ('],
  [/\bT?ANOITING\b/g, 'ANOINTING'], [/\bEXCPECTATION\b/g, 'EXPECTATION'], [/\bMAYL\b/g, 'MAY'], [/\bSEPTERMBER\b/g, 'SEPTEMBER'], [/\bPROGRAM\b/g, 'PROGRAMME'],
  [/\bGOODMORNING\b/g, 'GOOD MORNING'],
];
export function clean(s: string): string {
  let t = s.toUpperCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');
  for (const [re, to] of TYPOS) t = t.replace(re, to);
  return t.trim();
}

const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into', 'of', 'on', 'or', 'the', 'to', 'with', 'unto', 'upon']);
const KEEP: Record<string, string> = { 'S.S.A': 'S.S.A.', 'S.S.A.': 'S.S.A.', II: 'II', III: 'III', COHM: 'COHM', GMJ: 'GMJ', GMJM: 'GMJM', '3-DAY': '3-Day' };
export function titleCase(s: string): string {
  const words = s.toLowerCase().split(' ').filter(Boolean);
  return words.map((w, i) => {
    const up = w.toUpperCase();
    if (KEEP[up]) return KEEP[up];
    const afterBreak = i > 0 && /[:;]$/.test(words[i - 1]!);
    if (i > 0 && i < words.length - 1 && SMALL.has(w) && !afterBreak) return w;
    return w.replace(/^(["'(]*)(\p{L})/u, (_, p: string, c: string) => p + c.toUpperCase())
      .replace(/([-/])(\p{L})/gu, (_, p: string, c: string) => p + c.toUpperCase());
  }).join(' ');
}

const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const MON = '(JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUNE?|JULY?|AUG(?:UST)?|SEPT?(?:EMBER)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?)\\.?';
const DAYNUM = '(\\d{1,2})(?:ST|ND|RD|TH|TTH|THT)?';
const DATE_DM = new RegExp(`\\b${DAYNUM}\\s*(?:OF\\s+)?${MON},?\\s*(\\d{4})`);
const DATE_MD = new RegExp(`\\b${MON}\\s+${DAYNUM},?\\s*(\\d{4})`);

function monthIndex(m: string): number {
  return MONTHS.findIndex((x) => x.startsWith(m.slice(0, 3)));
}
/** A service date written in the text, as YYYY-MM-DD, or null when absent or impossible (31st November). */
export function dateInText(text: string): string | null {
  const t = clean(text);
  let d: number, m: number, y: number;
  const a = t.match(DATE_DM);
  const b = a ? null : t.match(DATE_MD);
  if (a) { d = +a[1]!; m = monthIndex(a[2]!); y = +a[3]!; }
  else if (b) { m = monthIndex(b[1]!); d = +b[2]!; y = +b[3]!; }
  else return null;
  if (m < 0 || y < 2011 || y > 2100) return null;
  const dt = new Date(Date.UTC(y, m, d));
  if (dt.getUTCMonth() !== m || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}

/** ISO 8601 duration (PT1H2M3S) to seconds. */
export function seconds(iso: string): number {
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (+(m[1] ?? 0)) * 86400 + (+(m[2] ?? 0)) * 3600 + (+(m[3] ?? 0)) * 60 + (+(m[4] ?? 0));
}

// ---------- programme ----------

const KIND_RULES: [WatchKind, RegExp][] = [
  ['cross-over', /CROSS\s*-?\s*OVER/],
  ['anniversary', /ANNIVERSARY/],
  ['covenant', /COVENANT OF HIS MERCY|\bCOHM\b/],
  ['shiloh', /SHILOH/],
  ['three-day', /\b\d\s*DAYS? (MONTHLY|SPECIAL|QUARTERLY|PROGRAMME)|MONTHLY (PROGRAMME|SPECIAL)|SPECIAL MONTHLY/],
  ['prophetic-hour', /PROPHETIC HOUR|I MUST TELL JESUS|MONDAY (SPECIAL )?SERVICE/],
  ['thursday', /THURSDAY|\bTHUR\.|EARLY MORNING PRAYER/],
  ['outreach', /STREET|EVANGELISM|CRUSADE|RALLY/],
];

/** Third Wednesday of the month, the start of the 3-Day Programme. */
function programmeWeek(date: string): boolean {
  const [y, m] = date.split('-').map(Number) as [number, number];
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 Sunday
  const firstWed = 1 + ((3 - first + 7) % 7);
  const wed = `${y}-${String(m).padStart(2, '0')}-${String(firstWed + 14).padStart(2, '0')}`;
  return date >= wed && date <= addDays(wed, 2);
}

export const SHORT = 8 * 60;

export function kindOf(title: string, start: Date, secs: number, serviceDate: string): WatchKind {
  const t = clean(title);
  for (const [k, re] of KIND_RULES) if (re.test(t)) return k;
  const wd = start.getUTCDay(); // start is shifted to Lagos wall time by caller
  const hour = start.getUTCHours();
  if (secs > 0 && secs < SHORT) return 'declaration';
  if (programmeWeek(serviceDate) && /VIGIL|MARATHON|DAY \d/.test(t)) return 'three-day';
  if (wd === 1 && hour >= 5 && hour < 10) return 'prophetic-hour';
  if (wd === 4 && hour >= 5 && hour < 11 && !programmeWeek(serviceDate)) return 'thursday';
  if (programmeWeek(serviceDate) && wd >= 3 && wd <= 5) return 'three-day';
  return 'special';
}

// ---------- theme, day, part ----------

const STOP = /\s*(?:\|+|\bMINISTERING\b|\bWITH PROPHET\b|\bPRO(?:PHET)?\.? S\.? ?S\.? ?A\b|\bLIKE AND SHARE\b|\bKINDLY\b|\bWELCOME\b)/;
const GENERIC = [
  /^(?:WELCOME TO (?:TODAY'?S?|OUR|THE)?\s*)/,
  /\bCROSS\s*-?\s*OVER (?:NIGHT )?(?:SERVICE|VIGIL|NIGHT)?\b/,
  /\b(?:ONLINE GLOBAL PRAYER MOUNTAIN)\b/,
  /\bPROPHETIC HOUR(?: WITH PROPHET S\.S\.A\.? ORUKU)?\b/,
  /\bTHURSDAY (?:ANOINTING |MARATHON PRAYER )?SERVICE\b/,
  /\bMONDAY SPECIAL SERVICE\b/,
  /\b\d+\s*DAYS? (?:MONTHLY|SPECIAL|QUARTERLY)?\s*(?:SPECIALS?|CAMPING|ANNIVERSARY PRAYER)?\s*PROGRAMME\.?/,
  /\b\d+(?:TH)? (?:YEAR )?ANNIVERSARY\b/,
  /\(\s*DAY\s*\d+[^)]*\)|\bDAY\s*\d+\b/,
  /\(\s*PART\s*\d+\s*\)|\bPART\s*\d+\b/,
  /\bEARLY MORNING PRAYER\b/,
];

function tidyTheme(t: string): string {
  let x = t.replace(/\(\s*DAY\s*\d+[^)]*\)|\bDAY\s*\d+\b/g, ' ');
  // an unmatched closing bracket means the rest is debris from a cut title
  let depth = 0;
  for (let i = 0; i < x.length; i++) {
    if (x[i] === '(') depth++;
    else if (x[i] === ')') { if (depth === 0) { x = x.slice(0, i); break; } depth--; }
  }
  return x.replace(/\s+/g, ' ').trim().replace(/[\s.,;:\-|(]+$/, '');
}

function markedTheme(src: string): string | null {
  const t = clean(src);
  const m = t.match(/\bTHEME\s*:?\s*(?:THEME\s*:\s*)?(.+)/);
  if (!m) return null;
  const theme = m[1]!.split(STOP)[0]!;
  const cut = tidyTheme(theme.replace(DATE_DM, '').replace(DATE_MD, ''));
  return cut.split(' ').length >= 2 ? cut : null;
}

export function themeOf(title: string, description: string): string | null {
  const a = markedTheme(title), b = markedTheme(description);
  // Titles get cut short when typed or at YouTube's limit; the description usually has it whole.
  if (a && b && b.length > a.length && b.startsWith(a)) return b;
  if (a || b) return a ?? b;
  // No THEME marker: the head of the title is the theme when it is more than a programme name.
  let head = clean(title).split(STOP)[0]!.split(/\s-\s/)[0]!;
  head = head.replace(DATE_DM, '').replace(DATE_MD, '');
  for (const g of GENERIC) head = head.replace(g, ' ');
  head = head.replace(/\b(?:SERVICE|NIGHT|VIGIL|PROGRAMME|TESTIMONY)\b\s*$/, '').replace(/[\s.,;:\-|()]+/g, ' ').trim();
  if (/^[\d\s:]+$/.test(head) || /^(?:SEPTEMBER|OCTOBER) \d+/.test(head)) return null;
  head = tidyTheme(head);
  return head.split(' ').length >= 3 ? head : null;
}

export function dayOf(title: string): number | null {
  const m = clean(title).match(/\bDAY\s*(\d)\b/);
  return m ? +m[1]! : null;
}
export function partOf(title: string): number | null {
  const m = clean(title).match(/\bPART\s*(\d+)\b/);
  return m ? +m[1]! : null;
}

// ---------- services ----------

export interface Part { id: string; seconds: number; start: string; live: boolean }
export interface Service {
  slug: string;
  kind: WatchKind;
  programme: string;
  theme: string | null;
  title: string; // what to show as the headline
  date: string; // the service date in Lagos
  start: string; // ISO, earliest part
  seconds: number;
  views: number;
  day: number | null;
  part: number | null;
  parts: Part[];
  upcoming: boolean;
  live: boolean; // a part was still streaming when the list was synced
  thumb: string | null; // the video's own thumbnail (the media team's artwork), best size available
}

const LAGOS_MS = 3600e3;
function startOf(v: RawVideo): Date {
  return new Date(v.actualStart ?? v.scheduledStart ?? v.publishedAt);
}

/** The date a service belongs to. A daytime live stream's own start is the truth (descriptions are often copied from the day before:
 * 3-Day Day 2 of Nov 2026 says "18th November"). Otherwise the date written in the title when it is believable, else the Lagos date.
 * A night service that crosses midnight belongs to the evening before. */
export function serviceDate(v: RawVideo): string {
  const start = startOf(v);
  const local = new Date(start.getTime() + LAGOS_MS);
  let own = lagosDate(start);
  if (local.getUTCHours() < 5) own = addDays(own, -1);
  // A live stream that started in daylight is dated by its own start. Early-morning streams may be a night service carrying on.
  if (v.actualStart && local.getUTCHours() >= 7) return own;
  const written = dateInText(v.title) ?? dateInText(v.description);
  if (written && written <= addDays(own, 1) && written >= addDays(own, -60)) return written;
  return own;
}

export function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${s}`;
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-[^-]*$/, (x) => (s.length > 60 ? '' : x));
}

export function buildServices(videos: RawVideo[]): Service[] {
  const rows = videos.map((v) => {
    const start = startOf(v);
    const secs = seconds(v.duration);
    const date = serviceDate(v);
    const kind = kindOf(v.title, new Date(start.getTime() + LAGOS_MS), secs, date);
    return { v, start, secs, date, kind, theme: themeOf(v.title, v.description), day: dayOf(v.title), part: partOf(v.title) };
  }).sort((a, b) => a.start.getTime() - b.start.getTime());

  // A short clip on a day with a full service is a piece of that service.
  const longByDate = new Map<string, typeof rows>();
  for (const r of rows) if (r.secs >= SHORT) (longByDate.get(r.date) ?? longByDate.set(r.date, []).get(r.date)!).push(r);
  for (const r of rows) {
    if (r.kind !== 'declaration') continue;
    const near = (longByDate.get(r.date) ?? []).reduce<(typeof rows)[number] | null>((best, x) =>
      !best || Math.abs(x.start.getTime() - r.start.getTime()) < Math.abs(best.start.getTime() - r.start.getTime()) ? x : best, null);
    if (!near) continue;
    const from = near.start.getTime(), to = from + near.secs * 1000, at = r.start.getTime();
    if (at >= from - 3 * 3600e3 && at <= to + 3 * 3600e3) { r.kind = near.kind; r.part = near.part; }
  }

  // One service per programme per date. Declarations stay one per video.
  const groups = new Map<string, typeof rows>();
  for (const r of rows) {
    const key = r.kind === 'declaration' ? `d:${r.v.id}` : `${r.kind}:${r.date}:${r.part ?? ''}`;
    const g = groups.get(key);
    if (g) g.push(r); else groups.set(key, [r]);
  }

  const out: Service[] = [];
  for (const g of groups.values()) {
    const main = g.reduce((a, b) => (b.secs > a.secs ? b : a));
    const kind = main.kind;
    const theme = main.theme ?? g.find((r) => r.theme)?.theme ?? null;
    const day = g.find((r) => r.day)?.day ?? null;
    const part = main.part;
    // A part still streaming at sync time has no length yet: keep it, marked live, rather than drop it.
    const isLive = (r: (typeof g)[number]) => r.v.live === 'live';
    const parts = g.filter((r) => r.secs >= 30 || isLive(r) || g.length === 1).map((r) => ({ id: r.v.id, seconds: r.secs, start: r.start.toISOString(), live: isLive(r) }));
    const p = programmes[kind];
    let label = p.label;
    if (kind === 'cross-over' && main.date.slice(5, 7) === '12') label = 'Cross Over Night';
    const shown = theme ? titleCase(theme) : null;
    const declTitle = kind === 'declaration' ? titleCase(clean(main.v.title).replace(/!+/g, '!').split(/[.!?]/)[0]!.slice(0, 80)) : null;
    if (kind === 'anniversary' && !shown) label = `${ordinal(+main.date.slice(0, 4) - 2011)} Anniversary`;
    const title = shown ? `${shown}${part && !/\bpart\b/i.test(shown) ? `, part ${part}` : ''}` : declTitle ?? label;
    out.push({
      slug: '',
      kind, programme: label, theme: shown, title,
      date: main.date,
      start: g[0]!.start.toISOString(),
      seconds: g.reduce((n, r) => n + r.secs, 0),
      views: g.reduce((n, r) => n + (r.v.views || 0), 0),
      day, part,
      parts: parts.length ? parts : [{ id: main.v.id, seconds: main.secs, start: main.start.toISOString(), live: isLive(main) }],
      upcoming: g.every((r) => r.v.live === 'upcoming'),
      live: g.some(isLive),
      thumb: g.find((r) => r.v.thumb)?.v.thumb ?? null,
    });
  }

  out.sort((a, b) => (a.start < b.start ? 1 : -1));
  const used = new Map<string, number>();
  for (const s of out) {
    let base = `${s.date}-${s.kind === 'declaration' ? slugify(s.title) || 'declaration' : programmes[s.kind].slug}${s.day && s.kind === 'three-day' ? `-day-${s.day}` : ''}${s.part ? `-part-${s.part}` : ''}`;
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    if (n) base += `-${n + 1}`;
    s.slug = base;
  }
  return out.filter((s) => !s.upcoming && (s.seconds > 0 || s.live));
}
