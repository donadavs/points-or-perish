/* Taking turns. Events where the two teams go one after the other call POP.turn(i) whenever it becomes
   participant i's go. This file then:
   - shows a big "<Team>'s turn!" banner for a moment, and holds the event still while it shows,
   - asks the commentators to call the handover,
   - in 1-player mode, while the CPU team is playing, shows a Fast-forward button (or press F) that
     runs the event 3x faster until it is the player's go again. The default is to watch at normal speed.
   Events opt in with  turns:true  (shows "Teams take turns" on the intro card) and call POP.turn(i,{label}).
   Hooks: wraps SCN.intro and SCN.play, after commentary.js. Nothing else in the game is changed. */
(function(){
const G=window.__game;if(!G||!G.SCN||!window.POP)return;
const SCN=G.SCN,W=960,H=540,{g,txt,shp,rr}=G,FONT=POP.FONT;
const BAN=1.5,FAST=3,FFB={x:W/2-125,y:4,w:250,h:36};
let TN=null,evSeen=null,clock=0,ff=false,prevFast=null;

const poss=n=>/s$/i.test(n.trim())?n.trim()+"'":n.trim()+"'s";
const cpuTurn=()=>TN&&G.mode==='cpu'&&G.P[TN.i]&&G.P[TN.i].ctrl==='cpu';
const banning=()=>TN&&!TN.quick&&(TN.start==null||clock-TN.start<(ff&&cpuTurn()?BAN*.5:BAN));
function setFast(on){ff=on;if(on){if(prevFast==null)prevFast=window.__fast||1;window.__fast=FAST}else if(prevFast!=null){window.__fast=prevFast;prevFast=null}}
function reset(){TN=null;clock=0;if(ff)setFast(false);ff=false}

/* called by events: POP.turn(i,{label:'Leap 2 of 3'}) */
POP.turn=function(i,o){const ev=G.ev;if(!ev)return;
 if(evSeen!==ev){reset();evSeen=ev}
 if(!ev.__turnWrap){ev.__turnWrap=true;const u=ev.update;ev.update=function(dt){if(G.scene==='play'&&banning())return;return u.call(this,dt)}}
 const tm=G.teams[i],c=G.P[i]&&G.P[i].c;if(!tm||!c)return;
 /* a real handover (not the first go) is a break between rounds: the only time TIME OUT may show (index.html play) */
 if(TN&&!(o&&o.quick)&&TN.i!==i)ev.midNow=true;
 TN={i,label:(o&&o.label)||'',quick:!!(o&&o.quick),start:null};
 /* back to the player: drop the fast-forward */
 if(ff&&!cpuTurn())setFast(false);
 try{POP.sfx&&POP.sfx('whoosh')}catch(e){}
 if(!TN.quick)try{window.CM&&CM.trigger&&CM.trigger('turn',{cur:c.name||c.n,team:tm.name})}catch(e){}};
POP.turnInfo=()=>TN&&{i:TN.i,cpu:cpuTurn(),fast:ff};

function pill(){const a=clock-TN.start;if(a>1.1)return;const tm=G.teams[TN.i],c=G.P[TN.i].c,who=G.P[TN.i].ctrl==='cpu'?' (computer)':'';
 g.save();g.globalAlpha=Math.min(1,(1.1-a)/.25);const s=`${poss(tm.name)} turn: ${c.name}${who}`;g.font=`24px ${FONT}`;const tw=g.measureText(s).width+40,y=150-Math.max(0,.2-a)*100;
 shp(rr(W/2-tw/2,y,tw,40,16),tm.col,3);txt(s,W/2,y+21,24,'#fff','center',4);g.restore()}
function banner(){if(TN.quick)return;const a=clock-TN.start,d=ff&&cpuTurn()?BAN*.5:BAN;if(a>d)return;
 const tm=G.teams[TN.i],c=G.P[TN.i].c,inn=Math.min(1,a/.22),out=Math.min(1,Math.max(0,(d-a)/.25)),k=Math.min(inn,out);
 const y=210,x=(1-inn)*-W+(1-out)*W;g.save();g.globalAlpha=Math.max(.15,k);
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,44,W,H-44);
 shp(rr(x-20,y-58,W+40,128,0),tm.col,5);shp(rr(x-20,y-58,W+40,10,0),'rgba(255,255,255,.35)',0);
 const who=G.P[TN.i].ctrl==='cpu'?'Computer':G.mode==='cpu'?'You':TN.i?'Player 2':'Player 1';
 let s=`${poss(tm.name)} turn!`,sz=58;g.font=`${sz}px ${FONT}`;while(g.measureText(s).width>W-80&&sz>30){sz-=2;g.font=`${sz}px ${FONT}`}
 txt(s,W/2+x,y-6,sz,'#fff','center',8);g.font=`24px ${FONT}`;
 txt(`${c.name} is up (${who})`+(TN.label?`  ·  ${TN.label}`:''),W/2+x,y+44,24,'#fff','center',5);
 try{G.drawChar(c,x+70,y+62,{s:.62,pose:'cheer',mood:'happy',dead:false});G.drawChar(c,x+W-70,y+62,{s:.62,pose:'cheer',mood:'happy',dead:false,dir:-1})}catch(e){}
 g.restore()}

function ffButton(){if(!cpuTurn()||G.ev.done)return;const b=FFB,hov=MS.x>b.x&&MS.x<b.x+b.w&&MS.y>b.y&&MS.y<b.y+b.h;
 shp(rr(b.x,b.y,b.w,b.h,14),ff?'#ffd23f':hov?'#fff3b0':'#e9f5ff',3);
 txt((ff?'▶ Normal speed':'⏩ Fast-forward')+(POP.touch?'':' (F)'),b.x+b.w/2,b.y+b.h/2+1,20,'#111','center')}

/* the button sits above the game's own tap handling, which turns every tap during play into input */
const cv=document.getElementById('c'),MS={x:-1,y:-1};
function hit(e){if(G.scene!=='play'||!cpuTurn()||!G.ev||G.ev.done||G.ev.mid)return false;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,b=FFB;
 return x>b.x-6&&x<b.x+b.w+6&&y>b.y-6&&y<b.y+b.h+6}
if(cv){cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();MS.x=(e.clientX-r.left)*W/r.width;MS.y=(e.clientY-r.top)*H/r.height});
 cv.addEventListener('pointerdown',e=>{if(!hit(e))return;e.stopImmediatePropagation();e.preventDefault();setFast(!ff);try{POP.sfx('click')}catch(_){}} ,true);
 cv.addEventListener('pointerup',e=>{if(hit(e))e.stopImmediatePropagation()},true)}
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&G.scene==='play'&&cpuTurn()&&G.ev&&!G.ev.done){setFast(!ff);try{POP.sfx('click')}catch(_){}}});

const _intro=SCN.intro,_play=SCN.play;
SCN.intro=function(dt){_intro.apply(this,arguments);try{const ev=G.ev;if(ev&&ev.turns){const m=G.mode==='cpu'?'🔁 Teams take turns: you go, then watch the computer go':'🔁 Teams take turns';g.font=`18px ${FONT}`;const tw=g.measureText(m).width+30;
  const pv=window.PREVIEW&&PREVIEW.on(),cx=pv?700:W/2,cy=pv?243:470-34;shp(rr(cx-tw/2,cy,tw,26,12),'#2b2540',2);txt(m,cx,cy+13,18,'#ffd23f','center')}}catch(e){console.error(e)}};
SCN.play=function(dt){const ev=G.ev;if(ev!==evSeen){reset();evSeen=ev}
 if(ev&&!ev.mid&&!ev.midHold)clock+=dt;/* midHold: a time out is waiting for somebody to finish talking */
 if(TN&&TN.start==null&&clock>=1.9&&!(ev&&ev.midHold))TN.start=clock;
 _play.apply(this,arguments);
 if(G.scene!=='play'){if(ff)setFast(false);return}
 if(!ev||ev.mid||!TN||window.DEATHSCENE&&DEATHSCENE.on())return;
 try{if(ev.done&&ff)setFast(false);if(TN.start!=null)banner();ffButton()}catch(e){console.error(e)}};
})();
