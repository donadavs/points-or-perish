/* Batch B1: Muddy Cliff Dive. Two dives off Splat Point; steer into the mud, not the rocks. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,cloud,drawChar,inp,kill,sfx,badge,SK,lerp,sky,pop}=POP;
const GY=2200,rnd=POP.rnd,clamp=POP.clamp;
const rocks=(y,skip,x0=0,x1=W)=>{for(let x=x0+20;x<x1;x+=56){if(skip(x))continue;const r=(Math.sin(x*7.3)+1)*5;shp(ell(x,y+4,20+r,12+r*.5,9),r>6?'#8f8f8f':'#a5a5a5',2.5)}};

POP.event({
 id:'mud_dive',turns:true,name:'Muddy Cliff Dive',where:'Splat Point',moves:1,act:null,
 help:['Steer: A and D','Steer: ← and →'],
 blurb:'Leap off Splat Point and steer while you fall. The big mud puddle is worth 3, a small one is worth 1, and a bullseye adds 1 more. Miss the mud and you hit the rocks. Two dives each!',
 arena(){sky('#7ec8f2','#ffe9c2');cloud(600,90);cloud(820,150,.7);
  shp([[-10,60],[150,70],[190,200],[170,330],[230,440],[-10,440]],'#8d7b68',3);ln(40,140,120,170,2,'#6d5c4b');ln(60,280,150,300,2,'#6d5c4b');
  shp([[1000,300],[700,330],[600,380],[1000,380]],'#3aa0d8',3);shp(rr(-10,430,W+20,130),'#f1d39a',3);
  shp(ell(560,452,150,20,18),'#6b4a2b',3);shp(ell(840,462,55,12,12),'#6b4a2b',3);rocks(446,x=>Math.abs(x-560)<170||Math.abs(x-840)<75,250)},

 init(){this.t=0;this.dive=0;this.score=[0,0];this.off=[0,0];this.cy=-230;
  this.D=[0,1].map(i=>({x:0,y:0,vx:0,vy:0,dead:false,land:null,ai:{}}));this.slot=0;this.start()},
 start(){this.ph='ready';this.pt=0;this.who=this.slot%2;this.dive=this.slot>>1;const mv=this.dive===1;this.cy=-230;
  POP.turn&&POP.turn(this.who,{label:`Dive ${this.dive+1} of 2`});
  if(this.slot%2===0||!this.pud){this.pud=[{w:170,pts:3,bx:rnd(260,700),mv,ph:Math.random()*6}];
  for(let k=0;k<2;k++)for(let n=0;n<60;n++){const x=rnd(60,900);if(this.pud.every(p=>Math.abs(p.bx-x)>p.w/2+60+(p.mv?150:0))){this.pud.push({w:84,pts:1,bx:x});break}}}
  this.gulls=Array.from({length:4+this.dive},(_,k)=>({y:500+k*(GY-900)/(3+this.dive)+rnd(-60,60),x:rnd(0,W),d:Math.random()<.5?-1:1,sp:rnd(110,200),hit:[0,0]}));
  this.D.forEach((d,i)=>{if(d.dead)return;Object.assign(d,{x:i===this.who?480:i?600:330,y:0,vx:0,vy:0,land:null,ai:{}})})},
 px(p){return p.mv?p.bx+Math.sin(this.t*1.1+p.ph)*150:p.bx},
 sy(wy){return 44+(wy-this.cy)},

 ai(i,dt){const d=this.D[i],A=d.ai;if(this.ph!=='fall'||d.land||d.dead||i!==this.who)return{};
  if(A.err==null){const lead=this.score[i]-this.score[1-i];A.err=(Math.random()*2-1)*lerp(60,8,SK())/POP.band(lead,.3);A.del=lerp(.5,.1,SK())*rnd(.7,1.3);A.rt=A.del}
  A.rt-=dt;if(A.rt<=0){A.rt=A.del;A.tx=this.px(this.pud[0])+A.err}
  if(A.tx==null)return{};
  const left=(GY-d.y)/Math.max(250,d.vy),want=clamp((A.tx-d.x)/Math.max(.35,left*.7),-320,320);
  return{l:d.vx>want+25,r:d.vx<want-25}},

 update(dt){this.t+=dt;this.pt+=dt;
  const act=[this.D[this.who]].filter(d=>!d.dead&&!d.land);
  if(act.length){const my=act.reduce((s,d)=>s+d.y,0)/act.length;this.cy+=(clamp(my-200,-230,GY-410)-this.cy)*Math.min(1,dt*8)}
  if(this.ph==='ready'){if(this.pt>1.8){this.ph='fall';this.pt=0;sfx('jump');this.D[this.who].vy=-330}}
  else if(this.ph==='fall'){
   this.gulls.forEach(q=>{q.x+=q.d*q.sp*dt;if(q.x<-60)q.x=W+60;if(q.x>W+60)q.x=-60});
   this.D.forEach((d,i)=>{const I=inp(this,i,dt);if(d.dead||d.land||i!==this.who)return;
    d.vx+=((I.r?1:0)-(I.l?1:0))*1100*POP.sb(i,'foc',.12)*dt;d.vx*=1-2*dt;d.vx=clamp(d.vx,-320,320);d.vy=Math.min(520,d.vy+900*dt);
    d.x=clamp(d.x+d.vx*dt,24,W-24);d.y+=d.vy*dt;
    this.gulls.forEach(q=>{if(!q.hit[i]&&Math.abs(q.x-d.x)<48&&Math.abs(q.y-(d.y-40))<42){q.hit[i]=1;d.vx=q.d*360*POP.sb(i,'foc',-.35);sfx('bonk');/* Focus: a gull bump knocks you off course less */POP.hurt(i,.6);pop('Squawk!',d.x,this.sy(d.y)-70,'#ffd23f')}});
    if(d.y>=GY){d.y=GY;this.land(i)}});
   {const d=this.D[this.who];if(d.dead||d.land){this.ph='land';this.pt=0}}}
  else if(this.ph==='land'&&this.pt>1.8){if(this.slot%2===1&&this.D.some(d=>d.dead))return this.finish();
   do{this.slot++}while(this.slot<4&&this.D[this.slot%2].dead);if(this.slot>=4)return this.finish();this.start()}
  if(this.t>90)this.finish()},
 land(i){const d=this.D[i];let best=null;
  for(const p of this.pud){const dx=Math.abs(d.x-this.px(p));if(dx<p.w/2-4&&(!best||p.pts>best.p.pts))best={p,dx}}
  const y=this.sy(GY)-90;
  if(best){const b=best.dx<18*POP.sb(i,'foc',.4)?1:0,/* Focus: a bigger bullseye */pts=best.p.pts+b;d.land={pts};this.score[i]+=pts;this.off[i]+=best.dx;sfx('splash');pop(b?'Bullseye! +'+pts:'+'+pts,d.x,y,b?'#ffd23f':'#8d5a2b')}
  else{d.land={pts:0};d.dead=true;POP.shake(.4);POP.die(i,'squash',d.x,this.sy(GY)+4,{word:'Splat!',dir:d.vx<0?-1:1})}},
 finish(){if(this.done)return;this.done=true;const sc=i=>(this.D[i].dead?-100:0)+this.score[i]-this.off[i]/1000,a=sc(0),b=sc(1);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const T=POP.T,P=POP.P,cy=this.cy,sy=wy=>this.sy(wy),gy=sy(GY);
  const k=clamp((cy+230)/(GY-180),0,1),gr=g.createLinearGradient(0,44,0,H);gr.addColorStop(0,`hsl(200,75%,${72-k*8}%)`);gr.addColorStop(1,`hsl(${200-k*160},70%,${80+k*6}%)`);g.fillStyle=gr;g.fillRect(0,44,W,H);
  for(let n=0;n<7;n++){const wy=n*360-100,y=44+((wy-cy*.6)%2600+2600)%2600-200;cloud(120+((n*397)%720),y,.6+(n%3)*.25)}
  // cliff and diving plank
  const cp=[];for(let wy=-400;wy<=GY;wy+=120)cp.push([60+Math.sin(wy*.013)*30+(wy>GY-500?(wy-GY+500)*.25:0),sy(wy)]);
  shp([[-20,sy(-400)],...cp,[-20,gy+10]],'#8d7b68',3);
  for(let wy=0;wy<GY;wy+=260){const y=sy(wy);if(y>0&&y<H)ln(10,y+40,60,y+60,2,'#6d5c4b')}
  const ply=sy(0);if(ply>20&&ply<H+20){shp(rr(-10,ply,650,16,4),'#c9a66b',3);ln(630,ply+16,630,ply+60,4,'#8d6e63');shp(rr(40,ply-70,170,40,6),'#fffdf5',3);txt('Splat Point',125,ply-49,22)}
  // beach
  if(gy<H+40){shp([[1000,gy-120],[640,gy-100],[520,gy-8],[1000,gy-8]],'#3aa0d8',3);shp(rr(-10,gy-6,W+20,H-gy+20),'#f1d39a',3);
   this.pud.forEach(p=>{const x=this.px(p);shp(ell(x,gy+10,p.w/2,p.pts>1?20:13,18),'#6b4a2b',3);shp(ell(x,gy+10,16,6,10),'#8a6239',1.5);txt(p.pts>1?'3':'1',x,gy+34,18,'#fff','center',3)});
   rocks(gy+4,x=>this.pud.some(p=>Math.abs(x-this.px(p))<p.w/2+18))}
  else{// beach radar strip
   shp(rr(8,H-40,W-16,30,10),'#f1d39a',2.5);this.pud.forEach(p=>shp(ell(this.px(p),H-25,p.w/2,9,14),'#6b4a2b',2));
   txt(`Beach ${Math.round((GY-Math.max(...this.D.map(d=>d.y)))/20)}m ▼`,20,H-56,20,'#111','left')}
  // gulls
  this.gulls.forEach(q=>{const x=q.x,y=sy(q.y);if(y<30||y>H+30)return;const f=Math.sin(T*14+q.x)*12;
   shp(ell(x,y,22,11,10),'#fff',2.5);shp([[x-4,y-4],[x-22*q.d,y-16-f],[x+8,y-4]],'#e9ecef',2);shp([[x+20*q.d,y-3],[x+32*q.d,y],[x+20*q.d,y+3]],'#ffb703',1.5);shp(ell(x+12*q.d,y-4,2,2,6),'#111',0)});
  // divers
  this.D.forEach((d,i)=>{const c=P[i].c,x=d.x,y=sy(d.y);if(y<-60||y>H+120)return;
   if(d.dead){drawChar(c,x,gy+4);return}
   if(d.land){drawChar(c,x,gy+22,{pose:'cheer',mood:d.land.pts>2?'happy':'surprised'});shp(ell(x,gy+16,46,13,14),'#6b4a2b',3);return}
   const fall=this.ph==='fall';drawChar(c,x,y,{pose:fall?'jump':'stand',mood:fall?(gy-y<200&&!this.pud.some(p=>Math.abs(x-this.px(p))<p.w/2)?'scared':'surprised'):'grit',dir:d.vx<-20?-1:1,s:.9});
   if(fall&&gy>H)ln(x,H-44,x,H-34,3,POP.teams[i].col)});
  if(this.ph==='ready'){const n=Math.ceil(1.8-this.pt);txt(n>0?`${n}...`:'Jump!',W/2,190,64,'#ffd23f','center',6)}
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>txt(`${this.score[i]} points`,i?W-24:24,108,26,POP.teams[i].col,i?'right':'left',4));
  txt(`Dive ${this.dive+1} of 2`,W/2,72,24,'#111')}
});
})();
