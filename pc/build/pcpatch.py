# Patch the PC copy of index.html: voice help text talks about Windows, not phones.
import sys
p=sys.argv[1];s=open(p).read()
R=[("`${n} phone voice${n>1?'s':''} found`","`${n} voice${n>1?'s':''} found`"),
   ("'Looking for phone voices...'","'Getting the voices ready...'"),
   ("'More voices: Settings > System > Languages & input >'","'Voices are built into the game and work offline.'"),
   ("'Text-to-speech > Google > Install voice data'","'Each character has their own voice.'"),
   ('<link rel="manifest" href="manifest.json">','')]
for a,b in R:
    assert s.count(a)==1,a
    s=s.replace(a,b)
open(p,'w').write(s);print('patched',len(R))
