# Rebuild sfx.js from sfx-core.js + clips/*.ogg.  Run: python3 sfx/src/build.py
import base64,glob,os,json
H=os.path.dirname(os.path.abspath(__file__))
d={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(os.path.join(H,'..','clips','*.ogg')))}
core=open(os.path.join(H,'sfx-core.js')).read()
open(os.path.join(H,'..','..','sfx.js'),'w').write('/* recorded cat clips, Ogg Opus, base64. Sources and licenses: sfx/SOURCES.md */\nwindow.__SFX_CLIPS='+json.dumps(d,separators=(',',':'))+';\n'+core)
