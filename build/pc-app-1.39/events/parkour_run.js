/* Batch D6: Rooftop Parkour. Auto-runner over a hand-built 400 m skyline, same course for both.
   Tap = hop, hold = long jump, tap while touching a wall in the air = wall-jump.
   Falling or touching drone fire costs time (you respawn a little behind); nobody dies here. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
const U=20,DUR=45,G=1700,JV=-560,LOFT=.26;
// course: [gap before, roof length, roof top y, extras]
const PLAN=[[0,700,380],[0,0,0,'chim',380],[140,520,400],[0,0,0,'chim',260],[170,600,360],[230,520,380,'line'],[0,0,0,'glass',200],
 [120,420,410],[0,520,250,'board'],[150,500,330],[0,0,0,'chim',150],[0,0,0,'glass',330],[180,420,370],[90,260,300,'tower'],[120,560,390],
 [0,0,0,'chim',240],[200,520,360],[0,0,0,'glass',160],[140,480,330],[0,460,220,'board'],[170,560,360],[0,0,0,'chim',300],[150,500,390],
 [160,820,360,'crane']];

POP.event({
 id:'parkour_run',name:'Rooftop Parkour',where:'Rooftop Rush',moves:0,act:'Jump',
 help:['Jump: W or Space (hold for a long jump, tap at a wall to wall-jump)','Jump: ↑ (hold for long, tap at a wall)'],
 touch:'Tap Jump, hold for a long jump, tap again at a wall',
 blurb:'Free-running across the city rooftops. Tap to hop, hold for a long jump, and tap again when you hit a wall to kick up it. Glass cracks if you stand on it, and a printer drone keeps setting roofs on fire. First to the crane flag wins.',
 arena(){g.fillStyle='#ffb4a2';g.fillRect(0,0,W,H);for(let k=0;k<9;k++)shp(rr(k*110,180+(k*53)%120,90,400),'#6d6875',3);shp(rr(-10,400,W+20,160),'#b5838d',3)},

 init(){this.t=0;const B=[],X=[];let x=0;
  for(const p of PLAN){if(p[3]==='chim'||p[3]==='glass'){const b=B[B.length-1];X.push({k:p[3],x:b.x0+p[4],w:p[3]==='glass'?90:34,top:b.top,hp:0,broke:0});continue}
   x+=p[0];B.push({x0:x,x1:x+p[1],top:p[2],kind:p[3]||''});x+=p[1]}
  this.B=B;this.X=X;this.LEN=B[B.length-1].x0+700;this.fire=[];this.drone={x:600,cd:3};
  this.R=[0,1].map(()=>({d:80,y:380,vy:0,air:false,hold:0,walled:false,wj:false,stun:0,safe:80,fin:null,plan:null,sp:0,glass:0}));
  this.cam=POP.camera({lead:.3,unit:this.LEN/400})},

 roofAt(d){return this.B.find(b=>d>=b.x0&&d<=b.x1)},
 solidAt(d){return this.X.some(x=>x.k==='glass'&&x.broke>0&&d>x.x+6&&d<x.x+x.w-6)?null:this.roofAt(d)},
 spd(){return 330+this.t*4},
 respawn(i,how){const r=this.R[i];r.n=(r.n||0)+1;r.why=(r.why||'')+how[0]+Math.round(r.d/100)+' ';let d=Math.max(80,r.safe-this.spd()*.6);let b=this.roofAt(d);if(!b){b=this.B.filter(b=>b.x1<d).pop()||this.B[0];d=b.x1-40}
  r.d=d;r.y=b.top;r.vy=0;r.air=false;r.stun=.6*POP.sb(i,'str',-.5);/* Strength: back on your feet sooner */r.plan=null;POP.hurt(i,.8,how==='burn'?'ko':'pain');sfx(how==='burn'?'die':'thud');
  this.cam.say(i,how==='burn'?'Toasty!':'Whoops!','#ff4d4d',r.d,r.y-100)},

 // next thing the runner must deal with
 next(r){const b=this.roofAt(r.d),out=[];
  for(const x of this.X)if(x.x+x.w>r.d+5&&x.x<r.d+500)out.push({x:x.x,k:x.k,w:x.w});
  for(const f of this.fire)if(f.x+f.w>r.d+5&&f.x<r.d+500)out.push({x:f.x,k:'fire',w:f.w});
  const bi=b?this.B.indexOf(b):this.B.findIndex(q=>q.x0>r.d)-1;const nb=this.B[bi+1];
  if(b&&nb&&nb.x0-r.d<500){const gap=nb.x0-b.x1,rise=b.top-nb.top;if(gap>0||rise>20)out.push({x:b.x1,k:rise>130?'wall':gap>0?'gap':'step',w:gap,rise})}
  out.sort((p,q)=>p.x-q.x);return out[0]},

 ai(i,dt){const r=this.R[i],a={};if(r.fin!==null||r.stun>0)return a;
  if(r.air){if(r.walled&&!r.wj&&Math.random()<lerp(.15,.6,SK())*60*dt)a.tu=1;if(r.plan&&r.plan.long&&r.hold<LOFT)a.u=1;if(!r.walled&&r.plan&&!r.plan.long)a.u=0;return a}
  if(r.walled){a.tu=1;return a}
  const o=this.next(r);if(!o){r.plan=null;return a}
  if(!r.plan||r.plan.x!==o.x){const err=lerp(.2,.04,SK())*this.spd(),lead=r.d-this.R[1-i].d,band=POP.band(lead,.2);
   const needLong=o.k==='gap'?o.w>150:o.k==='wall'||(o.k==='step'&&o.rise>70)||o.k==='glass';const right=Math.random()<lerp(.6,.95,SK())/Math.max(.8,band);
   const at=o.k==='gap'?o.x-28:o.k==='wall'?o.x-110:o.k==='step'?o.x-70:o.x-(o.k==='glass'?70:55);
   r.plan={x:o.x,at:at+POP.rnd(-1,1)*err*band,long:right?needLong:!needLong}}
  if(r.d>=r.plan.at){a.tu=1;a.u=r.plan.long?1:0}
  return a},

 update(dt){this.t+=dt;const sp=this.spd(),cam=this.cam,R=this.R;
  // the drone flies above the leader and drops fire on roofs ahead
  const lead=Math.max(...R.map(r=>r.d));const dr=this.drone;dr.x+=(lead+420-dr.x)*Math.min(1,dt*2);dr.cd-=dt;
  if(dr.cd<=0&&this.t>3){dr.cd=POP.rnd(2.5,4);const fx=dr.x+POP.rnd(0,120),b=this.roofAt(fx);if(b&&fx+60<b.x1&&!this.X.some(x=>Math.abs(x.x-fx)<80)){this.fire.push({x:fx,w:56,top:b.top,t:0});sfx('pop')}}
  this.fire.forEach(f=>f.t+=dt);this.fire=this.fire.filter(f=>f.t<6);
  this.X.forEach(x=>{if(x.broke>0){x.broke-=dt;if(x.broke<=0)x.hp=0}});
  R.forEach((r,i)=>{if(r.fin!==null)return;const I=inp(this,i,dt);
   if(r.stun>0){r.stun-=dt;return}
   // run
   let nd=r.d+sp*POP.sb(i,'spd',.06)*dt;/* Speed: a touch quicker */const nb=this.roofAt(nd+14);
   if(nb&&nb.top<r.y-6&&nd+14>=nb.x0&&r.d+14<=nb.x0+2){nd=nb.x0-15;if(r.air&&!r.walled){r.walled=true;r.wj=false}else if(!r.air)r.walled=true}else r.walled=false;
   r.d=nd;
   for(const x of this.X)if(x.k==='chim'&&r.d+12>x.x&&r.d-12<x.x+x.w&&r.y>x.top-38){r.d=x.x-90;r.stun=.4;r.plan=null;const gb=this.roofAt(r.d);if(gb){r.y=gb.top;r.vy=0;r.air=false}else{r.vy=0;r.air=true}POP.hurt(i,.5,'pain');sfx('bonk');cam.say(i,'Bonk!','#ffd23f',r.d,r.y-100);break}
   // jump, long jump (hold), wall-jump
   if(I.tu){if(!r.air){r.vy=JV;r.air=true;r.hold=0;sfx('jump')}else if(r.walled&&!r.wj){r.vy=-720*POP.sb(i,'str',.07);/* Strength: a stronger wall kick */r.wj=true;sfx('jump');cam.say(i,'Wall jump!','#06d6a0',r.d,r.y-110)}}
   if(r.air){if(I.u&&r.hold<LOFT&&r.vy<0){r.hold+=dt;r.vy+=G*.35*dt}else{r.hold=LOFT;r.vy+=G*dt}r.y+=r.vy*dt;
    const b=this.solidAt(r.d);if(b&&r.vy>0&&r.y>=b.top&&r.y-r.vy*dt<=b.top+4){r.y=b.top;r.vy=0;r.air=false;r.walled=false}}
   else{const b=this.roofAt(r.d);if(!b||b.top>r.y+2){r.air=true;r.vy=0}else{r.y=b.top;
    const gl=this.X.find(x=>x.k==='glass'&&x.hp>=0&&r.d>x.x&&r.d<x.x+x.w);
    if(gl&&gl.broke<=0){gl.hp+=dt;if(gl.hp>.3*POP.sb(i,'spd',.3)){/* Speed: light feet, the glass holds a moment longer */gl.broke=3;sfx('thud');r.air=true;r.vy=0;r.y+=4}}
    else if(gl&&gl.broke>0&&!this.solidAt(r.d)){r.air=true}
    if(this.fire.some(f=>f.t>.4&&r.d>f.x-6&&r.d<f.x+f.w+6)){this.respawn(i,'burn');return}
    if(!gl)r.safe=r.d}}
   if(r.y>H+60){this.respawn(i,'fall');return}
   if(r.d>=this.LEN){r.fin=this.t;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,r.y-120)}});
  if(R.every(r=>r.fin!==null)||this.t>DUR||(R.some(r=>r.fin!==null)&&this.t-Math.min(...R.filter(r=>r.fin!==null).map(r=>r.fin))>1.2))this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:Math.abs(a-b)<1e-6?-1:a>b?0:1}},

 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam,OFF=[28,0];
  cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w;
   const gr=g.createLinearGradient(0,44,0,H);gr.addColorStop(0,'#ffcdb2');gr.addColorStop(1,'#e5989b');g.fillStyle=gr;g.fillRect(0,44,VW,H);
   shp(ell(VW*.7,140,50,50,18),'#fff3b0',3);
   for(let k=Math.floor(x0*.25/130)-1;k<(x0*.25+VW)/130+1;k++){const x=k*130-x0*.25,h=120+((k*37)%5)*40;shp(rr(x,440-h,110,h+120),'#b5838d',2.5);for(let q=0;q<3;q++)shp(rr(x+15+q*30,450-h+20,16,20),'#ffe5d9',1.5)}
   // buildings
   for(const b of this.B){const sx=v.sx(b.x0),w=b.x1-b.x0;if(sx>VW+60||sx+w<-60)continue;
    shp(rr(sx,b.top+34,w,H-b.top),'#6d6875',3);for(let wy=b.top+60;wy<H;wy+=60)for(let wx=sx+20;wx<sx+w-30;wx+=70)shp(rr(wx,wy,30,34,3),(wx+wy)%3?'#ffe5d9':'#ffd166',2);
    shp(rr(sx-4,b.top-6,w+8,40,4),'#adb5bd',3);
    if(b.kind==='board'){shp(rr(sx+20,b.top-130,w-40,100,6),'#fffdf5',3);txt('Jump up!',sx+w/2,b.top-80,30,'#ef476f')}
    if(b.kind==='tower'){shp(rr(sx+w/2-50,b.top-120,100,80,10),'#8d6e63',3);ln(sx+w/2-40,b.top-40,sx+w/2-46,b.top,3);ln(sx+w/2+40,b.top-40,sx+w/2+46,b.top,3)}
    if(b.kind==='line'){ln(sx-170,b.top-70,sx+10,b.top-80,2);for(let q=0;q<4;q++)shp(rr(sx-150+q*40,b.top-70-q*2,22,30,3),['#4cc9f0','#ef476f','#ffd23f','#06d6a0'][q],2)}
    if(b.kind==='crane'){const cx=sx+w-120;ln(cx,b.top,cx,b.top-260,6);ln(cx-160,b.top-250,cx+80,b.top-250,6);ln(cx+80,b.top-250,cx+80,b.top-120,2);shp([[cx+80,b.top-120],[cx+140,b.top-105],[cx+80,b.top-90]],'#06d6a0',3);
     const fx=v.sx(this.LEN);ln(fx,b.top+30,fx,b.top-40,4);txt('Finish',fx,b.top-56,26,'#111')}}
   for(const x of this.X){const sx=v.sx(x.x);if(sx<-80||sx>VW+80)continue;
    if(x.k==='chim'){shp(rr(sx,x.top-38,x.w,62,2),'#9c6644',3);for(let q=0;q<3;q++)shp(ell(sx+17+Math.sin(T*2+q)*6,x.top-50-q*18-((T*20)%18),7+q*2,6+q,8),'rgba(200,200,200,.6)',0)}
    else{shp(rr(sx,x.top-4,x.w,36),x.broke>0?'#3d405b':'rgba(160,220,255,.85)',3);if(x.broke<=0&&x.hp>.1){ln(sx+20,x.top,sx+45,x.top+28,1.5);ln(sx+45,x.top,sx+60,x.top+30,1.5)}}}
   for(const f of this.fire){const sx=v.sx(f.x);if(sx<-80||sx>VW+80)continue;for(let q=0;q<4;q++){const fx=sx+q*15+6,fh=(f.t<.4?f.t/.4:1)*(28+Math.sin(T*12+q)*8);shp([[fx-9,f.top+10],[fx,f.top+10-fh],[fx+9,f.top+10]],q%2?'#ff7b00':'#ffd23f',2)}}
   // drone
   const dx=v.sx(this.drone.x);if(dx>-60&&dx<VW+60){const dy=140+Math.sin(T*3)*10;shp(rr(dx-30,dy-14,60,28,8),'#dee2e6',3);ln(dx-40,dy-20,dx+40,dy-20,3);txt('Print',dx,dy,14)}
   [1,0].forEach(i=>{const r=R[i],x=v.sx(r.d),s=LANES.s[i];if(x<-80||x>VW+80)return;
    drawChar(P[i].c,x,r.y+OFF[i],{s:s*.85,pose:r.fin!==null?'cheer':r.air?'jump':r.stun>0?'stand':'run',mood:r.stun>0?'angry':r.walled?'surprised':'happy'});
    if(POP.me(i)&&r.fin===null&&r.air&&r.walled&&!r.wj)POP.cue('Tap!',x-70,r.y-120)})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.LEN,POP.teams[i].col));txt(Math.max(0,DUR-this.t).toFixed(0),W/2,70,28,'#111')}
});
})();
