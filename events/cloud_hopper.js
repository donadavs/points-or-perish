/* Location event (cloud_kingdom): Cloud Hopper. Each contestant climbs their own column of clouds.
   You bounce automatically when you land on a white cloud; steer left/right. Clouds puff away soon after a bounce.
   Grey rain clouds can't hold you. Fall off the bottom of your column = fall. First to the castle (or highest) wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp,cloud}=POP;
const LOC='cloud_kingdom',CW=W/2,TOP=3000,BV=-760,GRV=1400,DUR=45;
const back=()=>{const f=POP.BGS[LOC];if(f)f();else{g.fillStyle='#bde0fe';g.fillRect(0,0,W,H)}};
POP.event({
 id:'cloud_hopper',name:'Cloud Hopper',where:'The Cloud Kingdom',location:LOC,moves:1,act:null,help:['P1: A/D steer','P2: ←/→ steer'],
 blurb:'Bounce up the clouds to the castle in the sky! You bounce on every white cloud (land in the middle for a super bounce), but each one puffs away soon after. Grey rain clouds will not hold you. Fall off the bottom and down you go.',
 arena(){back()},
 init(){this.t=0;const cl=[{x:CW/2,y:0,w:150,grey:false}];let y=0;
  let px=CW/2;while(y<TOP+200){y+=POP.rnd(85,140);const grey=y>300&&Math.random()<.18;const nx=POP.clamp(px+POP.rnd(-210,210),70,CW-70);if(!grey)px=nx;cl.push({x:nx,y,w:POP.rnd(80,120),grey,vx:y>900&&Math.random()<.3?POP.rnd(-60,60):0});
   if(grey){y+=POP.rnd(20,40);px=POP.clamp(px+POP.rnd(-160,160),70,CW-70);cl.push({x:px,y,w:POP.rnd(90,120),grey:false,vx:0})}}
  // each column gets its own copy of the same layout
  this.C=[0,1].map(()=>cl.map(c=>({...c,gone:-1})));
  this.R=[0,1].map(()=>({x:CW/2,h:0,vh:0,dead:false,fin:null,best:0,cam:0,tgt:null,err:0,dir:1}))},
 ai(i,dt){const r=this.R[i],a={};if(r.dead||r.fin!==null)return a;const cs=this.C[i];
  if(!r.tgt||r.tgt.gone>=0&&r.tgt.gone<this.t-.4||(r.vh<0&&r.tgt.h<r.h-30&&r.h>r.tgt.y+20)||r.landed){r.landed=0;
   const peak=r.h+(r.vh>0?r.vh*r.vh/(2*GRV):0);let best=null,bs=-1e9;
   for(const c of cs){if(c.gone>=0)continue;if(c.y>peak-10||c.y<r.h-260)continue;const dx=Math.abs(c.x-r.x);const s=c.y-dx*.6-(c.grey?(Math.random()<lerp(.5,.03,SK())?0:900):0);if(s>bs){bs=s;best=c}}
   r.tgt=best;r.err=POP.rnd(-1,1)*lerp(45,6,SK())*(Math.random()<lerp(.2,.7,SK())?.2:1)}
  if(r.tgt){const tx=r.tgt.x+r.err;if(Math.abs(tx-r.x)>8)(tx>r.x?a.r=1:a.l=1)}return a},
 update(dt){this.t+=dt;
  this.R.forEach((r,i)=>{if(r.dead||r.fin!==null)return;const I=inp(this,i,dt),cs=this.C[i];
   cs.forEach(c=>{if(c.vx){c.x+=c.vx*dt;if(c.x<60||c.x>CW-60)c.vx*=-1}});
   const mv=(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;r.x=POP.clamp(r.x+mv*300*POP.sb(i,'spd',.2)*dt,20,CW-20);
   const ph=r.h;r.vh-=GRV*dt;r.h+=r.vh*dt;
   if(r.vh<0)for(const c of cs){if(c.grey||c.gone>=0&&this.t-c.gone>.5)continue;if(ph>=c.y&&r.h<=c.y&&Math.abs(c.x-r.x)<c.w/2+6){const sup=Math.abs(c.x-r.x)<14*POP.sb(i,'foc',.45);r.h=c.y;r.vh=-BV*(sup?1.18:1);if(sup&&!c.grey){POP.pop&&POP.pop('SUPER!',i*CW+r.x,500-(c.y-r.cam)-60,'#ffd23f')}if(c.gone<0)c.gone=this.t;r.landed=1;sfx('boing',{v:.4,p:1+c.y/TOP*.5});break}}
   r.best=Math.max(r.best,r.h);r.cam=Math.max(r.cam,r.h-150);
   if(r.h<r.cam-120){r.dead=true;sfx('fall_whistle');POP.die(i,'fall',i*CW+r.x,H-10,{s:.7,dir:r.dir,word:'WHEEE!'})}
   if(r.h>=TOP){r.fin=this.t;sfx('win');POP.pop&&POP.pop('CASTLE!',i*CW+r.x,200,'#06d6a0')}});
  const R=this.R;if(R.every(r=>r.dead||r.fin!==null)||this.t>DUR){this.done=true;const sc=r=>r.fin!==null?1e6-r.fin:r.dead?-1e6+r.best:r.best;const a=sc(R[0]),b=sc(R[1]);this.result={winner:a===b?-1:a>b?0:1}}
  else if(R.some(r=>r.dead)&&R.some(r=>r.fin!==null)){this.done=true;this.result={winner:R[0].fin!==null?0:1}}},
 draw(){const P=POP.P,T=POP.T;back();
  [0,1].forEach(i=>{const r=this.R[i],x0=i*CW,cam=r.cam,sy=h=>500-(h-cam);g.save();g.beginPath();g.rect(x0,44,CW,H-44);g.clip();
   const k=Math.min(1,cam/TOP);g.fillStyle=`rgba(${Math.round(30+k*20)},${Math.round(60-k*30)},${Math.round(140+k*40)},${.15+k*.45})`;g.fillRect(x0,44,CW,H);
   if(sy(TOP)>0){const cy=sy(TOP)-30;shp(rr(x0+CW/2-70,cy-110,140,110,6),'#f1faee',3);shp([[x0+CW/2-80,cy-110],[x0+CW/2,cy-170],[x0+CW/2+80,cy-110]],'#e63946',3);shp(rr(x0+CW/2-18,cy-50,36,50,16),'#6d4c41',2)}
   for(const c of this.C[i]){const y=sy(c.y);if(y<20||y>H+40)continue;let a=1;if(c.gone>=0){a=Math.max(0,1-(this.t-c.gone-.2)/.4);if(a<=0)continue}
    g.globalAlpha=a;const cx=x0+c.x,col=c.grey?'#8d99ae':'#fff';shp(ell(cx,y+8,c.w/2,16,14),col,2.5);shp(ell(cx-c.w*.2,y-2,c.w*.22,14,10),col,0);shp(ell(cx+c.w*.15,y-4,c.w*.25,16,10),col,0);
    if(c.grey&&Math.floor(T*4+c.x)%2)for(let d=0;d<3;d++)ln(cx-20+d*20,y+28,cx-24+d*20,y+40,2,'#4cc9f0');g.globalAlpha=1}
   if(!r.dead)drawChar(P[i].c,x0+r.x,sy(r.h),{s:.6,dir:r.dir,pose:r.fin!==null?'cheer':r.vh>0?'jump':'stand',mood:r.vh<-500?'scared':'happy'});
   g.restore();bar(x0+20,100,CW-40,r.best/TOP,POP.teams[i].col)});
  ln(CW,44,CW,H,4);badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#111','center',5)}
});
})();
