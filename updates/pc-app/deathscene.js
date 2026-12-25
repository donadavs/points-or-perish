/* The big death moment (Dave, 24 Dec 2026).
   When a contestant dies during an event, the event is NOT interrupted: it goes on in slow motion for about three seconds, in a
   slow red light, while everybody else pops in from the sides and the bottom of the screen, gasping and horrified, and a short
   announcement says who died. Unless somebody hated them: they are not sorry. Then the event is back at full speed.
   - Slow motion is the same for everybody and everything (frame() asks speed()), and the controls keep working.
   - Somebody else dying meanwhile joins the same moment: the announcement names them too, and it lasts a little longer.
   - Whoever would cover a competitor turns nearly see-through. Buttons, team names and timers are drawn on top or left free.
   - Nobody speaks. The commentators finish what they are saying and only talk about it afterwards.
   - Every death gets it, at every stage of the cast's lives. Contestants saved by their power (c.saved) do not.
   - Who comes: everybody who has joined, is alive and is not in the Loser Box, except the two who are competing. And the host.
   - Who hated them comes from bonds.js, so that it fits the scenes afterwards. During the first deaths (firsts.js) nobody is
     pleased: whoever hated them only looks away.
   - One slow, steady red. Nothing here may flash.
   Hooks in index.html: frame() asks speed(), play() calls step(), watch() and draw(), drawChar() asks mood().
   If anything in here fails, it switches itself off and the event goes on. Nothing is saved. */
(function(){
const G=()=>window.__game,W=960,H=540;
const SLOW=.22,LEN=3.2,MORE=2.2,OUT=.6,RED=.42;
let A=null,last=0,evSeen=null,known=[],broken=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},back=t=>{t=clamp(t,0,1)-1;return 1+t*t*(2.7*t+1.7)};
const sfx=(n,o)=>{try{const a=G().demoState.get().AC;if(a&&window.SFX&&SFX.has(n))SFX.play(n,o)}catch(e){}};
function safe(f,d){return(...a)=>{if(broken)return d;try{return f(...a)}catch(e){console.error(e);broken=true;A=null;return d}}}
const live=()=>!!A&&G().scene==='play'&&G().ev===A.ev;
const on=()=>!broken&&live();

/* ---------- who feels what ---------- */
/* glad to see them go. The most hostile few only, the rest of the crowd is always horrified. */
function hates(a,d){const B=window.BONDS;if(!B||B.near(a,d)||B.family(a,d))return false;const f=B.feel(a,d);return f<=-2||f<0&&B.rel(a,d)<=-2||f<=-1&&B.rival(a,d)}
/* places along the left edge, the right edge and the bottom. They lean in, so a part of them stays outside. */
function crowd(dead){const g=G(),B=window.BONDS,feel=c=>B?Math.max(...dead.map(d=>B.feel(c.n,d.n)+(B.near(c.n,d.n)?14:0))):0;
  const L=g.active().filter(c=>!c.dead&&!g.P.some(p=>p.c===c)).map(c=>({c,f:feel(c)})).sort((p,q)=>q.f-p.f);
  const foes=L.filter(q=>dead.every(d=>hates(q.c.n,d.n))).slice(-Math.max(1,Math.min(3,Math.floor(L.length/5))));foes.forEach(q=>q.foe=1);
  const R=[{host:1,f:0},...foes,...L.filter(q=>!q.foe)],n=R.length,bot=Math.min(14,Math.round(n*.34)),ns=[Math.ceil((n-bot)/2),Math.floor((n-bot)/2)];
  const lists=[[],[],[]];R.forEach((q,i)=>{const o=[0,1,2,1,0,2];let k=o[i%6];const cap=[ns[0],ns[1],bot];for(let j=0;j<3&&lists[k].length>=cap[k];j++)k=(k+1)%3;lists[k].push(q)});
  lists.forEach((S,si)=>{const m=S.length;if(!m)return;
    if(si<2){/* below the team names and progress bars, and above the buttons on a phone */const cols=ns[0]>7?2:1,rows=Math.ceil(m/cols),y0=g.TOUCH?400:476,dy=Math.min(100,(y0-205)/Math.max(1,rows-(cols>1?.5:1))),s=clamp(dy/(cols>1?72:92),.42,.82);
      S.forEach((q,k)=>{const col=k%cols,row=Math.floor(k/cols),d=(cols>1?(col?74:22):34)*(cols>1?s/.55:1);q.s=s;q.x=si?W-d:d;q.y=y0-row*dy-(col?dy*.5:0);q.dir=si?-1:1;q.from=[si?1:-1,0];q.rot=si?-.14:.14;q.z=row})}
    else{const gap=Math.min(110,600/m),s=clamp(gap/95,.5,.8);S.forEach((q,k)=>{q.s=s;q.x=W/2+(k-(m-1)/2)*gap;q.y=H+30*s;q.dir=q.x<W/2?1:-1;q.from=[0,1];q.rot=0;q.z=-1})}});
  R.forEach((q,k)=>{const c=q.c;if(c)q.s*=Math.min(1,92/((c.h||60)*(c.sz||1)),84/((c.w||50)*(c.sz||1)));else q.s*=.9;q.at=.1+.35*((k*7)%n)/n;q.a=1;q.look=q.foe?0:q.f>=3?'sad':k%2?'surprised':'scared'});
  return R.sort((p,q)=>q.z-p.z)}

/* ---------- the moment ---------- */
function watch(){const g=G(),ev=g.ev;if(!ev)return;if(ev!==evSeen){A=null;evSeen=ev;known=g.P.filter(p=>p.c.dead).map(p=>p.c);return}
  const dead=g.P.map(p=>p.c).filter(c=>c.dead&&!c.saved&&!known.includes(c));if(!dead.length)return;known.push(...dead);
  if(A&&!live())A=null;
  if(A){A.dead.push(...dead);A.said=A.t;A.end=Math.max(A.end,Math.min(A.t,A.end)+MORE);sfx('crowd_gasp');return}
  const L=crowd(dead);A={ev,dead:dead.slice(),t:0,end:LEN,said:0,k:0,L,pos:{},every:Math.max(3,Math.ceil(L.length/5)),first:window.FIRSTS&&FIRSTS.tone()===0};sfx('doom',{v:.6});sfx('crowd_gasp',{at:.12})}
/* real seconds, not slowed down */
function step(rdt){/* the clock on the wall, so that a slow phone does not make it longer */const n=performance.now();if(n-last<400)rdt=Math.max(rdt,(n-last)/1000);last=n;if(!A)return;if(!live()){A=null;return}
  A.t+=rdt*(window.__ts||1);if(A.t>=A.end+OUT){A=null;return}A.k=ease(A.t/.7)*(1-out())}
const out=()=>ease((A.t-A.end)/OUT);
/* how fast the world moves */
function speed(){if(!on())return 1;return 1-(1-SLOW)*ease(A.t/.25)*(1-out())}
/* the one who is still competing sees it too. This also notes where the competitors are on the screen. */
function mood(c,o,x,y){if(!A||A.draw||!live())return o;const g=G();if(!g.P.some(p=>p.c===c))return o;
  try{const g2=g.g,q=g2.getTransform(),b=g2.canvas.width/W,s=(o.s||1)*(c.sz||1),yy=y-((c.h||60)*.5+12)*s;if(!(o.dead??c.dead)||o.kit)A.pos[c.n]=[(q.a*x+q.c*yy+q.e)/b,(q.b*x+q.d*yy+q.f)/b]}catch(e){}
  return o.kit||c.dead?o:{...o,mood:A.dead.some(d=>hates(c.n,d.n))?'grit':'scared'}}

const tear=(x,y,s,q)=>{const{shp,ell}=G();shp(ell(x,y+q*26*s,3*s,4.5*s,8),'#74c0fc',1.5)};
const GASP=['*gasp*','No!','Oh no!'],FOE=['Hmph.','Oh well.','Bye.','Heh.'];
/* events with something to read at the top (the color to find, what the host says, the question): the announcement goes below it */
const LOW_Y={color_dash:262,host_says:205,snowball_quiz:232,whale_sneeze:215,haunted_candy:190,musical_chairs:222,jump_rope:225};
const names=()=>{const a=A.dead.map(c=>c.name);return a.join(' and ')+' died!'};
function draw(){if(!on())return;A.draw=1;try{draw1()}finally{if(A)A.draw=0}}
function draw1(){const g0=G(),{g,txt,drawChar}=g0,k=A.k,font=z=>{g.font=`${z}px ${window.POP&&POP.FONT||'sans-serif'}`},o=out(),words=[];
  g.save();g.globalCompositeOperation='multiply';g.fillStyle=`rgba(226,38,44,${(RED*k).toFixed(3)})`;g.fillRect(-20,-20,W+40,H+40);g.restore();
  const near=Object.values(A.pos);
  A.L.forEach((q,n)=>{const e=back((A.t-q.at)/.35)*(1-o);if(e<=0)return;const x=q.x+q.from[0]*(1-e)*190,y=q.y+q.from[1]*(1-e)*130,my=q.y-50*q.s;
    q.a+=((near.some(p=>Math.abs(p[0]-q.x)<75&&Math.abs(p[1]-my)<85)?.22:1)-q.a)*.2;
    g.save();g.globalAlpha=q.a;g.translate(x,y);g.rotate(q.rot);
    if(q.host)g0.host(0,-60*q.s,q.s,false);
    else{const s=q.s,c=q.c,hop=q.foe?0:Math.max(0,Math.sin(clamp((A.t-q.at-.3)/.35,0,1)*Math.PI))*12*s;
      if(c.creepy){/* the dark ones need some light behind them */const r=g.createRadialGradient(0,-45*s,4,0,-45*s,62*s);r.addColorStop(0,'rgba(255,236,214,.6)');r.addColorStop(1,'rgba(255,236,214,0)');g.fillStyle=r;g.fillRect(-64*s,-110*s,128*s,128*s)}
      drawChar(c,0,-hop,{s,dir:q.foe?-q.dir:q.dir,dead:false,mood:q.foe?(A.first?'grit':'happy'):q.look==='sad'&&A.t<1?'surprised':q.look,pose:'stand',t:A.t});
      if(q.look==='sad'&&A.t>1){const h=(c.h||60)*s*(c.sz||1);[-1,1].forEach((m,i)=>tear(m*11*s,-(c.st?0:24*s)-h*.5+6*s,s,((A.t*.8+i*.5)%1)))}}
    g.restore();if(q.host)return;const top=g0.headOf(q.c,q.x,q.y,q.s);
    if(q.foe){if(A.t>1.1)words.push([A.first?FOE[0]:FOE[n%4],q,top.y-4,'#ffd23f'])}else if(n%A.every===1&&A.t>.5&&A.t<2.3)words.push([GASP[Math.floor(n/A.every)%3],q,top.y-4,'#fff'])});
  words.forEach(([s,q,y,col])=>{font(20);const w=g.measureText(s).width/2+8;g.save();g.globalAlpha=q.a*(1-o);txt(s,clamp(q.x,w,W-w),Math.max(100,y),20,col,'center',5);g.restore()});
  /* the announcement */
  const a=back((A.t-A.said-.15)/.3);if(a>0){const s=names();let z=56;font(z);while(g.measureText(s).width>620&&z>26){z-=2;font(z)}g.save();g.globalAlpha=1-o;g.translate(W/2,LOW_Y[A.ev.id]||122);g.scale(a,a);txt(s,0,0,z,'#fff','center',10);g.restore()}}

window.DEATHSCENE={on,speed:safe(speed,1),step:safe(step),watch:safe(watch),draw:safe(draw),mood,hostMood:()=>A&&A.draw?'scared':null,_hates:hates,get _A(){return A}};
})();
