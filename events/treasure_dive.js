/* Location event (sunken_ship): Treasure Dive. Hold SWIM to rise, let go to sink, left/right to steer.
   Grab gold on the sea floor, but it only counts once you bring it up to the surface. Your air runs out underwater:
   run out and you pop up out of the sea in a burst of bubbles (blast). Puffer fish make you drop what you carry. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const LOC='sunken_ship',SURF=150,FLOOR=500,AIR=6.5,DUR=40;
const back=()=>{const f=POP.BGS[LOC];if(f)f();else{g.fillStyle='#023e8a';g.fillRect(0,0,W,H)}};
POP.event({
 id:'treasure_dive',name:'Treasure Dive',where:'The Sunken Ship',location:LOC,moves:1,act:'Swim',help:['P1: A/D steer, hold W to swim up','P2: ←/→ steer, hold ↑ to swim up'],
 blurb:'Treasure! Dive down to the shipwreck and grab the gold, then swim it back up to the surface before your air runs out. The deeper the gold, the more it is worth. Watch out for puffer fish.',
 arena(){back()},
 init(){this.t=0;this.gold=[];for(let k=0;k<9;k++)this.gold.push(this.coin());
  this.fish=[0,1,2].map(k=>({x:POP.rnd(100,860),y:260+k*80,vx:(k%2?1:-1)*POP.rnd(60,110)}));
  this.R=[0,1].map(i=>({x:i?640:320,y:SURF,vy:0,air:AIR,carry:0,bank:0,dead:false,dir:i?-1:1,stun:0,tgt:null,think:0,greed:1}))},
 coin(){const y=POP.rnd(280,FLOOR-12);return{x:POP.rnd(60,900),y,v:y>440?3:y>360?2:1}},
 ai(i,dt){const r=this.R[i],a={};if(r.dead)return a;const o=this.R[1-i],lead=(r.bank+r.carry)-(o.bank+o.carry);
  const need=(r.y-SURF)/190+.4;r.think-=dt;
  if(r.think<0){r.think=.4;r.greed=lerp(.55,1.45,SK())*(1+POP.rnd(-.25,.25))*(lead>2?1.2:lead<-2?.9:1)}
  const up=r.air<need*r.greed+.2||r.carry>=lerp(3,6,SK())||(r.carry>0&&this.t>DUR-3);
  if(up){a.u=1;const near=this.fish.find(f=>Math.abs(f.x-r.x)<70&&f.y<r.y&&r.y-f.y<90);if(near)(near.x>r.x?a.l=1:a.r=1);return a}
  if(!r.tgt||!this.gold.includes(r.tgt)){let best=null,bs=-1e9;for(const c of this.gold){const s=c.v*60-Math.hypot(c.x-r.x,(c.y-r.y)*.6)*.5-(c.y-SURF)*lerp(.5,.1,SK());if(s>bs){bs=s;best=c}}r.tgt=best}
  const c=r.tgt;if(c){if(Math.abs(c.x-r.x)>12)(c.x>r.x?a.r=1:a.l=1);if(c.y<r.y-10&&Math.random()<.6)a.u=1}
  if(r.y<SURF+4&&r.air<AIR*.9)a.u=0;return a},
 update(dt){this.t+=dt;
  this.fish.forEach(f=>{f.x+=f.vx*dt;if(f.x<60||f.x>900)f.vx*=-1;f.y+=Math.sin(POP.T*2+f.x*.01)*20*dt});
  this.R.forEach((r,i)=>{if(r.dead)return;const I=inp(this,i,dt);const st=r.stun>0;r.stun-=dt;
   const mv=st?0:(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;const heavy=1+r.carry*.06*POP.sb(i,'str',-.2);/* Strength: gold weighs you down less. Speed: a faster swimmer */
   r.x=POP.clamp(r.x+mv*190*POP.sb(i,'spd',.075)/heavy*dt,30,W-30);
   r.vy+=(I.u&&!st?-620*POP.sb(i,'spd',.05)/heavy:240*heavy)*dt;r.vy*=Math.pow(.25,dt);r.vy=POP.clamp(r.vy,-210,150);r.y+=r.vy*dt;
   if(r.y<SURF){r.y=SURF;r.vy=0}if(r.y>FLOOR){r.y=FLOOR;r.vy=0}
   if(r.y<=SURF+2){if(r.carry){r.bank+=r.carry;r.bt=this.t;sfx('coin');POP.pop&&POP.pop('+'+r.carry,r.x,SURF-70,'#ffd23f');r.carry=0}r.air=Math.min(AIR,r.air+dt*3)}
   else{r.air-=dt;if(r.air<1.5&&Math.floor(r.air*4)!==Math.floor((r.air+dt)*4))sfx('tick',{p:1.4,v:.4})}
   for(const c of this.gold){if(Math.abs(c.x-r.x)<26&&Math.abs(c.y-(r.y-20))<30){r.carry+=c.v;c.gone=1;sfx('pop',{p:1.4})}}
   for(const f of this.fish){if(st)break;if(Math.abs(f.x-r.x)<34&&Math.abs(f.y-(r.y-30))<34){r.stun=.8;f.puff=POP.T;sfx('bonk');POP.hurt(i,.8);if(r.carry){r.carry=Math.floor(r.carry/2);POP.pop&&POP.pop('Dropped!',r.x,r.y-80,'#ff4d4d')}}}
   if(r.air<=0){r.dead=true;sfx('bubbles',{dur:.8});POP.die(i,'blast',r.x,r.y,{s:.7,dir:r.dir,word:'Blub!'})}});
  this.gold=this.gold.filter(c=>!c.gone);while(this.gold.length<9)this.gold.push(this.coin());
  const d0=this.R[0].dead,d1=this.R[1].dead;
  if(d0||d1){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0};return}
  if(this.t>DUR){this.done=true;const A=this.R[0],B=this.R[1],a=A.bank*1000-(A.bt||0),b=B.bank*1000-(B.bt||0);this.result={winner:A.bank+B.bank===0||a===b?-1:a>b?0:1}}},
 draw(){const P=POP.P,T=POP.T;back();g.fillStyle='rgba(2,62,138,.35)';g.fillRect(0,SURF,W,H);
  shp([[-10,SURF],...Array.from({length:25},(_,k)=>[k*40,SURF+Math.sin(T*2+k)*4]),[W+10,SURF]],null,3,false,'#caf0f8');
  for(const c of this.gold){const s=6+c.v*3;shp(ell(c.x,c.y,s,s,10),'#ffd23f',2);txt(String(c.v),c.x,c.y+1,11,'#7a5c00')}
  for(const f of this.fish){const pf=f.puff&&T-f.puff<.6?1.5:1,d=f.vx>0?1:-1;shp(ell(f.x,f.y,22*pf,18*pf,12),'#ffb703',2.5);for(let k=0;k<6;k++){const an=k/6*Math.PI*2;ln(f.x+Math.cos(an)*20*pf,f.y+Math.sin(an)*16*pf,f.x+Math.cos(an)*27*pf,f.y+Math.sin(an)*22*pf,2)}
   shp([[f.x-d*20,f.y],[f.x-d*34,f.y-10],[f.x-d*34,f.y+10]],'#fb8500',2);g.fillStyle='#111';g.fillRect(f.x+d*10-2,f.y-6,4,4)}
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c;if(r.dead)return;
   drawChar(c,r.x,r.y,{s:.7,dir:r.dir,pose:r.y<=SURF+2?'stand':r.vy<0?'climb':'jump',mood:r.air<2?'scared':r.stun>0?'angry':r.carry?'happy':'grit'});
   if(r.y>SURF+4&&Math.floor(T*3+i)%2)shp(ell(r.x+8*r.dir,r.y-110+((T*60)%40)*-1,4,4,6),'#caf0f8',1.5);
   bar(r.x-30,r.y+10,60,Math.max(0,r.air/AIR),r.air<2?'#ff4d4d':'#caf0f8');if(r.carry)txt('+'+r.carry,r.x+40,r.y-60,18,'#ffd23f','center',4)});
  [0,1].forEach(i=>{const r=this.R[i];if(!POP.me(i)||r.dead||this.done||r.y<SURF+30)return;const low=r.air<(r.y-SURF)/190+1.3;if(low||r.carry&&!r.bank)POP.cue(low?'Air! Swim up!':'▲ Bring it up!',r.x,r.y-150<100?r.y+45:r.y-150,low?'#e63946':'#2f9e44',20)});
  [0,1].forEach(i=>txt(this.R[i].bank+' gold',i?W-110:110,104,22,'#ffd23f','center',4));
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#fff','center',5)}
});
})();
