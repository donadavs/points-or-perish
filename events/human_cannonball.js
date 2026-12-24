/* Batch A8: Object Cannonball. Stop the bouncing power meter to fire yourself into a moving net. 3 shots each. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const GY=452,CANX=110,X0=190,XR=700,POLE=905,NW=62,NC=20,SHOTS=3,TL=50;
function bigtop(){g.fillStyle='#fff4e6';g.fillRect(0,44,W,H);
 for(let x=-40;x<W+40;x+=80){shp([[x,44],[x+40,44],[x+80,380],[x+40,380]],'#e03131',0)}
 shp([[0,44],[W,44],[W,70],[0,70]],'#ffd43b',3);for(let x=20;x<W;x+=60)shp([[x,70],[x+30,70],[x+15,92]],'#1c7ed6',2);
 shp(rr(-10,380,W+20,H),'#c49a6c',3);for(let k=0;k<40;k++)shp(ell((k*97)%W,400+(k*31)%130,3,2,6),'#a47148',0);
 shp(rr(POLE,90,22,GY-90,4),'#868e96',3);shp([[POLE-6,90],[POLE+11,62],[POLE+28,90]],'#ffd43b',3);
 txt('BIG TOP BLAST',480,124,30,'#fff','center',5)}
function cannon(a){g.save();g.translate(CANX,GY-46);g.rotate(-a);shp(rr(-30,-24,130,48,20),'#343a40',3);shp(rr(84,-28,24,56,6),'#495057',3);g.restore();
 shp(ell(CANX-6,GY-30,30,30,14),'#8d5a3b',3);shp(ell(CANX-6,GY-30,8,8,8),'#ffd43b',2)}
POP.event({
 id:'human_cannonball',turns:true,name:'Object Cannonball',where:'Big Top Blast',moves:0,act:'FIRE',
 help:['Fire: tap W or Space','Fire: tap ↑'],
 blurb:'Stop the bouncing power meter in the green to fire yourself out of a cannon. Land in the middle of the net for 3 points, on the edge for 1. Too short or too far is a crash! 3 shots each.',
 arena(){bigtop();cannon(.6);shp(rr(560,400,140,14,6),'#fff',3)},
 init(){this.t=0;this.k=0;this.pts=[0,0];this.miss=[0,0];this.hist=[[],[]];this.end=null;this.win=-1;this.A=[{},{}];this.next()},
 next(){POP.turn&&POP.turn(this.k%2,{label:`Shot ${Math.floor(this.k/2)+1} of ${SHOTS}`});this.ph='aim';this.pt=0;this.m=Math.random();this.dir=1;this.nx=POP.rnd(470,820);this.nv=this.k>=2?POP.rnd(-60,60):0;this.shot=null},
 who(){return this.k%2},
 ai(i,dt){const a=this.A[i];if(this.ph!=='aim'||this.who()!==i){a.k=null;return{}}
  if(a.k!==this.k){a.k=this.k;const lead=this.pts[i]-this.pts[1-i],e=lerp(.22,.04,SK())*(lead>2?1.3:lead<-2?.8:1);
   a.eo=POP.rnd(-1,1)*e*.7;a.delay=POP.rnd(.6,1.4);a.pm=null}
  a.tg=POP.clamp((this.nx+this.nv*1.1-X0)/XR+a.eo,.02,.98);const pm=a.pm;a.pm=this.m;if(this.pt<a.delay||pm==null)return{};
  return (pm-a.tg)*(this.m-a.tg)<=0?{tu:1}:{}},
 update(dt){this.t+=dt;this.pt+=dt;
  if(this.end!==null){this.end+=dt;if(this.end>2){this.done=true;this.result={winner:this.win}}return}
  this.nx=POP.clamp(this.nx+this.nv*dt,420,860);if(this.nx<=420||this.nx>=860)this.nv*=-1;
  const i=this.who(),I=[0,1].map(j=>inp(this,j,dt));
  if(this.ph==='aim'){const sp=(.9+this.k*.18)*POP.sb(i,'foc',-.18);/* Focus: the meter moves slower for you */this.m+=this.dir*sp*dt;if(this.m>1){this.m=2-this.m;this.dir=-1}if(this.m<0){this.m=-this.m;this.dir=1}
   if(I[i].tu||this.pt>6){this.ph='fly';this.pt=0;this.shot={p:this.m,lx:X0+this.m*XR};sfx('thud');POP.shake(.25)}}
  else if(this.ph==='fly'){if(this.pt>=1.1){const s=this.shot,d=s.lx-this.nx,last=Math.floor(this.k/2)===SHOTS-1;
    s.res=s.lx>=POLE-10?'over':Math.abs(d)<=NC*POP.sb(i,'foc',.2)?'center':Math.abs(d)<=NW?'edge':d<0?'short':'over';
    s.pts={center:3,edge:1}[s.res]||0;this.pts[i]+=s.pts;this.miss[i]+=Math.min(300,Math.abs(d));this.hist[i].push(s.pts);
    if(s.res==='short'||s.res==='over'){sfx('bonk');if(last)POP.die(i,'squash',Math.min(s.lx,POLE-20),GY,{s:.9,word:s.res==='short'?'SPLAT!':'BONK!'});else POP.hurt(i,1.2,'pain')}else sfx(s.res==='center'?'win':'pop');
    if(s.res==='over')s.lx=Math.min(s.lx,POLE-16);
    this.ph='res';this.pt=0}}
  else if(this.ph==='res'&&this.pt>1.2){this.k++;
   if(this.k>=SHOTS*2||this.t>TL){this.end=0;const sc=this.pts.map((p,j)=>p*1000-this.miss[j]);this.win=sc[0]>sc[1]?0:sc[1]>sc[0]?1:-1;this.tb=this.pts[0]===this.pts[1]&&this.win>=0;sfx('win')}else this.next()}},
 draw(){const P=POP.P,T=POP.T;bigtop();const i=this.who();
  const ny=GY-52;ln(this.nx-NW,ny,this.nx-NW+10,GY,4,'#495057');ln(this.nx+NW,ny,this.nx+NW-10,GY,4,'#495057');
  shp([[this.nx-NW,ny],[this.nx+NW,ny],[this.nx+NW-6,ny+16],[this.nx-NW+6,ny+16]],'#fff',3);
  shp(rr(this.nx-NC,ny-2,NC*2,10,4),'#ffd43b',2);for(let x=this.nx-NW+12;x<this.nx+NW;x+=14)ln(x,ny,x,ny+16,1.5,'#adb5bd');
  const ang=.55;cannon(ang);
  for(let j=0;j<2;j++){const c=P[j].c,dead=c.dead,mine=j===i;
   if(mine&&this.ph==='aim'){shp(rr(CANX-8,GY-118,16,30,6),null,0);continue}
   if(mine&&this.shot){const s=this.shot,k=this.ph==='fly'?Math.min(1,this.pt/1.1):1,sx=CANX+60,sy=GY-110;
    const x=lerp(sx,s.lx,k),y=lerp(sy,ny-4,k)-Math.sin(k*Math.PI)*260;
    if(this.ph==='fly'){g.save();g.translate(x,y);g.rotate(k*Math.PI*4);drawChar(c,0,30,{pose:'jump',mood:'scared',s:.8});g.restore();shp(ell(sx+20,sy+10,22+k*30,16,10),'rgba(173,181,189,.6)',0)}
    else{const r=this.shot.res,good=r==='center'||r==='edge';drawChar(c,x,good?ny+6:GY,{pose:good?'cheer':'splat',mood:good?'happy':'sad',s:.9});
     txt(r==='center'?'BULLSEYE! +3':r==='edge'?'EDGE +1':r==='short'?'TOO SHORT!':'TOO FAR!',x,ny-140,30,good?'#2f9e44':'#e03131','center',5)}
    continue}
   drawChar(c,290,GY,{dir:1,s:.85,pose:this.end!==null&&this.win===j?'cheer':'stand',mood:this.ph==='fly'?'surprised':'happy'})}
  if(this.ph==='aim'){const mx=30,my=180,mh=220;shp(rr(mx,my,30,mh,8),'#fff',3);
   const gr=g.createLinearGradient(0,my+mh,0,my);gr.addColorStop(0,'#69db7c');gr.addColorStop(.6,'#ffd43b');gr.addColorStop(1,'#e03131');g.fillStyle=gr;g.fillRect(mx+4,my+mh*(1-this.m),22,mh*this.m);
   const py=my+mh*(1-this.m);shp([[mx+34,py],[mx+50,py-8],[mx+50,py+8]],POP.teams[i].col,2);txt('POWER',mx+15,my-14,16);
   /* the green band on the meter is the net: stop the power there (the gold line is the middle) */
   {const pw=x=>my+mh*(1-POP.clamp((x-X0)/XR,0,1)),c=this.nx+this.nv*1.1,y0=pw(c+NW),y1=pw(c-NW),yc=pw(c);g.globalAlpha=.55;shp(rr(mx+3,y0,24,y1-y0,4),'#2f9e44',0);g.globalAlpha=1;shp(rr(mx-4,y0,38,y1-y0,5),null,3,true,'#2f9e44');ln(mx-4,yc,mx+34,yc,4,'#ffd43b');txt('NET',mx+72,yc,18,'#2f9e44','center',4)}
   txt(`${P[i].c.name}: FIRE!`,W/2,180,30,POP.teams[i].col,'center',5)}
  badge(0,12,56);badge(1,W-12,56,'right');
  for(let j=0;j<2;j++){const x0=j?W-200:20;txt(`${this.pts[j]} pts`,j?W-60:60,108,26,'#111');
   for(let k=0;k<SHOTS;k++){const v=this.hist[j][k];shp(ell(x0+(j?60:0)+k*26,140,10,10,10),v===undefined?'#fff':v===3?'#ffd43b':v===1?'#74c0fc':'#e03131',2.5)}}
  txt(`Shot ${Math.min(SHOTS,Math.floor(this.k/2)+1)} of ${SHOTS}`,W/2,146,20,'#fff','center',3);
  if(this.end!==null){txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,230,40,'#ffd23f','center',6);if(this.tb)txt('(tie-break: closest to the middle)',W/2,272,20,'#fff','center',3)}}
});
})();
