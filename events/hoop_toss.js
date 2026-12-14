/* Batch C4: Hoop Panic. Each player has a drifting hoop. Hold to charge, release to shoot (fixed angle). Hit the pigeon and it gets its revenge. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,cloud}=POP;
const GY=460,RY=GY-80,HY=220,ANG=62*Math.PI/180,GR=900,RIM=27,DUR=30,HALF=[[40,440],[520,920]],SPD=250;
const vel=p=>600+p*260;
function bg(top){const gr=g.createLinearGradient(0,top,0,GY);gr.addColorStop(0,'#ff9f68');gr.addColorStop(1,'#ffd6a5');g.fillStyle=gr;g.fillRect(0,top,W,H);
 cloud(200,top+60,.7);cloud(700,top+40,.9);
 [[0,300,90],[100,250,70],[180,330,120],[320,280,80],[420,350,60],[500,270,100],[620,310,70],[700,240,90],[800,320,80],[880,280,90]].forEach(([x,y,w])=>{shp(rr(x,top+y-44,w,GY-y+44,0),'#6c567b',2);for(let k=0;k<4;k++)shp(rr(x+10+(k%2)*w*.45,top+y-30+Math.floor(k/2)*40,14,18,0),'#ffd23f',1.5)});
 shp(rr(-10,GY-6,W+20,H-GY+16),'#8d99ae',3);ln(-10,GY+30,W+10,GY+30,2,'#6c7689');ln(W/2,GY-6,W/2,H,4,'#fff');txt('ROOFTOP COURT',W/2,GY+50,22,'#fff','center',4)}
function hoop(x,col,o=1){ln(x+30*o,HY-70,x+30*o,GY,6,'#555');shp(rr(x+(o>0?-6:-48),HY-70,54,56,4),'#fff',3);shp(rr(x-11,HY-48,22,20,0),null,2,true,col);
 shp(ell(x,HY,RIM,6,12),null,4,true,'#ff6b00');for(let k=-2;k<=2;k++)ln(x+k*10,HY+4,x+k*6,HY+34,1.5,'#fff')}
function ball(x,y){shp(ell(x,y,12,12,12),'#ff8c42',2.5);ln(x-12,y,x+12,y,1.5);ln(x,y-12,x,y+12,1.5)}
function pigeon(x,y,dir){g.save();g.translate(x,y);g.scale(dir,1);shp(ell(0,0,20,12,12),'#9aa5b1',2.5);shp(ell(16,-8,9,8,10),'#9aa5b1',2.5);shp([[24,-9],[32,-6],[24,-4]],'#ffb703',2);shp(ell(18,-10,2,2,6),'#111',0);
 const f=Math.sin(POP.T*20)*12;shp([[-6,-4],[-14,-20-f],[6,-6]],'#7d8a96',2);g.restore()}

POP.event({
 id:'hoop_toss',name:'Hoop Panic',where:'Rooftop Court',moves:1,act:'SHOOT',
 help:['A/D move, hold W or Space to charge, let go to shoot','←/→ move, hold ↑ to charge, let go to shoot'],
 blurb:'Basketball on a rooftop, and your hoop will not stay still. Hold to power up, let go to shoot. Swishes score extra, and do not hit the pigeon. Most points in 30 seconds wins!',
 arena(){bg(0);hoop(240,'#f25f5c',-1);hoop(720,'#2f80ed')},

 init(){this.t=0;this.end=-1;this.poop=[];this.pig=null;this.pigT=POP.rnd(4,6);
  this.H=[240,720].map((x,i)=>({x,v:(i?-1:1)*30}));
  this.C=[0,1].map(i=>({x:i?860:100,mv:0,charge:false,pw:0,pt:0,b:null,cd:.5,sc:0,stun:0,goo:0,A:{wait:POP.rnd(.3,1),tp:null,spot:null,dodge:null}}))},

 sim(i,x,p,ld=0){const h=this.H[i],d=Math.sign(h.x-x)||1;let bx=x,by=RY,vx=Math.cos(ANG)*vel(p)*d,vy=-Math.sin(ANG)*vel(p),dt=1/60;
  for(let k=0;k<200;k++){const py=by;bx+=vx*dt;vy+=GR*dt;by+=vy*dt;if(vy>0&&py<HY&&by>=HY)return bx-h.x-h.v*k*dt*ld;if(by>GY)break}return 999},

 ai(i,dt){const c=this.C[i],A=c.A,sk=SK(),h=this.H[i],[a,b]=HALF[i],r={};
  const pp=this.poop.find(q=>q.to===i&&Math.abs(q.x-c.x)<60);
  if(pp&&!c.charge){if(A.dodge!==pp){A.dodge=pp;pp.ok=Math.random()<lerp(.3,.9,sk)}if(pp.ok){const s=c.x<pp.x?-1:1;r.l=s<0||c.x>b-30;r.r=s>0&&c.x<b-30;if(c.x<a+30)r.r=true;return r}}
  if(c.charge){if(c.pw>=A.tp||c.pt>2.7)return{};return{u:true}}
  if(A.spot==null||Math.random()<dt*.3){const D=POP.rnd(220,320),s=h.x-D>a+20&&(h.x+D>b-20||Math.random()<.5)?-1:1;A.spot=POP.clamp(h.x+s*D,a+20,b-20)}
  if(Math.abs(c.x-A.spot)>14){r.l=A.spot<c.x;r.r=A.spot>c.x;return r}
  A.wait-=dt;if(A.wait>0||c.b||c.cd>0)return r;
  let best=0,bd=1e9;for(let p=0;p<=1;p+=.01){const d=Math.abs(this.sim(i,c.x,p,lerp(-.5,1,sk)));if(d<bd){bd=d;best=p}}
  const lead=c.sc-this.C[1-i].sc,err=lerp(.26,.02,sk)*POP.band(-lead,.3);
  A.tp=POP.clamp(best+POP.rnd(-err,err)*.6,.02,.99);A.wait=lerp(.9,.2,sk)*POP.rnd(.7,1.4)*POP.band(lead,.3);r.u=true;return r},

 update(dt){this.t+=dt;const C=this.C;
  this.H.forEach((h,i)=>{const[a,b]=HALF[i];h.v=Math.sign(h.v)*(30+this.t*3);h.x+=h.v*dt;const m=(a+b)/2;if(h.x<m-80){h.x=m-80;h.v=Math.abs(h.v)}if(h.x>m+80){h.x=m+80;h.v=-Math.abs(h.v)}});
  C.forEach((c,i)=>{const I=inp(this,i,dt),[a,b]=HALF[i];c.cd-=dt;c.stun-=dt;if(this.end>=0||POP.P[i].c.dead){c.charge=false;return}
   if(c.stun>0){c.charge=false;c.mv=0}
   else if(c.charge){c.pt+=dt;c.pw=1-Math.abs(1-(c.pt/(1.3*POP.sb(i,'foc',.2)))%2);/* Focus: the power meter fills slower for you */c.mv=0;
    if(!I.u){c.charge=false;const d=Math.sign(this.H[i].x-c.x)||1;c.b={x:c.x,y:RY,vx:Math.cos(ANG)*vel(c.pw)*d,vy:-Math.sin(ANG)*vel(c.pw)};c.cd=.4;c.shots=(c.shots||0)+1;sfx('jump')}}
   else{c.mv=(I.r?1:0)-(I.l?1:0);c.x=POP.clamp(c.x+c.mv*SPD*dt,a,b);if(I.u&&!c.b&&c.cd<=0){c.charge=true;c.pt=0;c.pw=0}}
   const q=c.b;if(q){const py=q.y;q.x+=q.vx*dt;q.vy+=GR*dt;q.y+=q.vy*dt;const h=this.H[i];
    if(this.pig&&!this.pig.hit&&Math.hypot(q.x-this.pig.x,q.y-this.pig.y)<28){this.pig.hit=true;sfx('bonk');POP.pop('COO!?',this.pig.x,this.pig.y-30,'#9aa5b1');this.poop.push({to:i,x:this.pig.x,y:this.pig.y,vy:0,tx:c.x})}
    if(q.vy>0&&py<HY&&q.y>=HY&&!q.in){const dx=Math.abs(q.x-h.x);
     if(dx<(RIM-4)*POP.sb(i,'foc',.1)){q.in=true;const sw=dx<9*POP.sb(i,'foc',.3);c.sc+=sw?3:2;sfx(sw?'win':'pop');POP.pop(sw?'SWISH! +3':'+2',h.x,HY-70,POP.teams[i].col);q.vx*=.2}
     else if(dx<RIM+10){q.vx*=-.5;q.vy*=-.4;sfx('thud')}}
    if(q.y>GY-10||q.x<-40||q.x>W+40)c.b=null}});
  this.pigT-=dt;if(!this.pig&&this.pigT<=0){const i=Math.random()<.5?0:1,[a,b]=HALF[i],d=Math.random()<.5?1:-1;this.pig={i,x:d>0?a-30:b+30,y:POP.rnd(250,320),d,hit:false,drop:POP.rnd(.3,.7)}}
  if(this.pig){const p=this.pig,[a,b]=HALF[p.i];p.x+=p.d*170*dt;const f=(p.x-a)/(b-a);
   if(!p.dropped&&(p.d>0?f>p.drop:f<p.drop)&&Math.random()<.6*dt*10){p.dropped=true;this.poop.push({to:p.i,x:p.x,y:p.y,vy:0})}
   if(p.x<a-60||p.x>b+60){this.pig=null;this.pigT=POP.rnd(4,7)}}
  this.poop.forEach(q=>{q.vy+=500*dt;q.y+=q.vy*dt;if(q.tx!=null)q.x+=(q.tx-q.x)*Math.min(1,dt*3);
   if(q.y>GY-60&&!q.done){const c=C[q.to];q.done=true;if(Math.abs(c.x-q.x)<38&&c.stun<=0){c.goo++;c.stun=2;c.charge=false;sfx('splash');
     if(c.goo>=2)POP.die(q.to,'goo',c.x,GY,{word:'GOOED!'});else{POP.hurt(q.to,2,'pain');POP.pop('SPLAT!',c.x,GY-120,'#c9d6a3')}}}});
  this.poop=this.poop.filter(q=>q.y<GY+20);
  if(this.end<0&&this.t>=DUR)this.end=.8;if(this.end>=0){this.end-=dt;if(this.end<=0)this.finish()}},
 finish(){if(this.done)return;this.done=true;const[a,b]=this.C.map(c=>c.sc),d=POP.P.map(p=>p.c.dead);
  this.result={winner:d[0]!==d[1]?(d[0]?1:0):a===b?-1:a>b?0:1}},

 draw(){const C=this.C,P=POP.P,T=POP.T;bg(44);
  this.H.forEach((h,i)=>hoop(h.x,POP.teams[i].col,i?1:-1));
  C.forEach((c,i)=>{const ch=P[i].c,d=Math.sign(this.H[i].x-c.x)||1;
   drawChar(ch,c.x,GY,{pose:ch.dead?'splat':c.stun>0?'stand':c.charge?'pull':c.mv?'run':c.b&&c.b.in?'cheer':'stand',mood:c.stun>0?'sad':c.charge?'grit':'happy',dir:d});
   if(c.stun>0||ch.dead){shp(ell(c.x,GY-ch.h-30,ch.w*.55,14,12),'#dfe8c8',2.5);for(let k=0;k<3;k++)shp(ell(c.x-16+k*16,GY-ch.h-10+((T*40+k*13)%30),4,6,6),'#dfe8c8',1.5)}
   if(c.charge){const x=c.x-d*50;shp(rr(x-9,RY-70,18,80,6),'#fff',2.5);shp(rr(x-6,RY+7-74*c.pw,12,Math.max(4,74*c.pw),4),POP.teams[i].col,0);ball(c.x+d*20,RY-10)}
   else if(!c.b&&!ch.dead&&c.stun<=0)ball(c.x+d*24,GY-50);
   if(c.b)ball(c.b.x,c.b.y)});
  if(this.pig)pigeon(this.pig.x,this.pig.y,this.pig.d);
  this.poop.forEach(q=>shp(ell(q.x,q.y,7,10,8),'#f1f5e6',2));
  badge(0,12,56);badge(1,W-12,56,'right');
  C.forEach((c,i)=>txt(String(c.sc),i?W-60:60,112,40,POP.teams[i].col,'center',5));
  txt(`${Math.max(0,DUR-this.t).toFixed(0)}s`,W/2,72,28)}
});
})();
