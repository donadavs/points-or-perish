/* Checks every team name the generator can make: every first+second pair, and every pushy-teammate ("name hog") format.
   Flags rude words, including ones that only appear when two harmless parts are glued together. node tools/team-names-check.js */
const fs=require('fs'),path=require('path');const R=JSON.parse(fs.readFileSync(path.join(__dirname,'..','..','roster','roster.json'),'utf8'));
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const NBAD=eval(src.match(/const NBAD=(\[[^\]]*\])/)[1]);const plural=eval(src.match(/const plural=(w=>[^;]*);/)[1]);
const first=[...new Set(Object.values(R.team_names.first).flat())],second=[...new Set(Object.values(R.team_names.second).flat())];
const hogs=R.characters.filter(c=>c.name_hog).map(c=>c.name);
function problems(n){const w=n.toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim(),parts=w.split(' '),joined=w.replace(/ /g,''),out=[];
 for(const b of NBAD){if(parts.includes(b))out.push(`word "${b}"`);else if(joined.includes(b)&&!parts.some(q=>q.includes(b)))out.push(`"${b}" hidden across the join`)}return out}
const bad=[];let n=0;
for(const w of [...first,...second]){n++;const p=problems(w);if(p.length)bad.push(`list word "${w}": ${p.join(', ')}`)}
for(const a of first)for(const b of second){n++;const p=problems(a+' '+b);if(p.length)bad.push(`"${a} ${b}": ${p.join(', ')}`)}
for(const h of hogs){for(const b of second){n++;const p=problems(`${h} ${b}`);if(p.length)bad.push(`"${h} ${b}": ${p.join(', ')}`)}for(const a of first){n++;const p=problems(`${a} ${plural(h)}`);if(p.length)bad.push(`"${a} ${plural(h)}": ${p.join(', ')}`)}}
console.log(`Checked ${n} names (${first.length} first parts x ${second.length} second parts, plus ${hogs.length} name hogs).`);
const hard=bad.filter(b=>!/hidden across the join/.test(b)),soft=bad.filter(b=>/hidden across the join/.test(b));
if(soft.length){console.log(`\n${soft.length} combos spell something only when the space is removed. The game's nameOk() never offers these, so they are blocked automatically:`);soft.slice(0,30).forEach(b=>console.log('  '+b))}
if(hard.length){console.log(`\nFLAGGED ${hard.length} (a list word itself is rude):`);hard.forEach(b=>console.log('  '+b));process.exitCode=1}else console.log('\nOK: no rude list words. Every name the game can offer passes the check.');
