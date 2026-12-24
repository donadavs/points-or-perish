/* Reference TRACK event: Lava Leap. Shows the scrolling camera (POP.camera), depth lanes (POP.LANES)
   and off-screen popups. Copy this one for races and runners. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp,LANES}=POP;

POP.event({
 id:'lava_leap',name:'Lava Leap',where:'Mount Spicy',moves:0,act:'Jump',help:['Jump: W or Space','Jump: ↑'],
 blurb:'Race side by side up the volcano path. Hop the rocks and clear the lava pits. Touch lava and you are toast. First to the flag wins.',
 arena(){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#4a1410');gr.addColorStop(1,'#e8590c');g.fillStyle=gr;g.fillRect(0,0,W,H);
  shp([[380,430],[560,140],[620,140],[800,430]],'#3b2b2b',3);shp([[560,140],[590,110],[620,140]],'#ff6b00',2);
  shp(rr(-10,430,W+20,130),'#5d4e4e',3);shp(rr(-10,500,W+20,60),'#ff6b00',3)},

 init(){this.t=0;this.len=5000;const ob=[];let x=700;
  while(x<this.len-300){const pit=Math.random()<.42;ob.push(pit?{x,type:'pit',w:70+Math.random()*55}:{x,type:'rock',w:34+Math.random()*16,h:26+Math.random()*12});x+=330+Math.random()*250}
  this.ob=ob;this.R=[0,1].map(()=>({d:60,y:0,vy:0,stun:0,fall:false,dead:false,fin:null,plan:{}}));
  this.cam=POP.camera({lead:.3,unit:10})},          // one camera per match

 ai(i){const r=this.R[i],a={};const o=this.ob.find(o=>o.x+o.w>r.d-10);if(!o)return a;
  let jp=r.plan[o.x];
  if(jp===undefined){const lead=r.d-this.R[1-i].d,bad=Math.random()<lerp(.26,.04,SK())+(lead>150?.18:0)-(lead<-300?.05:0);
   jp=r.plan[o.x]=bad?o.x-(Math.random()<.5?-4:170):o.x-(o.type==='pit'?35+Math.random()*40:45+Math.random()*40)}
  if(r.y===0&&r.d>=jp&&r.d<o.x+o.w)a.tu=1;return a},

 update(dt){this.t+=dt;const sp=250+this.t*7,cam=this.cam;
  this.R.forEach((r,i)=>{
   if(r.fall){r.vy+=1500*dt;r.y+=r.vy*dt;if(r.y>70&&!r.dead){r.dead=true;POP.die(i,'toast',null,null,{at:()=>cam.screen(i,r.d,LANES.y[i]+14),s:LANES.s[i]});if(!cam.visible(i))cam.say(i,'Toasted!')}return}
   if(r.dead||r.fin!==null)return;
   const I=inp(this,i,dt);
   /* Speed: a touch quicker. Strength: stronger legs jump a bit higher and longer, and shrug off a rock bonk sooner */
   if(r.stun>0)r.stun-=dt;else r.d+=sp*POP.sb(i,'spd',.06)*dt;
   if(I.tu&&r.y===0){r.vy=-570*POP.sb(i,'str',.05);sfx('jump')}
   r.vy+=1500*dt;r.y+=r.vy*dt;
   const pit=this.ob.find(o=>o.type==='pit'&&r.d>o.x+8&&r.d<o.x+o.w-8);
   if(r.y>=0){if(pit){r.fall=true;r.vy=100}else{r.y=0;r.vy=0}}
   const rk=this.ob.find(o=>o.type==='rock'&&r.d>o.x-12&&r.d<o.x+o.w+12);
   if(rk&&r.y>-rk.h&&r.stun<=0){r.stun=.7*POP.sb(i,'str',-.45);r.d=rk.x-16;delete r.plan[rk.x];r.vy=-260;r.y=-1;sfx('bonk');POP.hurt(i,.7);cam.say(i,'Bonk!','#ffd23f',r.d,LANES.y[i]-100)}
   if(r.d>=this.len){r.fin=this.t;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,LANES.y[i]-110)}
  });
  if(this.R.every(r=>r.dead||r.fin!==null)||this.t>50)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;
  cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w;           // world x on screen = v.sx(x) = x - x0
   const gr=g.createLinearGradient(0,44,0,400);gr.addColorStop(0,'#ffb347');gr.addColorStop(1,'#e8553d');g.fillStyle=gr;g.fillRect(0,44,VW,H);
   for(let k=-1;k<VW/620+2;k++){const vx=k*620-((x0*.15)%620+620)%620,top=110,gy=395;shp([[vx,gy],[vx+230,top],[vx+300,top],[vx+530,gy]],'#5b3a29');shp([[vx+230,top],[vx+300,top],[vx+292,top+30],[vx+272,top+16],[vx+250,top+40]],'#ff7b00',2)}
   shp([[-10,392],[VW+10,392],[VW+10,H+10],[-10,H+10]],'#6b4226');ln(-10,430,VW+10,430,2,'#4a2c17');
   for(const o of this.ob){const sx=v.sx(o.x);if(o.type!=='pit'||sx>VW+60||sx+o.w<-60)continue;shp([[sx+8,392],[sx+o.w+8,392],[sx+o.w-4,H+10],[sx-4,H+10]],'#ff6b1a');shp([[sx+10,398],[sx+o.w*.4,394+Math.sin(T*5+o.x)*3],[sx+o.w-2,398]],null,3,false,'#ffd23f')}
   const fx=v.sx(this.len);if(fx<VW+60){ln(fx,452,fx,330,4);shp([[fx,330],[fx+50,344],[fx,358]],'#06d6a0')}
   [1,0].forEach(i=>{const r=R[i],gy=LANES.y[i],s=LANES.s[i],c=P[i].c,x=v.sx(r.d);
    for(const o of this.ob){const sx=v.sx(o.x);if(o.type==='rock'&&sx<VW+60&&sx>-60)shp(ell(sx+o.w/2+(i?10:0),gy-o.h/2*s+2,o.w/2*s,o.h/2*s,10),i?'#7a7a7a':'#8a8a8a')}
    if(x<-80||x>VW+80)return;
    if(r.dead){drawChar(c,x,gy+16,{s});for(let k=0;k<3;k++)shp(ell(x+Math.sin(T*3+k)*8,gy-24-k*20-((T*30)%20),8+k*3,6+k*2,8),'rgba(70,70,70,.5)',0);return}
    drawChar(c,x,gy+r.y*s,{s,pose:r.fall?'stand':r.fin!==null?'cheer':r.y<-2?'jump':r.stun>0?'stand':'run',mood:r.fall?'scared':r.stun>0?'angry':this.ob.some(o=>o.x>r.d&&o.x-r.d<110)?'surprised':'happy'});
    if(r.fall){const pit=this.ob.find(o=>o.type==='pit'&&r.d>o.x&&r.d<o.x+o.w);if(pit)shp(rr(v.sx(pit.x)+2,gy+8,pit.w-2,30),'#ff6b1a',0)}
    if(r.fin!==null)txt('Finished!',x,gy-110*s,34,'#ffd23f','center',5)})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.len,POP.teams[i].col))}
});
})();
