# install-yt2.ps1  (The Brick Dev Studios, GMJ site)
# yt2: Watch archive
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$pkg = Join-Path $root 'package.json'
if (-not (Test-Path -LiteralPath $pkg) -or -not ((Get-Content -LiteralPath $pkg -Raw) -match '"name":\s*"gmj-site"')) {
  throw 'Run this from the gmj-site repo root (package.json for gmj-site not found).'
}
$src = Join-Path $PSScriptRoot 'files'
$added = @(
  'Dockerfile',
  'data\youtube\videos.json',
  'src\components\watch\Archive.astro',
  'src\components\watch\NextLive.astro',
  'src\components\watch\Player.astro',
  'src\components\watch\WatchIntro.astro',
  'src\content\watch.ts',
  'src\layouts\Base.astro',
  'src\layouts\Page.astro',
  'src\lib\watch\parse.test.ts',
  'src\lib\watch\parse.ts',
  'src\lib\watch\rows.ts',
  'src\pages\watch\[slug].astro',
  'src\pages\watch\index.astro',
  'src\pages\watch\index.json.ts',
  'src\styles\global.css'
) | Where-Object { $_ }
foreach ($rel in $added) {
  $from = Join-Path $src $rel
  $to = Join-Path $root $rel
  New-Item -ItemType Directory -Force -Path (Split-Path $to -Parent) | Out-Null
  Copy-Item -LiteralPath $from -Destination $to -Force
  Write-Host "  + $rel"
}
$removed = @(
  ''
) | Where-Object { $_ }
foreach ($rel in $removed) {
  $p = Join-Path $root $rel
  if (Test-Path -LiteralPath $p) { Remove-Item -LiteralPath $p -Force; Write-Host "  - $rel" }
}

Write-Host "yt2: $($added.Count) file(s) written, $($removed.Count) removed."
