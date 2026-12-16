// Downloads YouTube's captions (the automatic transcript, with timestamps) for chosen services,
// so the important moments can be found for posts: prayer points, scriptures, testimonies,
// announcements and the building project. Text only: no video is downloaded.
//
// Needs yt-dlp on this machine (Windows: winget install yt-dlp).
// In PowerShell, run it with npx so the options reach the script (npm swallows them):
//
//   npx tsx tools/captions.ts                                       the last 8 weeks of services
//   npx tsx tools/captions.ts --since 2026-07-01 --until 2026-07-31 one month
//   npx tsx tools/captions.ts --kinds thursday,three-day,cross-over
//   npx tsx tools/captions.ts --ids VIDEOID1,VIDEOID2   (spaces work too)
//   npx tsx tools/captions.ts --cookies       if YouTube asks you to sign in (uses Chrome's sign-in)
//
// Safe to stop and run again: videos already downloaded are skipped.
//
// Writes data/captions/<video id>.<lang>.vtt (kept out of git). Zip the folder and attach it.
import { readFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { buildServices, type RawVideo } from '../src/lib/watch/parse';

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? (process.argv[i + 1] && !process.argv[i + 1]!.startsWith('--') ? process.argv[i + 1] : 'yes') : null;
};

const ytdlp = spawnSync('yt-dlp', ['--version'], { encoding: 'utf8', shell: process.platform === 'win32' });
if (ytdlp.status !== 0) {
  console.error('yt-dlp is not installed. On Windows run: winget install yt-dlp   then open a new terminal and try again.');
  process.exit(1);
}

const out = join(process.cwd(), 'data', 'captions');
mkdirSync(out, { recursive: true });

let ids: string[];
if (arg('ids')) {
  // Commas or spaces both work, as one argument or several: --ids A,B C
  const i = process.argv.indexOf('--ids');
  const rest: string[] = [];
  for (const a of process.argv.slice(i + 1)) { if (a.startsWith('--')) break; rest.push(a); }
  ids = rest.join(' ').split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
} else {
  const raw = JSON.parse(readFileSync(join(process.cwd(), 'data/youtube/videos.json'), 'utf8')) as { videos: RawVideo[] };
  const since = arg('since') ?? new Date(Date.now() - 56 * 86400e3).toISOString().slice(0, 10);
  const until = arg('until') ?? '9999-12-31';
  const kinds = arg('kinds')?.split(',') ?? null;
  const services = buildServices(raw.videos).filter((s) => s.date >= since && s.date <= until && s.kind !== 'declaration' && (!kinds || kinds.includes(s.kind)));
  ids = services.flatMap((s) => s.parts.filter((p) => !p.live).map((p) => p.id));
  console.log(`${services.length} services from ${since}${until !== '9999-12-31' ? ` to ${until}` : ''}, ${ids.length} videos.`);
}

const have = new Set(readdirSync(out).map((f) => f.split('.')[0]));
const todo = ids.filter((id) => !have.has(id));
if (todo.length < ids.length) console.log(`${ids.length - todo.length} already downloaded, skipping them.`);

let ok = 0, none = 0;
for (const [i, id] of todo.entries()) {
  console.log(`\n[${i + 1}/${todo.length}] https://www.youtube.com/watch?v=${id}`);
  const r = spawnSync('yt-dlp', [
    '--skip-download', '--write-auto-subs', '--write-subs',
    // Only the original English transcript. Other languages are machine translations of it,
    // and asking for them makes YouTube answer "too many requests".
    '--sub-langs', 'en-orig,en',
    '--sub-format', 'vtt',
    '--sleep-requests', '1', '--sleep-subtitles', '3',
    '--socket-timeout', '30',
    ...(arg('cookies') ? ['--cookies-from-browser', 'chrome'] : []),
    '-o', join(out, '%(id)s.%(ext)s'),
    `https://www.youtube.com/watch?v=${id}`,
  ], { encoding: 'utf8', shell: process.platform === 'win32', stdio: ['ignore', 'inherit', 'pipe'], timeout: 180_000 });
  if (r.stderr) process.stderr.write(r.stderr.split('\n').filter((l) => /ERROR|Sign in|429|bot/i.test(l)).join('\n') + '\n');
  if (r.error && (r.error as NodeJS.ErrnoException).code === 'ETIMEDOUT') console.log('took over 3 minutes, skipped (run again later to retry)');
  const got = existsSync(out) && readdirSync(out).some((f) => f.startsWith(`${id}.`));
  if (got) { ok++; console.log('saved'); }
  else { none++; console.log(/Sign in|bot/i.test(r.stderr ?? '') ? 'YouTube wants a sign-in: run again with --cookies' : 'no captions saved for this one'); }
}
console.log(`\nCaptions saved for ${ok} videos${none ? `, none available for ${none}` : ''}. Folder: data/captions`);
console.log('Zip it and attach it in the chat:  Compress-Archive data\\captions captions.zip -Force');
