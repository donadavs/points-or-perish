/* Tidies hard-to-read text in the game: all caps, abbreviations, glued-together words (Dave, 24 Dec 2026).
     npm i --prefix /tmp/acorn acorn acorn-walk
     NODE_PATH=/tmp/acorn/node_modules node tools/tidy-text/tidy.js <game folder> [--write]
   Prints how many lines it changes and lists them in /tmp/tidy-text-changes.txt. Safe to run again: a second run changes nothing.
   Left loud on purpose: Whistle and guest host Megaphone (everything), Toaster, Candle and "loud"-tagged roles (only whole shouted
   sentences), Scribble's glitches, Stamp's form codes, Calculator's numbers. Hand-written replacements are in fixes.js. */
const fs=require('fs'),path=require('path'),ac=require('acorn'),walk=require('acorn-walk');
const dir=process.argv[2],WRITE=process.argv.includes('--write'),out=[];
const KEEP=new Set(['TV','OK','USB','DJ','PC','PM','VGA','MLK','II','III','IV','VIP','MMXXVI','CPU']);
const NAMES=['Traffic Cone','Many Eyes','Pizza Slice','Evil Cat','Good Cat','Sock','Cactus','Hamster','Goldfish','Domino','Pigeon','Scribble','Banana','Battery','Candle','Clipboard','Megaphone','Whistle','Feather','Teapot','Spoon','Wrench','Magnet','Monitor','Puddle Island','Pickles','Soph','Toaster','Brick','Mug','Paperclip','Peanut','Calculator','Hourglass','Traffic Cone\'s'];
const single=new Map(NAMES.filter(n=>!/ /.test(n)).map(n=>[n.toUpperCase(),n])),multi=NAMES.filter(n=>/ /.test(n));
const W=/[A-Za-z](?:[A-Za-z]|\\?['’](?=[A-Za-z]))*/g;
const caps=w=>{const l=w.replace(/[^A-Za-z]/g,'');return l.length>1&&l===l.toUpperCase()};
/* loud: true keeps sentences shouted from start to end, tidies single words */
function sent(t,o={}){
  if(o.loud){const keep=[];t=t.replace(/[^.!?—*]+[.!?—*]*/g,s=>{const w=(s.replace(/\{[^}]*\}/g,'').match(W)||[]).filter(x=>x!=='I'&&x!=='A');if(w.length&&w.every(caps)){keep.push(s);return'\u0001'+(keep.length-1)+'\u0002'}return s});t=sent(t);return t.replace(/\u0001(\d+)\u0002/g,(m,i)=>keep[i])}
  for(const n of multi)t=t.split(n.toUpperCase()).join(n);
  const ph=[];t=t.replace(/\{[^}]*\}/g,m=>{ph.push(m);return'\u0003'+(ph.length-1)+'\u0004'});
  let start=o.mid?false:true,stage=false,preStage=start,i=0,r='',m;const ws=[];W.lastIndex=0;while(m=W.exec(t))ws.push({i:m.index,w:m[0]});
  const isCap=ws.map(x=>caps(x.w)&&!KEEP.has(x.w)&&!/\\u|\\n/.test(x.w));
  ws.forEach((x,k)=>{const gap=t.slice(i,x.i);const esc=/\\$/.test(gap);
    for(let j=0;j<gap.length;j++){const c=gap[j];if(c==='*'){if(!stage){stage=true;preStage=start;start=false}else{stage=false;start=preStage}}
      else if(/[.!?]/.test(c)){const ell=gap.slice(Math.max(0,j-2),j+3).includes('..');if(!ell)start=true;else if(i===0&&!/[A-Za-z0-9\u0004]/.test(t.slice(0,x.i)))start=true}
      else if(/["“‘]/.test(c)&&/[A-Za-z*]/.test(t[i+j+1]||''))start=true;else if(c==="'"&&/(^|[\s\\(])$/.test(t.slice(0,i+j))&&/[A-Z]/.test(t[i+j+1]||''))start=true;
      else if(/[|\u0004\d]/.test(c))start=c==='|'}
    if(/(^|\n[a-z] |\|\| ?)[A-CH]: ?$/.test(t.slice(0,x.i)))start=true;
    r+=gap;let w=x.w;
    if(esc)r+=w;else if(isCap[k]){const base=w.replace(/\\/g,'');let l=w.toLowerCase();const nm=single.get(base)||single.get(base.replace(/['’]S$/,''));
      if(nm&&!(o.common&&o.common.test(t)))l=nm+w.slice(nm.length).toLowerCase();else if(/^I\\?['’]/.test(w))l='I'+l.slice(1);else if(start&&!stage)l=l[0].toUpperCase()+l.slice(1);r+=l}
    else if(w==='A'&&!start&&(isCap[k-1]&&/^[^.!?:]*$/.test(gap)||isCap[k+1]))r+='a';else r+=w;
    start=false;i=x.i+x.w.length});
  r+=t.slice(i);return r.replace(/\u0003(\d+)\u0004/g,(m,i)=>ph[i])}
const COMMON=/A TOASTER|TOASTERS|NACHO|snow-BRICK|SPOON race|BUY MILK|^PICKLES/;
const TAGL=r=>r&&(r.tags||[])[0]==='loud';
/* the action button's name keeps a capital inside instructions: 'tap BASH' -> 'tap Bash' */
const ACTS=new Set(fs.readdirSync(dir+'/events').filter(f=>f.endsWith('.js')).map(f=>(fs.readFileSync(path.join(dir,'events',f),'utf8').match(/act:'([A-Za-z ]+)'/)||[])[1]).filter(Boolean).map(a=>a.toUpperCase()));
const title=a=>a[0]+a.slice(1).toLowerCase();
const btnNames=s=>s.replace(/\b(tap|hold|HOLD) ([A-Z]+(?: GO)?)\b/gi,(m,v,a)=>ACTS.has(a)&&!/^(TAP|tap) TO/.test(m)?(v==='HOLD'?'Hold':v)+' '+title(a):m);
const LOUD=n=>n==='Toaster'||n==='Candle';
const FIX=require('./fixes.js');
function line(s,who,o={}){let t;if(FIX.lines[s]!==undefined)t=FIX.lines[s];else if(who==='Whistle'||who==='Scribble'||who==='Megaphone')t=s;else t=sent(o.ui?btnNames(s):s,{common:COMMON,...o,loud:LOUD(who)||o.loud});if(who!=='Scribble')t=t.replace(/([A-Za-z])\1{6,}/g,(m,c)=>c==='.'?m:m.slice(0,6));if(o.ui)for(const[a,b]of FIX.btn||[])t=t.replace(a,b);if(t!==s)out.push((who||'-')+'\t'+s+'\t=>\t'+t);return t}
const rd=f=>fs.readFileSync(path.join(dir,f),'utf8'),wr=(f,s,old)=>{if(WRITE&&s!==old)fs.writeFileSync(path.join(dir,f),s)};
/* ---- story scenes ---- */
{const f='story-data.js',s=rd(f),pre='window.STORY_DATA=';const D=JSON.parse(s.slice(pre.length).trim().replace(/;$/,'').replace(/<\\\//g,'</'));
 const chk=pre+JSON.stringify(D).replace(/<\//g,'<\\/')+';\n';if(chk.trim()!==s.trim())throw Error('story round trip');
 const go=(roles,l)=>{const r=(roles||{})[l.who]||{};l.say=line(l.say,l.who==='host'?'host':r.name,{loud:TAGL(r)})};
 D.scenes.forEach(x=>x.lines.forEach(l=>go(x.roles,l)));D.arcs.forEach(a=>a.parts.forEach(p=>(p.lines||p).forEach(l=>go(a.cast,l))));
 wr(f,pre+JSON.stringify(D).replace(/<\//g,'<\\/')+';\n',s)}
/* ---- code files ---- */
const files=['index.html',...fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!/lives|engine|music|story-data|sw\.js|version/.test(f)),...fs.readdirSync(dir+'/events').filter(f=>f.endsWith('.js')).map(f=>'events/'+f)];
for(const f of files){const s=rd(f),ed=[],cmp=[],same={};const bl=[];if(f==='index.html'){const re=/<script[^>]*>([\s\S]*?)<\/script>/g;let m;while(m=re.exec(s))if(m[1].trim()&&!/data:image\/webp/.test(m[1]))bl.push([m.index+m[0].indexOf('>')+1,m[1]])}else if(f!=='sfx.js')bl.push([0,s]);
 for(const[off,b]of bl){let T;try{T=ac.parse(b,{ecmaVersion:2023})}catch(e){console.error(f,e.message);continue}
  walk.fullAncestor(T,(n,anc)=>{const isL=n.type==='Literal'&&typeof n.value==='string',isT=n.type==='TemplateElement';if(!isL&&!isT)return;
   const p=anc[anc.length-2];const raw=isL?b.slice(n.start+1,n.end-1):b.slice(n.start,n.end);
   if(!/[A-Z]{2}|[A-Z]\\?'[A-Z]/.test(raw)&&FIX.lines[raw]===undefined)return;
   if(raw.length>9000||/data:image|Patrick Hand|Comic Sans|monospace|POP\.|missing id|googleapis|<div|<style/.test(raw))return;
   if(/^(SEA|CH|SP|NM|TA|DB|WP|ELIM|TOUCH|DEATHS|AC|SA)$/.test(raw))return;
   if(isL&&p){if(p.type==='BinaryExpression'&&/^[!=<>]/.test(p.operator)){cmp.push([off+n.start+1,raw]);return}if(p.type==='MemberExpression'&&p.property===n)return;if(p.type==='Property'&&p.key===n)return;if(p.type==='SwitchCase')return;
     if(p.type==='CallExpression'&&['V','getContext','querySelector','addEventListener'].includes(p.callee.name||p.callee.property&&p.callee.property.name))return;
     if(p.type==='CallExpression'&&p.arguments[1]&&p.arguments.length<=2&&p.callee.type==='MemberExpression'&&/method|setItem|getItem/.test(p.callee.property.name))return;
     if(p.type==='Property'&&p.key.name==='method')return}
   /* who says it */
   let who=null,o={};for(let k=anc.length-1;k>=0;k--){const a=anc[k];if(a.type==='Property'){const kn=a.key.value||a.key.name;if(/^(Toaster|Candle|Whistle|Scribble|Megaphone|Battery|Brick|TV)$/.test(kn)&&a.value!==n){who=kn;break}if(/^(Toaster|Candle|Whistle|Scribble)$/.test(kn)){who=kn;break}}}
   let r;const abs=off+(isL?n.start+1:n.start);
   if(FIX.lineskip.some(x=>raw.includes(x)))return;
   if(f==='commentary.js'&&/\n?[a-z] [AB]: /.test(raw)){const pr=anc.find(a=>a.type==='Property'&&typeof a.key.value==='string'&&a.key.value.includes('|'));const nm=pr?pr.key.value.split('|'):[];
     r=raw.split('\n').map(L=>{const m=L.match(/^([a-z]) ([\s\S]*)$/);if(!m)return L;return m[1]+' '+m[2].split(' || ').map(q=>q.slice(0,3)+line(q.slice(3),nm[q[0]==='A'?0:1])).join(' || ')}).join('\n')}
   else if(/^[ABCH]: /.test(raw)){let nm=null;const cO=anc.filter(a=>a.type==='ObjectExpression').pop();if(cO){const c=cO.properties.find(q=>(q.key.name||q.key.value)==='cast');if(c&&c.value.elements)nm=(c.value.elements['ABC'.indexOf(raw[0])]||{}).value;const id=cO.properties.find(q=>(q.key.name)==='id');if(id&&id.value.value==='t_loud_calm')nm='Whistle'}
     r=raw.slice(0,3)+line(raw.slice(3),raw[0]==='H'?'host':nm)}
   else{if(isT&&p){const q=p.quasis;if(q&&q.indexOf(n)>0&&!/^\s*[.!?:]/.test(raw))o.mid=true}
     if(isT&&FIX.tmpl[raw]!==undefined){r=FIX.tmpl[raw];out.push(f+'\t'+raw+'\t=>\t'+r)}else{o.ui=f.startsWith('events/');r=line(raw,who||f,o)}}
   if(r!==raw){ed.push([abs,abs+raw.length,r]);same[raw]=r}})}
 /* a string that was changed is changed wherever the code compares with it too */
 for(const[a,raw]of cmp)if(same[raw]!==undefined)ed.push([a,a+raw.length,same[raw]]);
 let t=s;ed.sort((a,b)=>b[0]-a[0]);for(const[a,b,r]of ed)t=t.slice(0,a)+r+t.slice(b);
 for(const[re,to]of (FIX.code[f]||[]).concat(f.startsWith('events/')?FIX.code['events/*']:[])){if(typeof re==='string'){if(to&&to.includes(re)&&t.includes(to))continue;/* done before */if(!t.includes(re)){if(to&&!t.includes(to))console.error('CHECK BY HAND: not found',f,re.slice(0,80));continue}t=t.split(re).join(to)}else t=t.replace(re,to)}
 wr(f,t,s)}
fs.writeFileSync('/tmp/tidy-text-changes.txt',[...new Set(out)].join('\n'));console.log(out.length,'changes');
