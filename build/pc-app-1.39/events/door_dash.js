/* Batch D7: Door Dash Doom. A long hallway with 5 walls; each wall has 3 doors (drawn on 3 depth lanes).
   Run right to the wall, pick a door with LEFT/RIGHT, then BASH. Fake doors bonk you back. Doors that anyone opened
   stay open for both, so following the leader is allowed. Scrolling camera, split screen in 2P. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
const GAP=980,X0=720,NW=5,SPD=300,DUR=45,DY=[456,428,400],DS=[1,.9,.8];

POP.event({
 id:'door_dash',name:'Door Dash Doom',where:'The Hallway of Doors',moves:1,act:'Bash',
 help:['P1: D run, A/D pick a door, W bash','P2: → run, ←/→ pick a door, ↑ bash'],
 touch:'▶ run, ◀ ▶ pick a door, tap Bash',
 blurb:'Five walls, three doors each, and some doors are fakes painted on brick. Run up, pick a door, and bash through. Doors your rival opened stay open. First through all five walls wins.',
 arena(){g.fillStyle='#5e3c58';g.fillRect(0,0,W,H);for(let x=60;x<W;x+=220){shp(rr(x,120,110,140,6),'#ffd166',4);shp(ell(x+40,180,8,8,8),'#fff',2);shp(ell(x+70,180,8,8,8),'#fff',2)}
  shp(rr(-10,430,W+20,130),'#9c6644',3);shp(rr(600,180,120,260,4),'#b08968',3);for(let k=0;k<3;k++)shp(rr(615+k*12,260+k*30-k*30,60*DS[k],110*DS[k],6),'#6f1d1b',3)},

 init(){this.t=0;this.walls=[];for(let k=0;k<NW;k++){const nReal=k<2?2:1,idx=[0,1,2].sort(()=>Math.random()-.5).slice(0,nReal);
   this.walls.push({x:X0+k*GAP,real:[0,1,2].map(d=>idx.includes(d)),open:[0,0,0],fake:[0,0,0]})}
  this.FIN=X0+(NW-1)*GAP+700;
  this.R=[0,1].map(i=>({d:80,w:0,sel:1,bash:0,stun:0,pass:0,fin:null,known:[[],[],[],[],[]].map(()=>[0,0,0]),react:0,ch:-1}));
  this.cam=POP.camera({lead:.35,unit:10})},

 atWall(r){const wl=this.walls[r.w];return wl&&r.d>=wl.x-46&&r.pass<=0},

 ai(i,dt){const r=this.R[i],a={};if(r.fin!==null||r.stun>0||r.bash>0||r.pass>0)return a;
  const wl=this.walls[r.w];if(!wl||!this.atWall(r)){r.react=0;r.ch=-1;a.r=1;return a}
  r.react+=dt;const lead=r.w-this.R[1-i].w;if(r.react<lerp(1,.2,SK())*POP.band(lead,.3))return a;
  if(r.ch<0){const open=[0,1,2].filter(d=>wl.open[d]);const fresh=[0,1,2].filter(d=>!r.known[r.w][d]&&!(wl.fake[d]&&Math.random()<lerp(.4,1,SK())));
   r.ch=open.length&&Math.random()>lerp(.5,0,SK())?open[0]:fresh.length?fresh[Math.floor(Math.random()*fresh.length)]:Math.floor(Math.random()*3)}
  if(r.sel<r.ch){a.tr=1}else if(r.sel>r.ch){a.tl=1}else{if(wl.open[r.ch])a.r=1;else a.tu=1;r.react=lerp(.25,.05,SK())}
  return a},

 update(dt){this.t+=dt;const R=this.R,cam=this.cam;
  R.forEach((r,i)=>{if(r.fin!==null)return;const I=inp(this,i,dt),wl=this.walls[r.w];
   if(r.stun>0){r.stun-=dt;r.d-=60*dt*(r.stun>.6?1:0);return}
   if(r.pass>0){r.pass-=dt;r.d+=SPD*1.2*dt;if(r.pass<=0)r.w++;return}
   if(r.bash>0){r.bash-=dt;r.d=Math.min(r.d+200*dt,wl.x-20);if(r.bash<=0){
     if(wl.real[r.sel]){if(!wl.open[r.sel]){wl.open[r.sel]=1;sfx('thud');POP.shake(.15);cam.say(i,'Crash!','#06d6a0',wl.x,DY[r.sel]-120)}r.pass=.35}
     else{wl.fake[r.sel]=1;r.known[r.w][r.sel]=1;r.stun=POP.sb(i,'str',-.4);/* Strength: bashes faster, shakes off a bonk sooner */r.ch=-1;r.react=0;POP.hurt(i,1,'ko');sfx('bonk');cam.say(i,'Fake! Bonk!','#ff4d4d',wl.x-40,DY[r.sel]-120)}}return}
   if(wl&&this.atWall(r)){r.d=Math.max(r.d,wl.x-46);
    /* Cunning: a sharp runner sometimes spots that one door is just paint, before bashing it */
    r.spot=r.spot||[];if(r.spot[r.w]===undefined){const fk=[0,1,2].filter(d=>!wl.real[d]);r.spot[r.w]=fk.length&&Math.random()<(POP.stat(i,'cun')-1)/4*.85?fk[Math.floor(Math.random()*fk.length)]:-1;if(r.spot[r.w]>=0)r.known[r.w][r.spot[r.w]]=1}if(I.tl)r.sel=Math.max(0,r.sel-1);if(I.tr)r.sel=Math.min(2,r.sel+1);if(I.tl||I.tr)sfx('click');
    if(I.tu){r.bash=.3*POP.sb(i,'str',-.4);sfx('jump')}else if(I.r&&!I.tr&&wl.open[r.sel]&&r.held>.15){r.pass=.35}r.held=I.r?(r.held||0)+dt:0;if(I.l&&!I.tl)r.d=Math.max(80,r.d-SPD*dt);return}
   r.held=0;const mv=(I.r?1:0)-(I.l?1:0);r.d+=mv*SPD*dt;r.d=Math.max(60,r.d);if(wl)r.d=Math.min(r.d,wl.x-46);
   if(!wl&&r.d>=this.FIN){r.fin=this.t;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,300)}});
  if(R.every(r=>r.fin!==null)||this.t>DUR||(R.some(r=>r.fin!==null)&&this.t-Math.min(...R.filter(r=>r.fin!==null).map(r=>r.fin))>1.2))this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:Math.abs(a-b)<1e-6?-1:a>b?0:1}},

 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;
  cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w,me=R[v.i];
   g.fillStyle='#5e3c58';g.fillRect(0,44,VW,H);
   for(let x=-((x0*.8)%60+60)%60;x<VW;x+=60)ln(x,44,x,380,1.5,'rgba(0,0,0,.15)');
   // portraits whose eyes follow the runner
   for(let k=Math.floor(x0/320)-1;k<(x0+VW)/320+1;k++){const px=v.sx(k*320+100),py=150;shp(rr(px-48,py-60,96,120,6),'#ffd166',4);shp(rr(px-38,py-50,76,100,4),['#a8dadc','#f4a261','#cdb4db'][((k%3)+3)%3],2);
    shp(ell(px,py-4,22,28,12),'#ffe8d6',2);const ex=POP.clamp((v.sx(me.d)-px)/200,-1,1)*4;[-9,9].forEach(o=>{shp(ell(px+o,py-10,6,6,8),'#fff',1.5);shp(ell(px+o+ex,py-10,2.5,2.5,6),'#111',0)})}
   shp(rr(-10,380,VW+20,H),'#9c6644',3);for(let x=-((x0)%80+80)%80;x<VW;x+=80)ln(x,380,x-40,H,1.5,'#7f5539');
   shp(rr(-10,372,VW+20,10),'#7f5539',2);
   // walls with three doors on depth lanes (back door first)
   this.walls.forEach((wl,k)=>{const sx=v.sx(wl.x);if(sx<-140||sx>VW+140)return;
    shp([[sx,60],[sx+90,60],[sx+90,480],[sx,480]],'#b08968',3);for(let y=70;y<470;y+=30)ln(sx,y,sx+90,y,1.2,'#9c6644');txt(`${k+1}`,sx+45,84,26,'#fff','center',4);
    [2,1,0].forEach(d=>{const s=DS[d],dw=54*s,dh=110*s,dx=sx-6+d*22,dy=DY[d],sel=R.some(r=>r.w===k&&r.sel===d&&this.atWall(r)&&r===me);
     if(wl.open[d]){shp(rr(dx,dy-dh,dw,dh,4),'#1b1b1b',3);shp([[dx,dy-dh],[dx-22*s,dy-dh+8],[dx-22*s,dy+4],[dx,dy]],'#9d0208',3)}
     else{shp(rr(dx,dy-dh,dw,dh,4),wl.fake[d]?'#6c757d':'#9d0208',sel?5:3,true,sel?'#ffd23f':'#111');shp(ell(dx+dw-10*s,dy-dh/2,4*s,4*s,6),'#ffd23f',0);if(wl.fake[d])txt('Fake',dx+dw/2,dy-dh/2,16*s,'#fff','center',3);
      else if(me.spot&&me.spot[k]===d&&P[v.i].ctrl!=='cpu'){ln(dx+8*s,dy-dh+14*s,dx+dw*.6,dy-dh*.55,2,'#3d0a0a');ln(dx+dw*.6,dy-dh*.55,dx+dw*.35,dy-dh*.25,2,'#3d0a0a');txt('?',dx+dw/2,dy-dh-14*s,22*s,'#ffd23f','center',3)}}})});
   const fx=v.sx(this.FIN);if(fx>-60&&fx<VW+60){ln(fx,470,fx,240,4);shp([[fx,240],[fx+60,258],[fx,276]],'#06d6a0',3);txt('Exit',fx+30,220,26)}
   [1,0].forEach(i=>{const r=R[i],wl=this.walls[r.w],at=wl&&(this.atWall(r)||r.bash>0||r.stun>0);const lane=at||r.pass>0?r.sel:i;const x=v.sx(r.d),y=DY[lane]+(lane===0?0:0),s=DS[lane]*.85;
    if(x<-80||x>VW+80)return;drawChar(P[i].c,x,y,{s,pose:r.fin!==null?'cheer':r.bash>0?'run':r.stun>0?'stand':'run',mood:r.stun>0?'angry':r.bash>0?'grit':'happy'});
    if(POP.me(i)&&wl&&r.w<2&&this.atWall(r)&&r.bash<=0&&r.stun<=0)POP.cue('Pick ◀ ▶ then bash!',x-70,250,'#2f80ed',20)})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{bar(i?W-250:12,98,238,R[i].d/this.FIN,POP.teams[i].col);txt(`Walls: ${Math.min(NW,R[i].w)} of ${NW}`,i?W-20:20,128,20,'#fff',i?'right':'left',3)});
  txt(Math.max(0,DUR-this.t).toFixed(0),W/2,70,28,'#fff','center',4)}
});
})();
