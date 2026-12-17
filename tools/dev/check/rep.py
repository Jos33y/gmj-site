import json,sys
R=json.load(open(sys.argv[1]))
for r in R:
    o=r['over']; line=[]
    if r['errs']: line.append('ERRS '+str(r['errs'][:4]))
    if r['fails']: line.append('FAILS '+str(r['fails'][:4]))
    if o['sw']>o['W']+1 or o['els']: line.append(f"OVER sw{o['sw']}/W{o['W']} {o['els'][:4]}")
    if r.get('tiny'): line.append('TINY '+str(r['tiny'][:6]))
    for a in r.get('axe',[]):
        if a['id']=='label-content-name-mismatch' and '.brand' in a['t'][0]: continue
        line.append(f"AXE {a['impact']} {a['id']} x{a['n']}: {a['t'][:3]}")
    if line: print('==',r['url'],r['vp'],'ext',r['extfails']); print('\n'.join('  '+l for l in line))
