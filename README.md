# Good Morning Jesus Global Prayer Ministries: website

Mountain in the City, Abule Egba, Lagos. Built by The Brick Dev Studios.

## Run locally
    npm install
    npm run dev

## Build
    npm run build      # type check, then static build to dist/

## Deploy
Coolify builds the Dockerfile (static build served by nginx). Set `SITE_URL` as a build argument for preview domains. Cloudflare sits in front.

## Where things live
- `src/config/site.ts`: ministry facts (name, positioning, address, helplines, channels). No ministry details as literals in components.
- `src/styles/`: design tokens.

## Brand files
- `public/brand/seal.svg` and `seal-navy.svg`: faithful vector redraw of the ministry seal, lettering as outlines.
- `tools/seal.py` regenerates them: `python3 tools/seal.py <anton-latin-400-normal.woff2> public/brand/seal.svg [--backdrop]` (needs `pip install fonttools brotli`; the Anton font is in `@fontsource/anton`).
- `src/components/brand/Mark.astro`: small mark drawn from the seal, for favicon, navigation and avatars.

## Schedule
- Rules and seasons: `src/content/schedule.ts` (times are Lagos time). Open questions are marked CONFIRM.
- Themes: export the Drive sheet "GMJ 2026 Programme Data" as CSV to `data/programmes-2026.csv`, then `python3 tools/programmes_to_json.py data/programmes-2026.csv src/content/programmes.json`.
- Engine: `src/lib/schedule/engine.ts` (occurrences and Next Up). Tests: `npm test`.

## Homepage hero (Next Up)
- `src/components/home/NextUpHero.astro` and `HeroStage.astro`; live logic in `src/scripts/nextup.ts`.
- Preview any moment with `?at=YYYY-MM-DDTHH:MM` (Lagos time), for example `/?at=2026-12-18T21:30` for the Friday vigil.
