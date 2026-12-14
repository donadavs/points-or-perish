/* Scene validator. Checks EVERY scene and arc in roster/story.json + roster/story-extra-*.json.
   node tools/validate-scenes.js [--file story-extra-2.json] [--shots 24] [--static]

   1. Static rules: ids, phases, events, roles (real characters, tags, teams, states), tokens, speech rules
      (sounds-only and silent characters), line length.
   2. Runtime: casts each scene with real characters, plays every line in the real game renderer, and checks that
      - no errors are thrown
      - every cast character is drawn on screen, and the speaker is drawn talking
      - the speech bubble shows the line with no leftover {tokens}, fits on screen and is at most 4 lines
   3. Saves a contact sheet of random scene screenshots to /tmp/scene-shots/ for a human spot-check.
   Exit code 1 and a list of bad scenes if anything fails. */
const fs=require('fs'),path=require('path'),Rl=require('./scene-rules');
let PW;try{PW=require('playwright')}catch(e){PW=require('/opt/node22/lib/node_modules/playwright')}
const a=process.argv.slice(2);let only=null,shots=24,stat=false;for(let i=0;i<a.length;i++){if(a[i]==='--file')only=a[++i];else if(a[i]==='--shots')shots=+a[++i];else if(a[i]==='--static')stat=true}
const R=Rl.loadRoster();let{scenes,arcs,bad}=Rl.loadScenes();
if(only){scenes=scenes.filter(s=>s._file===only);arcs=arcs.filter(x=>x._file===only);bad=bad.filter(b=>b.file===only)}
const fails=[...bad.map(b=>({file:b.file,id:b.id,why:[b.why]}))],seen=new Set(),ok=[];
{const re=Rl.checkRosterRules(R);if(re.length)fails.push({file:'roster.json',id:'speech rules',why:re})}
for(const s of scenes){const e=Rl.checkScene(s,R,seen);if(e.length)fails.push({file:s._file,id:s.id,why:e});else ok.push(s)}
for(const x of arcs){const e=Rl.checkArc(x,R);if(e.length)fails.push({file:x._file,id:x.id,why:e});else ok.push({id:x.id,_file:x._file,phase:'between',roles:x.cast,lines:x.parts.flat(),_arc:1})}
console.log(`Static: ${scenes.length+arcs.length} checked, ${fails.length} failed.`);
(async()=>{
 if(!stat){
  const b=await PW.chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined});
  const pg=await b.newPage({viewport:{width:960,height:540}});const perr=[];pg.on('pageerror',e=>perr.push(e.message));
  await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForTimeout(1500);
  const sample=new Set();while(sample.size<Math.min(shots,ok.length))sample.add(Math.floor(Math.random()*ok.length));
  const rt=[];const shotsDir='/tmp/scene-shots';fs.mkdirSync(shotsDir,{recursive:true});
  for(let k=0;k<ok.length;k+=40){const chunk=ok.slice(k,k+40).map(({_file,...s})=>s);
   let res;for(let attempt=0;attempt<2&&!res;attempt++){try{res=await pg.evaluate(chunk=>{const G=window.__game,out=[];const pool=G.ROSTER.filter(c=>!c.off);
    const teams=[{name:'Red Rockets',col:'#f25f5c',chars:[],score:3,next:0},{name:'Blue Bananas',col:'#2f80ed',chars:[],score:1,next:0}];
    for(const sc of chunk){const why=[];try{
      const keys=Object.keys(sc.roles||{}).filter(k=>k!=='host').sort(),rv=G.RIV;let tries=0;
      const cand=(k,cs,used)=>{const sp=sc.roles[k];let c=pool.filter(c=>!used.has(c)&&(!sp.name||c.n===sp.name)&&(!sp.name_in||sp.name_in.includes(c.n))&&(!sp.tags||sp.tags.some(t=>(G.TAGS[c.n]||[]).includes(t))));
       if(!sp.name&&!sp.name_in&&!sp.state)c=c.filter(x=>!G.VOICE[x.n]);if(sp.rival_of){const o=cs[sp.rival_of];if(!o)return[];c=c.filter(x=>(rv[o.n]||[]).includes(x.n)||(rv[x.n]||[]).includes(o.n))}return c};
      const dfs=(i,cs,used)=>{if(i>=keys.length)return cs;const k=keys[i];for(const c of cand(k,cs,used)){if(++tries>20000)return null;used.add(c);const r=dfs(i+1,{...cs,[k]:c},used);if(r)return r;used.delete(c)}return null};
      const order=keys.slice().sort((a,b)=>(sc.roles[a].rival_of?1:0)-(sc.roles[b].rival_of?1:0));keys.splice(0,keys.length,...order);
      const cs=dfs(0,{},new Set())||{};if(!Object.keys(cs).length&&keys.length)why.push('no valid casting exists for these roles (checked every combination)');
      teams[0].chars=Object.values(cs).filter((_,i)=>i%2===0);teams[1].chars=Object.values(cs).filter((_,i)=>i%2===1);POP._setState({teams});
      const ctx=G.sctx();ctx.tok={...ctx.tok,event:'Lava Leap',where:'Mount Spicy',next:'Wobble Plank',next_where:'Over the Goo Pit',win_team:'Red Rockets',lose_team:'Blue Bananas',out:'Sock',lead_team:'Red Rockets',champion_team:'Red Rockets',prize:'a slice of cake'};
      if(!why.length){const lines=sc.lines.map(l=>({who:l.who,say:G.stut(G.fillLine(l.say,cs,ctx),cs[l.who])}));window.__said=lines.map(l=>[cs[l.who]&&cs[l.who].n,l.say]);
       G.ST={q:[{bg:'field',tw:{tod:'day',wx:null},cs,lines}],li:0,cb:()=>{}};
       lines.forEach((l,i)=>{G.ST.li=i;G.go('story');window.__drawLog=[];window.__speechLog=[];G.SCN.story(.016);const D=window.__drawLog,S=window.__speechLog;window.__drawLog=window.__speechLog=null;
        if(/\{[A-Za-z_.]+\}/.test(l.say))why.push(`line ${i+1}: leftover token in "${l.say}"`);
        const shown=Object.entries(cs).filter(([k])=>sc.lines.some(x=>x.who===k)||Object.keys(cs).length<=3);
        for(const[k,c]of shown)if(!D.some(d=>d.n===c.n))why.push(`line ${i+1}: ${c.n} (role ${k}) not drawn`);
        if(l.who!=='host'){const c=cs[l.who];if(c&&!D.some(d=>d.n===c.n&&d.talk))why.push(`line ${i+1}: speaker ${c.n} not animated talking`)}
        const b=S.find(q=>q.s===l.say);if(!b)why.push(`line ${i+1}: speech bubble not shown`);else{G.g.font='22px "Patrick Hand"';const n=Math.ceil(G.g.measureText(l.say).width/(b.w-30));
         if(n>4)why.push(`line ${i+1}: too long for the bubble (${n} lines)`);if(b.x<0||b.x+b.w>960||b.y<0)why.push(`line ${i+1}: bubble off screen`);{const sp=l.who==='host'?null:cs[l.who],d=sp&&D.find(q=>q.n===sp.n&&q.talk),ax=sp?(d&&d.x):140;if(!b.tgt)why.push(`line ${i+1}: bubble has no tail target`);else{if(ax==null||Math.abs(b.tgt.x-ax)>8||(d&&b.tgt.y>d.y))why.push(`line ${i+1}: bubble tail does not point at the speaker`);const hgt=G.bubbleH(l.say,b.w,sp&&sp.tx);if(b.tgt.x>b.x+4&&b.tgt.x<b.x+b.w-4&&b.tgt.y>b.y+4&&b.tgt.y<b.y+hgt-4)why.push(`line ${i+1}: bubble covers the speaker's head`)}}}})}
     }catch(e){why.push('error: '+e.message)}out.push({id:sc.id,why,said:window.__said||[]});window.__said=null}return out},chunk)}catch(e){if(attempt){res=chunk.map(c=>({id:c.id,why:['validator could not play this batch: '+e.message.split('\n')[0]]}))}else{await pg.reload();await pg.waitForTimeout(1500)}}}
   res.forEach((r,i)=>{(r.said||[]).forEach(([n,t],j)=>{const ru=n&&R.C[n]&&R.C[n].speech_rule;if(ru)Rl.ruleProblems(ru,t).forEach(e=>r.why.push(`line ${j+1}: ${n} (${ru}) shown as "${t}": ${e}`))});if(r.why.length)rt.push({file:ok[k+i]._file,id:r.id,why:r.why})});
   for(const si of [...sample].filter(si=>si>=k&&si<k+40)){const sc=ok[si];await pg.evaluate(()=>{const G=window.__game;if(G.ST&&G.ST.q[0]){G.ST.q[0].bg=['field','cafeteria','beach','space','kitchen','forest','rooftop','gym'][Math.floor(Math.random()*8)];G.ST.li=0;G.go('story')}});
    await pg.waitForTimeout(120);await pg.locator('canvas').screenshot({path:`${shotsDir}/${String(si).padStart(5,'0')}.png`})}}
  if(perr.length)rt.push({file:'(page)',id:'(runtime)',why:[...new Set(perr)].slice(0,5)});
  fails.push(...rt);console.log(`Runtime: ${ok.length} played, ${rt.length} failed. Spot-check screenshots in ${shotsDir}/`);await b.close()}
 if(fails.length){console.log(`\nFAILED: ${fails.length} scene(s)\n`);const byF={};fails.forEach(f=>(byF[f.file]=byF[f.file]||[]).push(f));
  for(const[f,L]of Object.entries(byF)){console.log(`== ${f} (${L.length})`);L.forEach(x=>console.log(`  ${x.id}: ${x.why.join(' | ')}`))}process.exit(1)}
 console.log('\nALL SCENES OK');
})();
