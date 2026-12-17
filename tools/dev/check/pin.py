import asyncio,sys
from playwright.async_api import async_playwright
# pin.py <path> <tag> : screenshots of a pinned scene at several scroll steps, at Joseey's real
# viewport (1272x554 CSS, 150% scaling), 1440x900 and a phone.
URL=sys.argv[1]; TAG=sys.argv[2]; STEPS=[float(x) for x in (sys.argv[3] if len(sys.argv)>3 else '0,0.2,0.4,0.55,0.7,0.85,1').split(',')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,vp,m,dpr in [('jo',{'width':1272,'height':554},False,1.5),('mac',{'width':1440,'height':900},False,1),('m',{'width':390,'height':844},True,2)]:
      c=await b.new_context(viewport=vp,is_mobile=m,has_touch=m,device_scale_factor=dpr); pg=await c.new_page()
      await pg.goto('http://127.0.0.1:4321'+URL); await pg.wait_for_timeout(1200)
      run=await pg.evaluate("(()=>{const s=document.querySelector('[data-ao]');return s.offsetHeight-document.querySelector('[data-f1]').offsetHeight})()")
      for i,t in enumerate(STEPS):
        await pg.evaluate(f'scrollTo(0,{int(run*t)})'); await pg.wait_for_timeout(350)
        await pg.screenshot(path=f'pw/{TAG}_{n}_{i}.jpg',type='jpeg',quality=70,scale='css')
      print(n,run); await c.close()
    await b.close()
asyncio.run(main())
