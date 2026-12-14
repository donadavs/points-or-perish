// Plays a real CPU season through the UI, forcing every eligible episode to be a trip.
const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{const R=Math.random;Math.random=function(){const s=new Error().stack||'';const L=s.split('\n')[2]||'';if(window.__dbg)window.__dbg.push(L.trim().slice(0,40));return /startEpisode/.test(L)?0.1:R()}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3000);
const box=await p.evaluate(()=>{const r=document.getElementById('c').getBoundingClientRect();return {x:r.x,y:r.y,s:r.width/960}});
const click=(x,y)=>p.mouse.click(box.x+x*box.s,box.y+y*box.s);
await click(710,387); // Season 1: 1 Player vs CPU (title button, 960x540 canvas coords)
let lastSc='',stuck=0;const log=[];let lastKey='';
const step=async()=>{await p.evaluate(()=>{const G=window.__game;if(G.scene==='chooser'&&G.CH&&G.CH.turn===0){const t=G.teams,c=G.ROSTER.find(x=>!t[0].chars.includes(x)&&!t[1].chars.includes(x)&&!(G.SEA.elim||[]).includes(x.n));if(c&&t[0].chars.length<G.CH.size)G.chooserPick(0,c)}});
  if(await p.evaluate(()=>window.__game.scene==='naming'))await click(260,278);
  await p.keyboard.press('Enter');await p.keyboard.down('KeyW');await p.waitForTimeout(120);await p.keyboard.up('KeyW');
  const st=await p.evaluate(()=>{const G=window.__game,S=G.SEA||{};return {sc:G.scene,ep:S.ep,trip:S.trip,ev:G.ev&&G.ev.id}});
  const k=`${st.ep}|${st.trip}|${st.sc}|${st.ev}`;if(k!==lastKey){log.push(k);lastKey=k}return st};
let st;do{st=await step()}while(st.sc!=='intro');
const ids=(process.argv[3]||'').split(',');
for(const id of ids){
  await p.evaluate(id=>{const G=window.__game;G.SEA.ep=1;G.SEA.eps=Math.max(G.SEA.eps,6);window.__dbg=[];G.SEA.usedLoc=Object.keys(POP.LOC_EVENTS).filter(x=>x!==id);G.startEpisode()},id);
  const t0=Date.now();let played=false;
  while(Date.now()-t0<60000){st=await step();if(st.sc==='play'&&st.trip){if(!played)await p.screenshot({path:`/tmp/trip_${id}.png`});played=true}if(played&&st.sc==='result')break}
  console.log(await p.evaluate(()=>JSON.stringify([...new Set((window.__dbg||[]).slice(0,30))])));console.log(id,played?'played':'NOT PLAYED',JSON.stringify(st));
}
console.log(log.filter(x=>!/story|chooser/.test(x)).join('\n'));console.log('errors',JSON.stringify(errs.slice(0,8)));await b.close()})();
