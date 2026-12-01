# cleanup-yt2.ps1  removes the patch payload so it is not committed
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
foreach ($p in @('payload', 'yt2.zip')) {
  $full = Join-Path $root $p
  if (Test-Path -LiteralPath $full) { Remove-Item -LiteralPath $full -Recurse -Force; Write-Host "  removed $p" }
}
