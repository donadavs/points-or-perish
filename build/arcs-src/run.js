/* node run.js dir seasons out [seedsave.json] [deathRate] : the real game, with events decided at once */
const PW=require('playwright'),fs=require('fs');const[dir,NS,outf,seed,dr]=process.argv.slice(2);
(async()=>{let h=fs.readFileSync(dir+'/index.html','utf8');const a='if(window.FIRSTS)list=FIRSTS.net(list);';const old='function playStory(list,cb){list=(list||[]).filter(Boolean);';
 if(h.includes(old))h=h.replace(old,'function playStory(list,cb){list=(list||[]).filter(Boolean);window.__raw&&window.__raw(list);').replace(a,a+'window.__ps&&window.__ps(list);');fs.writeFileSync(dir+'/index-log.html',h);
 const b=await PW.chromium.launch();const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message+(e.stack||'').split('\n').slice(1,3).join('|')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>{let t=1000;performance.now=()=>t;window.__tick=()=>{t+=33};const q=[];window.requestAnimationFrame=f=>{q.push(f);return 1};window.__q=q;
   const P=CanvasRenderingContext2D.prototype;for(const k of ['fill','stroke','fillText','strokeText','fillRect','drawImage','strokeRect','clip'])P[k]=function(){}});
 await pg.goto('file://'+dir+'/index-log.html?all=1');await pg.evaluate(async()=>{for(let i=0;i<400&&!window.__allLoaded;i++){await new Promise(r=>setTimeout(r,25))}});
 const save=seed&&seed!=='-'?JSON.parse(fs.readFileSync(seed,'utf8')):null;
 if(save){await pg.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},save);await pg.reload();await pg.evaluate(async()=>{for(let i=0;i<400&&!window.__allLoaded;i++){await new Promise(r=>setTimeout(r,25))}})}
 const R=await pg.evaluate(async({NS,save,dr})=>{const G=window.__game,out=[];if(!save)localStorage.clear();['FIRSTS','BONDS','LIVES','CARCS'].forEach(k=>window[k]&&window[k]._reset&&window[k]._reset());
  const nm=n=>n;let last='',stuck=0,fin=0,frames=0;const meta=()=>{const S=G.SEA||{};return{num:S.num,ep:S.ep,sc:G.scene,box:(S.elim||[]).slice(),dead:(S.dead||[]).slice(),dim:S.dim&&S.dim.n,stuck:S.stuck,teams:G.teams.map(t=>t.chars.map(c=>c.n)),tone:window.FIRSTS&&FIRSTS.tone(),known:window.FIRSTS&&FIRSTS.known()}};
  window.__raw=l=>{window.__n0=l.map(q=>q.id)};
  window.__ps=l=>{const m=meta();if(window.__n0&&window.__n0.length!==l.length)out.push({kind:'net',ids:window.__n0,left:l.map(q=>q.id),...m});l.forEach((s,i)=>out.push({kind:'scene',first:i===0,id:s.id,bg:s.bg,trip:s.trip,who:Object.entries(s.cs||{}).map(([k,c])=>c&&c.n),lines:(s.lines||[]).map(q=>(q.who==='host'?'Host':(s.cs[q.who]||{}).n||'??'+q.who)+': '+q.say),...m}))};
  G.VMODE='off';G.setMode('cpu');if(!save)G.newSeason();else G.newSeason();
  const T0=Date.now();
  while(fin<NS){window.__tick();const q=window.__q.splice(0);if(!q.length)return{out,err:'no frame',scene:G.scene};q.forEach(f=>f(performance.now()));frames++;const s=G.scene;if(s!==last){stuck=0;if(s==='final'){fin++;out.push({kind:'final',...meta()})}if(!['story','play'].includes(s))out.push({kind:'go',s,...meta()});last=s}else stuck++;
   if(stuck>9000)return{out,err:'stuck on '+s,frames};
   if(s==='play'){const e=G.ev;if(e&&!e.done&&!e.__k){e.__k=1;const w=Math.random();const d=[0,1].map(()=>Math.random()<dr);G.P.forEach((p,i)=>{if(d[i])p.c.dead=true});e.result={winner:d[0]&&d[1]?-1:d[0]?1:d[1]?0:w<.45?0:w<.9?1:-1};e.done=true;e.post=2;out.push({kind:'event',id:e.id,who:G.P.map(p=>p.c.n),d,...meta()})}}
   else if(s==='result'&&G.ev&&!G.ev.__q){G.ev.__q=1;out.push({kind:'quip',t:G.ev.quip,...meta()})}
   if(s==='chooser'){const CH=G.CH;const done=G.teams[0].chars.length>=CH.size&&G.teams[1].chars.length>=CH.size;if(!done&&CH.turn===0){const A=G.active().filter(c=>!G.teams[0].chars.includes(c)&&!G.teams[1].chars.includes(c));if(A.length)G.chooserPick(CH.turn,A[Math.floor(Math.random()*A.length)]);continue}}
   if(s==='datevote'&&!window.__dv){window.__dv=1;const D=BONDS.DN;out.push({kind:'vote',c:D.c.map(q=>[q.a,q.b,+q.chem.toFixed(1)]),...meta()})}if(s!=='datevote')window.__dv=0;
   if(s==='play')continue;
   if(G.primary)G.primary();else if(stuck>20&&stuck%20===0&&G.btns.length)G.btns[Math.floor(Math.random()*G.btns.length)].fn();
   if(frames%400===0)await new Promise(r=>setTimeout(r,0));if(Date.now()-T0>480000)return{out,err:'time',frames}}
  await new Promise(r=>setTimeout(r,900));const sv={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);sv[k]=localStorage.getItem(k)}return{out,frames,save:sv}},{NS:+NS,save,dr:dr?+dr:.2}).catch(e=>({err:e.message}));
 fs.writeFileSync(outf,JSON.stringify(R));console.log(outf,'err',R.err||'none','items',(R.out||[]).length,'frames',R.frames,'pageerrors',[...new Set(errs)].slice(0,6));await b.close()})();
