/* "Previously, on Points or Perish" (Dave, 24 Dec 2026): when the game is opened again and Play is pressed, a short
   recap in old-film sepia plays first, read by the Narrator, and then the season carries on.
   - Once per launch: the first Play after the game opens, and only when at least MIN events have been finished
     (all seasons together), so there is something to tell (Dave).
   - It works like the news (Dave): everything that happened becomes a short headline with a size (big, 1 to 5), and the
     most newsworthy ones are told: up to OLD major ones from past seasons, then up to NOW current ones, then the score.
     Current news fades by the episode; old news only counts when it was major (big 4 or 5).
   - Headlines come from: season winners, deaths, event wins, Loser Box trips, Golden Buttons and rescues (archive.js's
     records), any story scene with recap:'One short sentence.' (recapW is its size, recapHost:1 shows Clipboard too),
     and the long stories in arcs.js and bonds.js (CARCS.news / BONDS.news: {text, who, season, ep, big, bg, open};
     open means it is still so today, which makes it current). Those two tell their own stories, so don't mark them again.
   - It only reads saves (pop_season, and archive.js's pop_history_live and pop_history). It writes nothing.
   - Vote results that haven't been shown yet (SEA.pend) are never mentioned, so nothing is spoiled.
   - Tap or Enter goes to the next picture, Skip goes straight to the game. Both cut the Narrator short.
   Hook: the Play button in index.html's title scene calls RECAP.open(save, start). ?norecap=1 turns it off. */
(function(){
const G=window.__game;if(!G||!G.SCN||!window.POP)return;
const {g,shp,rr,ell,txt,drawChar,BGS}=G,W=960,H=540,FONT=POP.FONT||'"Patrick Hand",cursive';
const NAR={n:'Narrator',nar:1},CAP=440,FLOOR=412,COLOR=.9,MIN=3,OLD=3,NOW=4;/* COLOR: seconds for the color to come back at the end */
let R=null,used=/[?&]norecap=1/.test(location.search),bgCache=null,vig=null;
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

/* ---------- headlines ----------
   One headline: {say, season, ep, big, kind, bg, who:[names], plate, mood, pose, open}. */
const someone=n=>who(n)||(G.CAMEOS||[]).find(c=>c.n===n)||null;/* guest objects aren't in the roster */
const stop=n=>/[.!?]$/.test(n)?n:n+'.';/* some team names end in an exclamation mark */
const names=L=>list(L.map(n=>(someone(n)||{}).name).filter(Boolean));
const flat=r=>Object.keys((r&&r.eps)||{}).map(Number).sort((a,b)=>a-b).flatMap(ep=>((r.eps[ep]||{}).log||[]).map(x=>({...x,ep})));

/* what one season's record has to tell. now: the season being played (Loser Box, wins and Golden Buttons are only news then) */
function fromLog(log,season,now,sea){const H=[],add=o=>H.push({season,...o});
  const dead=log.filter(x=>x.k==='e').flatMap(x=>(x.p||[]).filter((n,i)=>(x.x||[])[i]&&who(n)).map(n=>({n,x})));
  if(dead.length){const last=dead[dead.length-1],D=[...new Set(dead.map(d=>d.n))].slice(-3),all=new Set(dead.map(d=>d.n)).size;
    add({kind:'death',ep:last.x.ep,big:all>2?4:3,bg:last.x.e&&last.x.e.id,who:D,mood:'dead',
      say:all>3?`${all} contestants died, including ${names(D)}.`:all>1?`${names(D)} died.`:`${names(D)} died in ${last.x.e.n}.`})}
  for(const x of log){
    if(x.k==='s'&&x.m)add({kind:'story',ep:x.ep,big:x.mw||2,bg:x.b,who:(x.mh?['host']:[]).concat(Object.values(x.c||{})).slice(0,3),say:x.m,mood:'surprised'});
    else if(x.k==='r'&&who(x.n))add({kind:'back',ep:x.ep,big:3,bg:'stage',who:[x.n],say:`${names([x.n])} escaped the Loser Box.`,mood:'happy',pose:'cheer'});
    else if(now&&x.k==='e'&&x.g&&who(x.g))add({kind:'gold',ep:x.ep,big:2,bg:'stage',who:[x.g],say:`${names([x.g])} found a Golden Button.`,mood:'happy',pose:'cheer'})}
  if(now){const e=log.filter(x=>x.k==='e').pop();
    if(e&&e.e){const w=e.r===0||e.r===1?e.p[e.r]:null;if(w?who(w)&&!(e.x||[])[e.r]:(e.p||[]).every((n,i)=>who(n)&&!(e.x||[])[i]))
      add({kind:'event',ep:e.ep,big:2.5,bg:e.e.id,who:w?[w]:e.p,say:w?`${names([w])} won ${e.e.n}.`:`${names(e.p)} tied in ${e.e.n}.`,mood:w?'happy':'surprised',pose:w?'cheer':'stand'})}
    const flung=log.filter(x=>x.k==='o'&&(sea.elim||[]).includes(x.n)&&who(x.n)),F=[...new Set(flung.map(x=>x.n))],D=F.slice(-3);
    if(F.length)add({kind:'box',ep:flung[flung.length-1].ep,big:2.5,bg:'elim',who:D,mood:'sad',say:F.length>3?`${F.length} contestants are in the Loser Box.`:`${names(D)} went into the Loser Box.`})}
  return H}

function winners(num,name,cs,score,close){return{kind:'win',season:num,ep:99,big:close?5:4,bg:'stage',plate:name,who:cs,mood:'happy',pose:'cheer',say:`${name} won Season ${num}${score?`, ${score}`:''}.`}}

/* arcs.js and bonds.js: their own headlines, or where the latest story stands if they have none */
function stories(){return[window.CARCS,window.BONDS].flatMap(S=>{try{if(!S)return[];
    const L=S.news?S.news():(S.recap?S.recap(1):[]).map(a=>({...a,big:4}));
    return(L||[]).filter(a=>a&&a.text&&(a.who||[]).every(n=>n==='host'||someone(n))).map(a=>({kind:'tale',season:a.season,ep:a.ep||0,big:a.big||3,bg:a.bg||'stage',who:(a.who||[]).slice(0,4),say:a.text,open:!!a.open,mood:a.mood||'surprised'}))}
  catch(e){console.error('recap',e);return[]}})}

function headlines(sea,log){const H=[...fromLog(log,sea.num,true,sea),...stories()],old=oldSeasons().filter(r=>r.num!==sea.num);
  for(const r of old){H.push(...fromLog(flat(r),r.num,false,sea));const f=r.fin;
    if(f&&f.w>=0)H.push(winners(r.num,f.t[f.w],((f.ch||[])[f.w]||[]),`${f.s[f.w]} to ${f.s[1-f.w]}`,Math.abs(f.s[0]-f.s[1])<2))}
  /* seasons won before they were recorded */
  for(const c of sea.champs||[])if(c.num!==sea.num&&c.team!=='Tie'&&!old.some(r=>r.num===c.num&&r.fin))H.push(winners(c.num,c.team,[],''));
  const saved=((sea.rez||{}).gold||[]).map(q=>q.n).filter(who);
  if(saved.length&&!sea.done)H.push({kind:'goldback',season:sea.num,ep:0,big:3,bg:'recovery',who:saved.slice(0,3),mood:'happy',pose:'cheer',say:`${saved.length>1?'Golden Buttons':'A Golden Button'} brought back ${names(saved)}.`});
  const lost=((sea.rez||{}).failed||[]).filter(n=>(sea.dead||[]).includes(n)&&who(n));
  if(lost.length&&!sea.done)H.push({kind:'lost',season:sea.num,ep:0,big:4,open:true,bg:'recovery',who:lost.slice(0,3),mood:'dead',say:lost.length>3?`${lost.length} contestants could not be revived.`:`${names(lost)} could not be revived.`});
  return H}

/* the news desk: the most newsworthy first, no more than a few of a kind, then told in the order they happened */
function choose(L,n,score,cap){const count={},out=[],said=new Set();
  for(const h of L.map(h=>({h,s:score(h)})).sort((a,b)=>b.s-a.s).map(o=>o.h)){if(out.length>=n)break;const k=h.kind;if(said.has(h.say)||(count[k]||0)>=(cap[k]||1))continue;said.add(h.say);count[k]=(count[k]||0)+1;out.push(h)}
  return out.sort((a,b)=>(a.season||0)-(b.season||0)||(a.ep||0)-(b.ep||0))}

let crew=[];/* a few team members, for news that happened to everybody */
function newsBeat(h,num){return{bg:h.bg||'stage',say:h.say,draw(t){
  plate(h.plate||(h.season!==num?`Season ${h.season}`:h.ep>0?`Episode ${h.ep}`:'Season premiere'),h.plate?`Season ${h.season}`:'');
  const L=h.who.map(n=>n==='host'?n:someone(n)).filter(Boolean).slice(0,4),on=L.length||h.kind==='win'?L:crew,box=h.bg==='elim',gap=on.length>3?180:box?180:230,mid=box?390:W/2;
  on.forEach((c,k)=>{const x=mid+(k-(on.length-1)/2)*gap;if(c==='host'){G.host(x,FLOOR-30,1.05,false);tag('Clipboard',x);return}
    const up=h.pose==='cheer';drawChar(c,x,FLOOR-(up?Math.abs(Math.sin(t*6+k))*12:0),{s:on.length>3||box?1.15:1.35,dead:false,dir:x>mid?-1:1,mood:h.mood||'surprised',pose:up&&Math.sin(t*6+k)>0?'cheer':'stand'});tag(c.name,x)})}}}

function scoreBeat(teams,say){return{bg:'stage',say,draw(t){teams.forEach((tm,i)=>{const cx=i?700:260,L=tm.cs.slice(0,4),gap=L.length>3?84:104;
    shp(rr(cx-185,70,370,92,16),'#fffdf5',4);txt(tm.name,cx,100,fit(tm.name,340,30),'#111');txt(points(tm.score),cx,137,28,'#111');
    L.forEach((c,k)=>drawChar(c,cx+(k-(L.length-1)/2)*gap,FLOOR+10,{s:.95,dead:false,dir:i?-1:1,mood:'happy',pose:'stand'}))})}}}

function beats(sv){const sea=sv.sea,log=logOf(sea);
  const src=sea.soloOn&&sea.realTeams?sea.realTeams.map((t,i)=>({...t,chars:(sea.merged||[]).filter(n=>(sea.origTeam||{})[n]===i)})):sv.teams||[];
  if(src.length<2||finished(sea,log)<MIN)return[];
  const gone=new Set([...(sea.elim||[]),...(sea.dead||[])]);
  const teams=src.map(t=>{const all=(t.chars||[]).map(who).filter(Boolean),live=all.filter(c=>!gone.has(c.n));return{name:t.name,score:t.score||0,cs:live.length?live:all}});
  crew=[teams[0].cs[0],teams[1].cs[0],teams[0].cs[1]].filter(Boolean);
  const [a,b]=teams,d=a.score-b.score,done=(sea.epDone===false?sea.ep-1:sea.ep)||0,at=sea.done?(sea.eps||6):Math.max(1,done);
  /* a finished season's record has already moved to the old seasons, but it is still the latest news */
  const seaLog=sea.done&&!log.length?flat(oldSeasons().filter(r=>r.num===sea.num).pop()):log;
  const H=headlines(sea,seaLog);
  if(sea.done&&d)H.push({...winners(sea.num,teams[d>0?0:1].name,teams[d>0?0:1].cs.map(c=>c.n),`${Math.max(a.score,b.score)} to ${Math.min(a.score,b.score)}`),big:6});
  if(sea.done&&sea.soloChamp&&who(sea.soloChamp.n))H.push({kind:'star',season:sea.num,ep:98,big:3,bg:'stage',who:[sea.soloChamp.n],mood:'happy',pose:'cheer',say:`${names([sea.soloChamp.n])} was the solo star.`});
  const now=h=>h.open||h.season===sea.num,fresh=!sea.done&&done<2;
  const major=H.filter(h=>!now(h)&&(h.big>=4||(fresh&&h.season===sea.num-1&&h.big>=3))),size=h=>h.big*2+(h.season===sea.num-1?(fresh?2:.5):0)+h.season*.01;
  /* one winner among the old news, or two when little else happened */
  let past=choose(major,OLD,size,{tale:2});if(past.length<OLD)past=choose(major,OLD,size,{tale:2,win:2});
  /* small news (big 1) is only for a slow news day */
  const today=H.filter(now),main=today.filter(h=>h.big>1);
  const cur=choose(main.length<3?today:main,past.length?NOW:NOW+1,h=>h.big*2-(h.open?0:Math.max(0,at-h.ep))+h.ep*.01,{story:2,tale:2});
  const L=[...past,...cur].map(h=>newsBeat(h,sea.num));
  if(sea.done)L.push({bg:'stage',say:'Now a new season begins.',draw(t){crew.forEach((c,k)=>drawChar(c,W/2+(k-(crew.length-1)/2)*200,FLOOR,{s:1.3,dead:false,mood:'happy',pose:Math.sin(t*6+k)>0?'cheer':'stand'}))}});
  else L.push(scoreBeat(teams,done<1?`Season ${sea.num} has just begun.`:(d===0?`The score is tied, ${a.score} to ${b.score}.`:`The score is ${Math.max(a.score,b.score)} to ${Math.min(a.score,b.score)} for ${stop(teams[d>0?0:1].name)}`)+(done+1>=(sea.eps||6)?' Now, the final episode.':` Now, episode ${done+1}.`)));
  if(L.length<2)return[];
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
  R.voiced=true;R.wait=1.3+words*.35;
  if(G.VMODE!=='tts')return;
  R.voiced=false;R.wait=1.6;
  G.ttsSay(NAR,s,()=>{if(R!==run||run.i!==i)return;run.voiced=true;if(run.t<words*.2)run.wait=1.3+words*.35/* no working voice: leave time to read */})}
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
  if(R.voiced&&R.t>=R.wait){R.hold+=dt;if(R.hold>.35){next();return}}
  const tap=()=>{if(R&&R.t>.3)next()};
  G.btns.push({x:0,y:0,w:W,h:H,fn:tap});G.primary=tap;button('Skip',W-124,14,108,42,finish)};

window.RECAP={beats,headlines:sv=>headlines(sv.sea,logOf(sv.sea)),
  /* true: the recap is playing and will call start() when it ends. false: nothing to show, carry on. */
  open(sv,start){if(used)return false;used=true;let L=[];try{if(sv&&sv.sea)L=beats(sv)}catch(e){console.error('recap',e)}
    if(L.length<2)return false;R={L,start,i:0,t:0,hold:0,wait:2,voiced:true,out:null,ft:0,fl:0,jy:0,marks:[]};nudge(false);G.go('recap');show(0);return true}};
})();
