# base = current master, plus the 1.39 changes -> /tmp/b
M=/mnt/project-files/points-or-perish/
python3 /tmp/mkb.py || exit 1
rm -rf /tmp/b.new; mkdir /tmp/b.new; cp $M*.js $M*.html $M*.json $M*.png /tmp/b.new/ 2>/dev/null; cp -r /tmp/m/tools /tmp/b.new/ 2>/dev/null
cp -r ${M}events ${M}bg /tmp/b.new/
for f in firsts people people2 people3 people4 pairs bonds lives arcs arcs2 arcs3 arcs4; do cp /tmp/w/$f.js /tmp/b.new/; done
python3 - <<'P'
import re
D='/tmp/b.new/'
def S(f,a,b,mark):
  s=open(D+f).read()
  if mark in s: return
  assert s.count(a)==1,(f,a[:50],s.count(a)); open(D+f,'w').write(s.replace(a,b))
S('index.html','<script src="arcs.js"></script>','<script src="arcs2.js"></script>\n<script src="arcs3.js"></script>\n<script src="arcs4.js"></script>\n<script src="arcs.js"></script>','arcs2.js')
S('index.html',"I will say it louder another day.'])}]}]","I will say it louder another day.'])},...(FIRSTS.todayNames?[{who:'host',say:'Good night, '+FIRSTS.todayNames()+'.'}]:[])]}]",'todayNames')
S('index.html',"markEnd(p,m,k===li)).join('')}","markEnd(p,m,k===li)).join('').replace(/([!?]) \\.\\.\\.[!?]/g,'$1 ...')}","join('').replace(/([!?]) ")
for a,b in [("You've got, like, a hundred eyes.","You have got, like, nineteen eyes."),("A hundred and seven! But they all","Nineteen! But they all"),("You have a hundred eyes. You can watch","You have nineteen eyes. You can watch"),("You have a hundred eyes. You'll see","You have nineteen eyes. You'll see"),("*adds it to the list* Number 212.","*adds it to the list* Number 612."),("Forty-one. ...Thirty-nine. Fine.","Six hundred and twelve. ...Six hundred and ten. Fine.")]:
  S('story-data.js',a,b,b)
S('sw.js',"'./arcs.js',","'./arcs2.js','./arcs3.js','./arcs4.js','./arcs.js',",'arcs2.js')
P
rm -rf /tmp/b; mv /tmp/b.new /tmp/b; cd /tmp/b; for f in *.js; do node --check $f || echo X $f; done; node -e 'const h=require("fs").readFileSync("index.html","utf8");[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach(m=>new Function(m[1]));console.log("html ok",(h.match(/arcs\d?\.js/g)||[]).length)'
