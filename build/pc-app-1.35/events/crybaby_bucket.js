/* Batch A1: Cry Me a Bucket. Mash to cry tears into your bucket; first to the FULL line wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const TL=25,PER=1.2;                         // time limit (s), fill % per tap
const BX=[400,560],CX=[270,690];             // bucket x, character x
function stage(){g.fillStyle='#2b2140';g.fillRect(0,44,W,H);
 for(let x=-20;x<W;x+=64)shp(rr(x,44,64,300),x%128?'#6a1b4d':'#7d2459',2);   // curtains
 shp([[0,44],[W,44],[W,84],[0,84]],'#9b2d6b',3);for(let x=30;x<W;x+=80)shp(ell(x,84,18,10,8),'#ffd23f',2);
 shp([[-10,452],[W+10,452],[W+10,H+10],[-10,H+10]],'#8d5a3b',3);for(let x=-40;x<W;x+=90)ln(x,452,x+50,H,1.5,'#6b4226');
 txt('THE SOB STAGE',W/2,120,30,'#ffd23f','center',5)}
function bucket(x,f,tilt){g.save();g.translate(x,452);
 shp(rr(-34,-60,68,60,4),'#a1887f',3);ln(-30,-60,-34,0);ln(30,-60,34,0);              // stool
 g.translate(0,-60);g.rotate(tilt||0);
 const bh=96,bw=86;
 shp([[-bw/2,-bh],[bw/2,-bh],[bw/2-10,0],[-bw/2+10,0]],'#ced4da',3);
 if(f>0){const fh=bh*Math.min(1,f),k=fh/bh;shp([[-bw/2+10-10*k+2,-fh],[bw/2-10+10*k-2,-fh],[bw/2-12,-2],[-bw/2+12,-2]],'#4cc9f0',0)}
 ln(-bw/2+3,-bh*.88,bw/2-3,-bh*.88,3,'#e63946');txt('FULL',0,-bh*.88-12,16,'#e63946');
 shp(ell(0,-bh,bw/2,8,14),null,3);
 g.restore()}
POP.event({
 id:'crybaby_bucket',name:'Cry Me a Bucket',where:'The Sob Stage',moves:0,act:'CRY',
 help:['Cry: mash W or Space','Cry: mash ↑'],
 blurb:'Mash the button to cry tears into your bucket. Keep a fast streak going for extra-big sobs. First bucket to the FULL line wins!',
 arena(){stage();bucket(BX[0],.3);bucket(BX[1],.5)},
 init(){this.t=0;this.f=[0,0];this.taps=[[],[]];this.drops=[];this.end=null;this.win=-1;this.A=[{p:0},{p:0}]},
 ai(i,dt){const a=this.A[i];if(a.p>0){a.p-=dt;return{}}
  if(Math.random()<.35*dt){a.p=POP.rnd(.25,.6);return{}}                       // sniffle pause
  const rate=lerp(4.5,8.5,SK())*POP.rnd(.9,1.1)*POP.band(Math.abs(this.f[i]-this.f[1-i])<.06?0:this.f[i]-this.f[1-i],.2);
  return Math.random()<rate*dt?{tu:1}:{}},
 update(dt){this.t+=dt;
  this.drops=this.drops.filter(d=>(d.t+=dt)<.45);
  if(this.end!==null){this.end+=dt;if(this.end>1.6){this.done=true;this.result={winner:this.win}}return}
  for(let i=0;i<2;i++){const n=inp(this,i,dt).tu||0;
   for(let k=0;k<n;k++){const q=this.taps[i];q.push(this.t);while(q.length&&this.t-q[0]>1.2)q.shift();
    const streak=q.length>=8;this.f[i]+=PER/100*.88*(streak?1.5:1)*POP.sb(i,'str',.15);/* Strength: bigger sobs */this.drops.push({i,t:0,big:streak});if(Math.random()<.4)sfx(streak?'splash':'tick')}}
  const full=[0,1].filter(i=>this.f[i]>=.88);
  if(full.length||this.t>=TL){this.win=full.length===1?full[0]:this.f[0]>this.f[1]?0:this.f[1]>this.f[0]?1:-1;this.end=0;sfx(this.win<0?'thud':'win')}},
 draw(){const P=POP.P,T=POP.T;stage();
  for(let i=0;i<2;i++){const lose=this.end!==null&&this.win===1-i,tip=lose?Math.min(1,this.end*2.2):0;
   const c=P[i].c,dir=i?-1:1,cx=CX[i],streak=this.taps[i].length>=8;
   g.save();g.globalAlpha=.18;shp([[cx-40,452],[cx+40,452],[cx+10,44],[cx-10,44]],'#fff6c2',0);g.restore();
   if(tip<1)bucket(BX[i],this.f[i],tip*-dir*1.2);
   drawChar(c,cx,452,{dir,pose:this.end!==null&&this.win===i?'cheer':'stand',mood:lose?'sad':this.end!==null&&this.win===i?'happy':'sad',talk:streak&&Math.sin(T*20)>0});
   if(tip>=1){const hy=452-(30+c.h)*(c.sz||1);g.save();g.translate(cx,hy+10);g.rotate(Math.PI);shp([[-43,-96],[43,-96],[33,0],[-33,0]],'#ced4da',3);g.restore();
    for(let k=0;k<4;k++){const yy=hy+10+((T*120+k*30)%90);shp(ell(cx-30+k*20,yy,4,6,6),'#4cc9f0',1.5)}}
   if(this.end===null&&this.f[i]>.02&&Math.sin(T*8+i)>0)txt(streak?'WAAAH!':'sob',cx+dir*40,452-(70+c.h)*(c.sz||1),streak?26:18,streak?'#4cc9f0':'#cde',  'center',streak?4:0)}
  for(const d of this.drops){const i=d.i,c=P[i].c,k=d.t/.45,x0=CX[i]+(i?-14:14),y0=452-(28+c.h*.7)*(c.sz||1),x1=BX[i]+POP.rnd(-8,8)*0,y1=452-60-96;
   const x=lerp(x0,x1,k),y=lerp(y0,y1,k)-Math.sin(k*Math.PI)*70;shp(ell(x,y,d.big?7:5,d.big?9:7,8),'#4cc9f0',2)}
  badge(0,12,56);badge(1,W-12,56,'right');
  const T0=POP.teams;bar(12,98,238,this.f[0]/.88,T0[0].col);bar(W-250,98,238,this.f[1]/.88,T0[1].col);
  txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,160,26,'#fff','center',4);
  [0,1].forEach(i=>{if(this.taps[i].length>=8)txt('STREAK x1.5',i?W-131:131,132,20,'#ffd23f','center',4)});
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} FILLS IT!`,W/2,220,40,'#ffd23f','center',6)}
});
})();
