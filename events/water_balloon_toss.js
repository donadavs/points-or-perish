/* Summer special: Water Balloon Toss. The balloon flies back and forth; tap CATCH when it reaches the ring around you.
   Every catch, both step back and the catch window gets smaller. Miss and you get soaked and lose.
   Far out (round 6+), a miss is a mega splash that washes you out to sea. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const TL=50,GY=430,CTR=W/2;
const gap=r=>Math.min(330,90+r*28);              // each player's distance from the centre
const win=r=>Math.max(.07,.2-r*.014);            // catch window half-width (s)
const fly=r=>Math.max(.75,1.25-r*.04);           // flight time (s)
function beach(){const T=POP.T;const gr=g.createLinearGradient(0,44,0,300);gr.addColorStop(0,'#48cae4');gr.addColorStop(1,'#caf0f8');g.fillStyle=gr;g.fillRect(0,44,W,H);
 shp(ell(820,110,40,40,16),'#ffd23f',3);for(let k=0;k<10;k++){const a=k/10*Math.PI*2+T*.3;ln(820+Math.cos(a)*50,110+Math.sin(a)*50,820+Math.cos(a)*66,110+Math.sin(a)*66,3,'#ffb703')}
 shp(rr(796,100,20,10,4),'#111',0);shp(rr(824,100,20,10,4),'#111',0);ln(816,104,824,104,2,'#111');
 shp([[-10,300],[W+10,300],[W+10,350],[-10,350]],'#0096c7',3);for(let x=0;x<W;x+=50){const y=318+Math.sin(T*2+x*.05)*4;ln(x,y,x+24,y,2,'#caf0f8')}
 shp([[-10,350],[W+10,350],[W+10,H+10],[-10,H+10]],'#ffe8a3',3);for(let k=0;k<30;k++){g.fillStyle='#e9c46a';g.fillRect((k*137)%W,360+(k*61)%170,4,3)}
 shp([[80,350],[130,250],[180,350]],null,0);ln(130,245,130,410,4,'#6b4226');shp([[60,262],[130,222],[200,262]],'#ff6b6b',3)}
function balloon(x,y,s=1,col='#ff6b9d'){shp(ell(x,y,14*s,17*s,12),col,2.5);shp([[x-3,y+16*s],[x+3,y+16*s],[x,y+21*s]],col,1.5);g.fillStyle='#fff';g.fillRect(x-6*s,y-9*s,3,4)}
POP.event({
 id:'water_balloon_toss',name:'Water Balloon Toss',where:'Sunny Beach',moves:0,act:'CATCH',
 help:['Catch: W or Space when the balloon hits your ring','Catch: ↑ when the balloon hits your ring'],
 touch:'Tap CATCH when the balloon hits your ring',
 blurb:'A scorching summer day at the beach! Toss a water balloon back and forth and tap CATCH right when it reaches you. Every catch you both step back. Miss and SPLOOSH! Last one dry wins.',
 arena(){beach();balloon(480,250)},
 init(){this.t=0;this.r=0;this.from=Math.random()<.5?0:1;this.ft=0;this.tap=[null,null];this.end=null;this.win=-1;this.soak=-1;this.wait=1.2;this.A=[{},{}];this.splash=null},
 pos(i){return CTR+(i?1:-1)*gap(this.r)},
 ai(i){const a=this.A[i],to=1-this.from;if(i!==to||this.wait>0||this.end!==null){a.k=null;return{}}
  const key=this.r+':'+this.from;if(a.k!==key){a.k=key;const sd=lerp(.16,.04,SK())*(1+this.r*.05);a.at=fly(this.r)+(Math.random()+Math.random()+Math.random()-1.5)*sd*1.6}
  return this.ft>=a.at&&this.tap[i]===null?{tu:1}:{}},
 update(dt){this.t+=dt;if(this.splash)this.splash.t+=dt;
  if(this.end!==null){this.end+=dt;if(this.end>2){this.done=true;this.result={winner:this.win}}return}
  const to=1-this.from;
  for(let i=0;i<2;i++){const ip=inp(this,i,dt);if(i===to&&this.wait<=0&&ip.tu&&this.tap[i]===null)this.tap[i]=this.ft}
  if(this.wait>0){this.wait-=dt;if(this.wait<=0){sfx('whoosh',{v:.5});this.ft=0;this.tap=[null,null]}return}
  this.ft+=dt;const F=fly(this.r),w=win(this.r)*POP.sb(to,'foc',.4),tp=this.tap[to];
  if(tp!==null){if(Math.abs(tp-F)<=w&&this.ft>=Math.max(tp,F-w)){sfx('pop',{v:.6});POP.pop(Math.abs(tp-F)<w*.35?'PERFECT!':'CAUGHT!',this.pos(to),GY-150,'#06d6a0');this.r++;this.from=to;this.wait=.55;return}
   if(Math.abs(tp-F)>w){this.miss(to);return}}
  else if(this.ft>F+w)this.miss(to);
  if(this.t>=TL){this.win=-1;this.end=0;sfx('thud')}},
 miss(i){const x=this.pos(i);this.splash={x,t:0};if(this.r>=6){POP.die(i,'splash',x,GY,{word:'MEGA SPLASH!'});POP.shake(.5)}else{POP.hurt(i,1.5,'pain');sfx('splash');POP.pop('SPLOOSH!',x,GY-150,'#0096c7')}
  this.soak=i;this.win=1-i;this.end=0},
 draw(){const P=POP.P,T=POP.T;beach();const to=1-this.from,F=fly(this.r),w=win(this.r)*POP.sb(to,'foc',.4);
  for(let i=0;i<2;i++){const x=this.pos(i),won=this.end!==null&&this.win===i,tgt=i===to&&this.wait<=0&&this.end===null;
   if(tgt){const k=Math.max(0,1-this.ft/F);g.save();g.globalAlpha=.8;shp(ell(x,GY-80,26+k*60,26+k*60,20),null,3,true,'#fff');g.restore();shp(ell(x,GY-80,26,26,16),null,3,true,'#06d6a0')}
   drawChar(P[i].c,x,GY,{dir:i?-1:1,pose:won?'cheer':tgt?'climb':'stand',mood:this.soak===i?'sad':won?'happy':tgt?'grit':'happy'});
   if(this.soak===i)for(let k=0;k<6;k++){g.fillStyle='#48cae4';g.fillRect(x-30+k*12,GY-100+((T*120+k*30)%100),4,9)}}
  if(this.end===null||this.soak<0){let bx,by;const a=this.pos(this.from),b=this.pos(to);
   if(this.wait>0){bx=a;by=GY-80}else{const p=Math.min(1.15,this.ft/F);bx=a+(b-a)*p;by=GY-80-Math.sin(Math.min(1,p)*Math.PI)*(110+this.r*12)+(p>1?(p-1)*300:0)}balloon(bx,by)}
  if(this.splash&&this.splash.t<1.2){const s=this.splash;for(let k=0;k<10;k++){const a=k/10*Math.PI,d=s.t*220;g.fillStyle='#48cae4';g.beginPath();g.arc(s.x+Math.cos(a)*d*(k%2?1:.6),GY-80-Math.sin(a)*d+s.t*s.t*300,6,0,7);g.fill()}}
  badge(0,12,56);badge(1,W-12,56,'right');
  txt(`Round ${this.r+1}`,W/2,96,30,'#111');txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,128,22,'#111');
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,200,40,'#ffd23f','center',6)}
});
})();
