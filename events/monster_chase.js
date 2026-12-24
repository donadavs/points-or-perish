/* Batch D3: Run From the Blob. A looping basement (3 screens, wraps around), a blob that hunts the nearest contestant
   and gets faster, then splits in two at 25 s. Hop the crates, and leap right over the blob when it closes in.
   Uses the scrolling camera; an arrow at the edge of your view points at any blob that is off screen. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
const L=2880,SPD=260,DUR=40,ZONE=44,CLEAR=55;
const ring=d=>((d%L)+L*1.5)%L-L/2;          // shortest signed distance on the loop

POP.event({
 id:'monster_chase',name:'Run From the Blob',where:'The Basement',moves:1,act:'Jump',
 help:['P1: A/D run, W jump','P2: ←/→ run, ↑ jump'],
 blurb:'Something big and gloopy lives in the basement, and it is hungry. Run, hop the crates, and leap clean over the blob when it catches up. It splits in two near the end. Last one not eaten wins.',
 arena(){g.fillStyle='#3d3a4b';g.fillRect(0,0,W,H);for(let y=60;y<430;y+=40)for(let x=(y/40%2)*40;x<W;x+=80)shp(rr(x,y,76,36,3),'#4a4659',1.5,true,'#2a2733');
  shp(rr(-10,430,W+20,130),'#5c5470',3);shp(ell(760,330,90,80,16),'#8ac926',4);shp(ell(730,310,12,14,8),'#fff',2);shp(ell(790,310,12,14,8),'#fff',2)},

 init(){this.t=0;this.R=[0,1].map(i=>({d:300+i*L/2,y:0,vy:0,air:false,dir:1,stun:0,dead:false,eat:0,plan:null}));
  this.M=[{x:300+L/4+(Math.random()<.5?-1:1)*POP.rnd(90,220),s:1,ph:0,tgt:0}];this.split=false;
  const cr=[];for(let x=380;x<L-150;x+=POP.rnd(380,600))cr.push({x,h:POP.rnd(30,44)});this.cr=cr;
  this.cam=POP.camera({lead:.42,unit:10,split:true})/* always split: the runners start on opposite sides of the loop, so the CPU would never be on screen */},

 nearM(r){let best=null,bd=1e9;for(const m of this.M){const d=ring(m.x-r.d);if(Math.abs(d)<Math.abs(bd)){bd=d;best=m}}return[best,bd]},
 mspd(){return SPD*lerp(1.05,1.3,Math.min(1,this.t/DUR))},

 ai(i,dt){const r=this.R[i],a={};if(r.dead)return a;const[m,dx]=this.nearM(r);const ad=Math.abs(dx),dirM=Math.sign(dx)||1;
  const err=lerp(.3,.03,SK());
  // commit to leaping over the blob when it is close and we can't outrun it (or a crate is in the way)
  const coming=(m.v||0)*dirM<-this.mspd()*lerp(.2,.6,SK());
  if(!r.plan&&coming&&ad<lerp(330,200,SK())+POP.rnd(-30,30)){r.plan={jd:165+POP.rnd(-1,1)*err*SPD*2.2}}
  if(r.plan&&(ad>380||!coming&&ad>r.plan.jd))r.plan=null;
  if(r.leap&&!r.air&&r.y===0&&Math.sign(dx)!==r.leap)r.leap=0;
  let go=r.leap||(r.air?r.dir:r.plan?dirM:-dirM);if(go>0)a.r=1;else a.l=1;
  if(r.plan&&!r.air&&ad<=r.plan.jd-r.y*.5&&Math.sign(dx)===go){a.tu=1;r.plan=null;r.leap=go}
  // crates
  if(!r.air&&!a.tu&&!r.plan&&!r.leap){for(const c of this.cr){const cd=ring(c.x-r.d)*go;if(cd>0&&cd<lerp(70,48,SK())+POP.rnd(-1,1)*err*SPD){a.tu=1;break}}}
  return a},

 update(dt){this.t+=dt;const R=this.R,cam=this.cam;
  /* Cunning: a sharp runner spots where the blob is going to split off, a moment before it happens */
  if(!this.split&&this.t>23.4&&this.preX==null){let bx=0,bd=-1;for(let x=0;x<L;x+=40){const d=Math.min(...R.filter(r=>!r.dead).map(r=>Math.abs(ring(x-r.d))));if(d>bd){bd=d;bx=x}}this.preX=bx}
  if(!this.split&&this.t>25){this.split=true;const m=this.M[0];let bx=this.preX!=null?this.preX:0,bd=-1;if(this.preX==null)for(let x=0;x<L;x+=40){const d=Math.min(...R.filter(r=>!r.dead).map(r=>Math.abs(ring(x-r.d))));if(d>bd){bd=d;bx=x}}this.M.push({x:bx,s:1,ph:2,tgt:1,v:0});sfx('splash');POP.shake(.4);
   R.forEach((r,i)=>cam.say(i,'It split!','#8ac926',r.d,300))}
  R.forEach((r,i)=>{if(r.dead){r.eat+=dt;return}const I=inp(this,i,dt);
   const top=x=>{for(const c of this.cr)if(Math.abs(ring(c.x-x))<20)return -c.h;return 0};
   if(r.stun>0)r.stun-=dt;else{const mv=(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;const nd=r.d+mv*SPD*POP.sb(i,'spd',.12)*dt;
    if(top(nd)<0&&r.y>top(nd)+2&&top(r.d)===0){r.d-=mv*14;r.stun=.4;r.vy=-200;r.air=true;POP.hurt(i,.5,'pain');sfx('bonk');cam.say(i,'Bonk!','#ffd23f',r.d,LANES.y[i]-100)}else r.d=nd}
   if(I.tu&&!r.air){r.vy=-620;r.air=true;sfx('jump')}
   const fl=top(r.d);if(!r.air&&r.y<fl-1)r.air=true;
   if(r.air){r.vy+=1700*dt;r.y+=r.vy*dt;if(r.y>=fl&&r.vy>=0){r.y=fl;r.vy=0;r.air=false}}else r.y=fl});
  // blobs: each hunts the nearest living contestant (after the split, they try to take one each)
  const alive=R.map((r,i)=>i).filter(i=>!R[i].dead);
  this.M.forEach((m,k)=>{if(!alive.length)return;let tg=alive.reduce((b,i)=>Math.abs(ring(R[i].d-m.x))<Math.abs(ring(R[b].d-m.x))?i:b,alive[0]);
   if(this.M.length>1&&alive.length>1&&k===1){const o=this.M[0],t0=alive.reduce((b,i)=>Math.abs(ring(R[i].d-o.x))<Math.abs(ring(R[b].d-o.x))?i:b,alive[0]);tg=alive.find(i=>i!==t0)}
   m.tgt=tg;const dx=ring(R[tg].d-m.x),want=Math.sign(dx)||1,ms=this.mspd();m.v=POP.clamp((m.v||0)+want*560*dt,-ms,ms);m.dir=m.v>=0?1:-1;m.x+=m.v*dt;m.ph+=dt;
   alive.forEach(i=>{const r=R[i];if(r.dead)return;if(Math.abs(ring(r.d-m.x))<ZONE&&r.y>-CLEAR){r.dead=true;const wd=r.d,lane=LANES.y[i];
     // the blob doesn't always keep what it catches: often it spits them out, dazed (out of the round, but not a death)
     if(Math.random()<.55){r.ko=true;POP.hurt(i,99,'ko');sfx('splash');cam.say(i,'Spat out!','#8ac926',r.d,LANES.y[i]-100);return}
     POP.die(i,'goo',null,null,{s:LANES.s[i],dir:r.dir,word:'Gulp!',at:()=>{const c=cam.pos[cam.views.length>1?i:0];return cam.screen(i,wd+L*Math.round((c-wd)/L),lane)}});cam.say(i,'Chomped!','#8ac926',r.d,LANES.y[i]-120)}})});
  const d0=R[0].dead,d1=R[1].dead;
  if(d0||d1){if(!this.endT)this.endT=this.t;if(this.t-this.endT>.8||(d0&&d1)){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0}}return}
  if(this.t>DUR){this.done=true;const near=r=>Math.min(...this.M.map(m=>Math.abs(ring(m.x-r.d))));const a=near(R[0]),b=near(R[1]);this.result={winner:Math.abs(a-b)<5?-1:a>b?0:1}}},

 drawBlob(x,gy,m,s=1){const T=POP.T,w=Math.sin(T*6+m.ph*3)*6;
  shp([[x-70,gy],[x-66,gy-60-w],[x-40,gy-100],[x,gy-112+w],[x+40,gy-100],[x+66,gy-60+w],[x+70,gy]],'#8ac926',4);
  for(let k=0;k<4;k++)shp(ell(x-50+k*33,gy+2,12,6,8),'#8ac926',3);
  const e=m.dir*10;shp(ell(x-20+e,gy-72,13,16,10),'#fff',2.5);shp(ell(x+20+e,gy-72,13,16,10),'#fff',2.5);
  shp(ell(x-18+e*1.4,gy-70,5,6,8),'#111',0);shp(ell(x+22+e*1.4,gy-70,5,6,8),'#111',0);
  shp([[x-26+e,gy-36],[x+26+e,gy-36],[x+e,gy-18+Math.abs(w)*2]],'#5e1a1a',3);for(let k=0;k<4;k++)shp([[x-22+e+k*12,gy-36],[x-16+e+k*12,gy-28],[x-10+e+k*12,gy-36]],'#fff',1.5)},

 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;
  cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w,rep=p=>p+L*Math.round((x0+VW/2-p)/L);
   if(!this.split&&this.preX!=null&&v.i!=null&&POP.P[v.i].ctrl!=='cpu'&&this.t>25-(POP.stat(v.i,'cun')-1)/4*1.6){const sx=v.sx(rep(this.preX));g.globalAlpha=.6;g.setLineDash([6,6]);shp(ell(sx,LANES.y[0]-10,50,14,14),null,3,true,'#8ac926');g.setLineDash([]);g.globalAlpha=1;txt('!',sx,LANES.y[0]-60+Math.sin(POP.T*10)*4,30,'#8ac926','center',4)}
   g.fillStyle='#3d3a4b';g.fillRect(0,44,VW,H);
   // brick wall (parallax), pipes, shelves and bulbs: all repeat every L so the loop is seamless
   for(let y=60;y<392;y+=36){const off=(y/36%2)*40;for(let x=-((x0*.6)%80+80)%80-80+off;x<VW+80;x+=80)shp(rr(x,y,76,32,3),'#48445a',1.2,true,'#2a2733')}
   ln(-10,96,VW+10,96,10,'#6c6a7c');ln(-10,96,VW+10,96,2);
   for(let k=Math.floor(x0/240)-1;k<(x0+VW)/240+1;k++){const sx=v.sx(k*240),kk=((k%12)+12)%12;
    if(kk%3===0){ln(sx,46,sx,120,2);shp(ell(sx,130,10,12,8),`rgba(255,240,150,${.7+.3*Math.sin(T*8+k)})`,2)}
    if(kk===4||kk===9){shp(rr(sx-60,230,120,14),'#8d6e63',2.5);shp(rr(sx-50,196,26,34,4),'#e0a96d',2);shp(ell(sx+20,212,16,18,10),'#a5d8ff',2)}
    if(kk===7){shp(rr(sx-50,250,100,140,12),'#9a8c98',3);shp(ell(sx,300,22,22,12),'#ff7b00',3);txt('Boiler',sx,360,18,'#111')}}
   shp(rr(-10,392,VW+20,H),'#5c5470',3);ln(-10,430,VW+10,430,2,'#3d3a4b');
   const seam=v.sx(rep(0));if(seam>-50&&seam<VW+50){txt('B1',seam,410,20,'#bbb')}
   // crates on both lanes
   const drawCr=lane=>{for(const c of this.cr){const sx=v.sx(rep(c.x));if(sx<-60||sx>VW+60)continue;const gy=LANES.y[lane],s=LANES.s[lane],w=40*s,h=c.h*s;
    shp(rr(sx-w/2,gy-h,w,h,3),lane?'#b08968':'#c8a27a',2.5);ln(sx-w/2,gy-h,sx+w/2,gy,1.5);ln(sx+w/2,gy-h,sx-w/2,gy,1.5)}};
   [1,0].forEach(i=>{drawCr(i);const r=R[i],gy=LANES.y[i],s=LANES.s[i],x=v.sx(rep(r.d));
    if(r.dead&&!r.ko)return;if(x<-80||x>VW+80)return;if(r.ko){drawChar(P[i].c,x,gy,{s,pose:'stand',mood:'sad'});return}const[,dx]=this.nearM(r);
    drawChar(P[i].c,x,gy+r.y*s,{s,dir:r.dir,pose:r.air?'jump':r.stun>0?'stand':'run',mood:Math.abs(dx)<260?'scared':r.stun>0?'angry':'surprised'})});
   this.M.forEach(m=>{const x=v.sx(rep(m.x));if(x>-120&&x<VW+120)this.drawBlob(x,LANES.y[0]+4,m)});
   // arrow toward the nearest blob when none is on screen
   const me=R[v.i];if(!me.dead){const vis=this.M.some(m=>{const x=v.sx(rep(m.x));return x>-40&&x<VW+40});
    if(!vis){const[,dx]=this.nearM(me),right=dx>0,ax=right?VW-50:50,ay=250,f=right?1:-1;shp([[ax-20*f,ay-26],[ax+24*f,ay],[ax-20*f,ay+26]],'#ff4d4d',4);txt(Math.round(Math.abs(dx)/10)+'m',ax-8*f,ay+46,26,'#ff4d4d','center',4)}}});
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,70,30,'#fff','center',5);
  if(!this.split&&this.t>22)txt('It is wobbling...',W/2,104,22,'#8ac926','center',4)}
});
})();
