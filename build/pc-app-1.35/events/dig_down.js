/* Batch D9: Dig for Gold. Each player digs their own copy of the same mine (8 wide x 32 deep), side by side:
   left half follows P1, right half follows P2, each scrolling down with its digger. LEFT/RIGHT dig sideways,
   DIG digs down. Tiles take 1-3 hits. Gems +1, rubies +3, diamonds +6 (deeper is richer).
   Cracked glowing tiles hide lava (dig one and you are toasted, but keep your points). Digging under a boulder
   makes it drop half a second later: get squashed and you lose half your gems and 2 seconds. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const CW=8,RH=32,TS=54,DUR=35,HW=W/2,GX=(HW-CW*TS)/2,TOP=150;
const LAYER=r=>r<5?0:r<11?1:r<18?2:r<25?3:4,HP=[1,2,3,2,2],COL=[['#a47148','#8b5e34'],['#c97c5d','#b36a4c'],['#8d99ae','#6c757d'],['#7b6d8d','#5e548e'],['#6a040f','#4a0410']];
const GEM={1:['#06d6a0','+1'],3:['#ef476f','+3'],6:['#4cc9f0','+6']};

POP.event({
 id:'dig_down',name:'Dig for Gold',where:'The Gold Mine',moves:1,act:'DIG',
 help:['P1: A/D dig sideways, W dig down','P2: ←/→ dig sideways, ↑ dig down'],
 blurb:'Dig down into the Gold Mine for gems, rubies and diamonds. The deeper you go, the richer and hotter it gets. Cracked glowing rock means lava, and boulders drop if you dig under them. Most gem points wins.',
 arena(){g.fillStyle='#ffd6a5';g.fillRect(0,0,W,H);shp(rr(-10,380,W+20,200),'#a47148',3);shp([[380,380],[480,250],[580,380]],'#6c584c',3);shp(rr(450,330,60,50,30),'#111',0)},

 init(){this.t=0;const M=[];
  for(let r=0;r<RH;r++){const row=[];for(let c=0;c<CW;c++){const L=LAYER(r),cell={hp:HP[L],L,gem:0,lava:false,rock:false};
    const p=Math.random();if(L===4&&p<.22)cell.lava=true;else if(r>=2&&r<24&&p<.07){cell.rock=true;cell.hp=99}
    else{const gp=Math.random();if(L===0&&gp<.18)cell.gem=1;else if(L===1&&gp<.2)cell.gem=gp<.05?3:1;else if(L===2&&gp<.22)cell.gem=gp<.1?3:1;else if(L===3&&gp<.35)cell.gem=gp<.12?6:3;else if(L===4&&gp<.3)cell.gem=gp<.15?6:3}
    row.push(cell)}M.push(row)}
  this.R=[0,1].map(i=>({c:3+i,r:-1,fall:0,pts:0,gems:0,dead:false,stun:0,dir:1,hit:0,M:M.map(row=>row.map(c=>({...c}))),rocks:[],cy:-2*TS,tap:0,plan:null,dig:null}))},

 cell(p,c,r){return r<0?{hp:0}:r>=RH||c<0||c>=CW?null:p.M[r][c]},
 empty(p,c,r){const x=this.cell(p,c,r);return x&&x.hp<=0},

 ai(i,dt){const p=this.R[i],a={};if(p.dead||p.stun>0||p.fall>0)return a;
  p.tap+=dt*lerp(4,8.5,SK())*POP.band(p.pts-this.R[1-i].pts,.2);if(p.tap<1)return a;p.tap-=1;
  const careful=POP.clamp(lerp(.3,.9,SK())+.18*POP.sv(i,'cun'),0,1);
  p.plan=p.plan||{seen:{}};const seen=p.plan.seen,avoid=(c,r)=>{const k=r*CW+c;if(seen[k]===undefined)seen[k]=Math.random()<careful;return seen[k]&&this.cell(p,c,r)&&this.cell(p,c,r).lava};
  // nearest visible gem (within 3 rows)
  let best=null,bs=-1;for(let r=Math.max(0,p.r);r<=Math.min(RH-1,p.r+3);r++)for(let c=0;c<CW;c++){const x=p.M[r][c];if(x.gem&&x.hp>0&&!x.lava){const d=Math.abs(c-p.c)+Math.abs(r-p.r)+x.hp*.3;const s=x.gem/(1+d);if(s>bs){bs=s;best={c,r}}}}
  const down=()=>{if(!avoid(p.c,p.r+1)&&!(this.cell(p,p.c,p.r+1)||{}).rock)a.tu=1;else{const okR=p.c<CW-1&&!avoid(p.c+1,p.r),okL=p.c>0&&!avoid(p.c-1,p.r);const d=okR&&okL?(Math.random()<.5?1:-1):okR?1:okL?-1:0;if(d>0)a.tr=1;else if(d<0)a.tl=1}};
  if(best&&best.r===p.r&&best.c!==p.c){const d=best.c>p.c?1:-1;if(!avoid(p.c+d,p.r)){if(d>0)a.tr=1;else a.tl=1}else down()}
  else if(best&&best.r>p.r&&best.c!==p.c&&p.r>=0&&!this.empty(p,p.c,p.r+1)&&Math.random()<.5){const d=best.c>p.c?1:-1;if(!avoid(p.c+d,p.r)){if(d>0)a.tr=1;else a.tl=1}else down()}
  else down();
  // step out from under a falling boulder
  if(p.rocks.some(k=>k.c===p.c&&k.y<p.r)&&Math.random()<careful){a.tu=0;a.tl=0;a.tr=0;const d=this.empty(p,p.c+1,p.r)?1:this.empty(p,p.c-1,p.r)?-1:p.c<CW/2?1:-1;if(d>0)a.tr=1;else a.tl=1}
  return a},

 hitCell(i,p,c,r){const x=this.cell(p,c,r);if(!x)return false;if(x.hp<=0)return true;if(x.rock){sfx('thud');return false}
  x.hp-=POP.sb(i,'str',.3);p.hit=.12;/* Strength: every swing digs a bit deeper */sfx('tick');if(x.hp>0)return false;
  if(x.gem){p.pts+=x.gem;p.gems+=x.gem;sfx(x.gem>1?'win':'pop');POP.pop(GEM[x.gem][1],i?HW+GX+c*TS+TS/2:GX+c*TS+TS/2,TOP+(r*TS-p.cy)*1+20,GEM[x.gem][0]);x.gem=0}
  if(x.lava){p.dead=true;p.dt=this.t;POP.die(i,'toast',(i?HW:0)+GX+c*TS+TS/2,TOP+r*TS-p.cy+TS,{s:.5,word:'LAVA!'})}
  // boulder above starts to wobble
  const up=this.cell(p,c,r-1);if(up&&up.rock&&up.hp>0)p.rocks.push({c,y:r-1,t:.5,v:0,src:up});
  return true},

 update(dt){this.t+=dt;
  this.R.forEach((p,i)=>{
   // boulders: wobble 0.5 s, then fall
   p.rocks.forEach(k=>{if(k.t>0){k.t-=dt;if(k.t<=0){k.src.hp=0;k.src.rock=false}return}k.v+=dt*20;k.y+=k.v*dt;
    if(!p.dead&&k.c===p.c&&k.y+1>p.r&&k.y<p.r+.5&&p.stun<=0){p.stun=2;const lost=Math.floor(p.gems/2);p.gems-=lost;p.pts-=lost;POP.hurt(i,2,'ko');sfx('bonk');POP.pop(lost?`-${lost}`:'BONK!',(i?HW:0)+GX+p.c*TS+TS/2,TOP+p.r*TS-p.cy,'#ff4d4d');k.done=true}
    const below=this.cell(p,k.c,Math.floor(k.y)+1);if(!below||below.hp>0){k.done=true;const x=this.cell(p,k.c,Math.floor(k.y));if(x&&x.hp<=0&&!(k.c===p.c&&Math.floor(k.y)===p.r)){x.hp=99;x.rock=true;x.gem=0}}});
   p.rocks=p.rocks.filter(k=>!k.done);
   const tg=p.r*TS-(H-TOP)*.35;p.cy+=(tg-p.cy)*Math.min(1,dt*6);p.hit=Math.max(0,p.hit-dt);
   if(p.dead)return;const I=inp(this,i,dt);
   if(p.stun>0){p.stun-=dt;return}
   if(p.fall>0){p.fall-=dt;if(p.fall<=0)p.r++;return}
   if(p.r<RH-1&&this.empty(p,p.c,p.r+1)){p.fall=.1;return}
   if(I.tu&&p.r<RH-1){if(this.hitCell(i,p,p.c,p.r+1))p.fall=.1}
   else if(I.tl||I.tr){const d=I.tr?1:-1;p.dir=d;if(p.r<0){p.c=POP.clamp(p.c+d,0,CW-1)}else if(this.hitCell(i,p,p.c+d,p.r))p.c=POP.clamp(p.c+d,0,CW-1)}});
  const R=this.R;if(this.t>DUR||R.every(p=>p.dead)){this.done=true;const a=R[0].pts*1e4+R[0].r*100+(R[0].dead?R[0].dt:99),b=R[1].pts*1e4+R[1].r*100+(R[1].dead?R[1].dt:99);this.result={winner:a===b?-1:a>b?0:1}}},

 drawMine(i){const p=this.R[i],T=POP.T,P=POP.P,x0=i?HW:0;
  g.save();g.beginPath();g.rect(x0,44,HW,H-44);g.clip();g.translate(x0,0);
  const gr=g.createLinearGradient(0,44,0,H);gr.addColorStop(0,'#ffd6a5');gr.addColorStop(1,'#cdb4db');g.fillStyle=gr;g.fillRect(0,44,HW,H);
  const oy=TOP-p.cy;   // screen y of row 0's top
  shp(rr(-10,oy-8,HW+20,10),'#6a994e',2);
  const r0=Math.max(0,Math.floor((44-oy)/TS)),r1=Math.min(RH-1,Math.ceil((H-oy)/TS));
  for(let r=r0;r<=r1;r++){   for(let c=0;c<CW;c++){const x=p.M[r][c],sx=GX+c*TS,sy=oy+r*TS;
    if(x.hp<=0){g.fillStyle='#3a2a1f';g.fillRect(sx,sy,TS,TS);continue}
    const col=COL[x.L][(r+c)%2];shp(rr(sx+1,sy+1,TS-2,TS-2,4),x.rock?'#adb5bd':col,1.5);
    if(x.rock){shp(ell(sx+TS/2,sy+TS/2,TS*.42,TS*.38,10),'#6c757d',2.5);const wob=p.rocks.find(k=>k.src===x&&k.t>0);if(wob)txt('!',sx+TS/2,sy+TS/2,26,'#ff4d4d','center',3)}
    /* Cunning: a sharp digger spots lava cracks more easily, and sees which tiles sit under a boulder */
    if(x.lava){const k=.45+.55*(POP.stat(i,'cun')-1)/4;g.globalAlpha=k;ln(sx+10,sy+12,sx+26,sy+30,2+k,'#ff7b00');ln(sx+26,sy+30,sx+40,sy+22,2+k,'#ff7b00');shp(ell(sx+TS/2,sy+TS/2,(6+Math.sin(T*4+c)*2)*(.7+k*.6),4,6),'rgba(255,123,0,.6)',0);g.globalAlpha=1}
    else if(x.hp>0&&POP.stat(i,'cun')>=4&&r>0&&p.M[r-1][c].rock&&p.M[r-1][c].hp>0)txt('!',sx+TS-10,sy+12,16,'#ffd23f','center',3);
    if(x.hp<HP[x.L]&&!x.rock){ln(sx+12,sy+8,sx+30,sy+40,1.5,'#111');if(x.hp<HP[x.L]-1)ln(sx+40,sy+10,sx+22,sy+34,1.5,'#111')}
    if(x.gem&&Math.abs(r-p.r)<=3){const gc=GEM[x.gem][0],b=Math.sin(T*5+r+c)*2;shp([[sx+TS/2,sy+14+b],[sx+TS/2+10,sy+TS/2],[sx+TS/2,sy+TS-14+b],[sx+TS/2-10,sy+TS/2]],gc,2)}
    else if(x.gem&&!x.lava)shp(ell(sx+TS/2,sy+TS/2,2,2,4),'rgba(255,255,255,.6)',0)}}
  p.rocks.forEach(k=>{if(k.t>0)return;const sx=GX+k.c*TS,sy=oy+k.y*TS;shp(ell(sx+TS/2,sy+TS/2,TS*.42,TS*.38,10),'#6c757d',2.5)});
  const px=GX+p.c*TS+TS/2,py=oy+(p.r+1+(p.fall>0?(.1-p.fall)/.1:0))*TS-2;
  if(!p.dead){drawChar(P[i].c,px,py,{s:.45,dir:p.dir,pose:p.hit>0?'pull':p.fall>0?'jump':'stand',mood:p.stun>0?'sad':this.cell(p,p.c,p.r+1)&&this.cell(p,p.c,p.r+1).lava?'scared':'grit'});
   if(p.hit>0)shp([[px+p.dir*16,py-30],[px+p.dir*30,py-10],[px+p.dir*20,py-6]],'#adb5bd',2)}
  txt(`depth ${Math.max(0,p.r+1)}m`,14,H-18,20,'#fff','left',3);
  g.restore()},

 draw(){this.drawMine(0);this.drawMine(1);ln(HW,44,HW,H,4);
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>txt(`gems: ${this.R[i].pts}`,i?W-20:20,112,26,POP.teams[i].col,i?'right':'left',4));
  shp(rr(W/2-30,94,60,36,10),'#fffdf5',3);txt(Math.max(0,DUR-this.t).toFixed(0),W/2,113,26,'#111','center',0)}
});
})();
