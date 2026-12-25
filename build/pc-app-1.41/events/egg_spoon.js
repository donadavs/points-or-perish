/* Batch B3: Egg & Spoon Sprint. Hold to run; the faster you go the more the egg wobbles. Track event. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
const rnd=POP.rnd,clamp=POP.clamp,U=60,X0=100,LEN=X0+60*U,VMAX=320;
const BUMP=X0+20*U,WET0=X0+35*U,WET1=WET0+300,HOLE=X0+50*U;
const FIX=[{x:BUMP,k:.7},{x:HOLE,k:.85}];
const spike=v=>(v/VMAX)**2;

POP.event({
 id:'egg_spoon',name:'Egg & Spoon Sprint',where:'Field Day Track',moves:0,act:'Run',
 help:['Run: hold W or Space','Run: hold ↑'],
 blurb:'Hold the button to run, let go to steady your egg. The faster you go, the more it wobbles. Watch for the bump, the sprinkler and the pothole. Three cracked eggs and you are out!',
 arena(){POP.sky('#9be1ff','#e8fbff');cloud(200,90);cloud(700,70,.8);hills(330,24,'#a7d672',2);
  shp(rr(-10,400,W+20,160),'#6fbf4b',3);for(let x=0;x<W;x+=120)ln(x,430,x+60,430,3,'#fff');
  for(let x=20;x<W;x+=70){ln(x,340,x,400,3,'#fff');}ln(-10,350,W+10,350,3,'#fff');ln(-10,380,W+10,380,3,'#fff')},

 init(){this.t=0;const ob=FIX.slice();for(let m of [6,11,15,25,30,43,47,55])ob.push({x:X0+(m+rnd(-1.5,1.5))*U,k:.45,p:1});this.OBS=ob.sort((a,b)=>a.x-b.x);this.R=[0,1].map(()=>({d:X0,v:0,w:0,stun:0,cracks:0,dead:false,fin:null,passed:{},ai:{hold:true,mis:{}}}));
  this.cam=POP.camera({lead:.35,unit:U})},

 ai(i,dt){const r=this.R[i],A=r.ai;if(r.stun>0||r.dead||r.fin!==null)return{};
  const lead=r.d-this.R[1-i].d,thr=lerp(.5,.85,SK())-(lead>200?.12:lead<-200?-.04:0);
  A.lag=(A.lag||0)-dt;if(A.lag<=0){A.lag=lerp(.4,.06,SK())*rnd(.7,1.3);if(r.w>thr&&!A.greedy)A.hold=false;else if(r.w<thr-.22){A.hold=true;A.greedy=Math.random()<lerp(.3,0,SK())}}
  for(const o of this.OBS){const ahead=o.x-r.d;if(ahead>0&&ahead<190){if(A.mis[o.x]==null)A.mis[o.x]=Math.random()<lerp(.6,.08,SK());
    if(!A.mis[o.x]&&r.w+o.k*spike(r.v)>.9)return{}}}
  return A.hold?{u:true,tu:0}:{}},

 update(dt){this.t+=dt;const cam=this.cam;
  this.R.forEach((r,i)=>{if(r.dead||r.fin!==null)return;const I=inp(this,i,dt),gy=LANES.y[i];
   if(r.stun>0){r.stun-=dt;r.v=0;if(r.stun<=0)cam.say(i,'New egg','#06d6a0',r.d,gy-120);return}
   /* Speed: gets up to speed quicker. Focus: steadier hands, the egg wobbles less and settles faster */
   r.v=I.u?Math.min(VMAX,r.v+300*POP.sb(i,'spd',.25)*dt):Math.max(0,r.v-480*dt);r.d+=r.v*dt;
   const wet=r.d>WET0&&r.d<WET1;r.w=Math.max(0,r.w+(spike(r.v)*.55*POP.sb(i,'foc',-.15)*(wet?2.4:1)-.3*POP.sb(i,'foc',.2))*dt);
   for(const o of this.OBS)if(!r.passed[o.x]&&r.d>=o.x){r.passed[o.x]=1;r.w+=o.k*spike(r.v);if(r.v>60){sfx('bonk');cam.say(i,'Wobble!','#ffd23f',r.d,gy-120)}}
   if(r.w>=1){r.cracks++;r.w=0;r.v=0;sfx('splash');POP.shake(.15);
    if(r.cracks>=3){r.dead=true;POP.die(i,'goo',null,null,{s:LANES.s[i],word:'Scrambled!',at:()=>cam.screen(i,r.d,gy)})}else{r.stun=2;POP.hurt(i,2);cam.say(i,'Crack!','#ffd23f',r.d,gy-120)}}
   if(r.d>=LEN){r.fin=this.t;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,gy-120)}});
  if(this.R.every(r=>r.dead||r.fin!==null)||this.t>45)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d,a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;
  cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w;
   const gr=g.createLinearGradient(0,44,0,360);gr.addColorStop(0,'#9be1ff');gr.addColorStop(1,'#e8fbff');g.fillStyle=gr;g.fillRect(0,44,VW,H);
   for(let k=-1;k<VW/500+2;k++){const cx=k*500-((x0*.2)%500+500)%500;cloud(cx+120,100+(k%2)*30,.8)}
   const hp=[[-20,400]];for(let x=-20;x<=VW+40;x+=40){const wx=x+x0*.4;hp.push([x,300+Math.sin(wx*.006)*24+Math.sin(wx*.017)*9])}hp.push([VW+40,400]);shp(hp,'#a7d672',3);
   // crowd fence
   shp(rr(-10,336,VW+20,40),'#e9ecef',3);for(let k=0;k<VW/36+2;k++){const fx=k*36-((x0)%36+36)%36;ln(fx,336,fx,376,2,'#adb5bd')}
   for(let k=0;k<VW/90+2;k++){const fx=k*90-((x0*.9)%90+90)%90,h=(Math.floor((fx+x0*.9)/90)*37)%5;shp(ell(fx+40,326-h*2+Math.sin(T*6+k)*2,14,16,10),['#f4a261','#e76f51','#2a9d8f','#e9c46a','#8ecae6'][Math.abs(h)%5],2)}
   shp(rr(-10,376,VW+20,H-376+10),'#6fbf4b',3);ln(-10,430,VW+10,430,3,'#fff');ln(-10,476,VW+10,476,3,'#fff');
   for(let m=0;m<=60;m+=10){const sx=v.sx(X0+m*U);if(sx>-60&&sx<VW+60){ln(sx,386,sx,496,2,'#ffffffaa');txt(m+'m',sx,512,20,'#fff','center',3)}}
   const bx=v.sx(BUMP);if(bx>-120&&bx<VW+120){LANES.y.forEach(y=>shp([[bx-60,y+6],[bx-30,y-10],[bx,y-16],[bx+30,y-10],[bx+60,y+6]],'#5aa83c',2.5));shp(rr(bx-34,372,68,24,5),'#fffdf5',2);txt('Bump',bx,385,16,'#2d6a4f')}
   const wx0=v.sx(WET0),wx1=v.sx(WET1);if(wx1>-60&&wx0<VW+60){shp(rr(wx0,384,wx1-wx0,116,8),'#4fa3d1aa',2);for(let k=0;k<4;k++){const sx=wx0+40+k*(wx1-wx0-80)/3;ln(sx,500,sx,486,4,'#555');
     for(let j=-2;j<=2;j++){const a=j*.35+Math.sin(T*3+k)*.3;shp([[sx,486],[sx+Math.sin(a)*40,446-Math.cos(a)*8],[sx+Math.sin(a)*70,470]],null,2,false,'#8ecae6')}}txt('Sprinkler',(wx0+wx1)/2,398,18,'#1d3557')}
   this.OBS.forEach(o=>{if(!o.p)return;const px=v.sx(o.x);if(px>-40&&px<VW+40){shp(ell(px,458,12,7,8),'#adb5bd',2);shp(ell(px+8,414,10,6,8),'#adb5bd',2)}});
   const hx=v.sx(HOLE);if(hx>-80&&hx<VW+80){shp(ell(hx,456,34,10,12),'#5a3d2b',2.5);shp(ell(hx,414,28,8,12),'#5a3d2b',2.5)}
   const fx=v.sx(LEN);if(fx<VW+80&&fx>-80){for(let y=386;y<500;y+=14)for(let c=0;c<2;c++){g.fillStyle=((y-386)/14+c)%2?'#111':'#fff';g.fillRect(fx+c*10-10,y,10,14)}
    ln(fx-60,500,fx-60,300,4);ln(fx+60,500,fx+60,300,4);shp(rr(fx-70,290,140,34,6),'#ffd23f',3);txt('Finish',fx,308,22)}
   [1,0].forEach(i=>{const r=R[i],gy=LANES.y[i],s=LANES.s[i],c=P[i].c,x=v.sx(r.d);if(x<-80||x>VW+80)return;
    if(r.dead){drawChar(c,x,gy,{s});shp(ell(x,gy-30*s-c.h*s,26*s,10*s,10),'#ffd23f',2);return}
    const hold=r.v>15,stun=r.stun>0;
    drawChar(c,x,gy,{s,pose:r.fin!==null?'cheer':hold?'run':'stand',mood:stun?'sad':r.w>.7?'scared':r.w>.45?'surprised':'happy'});
    const hx=x+(c.w/2+6)*s,hy=gy-24*s-c.h*s*.45,a=Math.sin(T*(8+r.w*10))*r.w*.7,ex=hx+Math.cos(a)*40*s,ey=hy+Math.sin(a)*40*s;
    ln(hx,hy,ex,ey,3,'#adb5bd');if(!stun)shp(ell(ex+Math.sin(T*15)*r.w*4,ey-10*s,9*s,12*s,12),'#fffaf0',2.5);
    if(stun){const top=gy-24*s-c.h*s-4;shp([[x-24*s,top+4],[x,top-8],[x+24*s,top+4],[x+18*s,top+22],[x+14*s,top+8],[x-14*s,top+8],[x-18*s,top+26]],'#ffd23f',2);shp(ell(x+8,top-2,7,6,8),'#ffa62b',0)}})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const r=R[i],x=i?W-250:12;bar(x,98,238,(r.d-X0)/(LEN-X0),POP.teams[i].col);txt('egg',i?W-250:12,128,18,'#111','left');if(POP.me(i)&&!r.dead&&r.fin===null&&r.w>.62&&r.v>40)POP.cue('Wobbly! Let go!',W/2,150,'#e63946',24);bar(x+40,121,140,r.w,r.w>.7?'#ff4d4d':'#ffd23f');for(let k=0;k<3;k++)shp(ell(x+200+k*16,128,6,8,10),k<3-r.cracks?'#fffaf0':'#ffd23f',2)})}
});
})();
