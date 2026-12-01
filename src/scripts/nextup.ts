// Next Up, live in the browser. Recomputes from the schedule engine every 30 seconds,
// so "Live now" switches on at the right minute without waiting for a rebuild.
// Test any moment on the preview with ?at=2026-12-18T21:30 (Lagos time).
import { nextUp, lagos, lagosDate, type NextUp, type Occurrence } from '@/lib/schedule/engine';
import { fmtTime, fmtLongDay } from '@/lib/schedule/format';

const LAGOS = 'Africa/Lagos';

function clock(): () => Date {
  const at = new URLSearchParams(location.search).get('at');
  const m = at?.match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?$/);
  if (!m) return () => new Date();
  const fixed = lagos(m[1]!, m[2] ?? '12:00').getTime();
  const began = Date.now();
  return () => new Date(fixed + (Date.now() - began)); // frozen start, real seconds tick
}

// A generic zone (UTC, Etc/...) says nothing about where someone is, so it is treated as unknown.
function zone(): string {
  let tz = LAGOS;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || LAGOS; } catch { /* keep Lagos */ }
  return tz === 'UTC' || tz.startsWith('Etc/') || !tz.includes('/') ? LAGOS : tz;
}
function sameOffset(d: Date, a: string, b: string) {
  const f = (tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  return f(a) === f(b);
}

function span(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60000));
  if (min < 60) return `${min} minute${min === 1 ? '' : 's'}`;
  const h = Math.floor(min / 60), m = min % 60;
  if (h < 24) return m && h < 6 ? `${h} hour${h === 1 ? '' : 's'} ${m} min` : `${h} hour${h === 1 ? '' : 's'}`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'}`;
}

function dayRange(o: Occurrence): string {
  // Last day is the day the final session starts (a vigil ending at 5am belongs to the night before)
  const seasonal = o.kind === 'covenant' || o.kind === 'anniversary' || o.kind === 'shiloh';
  const a = o.start, b = seasonal ? new Date(o.end.getTime() - 60000) : o.sessions[o.sessions.length - 1]!.start;
  if (lagosDate(a) === lagosDate(b) || o.kind === 'cross-over') return fmtLongDay(a);
  const d = (x: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: LAGOS }).format(x);
  const sameMonth = d(a, { month: 'long' }) === d(b, { month: 'long' });
  return `${d(a, { weekday: 'long', day: 'numeric', ...(sameMonth ? {} : { month: 'long' }) })} to ${d(b, { weekday: 'long', day: 'numeric', month: 'long' })}`;
}

function copy(n: NextUp, now: Date) {
  const o = n.occurrence;
  const s = n.session ?? o.sessions.find((x) => !x.allDay) ?? o.sessions[0]!;
  const seasonOn = (o.kind === 'covenant' || o.kind === 'anniversary' || o.kind === 'shiloh') && now >= o.start;
  const dayOf = Math.floor((now.getTime() - o.start.getTime()) / 86400e3) + 1;
  const totalDays = Math.round((o.end.getTime() - o.start.getTime()) / 86400e3);
  const status = n.state === 'live' ? 'Live now' : n.state === 'just-ended' ? 'Just ended'
    : seasonOn ? `Day ${dayOf} of ${totalDays}` : 'Next up';
  let when = '';
  let count = '';
  if (seasonOn || o.kind === 'covenant' || o.kind === 'anniversary' || o.kind === 'shiloh') {
    when = dayRange(o);
    if (now < o.start) count = `Begins in ${span(o.start.getTime() - now.getTime())}`;
    else if (n.state === 'live') count = `${s.label} session until ${fmtTime(s.end)}`;
    else if (!s.allDay) count = `Next session ${s.label.toLowerCase()}, ${fmtTime(s.start)}`;
  } else if (n.state === 'just-ended') {
    when = `${fmtLongDay(o.start)}, ${fmtTime(o.start)} to ${fmtTime(o.end)}`;
    count = 'Watch the replay while you wait for the next one.';
  } else {
    when = o.kind === 'three-day' ? `${dayRange(o)}. ${s.label}, ${fmtTime(s.start)}` : `${fmtLongDay(s.start)}, ${fmtTime(s.start)} to ${fmtTime(s.end)}`;
    if (n.state === 'live') {
      const overnight = lagosDate(s.end) !== lagosDate(s.start);
      count = overnight ? `Keeping watch through the night until ${fmtTime(s.end)}` : `Ends in ${span(s.end.getTime() - now.getTime())}`;
    } else {
      count = `Starts in ${span(s.start.getTime() - now.getTime())}`;
    }
  }
  if (o.kind === 'thursday' && o.streamStart && now < o.streamStart && (n.state === 'live' || o.start.getTime() - now.getTime() < 86400e3)) {
    count += `. The live stream begins at ${fmtTime(o.streamStart)}.`;
  }

  let local = '';
  const tz = zone();
  if (tz !== LAGOS && !sameOffset(now, tz, LAGOS) && !s.allDay) {
    local = `That is ${fmtTime(s.start, tz)} where you are in ${tz.split('/').pop()!.replace(/_/g, ' ')}.`;
  }
  return { status, title: o.title, theme: o.theme ?? o.tagline ?? '', scripture: o.scripture.join(', '), when, count, local, s };
}

function scene(stage: HTMLElement, n: NextUp, now: Date) {
  const o = n.occurrence;
  const kind = o.kind === 'special' || o.kind === 'outreach' ? 'thursday' : o.kind;
  stage.dataset.scene = kind;
  stage.toggleAttribute('data-live', n.state === 'live');
  const lines = [...stage.querySelectorAll<SVGPathElement>('.contours path')];
  const levels = Math.max(...lines.map((l) => Number(l.dataset.level))) + 1;
  const light = (k: number) => lines.forEach((l) => l.classList.toggle('lit', Number(l.dataset.level) < k));
  let night = false;

  if (kind === 'prophetic-hour') {
    // Dawn climbs the contours through the hour before 7am, fully lit while live
    const before = o.start.getTime() - now.getTime();
    const f = n.state === 'live' || n.state === 'just-ended' ? 1 : Math.min(1, Math.max(0.12, 1 - before / (3 * 3600e3)));
    light(Math.round(f * levels));
  } else if (kind === 'thursday') {
    const p = n.state === 'live' ? (now.getTime() - o.start.getTime()) / (o.end.getTime() - o.start.getTime()) : n.state === 'just-ended' ? 1 : 0;
    stage.style.setProperty('--progress', p.toFixed(3));
    light(Math.round(levels * (0.35 + 0.65 * p)));
  } else if (kind === 'three-day') {
    const started = o.sessions.filter((x) => x.start <= now).length;
    const liveIdx = o.sessions.findIndex((x) => x.start <= now && now < x.end);
    stage.querySelectorAll<SVGGElement>('[data-pillar]').forEach((p, i) => {
      p.classList.toggle('on', i < started);
      p.classList.toggle('now', i === liveIdx);
    });
    night = liveIdx === 2 || (started === 2 && now.getTime() > o.sessions[2]!.start.getTime() - 6 * 3600e3);
    light(Math.round(levels * (0.3 + 0.23 * started)));
  } else if (kind === 'cross-over') {
    const toStart = o.start.getTime() - now.getTime();
    const open = n.state === 'live' ? 1 : n.state === 'just-ended' ? 1 : Math.min(1, Math.max(0, 1 - toStart / (15 * 3600e3)));
    stage.style.setProperty('--open', open.toFixed(3));
    const f = (d: Date) => new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: LAGOS }).format(d);
    stage.querySelector('[data-month-from]')!.textContent = f(o.start);
    stage.querySelector('[data-month-to]')!.textContent = f(new Date(o.start.getTime() + 2 * 86400e3));
    night = true;
    light(Math.round(levels * 0.25));
  } else if (kind === 'shiloh') {
    const day = Math.floor((now.getTime() - o.start.getTime()) / 86400e3);
    stage.querySelectorAll<SVGCircleElement>('[data-sday]').forEach((c, i) => {
      c.classList.toggle('done', i < day);
      c.classList.toggle('today', i === day);
    });
    light(Math.round(levels * Math.min(1, 0.3 + 0.7 * Math.max(0, day) / 21)));
  } else if (kind === 'anniversary' || kind === 'covenant') {
    light(levels);
  }
  stage.toggleAttribute('data-night', night);
}

function render(root: HTMLElement, now: Date) {
  const n = nextUp(now);
  if (!n) return;
  const c = copy(n, now);
  const set = (k: string, v: string) => { const el = root.querySelector<HTMLElement>(`[data-f="${k}"]`); if (el) { el.textContent = v; el.hidden = !v; } };
  root.dataset.state = n.state;
  root.dataset.kind = n.occurrence.kind;
  set('status', c.status);
  set('title', c.title);
  set('theme', c.theme);
  set('scripture', c.scripture);
  set('when', c.when);
  set('count', c.count);
  set('local', c.local);
  const show = (k: string, on: boolean) => root.querySelectorAll<HTMLElement>(`[data-a="${k}"]`).forEach((el) => (el.hidden = !on));
  show('watch', n.state === 'live' && n.occurrence.online);
  show('remind', n.state === 'upcoming');
  show('replay', n.state === 'just-ended');
  show('visit', n.occurrence.inPerson && n.state !== 'just-ended');
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  if (stage) scene(stage, n, now);
}

export function initNextUp() {
  const root = document.querySelector<HTMLElement>('[data-nextup]');
  if (!root) return;
  const now = clock();
  render(root, now());
  setInterval(() => render(root, now()), 30000);
}
