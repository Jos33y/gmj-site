// Prayer wall calls. Plain fetch to the database functions, so public pages stay light.
// The prayer team page uses the Supabase client instead, for sign-in.

export const SUPABASE_URL = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
export const SUPABASE_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
export const prayConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export interface WallItem { id: string; name: string; place: string | null; request: string; prayed: number; created_at: string }
export interface Mine { created_at: string; status: 'sent' | 'read'; on_wall: boolean; prayed: number }

export class PrayError extends Error {
  constructor(public code: string) { super(code); }
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  if (!prayConfigured) throw new PrayError('not_configured');
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      // New publishable keys (sb_publishable_...) go in apikey only; older anon keys are JWTs and also go as Bearer.
      headers: { apikey: SUPABASE_KEY!, ...(SUPABASE_KEY!.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_KEY}` } : {}), 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
  } catch {
    throw new PrayError('offline');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new PrayError(typeof body.message === 'string' ? body.message : 'server');
  }
  return res.json() as Promise<T>;
}

/** A random id for this device, so "I prayed" counts once and sending is rate limited. */
export function clientId(): string {
  try {
    let id = localStorage.getItem('gmj-client');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('gmj-client', id); }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export const submitPrayer = (a: { name: string; place: string; body: string; public: boolean }) =>
  rpc<string>('submit_prayer', { p_name: a.name, p_place: a.place, p_body: a.body, p_public: a.public, p_client: clientId() });
export const myPrayer = (token: string) => rpc<Mine[]>('my_prayer', { p_token: token }).then((r) => r[0] ?? null);
export const prayerWall = (before?: string) => rpc<WallItem[]>('prayer_wall', { p_limit: 40, p_before: before ?? null });
export const iPrayed = (id: string) => rpc<number>('i_prayed', { p_id: id, p_client: clientId() });

/** What to tell someone when a call fails. */
export function problem(code: string): string {
  switch (code) {
    case 'too_many': return 'You have sent three requests in the last hour. Please wait a little before sending another.';
    case 'busy': return 'A lot of requests are coming in right now. Please try again in a few minutes.';
    case 'empty': return 'Write your prayer request first.';
    case 'too_big': return 'That recording is too long to send. Please keep it under three minutes.';
    case 'upload': case 'audio': return 'Your voice note could not be sent. Try again, or write your testimony instead.';
    case 'offline': return 'Your request could not be sent. Check your connection and try again. Nothing you wrote has been lost.';
    case 'not_configured': return 'Prayer requests open here very soon. Until then, call a helpline and the prayer team will pray with you.';
    default: return 'Something went wrong sending your request. Please try again, or call a helpline.';
  }
}

// ---------- daily check-in ----------

/** The visitor's own date and time zone. The morning is theirs, wherever they are. */
export function localDay(d = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export function localZone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Lagos'; } catch { return 'Africa/Lagos'; }
}

export interface Altar { tz: string; n: number }
export const goodMorning = () =>
  rpc<{ mornings: number; altar: number }[]>('good_morning', { p_client: clientId(), p_day: localDay(), p_tz: localZone() }).then((r) => r[0]!);
export const myMornings = () =>
  rpc<{ mornings: number; today: boolean }[]>('my_mornings', { p_client: clientId(), p_day: localDay() }).then((r) => r[0] ?? { mornings: 0, today: false });
export const morningAltar = () => rpc<Altar[]>('morning_altar', {});
export const prayerPoint = () =>
  rpc<{ point: string; scripture: string | null }[]>('prayer_point', { p_day: localDay() }).then((r) => r[0] ?? null);

// ---------- testimonies ----------

export interface Testimony { id: string; name: string; place: string | null; testimony: string; created_at: string }

/** Upload a voice note to the private bucket. Returns its path. */
export async function uploadVoice(blob: Blob): Promise<string> {
  if (!prayConfigured) throw new PrayError('not_configured');
  const type = blob.type.split(';')[0] || 'audio/webm';
  const ext = ({ 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'audio/aac': 'aac', 'audio/x-m4a': 'm4a' } as Record<string, string>)[type] ?? 'webm';
  const path = `pending/${crypto.randomUUID()}.${ext}`;
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/storage/v1/object/testimonies/${path}`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY!, ...(SUPABASE_KEY!.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_KEY}` } : {}), 'Content-Type': type, 'x-upsert': 'false' },
      body: blob,
    });
  } catch {
    throw new PrayError('offline');
  }
  if (!res.ok) throw new PrayError(res.status === 413 ? 'too_big' : 'upload');
  return path;
}

export const submitTestimony = (a: { name: string; place: string; body: string; audio: string | null; seconds: number; share: 'site' | 'ministry' }) =>
  rpc<null>('submit_testimony', { p_name: a.name, p_place: a.place, p_body: a.body, p_audio_path: a.audio, p_seconds: a.seconds, p_share: a.share, p_client: clientId() });
export const testimonies = (before?: string) => rpc<Testimony[]>('testimonies', { p_limit: 24, p_before: before ?? null });

// ---------- the word for the new year (hidden by the database until the reveal) ----------
export const yearWord = (year: number) =>
  rpc<{ theme: string; scripture: string | null }[]>('year_word', { p_year: year }).then((r) => r[0] ?? null);

// ---------- Buy a Brick ----------
export interface Brick { id: string; wall_name: string; place: string | null; confirmed_at: string }
export const pledgeBrick = (a: { name: string; place: string; amount: number | null; frequency: string; contact: string }) =>
  rpc<string>('pledge_brick', { p_name: a.name, p_place: a.place, p_amount: a.amount, p_frequency: a.frequency, p_contact: a.contact, p_client: clientId() });
export const brickWall = () => rpc<Brick[]>('brick_wall', { p_limit: 500, p_before: null });
