"""Whole-section screenshot at several screens. usage: secshot.py <path> <selector> <tag> name:w:h[:m] ..."""
import asyncio, sys
from playwright.async_api import async_playwright
URL, SEL, TAG = sys.argv[1:4]
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for spec in sys.argv[4:]:
      n, w, h, *m = spec.split(':'); mob = bool(m)
      c = await b.new_context(viewport={'width': int(w), 'height': int(h)}, is_mobile=mob, has_touch=mob); pg = await c.new_page()
      await pg.goto('http://127.0.0.1:4321' + URL, wait_until='networkidle')
      if m and m[0] == 'big': await pg.add_style_tag(content='html{font-size:130% !important}')
      el = await pg.query_selector(SEL); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(300)
      await pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')"); await pg.wait_for_timeout(1500)
      await pg.add_style_tag(content='header.site, .site-header, body > header {position:absolute !important}')
      await el.screenshot(path=f'pw/{TAG}_{n}.jpg', type='jpeg', quality=70)
      await c.close()
    await b.close()
asyncio.run(main())
