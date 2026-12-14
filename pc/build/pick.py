import json
R=json.load(open('/tmp/feat.json'))
ok=[r for r in R if 3.6<=r['dur']<=4.5 and r['voiced']>0.82 and 0.09<=r['rms']<=0.14]
out=[]
for g,lo,hi in (('f',180,400),('m',60,148)):
    c=sorted([r for r in ok if lo<=r['f0']<=hi],key=lambda r:-r['f0sd'])[:130]
    c.sort(key=lambda r:r['f0']);n=60;step=len(c)/n
    sel=[c[int(i*step)] for i in range(n)]
    print(g,len([r for r in ok if lo<=r['f0']<=hi]),'f0 range',round(sel[0]['f0']),round(sel[-1]['f0']))
    out+= [dict(sid=r['sid'],g=g,f0=round(r['f0'])) for r in sel]
json.dump(out,open('/tmp/voices.json','w'));print(len(out))
