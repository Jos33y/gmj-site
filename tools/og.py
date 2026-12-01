"""Capture the social preview images and app icons. Run with the preview server going:
  npx astro build && npx astro preview --port 4321   (in another terminal)
  python3 tools/og.py
Writes public/og/default.jpg and public/og/2026.jpg (JPEG, under 300 KB for WhatsApp) and public/icons/*.png. Commit them."""
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4321'
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for name in ['default', '2026']:
        pg.goto(f'{BASE}/design/og/{name}'); pg.wait_for_timeout(1200)
        pg.locator('[data-og]').screenshot(path=f'public/og/{name}.png')
    for size, file in [(180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png')]:
        pg.set_viewport_size({'width': size, 'height': size})
        pg.set_content(f'<body style="margin:0;background:#08102C;display:grid;place-items:center;width:{size}px;height:{size}px"><img src="{BASE}/mark.svg" style="width:{int(size*0.78)}px;height:{int(size*0.78)}px"></body>')
        pg.wait_for_timeout(400)
        pg.screenshot(path=f'public/icons/{file}')
    b.close()
from PIL import Image
import os
for name in ['default', '2026']:
    Image.open(f'public/og/{name}.png').convert('RGB').save(f'public/og/{name}.jpg', quality=86, optimize=True, progressive=True)
    os.remove(f'public/og/{name}.png')
print('written')
