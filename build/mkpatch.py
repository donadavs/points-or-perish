import base64,io,json
from PIL import Image,ImageDraw
d='/home/user/photos/out/'
# goldfish.png is made by colorborder.py (ocean frame)
names={'Good Cat':'good','Evil Cat':'evil','Toilet':'toilet','Astronaut':'astro','Frog':'frog','Pigeon':'pigeon','Hamster':'hamster','Goldfish':'goldfish'}
P={}
for n,f in names.items():
    im=Image.open(d+f+'.png').convert('RGBA'); im.thumbnail((240,240),Image.LANCZOS)
    buf=io.BytesIO(); im.save(buf,'WEBP',quality=82,method=6)
    P[n]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
js='''<script id="photo-chars">
/* Real-photo characters (photos supplied by Dave, cut out with a white sticker edge). Drawn as-is: no face on top. */
(function(){const P=%s;
for(const n in P){const c=window.__game.ROSTER.find(x=>x.n===n);if(!c)continue;const img=new Image();img.src=P[n];c.photo=true;if(!c.st)c.st='tilt';
 const H=Math.round(c.h*1.25*({Pigeon:1.5,Astronaut:1.7}[n]||1));
 img.onload=()=>{const a=img.width/img.height,w=Math.min(H*a,110);c.w=Math.round(w);c.h=Math.round(w/a)};
 c.d=function(){if(img.complete&&img.naturalWidth){const w=this.w,h=this.h;window.__game.g.drawImage(img,-w/2,-h/2,w,h)}}}
})();
</script>
'''%json.dumps(P)
open('/home/user/photos/patch.html','w').write(js); print(len(js))
