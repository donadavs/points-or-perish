/* Location event (dino_valley): Dino Dash. A huge, very huggy dinosaur chases both runners.
   Hop the logs (bonk = slow down) and the tar pits (goo). If the dino catches you: STOMP (squash). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp,LANES}=POP;
const LOC='dino_valley';
const back=v=>{const f=POP.BGS[LOC],w=v?v.w:W;if(!f){g.fillStyle='#ffd6a5';g.fillRect(0,0,w,H);return}for(let x=0;x<w;x+=W){g.save();g.translate(x,0);f();g.restore()}};
function dino(x,y,T,s=1){const b=Math.sin(T*12)*6;
 shp([[x-150*s,y-120*s+b],[x-40*s,y-150*s+b],[x+10*s,y-110*s+b],[x-10*s,y-60*s+b],[x-140*s,y-50*s+b],[x-230*s,y-90*s+b]],'#6a994e',3);
 shp(rr(x-20*s,y-200*s+b,110*s,70*s,26*s),'#6a994e',3);shp(ell(x+40*s,y-185*s+b,10*s,12*s,10),'#fff',2);g.fillStyle='#111';g.fillRect(x+42*s,y-188*s+b,6*s,8*s);
 ln(x+30*s,y-148*s+b,x+86*s,y-150*s+b,3);for(let k=0;k<4;k++)shp([[x+36*s+k*14*s,y-149*s+b],[x+43*s+k*14*s,y-140*s+b],[x+50*s+k*14*s,y-149*s+b]],'#fff',1.5);
 const st=Math.sin(T*12);shp(rr(x-110*s+st*20*s,y-60*s,30*s,60*s,8*s),'#588157',3);shp(rr(x-60*s-st*20*s,y-60*s,30*s,60*s,8*s),'#588157',3);
 shp([[x+5*s,y-100*s+b],[x+40*s,y-80*s+b+st*6],[x+10*s,y-90*s+b]],'#588157',2);
 for(let k=0;k<4;k++)shp([[x-200*s+k*40*s,y-95*s+b+k*-12*s],[x-185*s+k*40*s,y-120*s+b+k*-10*s],[x-170*s+k*40*s,y-98*s+b+k*-12*s]],'#f4a261',2)}
POP.event({
 id:'dino_dash',name:'Dino Dash',where:'Dinosaur Times',location:LOC,moves:0,act:'JUMP',help:['Jump: W or Space','Jump: ↑'],
 blurb:'A giant dinosaur wants a hug, and its hugs are very, very heavy. Run! Jump the logs and the tar pits. First to the cave is safe.',
 arena(){back();dino(240,440,POP.T*.3,.9)},
 init(){this.t=0;this.len=4800;const ob=[];let x=700;
  while(x<this.len-300){const pit=Math.random()<.35;ob.push(pit?{x,type:'pit',w:60+Math.random()*40}:{x,type:'log',w:44,h:28});x+=300+Math.random()*260}
  this.ob=ob;this.R=[0,1].map(()=>({d:60,y:0,vy:0,stun:0,fall:false,dead:false,fin:null,plan:{},boost:0}));this.dx=-380;this.roar=2;this.cam=POP.camera({lead:.45,unit:10})},
 ai(i){const r=this.R[i],a={};const o=this.ob.find(o=>o.x+o.w>r.d-10);if(!o)return a;let jp=r.plan[o.x];
  if(jp===undefined){const lead=r.d-this.R[1-i].d,bad=Math.random()<lerp(.22,.03,SK())+(lead>150?.12:0)-(lead<-200?.05:0);
   const near=Math.random()<lerp(.15,.7,SK())*(lead>150?.6:1);jp=r.plan[o.x]=bad?o.x-(Math.random()<.5?-4:160):o.x-(near?14+Math.random()*26:48+Math.random()*40)}
  if(r.y===0&&r.d>=jp&&r.d<o.x+o.w)a.tu=1;return a},
 update(dt){this.t+=dt;const sp=270+this.t*3,cam=this.cam;
  const live=this.R.filter(r=>!r.dead&&r.fin===null);
  if(live.length){const tail=Math.min(...live.map(r=>r.d));this.dx+=(sp*(this.t<3?.6:.97)+Math.min(80,Math.max(0,tail-this.dx-450)*.4))*dt}
  this.roar-=dt;if(this.roar<0){this.roar=3+Math.random()*3;sfx('monster_roar',{v:.5})}
  this.R.forEach((r,i)=>{
   if(r.fall){r.vy+=1500*dt;r.y+=r.vy*dt;if(r.y>50&&!r.dead){r.dead=true;POP.die(i,'goo',null,null,{at:()=>cam.screen(i,r.d,LANES.y[i]+10),s:LANES.s[i],word:'TAR!'});if(!cam.visible(i))cam.say(i,'STUCK IN TAR!')}return}
   if(r.dead||r.fin!==null)return;const I=inp(this,i,dt);
   if(r.stun>0)r.stun-=dt;else r.d+=(sp*(1+.05*(POP.stat(i,'spd')-1)/4)+(r.boost>0?60*(1+.6*(POP.stat(i,'spd')-1)/4):0))*dt;r.boost-=dt;/* Speed: a bit quicker, bigger NICE boosts */
   if(I.tu&&r.y===0){r.vy=-560;r.y=-1;sfx('jump');const o=this.ob.find(o=>o.x+o.w>r.d);if(o&&o.x-r.d<42&&o.x-r.d>-4){r.boost=1.2;if(POP.P[i].ctrl!=='cpu'||POP.mode==='cpu'&&i===0)cam.say(i,'NICE!','#ffd23f',r.d,LANES.y[i]-120)}}
   if(r.y<0){r.vy+=1500*dt;r.y+=r.vy*dt}
   const pit=this.ob.find(o=>o.type==='pit'&&r.d>o.x+8&&r.d<o.x+o.w-8);
   if(r.y>=0){if(pit){r.fall=true;r.vy=60;sfx('gloop')}else{r.y=0;r.vy=0}}
   const lg=this.ob.find(o=>o.type==='log'&&r.d>o.x-12&&r.d<o.x+o.w+12);
   if(lg&&r.y>-lg.h&&r.stun<=0){r.stun=.6*(1-.4*(POP.stat(i,'str')-1)/4);/* Strength: shrugs off a log bonk faster */r.d=lg.x-16;delete r.plan[lg.x];r.vy=-240;r.y=-1;sfx('bonk');POP.hurt(i,.6);cam.say(i,'BONK!','#ffd23f',r.d,LANES.y[i]-100)}
   if(this.dx>=r.d-30){r.dead=true;sfx('monster_stomp');POP.shake(.4);POP.die(i,'squash',null,null,{at:()=>cam.screen(i,r.d,LANES.y[i]),s:LANES.s[i],word:'STOMP!'});if(!cam.visible(i))cam.say(i,'STOMPED!')}
   if(r.d>=this.len){r.fin=this.t-(r.d-this.len)/sp;sfx('win');cam.say(i,'SAFE!','#06d6a0',r.d,LANES.y[i]-110)}});
  if(this.R.every(r=>r.dead||r.fin!==null)||this.t>45)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},
 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;back();cam.follow(i=>R[i].d);
  cam.draw(v=>{const VW=v.w;back(v);
   shp([[-10,396],[VW+10,396],[VW+10,H+10],[-10,H+10]],'#d4a373');ln(-10,430,VW+10,430,2,'#a87444');
   for(const o of this.ob){const sx=v.sx(o.x);if(o.type!=='pit'||sx>VW+60||sx+o.w<-60)continue;shp([[sx+6,396],[sx+o.w+6,396],[sx+o.w-4,H+10],[sx-4,H+10]],'#2b2118');shp(ell(sx+o.w/2,410+Math.sin(T*3+o.x)*3,8,5,8),'#4a3b2e',0)}
   const fx=v.sx(this.len);if(fx<VW+200){shp([[fx-20,452],[fx+10,300],[fx+120,280],[fx+200,452]],'#8d7b68');shp(ell(fx+80,420,40,50,14),'#1a1a1a',2)}
   [1,0].forEach(i=>{const r=R[i],gy=LANES.y[i],s=LANES.s[i],c=P[i].c,x=v.sx(r.d);
    for(const o of this.ob){const sx=v.sx(o.x);if(o.type==='log'&&sx<VW+60&&sx>-60){shp(rr(sx+(i?10:0),gy-o.h*s+2,o.w*s,o.h*s,10*s),'#8b5a2b');shp(ell(sx+(i?10:0)+o.w*s-4,gy-o.h*s/2+2,6*s,o.h*s/2-2,8),'#c9a66b',2)}}
    if(x<-80||x>VW+80)return;
    drawChar(c,x,gy+r.y*s,{s,pose:r.fall?'stand':r.fin!==null?'cheer':r.y<-2?'jump':r.stun>0?'stand':'run',mood:r.fall?'scared':r.fin!==null?'happy':r.d-this.dx<260?'scared':'surprised'})});
   const dxs=v.sx(this.dx);if(dxs>-260&&dxs<VW+260)dino(dxs,452,T)});
  badge(0,12,56);badge(1,W-12,56,'right');[0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.len,POP.teams[i].col));
  const gap=Math.min(...R.filter(r=>!r.dead&&r.fin===null).map(r=>r.d-this.dx).concat([999]));if(gap<300)txt('DINO!',W/2,80,30,'#e63946','center',5)}
});
})();
