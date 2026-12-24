/* Location event (giant_kitchen): Countertop Crossing. Cross a giant's kitchen counter to the cookie jar.
   Hold right to run, left to back off. A shadow means the giant's spoon is coming down: be out from under it (squash).
   Rolling peas come at you: jump them or get bonked back. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp,LANES}=POP;
const LOC='giant_kitchen',HALF=95,WARN=1.1;
const back=v=>{const f=POP.BGS[LOC],w=v?v.w:W;if(!f){g.fillStyle='#ffe8d6';g.fillRect(0,0,w,H);return}for(let x=0;x<w;x+=W){g.save();g.translate(x,0);f();g.restore()}};
POP.event({
 id:'counter_crossing',name:'Countertop Crossing',where:"The Giant's Kitchen",location:LOC,moves:1,act:'JUMP',help:['P1: D run, A back up, W jump','P2: → run, ← back up, ↑ jump'],
 touch:'▶ run, ◀ back up, tap JUMP',
 blurb:"We're tiny and the giant is making soup. Cross the counter to the cookie jar. When a shadow appears, get out from under it before the spoon comes down. Jump the rolling peas.",
 arena(){back()},
 init(){this.t=0;this.len=3600;this.R=[0,1].map(()=>({d:80,y:0,vy:0,stun:0,dead:false,fin:null,dir:1,think:0,wait:0}));this.sl=[];this.pe=[];this.next=1.2;this.np=2;this.cam=POP.camera({lead:.35,unit:10})},
 ai(i,dt){const r=this.R[i],a={};if(r.dead||r.fin!==null)return a;
  const react=lerp(.8,.1,SK())*POP.sb(i,'cun',-.4);let danger=null;
  for(const s of this.sl){if(s.t<0||s.t>WARN)continue;if(s.miss==null)s.miss=[0,1].map(()=>Math.random()<lerp(.3,.03,SK()));if(s.miss[i]&&s.t<WARN*.8)continue;if(s.t<react*(r.seed||1))continue;
   const inside=Math.abs(r.d-s.x)<HALF+16;const ahead=s.x-HALF-r.d;const left=WARN-s.t;
   if(inside||(ahead>0&&ahead<240*left+30))danger={s,inside,ahead}}
  if(danger){const left=WARN-danger.s.t,fwd=danger.s.x+HALF+24-r.d,back=r.d-(danger.s.x-HALF-24),dash=fwd/250<left-lerp(-.1,.12,SK());if(dash)a.r=1;else if(danger.inside)a.l=1}
  else if(r.wait>0)r.wait-=dt;else{a.r=1;if(Math.random()<lerp(.006,0,SK()))r.wait=.3}
  const p=this.pe.find(p=>p.lane===i&&p.x>r.d&&p.x-r.d<lerp(40,95,SK())*(.8+Math.random()*.4));
  if(p&&r.y===0&&Math.random()<lerp(.5,.95,SK()))a.tu=1;return a},
 update(dt){this.t+=dt;const cam=this.cam;
  this.next-=dt;const live=this.R.map((r,i)=>i).filter(i=>!this.R[i].dead&&this.R[i].fin===null);
  /* Cunning: a sharp runner notices the giant reaching for the spoon, and where, a moment before the shadow shows */
  if(!this.pre&&this.next<.8&&live.length){const r=this.R[live[Math.floor(Math.random()*live.length)]];this.pre={x:r.d+POP.rnd(-30,200)}}
  if(this.next<0&&live.length){this.next=lerp(1.7,1.0,Math.min(1,this.t/35))+Math.random()*.6;const r=this.R[live[Math.floor(Math.random()*live.length)]];
   this.sl.push({x:this.pre?this.pre.x:r.d+POP.rnd(-30,200),t:0});this.pre=null;this.R.forEach(q=>q.seed=.8+Math.random()*.5);sfx('whoosh',{p:.5,v:.6})}
  this.np-=dt;if(this.np<0&&live.length){this.np=1.6+Math.random()*1.6;const k=live[Math.floor(Math.random()*live.length)];this.pe.push({lane:k,x:this.R[k].d+700,rot:0})}
  this.sl.forEach(s=>{s.t+=dt;if(s.t>=WARN&&!s.hit){s.hit=1;sfx('thud',{p:.6});POP.shake(.3);
    this.R.forEach((r,i)=>{if(r.dead||r.fin!==null||Math.abs(r.d-s.x)>HALF)return;r.dead=true;POP.die(i,'squash',null,null,{at:()=>cam.screen(i,r.d,LANES.y[i]+r.y),s:LANES.s[i],word:'SPLAT!'});if(!cam.visible(i))cam.say(i,'SQUASHED!')})}});
  this.sl=this.sl.filter(s=>s.t<WARN+.7);
  this.pe.forEach(p=>{p.x-=170*dt;p.rot+=dt*6});this.pe=this.pe.filter(p=>p.x>-200&&!p.gone);
  this.R.forEach((r,i)=>{if(r.dead||r.fin!==null)return;const I=inp(this,i,dt);
   if(r.stun>0)r.stun-=dt;else{const mv=(I.r?1:0)-(I.l?.7:0);r.d=Math.max(30,r.d+mv*250*(mv>0?POP.sb(i,'spd',.15):1)*dt);if(mv)r.dir=mv>0?1:-1}
   if(I.tu&&r.y===0){r.vy=-520;r.y=-1;sfx('jump')}
   if(r.y<0){r.vy+=1500*dt;r.y+=r.vy*dt;if(r.y>=0){r.y=0;r.vy=0}}
   const p=this.pe.find(p=>p.lane===i&&Math.abs(p.x-r.d)<26);if(p&&r.y>-30&&r.stun<=0){p.gone=1;r.stun=.6;r.d=Math.max(30,r.d-90);sfx('bonk');POP.hurt(i,.6);cam.say(i,'BONK!','#ffd23f',r.d,LANES.y[i]-100)}
   if(r.d>=this.len){r.fin=this.t;sfx('win');cam.say(i,'COOKIES!','#06d6a0',r.d,LANES.y[i]-110)}});
  if(this.R.every(r=>r.dead||r.fin!==null)||this.t>45)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},
 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;back();cam.follow(i=>R[i].d);
  cam.draw(v=>{const VW=v.w;back(v);
   shp([[-10,392],[VW+10,392],[VW+10,H+10],[-10,H+10]],'#e9ecef');for(let k=0;k<VW/120+2;k++){const sx=k*120-((v.x0)%120+120)%120;ln(sx,392,sx+40,H,1.5,'#ced4da')}
   ln(-10,470,VW+10,470,2,'#adb5bd');
   for(const s of this.sl){const sx=v.sx(s.x);if(sx<-200||sx>VW+200)continue;const k=Math.min(1,s.t/WARN);
    if(s.t<WARN){g.globalAlpha=.15+.35*k;shp(ell(sx,450,HALF*(.6+.4*k),16,16),'#000',0);g.globalAlpha=1;
     const sy=-200+k*k*300;shp(rr(sx-HALF*.8,sy,HALF*1.6,100,40),'#adb5bd',3);shp(rr(sx-14,sy-260,28,270,10),'#adb5bd',3)}
    else{const up=Math.max(0,(s.t-WARN-.3)*600);shp(rr(sx-HALF*.8,350-up,HALF*1.6,100,40),'#adb5bd',3);shp(rr(sx-14,90-up,28,270,10),'#adb5bd',3)}}
   if(this.pre)[0,1].forEach(i=>{if(P[i].ctrl!=='cpu'&&this.next<(POP.stat(i,'cun')-1)/4*.8){const sx=v.sx(this.pre.x);g.globalAlpha=.5;g.setLineDash([6,6]);shp(ell(sx,450,HALF*.5,10,14),null,2.5,true,POP.teams[i].col);g.setLineDash([]);g.globalAlpha=1;txt('!',sx,420+Math.sin(T*10)*3,24,POP.teams[i].col,'center',3)}});
   const fx=v.sx(this.len);if(fx<VW+200){shp(rr(fx,240,150,212,20),'rgba(200,230,255,.6)',3);for(let k=0;k<4;k++)shp(ell(fx+40+(k%2)*60,300+k*36,24,24,12),'#d4a373',2);shp(rr(fx-10,226,170,24,8),'#ff595e',3)}
   [1,0].forEach(i=>{const r=R[i],gy=LANES.y[i],s=LANES.s[i],c=P[i].c,x=v.sx(r.d);
    for(const p of this.pe){if(p.lane!==i)continue;const px=v.sx(p.x);if(px<-40||px>VW+40)continue;shp(ell(px,gy-16*s,16*s,16*s,12),'#70e000',2.5);ln(px,gy-16*s,px+Math.cos(p.rot)*12*s,gy-16*s+Math.sin(p.rot)*12*s,2,'#38b000')}
    if(x<-80||x>VW+80)return;const under=this.sl.some(q=>q.t<WARN&&Math.abs(q.x-r.d)<HALF+10);
    drawChar(c,x,gy+r.y*s,{s,dir:r.dir,pose:r.fin!==null?'cheer':r.y<-2?'jump':r.stun>0?'stand':'run',mood:under?'scared':r.stun>0?'angry':'grit'})})});
  badge(0,12,56);badge(1,W-12,56,'right');[0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.len,POP.teams[i].col));txt(Math.max(0,45-this.t).toFixed(0),W/2,68,30,'#111','center')}
});
})();
