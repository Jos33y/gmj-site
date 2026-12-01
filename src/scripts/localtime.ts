// Shows each service time in the visitor's own time zone when they are outside Nigeria,
// and hides programmes that have finished since the last rebuild.
// Markup: <span data-local-start="ISO" data-local-end="ISO"></span>, <li data-ends="ISO">, [data-local-note]

const LAGOS = 'Africa/Lagos';

// A generic zone (UTC, Etc/...) says nothing about where someone is, so it is treated as unknown.
function zone(): string {
  let tz = LAGOS;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || LAGOS; } catch { /* keep Lagos */ }
  return tz === 'UTC' || tz.startsWith('Etc/') || !tz.includes('/') ? LAGOS : tz;
}
function place(tz: string): string {
  return tz.split('/').pop()!.replace(/_/g, ' ');
}
function time(d: Date, tz: string): string {
  const p = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz }).formatToParts(d);
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return `${v('hour')}:${v('minute')}${v('dayPeriod').toLowerCase().replace(/[.\s]/g, '')}`;
}
function day(d: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: tz }).format(d);
}
// Lagos has no daylight saving, so compare offsets at the instant itself.
function sameOffset(d: Date, a: string, b: string): boolean {
  const f = (tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', day: '2-digit', hourCycle: 'h23' }).format(d);
  return f(a) === f(b);
}

export function initLocalTimes(root: ParentNode = document) {
  const tz = zone();
  const now = Date.now();

  root.querySelectorAll<HTMLElement>('[data-ends]').forEach((el) => {
    if (Date.parse(el.dataset.ends!) < now) el.hidden = true;
  });

  if (tz === LAGOS || sameOffset(new Date(), tz, LAGOS)) return;
  const where = place(tz);

  root.querySelectorAll<HTMLElement>('[data-local-note]').forEach((el) => {
    el.textContent = `Times are Lagos time. Your time in ${where} is shown beneath each one.`;
  });
  root.querySelectorAll<HTMLElement>('[data-local-start]').forEach((el) => {
    const s = new Date(el.dataset.localStart!);
    const e = el.dataset.localEnd ? new Date(el.dataset.localEnd) : null;
    const lagosDay = day(s, LAGOS), localDay = day(s, tz);
    const dayNote = lagosDay !== localDay ? ` (${localDay})` : '';
    el.textContent = `${time(s, tz)}${e ? ` to ${time(e, tz)}` : ''}${dayNote} in ${where}`;
    el.hidden = false;
  });
}
