/* Batch B2: Bake-Off Catch. Slide your bowl, catch ingredients, dodge bugs and rocks. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,clamp=POP.clamp,RIM=322,DUR=30;
const KIND={egg:1,flour:1,sugar:1,cherry:5,bug:-2,rock:-3};
const pickKind=()=>{const r=Math.random();return r<.2?'egg':r<.4?'flour':r<.58?'sugar':r<.64?'cherry':r<.8?'bug':'rock'};
function item(k,x,y,s=1){
 if(k==='egg')shp(ell(x,y,11*s,14*s,12),'#fffaf0',2.5);
 else if(k==='flour'){shp(rr(x-14*s,y-14*s,28*s,30*s,6),'#f1e3c6',2.5);txt('F',x,y+2,16*s,'#8d6e63')}
 else if(k==='sugar'){shp(rr(x-12*s,y-12*s,24*s,24*s,3),'#fff',2.5);ln(x-12*s,y,x+12*s,y,1.5,'#bbb')}
 else if(k==='cherry'){ln(x,y-10*s,x+8*s,y-22*s,2.5,'#2d6a4f');shp(ell(x,y,12*s,12*s,12),'#e63946',3,true,'#ffd23f');shp(ell(x-4*s,y-4*s,3*s,3*s,6),'#fff',0)}
 else if(k==='bug'){const T=POP.T;for(let j=-1;j<=1;j++){ln(x-12*s,y+j*6*s,x-20*s,y+j*8*s+Math.sin(T*20+j)*3,2);ln(x+12*s,y+j*6*s,x+20*s,y+j*8*s-Math.sin(T*20+j)*3,2)}shp(ell(x,y,13*s,10*s,10),'#2b2b2b',2);shp(ell(x-4*s,y-3*s,2.5*s,2.5*s,6),'#ff4d4d',0);shp(ell(x+4*s,y-3*s,2.5*s,2.5*s,6),'#ff4d4d',0)}
 else shp([[x-15*s,y+6*s],[x-10*s,y-10*s],[x+4*s,y-14*s],[x+15*s,y-2*s],[x+11*s,y+12*s],[x-6*s,y+13*s]],'#868e96',3)}
const bowl=(x,y,cr)=>{shp([[x-42,y],[x+42,y],[x+30,y+30],[x-30,y+30]],'#bde0fe',3);shp(rr(x-46,y-6,92,10,4),'#90caf9',3);
 for(let k=0;k<cr;k++)shp([[x-24+k*20,y+2],[x-18+k*20,y+14],[x-26+k*20,y+22]],null,2.5,false)};
const kitchen=()=>{g.fillStyle='#ffe8d6';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=48)ln(x,0,x,330,1,'#f5cdb4');
 shp(rr(-10,40,W+20,70),'#3d405b',3);txt('Kitchen Stadium',W/2,76,34,'#ffd23f','center',5);
 for(let k=0;k<4;k++){const x=90+k*260;shp(rr(x,140,140,90,6),'#e07a5f',3);ln(x+70,140,x+70,230,3);shp(ell(x+60,185,4,4,6),'#111',0);shp(ell(x+80,185,4,4,6),'#111',0)}
 shp(rr(-10,330,W+20,100),'#f2cc8f',3);POP.tiles('#fff','#e5e5e5')};

POP.event({
 id:'bake_the_cake',name:'Bake-Off Catch',where:'Kitchen Stadium',moves:1,act:null,
 help:['Slide the bowl: A and D','Slide the bowl: ← and →'],
 youUp:46,
 blurb:'Catch eggs, flour and sugar in your bowl. Golden cherries are worth 5. Bugs cost 2, and three rocks will smash your bowl, and you with it. Then the judge rolls the giant die for a bonus!',
 arena(){kitchen()},
 init(){this.t=0;this.sp=.6;this.ph='play';this.pt=0;this.F=[];
  this.R=[0,1].map(i=>({x:i?720:240,pts:0,rocks:0,dead:false,dir:1,ai:{rt:0,tx:null},die:0,flash:0}))},
 lo(i){return i?510:30},hi(i){return i?930:450},

 ai(i,dt){const r=this.R[i],A=r.ai;if(this.ph!=='play'||r.dead)return{};
  A.rt-=dt;if(A.rt<=0){const lead=r.pts-this.R[1-i].pts;A.rt=lerp(.45,.12,SK())*rnd(.8,1.25)/POP.band(lead,.2);
   const mine=this.F.filter(f=>f.side===i&&!f.gone&&f.y<RIM);mine.forEach(f=>{if(f.ign==null)f.ign=Math.random()<lerp(.35,.04,SK())});
   const tt=f=>(RIM-f.y)/Math.max(60,f.vy),ok=f=>Math.abs(f.x-r.x)/420<=tt(f)+.05;
   let good=mine.filter(f=>(KIND[f.k]>0||f.ign)&&ok(f));
   if(good.length&&Math.random()<lerp(.3,.05,SK()))A.tx=good[Math.floor(Math.random()*good.length)].x;
   else if(good.length){good.sort((a,b)=>(KIND[b.k]>0?KIND[b.k]:.5)/(tt(b)+.3)-(KIND[a.k]>0?KIND[a.k]:.5)/(tt(a)+.3));A.tx=good[0].x}
   else A.tx=null;
   const bad=mine.filter(f=>KIND[f.k]<0&&!f.ign&&tt(f)<.7);let x=A.tx??r.x;
   for(const b of bad)if(Math.abs(b.x-x)<56){let nx=b.x+(b.x<x?90:-90);if(nx<this.lo(i)+46||nx>this.hi(i)-46)nx=b.x+(b.x<x?-90:90);x=nx}
   A.tx=clamp(x,this.lo(i)+46,this.hi(i)-46)}
  if(A.tx==null)return{};return{l:A.tx<r.x-10,r:A.tx>r.x+10}},

 update(dt){this.t+=dt;this.pt+=dt;
  if(this.ph==='play'){
   this.sp-=dt;if(this.sp<=0&&this.t<DUR-1){this.sp=Math.max(.38,.8-this.t*.014)*rnd(.75,1.25);const k=pickKind(),u=Math.random(),vy=rnd(140,200)+this.t*3;
    [0,1].forEach(s=>this.F.push({side:s,k,x:this.lo(s)+30+u*(this.hi(s)-this.lo(s)-60),y:60,vy,gone:0,ign:null}))}
   this.F.forEach(f=>{if(f.gone){f.gone+=dt;return}const y0=f.y;f.vy+=240*dt;f.y+=f.vy*dt;const r=this.R[f.side];
    if(!r.dead&&y0<RIM&&f.y>=RIM&&Math.abs(f.x-r.x)<(KIND[f.k]>0?42*POP.sb(f.side,'foc',.22):42)){f.gone=.01;f.caught=1;this.catch(f.side,f)}
    else if(f.y>470){f.gone=.01}});
   this.F=this.F.filter(f=>f.gone<.5);
   this.R.forEach((r,i)=>{r.flash=Math.max(0,r.flash-dt);if(r.dead)return;const I=inp(this,i,dt),v=(I.r?1:0)-(I.l?1:0);if(v)r.dir=v;r.x=clamp(r.x+v*420*POP.sb(i,'spd',.2)*dt,this.lo(i)+46,this.hi(i)-46)});
   if(this.R.some(r=>r.dead)&&this.pt>1.5){this.finish()}
   else if(this.t>=DUR){this.ph='judge';this.pt=0;this.R.forEach(r=>r.die=1+Math.floor(Math.random()*3));sfx('tick')}}
  else if(this.ph==='judge'){if(this.pt>2.6)this.finish()}},
 catch(i,f){const r=this.R[i],v=KIND[f.k];
  if(f.k==='rock'){r.rocks++;sfx('bonk');POP.shake(.15);r.flash=.4;POP.hurt(i,.6);
   if(r.rocks>=3){r.dead=true;this.pt=0;POP.die(i,'squash',r.x,480,{word:'Smash!'})}else pop('Crack!',r.x,RIM-50,'#868e96')}
  else{r.pts=Math.max(0,r.pts+v);sfx(v>0?'pop':'bonk');if(v<0)r.flash=.4;pop(v>0?'+'+v:''+v,r.x,RIM-50,v>=5?'#ffd23f':v>0?'#06d6a0':'#ff4d4d')}},
 final(i){const r=this.R[i];return r.dead?-1:r.pts+r.die},
 finish(){if(this.done)return;this.done=true;const a=this.final(0),b=this.final(1),ra=this.R[0].pts,rb=this.R[1].pts;
  this.result={winner:a!==b?(a>b?0:1):ra!==rb?(ra>rb?0:1):-1}},

 draw(){const P=POP.P,T=POP.T;kitchen();
  shp(rr(W/2-14,110,28,330,6),'#81b29a',3);txt('vs',W/2,280,22,'#fff','center',4);
  this.F.forEach(f=>{if(f.gone&&f.caught)return;g.globalAlpha=f.gone?Math.max(0,1-f.gone*2):1;item(f.k,f.x,f.y);g.globalAlpha=1});
  this.R.forEach((r,i)=>{const c=P[i].c;
   if(r.dead){drawChar(c,r.x,480);bowl(r.x,452,3);return}
   ln(r.x,RIM+28,r.x,476,6,'#8d6e63');shp(rr(r.x-22,470,44,10,4),'#8d6e63',2.5);
   drawChar(c,r.x,480,{pose:'cheer',mood:r.flash>0?'angry':r.rocks>1?'scared':'happy',dir:r.dir});
   bowl(r.x,RIM,r.rocks);const n=Math.min(r.pts,12);for(let k=0;k<n;k++)shp(ell(r.x-28+(k%6)*11,RIM-4-Math.floor(k/6)*7,6,5,8),['#fffaf0','#f1e3c6','#fff'][k%3],1.5)});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const r=this.R[i],x=i?W-24:24,al=i?'right':'left';txt(`${r.pts} points`,x,108,28,POP.teams[i].col,al,4);txt('rocks '+'●'.repeat(r.rocks)+'○'.repeat(Math.max(0,3-r.rocks)),x,138,20,'#495057',al)});
  if(this.ph==='play')txt(`${Math.max(0,Math.ceil(DUR-this.t))}s`,W/2,72,28,'#111','center');
  else if(this.ph==='judge'){POP.host(W/2,180,.8,true);
   this.R.forEach((r,i)=>{if(r.dead)return;const x=i?720:240,spin=this.pt<1.2,n=spin?1+Math.floor(T*14+i)%3:r.die,y=230;
    shp(rr(x-40,y-40,80,80,14),'#fff',4);txt(''+n,x,y+2,48,'#111');if(!spin)txt(`${r.pts} + ${r.die} = ${r.pts+r.die}`,x,y+70,26,'#111','center')});
   if(this.pt>1.2)txt('Judge\'s bonus!',W/2,300,26,'#e07a5f','center')}}
});
})();
