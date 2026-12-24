/* Batch D1: Crumble Floor. Two rows of biscuit tiles over goo. Every tile you touch crumbles 0.6 s later.
   Drop through a hole to the lower row; drop through the lower row and you are gooed. Last one standing wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,sky,cloud}=POP;
const N=24,TW=40,X0=0,ROWY=[300,470],DELAY=.85,SPD=190,DUR=40;

POP.event({
 id:'crumble_floor',name:'Crumble Floor',where:'The Biscuit Bridge',moves:1,act:'Jump',
 help:['P1: A/D move, W jump','P2: ←/→ move, ↑ jump'],
 blurb:'Two floors of biscuit over a sea of goo. Every tile you step on crumbles a moment later, so keep moving and hop the holes. The bakers stop re-baking after a while. Last one standing wins.',
 arena(){sky('#ffd6a5','#ffadad');cloud(160,110);cloud(780,90,.8);shp(rr(-10,436,W+20,130),'#7bd389',3);
  for(let x=20;x<W;x+=46){shp(rr(x,390,40,40,6),'#e0a96d',3);shp(ell(x+12,402,3,3,6),'#8d5a2b',0);shp(ell(x+28,418,3,3,6),'#8d5a2b',0)}},

 init(){this.t=0;this.rows=[0,1].map(()=>Array.from({length:N},()=>({t:-1,gone:false,fy:0})));
  this.R=[0,1].map(i=>({x:i?W-180:180,row:0,y:ROWY[0],vy:0,air:false,dead:false,dir:i?-1:1,wait:0,falling:false,tgt:null,nerve:1,mv:0}));this.crum=0},

 tileAt(row,x){const k=Math.floor((x-X0)/TW);return k<0||k>=N?null:this.rows[row][k]},
 solid(row,x){const t=this.tileAt(row,x);return t&&!t.gone},
 /* Focus: sure feet. A focused contestant can land on, or stand on, the very edge of a tile */
 foot(row,x,i){const m=10*(POP.stat(i,'foc')-1)/4;return this.solid(row,x)||m>0&&(this.solid(row,x-m)||this.solid(row,x+m))},

 ai(i,dt){const r=this.R[i],o=this.R[1-i],a={};if(r.dead)return a;
  const press=d=>{if(d>0)a.r=1;else if(d<0)a.l=1};
  if(r.air||r.falling){if(r.tgt!=null&&Math.abs(r.tgt-r.x)>4)press(r.tgt>r.x?1:-1);return a}
  if(r.wait>0){r.wait-=dt;return a}
  const row=this.rows[r.row],k=Math.floor(r.x/TW),cur=row[k];
  const fresh=j=>j>=0&&j<N&&!row[j].gone&&row[j].t<0;
  const reach=Math.round(lerp(1,3,SK()));   // how far ahead it can read the floor (in tiles past the hole)
  // find the next fresh tile in direction d within a jumpable gap
  const next=d=>{for(let q=1;q<=1+reach;q++){const j=k+d*q;if(fresh(j))return j}return null};
  if(r.tgt!=null){const j=Math.floor(r.tgt/TW);if(!fresh(j)&&j!==k)r.tgt=null}
  if(r.tgt!=null&&Math.abs(r.tgt-r.x)<5)r.tgt=null;
  const leave=lerp(.36,.22,SK())*r.nerve;
  if(r.tgt==null&&(!cur||cur.t>=leave)){
   if(!r.mv)r.mv=r.x<W/2?-1:1;
   const near=o.row===r.row&&!o.dead&&Math.sign(o.x-r.x)===r.mv&&Math.abs(o.x-r.x)<lerp(40,150,SK());
   const wall=k+r.mv*3<0||k+r.mv*3>=N;let j=near||(wall&&Math.random()<SK()+.2)?null:next(r.mv);
   if(j===null){const b=next(-r.mv);if(b!==null){r.mv=-r.mv;j=b}else j=next(r.mv)}
   if(j===null&&Math.random()<lerp(.3,.03,SK()))j=k+r.mv;   // blunder into a hole
   if(j!==null){r.tgt=(j+.5)*TW+POP.rnd(-5,5);r.nerve=.85+Math.random()*.3;if(Math.random()<lerp(.3,0,SK()))r.wait=POP.rnd(.1,.35)}}
  if(r.tgt!=null){const d=r.tgt>r.x?1:-1;press(d);
   const edge=d>0?(k+1)*TW-r.x:r.x-k*TW,nt=this.tileAt(r.row,r.x+d*(edge+4));
   if(edge<9&&nt&&(nt.gone||nt.t>DELAY-.12)&&Math.random()<lerp(.55,.98,SK()))a.tu=1}
  return a},

 update(dt){this.t+=dt;const T=this.t;
  // ramp: after 14 s random tiles start crumbling on their own
  if(T>18){this.crum+=dt*(.8+(T-18)*.15);while(this.crum>1){this.crum--;const row=this.rows[Math.random()<.6?0:1],c=row.filter(t=>!t.gone&&t.t<0);if(c.length)c[Math.floor(Math.random()*c.length)].t=0}}
  this.rows.forEach(row=>row.forEach(t=>{if(t.t>=0&&!t.gone){t.t+=dt;if(t.t>=DELAY){t.gone=true;sfx('thud')}}if(t.gone){t.fy+=dt*400;t.gt=(t.gt||0)+dt;if(T<27&&t.gt>1+Math.max(0,T-8)*.2){t.gone=false;t.t=-1;t.fy=0;t.gt=0;t.grow=0}}if(t.grow!=null&&t.grow<1)t.grow+=dt*3}));
  this.R.forEach((r,i)=>{if(r.dead)return;const I=inp(this,i,dt);
   let mv=(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;r.x=POP.clamp(r.x+mv*SPD*dt,12,W-12);
   if(I.tu&&!r.air){r.vy=-500*POP.sb(i,'str',.08);r.air=true;sfx('jump')}/* Strength: stronger legs jump a little higher and further */
   if(r.air||r.falling){r.vy+=1600*dt;r.y+=r.vy*dt;
    // land on whichever row is below
    for(let q=0;q<2;q++){const gy=ROWY[q];if(r.vy>0&&r.y>=gy&&r.y-r.vy*dt<=gy+2&&this.foot(q,r.x,i)){r.y=gy;r.vy=0;r.air=false;r.falling=false;r.row=q;break}}
    if(r.y>H+40){r.dead=true;if(Math.random()<.5){r.stuck=true;POP.hurt(i,99,'ko');sfx('splash');POP.pop&&POP.pop('Stuck!',r.x,470,'#2b9348')}else{POP.die(i,'goo',r.x,500,{s:.8,dir:r.dir,word:'Gooed!'})}POP.shake(.3)}
   }else{const t=this.tileAt(r.row,r.x);if(t&&!t.gone){if(t.t<0)t.t=0}else if(!this.foot(r.row,r.x,i)){r.falling=true;r.vy=40;if(r.row===0)sfx('jump')}}
  });
  const d0=this.R[0].dead,d1=this.R[1].dead;
  if(d0||d1){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0};return}
  if(this.t>DUR){this.done=true;const a=this.R[0],b=this.R[1];
   const sc=r=>r.row===0?1:0;
   this.result={winner:sc(a)===sc(b)?-1:sc(a)>sc(b)?0:1}}},

 draw(){const P=POP.P,T=POP.T;
  sky('#ffd6a5','#ffc6ff');cloud(150,120);cloud(620,90,.8);cloud(860,150,.6);
  // the goo
  shp([[-10,505],...Array.from({length:25},(_,k)=>[k*40,505+Math.sin(T*2+k)*5]),[W+10,505],[W+10,H+10],[-10,H+10]],'#7bd389',3);
  for(let k=0;k<6;k++)shp(ell((k*173+T*20)%W,522+Math.sin(T*3+k)*4,6,4,8),'#b5ead7',0);
  // rails and sign
  txt('The Biscuit Bridge',W/2,112,28,'#fff','center',5);
  this.rows.forEach((row,q)=>{const gy=ROWY[q];row.forEach((t,k)=>{const x=X0+k*TW;
   if(t.gone){if(t.fy<300){const yy=gy+t.fy;shp(rr(x+4,yy+4,14,10,3),'#e0a96d',2);shp(rr(x+20,yy+10,14,10,3),'#e0a96d',2)}return}
   const sh=t.t>=0?Math.sin(T*60+k)*2*(t.t/DELAY):0,col=t.t<0?'#e9b872':t.t<DELAY*.5?'#d99a52':'#b97a3a';
   shp(rr(x+2+sh,gy,TW-4,22,5),col,2.5);shp(ell(x+13+sh,gy+8,2.5,2.5,6),'#8d5a2b',0);shp(ell(x+27+sh,gy+14,2.5,2.5,6),'#8d5a2b',0);
   if(t.t>DELAY*.4)ln(x+10+sh,gy+2,x+20+sh,gy+18,1.5)})});
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c;if(r.stuck){drawChar(c,r.x,560,{s:.8,dir:r.dir,mood:'sad'});shp([[r.x-40,512],[r.x,506+Math.sin(T*2)*3],[r.x+40,512],[r.x+40,H+10],[r.x-40,H+10]],'#7bd389',0);return}if(r.dead||r.y>H+20)return;
   drawChar(c,r.x,r.y,{s:.8,dir:r.dir,pose:r.falling?'jump':r.air?'jump':'run',mood:r.falling?'scared':this.tileAt(r.row,r.x)&&this.tileAt(r.row,r.x).t>.3?'surprised':'grit'});
   shp(ell(r.x,r.y-(c.h*(c.sz||1)+34)*.8-16,7,7,8),POP.teams[i].col,2)});
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#111','center')}
});
})();
