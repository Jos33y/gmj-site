# A stand-in for the Supabase functions the homepage calls, to look at every state of the altar.
import http.server, json, sys
STATE={'today': sys.argv[2]=='said', 'mornings': 1}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def cors(s):
        s.send_header('Access-Control-Allow-Origin','*'); s.send_header('Access-Control-Allow-Headers','*'); s.send_header('Access-Control-Allow-Methods','POST, OPTIONS')
    def do_OPTIONS(s): s.send_response(204); s.cors(); s.end_headers()
    def do_POST(s):
        fn=s.path.rsplit('/',1)[-1]; n=int(s.headers.get('content-length',0)); s.rfile.read(n)
        out={'my_mornings':[{'mornings':STATE['mornings'],'today':STATE['today']}],
             'good_morning':[{'mornings':1,'altar':1}],
             'morning_altar':[{'tz':'Africa/Lagos','n':1}],
             'prayer_point':[],'prayer_wall':[],'testimonies':[],'brick_wall':[]}.get(fn,[])
        if fn=='good_morning': STATE['today']=True
        b=json.dumps(out).encode(); s.send_response(200); s.cors(); s.send_header('Content-Type','application/json'); s.end_headers(); s.wfile.write(b)
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
