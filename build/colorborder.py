# Recolour a sticker's border: replace the white edge with a gradient.
import sys,math,colorsys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
mode=sys.argv[1]
def grad(W,H):
    y,x=np.mgrid[0:H,0:W].astype(float)
    if mode=='rainbow':
        h=(np.arctan2(y-H/2,x-W/2)/(2*math.pi))%1.0
        rgb=np.vectorize(lambda v:0)(h)  # placeholder
        out=np.zeros((H,W,3))
        for i,(r,g,b) in enumerate([colorsys.hsv_to_rgb(k/360,0.9,1) for k in range(360)]):
            m=(h*360).astype(int)==i; out[m]=[r*255,g*255,b*255]
        return out
    t=((x/W)+(y/H))/2  # diagonal 0..1: aqua -> blue -> violet
    stops=[(0,(0,229,255)),(0.5,(30,90,255)),(1,(150,60,230))]
    out=np.zeros((H,W,3))
    for (t0,c0),(t1,c1) in zip(stops,stops[1:]):
        m=(t>=t0)&(t<=t1);f=((t-t0)/(t1-t0))[m][:,None]
        out[m]=np.array(c0)*(1-f)+np.array(c1)*f
    return out
if mode=='rainbow':
    # rebuild toilet sticker from the plain cut-out
    cut=Image.open(sys.argv[2]).convert('RGBA');b=8;W,H=cut.size
    canvas=Image.new('RGBA',(W+2*b,H+2*b),(0,0,0,0));canvas.paste(cut,(b,b),cut)
    a=canvas.getchannel('A').point(lambda v:255 if v>60 else 0).filter(ImageFilter.MaxFilter(2*b+1)).filter(ImageFilter.GaussianBlur(1))
else:
    src=Image.open(sys.argv[2]).convert('RGB');src.thumbnail((300,300),Image.LANCZOS);b=9
    W,H=src.width+2*b,src.height+2*b;a=Image.new('L',(W,H),0);ImageDraw.Draw(a).rounded_rectangle((0,0,W-1,H-1),14,fill=255)
    canvas=Image.new('RGBA',(W,H),(0,0,0,0));canvas.paste(src,(b,b))
g=Image.fromarray(grad(*a.size).astype('uint8'),'RGB').convert('RGBA');g.putalpha(a)
g.alpha_composite(canvas);g.save(sys.argv[3]);print(sys.argv[3],g.size)
