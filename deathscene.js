/* The big death moment (Dave, 24 Dec 2026).
   When a contestant dies during an event, the game slows to a crawl, the screen slowly turns red, the camera moves in on
   them, and everybody else comes in from both sides, gasping and horrified. Unless somebody hated them: they are not sorry.
   - The event stands still while it plays (no updates, no controls, no timer), so it never costs the player anything, and
     nobody else can die in the meantime. Afterwards the event picks up speed again over a moment.
   - If somebody is talking, the red and the slow motion begin, but the crowd waits until they have finished.
   - Every death gets it, at every stage of the cast's lives. Contestants saved by their power (c.saved) do not.
   - Who comes: everybody who has joined, is alive and is not in the Loser Box, except the two who are competing. And the host.
   - Who hated them comes from bonds.js, so that it fits the scenes afterwards. During the first deaths (firsts.js) nobody is
     pleased: whoever hated them only looks away.
   - One slow, steady red. Nothing here may flash.
   Hooks in index.html: frame() asks speed(), play() calls step(), watch(), pre(), post() and draw(). commentary.js waits while on().
   If anything in here fails, it switches itself off and the event goes on. Nothing is saved. */
(function(){
const G=()=>window.__game,W=960,H=540;
const CRAWL=.09,SIDE=235,IN=1.1,OUT=.8,HOLD=4.4,WAITMAX=8,HOLDMAX=10,EASE=.8;
const OWNMUSIC=['musical_chairs','dance_off'];/* these events switch their own song on and off */
let A=null,last=0,evSeen=null,known=[],after=9,broken=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},back=t=>{t=clamp(t,0,1)-1;return 1+t*t*(2.4*t+1.4)};
const sfx=(n,o)=>{try{const a=G().demoState.get().AC;if(a&&window.SFX&&SFX.has(n))SFX.play(n,o)}catch(e){}};
const gate=on=>{try{if(window.MUSIC&&!OWNMUSIC.includes(evSeen&&evSeen.id))MUSIC.gate(on)}catch(e){}};
function stop(){if(A){A=null;gate(true)}after=0}
function safe(f,d){return(...a)=>{if(broken)return d;try{return f(...a)}catch(e){console.error(e);broken=true;stop();return d}}}
const live=()=>!!A&&G().scene==='play'&&G().ev===A.ev;
const on=()=>!broken&&live();

/* ---------- who feels what ---------- */
/* 1: glad to see them go. The most hostile few only, the rest of the crowd is always horrified. */
function hates(a,d){const B=window.BONDS;if(!B||B.near(a,d)||B.family(a,d))return false;const f=B.feel(a,d);return f<=-2||f<0&&B.rel(a,d)<=-2||f<=-1&&B.rival(a,d)}
function crowd(dead){const g=G(),B=window.BONDS,feel=c=>B?Math.max(...dead.map(d=>B.feel(c.n,d.n)+(B.near(c.n,d.n)?14:0))):0;
  const L=g.active().filter(c=>!c.dead&&!g.P.some(p=>p.c===c)).map(c=>({c,f:feel(c)})).sort((p,q)=>q.f-p.f);
  const foes=L.filter(q=>dead.every(d=>hates(q.c.n,d.n))).slice(-Math.max(1,Math.min(3,Math.floor(L.length/5))));foes.forEach(q=>q.foe=1);
  /* the front row: whoever loved them the most, and whoever did not */
  const R=[...foes,...L.filter(q=>!q.foe)];if(foes.length&&R.length>foes.length)R.unshift(R.splice(foes.length,1)[0]);
  const sides=[[],[{host:1,f:0}]];R.forEach((q,i)=>sides[i%2].push(q));
  sides.forEach((S,si)=>{const n=S.length;let best=null;for(let c=2;c<=6;c++){const r=Math.ceil(n/c),dy=Math.min(118,r>1?350/(r-1):118),s=Math.min(1,(SIDE-14)/c/76,dy/88);if(!best||s>best.s+.001)best={c,r,dy,s}}
    S.forEach((q,k)=>{const row=Math.floor(k/best.c),inRow=Math.min(best.c,n-row*best.c),col=k%best.c,w=(SIDE-14)/best.c,x=7+w*(best.c-inRow)/2+w*(col+.5);
      /* the first of a row stands closest to the middle */
      q.x=si?W-SIDE+x:SIDE-x;q.y=H-10-row*best.dy;q.s=best.s*(q.c?Math.min(1,92/((q.c.h||60)*(q.c.sz||1)),84/((q.c.w||50)*(q.c.sz||1))):.9);/* the big ones are drawn a little smaller, so nobody is hidden */q.row=row;q.side=si;q.at=.05*k;
      q.look=q.foe?0:q.f>=3?'sad':k%2?'surprised':'scared'})});
  return sides.flat().sort((p,q)=>q.row-p.row)}

/* ---------- the moment ---------- */
function watch(){const g=G(),ev=g.ev;if(!ev)return;if(ev!==evSeen){if(A)stop();evSeen=ev;after=9;known=g.P.filter(p=>p.c.dead).map(p=>p.c);return}
  if(A)return;const dead=g.P.map(p=>p.c).filter(c=>c.dead&&!c.saved&&!known.includes(c));if(!dead.length)return;known.push(...dead);if(!g.active().length)return;
  const D=g.demoState.get().DEATHS,at=c=>{const d=D.find(x=>x.c===c),p=d&&(d.at?d.at():[d.x,d.y]);return p&&isFinite(p[0])&&isFinite(p[1])?p:[W/2,360]},pp=dead.map(at),p=[0,1].map(i=>pp.reduce((a,q)=>a+q[i],0)/pp.length);
  const L=crowd(dead),talks=q=>q.c&&!q.foe&&!g.VOICE[q.c.n]&&g.RULES[q.c.n]!=='emoji',cry=L.filter(talks).sort((a,b)=>b.f-a.f)[0];
  A={ev,dead,z:dead.length>1?.1:.45,x:clamp(p[0],0,W),y:clamp(p[1]-50,60,H),t:0,c:0,out:0,k:0,L,cry,every:Math.max(3,Math.ceil(L.length/5)),first:window.FIRSTS&&FIRSTS.tone()===0};gate(false);sfx('doom')}
/* real seconds, not slowed down */
function step(rdt){/* the clock on the wall, so that a slow phone does not make it longer */const n=performance.now();if(n-last<400)rdt=Math.max(rdt,(n-last)/1000);last=n;if(A&&!live())stop();if(!A){after+=rdt;return}const g=G(),dt=rdt*(window.__ts||1);A.t+=dt;
  if(!A.c){/* whoever is talking may finish first */if(A.t>.45&&(!g.vBusy()||A.t>WAITMAX)){A.c=.001;sfx('crowd_gasp')}}
  else if(!A.out){A.c+=dt;if(A.cry&&!A.said&&A.c>1.2){A.said=1;g.voice(A.cry.c,cryText(),'death'+A.dead[0].n)}if(A.c>HOLD&&(!g.vBusy()||A.c>HOLDMAX))A.out=.001}
  else{A.c+=dt;A.out+=dt;if(A.out>=OUT){stop();return}}
  A.k=ease(A.t/IN)*(1-ease(A.out/OUT))}
const cryText=()=>A.dead.length>1?'No!':A.dead[0].name+'!';
/* how fast the world moves */
function speed(){if(A&&!live())stop();if(!A)return 1;return A.out?1-(1-CRAWL)*(1-ease(A.out/OUT)):1-(1-CRAWL)*ease(A.t/.35)}
/* the event comes back gently, so that nobody is caught out */
const pace=()=>after<EASE?.25+.75*ease(after/EASE):1;

function pre(){const{g}=G();g.save();if(!A)return;A.in=1;const z=1+A.z*A.k,tx=clamp(W/2-z*A.x,W-SIDE-W*z,SIDE),ty=clamp(300-z*A.y,H-H*z,0);g.translate(tx*A.k,ty*A.k);g.scale(z,z)}
/* the one who is still in the event sees it too */
const mood=(c,o)=>!A||!A.in||o.kit||c.dead||!G().P.some(p=>p.c===c)?o:{...o,mood:A.dead.some(d=>hates(c.n,d.n))?'grit':'scared'};
function post(){if(A)A.in=0;G().g.restore()}
const tear=(x,y,s,q)=>{const{shp,ell}=G();shp(ell(x,y+q*26*s,3*s,4.5*s,8),'#74c0fc',1.5)};
const GASP=['*gasp*','No!','Oh no!','*gasp*'],FOE=['Hmph.','Oh well.','Bye.','Heh.'];
function draw(){if(!A)return;const g0=G(),{g,txt,drawChar}=g0,k=A.k,a=A.t;
  g.save();g.globalAlpha=1;g.globalCompositeOperation='multiply';g.fillStyle=`rgba(226,38,44,${(.8*k).toFixed(3)})`;g.fillRect(-20,-20,W+40,H+40);g.globalCompositeOperation='source-over';
  [0,1].forEach(i=>{const x0=i?W:0,x1=i?W-SIDE-90:SIDE+90,q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,`rgba(92,12,22,${(.92*k).toFixed(3)})`);q.addColorStop(.7,`rgba(92,12,22,${(.7*k).toFixed(3)})`);q.addColorStop(1,'rgba(92,12,22,0)');g.fillStyle=q;g.fillRect(Math.min(x0,x1),0,SIDE+90,H)});g.restore();
  if(!A.c)return;const words=[];
  A.L.forEach((q,n)=>{const e=back((A.c-q.at)/.5)*(1-ease(A.out/OUT));if(e<=0)return;const x=q.x+(q.side?1:-1)*(1-e)*(SIDE+60),dir=q.side?-1:1;
    if(q.host){g0.host(x,q.y-64*q.s*.95,q.s*.95,false);return}
    const jump=q.foe?0:Math.max(0,Math.sin(clamp((A.c-q.at-.35)/.35,0,1)*Math.PI))*14*q.s;
    drawChar(q.c,x,q.y-jump,{s:q.s,dir:q.foe?-dir:dir,dead:false,mood:q.foe?(A.first?'grit':'happy'):A.c<1.4&&q.look==='sad'?'surprised':q.look,pose:'stand',t:a,talk:q===A.cry&&A.said&&g0.vBusy()});
    const top=g0.headOf(q.c,x,q.y,q.s);
    if(q.look==='sad'&&A.c>1.4){const h=(q.c.h||60)*q.s*(q.c.sz||1);[-1,1].forEach((m,i)=>tear(x+m*11*q.s,q.y-(q.c.st?0:24*q.s)-h*.5+6*q.s,q.s,((a*.8+i*.5)%1)))}
    if(q===A.cry){if(A.c>1.2)words.push([cryText(),x,top.y-6,34,'#fff'])}
    else if(q.foe){if(A.c>1.8)words.push([A.first?FOE[0]:FOE[n%4],x,top.y-4,20,'#ffd23f'])}
    else if(n%A.every===1&&A.c>.4&&A.c<2.6)words.push([GASP[Math.floor(n/A.every)%4],x,top.y-4,20,'#fff'])});
  g.save();g.globalAlpha=1-ease(A.out/OUT);words.forEach(([s,x,y,z,col])=>{g.font=`${z}px ${window.POP&&POP.FONT||'sans-serif'}`;const w=g.measureText(s).width/2+8;txt(s,clamp(x,w,W-w),Math.max(66,y),z,col,'center',5)});g.restore()}

window.DEATHSCENE={on,waiting:()=>on()&&!A.c,speed:safe(speed,1),pace:safe(pace,1),step:safe(step),watch:safe(watch),pre:()=>{try{pre()}catch(e){console.error(e)}},post,draw:safe(draw),mood,
  hostMood:()=>on()?'scared':null,_hates:hates,get _A(){return A}};
})();
