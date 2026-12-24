/* Batch D4: Haunted Candy Grab. A two-floor house cutaway. Walk into the stairs at either end to change floors.
   Grab candy (+1) and lollipops (+3). HOLD the action button next to a cupboard to hide from the ghosts.
   A ghost throws you out of a window (lose 3 candy, back in 2 s). In the last 5 s the ghosts glow red and a toss means you are out. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const FY=[470,270],XL=90,XR=870,SPD=210,DUR=35,CUP=[[200,480,760],[300,560,700]],WIN=[[140,650],[180,420,820]];

POP.event({
 id:'haunted_candy',name:'Haunted Candy Grab',where:'Spooky Manor',moves:1,act:'Hide',
 help:['P1: A/D move, hold W to hide','P2: ←/→ move, hold ↑ to hide'],
 blurb:'Spooky Manor is full of candy, and ghosts. Walk into the stairs to change floors, and hold Hide by a cupboard when a ghost floats by. Get caught and you get thrown out a window. Most candy wins.',
 arena(){g.fillStyle='#2b2140';g.fillRect(0,0,W,H);shp([[180,430],[180,190],[480,60],[780,190],[780,430]],'#5a4a7a',4);
  for(const x of [260,560])shp(rr(x,250,80,80,4),'#ffd23f',3);shp(rr(430,330,100,100,4),'#3d2c2e',3);shp(rr(-10,430,W+20,130),'#3d5a3d',3)},

 init(){this.t=0;this.R=[0,1].map(i=>({x:i?620:340,f:0,dir:i?-1:1,hide:false,out:0,toss:null,candy:0,dead:false,plan:null}));
  this.G=[{x:XR-40,f:1,dir:-1,sp:95,ph:0},{x:XL+40,f:0,dir:1,sp:110,ph:2}];this.C=[];this.spawnT=0;
  for(let k=0;k<6;k++)this.addCandy()},
 addCandy(){const f=Math.random()<.5?0:1,big=Math.random()<.15;let x;do x=POP.rnd(XL+30,XR-30);while(this.C.some(c=>c.f===f&&Math.abs(c.x-x)<50));this.C.push({x,f,big,b:Math.random()*6})},
 red(){return this.t>DUR-5},
 /* Cunning: a sneaky contestant can duck into a cupboard from further away and slips past ghosts more easily */
 nearCup(r){const i=this.R.indexOf(r);return CUP[r.f].find(cx=>Math.abs(cx-r.x)<34*POP.sb(i,'cun',.3))},
 // walking off an end takes the stairs to the other floor
 move(r,mv,dt){r.x+=mv*SPD*POP.sb(this.R.indexOf(r),'spd',.18)*dt;if(r.x<XL){r.x=XL+4;r.f=1-r.f;sfx('click')}else if(r.x>XR){r.x=XR-4;r.f=1-r.f;sfx('click')}},
 // walking distance from (f,x) to (f2,x2): same floor straight, otherwise via the nearer stairs
 path(f,x,f2,x2){if(f===f2)return{d:Math.abs(x2-x),dir:Math.sign(x2-x)};const l=(x-XL)+(x2-XL),r=(XR-x)+(XR-x2);return l<r?{d:l,dir:-1}:{d:r,dir:1}},

 ai(i,dt){const r=this.R[i],o=this.R[1-i],a={};if(r.dead||r.out>0||r.toss)return a;
  const look=lerp(80,200,SK())*(this.red()?2.4:1);
  const threat=this.G.find(gh=>gh.f===r.f&&Math.abs(gh.x-r.x)<look&&(Math.sign(r.x-gh.x)===gh.dir||Math.abs(gh.x-r.x)<60));
  if(r.hide){if(threat||this.G.some(gh=>gh.f===r.f&&Math.abs(gh.x-r.x)<70)){a.u=1;return a}if(Math.random()<lerp(.3,.05,SK())){a.u=1;return a}return a}
  if(threat){const dist=Math.abs(threat.x-r.x),away=Math.sign(r.x-threat.x)||1,cx=this.nearCup(r);
   if(cx!==undefined&&dist<lerp(70,120,SK())*(this.red()?2.2:1)){a.u=1;return a}
   const cup=CUP[r.f].find(c=>Math.sign(c-r.x)===away&&Math.abs(c-r.x)<dist*.8);
   if(away>0)a.r=1;else a.l=1;   return a}
  if(r.wait>0){r.wait-=dt;return a}
  // greedy: best candy by value / distance, avoid ones a ghost is sitting on
  let best=null,bs=-1;for(const c of this.C){const p=this.path(r.f,r.x,c.f,c.x),od=this.path(o.f,o.x,c.f,c.x).d;let s=(c.big?3:1)/(60+p.d)*(od<p.d*.6?.5:1);
   if(this.G.some(gh=>gh.f===c.f&&Math.abs(gh.x-c.x)<90))s*=.3;if(s>bs){bs=s;best=p}}
  if(best&&best.dir){if(best.dir>0)a.r=1;else a.l=1}
  if(Math.random()<lerp(.6,.05,SK())*dt)r.wait=POP.rnd(.2,.6);
  return a},

 update(dt){this.t+=dt;const R=this.R,ramp=1+this.t/DUR*.6;
  this.G.forEach(gh=>{gh.ph+=dt;gh.x+=gh.dir*gh.sp*ramp*dt;if(gh.x<XL-20||gh.x>XR+20){gh.dir*=-1;gh.x=POP.clamp(gh.x,XL-20,XR+20);if(Math.random()<.6)gh.f=1-gh.f}});
  if(this.t>14&&this.G.length<3){this.G.push({x:Math.random()<.5?XL-20:XR+20,f:Math.random()<.5?0:1,dir:1,sp:120,ph:4});this.G[2].dir=this.G[2].x<W/2?1:-1}
  this.spawnT+=dt;if(this.spawnT>.9&&this.C.length<7){this.spawnT=0;this.addCandy()}
  R.forEach((r,i)=>{if(r.dead)return;
   if(r.toss){r.toss.t+=dt;if(r.toss.t>.7){r.toss=null;r.out=1.3}return}
   if(r.out>0){r.out-=dt;if(r.out<=0){r.f=0;r.x=480;r.hide=false;r.inv=1.2;sfx('pop')}return}
   if(r.inv>0)r.inv-=dt;
   const I=inp(this,i,dt);r.hide=!!(I.u&&this.nearCup(r)!==undefined);
   if(!r.hide){const mv=(I.r?1:0)-(I.l?1:0);if(mv){r.dir=mv;this.move(r,mv,dt)}
    this.C=this.C.filter(c=>{if(c.f===r.f&&Math.abs(c.x-r.x)<28){r.candy+=c.big?3:1;sfx(c.big?'win':'pop');POP.pop(c.big?'+3':'+1',c.x,FY[c.f]-110,POP.teams[i].col);return false}return true})}
   if(!r.hide&&!(r.inv>0))for(const gh of this.G){if(gh.f===r.f&&Math.abs(gh.x-r.x)<40*POP.sb(i,'cun',-.25)){
    const wx=WIN[r.f].reduce((b,w)=>Math.abs(w-r.x)<Math.abs(b-r.x)?w:b);r.toss={t:0,x0:r.x,wx};sfx('bonk');POP.shake(.2);
    if(this.red()){r.dead=true;r.toss=null;POP.die(i,'blast',r.x,FY[r.f],{s:.75,dir:r.dir,word:'Out!'})}else{const lost=Math.min(3,r.candy);r.candy-=lost;POP.pop(lost?`-${lost}`:'Boo!',r.x,FY[r.f]-120,'#ff4d4d')}break}}});
  const d0=R[0].dead,d1=R[1].dead;
  if((d0||d1)&&!(d0&&d1)){if(!this.endT)this.endT=this.t;if(this.t-this.endT>1){this.done=true;this.result={winner:d0?1:0}}return}
  if(this.t>DUR||(d0&&d1)){this.done=true;const a=R[0].candy,b=R[1].candy;this.result={winner:a===b?-1:a>b?0:1}}},

 draw(){const T=POP.T,P=POP.P,R=this.R,red=this.red();
  g.fillStyle='#231942';g.fillRect(0,44,W,H);shp(ell(860,110,34,34,16),'#fff3b0',3);
  for(let k=0;k<12;k++)shp(ell((k*97)%W,60+(k*53)%60,1.5,1.5,4),'#fff',0);
  // house shell
  shp([[XL-50,FY[0]+10],[XL-50,FY[1]-160],[W/2,64],[XR+50,FY[1]-160],[XR+50,FY[0]+10]],'#4a3b6b',4);
  shp(rr(XL-30,FY[1]-170,XR-XL+60,FY[0]-FY[1]+170),'#6d597a',3);
  shp(rr(-10,FY[0],W+20,H),'#3d5a3d',3);shp(rr(XL-30,FY[1],XR-XL+60,16),'#8d6e63',3);
  for(let x=XL;x<XR;x+=60){ln(x,FY[1]+16,x,FY[0],1,'rgba(0,0,0,.15)');ln(x,FY[1]-170,x,FY[1],1,'rgba(0,0,0,.15)')}
  // stairs at both ends
  [XL-20,XR+20].forEach((sx,k)=>{const d=k?-1:1;for(let s=0;s<8;s++)shp(rr(sx-(k?24:0)+d*0,FY[0]-s*25-25,24,25),'#a1887f',2)});
  [XL-8,XR+8].forEach(sx=>{txt('▲ Up',sx,FY[0]-185,18,'#fff','center',4);txt('▼ Down',sx,FY[1]-120,18,'#fff','center',4)});
  // windows, cupboards, front door, pictures
  WIN.forEach((ws,f)=>ws.forEach(wx=>{shp(rr(wx-30,FY[f]-140,60,70,4),'#1b1b3a',3);ln(wx,FY[f]-140,wx,FY[f]-70,2);ln(wx-30,FY[f]-105,wx+30,FY[f]-105,2)}));
  shp(rr(450,FY[0]-110,60,110,6),'#5d4037',3);shp(ell(500,FY[0]-55,4,4,6),'#ffd23f',0);
  CUP.forEach((cs,f)=>cs.forEach(cx=>{const used=R.some(r=>r.hide&&r.f===f&&Math.abs(r.x-cx)<34);shp(rr(cx-30,FY[f]-100,60,100,4),used?'#8d6e63':'#a1887f',3);ln(cx,FY[f]-100,cx,FY[f],2);
   if(used)shp(ell(cx+8,FY[f]-60,3,5,6),'#fff',0)}));
  // candy
  this.C.forEach(c=>{const y=FY[c.f]-18+Math.sin(T*3+c.b)*3;if(c.big){ln(c.x,y+18,c.x,y-14,3,'#fff');shp(ell(c.x,y-24,16,16,14),'#ff70a6',3);shp(ell(c.x,y-24,7,7,10),'#fff',1.5)}
   else{shp([[c.x-16,y-6],[c.x-9,y],[c.x-16,y+6]],'#ffd23f',2);shp([[c.x+16,y-6],[c.x+9,y],[c.x+16,y+6]],'#ffd23f',2);shp(ell(c.x,y,10,8,10),['#ef476f','#06d6a0','#4cc9f0'][Math.floor(c.b)%3],2.5)}});
  // players
  [1,0].forEach(i=>{const r=R[i],c=P[i].c;if(r.dead||r.out>0)return;
   if(r.toss){const k=Math.min(1,r.toss.t/.5),x=lerp(r.toss.x0,r.toss.wx,k),y=FY[r.f]-k*110;drawChar(c,x,y,{s:.7*(1-k*.4),pose:'jump',mood:'scared'});return}
   if(r.hide)return;drawChar(c,r.x,FY[r.f],{s:.75,dir:r.dir,pose:'run',mood:this.G.some(gh=>gh.f===r.f&&Math.abs(gh.x-r.x)<160)?'scared':'happy'})});
  // ghosts
  this.G.forEach(gh=>{const x=gh.x,y=FY[gh.f]-70+Math.sin(T*3+gh.ph)*8,col=red?'#ff8fa3':'#f8f9fa';g.globalAlpha=.85;
   shp([[x-30,y+40],[x-34,y-10],[x-20,y-38],[x,y-46],[x+20,y-38],[x+34,y-10],[x+30,y+40],[x+18,y+30],[x+8,y+42],[x-4,y+30],[x-16,y+42]],col,3);g.globalAlpha=1;
   shp(ell(x-11+gh.dir*6,y-12,6,9,8),'#111',0);shp(ell(x+11+gh.dir*6,y-12,6,9,8),'#111',0);shp(ell(x+gh.dir*6,y+10,8,10,10),'#111',0)});
  R.forEach((r,i)=>{if(!POP.me(i)||r.dead||r.toss||r.out>0||r.hide||this.done)return;const gh=this.G.find(q=>q.f===r.f&&Math.abs(q.x-r.x)<230&&(Math.sign(r.x-q.x)===q.dir||Math.abs(q.x-r.x)<60));if(gh)POP.cue(this.nearCup(r)!==undefined?'Hold Hide!':'Ghost!',r.x,FY[r.f]-175,this.nearCup(r)!==undefined?'#2f9e44':'#e63946',20)});
  R.forEach((r,i)=>{if(r.out>0&&!r.dead)txt('back in a sec...',i?W-20:20,128,20,'#fff',i?'right':'left',3)});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const x=i?W-30:30;txt(`candy: ${R[i].candy}`,x,104,30,POP.teams[i].col,i?'right':'left',4)});
  txt(Math.max(0,DUR-this.t).toFixed(0),W/2,104,32,red?'#ff4d4d':'#fff','center',5);if(red)txt('Red ghosts: one touch and you are out!',W/2,140,22,'#ff4d4d','center',4)}
});
})();
