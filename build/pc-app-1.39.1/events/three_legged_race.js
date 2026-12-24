/* Batch D5: Three-Legged Tangle. Each contestant is tied to a teammate. Tap STEP on the beat to stride.
   Off the beat = stumble, two in a row = faceplant. HOLD at the log to hop it. The mud puddle shortens strides.
   80 m course on the scrolling camera. If a contestant has no teammate left, they hop alone (shorter strides). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
const U=40,LEN=80*U,LOG=30*U,MUD0=55*U,MUD1=62*U,ANTS=70*U,WIN=.13,DUR=45;

POP.event({
 id:'three_legged_race',name:'Three-Legged Tangle',where:'Picnic Park',moves:0,act:'Step',
 help:['Step: tap W or Space on the beat, hold at the log','Step: tap ↑ on the beat, hold at the log'],
 youUp:46,touch:'Tap Step on the beat, hold it at the log',
 blurb:'You are tied to a teammate, so you have to step together. Tap Step right on the beat to stride. Miss the beat and you stumble. Hold the button at the log to hop it. First across the line wins.',
 arena(){POP.sunnyBg();shp(rr(-10,430,W+20,130),'#8bc34a',3);shp(rr(300,440,220,60,4),'#ef476f',3);for(let x=310;x<510;x+=30)ln(x,440,x,500,2,'#fff');shp(rr(620,400,160,40,18),'#8d6e63',3)},

 init(){this.t=0;this.ph=0;this.bp=.5;this.beatPulse=0;
  this.R=[0,1].map(i=>{const tm=POP.teams[i],mate=tm&&tm.chars?tm.chars.find(c=>c!==POP.P[i].c&&!c.dead&&!c.off):null;
   return{d:60,pend:0,mate,used:-1,miss:0,stum:0,plant:0,hold:0,hop:0,fin:null,mud:false,flash:0,last:''}});
  this.cam=POP.camera({lead:.32,unit:U})},

 beatDist(){const f=this.ph-Math.floor(this.ph);return Math.min(f,1-f)*this.bp},
 beatId(){return Math.round(this.ph)},
 atLog(r){return r.d>LOG-90&&r.d<LOG-6&&r.hop<=0},

 ai(i,dt){const r=this.R[i],a={};if(r.fin!==null||r.plant>0)return a;
  if(this.atLog(r)){r.lw=(r.lw||0)+dt;if(r.lw>lerp(.7,.12,SK()))a.u=1;return a}r.lw=0;
  // plan one tap per beat: on time with chance lerp(.6,.95), otherwise early or late
  const id=Math.ceil(this.ph-.25);
  if(r.pl!==id){r.pl=id;const lead=r.d-this.R[1-i].d,ok=Math.random()<lerp(.6,.95,SK())*(lead>120?.85:lead<-120?1.12:1);
   r.at=id+(ok?POP.rnd(-.07,.07):(Math.random()<.5?-1:1)*POP.rnd(.16,.24))/this.bp;r.tapped=false}
  if(!r.tapped&&this.ph>=r.at){r.tapped=true;a.tu=1}
  return a},

 tap(i){const r=this.R[i],id=this.beatId(),ok=this.beatDist()<WIN*POP.sb(i,'foc',.3)&&id!==r.used;/* Focus: a wider beat window */
  if(ok){r.used=id;r.miss=0;const st=(r.mate?90:68)*(r.mud?.6+.15*POP.sv(i,'str'):1);/* Strength: pushes through the mud better */r.pend+=st;r.flash=.25;r.last='good';sfx('tick')}
  else{r.miss++;r.last='bad';if(r.miss>=2){r.plant=1.5*POP.sb(i,'str',-.3);r.miss=0;r.pend=0;POP.hurt(i,1.2,'ko');sfx('thud');
    this.cam.say(i,r.mud?'Splat!':'Faceplant!','#ff4d4d',r.d,LANES.y[i]-90)}else{r.stum=.6;r.pend=0;POP.hurt(i,.5,'pain');sfx('bonk')}}},

 update(dt){this.t+=dt;this.bp=this.t>25?lerp(.5,.4,Math.min(1,(this.t-25)/12)):.5;const prev=this.ph;this.ph+=dt/this.bp;if(Math.floor(this.ph)!==Math.floor(prev))this.beatPulse=1;
  this.beatPulse=Math.max(0,this.beatPulse-dt*4);const cam=this.cam;
  this.R.forEach((r,i)=>{if(r.fin!==null)return;const I=inp(this,i,dt);r.flash=Math.max(0,r.flash-dt);
   r.mud=r.d>MUD0&&r.d<MUD1;
   if(r.plant>0){r.plant-=dt;return}if(r.stum>0)r.stum-=dt;
   if(r.hop>0){r.hop-=dt;r.d+=170*dt;return}
   if(this.atLog(r)){r.pend=0;if(I.u){r.hold+=dt;if(r.hold>.3){r.hop=.7;r.hold=0;sfx('jump');cam.say(i,'Hop!','#06d6a0',r.d,LANES.y[i]-110)}}else r.hold=0;return}
   r.hold=0;if(I.tu&&r.stum<=0)this.tap(i);
   if(r.pend>0){const m=Math.min(r.pend,(r.mud?170:280)*dt);r.d+=m;r.pend-=m;if(r.d>LOG-6&&r.d<LOG+40&&r.hop<=0){r.d=LOG-7;r.pend=0}}
   if(r.d>=LEN){r.fin=this.t;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,LANES.y[i]-120)}});
  const R=this.R;if(R.every(r=>r.fin!==null)||this.t>DUR||(R.some(r=>r.fin!==null)&&this.t-Math.min(...R.filter(r=>r.fin!==null).map(r=>r.fin))>1.5))this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:Math.abs(a-b)<1e-6?-1:a>b?0:1}},

 drawPair(i,x,gy,s){const r=this.R[i],P=POP.P,c=P[i].c,moving=r.pend>0||r.hop>0,y=gy-(r.hop>0?Math.sin((.7-r.hop)/.7*Math.PI)*70*s:0);
  const o={s:s*.85,pose:r.plant>0?'splat':r.hop>0?'jump':moving?'run':r.stum>0?'stand':'stand',mood:r.plant>0?'sad':r.stum>0?'surprised':r.fin!==null?'happy':'grit'};
  if(r.fin!==null)o.pose='cheer';
  if(r.mate){drawChar(r.mate,x-20*s,y,o);drawChar(c,x+20*s,y,o);shp(ell(x,y-14*s,10*s,6*s,8),'#e63946',2.5)}
  else drawChar(c,x,y-(moving?Math.abs(Math.sin(POP.T*14))*12*s:0),o);
  if(r.mud&&r.plant>0)shp(ell(x,y-20*s,40*s,14*s,10),'rgba(110,70,40,.8)',0)},

 draw(){const R=this.R,T=POP.T,cam=this.cam;
  cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w;
   g.fillStyle='#8ecae6';g.fillRect(0,44,VW,H);
   for(let k=Math.floor(x0*.3/300)-1;k<(x0*.3+VW)/300+1;k++){const x=k*300-x0*.3;POP.cloud(x+60,110+(k%3)*30,.8)}
   for(let k=Math.floor(x0*.6/260)-1;k<(x0*.6+VW)/260+1;k++){const x=k*260-x0*.6;POP.tree(x+80,392,.8,k%2?'#57cc99':'#38a169')}
   shp(rr(-10,392,VW+20,H),'#80b918',3);
   // picnic blankets, mud, log, ants, finish
   for(let k=Math.floor(x0/700);k<(x0+VW)/700+1;k++){const x=v.sx(k*700+200);if(k*700+200>LEN)continue;shp([[x,400],[x+160,400],[x+190,436],[x-30,436]],k%2?'#ef476f':'#4cc9f0',2.5);for(let q=0;q<4;q++)ln(x+q*40,400,x-30+q*55,436,1.5,'#fff')}
   const m0=v.sx(MUD0),m1=v.sx(MUD1);if(m1>-20&&m0<VW+20){shp(ell((m0+m1)/2,440,(m1-m0)/2+20,22,18),'#7f5539',3);txt('Mud',(m0+m1)/2,440,22,'#e6ccb2')}
   const lx=v.sx(LOG);if(lx>-80&&lx<VW+80){[1,0].forEach(k=>{const gy=LANES.y[k],s=LANES.s[k];shp(rr(lx-6-28*s,gy-36*s,56*s,36*s,14*s),'#8d6e63',3);shp(ell(lx-6+26*s,gy-18*s,9*s,16*s,10),'#d7a86e',2)})}
   const ax=v.sx(ANTS);if(ax>-200&&ax<VW+200)for(let k=0;k<9;k++){const x=ax-120+((T*40+k*30)%240);shp(ell(x,LANES.y[0]+18,4,3,6),'#111',0);shp(ell(x+6,LANES.y[0]+18,3,3,6),'#111',0)}
   const fx=v.sx(LEN);if(fx>-60&&fx<VW+60){ln(fx,452,fx,300,4);ln(fx+120,452,fx+120,300,4);shp(rr(fx,300,120,30,4),'#fff',3);txt('Finish',fx+60,316,22)}
   for(let m=10;m<80;m+=10){const x=v.sx(m*U);if(x>-20&&x<VW+20)txt(m+'m',x,480,18,'#2d6a4f')}
   [1,0].forEach(i=>{const r=R[i],x=v.sx(r.d);if(x<-100||x>VW+100)return;this.drawPair(i,x,LANES.y[i],LANES.s[i]);
    if(r.flash>0)txt('Step!',x,LANES.y[i]-140*LANES.s[i],26,'#06d6a0','center',4)})});
  // beat bar (shared clock): the dot slides into the target on every beat
  const bx=W/2,by=112,f=this.ph-Math.floor(this.ph);shp(rr(bx-160,by-14,320,28,14),'#fffdf5',3);shp(rr(bx-24,by-14,48,28,10),'#06d6a0',2);
  [f,f-1].forEach(q=>{const x=bx+q*-150;if(Math.abs(x-bx)<160)shp(ell(x,by,10,10,10),'#111',0)});
  shp(ell(bx,by,14+this.beatPulse*10,14+this.beatPulse*10,14),null,3,true,'#ff4d4d');
  const hint=[0,1].map(i=>this.atLog(R[i])?'Hold to hop!':R[i].plant>0?'Faceplant!':R[i].stum>0?'stumble!':'');
  if(hint[0])txt(hint[0],bx,by+34,22,'#ff4d4d','center',4);
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/LEN,POP.teams[i].col))}
});
})();
