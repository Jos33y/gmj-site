import asyncio, sys
from playwright.async_api import async_playwright
B='http://127.0.0.1:4321'
U=sys.argv[1:] or ['/']
JS='''()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const t=n.textContent.trim(); if(t.length<3) continue; const e=n.parentElement; if(e.closest('[hidden],script,style,noscript,template,.visually-hidden,svg,[aria-hidden=true]')) continue;
  let x=e,op=1,vis=true; while(x){const s=getComputedStyle(x); op*=parseFloat(s.opacity); if(s.visibility==='hidden'||s.display==='none') vis=false; x=x.parentElement}
  if(vis && op<0.2) out.push(e.tagName+'.'+[...e.classList].join('.')+' op'+op.toFixed(2)+' "'+t.slice(0,40)+'"')}
 return [...new Set(out)].slice(0,8)}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for mode in ['reduce','nojs']:
      ctx=await b.new_context(viewport={'width':390,'height':800},reduced_motion='reduce' if mode=='reduce' else 'no-preference', java_script_enabled=(mode!='nojs'))
      for u in U:
        pg=await ctx.new_page(); await pg.goto(B+u); await pg.wait_for_timeout(1500)
        r=await pg.evaluate(JS)
        if r: print(mode,u,r)
        if mode=='nojs' and u=='/': await pg.screenshot(path='shots/nojs-home.png',full_page=False)
        await pg.close()
      await ctx.close()
    await b.close()
asyncio.run(main())
