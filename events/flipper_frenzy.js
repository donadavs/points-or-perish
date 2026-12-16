/* Location event (pinball): Flipper Frenzy. Two contestants guard two drains at the bottom of a giant pinball table.
   Slide left/right under the ball, and FLIP at the right moment to whack it hard. Each flipper is hinged at its outer
   end (bolt) and its tip swings UP toward the middle post. A ring on the flipper shows where the ball will land and
   shrinks as it falls; it turns green with "FLIP!" when pressing now will whack it. Misses say EARLY! or LATE!. Let it drain three times and the
   plunger launches you. Fewest drains after 40 s wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const LOC='pinball',PY=470,PW=48,BR=13,DUR=40,LIVES=3,GRV=520;
const back=()=>{const f=POP.BGS[LOC];if(f)f();else{g.fillStyle='#1b1b3a';g.fillRect(0,0,W,H)}};
const BUMP=[[300,230,34],[480,170,40],[660,230,34],[480,330,26]];
POP.event({
 id:'flipper_frenzy',name:'Flipper Frenzy',where:'Inside the Pinball Machine',location:LOC,moves:1,act:'FLIP',help:['P1: A/D move, W flip','P2: ←/→ move, ↑ flip'],
 blurb:'We are inside a pinball machine! Each of you guards a drain with a flipper bolted at the outside end. Slide under the ball and flip when the ring under it turns green; the tip swings up and whacks the ball. Bumper hits after your flip score points. Let it drain three times and the plunger fires you right off the table.',
 arena(){back()},
 init(){this.t=0;this.R=[0,1].map(i=>({x:i?720:240,lives:LIVES,flip:0,cd:0,dead:false,err:0,ex:0,sw:0,late:0,msg:null}));this.serve(Math.random()<.5?0:1);this.wait=1;this.score=[0,0]},
 serve(to){this.last=null;this.b={x:480,y:90,vx:(to?1:-1)*POP.rnd(60,140),vy:0};this.wait=.8},
 say(i,s,col){this.R[i].msg={s,col,t:0}},
 range(i){return i?[520,W-40]:[40,440]},
 predict(full){const b=this.b;let x=b.x,y=b.y,vx=b.vx,vy=b.vy;for(let k=0;k<200;k++){const dt=1/60;vy+=GRV*dt;x+=vx*dt;y+=vy*dt;if(x<26||x>W-26)vx*=-1;
  if(full){/* the landing ring also follows bumpers and the middle post (the CPU's guess doesn't, so its skill is unchanged) */
   for(const [bx,by,br] of BUMP){const dx=x-bx,dy=y-by,d=Math.hypot(dx,dy);if(d<br+BR){const sp=Math.max(380,Math.hypot(vx,vy));x=bx+dx/d*(br+BR);y=by+dy/d*(br+BR);vx=dx/d*sp;vy=dy/d*sp}}
   if(y>PY-60&&Math.abs(x-480)<16+BR&&y<PY+20)vx=(x<480?-1:1)*Math.max(120,Math.abs(vx))}if(y>=PY-BR&&vy>0)return{x,t:k/60}}return{x,t:3}},
 ai(i,dt){const r=this.R[i],a={},b=this.b;if(r.dead||this.wait>0)return a;const [lo,hi]=this.range(i);
  r.err-=dt;if(r.err<0){r.err=.5;r.ex=POP.rnd(-1,1)*lerp(95,14,SK())*(this.R[i].lives>this.R[1-i].lives?1.4:1)}
  let tx=(lo+hi)/2;const p=b.vy>-50?this.predict():null;
  if(p&&p.x>lo-20&&p.x<hi+20)tx=p.x+(i?-14:14)+r.ex;
  if(Math.abs(tx-r.x)>8)(tx>r.x?a.r=1:a.l=1);
  if(p&&p.t<lerp(.05,.14,SK())+Math.random()*.03&&Math.abs(p.x-r.x)<PW&&r.cd<=0&&Math.random()<lerp(.5,.95,SK()))a.tu=1;return a},
 update(dt){this.t+=dt;const b=this.b;
  this.R.forEach((r,i)=>{if(r.dead)return;const I=inp(this,i,dt),[lo,hi]=this.range(i);
   const mv=(I.r?1:0)-(I.l?1:0);r.x=POP.clamp(r.x+mv*340*POP.sb(i,'spd',.18)*dt,lo,hi);r.flip-=dt;r.cd-=dt;if(I.tu&&r.cd<=0){r.flip=.16*POP.sb(i,'foc',.45);/* Focus: the flip stays up longer, so timing is easier */r.cd=.35;sfx('click',{p:.7});if(r.late>0){r.late=0;this.say(i,'LATE!','#ff9f43')}}
   r.late-=dt;r.sw=r.flip>0?Math.min(1,r.sw+dt*14):Math.max(0,r.sw-dt*5);/* sw: 0 = resting, 1 = swung up (only for drawing) */
   if(r.msg){r.msg.t+=dt;if(r.msg.t>.7)r.msg=null}});
  if(this.wait>0){this.wait-=dt;return}
  const steps=2;for(let s=0;s<steps;s++){const h=dt/steps;b.vy+=GRV*h;b.x+=b.vx*h;b.y+=b.vy*h;
   if(b.x<26){b.x=26;b.vx=Math.abs(b.vx)}if(b.x>W-26){b.x=W-26;b.vx=-Math.abs(b.vx)}if(b.y<60){b.y=60;b.vy=Math.abs(b.vy)}
   for(const [bx,by,br] of BUMP){const dx=b.x-bx,dy=b.y-by,d=Math.hypot(dx,dy);if(d<br+BR){const nx=dx/d,ny=dy/d;b.x=bx+nx*(br+BR);b.y=by+ny*(br+BR);const sp=Math.max(380,Math.hypot(b.vx,b.vy));b.vx=nx*sp+POP.rnd(-40,40);b.vy=ny*sp;sfx('boing',{v:.4});this.lit=[bx,by,POP.T];if(this.last!=null){this.score[this.last]+=10;POP.pop&&POP.pop('+10',bx,by-br-10,POP.teams[this.last].col)}}}
   // center post
   if(b.y>PY-60&&Math.abs(b.x-480)<16+BR&&b.y<PY+20){b.vx=(b.x<480?-1:1)*Math.max(120,Math.abs(b.vx))}
   this.R.forEach((r,i)=>{if(r.dead)return;if(b.vy>0&&b.y>=PY-BR&&b.y<=PY+10&&Math.abs(b.x-r.x)<PW*POP.sb(i,'foc',.12)){const off=(b.x-r.x)/PW;
    this.last=i;if(r.flip>0){b.vy=-POP.rnd(720,820);b.vx=off*260+(i?-1:1)*POP.rnd(120,240);sfx('swish');POP.shake(.1);this.say(i,'WHACK!','#7CFC9A')}else{b.vy=-Math.abs(b.vy)*.55-140;b.vx+=off*120;sfx('bonk',{v:.4});
     if(r.cd>0)this.say(i,'EARLY!','#ff9f43');else r.late=.3/* a press in the next 0.3 s gets LATE! */}
    b.y=PY-BR-1}});
   const sp=Math.hypot(b.vx,b.vy);if(sp>950){b.vx*=950/sp;b.vy*=950/sp}}
  if(b.y>H+20){const i=b.x<480?0:1,r=this.R[i];r.lives--;sfx('point_lose');
   if(r.lives<=0&&!r.dead){r.dead=true;sfx('explosion',{v:.5});POP.die(i,'blast',r.x,PY+4,{s:.8,word:'PLUNGED!'});this.done=true;this.result={winner:1-i};return}
   POP.hurt(i,.6);this.serve(1-i)}
  if(this.t>DUR&&!this.done){this.done=true;const a=this.R[0].lives*1e4+this.score[0],c=this.R[1].lives*1e4+this.score[1];this.result={winner:a===c?-1:a>c?0:1}}},
 draw(){const P=POP.P,T=POP.T,b=this.b;g.fillStyle='#2b1d4e';g.fillRect(0,44,W,H);for(let k=0;k<9;k++){g.fillStyle=k%2?'#33235c':'#2b1d4e';g.fillRect(0,60+k*50,W,25)}for(let k=0;k<6;k++){const on=Math.floor(T*3+k)%3===0;shp(ell(120+k*144,400,8,8,8),on?'#ffd23f':'#5a4a8a',1.5)}
  shp(rr(12,50,W-24,H-40,30),null,6,true,'#ffd23f');
  for(const [bx,by,br] of BUMP){const lit=this.lit&&this.lit[0]===bx&&this.lit[1]===by&&T-this.lit[2]<.2;shp(ell(bx,by,br,br,16),lit?'#fff':'#ff70a6',3);shp(ell(bx,by,br*.55,br*.55,12),'#ffd23f',2)}
  shp(rr(472,PY-60,16,90,8),'#adb5bd',3);
  shp([[0,PY+14],[40,PY+14],[40,H],[0,H]],'#333',0);
  const pr=this.wait<=0&&b.vy>-50&&b.y<PY-BR?this.predict(true):null;
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c,col=r.dead?'#555':POP.teams[i].col,sd=i?-1:1,hx=r.x-sd*PW,reach=PW*POP.sb(i,'foc',.12);
   /* hit zone: the strip of table this flipper covers */
   if(!r.dead){g.save();g.globalAlpha=.12;g.fillStyle=col;g.fillRect(r.x-reach,PY-BR-6,reach*2,30);g.restore()}
   /* the flipper: bolted at the outer end (hx), tip points at the middle; rests tipped down, swings tip-up when flipped */
   const ang=lerp(.12,-.42,r.sw);
   g.save();g.translate(hx,PY);g.rotate(sd*ang);
   const fl=()=>sd>0?rr(-9,-9,PW*2+9,18,9):rr(-PW*2,-9,PW*2+9,18,9);
   if(r.sw>.05&&r.sw<1){g.globalAlpha=.25;g.rotate(sd*.2);shp(fl(),col,0);g.rotate(-sd*.2);g.globalAlpha=1}/* swing blur */
   shp(fl(),col,3);g.restore();
   shp(ell(hx,PY,7,7,10),'#e9ecef',2.5);shp(ell(hx,PY,2.5,2.5,6),'#333',0);
   if(!r.dead)drawChar(c,hx+sd*16,PY-12,{s:.6,dir:sd,pose:r.flip>0?'cheer':'stand',mood:r.lives===1?'scared':'grit'});
   /* landing ring: where the ball will come down, shrinking as it falls; green + FLIP! = press now */
   if(!r.dead&&pr&&(i?pr.x>=480:pr.x<480)){const inR=Math.abs(pr.x-r.x)<reach,now=inR&&pr.t<r.flip+.16*POP.sb(i,'foc',.45)*.9+.02,rad=BR+4+Math.min(1,pr.t/1.2)*34;
    g.save();g.setLineDash([6,8]);g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;g.beginPath();g.moveTo(b.x,b.y+BR);g.lineTo(pr.x,PY-BR);g.stroke();g.restore();
    g.save();g.lineWidth=now?5:3;g.strokeStyle=now?'#7CFC9A':inR?'#fff':'#ff6b6b';g.beginPath();g.arc(pr.x,PY-BR,rad,0,Math.PI*2);g.stroke();g.restore();
    if(now)txt('FLIP!',pr.x,PY-100,26,'#7CFC9A','center',4);else if(!inR&&pr.t<.9)txt(pr.x>r.x?'move →':'← move',r.x,PY+40,22,'#ff6b6b','center',4)}
   if(r.msg)txt(r.msg.s,r.x,PY-110-r.msg.t*40,24,r.msg.col,'center',4);
   if(this.t<3&&!r.dead&&P[i].ctrl!=='cpu'){const k=('ontouchstart' in window)?'FLIP button':(i?'↑':'W');txt(k+' = swing up',r.x,PY+46,18,'#ffd23f','center',4);
    /* curved arrow from the resting tip up to where the tip swings */
    const R=PW*2+14,a0=.12,a1=-.6;g.save();g.strokeStyle='#ffd23f';g.lineWidth=4;g.lineCap='round';g.beginPath();
    for(let k=0;k<=12;k++){const a=lerp(a0,a1,k/12),x=hx+sd*R*Math.cos(a),y=PY+R*Math.sin(a);k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
    const ex=hx+sd*R*Math.cos(a1),ey=PY+R*Math.sin(a1);g.beginPath();g.moveTo(ex-sd*12,ey-2);g.lineTo(ex,ey);g.lineTo(ex-sd*2,ey+12);g.stroke();g.restore()}
   for(let k=0;k<LIVES;k++)shp(ell((i?W-150:70)+k*26,100,9,9,10),k<r.lives?'#e0e0e0':'#333',2);txt(this.score[i]+' pts',i?W-110:110,128,20,'#fff','center',4)});
  if(this.wait<=0||Math.floor(T*8)%2){shp(ell(b.x,b.y,BR,BR,12),'#e9ecef',2.5);shp(ell(b.x-4,b.y-4,4,3,6),'#fff',0)}
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#fff','center',5)}
});
})();
