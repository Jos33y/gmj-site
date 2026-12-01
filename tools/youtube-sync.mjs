// Downloads the channel's full video list into data/youtube/videos.json.
// Runs on your machine and on Coolify (the key lives in .env / Coolify environment, never in the repo).
//
//   npm run sync:youtube
//
// Needs YOUTUBE_API_KEY. Optional: YOUTUBE_HANDLE (default @goodmorningjesusministry).
// Quota: about 2 units per 50 videos, so a full sync of ~1,100 videos costs ~45 of the 10,000 daily units.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

function loadEnv(file = '.env') {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
loadEnv();

const KEY = process.env.YOUTUBE_API_KEY;
const HANDLE = process.env.YOUTUBE_HANDLE || '@goodmorningjesusministry';
const BASE = process.env.YOUTUBE_API_BASE || 'https://www.googleapis.com/youtube/v3';
const OUT = 'data/youtube/videos.json';

if (!KEY) {
  console.error('YOUTUBE_API_KEY is missing. Add it to .env (see .env.example).');
  process.exit(1);
}

async function api(path, params) {
  const url = `${BASE}/${path}?${new URLSearchParams({ ...params, key: KEY })}`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url);
    if (res.ok) return res.json();
    const body = await res.text();
    if (attempt < 3 && res.status >= 500) { await new Promise((r) => setTimeout(r, 1000 * attempt)); continue; }
    throw new Error(`YouTube API ${res.status} on ${path}: ${body.slice(0, 300)}`);
  }
}

const ch = await api('channels', { part: 'snippet,contentDetails,statistics', forHandle: HANDLE });
const channel = ch.items?.[0];
if (!channel) throw new Error(`No channel found for ${HANDLE}`);
const uploads = channel.contentDetails.relatedPlaylists.uploads;
console.log(`${channel.snippet.title}: ${channel.statistics.videoCount} videos`);

const ids = [];
let pageToken;
do {
  const page = await api('playlistItems', { part: 'contentDetails', playlistId: uploads, maxResults: '50', ...(pageToken ? { pageToken } : {}) });
  for (const it of page.items ?? []) ids.push(it.contentDetails.videoId);
  pageToken = page.nextPageToken;
  process.stdout.write(`\rlisted ${ids.length}`);
} while (pageToken);
console.log('');

const videos = [];
for (let i = 0; i < ids.length; i += 50) {
  const batch = await api('videos', { part: 'snippet,contentDetails,liveStreamingDetails,statistics', id: ids.slice(i, i + 50).join(','), maxResults: '50' });
  for (const v of batch.items ?? []) {
    const t = v.snippet.thumbnails ?? {};
    videos.push({
      id: v.id,
      title: v.snippet.title,
      description: (v.snippet.description ?? '').slice(0, 4000),
      publishedAt: v.snippet.publishedAt,
      live: v.snippet.liveBroadcastContent, // none | live | upcoming
      scheduledStart: v.liveStreamingDetails?.scheduledStartTime ?? null,
      actualStart: v.liveStreamingDetails?.actualStartTime ?? null,
      actualEnd: v.liveStreamingDetails?.actualEndTime ?? null,
      duration: v.contentDetails?.duration ?? null,
      views: Number(v.statistics?.viewCount ?? 0),
      thumb: (t.maxres ?? t.standard ?? t.high ?? t.medium ?? t.default)?.url ?? null,
    });
  }
  process.stdout.write(`\rdetails ${videos.length}/${ids.length}`);
}
console.log('');

videos.sort((a, b) => (b.actualStart ?? b.publishedAt).localeCompare(a.actualStart ?? a.publishedAt));
mkdirSync('data/youtube', { recursive: true });
writeFileSync(OUT, JSON.stringify({
  channel: { id: channel.id, title: channel.snippet.title, handle: HANDLE, subscribers: Number(channel.statistics.subscriberCount ?? 0), videoCount: Number(channel.statistics.videoCount ?? 0) },
  syncedAt: new Date().toISOString(),
  videos,
}, null, 1));
console.log(`Wrote ${videos.length} videos to ${OUT}`);
