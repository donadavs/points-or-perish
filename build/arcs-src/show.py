import json,sys
o=json.load(open(sys.argv[1]));f=sys.argv[2] if len(sys.argv)>2 else ''
for x in o['out']:
    tag=f"S{x.get('num')}E{x.get('ep')} t{x.get('tone')}{'k' if x.get('known') else ''}"
    if f and not tag.startswith(f): continue
    if x['kind']=='scene': print(f"[{tag}] <{x.get('id')}> {x.get('bg')}"+(' TRIP' if x.get('trip') else '')); [print('    '+l) for l in x['lines']]
    elif x['kind']=='go': print(f"[{tag}] -> {x['s']}")
    elif x['kind']=='event': print(f"[{tag}] EVENT {x['id']} {x['who']} dead={x['d']} teams={x['teams']} box={x['box']} deadlist={x['dead']}")
    elif x['kind']=='quip': print('   QUIP',x['t'])
    else: print(f"[{tag}] {x['kind']}",{k:v for k,v in x.items() if k in('ids','left','c')})
