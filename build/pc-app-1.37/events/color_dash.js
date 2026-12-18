/* Batch D2: Paint Panic. The host holds up a colour; stand on a platform of that colour before the rest drop into the goo.
   8 rounds, the countdown shrinks and late rounds flip the colours halfway. JUMP lands on the rival to bump them aside. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const COLS=[['RED','#ef476f'],['BLUE','#4cc9f0'],['YELLOW','#ffd23f'],['GREEN','#06d6a0'],['PURPLE','#9b5de5']];
const NP=8,PW=100,STEP=115,PX0=20,PY=400,SPD=300,ROUNDS=8;
const pcx=k=>PX0+k*STEP+PW/2;

POP.event({
 id:'color_dash',name:'Paint Panic',where:'The Paint Factory',moves:1,act:'JUMP',
 help:['P1: A/D move, W jump','P2: ←/→ move, ↑ jump'],
 blurb:'Clipboard holds up a colour. Get onto a platform of that colour before the others drop into the goo. Jump on your rival to bump them off. Survive all 8 rounds, faster than them, to win.',
 arena(){g.fillStyle='#e9ecef';g.fillRect(0,0,W,H);for(let k=0;k<6;k++)shp(rr(40+k*160,80,90,140,8),COLS[k%5][1],3);
  shp(rr(-10,430,W+20,130),'#7bd389',3)},

 init(){this.t=0;this.round=0;this.R=[0,1].map(i=>({x:i?pcx(5):pcx(2),y:0,vy:0,air:false,dead:false,fall:false,dir:i?-1:1,reach:null,fast:0,tot:0,tgt:null,react:0,stun:0}));
  this.newRound()},
 colours(keep){const want=keep??Math.floor(Math.random()*5),n=2;
  const c=Array.from({length:NP},()=>{let k;do k=Math.floor(Math.random()*5);while(k===want);return k});
  const idx=[...Array(NP).keys()].sort(()=>Math.random()-.5).slice(0,n);idx.forEach(k=>c[k]=want);this.want=want;this.pc=c;this.drop=Array(NP).fill(0)},
 newRound(){this.round++;this.cd=lerp(3,1.7,(this.round-1)/(ROUNDS-1));this.ph='show';this.pt=0;this.flip=this.round>=5?this.cd*POP.rnd(.4,.55):-1;this.colours();
  this.R.forEach(r=>{r.reach=null;r.tgt=null;r.react=0;r.rk=POP.rnd(.8,1.2)})},
 onSafe(x){const k=Math.floor((x-PX0)/STEP),off=x-(PX0+k*STEP);return k>=0&&k<NP&&off>=-6&&off<=PW+6&&this.pc[k]===this.want?k:-1},

 ai(i,dt){const r=this.R[i],o=this.R[1-i],a={};if(r.dead||r.fall||this.ph!=='show')return a;
  r.react+=dt;const lead=(o.fast-r.fast)<0?1:(o.fast-r.fast)>0?-1:0;
  if(r.react<lerp(.8,.25,SK())*r.rk*POP.band(lead))return a;
  if(r.tgt===null||this.pc[r.tgt]!==this.want){const m=[];this.pc.forEach((c,k)=>{if(c===this.want)m.push(k)});
   m.sort((p,q)=>Math.abs(pcx(p)-r.x)-Math.abs(pcx(q)-r.x));r.tgt=Math.random()<lerp(.2,0,SK())?m[m.length-1]:m[0];r.off=POP.rnd(-30,30)}
  const tx=pcx(r.tgt)+r.off;if(Math.abs(tx-r.x)>8){if(tx>r.x)a.r=1;else a.l=1}
  if(!r.air&&!o.air&&!o.fall&&Math.abs(o.x-r.x)<70&&this.onSafe(r.x)>=0&&this.onSafe(o.x)>=0&&this.cd-this.pt<1&&this.cd-this.pt>.45&&Math.random()<lerp(.1,1.2,SK())*dt)a.tu=1;
  return a},

 update(dt){this.t+=dt;this.pt+=dt;const R=this.R;
  R.forEach((r,i)=>{if(r.dead)return;
   if(r.fall){r.vy+=1500*dt;r.y+=r.vy*dt;if(r.y>110&&!r.dead){r.dead=true;POP.die(i,'goo',r.x,470,{s:.85,dir:r.dir,word:'GOOED!'})}return}
   const I=inp(this,i,dt);if(r.stun>0)r.stun-=dt;
   if(this.ph==='show'&&r.stun<=0){const mv=(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;r.x=POP.clamp(r.x+mv*SPD*POP.sb(i,'spd',.12)*dt,PX0+6,PX0+(NP-1)*STEP+PW-6)}
   if(I.tu&&!r.air&&this.ph==='show'){r.air=true;r.vy=-520;sfx('jump')}
   if(r.air){r.vy+=1600*dt;r.y+=r.vy*dt;if(r.y>=0){r.y=0;r.vy=0;r.air=false;const o=R[1-i];
     if(!o.air&&!o.fall&&!o.dead&&Math.abs(o.x-r.x)<70){/* Strength: a strong bumper shoves further, a strong target barely budges */
const d=o.x>=r.x?1:-1;o.x=POP.clamp(o.x+d*70*POP.sb(i,'str',.3)/POP.sb(1-i,'str',.3),PX0+6,PX0+(NP-1)*STEP+PW-6);o.stun=.2*POP.sb(1-i,'str',-.5);POP.hurt(1-i,.4,'pain');sfx('bonk');POP.pop('BUMP!',o.x,PY-150,'#ffd23f')}}}
   if(this.ph==='show'&&r.reach===null&&this.onSafe(r.x)>=0&&!r.air)r.reach=this.pt});
  if(this.ph==='show'){
   if(this.flip>0&&this.pt>=this.flip){this.flip=-1;this.colours(this.want);sfx('pop');R.forEach(r=>{r.reach=null;r.react=0;r.tgt=null})}
   if(this.pt>=this.cd){this.ph='drop';this.pt=0;sfx('thud');
    this.pc.forEach((c,k)=>{if(c!==this.want)this.drop[k]=1e-3});
    R.forEach((r,i)=>{if(r.dead)return;if(this.onSafe(r.x)<0){r.fall=true;r.vy=-150;r.air=false;sfx('splash')}});
    const a=R[0],b=R[1];if(!a.fall&&!b.fall&&!a.dead&&!b.dead){const ta=a.reach??this.cd,tb=b.reach??this.cd;a.tot+=ta;b.tot+=tb;if(ta<tb-.02)a.fast++;else if(tb<ta-.02)b.fast++}}}
  else{this.drop=this.drop.map(d=>d?d+dt:0);
   if(this.pt>1.3){const d0=R[0].dead,d1=R[1].dead;
    if(d0||d1){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0};return}
    if(this.round>=ROUNDS){this.done=true;const a=R[0],b=R[1];this.result={winner:a.fast!==b.fast?(a.fast>b.fast?0:1):Math.abs(a.tot-b.tot)<.05?-1:a.tot<b.tot?0:1};return}
    this.newRound()}}
  if(this.t>60){this.done=true;this.result={winner:-1}}},

 draw(){const P=POP.P,T=POP.T,R=this.R;
  g.fillStyle='#dee2e6';g.fillRect(0,44,W,H);
  for(let k=0;k<5;k++){const x=30+k*200;shp(rr(x,150,120,170,6),'#ced4da',3);shp(rr(x+10,160,100,20,4),COLS[k][1],2)}   // paint vats on the wall
  for(let x=0;x<W;x+=60)ln(x,330,x+30,330,2,'#adb5bd');
  shp([[-10,470],...Array.from({length:25},(_,k)=>[k*40,470+Math.sin(T*2+k)*5]),[W+10,470],[W+10,H+10],[-10,H+10]],'#7bd389',3);
  // platforms
  this.pc.forEach((c,k)=>{const x=PX0+k*STEP,dy=this.drop[k]?Math.min(200,this.drop[k]*this.drop[k]*500):0,lit=this.ph==='show'&&this.pt<.25&&this.round>1;
   if(dy<190){shp(rr(x,PY+dy,PW,24,6),COLS[c][1],3);ln(x+PW/2,PY+24+dy,x+PW/2,470,4,'#6c757d')}});
  // host sign
  const left=Math.max(0,this.cd-this.pt);shp(rr(W/2-130,104,260,64,10),'#fffdf5',3);shp(rr(W/2-120,112,48,48,8),COLS[this.want][1],3);
  txt(this.ph==='show'?COLS[this.want][0]+'!':'DROP!',W/2+30,136,38,this.ph==='show'?COLS[this.want][1]:'#111','center',4);
  if(this.ph==='show'){bar(W/2-130,176,260,left/this.cd,'#111');if(this.flip>0&&this.pt>this.flip-.4)txt('FLIP!',W/2,210,30,'#ff4d4d','center',4)}
  txt(`Round ${this.round}/${ROUNDS}`,W/2,72,24);
  [1,0].forEach(i=>{const r=R[i],c=P[i].c;if(r.dead)return;const safe=this.onSafe(r.x)>=0;
   drawChar(c,r.x+(i?6:-6),PY+r.y,{s:.85,dir:r.dir,pose:r.fall?'jump':r.air?'jump':this.ph==='drop'&&!r.fall?'cheer':'run',mood:r.fall?'scared':r.stun>0?'angry':safe?'happy':'surprised'})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>txt(`faster: ${R[i].fast}`,i?W-20:20,104,20,POP.teams[i].col,i?'right':'left',3))}
});
})();
