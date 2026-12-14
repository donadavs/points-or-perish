import sys,os
from PIL import Image, ImageDraw
src=Image.open(sys.argv[1]).convert('RGBA'); res=sys.argv[2]
bg=src.getpixel((4,4)); print('bg',bg)
sizes={'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}
for d,s in sizes.items():
    p=f'{res}/mipmap-{d}'
    src.resize((s,s),Image.LANCZOS).save(f'{p}/ic_launcher.png')
    m=Image.new('L',(s*4,s*4),0); ImageDraw.Draw(m).ellipse((0,0,s*4-1,s*4-1),fill=255); m=m.resize((s,s),Image.LANCZOS)
    r=src.resize((s,s),Image.LANCZOS); r.putalpha(m); r.save(f'{p}/ic_launcher_round.png')
    f=int(s*108/48); inner=int(f*0.78)
    c=Image.new('RGBA',(f,f),bg); c.paste(src.resize((inner,inner),Image.LANCZOS),((f-inner)//2,(f-inner)//2)); c.save(f'{p}/ic_launcher_foreground.png')
open(f'{res}/values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#%02X%02X%02X</color>\n</resources>\n'%bg[:3])
# splash screens: dark bg with centered icon
for d in os.listdir(res):
    if d.startswith('drawable'):
        sp=f'{res}/{d}/splash.png'
        if os.path.exists(sp):
            w,h=Image.open(sp).size; c=Image.new('RGB',(w,h),(17,17,17)); s=int(min(w,h)*0.4)
            c.paste(src.resize((s,s),Image.LANCZOS),((w-s)//2,(h-s)//2),src.resize((s,s),Image.LANCZOS)); c.save(sp)
