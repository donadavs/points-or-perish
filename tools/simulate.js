/* Bot playtest for Points or Perish events.
   node tools/simulate.js [eventId ...] [--runs 40] [--file path/to/index.html]
   Draw times force the canvas to finish each frame (otherwise headless Chrome batches many frames into one late spike).
   Runs every event (or the ones named) headless, CPU vs CPU at several skill pairs, and prints a table:
   wins for side 0 / side 1 / ties, death rate, average length, timeouts (no result after 120s) and errors.
   "human" side 0 is simulated with the CPU brain at the given skill. */
const path=require('path');
let PW;try{PW=require('playwright')}catch(e){PW=require('/opt/node22/lib/node_modules/playwright')}
const args=process.argv.slice(2);const opt={runs:40,two:false,file:path.join(__dirname,'..','index.html')};const ids=[];
for(let i=0;i<args.length;i++){if(args[i]==='--runs')opt.runs=+args[++i];else if(args[i]==='--2p')opt.two=true;else if(args[i]==='--file')opt.file=path.resolve(args[++i]);else ids.push(args[i])}
const PAIRS=[['even',.5,.5],['weak human',.15,.5],['strong human',.85,.5],['cpu max',.5,1]];
(async()=>{
 const b=await PW.chromium.launch({executablePath:require('fs').existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined});
 const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto('file://'+opt.file+'?all=1');await pg.waitForFunction(()=>window.__allLoaded,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(300);
 const allIds=ids.length?ids:await pg.evaluate(()=>window.__game.EVENTS.map(f=>f().id));
 const pad=(s,n)=>String(s).padEnd(n);
 console.log(pad('event',26)+pad('matchup',14)+pad('side0 win%',11)+pad('side1 win%',11)+pad('tie%',6)+pad('death%',8)+pad('avg s',7)+pad('timeouts',9)+pad('draw ms',9)+pad('max ms',8)+'errors');
 let heap=null;for(const one of allIds){const out=await Promise.race([pg.evaluate(({ids,runs,PAIRS,two})=>{const G=window.__game,POP=window.POP,res=[];
  const evs=G.EVENTS.filter(f=>!ids.length||ids.includes(f().id));
  const chars=G.ROSTER.filter(c=>!c.off);
  for(const f of evs){const id=f().id;
   for(const [label,s0,s1] of PAIRS){const r={id,label,w0:0,w1:0,tie:0,d0:0,d1:0,len:0,timeout:0,err:[],dms:0,dmax:0,dn:0};
    for(let k=0;k<runs;k++){
     const pick=()=>chars[Math.floor(Math.random()*chars.length)];const a=pick();let c=pick();while(c===a)c=pick();a.dead=c.dead=false;
     const teams=[{name:'Side 0',col:'#f25f5c',chars:[a],score:0,next:0},{name:'Side 1',col:'#2f80ed',chars:[c],score:0,next:0}];
     const P=[{c:a,ctrl:'cpu'},{c,ctrl:'cpu'}];POP._setState({P,teams,mode:two?'2p':'cpu'});
     G.clearDeaths&&G.clearDeaths();const ev=f();POP._setState({ev});const AI=POP.AI,keep={...AI};
     try{ev.init();const ai=ev.ai.bind(ev);ev.ai=(i,dt)=>{AI.skill=i?s1:s0;return ai(i,dt)};
      let t=0;const dt=1/60;for(;t<120&&!ev.done;t+=dt){ev.update(dt);if(Math.floor(t*60)%20===0){const cx=POP.g;cx.getImageData(0,0,1,1);const q=performance.now();ev.draw();G.drawDeaths&&G.drawDeaths();cx.getImageData(0,0,1,1);const e=performance.now()-q;r.dms+=e;r.dn++;if(r.dn>3)r.dmax=Math.max(r.dmax,e)}}
      ev.draw();if(!ev.done)r.timeout++;else{const w=ev.result?ev.result.winner:-1;if(w===0)r.w0++;else if(w===1)r.w1++;else r.tie++}
      if(a.dead)r.d0++;if(c.dead)r.d1++;r.len+=t}catch(e){r.err.push(e.message)}
     Object.assign(AI,keep);a.dead=c.dead=false}
    r.len=+(r.len/runs).toFixed(1);r.dms=+(r.dms/Math.max(1,r.dn)).toFixed(2);r.dmax=+r.dmax.toFixed(1);res.push(r)}}
  return{res,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null}},{ids:[one],runs:opt.runs,PAIRS,two:opt.two}),new Promise(r=>setTimeout(()=>r('HUNG'),240000))]);
 if(out==='HUNG'){console.log(pad(one,26)+'HUNG: no result after 240 s');await pg.reload();await pg.waitForFunction(()=>window.__allLoaded,null,{timeout:20000}).catch(()=>{});continue}heap=out.heap;
 for(const r of out.res){const n=opt.runs;console.log(pad(r.id,26)+pad(r.label,14)+pad(Math.round(100*r.w0/n),11)+pad(Math.round(100*r.w1/n),11)+pad(Math.round(100*r.tie/n),6)+pad(Math.round(50*(r.d0+r.d1)/n),8)+pad(r.len,7)+pad(r.timeout,9)+pad(r.dms,9)+pad(r.dmax,8)+(r.err.length?r.err[0]+` (x${r.err.length})`:''))}
}
 console.log('JS heap after run (MB):',heap);
 if(errs.length)console.log('page errors:',[...new Set(errs)].slice(0,10));
 await b.close()})();
