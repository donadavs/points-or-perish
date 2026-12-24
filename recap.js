/* "Previously, on Points or Perish" (Dave, 24 Dec 2026): when the game is opened again and Play is pressed, a short
   recap in old-film sepia plays first, read by the Narrator, and then the season carries on.
   - Once per launch: the first Play after the game opens, and only when at least MIN events have been finished
     (all seasons together), so there is something to tell (Dave).
   - It can reach back over several seasons: the character arc that moved last (arcs.js, CARCS.recap; bonds.js, BONDS.recap), how last
     season ended if this one has only just begun, then the latest events, the Loser Box and the score.
   - It also retells one or two story moments that stand out (Dave): any story scene with recap:'One sentence.' (and
     recapW 1 to 3, default 2, higher wins; recapHost:1 to show Clipboard too), saved by archive.js, and Golden Button
     rescues. Stories that arcs.js or bonds.js already tell should not be marked as well.
   - It only reads saves (pop_season, and archive.js's pop_history_live and pop_history). It writes nothing.
     Without a history (seasons from before 1.25) it shows just the Loser Box and the score.
   - Vote results that haven't been shown yet (SEA.pend) are never mentioned, so nothing is spoiled.
   - Tap or Enter goes to the next picture, Skip goes straight to the game. Both cut the Narrator short.
   Hook: the Play button in index.html's title scene calls RECAP.open(save, start). ?norecap=1 turns it off. */
(function(){
const G=window.__game;if(!G||!G.SCN||!window.POP)return;
const {g,shp,rr,ell,txt,drawChar,BGS}=G,W=960,H=540,FONT=POP.FONT||'"Patrick Hand",cursive';
const NAR={n:'Narrator',nar:1},CAP=440,FLOOR=412,COLOR=.9,MIN=3;/* COLOR: seconds for the color to come back at the end */
let R=null,used=/[?&]norecap=1/.test(location.search),bgCache=null,vig=null;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const points=n=>`${n} point${n===1?'':'s'}`;
const who=n=>{const c=G.byName(n);return c&&!c.off?c:null};
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const oldSeasons=()=>{const h=load('pop_history');return h&&Array.isArray(h.list)?h.list:[]};

/* everything that finished this season, oldest first. An episode that was left halfway is played again,
   so its event doesn't count yet (the vote results shown at its start do). */
function logOf(sea){const h=load('pop_history_live');if(!h||h.num!==sea.num||!h.eps)return[];
  return Object.keys(h.eps).map(Number).sort((a,b)=>a-b).flatMap(ep=>((h.eps[ep]||{}).log||[])
    .filter(x=>!(sea.epDone===false&&ep>=sea.ep&&!'vor'.includes(x.k))).map(x=>({...x,ep})))}

/* events finished in every season so far. Seasons that were never recorded count as full ones. */
function finished(sea,log){const now=(sea.epDone===false?sea.ep-1:sea.ep)||0,here=sea.done?0:Math.max(now,log.filter(x=>x.k==='e').length);
  return here+Math.max((sea.champs||[]).length*(sea.eps||6),oldSeasons().filter(r=>r.num!==sea.num||sea.done).reduce((n,r)=>n+Object.values(r.eps||{}).filter(e=>(e.log||[]).some(x=>x.k==='e')).length,0))}

/* story moments that stand out: the heaviest first, the newest first among equals; at most n.
   A small one (weight 1) is only told when there is nothing bigger, and never two of them. */
const isMoment=x=>x.k==='r'||(x.k==='s'&&!!x.m),weight=x=>x.k==='r'?3:x.mw||2;
function moments(log,n){return log.filter(isMoment).map((x,i)=>({x,i})).sort((a,b)=>weight(b.x)-weight(a.x)||b.i-a.i).filter((o,k)=>!k||weight(o.x)>1).slice(0,n).map(o=>o.x)}
const someone=n=>who(n)||(G.CAMEOS||[]).find(c=>c.n===n)||null;/* guest objects aren't in the roster */
let crew=[];/* a few team members, for a moment that happened to everybody */
function momentBeat(x,season){const cs=(x.k==='r'?[x.n]:Object.values(x.c||{})).map(someone).filter(Boolean).slice(0,x.mh?2:3);
  if(x.k==='r'&&!cs.length)return null;const L=x.mh?['host',...cs]:cs,back=x.k==='r';
  return{bg:back?'stage':x.b||'stage',say:back?`A Golden Button brought ${cs[0].name} back from the Loser Box.`:x.m,draw(t){
    plate(season?`Season ${season}`:x.ep>0?`Episode ${x.ep}`:'The season premiere','');
    const on=L.length?L:crew;on.forEach((c,k)=>{const px=W/2+(k-(on.length-1)/2)*230;if(c==='host'){G.host(px,FLOOR-30,1.05,false);tag('Clipboard',px);return}
      drawChar(c,px,FLOOR,{s:1.35,dead:false,dir:px>W/2?-1:1,mood:back?'happy':'surprised',pose:back&&Math.sin(t*6)>0?'cheer':'stand'});tag(c.name,px)})}}}
/* what happened in an older season's record */
const oldLog=r=>Object.keys((r&&r.eps)||{}).map(Number).sort((a,b)=>a-b).flatMap(ep=>((r.eps[ep]||{}).log||[]).map(x=>({...x,ep})));

/* the story that moved last in arcs.js (CARCS) or bonds.js (BONDS): up to n moments, ending with where it stands now */
function arcBeats(src,n){let A=[];try{A=src&&src.recap?src.recap(1):[]}catch(e){console.error('recap',e)}const a=A&&A[0];if(!a||!a.text)return[];
  const cs=(a.who||[]).filter(n=>n==='host'||who(n)).slice(0,4);if(!cs.length)return[];
  return[...(a.past||[]),{text:a.text,season:a.season,ep:a.ep}].filter(m=>m&&m.text).slice(-n).map((m,i,L)=>({bg:'stage',say:m.text,draw(t){
    plate(a.title,m.season?`Season ${m.season}`+(m.ep?`, episode ${m.ep}`:''):'');
    cs.forEach((n,k)=>{const x=W/2+(k-(cs.length-1)/2)*(cs.length>3?180:240);if(n==='host'){G.host(x,FLOOR-30,1.05,false);tag('Clipboard',x)}
      else{const c=who(n);drawChar(c,x,FLOOR,{s:1.35,dead:false,dir:x>W/2?-1:1,mood:i===L.length-1&&a.done?'happy':'surprised',pose:'stand'});tag(c.name,x)}})}}))}

/* how the season before this one ended */
function lastSeason(num){const r=oldSeasons().filter(r=>r.num===num-1&&r.fin).pop();if(!r)return null;const f=r.fin;
  return scoreBeat(f.t.map((n,i)=>({name:n,score:f.s[i],cs:((f.ch||[])[i]||[]).map(who).filter(Boolean)})),
    f.w<0?`Last season, ${f.t[0]} and ${f.t[1]} tied with ${points(f.s[0])} each.`:`Last season, ${f.t[f.w]} beat ${f.t[1-f.w]}, ${f.s[f.w]} to ${f.s[1-f.w]}.`,f.w)}

function eventBeat(x){const cs=(x.p||[]).map(who);if(!x.e||!cs[0]||!cs[1])return null;
  const w=x.r===0||x.r===1?x.r:-1,dead=x.x||[],nm=cs.map(c=>c.name);let say;
  if(w<0)say=`In episode ${x.ep}, ${nm[0]} and ${nm[1]} tied in ${x.e.n}.`+(dead[0]&&dead[1]?' Neither of them survived.':'');
  else say=`In episode ${x.ep}, ${nm[w]} ${pick(['beat','defeated','outplayed'])} ${nm[1-w]} in ${x.e.n}.`+
    (dead[w]&&dead[1-w]?' Neither of them survived.':dead[1-w]?` ${nm[1-w]} did not survive.`:dead[w]?` Sadly, ${nm[w]} did not live to celebrate.`:'');
  if(x.g){const f=who(x.g);if(f)say+=` ${f.name} also found a Golden Button.`}
  return{bg:x.e.id,say,draw(t){cs.forEach((c,i)=>{const won=w===i&&!dead[i],hop=won?Math.abs(Math.sin(t*6))*14:0;
    drawChar(c,i?640:320,FLOOR-hop,{s:1.35,dead:false,dir:i?-1:1,pose:won&&Math.sin(t*6)>0?'cheer':'stand',mood:dead[i]?'dead':won?'happy':w<0?'surprised':'sad'});
    tag(c.name,i?640:320)})}}}

function boxBeat(names){const cs=names.map(who).filter(Boolean);if(!cs.length)return null;const show=cs.slice(-3),n=show.map(c=>c.name);
  return{bg:'elim',say:cs.length>3?`The Loser Box has claimed ${cs.length} contestants, including ${list(n)}.`:`The Loser Box has claimed ${list(n)}.`,
    draw(t){show.forEach((c,k)=>{const x=show.length===1?400:240+k*(360/(show.length-1));drawChar(c,x,FLOOR,{s:1.15,dead:false,pose:'stand',mood:'sad'});tag(c.name,x)})}}}

function scoreBeat(teams,say,win){return{bg:'stage',say,draw(t){teams.forEach((tm,i)=>{const cx=i?700:260,L=tm.cs.slice(0,4),gap=L.length>3?84:104;
    shp(rr(cx-185,70,370,92,16),'#fffdf5',4);txt(tm.name,cx,100,fit(tm.name,340,30),'#111');txt(points(tm.score),cx,137,28,'#111');
    L.forEach((c,k)=>drawChar(c,cx+(k-(L.length-1)/2)*gap,FLOOR+10,{s:.95,dead:false,dir:i?-1:1,mood:win===1-i?'sad':'happy',pose:win===i&&Math.sin(t*6+k)>0?'cheer':'stand'}))})}}}

function beats(sv){const sea=sv.sea,out=[],log=logOf(sea);
  const src=sea.soloOn&&sea.realTeams?sea.realTeams.map((t,i)=>({...t,chars:(sea.merged||[]).filter(n=>(sea.origTeam||{})[n]===i)})):sv.teams||[];
  if(src.length<2||finished(sea,log)<MIN)return[];
  const bond=arcBeats(window.BONDS,1);
  /* keep it brief: with a character arc to tell, one moment and one event; without, two of each */
  const pastLog=oldLog(oldSeasons().filter(r=>r.num===(sea.done?sea.num:sea.num-1)).pop()),told=arcBeats(window.CARCS,1).length+bond.length;
  let mom=sea.done?[]:moments(log,told?1:2),old=mom.length?[]:moments(pastLog,1);if(sea.done&&!old.length)old=moments(log,1);
  const arc=[...arcBeats(window.CARCS,bond.length||mom.length||old.length?2:3),...bond],oldB=old.map(x=>momentBeat(x,sea.done?sea.num:sea.num-1));
  const gone=new Set([...(sea.elim||[]),...(sea.dead||[])]);
  const teams=src.map(t=>{const all=(t.chars||[]).map(who).filter(Boolean),live=all.filter(c=>!gone.has(c.n));return{name:t.name,score:t.score||0,cs:live.length?live:all}});
  crew=[teams[0].cs[0],teams[1].cs[0],teams[0].cs[1]].filter(Boolean);
  const [a,b]=teams,d=a.score-b.score,mine=sv.mode!=='2p';
  if(sea.done){out.push(...oldB,...arc);const w=d>0?0:d<0?1:-1;
    out.push(scoreBeat(teams,w<0?`Last season, ${a.name} and ${b.name} tied with ${points(a.score)} each.`:`Last season, ${teams[w].name} beat ${teams[1-w].name}, ${teams[w].score} to ${teams[1-w].score}.`,w));
    out.push({bg:'stage',say:'Now a brand new season is about to begin.',draw(t){const cs=(w<0?a.cs.concat(b.cs):teams[w].cs).slice(0,5);cs.forEach((c,k)=>drawChar(c,W/2+(k-(cs.length-1)/2)*140,FLOOR,{s:1.2,dead:false,mood:'happy',pose:Math.sin(t*6+k)>0?'cheer':'stand'}))}});
  }else{
    const done=(sea.epDone===false?sea.ep-1:sea.ep)||0,evs=log.filter(x=>x.k==='e');
    if(done<2)out.push(...oldB,lastSeason(sea.num));
    out.push(...arc);
    /* moments and events in the order they happened */
    const evShow=evs.slice(arc.length||mom.length>1?-1:-2);
    log.filter(x=>mom.includes(x)||evShow.includes(x)).forEach(x=>out.push(x.k==='e'?eventBeat(x):momentBeat(x)));
    /* only contestants who are still in the box, in the order they went in */
    const flung=[...new Set(log.filter(x=>x.k==='o').map(x=>x.n))].filter(n=>(sea.elim||[]).includes(n));
    out.push(boxBeat(flung.length||log.length?flung:sea.elim||[]));
    const next=`${done+1>=(sea.eps||6)?'It all comes down to the final episode':`Now it is time for episode ${done+1}`}.`;
    const score=d===0?`${a.name} and ${b.name} had ${points(a.score)} each.`:`${a.name} had ${points(a.score)}. ${b.name} had ${points(b.score)}.`;
    const hook=d===0?'Who will break the tie?':!mine?`Can ${d>0?b.name:a.name} catch up?`:d>0?`Can ${a.name} hold on to the lead?`:`Can ${a.name} catch up?`;
    out.push(scoreBeat(teams,done<1?`Season ${sea.num} has only just begun.`:`${score} ${hook} ${next}`,-1));
  }
  const L=out.filter(Boolean);
  L.unshift({card:1,num:sea.num,say:'Previously, on Points or Perish.'});return L}

/* ---------- drawing ---------- */
function fit(s,w,sz){g.font=`${sz}px ${FONT}`;const m=g.measureText(s).width;return m>w?Math.floor(sz*w/m):sz}
function plate(a,b){g.font=`34px ${FONT}`;const w=Math.max(260,g.measureText(a).width+60);shp(rr(W/2-w/2,46,w,b?84:56,14),'#fffdf5',4);txt(a,W/2,74,34,'#111');if(b)txt(b,W/2,108,22,'#111')}
function tag(s,x){g.font=`20px ${FONT}`;const w=g.measureText(s).width+22;shp(rr(x-w/2,FLOOR+2,w,26,12),'#fffdf5',2.5);txt(s,x,FLOOR+16,20,'#111')}
function backdrop(id){const D=POP.BG_DEFS||{},def=D[id]||D[(POP.LOC_EVENTS||{})[id]];/* upside-down places would need everyone on the ceiling */
  const k=BGS[id]&&!(def&&def.flip)?id:'stage';
  if(!G.LOW){g.save();try{BGS[k]()}finally{g.restore()}return}
  /* slow phones: draw each background once and reuse it */
  if(!bgCache||bgCache.k!==k){g.save();try{BGS[k]()}finally{g.restore()}const c=bgCache&&bgCache.c||document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(g.canvas,0,0,W,H);bgCache={k,c}}
  else g.drawImage(bgCache.c,0,0,W,H)}
function titleCard(b,t){g.fillStyle='#1d1712';g.fillRect(0,0,W,H);shp(rr(70,45,W-140,H-90,10),null,5,true,'#e9dcc0');shp(rr(84,59,W-168,H-118,6),null,2,true,'#e9dcc0');
  txt('Previously, on',W/2,175,40,'#e9dcc0');txt('Points or Perish',W/2,255,84,'#fff6df');txt(`Season ${b.num}`,W/2,345,36,'#e9dcc0');
  for(const x of[W/2-190,W/2+190]){g.save();g.translate(x,345);g.rotate(Math.PI/4);g.fillStyle='#e9dcc0';g.fillRect(-7,-7,14,14);g.restore()}}
function caption(s){let sz=27,L;for(;;sz-=2){g.font=`${sz}px ${FONT}`;L=[];let cur='';for(const w of s.split(' ')){const n=cur?cur+' '+w:w;if(cur&&g.measureText(n).width>W-150){L.push(cur);cur=w}else cur=n}L.push(cur);if(L.length<3||sz<20)break}
  g.fillStyle='#1d1712';g.fillRect(0,CAP,W,H-CAP);g.fillStyle='#e9dcc0';g.fillRect(0,CAP,W,3);const lh=sz*1.25,y0=(CAP+H-14)/2-(L.length-1)*lh/2+2;L.forEach((l,k)=>txt(l,W/2,y0+k*lh,sz,'#fff6df'))}
/* old film: everything turns brown, with a flicker, dark edges, dust and scratches. a goes from 1 (film) to 0 (full color). */
function film(a){if(a<=0)return;g.save();
  g.globalAlpha=a;g.globalCompositeOperation='color';g.fillStyle='#a5743c';g.fillRect(-12,-12,W+24,H+24);
  g.globalCompositeOperation='multiply';g.fillStyle='#f6e2bd';g.fillRect(-12,-12,W+24,H+24);
  g.globalCompositeOperation='screen';g.fillStyle='#4a3218';g.fillRect(-12,-12,W+24,H+24);/* faded film: lifts dark places so everyone can be seen */
  g.globalCompositeOperation='source-over';g.globalAlpha=a*(.03+R.fl*.07);g.fillStyle='#2a1a08';g.fillRect(-12,-12,W+24,H+24);
  if(!vig){vig=g.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,W*.62);vig.addColorStop(0,'rgba(35,20,5,0)');vig.addColorStop(1,'rgba(35,20,5,.62)')}
  g.globalAlpha=a;g.fillStyle=vig;g.fillRect(-12,-12,W+24,H+24);
  for(const s of R.marks){g.globalAlpha=a*s.a;if(s.line){g.fillStyle='#fff3d6';g.fillRect(s.x,0,1.5,H)}else{g.fillStyle=s.d?'#2a1a08':'#fff3d6';g.beginPath();g.ellipse(s.x,s.y,s.r,s.r*s.q,s.y,0,Math.PI*2);g.fill()}}
  g.restore()}
/* new dust about 12 times a second, like frames of an old film */
function filmTick(dt){R.ft-=dt;if(R.ft>0)return;R.ft=.08;R.fl=Math.random();R.jy=Math.random()<.12?(Math.random()-.5)*5:0;
  R.marks=Array.from({length:G.LOW?4:9},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.5,q:.4+Math.random()*1.4,d:Math.random()<.6,a:.25+Math.random()*.4}));
  if(Math.random()<.35)R.marks.push({line:1,x:Math.random()*W,a:.12+Math.random()*.2})}
function button(label,x,y,w,h,fn){shp(rr(x+4,y+5,w,h,12),'#111',0);shp(rr(x,y,w,h,12),'#fff6df',3);txt(label,x+w/2,y+h/2,24,'#111');G.btns.push({x,y,w,h,fn})}

/* ---------- running it ---------- */
function show(i){R.i=i;R.t=0;R.hold=0;const s=R.L[i].say,words=s.split(/\s+/).length,run=R;
  R.voiced=true;R.wait=1.6+words*.4;
  if(G.VMODE!=='tts')return;
  R.voiced=false;R.wait=2;
  G.ttsSay(NAR,s,()=>{if(R!==run||run.i!==i)return;run.voiced=true;if(run.t<words*.2)run.wait=1.6+words*.4/* no working voice: leave time to read */})}
/* the last picture ends by turning back to color */
function next(){if(!R||R.out!=null)return;if(R.i+1<R.L.length)show(R.i+1);else R.out=0}
/* the feedback reminder (feedback.js) would cover the picture, so it is hidden until the recap is over */
function nudge(on){const d=document.getElementById('pop-fb-nudge');if(d)d.style.display=on?'':'none'}
function finish(){if(!R)return;const f=R.start;R=null;bgCache=null;nudge(true);f()}
G.SCN.recap=function(dt){if(!R){G.go('title');return}
  R.t+=dt;filmTick(dt);const b=R.L[R.i];
  g.save();g.translate(0,R.jy);
  try{if(b.card)titleCard(b,R.t);else{backdrop(b.bg);b.draw(R.t)}}catch(e){console.error('recap',e)}
  g.restore();
  if(R.out!=null){R.out+=dt;film(1-R.out/COLOR);if(!b.card)caption(b.say);if(R.out>COLOR+.35)finish();return}
  film(1);if(!b.card)caption(b.say);/* on top of the film, so it is easy to read */
  const dip=Math.max(0,1-R.t/.3);if(dip>0){g.fillStyle=`rgba(29,23,18,${dip})`;g.fillRect(-12,-12,W+24,H+24)}
  if(R.voiced&&R.t>=R.wait){R.hold+=dt;if(R.hold>.5){next();return}}
  const tap=()=>{if(R&&R.t>.3)next()};
  G.btns.push({x:0,y:0,w:W,h:H,fn:tap});G.primary=tap;button('Skip',W-124,14,108,42,finish)};

window.RECAP={beats,
  /* true: the recap is playing and will call start() when it ends. false: nothing to show, carry on. */
  open(sv,start){if(used)return false;used=true;let L=[];try{if(sv&&sv.sea)L=beats(sv)}catch(e){console.error('recap',e)}
    if(L.length<2)return false;R={L,start,i:0,t:0,hold:0,wait:2,voiced:true,out:null,ft:0,fl:0,jy:0,marks:[]};nudge(false);G.go('recap');show(0);return true}};
})();
