import sys, os, re, collections
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote
root = sys.argv[1]
pages = {}
class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.ids=set(); s.refs=[]
    def handle_starttag(s, tag, a):
        a=dict(a)
        if 'id' in a: s.ids.add(a['id'])
        if tag=='a' and 'name' in a: s.ids.add(a['name'])
        for k in ('href','src','poster','data-src'):
            if a.get(k) is not None and not (tag=='link' and a.get('rel') in ('preconnect','dns-prefetch')):
                s.refs.append((tag,k,a[k]))
        for k in ('srcset','imagesrcset'):
            if a.get(k):
                for part in a[k].split(','):
                    u=part.strip().split(' ')[0]
                    if u: s.refs.append((tag,k,u))
        if tag=='meta' and a.get('property') in ('og:image','og:url') : s.refs.append((tag,a['property'],a.get('content','')))
for dp,_,fs in os.walk(root):
    for f in fs:
        if f.endswith('.html'):
            p=os.path.join(dp,f); x=P(); x.feed(open(p,encoding='utf8').read()); pages[p]=x
def resolve(path):
    path=unquote(path)
    fp=os.path.join(root,path.lstrip('/'))
    for c in (fp, fp+'.html', os.path.join(fp,'index.html')):
        if os.path.isfile(c): return c
    return None
broken=collections.defaultdict(set); badfrag=collections.defaultdict(set); ext=collections.Counter(); empty=collections.defaultdict(set)
site='https://goodmorningjesusministry.org'
for p,x in pages.items():
    rel='/'+os.path.relpath(p,root)
    for tag,k,u in x.refs:
        u=u.strip()
        if u=='' or u=='#': empty[(tag,k,u)].add(rel); continue
        if u.startswith(site): u=u[len(site):] or '/'
        if re.match(r'^(mailto|tel|data|javascript|sms|whatsapp):',u): continue
        pu=urlparse(u)
        if pu.scheme in('http','https'): ext[pu.netloc]+=1; continue
        if not u.startswith('/') and not u.startswith('#'):
            base=os.path.dirname(rel); u=os.path.normpath(os.path.join(base,u))
        path=pu.path if u.startswith('/') or not u.startswith('#') else ''
        path=urlparse(u).path
        target=p if path=='' else resolve(path)
        if path and not target: broken[urlparse(u).path].add(rel); continue
        frag=urlparse(u).fragment
        if frag and target and target.endswith('.html') and frag not in pages[target].ids and not frag.startswith(':~:'):
            badfrag[u].add(rel)
print('pages',len(pages))
print('BROKEN',len(broken))
for k,v in sorted(broken.items()): print(' ',k,'<-',len(v),sorted(v)[:3])
print('BADFRAG',len(badfrag))
for k,v in sorted(badfrag.items()): print(' ',k,'<-',len(v),sorted(v)[:3])
print('EMPTY',dict((k,len(v)) for k,v in empty.items()))
print('EXT',ext.most_common(40))
