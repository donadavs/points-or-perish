/* Location event (stomach): Tummy Rafts. Bits of lunch float on bubbly tummy juice, drifting right toward the
   gurgly exit. Hop left from snack to snack against the current. Fall in or drift out the exit and you get gooed.
   Every raft sinks slowly once it has been in the juice a while. Last one standing wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const LOC='stomach',JY=470,DUR=35;
const back=()=>{const f=POP.BGS[LOC];if(f)f();else{g.fillStyle='#ff8fa3';g.fillRect(0,0,W,H)}};
const FOOD=[['#e9c46a','#bc6c25'],['#90be6d','#43aa8b'],['#ffd166','#f4a261'],['#f28482','#d62828']];
POP.event({
 id:'tummy_rafts',name:'Tummy Rafts',where:'Inside a Tummy',location:LOC,moves:1,act:'JUMP',help:['P1: A/D move, W jump','P2: ←/→ move, ↑ jump'],
 blurb:'We got swallowed! Lunch is floating on the tummy juice and drifting right, toward the gurgly drain. Keep hopping left from snack to snack, and dodge the next bites coming down. Fall in or reach the drain and you get gooed. Last one standing wins.',
 arena(){back()},
 init(){this.t=0;this.rf=[];let x=60;while(x<W-60){this.rf.push(this.raft(x));x+=170+Math.random()*30}this.spawn=0;
  const a=this.rf[1],b=this.rf[3];this.R=[0,1].map(i=>{const q=i?b:a;return{x:q.x+q.w/2,y:q.y,vx:0,vy:0,on:q,dead:false,dir:-1,tgt:null,think:0,hits:0,stun:0}});this.fd=[];this.nf=2},
 raft(x){return{x,y:POP.rnd(395,440),w:POP.rnd(95,140),age:0,sink:0,k:Math.floor(Math.random()*4),ph:Math.random()*6}},
 cur(){return 55+this.t*2.4},
 ai(i,dt){const r=this.R[i],a={};if(r.dead)return a;
  if(r.on){const f=this.fd.find(f=>Math.abs(f.x-r.x)<44&&(r.y-60-f.y)/f.vy<lerp(.25,.75,SK()));if(f&&Math.random()<lerp(.5,.97,SK())){(f.x>r.x?a.l=1:a.r=1);return a}}
  if(!r.on){if(r.tgt){const c=r.tgt.x+r.tgt.w/2+r.tgt.err;if(Math.abs(c-r.x)>10)(c>r.x?a.r=1:a.l=1)}return a}
  const on=r.on,lead=this.R[1-i].dead?0:(this.R[1-i].x-r.x);
  const go=on.x+on.w/2>lerp(470,360,SK())||on.age>lerp(6.4,4.6,SK())||on.sink>0;
  if(!go){r.tgt=null;const c=on.x+on.w*.35;if(Math.abs(c-r.x)>10)(c>r.x?a.r=1:a.l=1);return a}
  if(!r.tgt||!this.rf.includes(r.tgt)||r.tgt===on){const opts=this.rf.filter(q=>q!==on&&q.x>-20&&q.x+q.w<on.x+30&&q.sink<4);
   r.tgt=opts.sort((p,q)=>q.x-p.x)[0]||null;if(r.tgt)r.tgt.err=POP.rnd(-1,1)*lerp(45,8,SK());r.jx=POP.rnd(6,lerp(40,16,SK()))}
  if(!r.tgt)return a;a.l=1;if(r.x<on.x+r.jx&&Math.random()<lerp(.4,.95,SK())*(lead>120?.8:1))a.tu=1;return a},
 update(dt){this.t+=dt;const cur=this.cur();
  this.spawn-=dt;const lm=Math.min(...this.rf.map(q=>q.x));if(lm>70||this.spawn<0&&lm>-30){this.rf.push(Object.assign(this.raft(-150),{x:-150}));this.spawn=lerp(.8,1.4,Math.random())}
  this.nf-=dt;if(this.nf<0){this.nf=lerp(1.9,1.1,Math.min(1,this.t/DUR))+Math.random()*.6;const tg=this.R[Math.random()<.5?0:1];this.fd.push({x:POP.clamp(tg.x+POP.rnd(-60,60),60,W-120),y:20,vy:260,k:Math.floor(Math.random()*4)});sfx('whoosh',{p:.6,v:.5})}
  this.fd.forEach(f=>{f.y+=f.vy*dt;f.x+=cur*.5*dt;this.R.forEach((r,i)=>{if(r.dead||f.hit)return;if(Math.abs(f.x-r.x)<32&&f.y>r.y-90&&f.y<r.y-10){f.hit=1;r.hits++;r.on=null;r.vy=-280;r.stun=.5;sfx('bonk');POP.hurt(i,.5)}});
   if(f.y>JY-30){f.gone=1;sfx('splash',{v:.4});this.rf.push(Object.assign(this.raft(f.x-50),{y:POP.rnd(400,430),w:100}))}});this.fd=this.fd.filter(f=>!f.gone);
  this.rf.forEach(q=>{q.x+=cur*dt;q.age+=dt;if(q.age>lerp(6,3.5,Math.min(1,this.t/DUR)))q.sink+=dt*7;q.yy=q.y+q.sink+Math.sin(POP.T*2+q.ph)*3});
  this.rf=this.rf.filter(q=>q.x<W+20&&q.sink<46);
  this.R.forEach((r,i)=>{if(r.dead)return;let I=inp(this,i,dt);r.stun-=dt;if(r.stun>0)I={};const mv=(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;
   if(r.on&&!this.rf.includes(r.on)){r.on=null;r.vy=0}
   const fm=8*(POP.stat(i,'foc')-1)/4;/* Focus: sure feet, you can stand and land closer to a raft's edge */
   if(r.on){r.x+=(mv*210+cur)*dt;r.y=r.on.yy;if(r.x<r.on.x-6-fm||r.x>r.on.x+r.on.w+6+fm){r.on=null;r.vy=0}
    else if(I.tu){r.on=null;r.vy=-560;r.vx=0;sfx('jump')}
    else if(r.on.sink>=30){r.on=null;r.vy=0}}
   else{r.x+=(mv*230+cur*.3)*dt;r.vy+=1500*dt;const py=r.y;r.y+=r.vy*dt;
    if(r.vy>0)for(const q of this.rf){if(q.sink<30&&r.x>q.x-4-fm&&r.x<q.x+q.w+4+fm&&py<=q.yy+2&&r.y>=q.yy){r.on=q;r.y=q.yy;r.vy=0;sfx('squish',{v:.4});break}}}
   if(r.x<10){r.x=10}
   if(r.y>JY+10||r.x>W-30){r.dead=true;sfx('gloop');POP.die(i,'goo',Math.min(r.x,W-40),JY+16,{s:.8,dir:r.dir,word:r.x>W-30?'GURGLE!':'GLOOP!'})}});
  const d0=this.R[0].dead,d1=this.R[1].dead;
  if(d0||d1){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0};return}
  if(this.t>DUR){this.done=true;const a=this.R[0].hits,b=this.R[1].hits;this.result={winner:a===b?-1:a<b?0:1}}},
 draw(){const P=POP.P,T=POP.T;back();
  shp(ell(W-10,JY-40,46,70,16),'#6d213c',3);shp(ell(W-10,JY-40,26,46,12),'#3a0f22',0);txt('DANGER!',W-60,JY-130,22,'#ff4d4d','center',5);
  [0,1].forEach(i=>{const r=this.R[i];if(POP.me(i)&&!r.dead&&(this.t<5||r.x>W-330))POP.cue('◀ HOP THIS WAY',POP.clamp(r.x-60,140,W-200),r.y-165,r.x>W-330?'#e63946':'#2f80ed',20)});
  shp([[-10,JY],...Array.from({length:25},(_,k)=>[k*40,JY+Math.sin(T*2+k*.8)*5]),[W+10,JY],[W+10,H+10],[-10,H+10]],'#b5e48c',3);
  for(let k=0;k<7;k++){const bx=(k*157+T*40)%W,by=JY+30+((T*20+k*30)%40);shp(ell(bx,by,5,5,8),'#d9ed92',1.5)}
  for(const q of this.rf){const [c1,c2]=FOOD[q.k],y=q.yy;shp(rr(q.x,y,q.w,24,10),c1,3);shp(ell(q.x+q.w*.3,y+10,5,4,8),c2,0);shp(ell(q.x+q.w*.7,y+14,6,4,8),c2,0);if(q.sink>10)ln(q.x+10,y+4,q.x+30,y+16,1.5);
   /* Cunning: a sharp contestant can tell which snack is about to sink */
   const lim=lerp(6,3.5,Math.min(1,this.t/DUR));[0,1].forEach(i=>{if(P[i].ctrl==='cpu'||q.sink>0)return;const c=POP.stat(i,'cun');if(c>1&&q.age>lim-1.4*(c-1)/4)txt('!',q.x+q.w/2+(i?8:-8),y-8+Math.sin(T*10)*2,20,POP.teams[i].col,'center',3)})}
  for(const f of this.fd){const [c1,c2]=FOOD[f.k];shp(ell(f.x,f.y,30,22,12),c1,3);shp(ell(f.x-8,f.y-4,6,4,8),c2,0);g.globalAlpha=.25;shp(ell(f.x,JY-60,30,6,10),'#000',0);g.globalAlpha=1}
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c;if(r.dead)return;
   drawChar(c,r.x,r.y,{s:.75,dir:r.dir,pose:r.on?'run':'jump',mood:r.x>W-200||(r.on&&r.on.sink>8)?'scared':'grit'});
   shp(ell(r.x,r.y-(c.h*(c.sz||1)+34)*.75-16,7,7,8),POP.teams[i].col,2)});
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#fff','center',5)}
});
})();
