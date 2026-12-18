/* Spring special: Egg Hunt Scramble. Eggs pop out of the grass for a few seconds: run over and tap GRAB.
   Gold eggs are worth 3. Watch for the HONK! sign: a goose charges across, so duck behind a bush.
   Hit once and you drop an egg and see stars; hit twice and you're honked into the sky. Most eggs wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const TL=35,GY=450,BUSH=[150,480,810],SPD=330,REACH=46;
const EC=['#ff8fab','#9bf6ff','#caffbf','#ffd6a5','#bdb2ff'];
function meadow(){const T=POP.T;g.fillStyle='#bde0fe';g.fillRect(0,44,W,H);
 for(const [x,y,s] of [[120,110,1],[700,90,.8]]){shp(ell(x,y,40*s,18*s,14),'#fff',3)}
 POP.hills(360,26,'#a7e07c',2,0);
 for(const x of [60,900]){shp(rr(x-10,250,20,130,3),'#7a4a22',3);for(let k=0;k<6;k++)shp(ell(x+Math.cos(k)*44,230+Math.sin(k*2)*26,34,28,12),'#ffc8dd',2.5)}
 shp([[-10,GY],[W+10,GY],[W+10,H+10],[-10,H+10]],'#80c950',3);
 for(let x=10;x<W;x+=34){ln(x,GY,x-4,GY-10,2,'#4c9a2a');ln(x+8,GY,x+12,GY-12,2,'#4c9a2a')}
 for(let k=0;k<12;k++){const x=((k*83-T*30)%W+W)%W,y=80+((k*57+T*40)%320);g.fillStyle='#ffafcc';g.beginPath();g.ellipse(x,y,5,3,T+k,0,7);g.fill()}}
function bush(x){shp(ell(x,GY-26,62,34,14),'#52b788',3);shp(ell(x-30,GY-40,30,24,12),'#74c69d',3);shp(ell(x+28,GY-42,32,24,12),'#74c69d',3)}
function egg(x,y,col,s=1,gold){shp(ell(x,y-16*s,12*s,16*s,14),gold?'#ffd23f':col,2.5);ln(x-10*s,y-16*s,x+10*s,y-14*s,2,gold?'#fff3b0':'#fff');if(gold){g.fillStyle='#fff';g.fillRect(x-4*s,y-26*s,3,3)}}
function goose(x,dir){g.save();g.translate(x,GY);g.scale(dir,1);shp(ell(0,-34,42,24,14),'#fff',3);shp([[24,-46],[34,-96],[46,-98],[44,-50]],'#fff',3);shp(ell(42,-96,12,10,10),'#fff',3);shp([[52,-98],[72,-92],[52,-88]],'#ff9f1c',2);g.fillStyle='#111';g.fillRect(44,-100,4,4);ln(-6,-10,-10,0,3,'#ff9f1c');ln(8,-10,12,0,3,'#ff9f1c');g.restore()}
POP.event({
 id:'egg_hunt',name:'Egg Hunt Scramble',where:'Blossom Meadow',moves:1,act:'GRAB',
 help:['Move: A and D. Grab: W or Space','Move: ← and →. Grab: ↑'],
 blurb:'Spring has sprung! Eggs pop out of the grass, so run over and GRAB them before they hide again. Gold eggs are worth 3! When you see the HONK! sign, hide behind a bush or the goose will get you. Most eggs wins.',
 arena(){meadow();BUSH.forEach(bush);egg(320,GY,EC[0]);egg(620,GY,EC[1],1,true)},
 init(){this.t=0;this.x=[300,660];this.dir=[1,-1];this.sc=[0,0];this.hits=[0,0];this.stun=[0,0];this.out=[false,false];this.eggs=[];this.next=.6;
  this.goose=null;this.gNext=POP.rnd(7,10);this.end=null;this.win=-1;this.A=[{},{}];this.grab=[0,0]},
 ai(i,dt){const a=this.A[i],x=this.x[i];if(this.out[i]||this.stun[i]>0)return{};
  a.rt=(a.rt||0)-dt;
  if(this.goose){if(a.gs===undefined)a.gs=Math.random()<lerp(.45,.12,SK())*POP.sb(i,'cun',-.5)?9:lerp(1.1,.3,SK())*POP.rnd(.7,1.4)*POP.sb(i,'cun',-.4);a.gs-=dt;if(a.gs<=0){const b=BUSH.reduce((p,q)=>Math.abs(q-x)<Math.abs(p-x)?q:p);if(Math.abs(b-x)>14)return{l:b<x,r:b>x};return{}}}else a.gs=undefined;
  if(a.rt<=0||!this.eggs.includes(a.tg)){a.rt=lerp(.7,.2,SK())*POP.rnd(.6,1.4);const opts=this.eggs.filter(e=>!e.got);
   a.tg=opts.length?opts.reduce((p,e)=>{const v=(e.gold?2.2:1)/(40+Math.abs(e.x-x)),pv=p?(p.gold?2.2:1)/(40+Math.abs(p.x-x)):-1;return v>pv?e:p},null):null;
   if(a.tg&&Math.random()<lerp(.35,.05,SK()))a.tg=opts[Math.floor(Math.random()*opts.length)]}
  const e=a.tg;if(!e)return{};const d=e.x-x;if(Math.abs(d)>REACH*.6)return{l:d<0,r:d>0};
  if(Math.random()<lerp(4,12,SK())*dt*POP.band(this.sc[i]-this.sc[1-i]>4?1:this.sc[i]-this.sc[1-i]<-4?-1:0))return{tu:1};return{}},
 update(dt){this.t+=dt;if(this.end!==null){this.end+=dt;if(this.end>1.8){this.done=true;this.result={winner:this.win}}return}
  this.next-=dt;if(this.next<=0&&this.t<TL-1.5){this.next=POP.rnd(.6,1.3);if(this.eggs.length<4){let x;do x=POP.rnd(40,W-40);while(BUSH.some(b=>Math.abs(b-x)<70));this.eggs.push({x,life:POP.rnd(2.4,3.6),col:EC[Math.floor(Math.random()*EC.length)],gold:Math.random()<.18,up:0});sfx('pop',{v:.4})}}
  this.eggs.forEach(e=>{e.life-=dt;e.up=Math.min(1,e.up+dt*5)});this.eggs=this.eggs.filter(e=>e.life>0);
  this.gNext-=dt;if(!this.goose&&this.gNext<=0&&this.t<TL-4){const dir=Math.random()<.5?1:-1;this.goose={warn:1.1,dir,x:dir>0?-120:W+120,hit:[false,false]};sfx('honk')||sfx('boing')}
  const G=this.goose;if(G){if(G.warn>0)G.warn-=dt;else{G.x+=G.dir*900*dt;
    for(let i=0;i<2;i++){if(this.out[i]||G.hit[i])continue;const hid=BUSH.some(b=>Math.abs(b-this.x[i])<44);if(!hid&&Math.abs(G.x-this.x[i])<40){G.hit[i]=true;this.hits[i]++;
      if(this.hits[i]>=2){this.out[i]=true;POP.die(i,'blast',this.x[i],GY,{word:'HONK!'})}else{this.stun[i]=1.2;POP.hurt(i,1.2,'ko');sfx('bonk');if(this.sc[i]>0){this.sc[i]--;POP.pop('-1 egg',this.x[i],GY-120,'#e63946')}}}}
    if(G.x<-200||G.x>W+200){this.goose=null;this.gNext=POP.rnd(6,9)}}}
  for(let i=0;i<2;i++){this.grab[i]=Math.max(0,this.grab[i]-dt);if(this.out[i])continue;const ip=inp(this,i,dt);
   if(this.stun[i]>0){this.stun[i]-=dt;continue}
   const mv=(ip.r?1:0)-(ip.l?1:0);if(mv){this.dir[i]=mv;this.x[i]=POP.clamp(this.x[i]+mv*SPD*POP.sb(i,'spd',.18)*dt,30,W-30)}
   if(ip.tu){this.grab[i]=.2;const e=this.eggs.find(e=>Math.abs(e.x-this.x[i])<REACH);if(e){this.eggs.splice(this.eggs.indexOf(e),1);const v=e.gold?3:1;this.sc[i]+=v;sfx(e.gold?'win':'pop');POP.pop(e.gold?'+3!':'+1',e.x,GY-110,e.gold?'#ffb703':'#06d6a0')}}}
  const o=this.out;if(o[0]||o[1]||this.t>=TL){if(o[0]&&!o[1])this.win=1;else if(o[1]&&!o[0])this.win=0;else{const d=this.sc[0]-this.sc[1];this.win=d>0?0:d<0?1:-1}this.end=0;sfx(this.win<0?'thud':'win')}},
 draw(){const P=POP.P,T=POP.T;meadow();
  this.eggs.forEach(e=>{const s=e.up*(e.life<.6?(Math.sin(T*30)>0?1:.8):1);egg(e.x,GY+4,e.col,s,e.gold)});
  for(let i=1;i>=0;i--){const won=this.end!==null&&this.win===i;drawChar(P[i].c,this.x[i],GY+6,{dir:this.dir[i],s:.85,pose:won?'cheer':this.grab[i]>0?'pull':'run',mood:this.goose&&!this.out[i]?'scared':won?'happy':'grit'})}
  BUSH.forEach(bush);
  /* Cunning: a sharp hunter hears the goose waddling up a moment before the HONK! sign */
  for(let i=0;i<2;i++){if(P[i].ctrl==='cpu'||this.out[i]||this.goose||this.t>=TL-4||this.gNext>(POP.stat(i,'cun')-1)/4*1.6)continue;txt('...honk?',this.x[i],GY-120+Math.sin(T*8)*3,20,POP.teams[i].col,'center',3)}
  const G=this.goose;if(G){if(G.warn>0){const sx=G.dir>0?90:W-90;shp(rr(sx-70,150,140,56,10),'#ffd23f',3);txt('HONK!',sx,178,34,'#e63946','center');txt(G.dir>0?'▶ ▶':'◀ ◀',sx,226,26,'#111')}else goose(G.x,G.dir)}
  badge(0,12,56);badge(1,W-12,56,'right');
  for(let i=0;i<2;i++){const x=i?W-110:110;shp(rr(x-70,96,140,40,12),'#fffdf5',3);egg(x-40,130,EC[0],.8);txt(`× ${this.sc[i]}`,x+12,116,26,POP.teams[i].col)}
  txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,96,30,'#111');
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,250,40,'#ffd23f','center',6)}
});
})();
