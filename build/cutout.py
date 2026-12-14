import sys,os
from rembg import remove, new_session
from PIL import Image, ImageFilter, ImageChops, ImageOps
src,dst=sys.argv[1],sys.argv[2]; maxside=int(sys.argv[3]) if len(sys.argv)>3 else 360
s=new_session(os.environ.get('M','isnet-general-use'))
im=Image.open(src).convert('RGB'); im.thumbnail((1200,1200))
if os.environ.get('GAMMA'):
    gm=float(os.environ['GAMMA']); im=im.point(lambda v:int(255*(v/255)**gm))
cut=remove(im,session=s,post_process_mask=True)
if os.environ.get('MIRROR'):
    ax=int(os.environ['MIRROR']); a=cut.getchannel('A'); W,H=a.size
    # mirror the right half of the outline onto the left half around x=ax
    right=a.crop((ax,0,W,H)); fl=ImageOps.mirror(right); m=Image.new('L',(W,H),0); m.paste(fl,(ax-fl.width,0))
    y0=int(os.environ.get('MIRROR_Y','0'));m.paste(0,(0,0,W,y0))
    full=ImageChops.lighter(a,m)
    if os.environ.get('HULL'):
        import numpy as np
        from PIL import ImageDraw
        A=np.array(full);ys,xs=np.nonzero(A[y0:]>128);pts=sorted(set(zip(xs.tolist(),(ys+y0).tolist())))
        def cr(o,a,b):return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
        lo=[];up=[]
        for q in pts:
            while len(lo)>1 and cr(lo[-2],lo[-1],q)<=0:lo.pop()
            lo.append(q)
        for q in reversed(pts):
            while len(up)>1 and cr(up[-2],up[-1],q)<=0:up.pop()
            up.append(q)
        hm=Image.new('L',(W,H),0);ImageDraw.Draw(hm).polygon(lo[:-1]+up[:-1],fill=255);full=ImageChops.lighter(full,hm.filter(ImageFilter.GaussianBlur(1)))
    cut=im.convert('RGBA'); cut.putalpha(full)
if len(sys.argv)>4: cut=cut.crop(tuple(map(int,sys.argv[4].split(','))))
cut=cut.crop(cut.getchannel('A').point(lambda a:255 if a>40 else 0).getbbox())
cut.thumbnail((maxside,maxside),Image.LANCZOS)
if os.environ.get('BORDER','1')=='0':
    cut.save(dst,optimize=True); print(dst,cut.size); sys.exit()
b=max(6,maxside//40); W,H=cut.size
canvas=Image.new('RGBA',(W+2*b,H+2*b),(0,0,0,0)); canvas.paste(cut,(b,b),cut)
a=canvas.getchannel('A').point(lambda v:255 if v>60 else 0).filter(ImageFilter.MaxFilter(2*b+1)).filter(ImageFilter.GaussianBlur(1))
bc=tuple(int(os.environ.get('BORDER_COLOR','ffffff')[i:i+2],16) for i in (0,2,4));sticker=Image.new('RGBA',canvas.size,bc+(0,)); sticker.putalpha(a)
o=a.filter(ImageFilter.MaxFilter(3)); out=Image.new('RGBA',canvas.size,(40,40,40,0)); out.putalpha(o.point(lambda v:int(v*.5)))
out.alpha_composite(sticker); out.alpha_composite(canvas); out.save(dst,optimize=True)
print(dst,out.size)
