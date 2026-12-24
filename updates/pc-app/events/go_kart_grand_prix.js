/* Go-Kart Grand Prix: a downhill kart race on a winding mountain road.
   Right = gas, Left = brake, Action = BOOST (3 per race). Take the hairpins too fast and you spin out,
   or way too fast and you sail off the edge. Uses the shared track camera and depth lanes. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp,LANES}=POP;
const LEN=7000,MAXV=520,BOOSTV=760;

function kart(x,y,s,col,c,r,T){g.save();g.translate(x,y);g.scale(s,s);
  const tilt=r.spin>0?Math.sin(T*30)*.4:0;g.rotate(tilt);
  drawChar(c,-4,-22,{s:.62,pose:r.fin!==null?'cheer':'stand',mood:r.spin>0?'scared':r.boostT>0?'grit':r.v>MAXV*.9?'surprised':'happy'});
  shp(rr(-46,-30,92,26,8),col,3);shp([[40,-30],[56,-20],[46,-4]],col,3);shp(rr(-52,-44,12,20,3),'#555',2);
  for(const wx of[-30,30]){shp(ell(wx,-2,13,13,10),'#222',2.5);const a=r.d/14;ln(wx,-2,wx+Math.cos(a)*9,-2+Math.sin(a)*9,2,'#ddd')}
  if(r.boostT>0)for(let k=0;k<3;k++)shp([[-52,-24+k*8],[-80-Math.random()*30,-20+k*8],[-52,-16+k*8]],k%2?'#ffd23f':'#ff7b00',1.5);
  g.restore()}

POP.event({
 id:'go_kart_grand_prix',name:'Go-Kart Grand Prix',where:'Wiggly Mountain Road',moves:1,act:'Boost',
 help:['Gas: D · Brake: A · Boost: W','Gas: → · Brake: ← · Boost: ↑'],
 touch:'▶ gas, ◀ brake, tap Boost',
 blurb:'A downhill go-kart race! Hold right for gas and left to brake. You get three boosts. Slow down for the hairpin turns or you will spin out, or fly right off the mountain.',
 arena(){POP.sky('#9ad1ff','#e8f6ff');shp([[0,430],[200,170],[420,430]],'#8d99ae',3);shp([[520,430],[760,140],[980,430]],'#8d99ae',3);
  shp(rr(-10,400,W+20,40),'#555',3);for(let x=0;x<W;x+=60)ln(x,420,x+30,420,3,'#fff');shp(rr(-10,440,W+20,120),'#6a994e',3);
  for(let x=20;x<W;x+=90){ln(x,400,x,370,4,'#ccc');}ln(-10,376,W+10,376,4,'#e63946');POP.sign(700,300,200,'Hairpin ahead')},

 init(){this.t=0;const Z=[];let x=900;while(x<LEN-500){const w=260+Math.random()*200,lim=Math.round(240+Math.random()*120);Z.push({x,w,lim});x+=w+700+Math.random()*700}
  this.Z=Z;const O=[];for(let k=0;k<6;k++){const ox=1400+Math.random()*(LEN-2200);if(!Z.some(z=>ox>z.x-120&&ox<z.x+z.w+120))O.push({x:ox,w:70})}this.O=O;
  this.R=[0,1].map(()=>({d:40,v:0,spin:0,boosts:3,boostT:0,fin:null,dead:false,fall:0,react:Math.random()}));this.cam=POP.camera({lead:.32,unit:10})},

 zoneAt(d){return this.Z.find(z=>d>=z.x&&d<=z.x+z.w)},
 ai(i,dt){const r=this.R[i],o=this.R[1-i],a={r:true},sk=SK();
  const look=lerp(200,480,sk)*(.85+r.react*.3),z=this.Z.find(z=>z.x+z.w>r.d&&z.x-r.d<look);if(z&&z.err?.[i]===undefined){(z.err=z.err||[])[i]=(Math.random()-.5)*lerp(220,30,sk)+lerp(-50,30,sk)}const margin=z?z.err[i]:0;
  if(z&&r.v>z.lim+margin+(z.x<=r.d?0:(z.x-r.d)*.25)){a.r=false;a.l=true}
  const oil=this.O.find(q=>q.x>r.d&&q.x-r.d<lerp(150,320,sk));if(oil&&r.v>340){a.r=false;a.l=true}
  const lead=r.d-o.d,straight=!this.Z.some(z=>z.x>r.d&&z.x-r.d<900);
  if(r.boosts>0&&r.boostT<=0&&straight&&r.v>MAXV*.8&&Math.random()<dt*lerp(.25,1.2,sk)*(lead>300?.3:1.4))a.tu=1;
  if(lead>250&&Math.random()<.5){a.r=Math.random()<.75}
  return a},

 update(dt){this.t+=dt;const cam=this.cam;
  this.R.forEach((r,i)=>{
   if(r.dead){return}
   if(r.fall>0){r.fall+=dt;return}
   if(r.fin!==null){r.v=Math.max(0,r.v-400*dt);r.d+=r.v*dt;return}
   const I=inp(this,i,dt);
   if(r.spin>0){r.spin-=dt;r.v=Math.max(60,r.v-500*dt)}
   else{if(I.r)r.v+=300*POP.sb(i,'spd',.2)*dt;else r.v-=70*dt;if(I.l)r.v-=520*dt;
    if(I.tu&&r.boosts>0&&r.boostT<=0){r.boosts--;r.boostT=1.1;sfx('jump');cam.say(i,'Boost!','#ff7b00',r.d,LANES.y[i]-90)}}
   if(r.boostT>0){r.boostT-=dt;r.v=Math.min(BOOSTV,r.v+600*dt)}else r.v=Math.min(r.v,Math.max(MAXV,r.v-500*dt));
   r.v=Math.max(0,r.v);r.d+=r.v*dt;
   const z=this.zoneAt(r.d);
   if(z&&r.spin<=0){if(r.v>z.lim+230){r.fall=.01;r.dead=true;POP.die(i,'fall',null,null,{at:()=>cam.screen(i,r.d+40,LANES.y[i]),s:LANES.s[i],word:'Wheeee!'});if(!cam.visible(i))cam.say(i,'flew off the mountain!')}
    else if(r.v>z.lim+50*POP.sb(i,'cun',.6)){/* Cunning: knows the racing line, so a little too fast still holds the corner */r.spin=1;sfx('bonk');POP.hurt(i,1);cam.say(i,'Spin out!','#ffd23f',r.d,LANES.y[i]-90)}}
   const oil=this.O.find(q=>Math.abs(q.x-r.d)<q.w/2);if(oil&&r.spin<=0&&r.v>360&&!r.oilHit?.includes(oil)){(r.oilHit=r.oilHit||[]).push(oil);r.spin=.8;sfx('splash');POP.hurt(i,.8);cam.say(i,'Slippy!','#ffd23f',r.d,LANES.y[i]-90)}
   if(r.d>=LEN&&r.fin===null){r.fin=this.t;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,LANES.y[i]-110)}
  });
  const [a,b]=this.R,over=r=>r.dead||r.fin!==null;
  if((over(a)&&over(b))||this.t>60||(a.fin!==null&&b.fin===null&&this.t-a.fin>6)||(b.fin!==null&&a.fin===null&&this.t-b.fin>6))this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:Math.abs(a-b)<1e-6?-1:a>b?0:1}},

 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w;POP.sky('#9ad1ff','#e8f6ff');
   for(let k=-1;k<VW/700+2;k++){const mx=k*700-((x0*.12)%700+700)%700;shp([[mx,400],[mx+260,150+(k%2)*40],[mx+520,400]],'#a3b1c6',3);shp([[mx+260,150+(k%2)*40],[mx+235,190+(k%2)*40],[mx+285,190+(k%2)*40]],'#fff',2)}
   for(let k=-1;k<VW/420+2;k++){const tx=k*420-((x0*.4)%420+420)%420;shp([[tx,400],[tx+30,330],[tx+60,400]],'#2d6a4f',2.5)}
   shp(rr(-10,380,VW+20,100),'#5c5c5c',3);shp(rr(-10,476,VW+20,80),'#8d6e63',3);
   for(let x=-((x0)%80+80)%80;x<VW;x+=80)ln(x,431,x+40,431,3,'#fff');
   for(let x=-((x0)%120+120)%120;x<VW;x+=120)ln(x,380,x,350,4,'#ccc');ln(-10,356,VW+10,356,4,'#e63946');
   for(const z of this.Z){const sx=v.sx(z.x);if(sx>VW+700||sx+z.w<-60)continue;shp(rr(sx,382,z.w,94,2),'rgba(255,209,102,.35)',0);
    for(let k=0;k<z.w;k+=50)shp([[sx+k+10,400],[sx+k+30,412],[sx+k+10,424]],null,4,false,'#e63946');
    const s0=sx-520;if(s0>-200&&s0<VW){ln(s0,380,s0,300,4,'#555');shp(rr(s0-60,250,120,52,6),'#ffd23f',3);txt('Hairpin',s0,268,18,'#111');txt(`max ${Math.round(z.lim/10)} mph`,s0,289,16,'#111')}}
   for(const o of this.O){const sx=v.sx(o.x);if(sx>-80&&sx<VW+80){shp(ell(sx,456,o.w/2,8,12),'#222',0);shp(ell(sx,410,o.w/2*.88,7,12),'#222',0);shp(ell(sx-8,454,6,2,6),'#7b2cbf',0)}}
   const fx=v.sx(LEN);if(fx<VW+60){for(let k=0;k<6;k++)for(let j=0;j<2;j++){g.fillStyle=(k+j)%2?'#111':'#fff';g.fillRect(fx+j*14,382+k*16,14,16)}ln(fx,382,fx,300,4);shp([[fx,300],[fx+60,316],[fx,332]],'#06d6a0',2)}
   [1,0].forEach(i=>{const r=R[i],x=v.sx(r.d);if(r.dead||x<-120||x>VW+120)return;kart(x,LANES.y[i],LANES.s[i],POP.teams[i].col,P[i].c,r,T);
    if(POP.me(i)&&r.fin===null&&r.spin<=0){const z=this.Z.find(z=>z.x+z.w>r.d);if(z&&r.v>z.lim+25&&z.x-r.d<(r.v*r.v-z.lim*z.lim)/1040+r.v*.55)POP.cue('Brake!',x,LANES.y[i]-165,'#e63946')}
    if(r.v>MAXV*.85)for(let k=0;k<4;k++)ln(x-70-k*18,LANES.y[i]-20-k*9,x-110-k*18,LANES.y[i]-20-k*9,2,'#fff');
    if(r.fin!==null)txt('Finished!',x,LANES.y[i]-110*LANES.s[i],30,'#ffd23f','center',5)})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const r=R[i],bx=i?W-250:12;bar(bx,98,238,r.d/LEN,POP.teams[i].col);txt(`${Math.round(r.v/10)} mph  ·  boosts ${'●'.repeat(r.boosts)}${'○'.repeat(3-r.boosts)}`,bx+(i?238:0),128,16,'#111',i?'right':'left')})}
});
})();
