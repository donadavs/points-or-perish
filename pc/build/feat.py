import json,numpy as np
idx=json.load(open('/tmp/scan.json'));raw=np.fromfile('/tmp/scan.bin',dtype=np.float32);sr=22050
off=0;R=[]
for sid,n in idx:
    x=raw[off:off+n];off+=n
    fl=1024;hop=256;f0s=[];en=[]
    for i in range(0,len(x)-fl,hop):
        fr=x[i:i+fl]*np.hanning(fl);e=np.sqrt((fr**2).mean());en.append(e)
        if e<0.02:continue
        ac=np.correlate(fr,fr,'full')[fl-1:];lo,hi=int(sr/400),int(sr/65)
        k=lo+np.argmax(ac[lo:hi]);
        if ac[k]>0.4*ac[0]:f0s.append(sr/k)
    en=np.array(en);voiced=len(f0s)/max(1,(en>=0.02).sum())
    R.append(dict(sid=sid,dur=n/sr,f0=float(np.median(f0s)) if f0s else 0,f0sd=float(np.std(np.log(f0s))) if f0s else 0,rms=float(np.sqrt((x**2).mean())),peak=float(np.abs(x).max()),voiced=voiced))
json.dump(R,open('/tmp/feat.json','w'))
f0=np.array([r['f0'] for r in R]);d=np.array([r['dur'] for r in R])
print('f0 pct',np.percentile(f0,[5,25,50,75,95]));print('dur pct',np.percentile(d,[5,25,50,75,95]))
print('rms pct',np.percentile([r['rms'] for r in R],[5,50,95]));print('voiced',np.percentile([r['voiced'] for r in R],[5,50,95]))
print('hist',np.histogram(f0,bins=[0,80,100,120,140,160,175,190,210,240,300,400])[0])
