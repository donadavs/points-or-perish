/* Shared static rules for story scenes. Used by validate-scenes.js and build-story.js. */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','roster');
const PHASES=['season_start','picking','after_team_pick','team_comp','pre_event','post_event','post_elimination','between','early_return','pre_finale','season_end','resurrection','ceremony_after','ceremony_during','rejoin_open','rejoin_after','mid_event','team_naming','team_named','name_hijack'];
const STATES={died:1,swapped:1,eliminated:1,returned:1,unpicked:1,picked:1,picked_first:1,picked_last:1,last_two:1,revived:1,not_revived:1,glitched:1,safe_last:1,safe:1,bottom_two:1,rejoined:1,competing:1,hog_won:1,hog_lost:1};
const TEAMS=/^(winner|loser|leader|trailer|champion|runner_up|player|cpu|(same_as|other_than|old_team_of):[A-Z])$/;
const GTOK=new Set(['event','where','next','next_where','win_team','lose_team','out','lead_team','champion_team','prize','name','team','votes','suggest_A','suggest_B','suggest_C']);
const POOLS=new Set(['mid','win','lose','die','revive','pick','eliminated','returned','picked','welcome','not_with','guest_intro','safe_relief','bottom_two','mid_event','pick_me','gag','tts_gag','mistranslate','name_hog','name_hog_win','name_hog_lose','name_influence','name_influence_react']);
const EMOJI_OK=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'emoji-ok.json'),'utf8')));
/* emoji-only speakers: no letters/digits, only single emoji from Unicode 11 or older (old phones show boxes for newer ones), no skin tones or joined emoji */
const CAT_RE=/^[\s!?.,~…-]*((m+e*o+w+|m+r+r*p+|p+u+r+r*|m+e+w+|h+i*s+s*|g+r+r*|m+r+o+w+|m+r+r*o+w+|m+e+e*o+o*w+|n+y+a+)[\s!?.,~…-]*)+$/i;
function emojiProblems(txt){const out=[];const plain=txt.replace(/\*[^*]*\*/g,'');if(/[A-Za-z0-9]/.test(plain))out.push('has letters or digits');if(/\u200D/.test(plain))out.push('uses a joined (ZWJ) emoji');if(/[\u{1F3FB}-\u{1F3FF}]/u.test(plain))out.push('uses a skin tone');
 for(const m of plain.matchAll(/\p{Extended_Pictographic}/gu))if(!EMOJI_OK.has(m[0]))out.push(`emoji ${m[0]} is too new for older phones (needs Unicode 11 or older)`);return out}
function ruleProblems(rule,txt){if(rule==='emoji')return emojiProblems(txt);if(rule==='cat_sounds')return CAT_RE.test(txt.trim())?[]:['must be only cat sounds (meow, mrrp, purr, hiss...), no words or *actions*'];const plain=txt.replace(/\*[^*]*\*/g,' ').trim();if(!/[\p{L}\p{N}]/u.test(plain))return[];const m=rule==='uptalk'?'?':'!',bad=rule==='uptalk'?/[.!](?=["')\]]*(\s|$))/:/[.?](?=["')\]]*(\s|$))/;
 const q=plain.replace(/(\.\.\.|…)(?=[?!])/g,'');const out=[];if(bad.test(q))out.push(`a sentence does not end in "${m}"`);if(!new RegExp((m==='?'?'\\?':m)+'["\')\\]]*\\s*[^\\p{L}\\p{N}]*$','u').test(q))out.push(`line does not end in "${m}"`);return out}
function checkRosterRules(R){const errs=[];for(const c of Object.values(R.C)){if(!['emoji','cat_sounds'].includes(c.speech_rule)||c.enabled===false)continue;for(const[k,v]of Object.entries(c.lines||{}))for(const t of [].concat(v))ruleProblems(c.speech_rule,t).forEach(e=>errs.push(`${c.name} lines.${k} "${t}": ${e}`))}return errs}

function loadRoster(){const d=JSON.parse(fs.readFileSync(path.join(ROOT,'roster.json'),'utf8'));const C={};for(const c of d.characters)C[c.name]=c;const ev=new Set((d.events||[]).map(e=>e.id));
 const gl=new Set(((d.host.resurrection||{}).glitches||[]).map(g=>g.id));return{C,ev,gl,tags:new Set(d.characters.flatMap(c=>c.tags||[]))}}
function loadScenes(){const files=[path.join(ROOT,'story.json'),...fs.readdirSync(ROOT).filter(f=>/^story-extra-.*\.json$/.test(f)).sort().map(f=>path.join(ROOT,f))];
 const scenes=[],arcs=[],bad=[];for(const f of files){let j;try{j=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){bad.push({file:path.basename(f),id:'(whole file)',why:'not valid JSON: '+e.message});continue}
  (j.scenes||[]).forEach(s=>scenes.push({...s,_file:path.basename(f)}));(j.arcs||[]).forEach(a=>arcs.push({...a,_file:path.basename(f)}))}return{files,scenes,arcs,bad}}
const squash=w=>w.toLowerCase().replace(/[^a-z]/g,'').replace(/(.)\1+/g,'$1');
function voiceOk(c,txt){if(!c||!c.voice||c.voice==='speech')return true;const plain=txt.replace(/\*[^*]*\*/g,'').trim();if(!plain)return true;if(c.voice==='silent')return false;
 const ok=new Set((c.sounds||[]).map(squash));return plain.split(/\s+/).every(w=>{const q=squash(w);return !q||ok.has(q)||[...ok].some(s=>q.startsWith(s)||s.startsWith(q))})}
function checkRoles(roles,R,where){const errs=[];if(!roles||typeof roles!=='object')return['roles missing'];
 for(const[k,sp]of Object.entries(roles)){if(k==='host')continue;if(!/^[A-Z]$/.test(k))errs.push(`role key "${k}" must be a single capital letter`);
  for(const key of Object.keys(sp))if(!['name','name_in','tags','team','state','rival_of','glitch','name_hog'].includes(key))errs.push(`role ${k}: unknown key "${key}"`);
  if(sp.name&&!R.C[sp.name])errs.push(`role ${k}: no character named "${sp.name}"`);if(sp.name&&R.C[sp.name]&&R.C[sp.name].enabled===false)errs.push(`role ${k}: "${sp.name}" is disabled`);
  (sp.name_in||[]).forEach(n=>{if(!R.C[n])errs.push(`role ${k}: no character named "${n}"`)});
  (sp.tags||[]).forEach(t=>{if(!R.tags.has(t))errs.push(`role ${k}: no character has tag "${t}"`)});
  if(sp.team&&!TEAMS.test(sp.team))errs.push(`role ${k}: bad team "${sp.team}"`);if(sp.team&&/:[A-Z]$/.test(sp.team)&&!roles[sp.team.slice(-1)])errs.push(`role ${k}: team refers to missing role ${sp.team.slice(-1)}`);
  if(sp.state&&!STATES[sp.state])errs.push(`role ${k}: unknown state "${sp.state}"`);if(sp.rival_of&&!roles[sp.rival_of])errs.push(`role ${k}: rival_of missing role ${sp.rival_of}`);
  const cand=Object.values(R.C).filter(c=>c.enabled!==false&&(!sp.name||c.name===sp.name)&&(!sp.name_in||sp.name_in.includes(c.name))&&(!sp.tags||sp.tags.some(t=>(c.tags||[]).includes(t))));
  const speak=sp.name||sp.name_in||sp.state?cand:cand.filter(c=>!c.voice||c.voice==='speech');if(!speak.length)errs.push(`role ${k}: no character can fill it`)}
 return errs}
function checkLines(lines,roles,R,label){const errs=[];if(!Array.isArray(lines)||!lines.length)return[label+': no lines'];
 lines.forEach((l,i)=>{const at=`${label} line ${i+1}`;if(l.who!=='host'&&!(roles||{})[l.who])errs.push(`${at}: speaker "${l.who}" is not a role`);
  if(typeof l.say!=='string'||!l.say.trim())errs.push(`${at}: empty line`);else{
   if(l.say.length>220)errs.push(`${at}: too long (${l.say.length} chars, max 220)`);
   for(const m of l.say.matchAll(/\{([A-Za-z_]+)(?:\.(\w+))?\}/g)){const[,a,b]=m;if(/^[A-Z]$/.test(a)){if(!(roles||{})[a])errs.push(`${at}: token {${m[0].slice(1,-1)}} names missing role ${a}`);if(b&&!POOLS.has(b))errs.push(`${at}: unknown line pool .${b}`)}
    else if(a.startsWith('team_')){if(!(roles||{})[a.slice(5)])errs.push(`${at}: {${a}} names missing role`)}else if(!GTOK.has(a))errs.push(`${at}: unknown token {${a}}`)}
   const sp=(roles||{})[l.who];if(sp){[sp.name,...(sp.name_in||[])].filter(n=>R.C[n]&&R.C[n].speech_rule==='cat_sounds').forEach(n=>ruleProblems('cat_sounds',l.say).forEach(e=>errs.push(`${at}: ${n} ${e}: "${l.say}"`)))}
   if(sp){[sp.name,...(sp.name_in||[])].filter(n=>R.C[n]&&R.C[n].speech_rule==='emoji').forEach(n=>emojiProblems(l.say.replace(/\{[A-Z]\.\w+\}/g,'')).forEach(e=>errs.push(`${at}: ${n} only speaks emoji, but this line ${e}: "${l.say}"`)))}
if(sp&&sp.name&&R.C[sp.name]&&!voiceOk(R.C[sp.name],l.say))errs.push(`${at}: ${sp.name} is "${R.C[sp.name].voice}" but says words: "${l.say}"`);
   if(sp&&sp.name_in)sp.name_in.forEach(n=>{if(R.C[n]&&!voiceOk(R.C[n],l.say))errs.push(`${at}: ${n} (name_in) is "${R.C[n].voice}" but says words`)})}});return errs}
const BGX=(()=>{try{const d=path.join(__dirname,'..','bg');return fs.readdirSync(d).filter(f=>/\.js$/.test(f)&&!/^(manifest|_api)\.js$/.test(f)).map(f=>{const t=fs.readFileSync(path.join(d,f),'utf8');const m=t.match(/id\s*:\s*['"]([a-z0-9_]+)['"]/);return m?m[1]:f.replace(/\.js$/,'')})}catch(e){return[]}})();
const HANGS=['stage','field','elim','beach','forest','recovery','lobby','cafeteria','space','mountaintop','desert','underwater','snowy','rooftop','jungle','haunted','candy','volcano_rim','hotel_room','kitchen','gym','classroom','mall','basement'];
function checkScene(sc,R,seen){const errs=[],id=sc.id||'(no id)';if(!sc.id)errs.push('missing id');else if(seen.has(sc.id))errs.push('duplicate id');seen&&seen.add(sc.id);
 if(!PHASES.includes(sc.phase))errs.push(`unknown phase "${sc.phase}"`);if(sc.event&&R.ev.size&&!R.ev.has(sc.event))errs.push(`unknown event "${sc.event}"`);
 if(sc.bg&&!HANGS.includes(sc.bg)&&!BGX.includes(sc.bg)&&!R.ev.has(sc.bg))errs.push(`unknown bg "${sc.bg}" (use one of: ${HANGS.join(', ')}, or an event id)`);if(sc.tod&&!['day','sunset','night'].includes(sc.tod))errs.push(`tod must be day, sunset or night`);if(sc.wx&&!['rain','snow'].includes(sc.wx))errs.push(`wx must be rain or snow`);
 if(sc.glitch&&!R.gl.has(sc.glitch))errs.push(`unknown glitch "${sc.glitch}"`);if(sc.weight!=null&&!(sc.weight>0))errs.push('weight must be > 0');
 errs.push(...checkRoles(sc.roles,R),...checkLines(sc.lines,sc.roles,R,'scene'));return errs}
function checkArc(a,R){const errs=[];errs.push(...checkRoles(a.cast,R));if(!Array.isArray(a.parts)||a.parts.length<2)errs.push('arc needs at least 2 parts, in order');(a.parts||[]).forEach((p,i)=>errs.push(...checkLines(p,a.cast,R,`part ${i+1}`)));return errs}
module.exports={PHASES,loadRoster,loadScenes,checkScene,checkArc,voiceOk,emojiProblems,ruleProblems,checkRosterRules};
