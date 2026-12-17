import os,re,json,collections,sys
root=sys.argv[1]; titles=collections.defaultdict(list); bad=[]
for dp,_,fs in os.walk(root):
  for f in fs:
    if not f.endswith('.html'): continue
    p=os.path.join(dp,f); h=open(p,encoding='utf8').read(); rel=p[len(root):]
    for m in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>',h,re.S):
      try: json.loads(m)
      except Exception as e: bad.append(('ldjson',rel,str(e)[:80]))
    ids=re.findall(r'\sid="([^"]+)"',h); d=[k for k,v in collections.Counter(ids).items() if v>1]
    if d: bad.append(('dupid',rel,d[:5]))
    t=re.search(r'<title>(.*?)</title>',h); titles[t.group(1) if t else None].append(rel)
    if not re.search(r'<h1[\s>]',h): bad.append(('noh1',rel))
    if len(re.findall(r'<h1[\s>]',h))>1: bad.append(('multih1',rel))
    if 'â€' in h or '�' in h: bad.append(('mojibake',rel))
    if '—' in re.sub(r'<script.*?</script>|<style.*?</style>','',h,flags=re.S): bad.append(('emdash',rel))
    imgs=re.findall(r'<img\b[^>]*>',h)
    for i in imgs:
      if 'alt=' not in i: bad.append(('noalt',rel,i[:80]))
c=collections.Counter(b[0] for b in bad); print(c)
for k in c:
  print(k,[b[1:] for b in bad if b[0]==k][:5])
dup={k:v for k,v in titles.items() if len(v)>1}; print('duptitles',len(dup)); 
for k,v in list(dup.items())[:10]: print(' ',k,len(v),v[:3])
