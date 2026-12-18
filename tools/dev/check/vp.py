"""One section across real-world screens: CSS viewport after OS scaling and browser bars, from an old
netbook to a 1440p monitor, tablets both ways and phones (the last at 130% text).
usage: vp.py <path> <section-selector> <tag>  -> pw/<tag>_<screen>.jpg each, and a fit report:
  sec = section height (SEC-FITS when it fits the screen), part = tallest '.cal' or first child that must
  sit under the menu bar, sw = page width (must equal the screen), clip = clipped text."""
import asyncio, sys
from playwright.async_api import async_playwright
URL, SEL, TAG = sys.argv[1], sys.argv[2], sys.argv[3]
V = [  # name, w, h, mobile
 ('netbook-1024x600', 1024, 500, False),   # old Acer Aspire One class
 ('acer-1366x768', 1366, 657, False),       # most budget 14-15.6in notebooks
 ('15in-1080p-150', 1280, 585, False),      # 1920x1080 at 150%
 ('joseey-1272x554', 1272, 554, False),
 ('13in-1280x800', 1280, 689, False),
 ('14in-1080p-125', 1536, 730, False),      # 1920x1080 at 125%
 ('mba13-1440x900', 1440, 789, False),
 ('mbp14-1512x982', 1512, 860, False),
 ('monitor-1080p', 1920, 960, False),
 ('monitor-1440p', 2560, 1300, False),
 ('ipad-land-1180', 1180, 760, True),
 ('ipadmini-land-1024', 1024, 700, True),
 ('ipad-port-820', 820, 1110, True),
 ('tab-port-800', 800, 1200, True),
 ('phone-390', 390, 760, True),
 ('phone-360-130', 360, 680, True),
]
JS = '''()=>{const s=document.querySelector(SEL),R=e=>e.getBoundingClientRect();
const hd=document.querySelector('header').getBoundingClientRect().height;
const cal=R(s.querySelector('.cal')||s.firstElementChild);
const clip=[...s.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible').length;
return {vh:innerHeight,hd:Math.round(hd),sec:Math.round(R(s).height),cal:Math.round(cal.height),calW:Math.round(cal.width),sw:document.documentElement.scrollWidth,clip}}'''
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for n, w, h, mob in V:
      c = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob)
      pg = await c.new_page()
      await pg.goto('http://127.0.0.1:4321'+URL, wait_until='networkidle')
      if n.endswith('130'): await pg.add_style_tag(content='html{font-size:130% !important}')
      y = await pg.evaluate(f"document.querySelector('{SEL}').getBoundingClientRect().top+scrollY")
      await pg.evaluate(f'scrollTo(0,{y}-150)'); await pg.wait_for_timeout(250); await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(700)
      r = await pg.evaluate(JS.replace('SEL', repr(SEL)))
      avail = r['vh'] - r['hd']
      fit = 'SEC-FITS' if r['sec'] <= r['vh'] else f"sec+{r['sec']-r['vh']}"
      cfit = 'cal-ok' if r['cal'] <= avail else f"cal+{r['cal']-avail}"
      print(f"{n:20} vh{r['vh']:5} sec{r['sec']:5} {fit:10} cal{r['cal']:4} w{r['calW']:4} {cfit:9} sw{r['sw']} clip{r['clip']}")
      await pg.screenshot(path=f'pw/{TAG}_{n}.jpg', type='jpeg', quality=60)
      await c.close()
    await b.close()
asyncio.run(main())
