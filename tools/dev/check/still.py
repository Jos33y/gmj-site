import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,vp,m in [('jo',{'width':1272,'height':554},False),('m',{'width':390,'height':844},True)]:
     for mode in ['rm','nojs']:
      c=await b.new_context(viewport=vp,is_mobile=m,has_touch=m,reduced_motion='reduce' if mode=='rm' else 'no-preference',java_script_enabled=mode!='nojs'); pg=await c.new_page()
      await pg.goto('http://127.0.0.1:4321/about'); await pg.wait_for_timeout(1500)
      el=await pg.query_selector('[data-ao]'); await el.screenshot(path=f'pw/still_{n}_{mode}.jpg',type='jpeg',quality=60)
      await c.close()
    await b.close()
asyncio.run(main())
