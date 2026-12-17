import asyncio, sys
from playwright.async_api import async_playwright
B=sys.argv[1]
FOCUS='''()=>{const e=document.activeElement; if(!e||e===document.body) return 'BODY'; const s=getComputedStyle(e); const b=e.getBoundingClientRect();
 const vis = (s.outlineStyle!=='none' && parseFloat(s.outlineWidth)>0) || s.boxShadow!=='none' || s.textDecorationLine.includes('underline');
 return (vis?'ok ':'NOFOCUS ')+e.tagName+'.'+[...e.classList].join('.')+' "'+(e.textContent||e.getAttribute('aria-label')||e.name||'').trim().slice(0,25)+'" y'+Math.round(b.top)+(b.bottom<0||b.top>innerHeight?' OFFSCREEN':'')}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    # mobile menu
    ctx=await b.new_context(viewport={'width':360,'height':760},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=await ctx.new_page(); await pg.goto(B+'/about')
    await pg.click('[data-menu]'); await pg.wait_for_timeout(300)
    await pg.screenshot(path='shots/menu-open.png')
    seq=[]
    for i in range(14):
      await pg.keyboard.press('Tab'); seq.append(await pg.evaluate(FOCUS))
    print('MENU TAB:',*seq,sep='\n  ')
    await pg.keyboard.press('Escape'); print('after esc expanded=',await pg.get_attribute('[data-menu]','aria-expanded'), 'focus', await pg.evaluate(FOCUS))
    await ctx.close()
    # focus visibility desktop
    for u in ['/','/programmes','/watch','/pray','/testimonies','/visit','/give','/building','/2026','/covenant-of-his-mercy','/anniversary','/blog','/about']:
      ctx=await b.new_context(viewport={'width':1366,'height':860}); pg=await ctx.new_page(); await pg.goto(B+u); await pg.wait_for_timeout(400)
      bad=set(); n=0
      for i in range(60):
        await pg.keyboard.press('Tab'); r=await pg.evaluate(FOCUS); n+=1
        if not r.startswith('ok'): bad.add(r)
      print('FOCUS',u,len(bad),sorted(bad)[:8])
      await ctx.close()
    await b.close()
asyncio.run(main())
