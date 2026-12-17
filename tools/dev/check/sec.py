import asyncio,sys
from playwright.async_api import async_playwright
SEL=sys.argv[1]; TAG=sys.argv[2]; URL=sys.argv[3] if len(sys.argv)>3 else '/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,vp,m in [('lap',{'width':1908,'height':830},False),('mac',{'width':1440,'height':900},False),('m',{'width':390,'height':844},True)]:
      c=await b.new_context(viewport=vp,is_mobile=m,has_touch=m); pg=await c.new_page()
      await pg.goto('http://127.0.0.1:4321'+URL)
      top=await pg.evaluate(f"document.querySelector('{SEL}').getBoundingClientRect().top+scrollY")
      H=await pg.evaluate(f"document.querySelector('{SEL}').offsetHeight")
      y=top-72;i=0
      while y<top+H-200:
        await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(4000)
        await pg.screenshot(path=f'pw/{TAG}_{n}_{i}.jpg',type='jpeg',quality=72); i+=1; y+=int(vp['height']*0.85)
      print(n,H,i); await c.close()
    await b.close()
asyncio.run(main())
