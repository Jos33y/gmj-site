# Dev tools (Claude's working kit)

Not part of the site and never served: the Dockerfile serves `dist/` only. Kept in the repo so a new
chat can pick them up from the repo zip instead of rebuilding them.

The scripts assume the layout Claude uses in its workspace: the repo at `/home/claude/gmj/repo`,
checks run from `/home/claude/gmj/check` (copy `tools/dev/check/*` there), screenshots in `check/pw/`.

## Patches
- `make_patch.py <repo> <base-ref> <name> "<message>" [out-dir]` builds `<name>.zip` with
  `payload/files/...`, `payload/install-<name>.ps1` and `cleanup-<name>.ps1`, including removed files.
  Tag each delivered commit `delivered/<name>`; make the next patch from the previous tag.
- Joseey installs with: `Expand-Archive .\X.zip -DestinationPath . -Force; .\payload\install-X.ps1;
  npm run build; .\cleanup-X.ps1; Remove-Item .\cleanup-X.ps1; git add -A; git commit -m "..."; git push`

## Checks (Python 3 + Playwright with Chrome)
- `serve.py <dist> <port>`: serves a build the way nginx does (`try_files $uri $uri.html $uri/`).
  Main build on 4321; a build pointed at the mock database on 4324. `up.sh` restarts 4321 if it died.
- `mock.py <port> [ask|said]`: a stand-in Supabase on 4323. Restart it between runs (it keeps state).
  Build against it with `PUBLIC_SUPABASE_URL=http://127.0.0.1:4323 PUBLIC_SUPABASE_ANON_KEY=x npx astro build --outDir ../dist-mock`.
- `run.py "<path>" <out.json>` then `rep.py <out.json>`: axe, console errors, overflow and tap targets at 1366, 360 and 768.
- `links.py <dist>` (broken links and fragments), `static.py <dist>` (JSON-LD, duplicate ids and titles, h1).
- `hidden.py` (no-JS and reduced motion: nothing left hidden), `inter.py` (menu tab order and focus).
- `sec.py <selector> <tag>`: screenshots one section at 1908x830, 1440x900 and 390x844 into `pw/`.

## Media
- `idx.py`: catalogue number to file for the 241 photos in Jos33y/gmj-media (sorted by the second number in the name).
- `stt.py`: faster-whisper (medium, int8, CPU) transcription with word times, for prayer clips and service notes.
- `../fabric/make.py <out.webp>`: the GMJ@15 cloth (our own print in the spirit of the anniversary fabric). Needs Anton as a TTF at /tmp/anton.ttf (convert public/fonts/anton.woff2 with fontTools).
