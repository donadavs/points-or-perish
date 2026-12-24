/* Event preview (Dave, 16 Dec 2026, v1.32): "like Mario Party, a demo of the event being played by bots in a sub window".
   On the event card (scene 'intro') two CPU contestants play the event for real in a little window, on a loop, so the
   player can see what it looks like before pressing GO. Tap the window to watch it big; tap again to go back.
   - The demo is a second, separate copy of the event (EVENTS[evIdx]()), played by two teammates who are NOT this
     match's players (falls back to the players themselves). They are drawn from copies (Object.create), so a death,
     a bonk or a power in the demo never touches the real contestants.
   - While the demo runs for one frame, the game's live state (P, ev, DEATHS, pops, shake, mode) is swapped for the
     demo's own and put back straight after, inside try/finally. Sound (AC), music (window.MUSIC), POP.turn banners
     and setTimeout are switched off for that moment, so the demo is silent and leaves nothing behind.
   - If an event throws in the demo, the window shows a still of the event instead, and the card works as before.
   - Turn it off with ?nopreview=1 (or localStorage pop_preview='0'); index.html then draws the old card.
   Hooks: index.html SCN.intro calls PREVIEW.on() to pick the layout and PREVIEW.draw(x,y,w,h) for the window;
   window.__game.demoState reads/writes the live state (index.html's own variables live inside a { } block).
   turns.js moves its "Teams take turns" pill above the window. Nothing else in the game is changed. */
(function(){
const G=window.__game;if(!G||!G.demoState||!window.POP)return;
const ST=G.demoState,{g,shp,rr,txt}=G,W=960,H=540,FONT=POP.FONT,sfx=(k)=>{try{POP.sfx(k)}catch(e){}};
const OFF=/[?&]nopreview=1/.test(location.search)||(()=>{try{return localStorage.getItem('pop_preview')==='0'}catch(e){return false}})();
const HOLD=2.2,SPEED=1;             /* seconds to show the result before the demo starts again */
let D=null,BIG=false,BOX=null;   /* BOX: where the small window was drawn this frame */

function pickDemoChars(){
  const P=ST.get().P,teams=G.teams;
  const pick=i=>{const tm=teams[i],real=P[i]&&P[i].c,pool=tm?tm.chars.filter(c=>c!==real&&!c.dead&&c!==(P[1-i]&&P[1-i].c)):[];
    return pool.length?pool[Math.floor(Math.random()*pool.length)]:real};
  let a=pick(0),b=pick(1);if(a===b)b=P[1]&&P[1].c||b;return[a,b]}
function clone(c){const k=Object.create(c);k.dead=false;k.how=null;k.kitDeath=false;k.hurtT=0;k.hurtK=null;k.saved=null;k.melted=0;k._tr=null;k.__demo=1;return k}

function fresh(keepChars){
  const real=G.ev;if(!real)return null;
  const chars=keepChars||pickDemoChars();
  const d={src:real,id:real.id,chars,P:chars.map(c=>({c:clone(c),ctrl:'cpu'})),D:[],pops:[],t:0,post:0,err:false,ev:null,still:null};
  run(d,()=>{const e=G.EVENTS[ST.get().evIdx]();if(!e)throw new Error('no event');d.ev=e;ST.set({ev:e});e.tod='day';e.__demo=1;e.init()});
  return d}

/* run fn with the demo's state swapped in; always put the real state back */
function run(d,fn){
  const s=ST.get(),mu=window.MUSIC,turn=POP.turn,st=window.setTimeout;
  ST.set({P:d.P,ev:d.ev,DEATHS:d.D,pops:d.pops,mode:'cpu',AC:null});window.MUSIC=null;POP.turn=()=>{};window.setTimeout=()=>0;
  try{fn()}catch(e){d.err=true;console.error('preview',d.id,e)}
  finally{const n=ST.get();d.ev=n.ev;d.D=n.DEATHS;d.pops=n.pops;
    ST.set({P:s.P,ev:s.ev,DEATHS:s.DEATHS,pops:s.pops,shake:s.shake,mode:s.mode,AC:s.AC});window.MUSIC=mu;POP.turn=turn;window.setTimeout=st}}

function step(dt){
  if(!D||D.src!==G.ev)D=fresh();if(!D)return;
  if(D.err)return;
  if(D.ev.done){D.post+=dt;if(D.post>HOLD){D=fresh(D.chars);return}}
  run(D,()=>{const e=D.ev;for(let k=0;k<SPEED;k++)if(!e.done)e.update(dt);
    ST.set({pops:ST.get().pops.filter(p=>(p.t+=dt)<1.2)})})}

function paint(x,y,w,h){
  const s=w/W,big=BIG;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  g.translate(x,y-44*s);g.scale(s,s);
  if(D&&!D.err){run(D,()=>{D.ev.draw();G.drawDeaths();ST.get().pops.forEach(p=>txt(p.s,p.x,p.y-p.t*50,42+p.t*10,p.col,'center',6))})}
  else{try{g.fillStyle='#cfe8ff';g.fillRect(0,44,W,H-44);G.ev.draw()}catch(e){}}
  g.restore();
  /* frame, label, names */
  shp(rr(x,y,w,h,6),null,big?5:4,true,'#111');
  const lb='▶ Demo';g.font=`${big?24:17}px ${FONT}`;const lw=g.measureText(lb).width+18;
  const lh=big?32:24,ly=y+h-lh-8;shp(rr(x+8,ly,lw,lh,10),'#ff595e',2);txt(lb,x+8+lw/2,ly+lh/2+1,big?24:17,'#fff','center');
  if(D&&D.ev&&D.ev.done&&!D.err){const r=D.ev.result||{},wi=r.winner,m=wi===0||wi===1?`${D.chars[wi].name} wins!`:'A tie!';
    g.font=`${big?40:24}px ${FONT}`;const mw=g.measureText(m).width+30,mh=big?56:36;
    shp(rr(x+w/2-mw/2,y+h/2-mh/2,mw,mh,14),'#fffdf5',3);txt(m,x+w/2,y+h/2+1,big?40:24,(wi===0||wi===1)&&G.teams[wi]?G.teams[wi].col:'#111','center')}
  const hint=big?(POP.touch?'Tap to go back':'Click to go back'):(POP.touch?'Tap to watch big':'Click to watch big');
  g.font=`${big?20:15}px ${FONT}`;const hw=g.measureText(hint).width+16;
  shp(rr(x+w-hw-8,y+h-(big?34:26),hw,big?26:20,9),'rgba(255,253,245,.9)',2);txt(hint,x+w-8-hw/2,y+h-(big?21:16),big?20:15,'#333','center')}

window.PREVIEW={
  on(){return !OFF},
  /* called by SCN.intro with the window's spot on the card */
  draw(x,y,w,h){if(OFF||!G.ev)return;
    if(!D||D.src!==G.ev)BIG=false;
    const rdt=ST.get().RDT;step(Math.min(.033,rdt>0?rdt:1/60));
    if(BIG)return;   /* drawn big on top of everything by the wrapper below */
    BOX={x,y,w,h};paint(x,y,w,h)},
  get big(){return BIG},get box(){return BOX},get demo(){return D},
  reset(){D=null;BIG=false}
};
/* watch it big: drawn after the card and every other overlay on it; any tap (or Enter) goes back */
if(G.SCN&&G.SCN.intro){const _intro=G.SCN.intro;
  G.SCN.intro=function(dt){_intro.apply(this,arguments);if(!BIG||OFF||!D)return;
    try{g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,W,H);const bw=900,bh=bw*(H-44)/W;paint(W/2-bw/2,(H-bh)/2,bw,bh)}catch(e){console.error(e)}
    G.btns.length=0;G.primary=()=>{BIG=false}}}
/* taps on the window are handled here, before the game's own buttons (which wait for anyone talking to finish) */
const cv=document.getElementById('c');
if(cv)cv.addEventListener('pointerdown',e=>{if(OFF||G.scene!=='intro'||!D)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
  if(BIG){BIG=false}else if(BOX&&x>BOX.x&&x<BOX.x+BOX.w&&y>BOX.y&&y<BOX.y+BOX.h){BIG=true}else return;
  e.stopImmediatePropagation();e.preventDefault();sfx('click')},true);
})();
