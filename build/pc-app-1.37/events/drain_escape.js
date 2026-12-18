/* Location event (bathtub_sea): Drain Escape. We are tiny in the bathtub and someone pulled the plug.
   The whirlpool in the middle pulls harder and harder. Swim away with left/right. Soap bars and sponges slide
   toward the drain and knock you along: JUMP over them. Get pulled into the drain = fall. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const LOC='bathtub_sea',WY=430,DX=480,DUR=32,L=70,RW=W-70;
const back=()=>{const f=POP.BGS[LOC];if(f)f();else{g.fillStyle='#caf0f8';g.fillRect(0,0,W,H)}};
POP.event({
 id:'drain_escape',name:'Drain Escape',where:'The Bathtub Sea',location:LOC,moves:1,act:'JUMP',help:['P1: A/D swim, W jump','P2: ←/→ swim, ↑ jump'],
 blurb:'We shrank, and somebody pulled the plug! Swim away from the whirlpool, and jump the soap and sponges sliding toward the drain. Whoever gets pulled down the drain is out.',
 arena(){back()},
 init(){this.t=0;this.R=[0,1].map(i=>({x:i?DX+170:DX-170,y:0,vy:0,dead:false,dir:i?1:-1,stun:0,lag:0}));this.ob=[];this.nx=1.5},
 pull(x){const d=Math.abs(x-DX),k=30+this.t*4.2;return k*(.5+100/(d+50))},
 ai(i,dt){const r=this.R[i],a={};if(r.dead)return a;const away=r.x<DX?-1:1;
  if(r.lag>0){r.lag-=dt}else if(Math.random()<lerp(.06,.008,SK())){r.lag=lerp(.5,.1,SK())}
  if(r.lag<=0||Math.abs(r.x-DX)<140)(away<0?a.l=1:a.r=1);
  const o=this.ob.find(o=>Math.sign(o.vx)===-away&&(o.x-r.x)*-away<0===false&&Math.abs(o.x-r.x)<lerp(50,95,SK())*(.8+Math.random()*.4)&&Math.sign(DX-o.x)===Math.sign(DX-r.x)&&(o.x-r.x)*away>0);
  if(o&&r.y===0&&Math.random()<lerp(.35,.95,SK()))a.tu=1;return a},
 update(dt){this.t+=dt;
  this.nx-=dt;if(this.nx<0){this.nx=lerp(1.6,.8,Math.min(1,this.t/DUR))+Math.random()*.6;const left=Math.random()<.5;this.ob.push({x:left?L-20:RW+20,vx:(left?1:-1)*POP.rnd(110,170),k:Math.floor(Math.random()*3)});sfx('swish',{p:.6,v:.5})}
  this.ob.forEach(o=>{o.vx+=Math.sign(o.vx)*this.t*.5*dt;o.x+=o.vx*dt;if(Math.abs(o.x-DX)<30)o.gone=1});this.ob=this.ob.filter(o=>!o.gone);
  this.R.forEach((r,i)=>{if(r.dead)return;let I=inp(this,i,dt);r.stun-=dt;if(r.stun>0)I={};
   const mv=(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;const tow=r.x<DX?1:-1;
   /* Strength: a strong swimmer resists the whirlpool; Speed: swims a bit faster */
   r.x+=(mv*215*POP.sb(i,'spd',.08)+tow*this.pull(r.x)*POP.sb(i,'str',-.1))*dt;r.x=POP.clamp(r.x,L,RW);
   if(I.tu&&r.y===0){r.vy=-470;r.y=-1;sfx('jump')}
   if(r.y<0){r.vy+=1500*dt;r.y+=r.vy*dt;if(r.y>=0){r.y=0;r.vy=0;sfx('splash',{v:.3})}}
   for(const o of this.ob){if(o.hit)continue;if(Math.abs(o.x-r.x)<28&&r.y>-24){o.hit=1;r.stun=.45*POP.sb(i,'str',-.4);r.x+=Math.sign(o.vx)*70*POP.sb(i,'str',-.3);sfx('bonk');POP.hurt(i,.45)}}
   if(Math.abs(r.x-DX)<36){r.dead=true;sfx('gulp');POP.die(i,'fall',DX,WY+6,{s:.75,dir:r.dir,word:'GLUG!'})}});
  const d0=this.R[0].dead,d1=this.R[1].dead;
  if(d0||d1){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0};return}
  if(this.t>DUR){this.done=true;const a=Math.abs(this.R[0].x-DX),b=Math.abs(this.R[1].x-DX);this.result={winner:Math.abs(a-b)<15?-1:a>b?0:1}}},
 draw(){const P=POP.P,T=POP.T;back();
  shp(rr(20,WY-10,W-40,H-WY+30,30),'#f8f9fa',4);
  g.fillStyle='rgba(144,224,239,.85)';g.fillRect(30,WY,W-60,H-WY);
  for(let k=0;k<5;k++){const r=30+k*24,a=T*(4-k*.5);shp(ell(DX+Math.cos(a)*4,WY+30,r,r*.25,16),null,2,true,'rgba(0,119,182,.6)')}
  shp(ell(DX,WY+30,22,6,12),'#495057',2);
  txt('DRAIN',DX,WY+80,18,'#0077b6','center',4);
  for(const o of this.ob){const c=['#ffafcc','#ffd166','#a0c4ff'][o.k];if(o.k===1){shp(rr(o.x-22,WY-24,44,26,6),c,2.5);for(let d=0;d<3;d++)shp(ell(o.x-12+d*12,WY-12,3,3,6),'#e9c46a',0)}else{shp(rr(o.x-22,WY-20,44,22,10),c,2.5);shp(ell(o.x,WY-26,6,5,8),'#fff',1.5)}}
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c;if(r.dead)return;const d=Math.abs(r.x-DX);
   drawChar(c,r.x,WY+12+r.y,{s:.75,dir:r.dir,pose:r.y<0?'jump':'run',mood:d<150?'scared':r.stun>0?'angry':'grit'})});
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#111','center',5)}
});
})();
