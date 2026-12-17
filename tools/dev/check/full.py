import asyncio,sys
from playwright.async_api import async_playwright
URL=sys.argv[1]; TAG=sys.argv[2]; W=int(sys.argv[3]) if len(sys.argv)>3 else 1440
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    m=W<500
    c=await b.new_context(viewport={'width':W,'height':900 if not m else 844},is_mobile=m,has_touch=m); pg=await c.new_page()
    await pg.goto('http://127.0.0.1:4321'+URL); await pg.wait_for_timeout(1500)
    h=await pg.evaluate('document.body.scrollHeight')
    for y in range(0,h,600): await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'pw/{TAG}.jpg',type='jpeg',quality=60,full_page=True); print(h)
    await b.close()
asyncio.run(main())
