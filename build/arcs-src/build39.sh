# base = current master folder, nothing on top (all 1.39 changes are in master) -> /tmp/b
M=/mnt/project-files/points-or-perish/
rm -rf /tmp/b.new; mkdir /tmp/b.new; cp $M*.js $M*.html $M*.json $M*.png /tmp/b.new/ 2>/dev/null; cp -r /tmp/m/tools /tmp/b.new/ 2>/dev/null
cp -r ${M}events ${M}bg /tmp/b.new/
rm -rf /tmp/b.old; mv /tmp/b /tmp/b.old; mv /tmp/b.new /tmp/b; cd /tmp/b; for f in *.js; do node --check $f || echo X $f; done; node -e 'const h=require("fs").readFileSync("index.html","utf8");[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach(m=>new Function(m[1]));console.log("html ok",(h.match(/arcs\d?\.js/g)||[]).length)'
