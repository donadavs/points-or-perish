import re
o=open('/tmp/bonds.old.js',encoding='utf8').read();t=open('/tmp/w/bonds.tpl.js',encoding='utf8').read()
def seg(a,b,inc=False):
    i=o.index(a);j=o.index(b,i+1);return o[i:j].rstrip()
M={
'REL':seg("const REL={};","const FAMILY="),'CHARM':seg("const CHARM=","const WARM="),'WARM':seg("const WARM=","\n\n"),
'LUCK':seg("/* luck, the same","const pk="),'STYLE':seg("const STYLE=","const style="),
'GRIEF':seg("const GRIEF=","const RIVAL="),'RIVAL':seg("const RIVAL=","const HEART="),'HEART':seg("const HEART=","const COMFORT="),
'DIMS':seg("const DIMS=","const LURE="),'LURE':seg("const LURE=","function swirl"),'SWIRL':seg("function swirl","function portal"),
'MAD':seg("const MAD={","const MADBY="),'MADBY':seg("const MADBY=","/* mostly it suits"),'KIND':seg("/* mostly it suits","const petOf="),'PEB':seg("function pebble","const fgFor="),
'SPARK':seg("const SPARK=","const ASK="),'ASK':seg("const ASK=","const YES="),'YES':seg("const YES=","const NO="),'NO':seg("const NO=","const PAIR="),
'OPP':seg("const OPP=","function chem"),'HEARTS':seg("function heart(","/* ---------- small turns"),
'TURN':seg("const TURN=","function turnScene"),'APPLY':seg("/* what changed stays","/* ---------- once per"),
'PLACES':seg("const PLACES=","const HELLO="),'HELLO':seg("const HELLO=","const MISHAP="),'MISHAP':seg("const MISHAP=","const ENDS="),'ENDS':seg("const ENDS=","function table"),
'TABLE':seg("function table","const pct="),'PCT':seg("const pct=","let DN="),'VOTE':seg("function castVote","function runDate")}
M['TURN']=M['TURN'].replace("{B}, that was good, what you did today.","{B}, that was good, what you did last time.")
M['MISHAP']=M['MISHAP'].rstrip(';').rstrip(']')+"],['B: The candle has gone out.','A: Good. Now nobody can see that I put my elbow in the butter.','B: I can hear it.'],['A: Do you want to dance?','B: There is no music.','A: I will hum.','B: That is the worst humming I have ever heard. Do not stop.'],['A: I practised how to use all of these forks.','B: Which one is this?','A: That is a comb.'],['B: What is this dish called?','A: I pointed at the menu. I think that we ordered the opening hours.'],['A: I have never been on one of these.','B: A date?','A: A chair with a cushion. But also a date.']];"
M['MISHAP']=M['MISHAP'].replace("]],[","],[",1) if False else M['MISHAP']
for k,v in M.items():
    assert t.count('@@'+k+'@@')==1,k; t=t.replace('@@'+k+'@@',v)
assert '@@' not in t
open('/tmp/w/bonds.js','w',encoding='utf8').write(t)
