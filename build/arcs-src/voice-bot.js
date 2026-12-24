/* Full-season bot playthrough for Points or Perish.
   node tools/season-bot.js [--seasons 2] [--2p] [--ts 4] [--file path/to/index.html]
   Plays whole seasons headless with CPUs on both sides, pressing the main button on every screen (and tapping
   something when a screen has no main button). Reports every screen it saw, the season features that fired
   (debut vote, Golden Buttons, Mystery Muffin, guest host, solo phase, title cards...), page errors and stalls. */
const path=require('path');let PW;try{PW=require('playwright')}catch(e){PW=require('/opt/node22/lib/node_modules/playwright')}
const args=process.argv.slice(2);const opt={seasons:2,two:false,ts:4,file:path.join(__dirname,'..','index.html')};
for(let i=0;i<args.length;i++){if(args[i]==='--seasons')opt.seasons=+args[++i];else if(args[i]==='--2p')opt.two=true;else if(args[i]==='--ts')opt.ts=+args[++i];else if(args[i]==='--file')opt.file=path.resolve(args[++i])}
(async()=>{const b=await PW.chromium.launch({executablePath:require('fs').existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined});
 const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push('pageerror: '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>{const V=[{name:'Test English',lang:'en-US',localService:true,default:true,voiceURI:'t'}];let q=[],cur=null,tm=0;window.__say=[];
 const nxt=()=>{if(cur||!q.length)return;cur=q.shift();const u=cur;window.__say.push({s:window.__game&&__game.scene,ep:window.__game&&__game.SEA&&__game.SEA.ep,x:u.text,t:Math.round(performance.now())});u.onstart&&u.onstart({});u.dispatchEvent&&0;tm=setTimeout(()=>{cur=null;u.onend&&u.onend({});nxt()},700+u.text.length*12)};
 class U{constructor(t){this.text=t}addEventListener(k,f){this['on'+k]=f}};
 const S={getVoices:()=>V,speak(u){q.push(u);setTimeout(nxt,5)},cancel(){if(cur){window.__say[window.__say.length-1].cut=1;clearTimeout(tm);const u=cur;cur=null;u.onend&&u.onend({})}q=[]},pause(){},resume(){},addEventListener(){},get speaking(){return!!cur},get pending(){return q.length>0}};
 Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true});window.SpeechSynthesisUtterance=U});
 await pg.goto('file://'+opt.file+'?all=1');await pg.waitForFunction(()=>window.__allLoaded,null,{timeout:30000}).catch(()=>{});
 await pg.evaluate(({ts,two})=>{localStorage.clear();window.__ts=ts;window.__fast=6;const G=window.__game;G.setMode(two?'2p':'cpu');G.newSeason();
  window.__bot={scenes:{},feat:{},seasons:0,last:'',since:performance.now(),stall:[],titles:[],log:[]};
  window.__botStep=()=>{const B=window.__bot,G=window.__game,s=G.scene,S=G.SEA,now=performance.now();if(s!==B.last){B.scenes[s]=(B.scenes[s]||0)+1;if(s==='final'&&B.last!=='final')B.seasons++;B.last=s;B.since=now;B.log.push(s);if(B.log.length>40)B.log.shift()}
   if(S){if(S.sub)B.feat['guest host: '+S.sub]=1;if(S.snackDone)B.feat['mystery muffin']=1;if(S.soloOn)B.feat['solo phase']=1;if(S.soloChamp)B.feat['solo star crowned']=1;if(S.qaDone)B.feat['viewer mail']=1;if(S.camDone)B.feat['guest object']=1;
    if(S.tokGiven)B.feat['golden button found']=1;if(S.titles)for(const k in S.titles){const t=`S${S.num}E${k}: ${S.titles[k]}`;if(!B.titles.includes(t))B.titles.push(t)}if(S.bonk&&S.bonk.k)B.feat['bonk gag']=1;if(S.stuckN)B.feat['stuck gag']=1}
   const CE=G.CEo;if(CE&&CE.tk)B.feat['golden button used']=1;if(G.ev&&window.__game.EVENTS&&['sculpture_showdown','splat_portrait','juggle_jamboree'].includes(G.ev.id))B.feat['judged event: '+G.ev.id]=1;
   if(now-B.since>90000){B.stall.push(s);B.since=now}
   if(s==='play'){G.P.forEach(p=>p.ctrl='cpu');return}
   if(s==='chooser'){const CH=G.CH;const done=G.teams[0].chars.length>=CH.size&&G.teams[1].chars.length>=CH.size;if(!done&&(CH.turn===0||G.mode==='2p')){const A=G.active().filter(c=>!G.teams[0].chars.includes(c)&&!G.teams[1].chars.includes(c));if(A.length)G.chooserPick(CH.turn,A[Math.floor(Math.random()*A.length)]);return}}
   if(speechSynthesis.speaking&&now-B.since<60000)return;if(G.primary){G.primary();return}
   if(now-B.since>2500&&G.btns.length){const bt=G.btns[Math.floor(Math.random()*G.btns.length)];bt.fn();B.since=now-1500}};
 },{ts:opt.ts,two:opt.two});
 const t0=Date.now();let done=false;
 while(!done){await pg.waitForTimeout(120);const r=await pg.evaluate(()=>{window.__botStep();return{n:window.__bot.seasons,s:window.__game.scene}}).catch(e=>({n:-1,err:e.message}));
  if(r.err){errs.push('bot: '+r.err);break}if(r.n>=opt.seasons)done=true;if(Date.now()-t0>opt.seasons*7*60000){errs.push('bot: gave up after '+Math.round((Date.now()-t0)/60000)+' min on scene '+r.s);break}}
 const B=await pg.evaluate(()=>window.__bot);const say=await pg.evaluate(()=>window.__say);require('fs').writeFileSync(opt.file.replace('/index.html','')+'-say.json',JSON.stringify(say,null,0));await b.close();
 console.log(`Seasons finished: ${B.seasons} in ${Math.round((Date.now()-t0)/1000)} s (${opt.two?'2 players':'1 player vs CPU'})`);
 console.log('Screens seen:',JSON.stringify(B.scenes));console.log('Features that fired:',Object.keys(B.feat).sort().join(', ')||'none');
 console.log('Episode titles:');B.titles.forEach(t=>console.log('  '+t));
 if(B.stall.length)console.log('STALLS (90 s on one screen):',B.stall.join(', '));
 const u=[...new Set(errs)];if(u.length){console.log('ERRORS:');u.slice(0,15).forEach(e=>console.log('  '+e));process.exitCode=1}else console.log('No page errors.');
 if(B.stall.length||B.seasons<opt.seasons){console.log('last screens:',B.log.join(' > '));process.exitCode=1}
})();
