/* Batch C10: Snow Fort Showdown. Hold to stand up and pack a snowball, let go to throw. Not holding = ducked behind your wall. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp,cloud,tree}=POP;
const GY=455,PX=[110,850],WX=[190,770],FLY=1.05,HR=42,DUR=40,WALLH=[0,34,56,76];
const dist=p=>150+p*760;
function bg(top){const gr=g.createLinearGradient(0,top,0,GY);gr.addColorStop(0,'#bcd4e6');gr.addColorStop(1,'#f0f7ff');g.fillStyle=gr;g.fillRect(0,top,W,H);
 cloud(300,top+60,.8);cloud(680,top+40,.7);shp([[200,GY-60],[330,top+150],[460,GY-60]],'#dfe9f3',2.5);shp([[440,GY-60],[600,top+120],[760,GY-60]],'#e7eef6',2.5);
 tree(40,GY-40,.6,'#2d6a4f');tree(920,GY-40,.6,'#2d6a4f');for(let k=0;k<8;k++)shp(ell(80+k*120,GY-55+(k%2)*6,60,18,14),'#fff',2);
 shp(rr(-10,GY-40,W+20,H-GY+50,0),'#fbfdff',3);for(let k=0;k<20;k++){const x=(k*137+POP.T*20)%W,y=top+((k*71+POP.T*40)%(GY-top));shp(ell(x,y,2.5,2.5,6),'#fff',0)}
 txt('Frosty Field',W/2,GY+50,24,'#33658a')}
function wall(x,hp,dir){const h=WALLH[Math.max(0,hp)];if(h<=0){shp(ell(x,GY-4,34,8,10),'#e3eef8',2);return}
 shp([[x-30,GY],[x-28,GY-h+10],[x-14,GY-h],[x+6,GY-h+6],[x+24,GY-h-2],[x+32,GY-h+12],[x+32,GY]],'#eef6ff',3);
 for(let k=0;k<hp;k++)ln(x-24,GY-14-k*20,x+24,GY-14-k*20,1.5,'#b8cfe0')}
function snowball(x,y,r=10){shp(ell(x,y,r,r,10),'#fff',2.5)}

POP.event({
 id:'snow_fort',name:'Snow Fort Showdown',where:'Frosty Field',moves:0,act:'Throw',
 help:['Hold W or Space to stand and pack, let go to throw','Hold ↑ to stand and pack, let go to throw'],
 blurb:'A snowball fight between two forts. Hold the button to stand up and pack a snowball, and let go to throw it. Let go when the bar is at the green mark to reach your rival. Let go to duck back down, because your wall only takes so many hits. Three hits and you are out, and lose without landing one and you get buried!',
 arena(){bg(0);wall(WX[0],3);wall(WX[1],3)},

 init(){this.t=0;this.end=-1;this.B=[];this.puffs=[];
  this.C=[0,1].map(i=>({hold:false,pw:0,ht:0,expo:0,hits:0,hp:3,cd:.6,A:{t:POP.rnd(.6,1.4),tp:null,duck:null}}))},

 ai(i,dt){const c=this.C[i],A=c.A,sk=SK(),dir=i?-1:1;
  const inc=this.B.find(b=>b.to===i&&!b.done&&Math.abs(b.tx-PX[i])<HR+10&&FLY-b.t<.4);
  if(c.hold){if(inc&&A.duck!==inc){A.duck=inc;A.duckNow=Math.random()<lerp(.3,.85,sk)}if(inc&&A.duckNow)return{};
   return c.pw>=A.tp&&c.ht<1.3?{}:{u:true}}
  A.t-=dt;if(c.cd>0)return{};
  const danger=this.B.some(b=>b.to===i&&!b.done&&Math.abs(b.tx-PX[i])<HR+10);
  if(danger&&Math.random()<sk)return{};
  if(A.t<=0||this.B.some(b=>b.from!==i&&b.t<.05&&Math.random()<.5)){A.t=lerp(2.2,.8,sk)*POP.rnd(.7,1.3)*POP.band(this.C[1-i].hits-c.hits,.25);
   const want=(Math.abs(PX[1-i]-PX[i])-150)/760,e=lerp(.2,.04,sk);A.tp=POP.clamp(want+POP.rnd(-e,e),.05,.99);return{u:true,tu:1}}
  return{}},

 update(dt){this.t+=dt;const C=this.C;this.puffs=this.puffs.filter(p=>(p.t+=dt)<.6);
  if(this.end>=0){this.end-=dt;this.B.forEach(b=>b.t+=dt);if(this.end<=0)this.finish();return}
  C.forEach((c,i)=>{const I=inp(this,i,dt),dir=i?-1:1;c.cd-=dt;c.expo-=dt;
   if(c.hold){c.ht+=dt;c.pw=1-Math.abs(1-(c.ht/1.3)%2);
    /* Strength: bigger, harder snowballs that are easier to land. Cunning: ducks back behind the wall quicker after a throw */
if(!I.u){c.hold=false;c.expo=.25*POP.sb(i,'cun',-.6);c.cd=.35;const tx=PX[i]+dir*dist(c.pw);this.B.push({from:i,to:1-i,x0:PX[i]+dir*20,tx,t:0,done:false,hr:HR*POP.sb(i,'str',.2)});sfx('jump')}}
   else if(I.u&&c.cd<=0){c.hold=true;c.ht=0;c.pw=0}});
  this.B.forEach(b=>{b.t+=dt;if(b.done||b.t<FLY)return;b.done=true;const v=C[b.to],j=b.to,up=v.hold||v.expo>0;
   this.puffs.push({x:b.tx,y:GY-30,t:0});
   if(Math.abs(b.tx-PX[j])<(b.hr||HR)){if(up||v.hp<=0)this.hitP(j);else{v.hp--;sfx('thud');POP.pop('Thunk!',WX[j],GY-100,'#33658a')}}
   else if(Math.abs(b.tx-WX[j])<34&&v.hp>0){v.hp--;sfx('thud');POP.pop('Chunk!',WX[j],GY-100,'#33658a')}
   else sfx('tick')});
  this.B=this.B.filter(b=>!b.done);
  if(this.end<0&&this.t>DUR)this.end=.6},
 hitP(j){const c=this.C[j];c.hits++;c.hold=false;c.cd=.8;sfx('bonk');POP.shake(.15);
  if(c.hits>=3){if(this.C[1-j].hits===0)POP.die(j,'squash',PX[j],GY,{word:'Buried!',dir:j?-1:1});else{POP.hurt(j,2,'ko');POP.pop('Out!',PX[j],GY-130,'#ff4d4d')}this.end=1.6}else{POP.hurt(j,.7,'pain');POP.pop('Splat!',PX[j],GY-130,'#4cc9f0')}},
 finish(){if(this.done)return;this.done=true;const[a,b]=this.C.map(c=>c.hits);this.result={winner:a===b?-1:a<b?0:1}},

 draw(){const C=this.C,P=POP.P;bg(44);
  C.forEach((c,i)=>{const ch=P[i].c,up=c.hold||c.expo>0;
   drawChar(ch,PX[i],up?GY:GY+46,{pose:c.hold?'pull':up?'cheer':'stand',mood:c.hits>=2?'scared':c.hold?'grit':'happy',dir:i?-1:1});
   if(c.hold){const dir=i?-1:1;snowball(PX[i]-dir*26,GY-80,8+c.pw*5);const x=PX[i]-dir*60;shp(rr(x-9,GY-150,18,90,6),'#fff',2.5);shp(rr(x-6,GY-63-84*c.pw,12,Math.max(4,84*c.pw),4),POP.teams[i].col,0);
    /* the green mark is the power that reaches the rival */
    const want=(Math.abs(PX[1-i]-PX[i])-150)/760,hy=HR/760,y=p=>GY-63-84*p;shp(rr(x-13,y(want+hy),26,84*hy*2,4),null,4,true,'#2f9e44');if(POP.me(i)&&Math.abs(c.pw-want)<hy)POP.cue('Let go!',PX[i]+dir*70,GY-185)}
   shp([[PX[i]-56,GY+20],[PX[i]-50,GY-28],[PX[i]-20,GY-38],[PX[i]+20,GY-36],[PX[i]+52,GY-26],[PX[i]+58,GY+20]],'#f4f9ff',2.5);wall(WX[i],c.hp)});
  this.B.forEach(b=>{const u=Math.min(1,b.t/FLY);g.globalAlpha=.2+.4*u;shp(ell(b.tx,GY+6,14+u*10,4+u*2,10),'rgba(0,0,0,.5)',0);g.globalAlpha=1;
   snowball(lerp(b.x0,b.tx,u),lerp(GY-90,GY-40,u)-Math.sin(u*Math.PI)*230)});
  this.puffs.forEach(p=>{g.globalAlpha=1-p.t/.6;for(let k=0;k<5;k++)shp(ell(p.x+Math.cos(k*1.3)*p.t*60,p.y+Math.sin(k*1.3)*p.t*30,6,6,8),'#fff',1.5);g.globalAlpha=1});
  badge(0,12,56);badge(1,W-12,56,'right');
  C.forEach((c,i)=>{for(let k=0;k<3;k++){const x=i?W-30-k*30:30+k*30;shp(ell(x,104,10,10,10),k<c.hits?'#4cc9f0':'#fff',3)}});
  txt(`${Math.max(0,DUR-this.t).toFixed(0)}s`,W/2,72,28)}
});
})();
