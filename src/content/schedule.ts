// Schedule configuration. Rules and dates live here as data, not in the engine.
// Times are Lagos local time (WAT, UTC+1, no daylight saving). CONFIRM marks open questions.
import programmes from './programmes.json';

export type Kind =
  | 'prophetic-hour'
  | 'thursday'
  | 'three-day'
  | 'cross-over'
  | 'shiloh'
  | 'covenant'
  | 'anniversary'
  | 'special'
  | 'outreach';

export interface Session { label: string; start: string; end: string; stream?: string } // 'HH:MM', end may pass midnight; stream = live stream start
export interface DaySessions { offsetDays: number; sessions: Session[]; theme?: string }

export const rules = {
  propheticHour: {
    title: 'Prophetic Hour',
    tagline: 'Online Global Prayer Mountain',
    weekday: 1, // Monday
    start: '07:00',
    end: '08:30',
    online: true,
    inPerson: false,
  },
  thursday: {
    title: 'Thursday Service',
    weekday: 4,
    start: '06:00',
    end: '14:00', // to 2pm (changed 16 Dec 2026)
    streamStart: '08:00', // official stream start (confirmed 1 Dec 2026)
    online: true,
    inPerson: true,
    skipInProgrammeWeek: true, // the 3-Day Programme's Thursday replaces it
  },
  threeDay: {
    title: '3-Day Monthly Programme',
    nthWeekday: { n: 3, weekday: 3 }, // third Wednesday, runs Wednesday to Friday
    days: [
      { offsetDays: 0, sessions: [{ label: 'Wednesday', start: '07:00', end: '14:00', stream: '08:00' }] },
      { offsetDays: 1, sessions: [{ label: 'Thursday', start: '06:00', end: '14:00', stream: '07:00' }] },
      { offsetDays: 2, sessions: [{ label: 'Friday vigil', start: '21:00', end: '05:00' }] },
    ] as DaySessions[],
    leadInDays: 2, // shown as Next Up from the Monday of that week
    skipMonths: ['2026-05'] as string[], // CONFIRM: Covenant of His Mercy replaced May's programme
  },
  // Named services, from the 15th Anniversary brochure (Nov 2026) and matched against the 2026 themes.
  named: {
    firstMonday: 'I Must Tell Jesus', // the Prophetic Hour on the first Monday of the month
    firstThursday: 'Anointing Service',
    lastThursday: 'Let My People Go',
  },
  crossOver: {
    title: 'Cross Over Service',
    start: '21:00',
    end: '05:00',
    leadInHours: 15, // from 6am on the last day
    online: true,
    inPerson: true,
  },
} as const;

// Annual seasons and one-off events. Dates are set by hand each year.
export interface SeasonEvent {
  id: string;
  kind: Kind;
  title: string;
  theme?: string;
  tagline?: string;
  start: string; // YYYY-MM-DD, first day
  end: string; // YYYY-MM-DD, last day
  leadInFrom?: string; // YYYY-MM-DD, when it starts owning Next Up (rally day)
  scripture?: string;
  dailySessions?: Session[];
  notes?: string;
}

export const seasons: SeasonEvent[] = [
  {
    id: 'shiloh-2026', kind: 'shiloh', title: 'Shiloh Experience',
    theme: '21 Days Prayer and Fasting', tagline: 'Season of Prevailing Prayers',
    start: '2026-01-03', end: '2026-01-23',
    dailySessions: [
      { label: 'Morning', start: '07:00', end: '09:00' },
      { label: 'Afternoon', start: '12:00', end: '15:00' },
      { label: 'Evening', start: '18:00', end: '21:00' },
      { label: 'Midnight', start: '00:00', end: '03:00' },
    ],
  },
  {
    id: 'covenant-2026', kind: 'covenant', title: 'Covenant of His Mercy',
    theme: 'The Mystery of His Mercy: The Only Option',
    start: '2026-05-11', end: '2026-05-16', leadInFrom: '2026-05-09',
    notes: 'Rally on Saturday 9 May. Grand Finale Saturday 16 May.',
  },
  {
    id: 'anniversary-2026', kind: 'anniversary', title: '15th Anniversary',
    theme: 'Divine Touch from the God of All Possibilities', tagline: '15 Years of His Faithfulness',
    start: '2026-11-09', end: '2026-11-12', leadInFrom: '2026-10-29',
    notes: 'Rallies on 29 October and 5 November.',
  },
  {
    id: 'shiloh-2027', kind: 'shiloh', title: 'Shiloh Experience',
    theme: '21 Days Prayer and Fasting',
    start: '2027-01-02', end: '2027-01-22', // confirmed (Joseey, 18 Dec 2026): Shiloh always runs 21 days from 2 January
    dailySessions: [
      { label: 'Morning', start: '07:00', end: '09:00' },
      { label: 'Afternoon', start: '12:00', end: '15:00' },
      { label: 'Evening', start: '18:00', end: '21:00' },
      { label: 'Midnight', start: '00:00', end: '03:00' },
    ],
  },
];

// Themes for specific dates, from the programme sheet (tools/programmes_to_json.py) and,
// later, YouTube scheduled streams. Keyed by kind and Lagos date of the first day.
export interface Theme { kind: Kind; date: string; theme: string; tagline?: string; days?: string[]; guests?: string; scripture?: string }
export const themes: Theme[] = programmes.themes as Theme[];
export const monthThemes: { month: string; theme: string; scripture: string; prophecy: string }[] = programmes.months;
export const yearTheme = programmes.year;
