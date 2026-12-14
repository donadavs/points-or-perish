/* Bot test: how evenly are story scenes picked?
   node tools/scene-frequency.js [--seasons 60]
   Simulates many seasons with random casts (random 12 of the roster, random results, deaths and eliminations) and calls
   the game's own scene picker the way an episode does. Reports how often each scene played and flags any scene
   that played far more than the average for scenes that were eligible about as often. */
const path=require('path');let PW;try{PW=require('playwright')}catch(e){PW=require('/opt/node22/lib/node_modules/playwright')}
const args=process.argv.slice(2);let seasons=60;for(let i=0;i<args.length;i++)if(args[i]==='--seasons')seasons=+args[++i];
(async()=>{const b=await PW.chromium.launch({executablePath:require('fs').existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined});
 const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html')+'?all=1');await pg.waitForFunction(()=>window.__allLoaded,null,{timeout:30000}).catch(()=>{});await pg.waitForTimeout(300);
 const r=await pg.evaluate((seasons)=>{const G=window.__game,POP=window.POP;G.SEEN={};const plays={},elig={};
  const ids=G.EVENTS.map(f=>f().id);const R=G.ROSTER.filter(c=>!c.off);const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const PH=[['between'],['team_comp','after_team_pick'],['pre_event'],['mid_event'],['post_event'],['post_elimination']];
  for(let s=0;s<seasons;s++){G.USED=new Set();const cast=R.slice().sort(()=>Math.random()-.5).slice(0,12);const elim=[];
   for(let ep=1;ep<=6;ep++){const live=cast.filter(c=>!elim.includes(c.n));const half=Math.ceil(live.length/2);
    const teams=[{name:'Red Rockets',col:'#f25f5c',chars:live.slice(0,half),score:Math.floor(Math.random()*9),next:0},{name:'Blue Bananas',col:'#2f80ed',chars:live.slice(half),score:Math.floor(Math.random()*9),next:0}];
    const evIdx=Math.floor(Math.random()*ids.length),w=Math.random()<.5?0:1,died=Math.random()<.3?[rnd(live)]:[];
    const P=[{c:rnd(teams[0].chars),ctrl:'cpu'},{c:rnd(teams[1].chars),ctrl:'cpu'}];
    POP._setState({teams,P,evIdx,CH:null,SEA:{num:s+1,ep,eps:6,elim:elim.slice(),dead:[],used:[],lastOut:elim[elim.length-1]||null,rez:null},LOG:[{res:w,ev:G.EVENTS[evIdx](),diedC:died}],ev:G.EVENTS[evIdx]()});
    for(const ph of PH){if(ph[0]==='post_elimination'&&!elim.length)continue;const evm={};ph.forEach(p=>evm[p]=ids[evIdx]);
     // eligibility: which unseen-this-season scenes could be cast right now
     const sc=G.pickScenes(ph,1,evm);sc.forEach(x=>{plays[x.id]=(plays[x.id]||0)+1})}
    if(ep<6&&live.length>4)elim.push(rnd(live).n)}}
  return{plays,total:Object.values(plays).reduce((a,b)=>a+b,0),scenes:window.STORY_DATA.scenes.map(s=>({id:s.id,phase:s.phase,named:Object.values(s.roles||{}).some(r=>r.name||r.name_in)}))}},seasons);
 await b.close();
 const P=r.plays,S=r.scenes;const g=S.filter(s=>!s.named),n=S.filter(s=>s.named);
 const stat=L=>{const v=L.map(s=>P[s.id]||0),played=v.filter(x=>x>0);const mean=played.reduce((a,b)=>a+b,0)/Math.max(1,played.length);return{count:L.length,played:played.length,mean:+mean.toFixed(2),max:Math.max(0,...v)}};
 console.log(`Scenes picked: ${r.total} over ${seasons} seasons`);
 const sg=stat(g),sn=stat(n);
 console.log(`Generic (any cast) scenes: ${sg.played}/${sg.count} played at least once, avg ${sg.mean} plays each, most ${sg.max}`);
 console.log(`Named / pair scenes:       ${sn.played}/${sn.count} played at least once, avg ${sn.mean} plays each, most ${sn.max}`);
 const byPh={};S.forEach(s=>{const k=s.phase+(s.named?'/named':'/generic');(byPh[k]=byPh[k]||[]).push(s)});const phMean={};
 console.log('\nPer phase (scenes that played / pool, avg plays):');for(const[k,L]of Object.entries(byPh).sort()){const st=stat(L);phMean[k]=st.mean;if(st.played)console.log(`  ${k.padEnd(32)} ${String(st.played).padStart(4)}/${String(L.length).padEnd(5)} avg ${st.mean}  most ${st.max}`)}
 // compare each scene with others in the same phase and kind: a small pool repeats evenly, which is fine
 const flag=S.filter(s=>(P[s.id]||0)>Math.max(4,2.5*phMean[s.phase+(s.named?'/named':'/generic')]));
 const hist={};for(const s of g){const k=P[s.id]||0;hist[k]=(hist[k]||0)+1}console.log('Generic scenes by play count:',JSON.stringify(hist));
 if(flag.length){console.log(`\nFLAGGED: ${flag.length} scene(s) played far more than average:`);flag.slice(0,30).forEach(s=>console.log(`  ${s.id} (${s.phase}): ${P[s.id]}`));process.exitCode=1}else console.log('\nOK: no scene plays far more than average.');
 if(errs.length)console.log('page errors',errs.slice(0,5));
})();
