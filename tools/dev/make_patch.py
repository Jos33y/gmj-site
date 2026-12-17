#!/usr/bin/env python3
"""make_patch.py <repo> <base-ref> <name> "<message>" [out-dir]
Builds <name>.zip: payload/files/... (changed and added files), payload/install-<name>.ps1, cleanup-<name>.ps1."""
import sys, subprocess, zipfile, os
repo, base, name, msg = sys.argv[1:5]; out = sys.argv[5] if len(sys.argv) > 5 else '.'
git = lambda *a: subprocess.check_output(['git', '-C', repo, *a], text=True)
rows = [l.split('\t') for l in git('diff', '--name-status', '--no-renames', base, 'HEAD').splitlines() if l]
changed = [r[1] for r in rows if r[0][0] in 'AM']; removed = [r[1] for r in rows if r[0][0] == 'D']
q = lambda p: "'" + p.replace("'", "''") + "'"
install = [f'# Patch {name}: {msg}', '$ErrorActionPreference = "Stop"', '$root = (Get-Location).Path',
  'if (-not (Test-Path (Join-Path $root "package.json"))) { throw "Run this from the repo root." }',
  '$src = Join-Path $root "payload\\files"']
for p in changed:
    w = p.replace('/', '\\')
    install += [f'$d = Join-Path $root {q(w)}', 'New-Item -ItemType Directory -Force -Path (Split-Path $d) | Out-Null',
                f'Copy-Item -LiteralPath (Join-Path $src {q(w)}) -Destination $d -Force']
for p in removed:
    w = p.replace('/', '\\')
    install.append(f'$d = Join-Path $root {q(w)}; if (Test-Path -LiteralPath $d) {{ Remove-Item -LiteralPath $d -Force }}')
install.append(f'Write-Host "Patch {name}: {len(changed)} file(s) written, {len(removed)} removed." -ForegroundColor Green')
cleanup = ['$root = (Get-Location).Path', 'Remove-Item -Recurse -Force (Join-Path $root "payload") -ErrorAction SilentlyContinue',
  f'Remove-Item -Force (Join-Path $root "{name}.zip") -ErrorAction SilentlyContinue', f'Write-Host "Patch {name} cleaned up."']
os.makedirs(out, exist_ok=True); zp = os.path.join(out, f'{name}.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in changed:
        z.writestr(f'payload/files/{p}', subprocess.check_output(['git', '-C', repo, 'show', f'HEAD:{p}']))
    z.writestr(f'payload/install-{name}.ps1', '\r\n'.join(install) + '\r\n')
    z.writestr(f'cleanup-{name}.ps1', '\r\n'.join(cleanup) + '\r\n')
print(zp); print('changed:', *changed, sep='\n  '); print('removed:', *removed or ['(none)'], sep='\n  ')
