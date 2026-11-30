// Display helpers. Lagos time by default; pass the visitor's zone on the client to localise.
const TZ = 'Africa/Lagos';

export function fmtDay(d: Date, tz = TZ): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz }).format(d);
}
export function fmtLongDay(d: Date, tz = TZ): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(d);
}
/** 6:00am, 12:00pm, 9:00pm: the style the ministry uses on its flyers. */
export function fmtTime(d: Date, tz = TZ): string {
  const parts = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz }).formatToParts(d);
  const h = parts.find((p) => p.type === 'hour')!.value;
  const m = parts.find((p) => p.type === 'minute')!.value;
  const ap = parts.find((p) => p.type === 'dayPeriod')!.value.toLowerCase().replace(/\./g, '').replace(/\s/g, '');
  return `${h}:${m}${ap}`;
}
export function fmtRange(a: Date, b: Date, tz = TZ): string {
  return `${fmtTime(a, tz)} to ${fmtTime(b, tz)}`;
}
