/* Merge roster/story.json + roster/story-extra-*.json into story-data.js for the game.
   Scenes that fail the static rules are left out (and listed). Run: node tools/build-story.js */
const fs=require('fs'),path=require('path'),Rl=require('./scene-rules');
const R=Rl.loadRoster(),{scenes,arcs,bad,files}=Rl.loadScenes(),seen=new Set(),keep=[],drop=[...bad];
for(const s of scenes){const e=Rl.checkScene(s,R,seen);if(e.length)drop.push({file:s._file,id:s.id,why:e.join('; ')});else{const{_file,...c}=s;keep.push(c)}}
const ka=[];for(const a of arcs){const e=Rl.checkArc(a,R);if(e.length)drop.push({file:a._file,id:a.id,why:e.join('; ')});else{const{_file,...c}=a;ka.push(c)}}
const out='window.STORY_DATA='+JSON.stringify({scenes:keep,arcs:ka}).replace(/<\//g,'<\\/')+';\n';
fs.writeFileSync(path.join(__dirname,'..','story-data.js'),out);
console.log(`story-data.js: ${keep.length} scenes, ${ka.length} arcs from ${files.length} files (${(out.length/1024).toFixed(0)} KB). Left out: ${drop.length}`);
drop.slice(0,50).forEach(d=>console.log(`  - ${d.file} ${d.id}: ${d.why}`));if(drop.length>50)console.log(`  ...and ${drop.length-50} more (run validate-scenes.js for all)`);
