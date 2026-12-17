import http.server, os, sys
root=sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=root,**k)
    def log_message(s,*a): pass
    def send_head(s):
        p=s.path.split('?')[0].split('#')[0]
        fp=os.path.join(root,p.lstrip('/'))
        if os.path.exists(fp+".html") and not p.endswith("/"):
            s.path=p+'.html'+(('?'+s.path.split('?',1)[1]) if '?' in s.path else '')
        elif not os.path.exists(fp) and not os.path.isdir(fp):
            s.path='/404.html'
        return super().send_head()
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),H).serve_forever()
