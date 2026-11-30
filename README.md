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
