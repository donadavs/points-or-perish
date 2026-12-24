/* Batch B8: Count the Stampede. Tap once per duck. Pigeons and toasters are decoys. Closest count wins the round. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,ROUNDS=3,STREAM=5.4,GRACE=1,LY=[330,372,414];
const gauss=()=>{let s=0;for(let k=0;k<6;k++)s+=Math.random();return (s-3)/Math.sqrt(.5)};
function critter(k,x,y,T,s=1){const b=Math.sin(T*16+x)*3;
 if(k==='duck'){shp(ell(x,y-18+b,22*s,15*s,12),'#ffd23f',2.5);shp(ell(x-16*s,y-34+b,11*s,11*s,10),'#ffd23f',2.5);shp([[x-26*s,y-35+b],[x-36*s,y-31+b],[x-26*s,y-29+b]],'#f77f00',2);shp(ell(x-18*s,y-37+b,2,2,6),'#111',0);ln(x-4,y-4,x-6,y+2+b,2,'#f77f00');ln(x+6,y-4,x+8,y+2-b,2,'#f77f00')}
 else if(k==='pigeon'){shp(ell(x,y-18+b,22*s,14*s,12),'#adb5bd',2.5);shp(ell(x-16*s,y-32+b,10*s,10*s,10),'#6c757d',2.5);shp([[x-25*s,y-33+b],[x-32*s,y-31+b],[x-25*s,y-29+b]],'#e9c46a',2);shp(ell(x-18*s,y-35+b,2,2,6),'#e63946',0);ln(x-4,y-4,x-6,y+2+b,2,'#e76f51');ln(x+6,y-4,x+8,y+2-b,2,'#e76f51')}
 else{shp(rr(x-24*s,y-40+b,48*s,34*s,9),'#cfd8dc',2.5);shp(rr(x-14*s,y-38+b,10*s,4,1),'#333',1.5);shp(rr(x+4*s,y-38+b,10*s,4,1),'#333',1.5);ln(x-10,y-6,x-14,y+2+b,2);ln(x+10,y-6,x+14,y+2-b,2)}}
const road=()=>{POP.sky('#a2d2ff','#e0f2fe');cloud(180,100);cloud(760,80,.8);hills(270,20,'#95d5b2',4);
 shp(rr(-10,300,W+20,140),'#6c757d',3);for(let x=0;x<W;x+=90)shp(rr(x,368,50,8,2),'#fff',0);shp(rr(-10,440,W+20,120),'#95d5b2',3);
 shp(rr(W/2-70,200,140,50,8),'#ffd23f',3);txt('Duck',W/2,214,20);txt('Crossing',W/2,236,18);ln(W/2,250,W/2,300,4)};

POP.event({
 id:'count_critters',name:'Count the Stampede',where:'Duck Crossing',moves:0,act:'Count',
 help:['Count: tap W or Space','Count: tap ↑'],
 blurb:'Ducks, pigeons and toasters stampede across the road. Tap once for every duck, and only ducks! Your count stays secret until the end of the round. Closest count wins, and an exact count earns a gold star. Lose the match and the last toaster runs you over.',
 arena(){road()},
 init(){this.t=0;this.round=0;this.pts=[0,0];this.stars=[0,0];this.newRound()},
 newRound(){this.round++;this.ph='stream';this.pt=0;this.cnt=[0,0];this.tap=[0,0];this.rw=null;this.A=[{},{}];
  const nd=Math.floor(rnd(8,12))+this.round*2,nx=4+this.round*4,sp=1+this.round*.18,C=[];
  for(let k=0;k<nd+nx;k++){const kind=k<nd?'duck':Math.random()<.55?'pigeon':'toaster';C.push({k:kind,t0:rnd(0,STREAM-1.2),v:rnd(220,320)*sp,ln:Math.floor(Math.random()*3)})}
  if(this.round>1)for(let k=0;k<this.round;k++){const t0=rnd(1,STREAM-2);for(let j=0;j<3;j++)C.push({k:j===1?'duck':'pigeon',t0:t0+j*.12,v:260*sp,ln:j})}
  this.C=C;this.ducks=C.filter(c=>c.k==='duck').length},
 cx(c){return W+50-(this.pt-c.t0)*c.v},

 ai(i,dt){if(this.ph!=='stream'&&this.ph!=='grace')return{};const A=this.A[i];
  if(A.goal==null){const lead=this.pts[i]-this.pts[1-i];A.goal=Math.max(0,this.ducks+Math.round(gauss()*lerp(4,.5,SK())*POP.sb(i,'foc',-.4)/POP.band(lead,.2)));A.cd=0}
  A.cd-=dt;if(A.cd>0)return{};
  const seen=this.ph==='grace'?A.goal:this.C.filter(c=>c.k==='duck'&&this.ph==='stream'&&this.cx(c)<W/2).length;
  if(this.cnt[i]<Math.min(seen,A.goal)||(this.ph==='grace'&&this.cnt[i]<A.goal)){A.cd=rnd(.1,.18);return{tu:1}}return{}},

 update(dt){this.t+=dt;this.pt+=dt;
  if(this.ph==='stream'||this.ph==='grace'){[0,1].forEach(i=>{const I=inp(this,i,dt);if(I.tu){this.cnt[i]+=I.tu;this.tap[i]=.12;sfx('click')}this.tap[i]=Math.max(0,this.tap[i]-dt)});
   if(this.ph==='stream'&&this.C.every(c=>this.cx(c)<-60)){this.ph='grace';this.gt=0}
   if(this.ph==='grace'){this.gt+=dt;if(this.gt>GRACE){this.ph='reveal';this.pt=0;this.score()}}}
  else if(this.ph==="reveal"&&this.pt>2.3){
   if(this.round<ROUNDS)this.newRound();else{this.ph='final';this.pt=0;this.loser=this.pts[0]===this.pts[1]?(this.rw==null?-1:1-this.rw):this.pts[0]<this.pts[1]?0:1}}
  else if(this.ph==='final'){if(this.loser>=0&&this.pt>.9&&!POP.P[this.loser].c.dead)POP.die(this.loser,'squash',this.loser?720:240,505,{dir:this.loser?-1:1,word:'Run over!'});if(this.pt>2)this.finish()}},
 score(){const d=this.cnt.map(c=>Math.abs(c-this.ducks));sfx('win');
  if(d[0]!==d[1]){const w=d[0]<d[1]?0:1;this.rw=w;this.pts[w]++}else this.rw=null;
  d.forEach((v,i)=>{if(v===0){this.pts[i]++;this.stars[i]++}})},
 finish(){if(this.done)return;this.done=true;const L=this.loser;this.result={winner:L<0?-1:1-L}},

 draw(){const P=POP.P,T=POP.T;road();
  if(this.ph==='stream'||this.ph==='grace'){const vis=this.C.filter(c=>{const x=this.cx(c);return x>-60&&x<W+60}).sort((a,b)=>a.ln-b.ln);vis.forEach(c=>critter(c.k,this.cx(c),LY[c.ln],T));
   /* Focus: a focused counter's eye catches every duck (a faint ring in their colour; brighter the more focused) */
   [0,1].forEach(i=>{const f=(POP.stat(i,'foc')-1)/4;if(POP.P[i].ctrl==='cpu'||f<=0)return;g.globalAlpha=.25+.6*f;vis.forEach(c=>{if(c.k==='duck')shp(ell(this.cx(c)-8,LY[c.ln]-24,34,28,14),null,2+f*2,true,POP.teams[i].col)});g.globalAlpha=1})}
  if(this.ph==='final'&&this.loser>=0){critter('toaster',Math.max(-100,W+60-this.pt*700),470,T,1.6)}
  [0,1].forEach(i=>{const c=P[i].c,x=i?720:240;
   if(c.dead){drawChar(c,x,505);return}
   const rv=this.ph==='reveal';drawChar(c,x,505,{pose:rv&&this.rw===i?'cheer':'stand',mood:this.ph==='final'&&this.loser===i?'scared':rv&&this.rw!=null&&this.rw!==i?'sad':'grit',dir:i?-1:1});
   const hx=x+(i?-50:50),hy=470;shp(rr(hx-16,hy-22,32,40,8),'#adb5bd',2.5);shp(ell(hx,hy-22-(this.tap[i]>0?0:6),8,6,8),'#e63946',2);
   const sh=this.ph==='reveal'||this.ph==='final'?''+this.cnt[i]:'???';const bx=x+(i?-150:150);shp(rr(bx-55,458,110,44,10),'#fff',3);txt(sh,bx,481,30,POP.teams[i].col)});
  if(this.ph==='reveal'||this.ph==='final'){shp(rr(W/2-120,120,240,90,14),'#fffdf5',3);critter('duck',W/2-60,186,0,1.2);txt(`= ${this.ducks}`,W/2+30,165,48);
   if(this.ph==='reveal'){txt(this.rw==null?'Tie round!':`${P[this.rw].c.name} wins the round!`,W/2,240,28,'#111','center');[0,1].forEach(i=>{if(this.cnt[i]===this.ducks)txt('★ Exact!',i?570:390,430,26,'#ffd23f','center',4)})}}
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>txt(`${this.pts[i]} points`,i?W-24:24,106,26,POP.teams[i].col,i?'right':'left',4));
  txt(`Round ${Math.min(this.round,ROUNDS)} of ${ROUNDS}`,W/2,72,24,'#111')}
});
})();
