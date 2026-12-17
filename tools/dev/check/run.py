import json, sys, asyncio
from playwright.async_api import async_playwright
BASE='http://127.0.0.1:4321'
urls=sys.argv[1].split(',')
out=sys.argv[2]
shots=len(sys.argv)>3
AXE=open('node_modules/axe-core/axe.min.js').read()
OVER='''() => { const W=document.documentElement.clientWidth; const r=[];
 for (const e of document.querySelectorAll('body *')) { const b=e.getBoundingClientRect(); if(b.width===0) continue;
   const cs=getComputedStyle(e); if(cs.position==='fixed'&&cs.visibility==='hidden') continue;
   if (b.right>W+1 || b.left< -1) { let p=e.parentElement, clipped=false; while(p&&p!==document.body){const s=getComputedStyle(p); if(/(hidden|clip|auto|scroll)/.test(s.overflowX)){clipped=true;break} p=p.parentElement}
     if(!clipped) r.push((e.tagName+'.'+[...e.classList].join('.')).slice(0,80)+' L'+Math.round(b.left)+' R'+Math.round(b.right)); } }
 return {sw:document.scrollingElement.scrollWidth, W, els:r.slice(0,8)} }'''
async def check(b, url, vp, name):
    ctx=await b.new_context(viewport=vp['v'], device_scale_factor=vp.get('dpr',1), is_mobile=vp.get('m',False), has_touch=vp.get('m',False), reduced_motion=vp.get('rm','no-preference'))
    pg=await ctx.new_page(); errs=[]; fails=[]
    pg.on('console', lambda m: errs.append(('console.'+m.type, m.text[:300])) if m.type in('error','warning') else None)
    pg.on('pageerror', lambda e: errs.append(('pageerror', str(e)[:300])))
    pg.on('requestfailed', lambda r: fails.append((r.url[:150], r.failure)))
    pg.on('response', lambda r: fails.append((r.url[:150], r.status)) if r.status>=400 else None)
    try:
        await pg.goto(BASE+url, wait_until='load', timeout=45000)
    except Exception as e: errs.append(('goto',str(e)[:200]))
    await pg.evaluate('async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}')
    await pg.wait_for_timeout(3000)
    res={'url':url,'vp':name,'errs':errs,'fails':[f for f in fails if '127.0.0.1' in f[0]],'extfails':len([f for f in fails if '127.0.0.1' not in f[0]])}
    res['over']=await pg.evaluate(OVER)
    if name=='mobile':
        # small tap targets
        res['tiny']=await pg.evaluate('''()=>[...document.querySelectorAll('a,button,input,select,textarea,[role=button]')].filter(e=>{const b=e.getBoundingClientRect();const s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility!=='hidden'&&(b.height<24||b.width<24)&&!e.closest('p,li')}).map(e=>(e.tagName+'.'+[...e.classList].join('.')+' '+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))).slice(0,10)''')
        if shots: await pg.screenshot(path=f'shots/{url.strip("/").replace("/","_").replace("?","_") or "home"}.png', full_page=True)
    if name=='desktop' or name=='mobile':
        await pg.add_script_tag(content=AXE)
        ax=await pg.evaluate('async()=>{const r=await axe.run(document,{resultTypes:["violations"]});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help,t:v.nodes.slice(0,4).map(n=>n.target.join(" ")+" :: "+(n.failureSummary||"").split("\\n").slice(1,2).join(" ").slice(0,160))}))}')
        res['axe']=ax
    await ctx.close(); return res
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        VPS=[('desktop',{'v':{'width':1366,'height':860}}),('mobile',{'v':{'width':360,'height':760},'dpr':2,'m':True}),('tablet',{'v':{'width':768,'height':1024},'m':True})]
        R=[]
        for u in urls:
            for n,v in VPS:
                R.append(await check(b,u,v,n)); print(u,n,flush=True)
        json.dump(R,open(out,'w'),indent=1)
        await b.close()
asyncio.run(main())
