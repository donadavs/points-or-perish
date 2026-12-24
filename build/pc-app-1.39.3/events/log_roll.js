/* Batch C11: Log Rolling Rumble. Both on one spinning log. Walk against the spin to stay on top; stomp to throw the other off. Best of 3 falls. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp,cloud,tree}=POP;
const LX=480,LY=420,R=62,FALL=.95,WALK=2.1,TQ=1.2,SMAX=1.8;
function bg(top){const gr=g.createLinearGradient(0,top,0,LY);gr.addColorStop(0,'#a2d2ff');gr.addColorStop(1,'#e2f0ff');g.fillStyle=gr;g.fillRect(0,top,W,H);
 cloud(180,top+60,.8);cloud(720,top+50,.9);hillsBack(top);
 for(let k=0;k<7;k++)tree(40+k*150,LY-40,.7+(k%2)*.15,k%2?'#2d6a4f':'#40916c');
 shp(rr(-10,LY-40,W+20,24,0),'#74c69d',2.5);
 const wg=g.createLinearGradient(0,LY-20,0,H);wg.addColorStop(0,'#48a9c5');wg.addColorStop(1,'#1d4e89');g.fillStyle=wg;g.fillRect(0,LY-18,W,H);
 for(let k=0;k<9;k++){const y=LY+10+k*14,o=Math.sin(POP.T*1.3+k)*24;ln(60+k*90+o,y,110+k*90+o,y,2,'rgba(255,255,255,.35)')}
 shp(rr(20,LY-150,150,40,6),'#fffdf5',3);txt('Lumber Lake',95,LY-129,20);ln(95,LY-110,95,LY-40,4,'#6d4c41')}
function hillsBack(top){shp([[-10,LY-40],[160,top+170],[360,LY-40]],'#95b8d1',2);shp([[300,LY-40],[560,top+140],[820,LY-40]],'#a9c6de',2);shp([[700,LY-40],[880,top+190],[W+10,LY-40]],'#95b8d1',2)}
function log(rot){shp(rr(LX-300,LY-R,600,R*2,R),'#a0522d',3);for(let k=0;k<8;k++){const a=rot+k*Math.PI/4,y=LY-Math.cos(a)*R*.9;if(Math.sin(a)>0)ln(LX-280,y,LX+280,y+2,2,'#6b3410')}
 shp(ell(LX+300,LY,R*.45,R,16),'#deb887',3);for(let r=1;r<4;r++)shp(ell(LX+300,LY,R*.45*r/4,R*r/4,12),null,1.5,true,'#a0522d')}

POP.event({
 id:'log_roll',name:'Log Rolling Rumble',where:'Lumber Lake',moves:1,act:'Stomp',
 help:['A/D walk (against the spin!), W or Space stomp','←/→ walk (against the spin!), ↑ stomp'],
 blurb:'Two contestants, one floating log. Walk against the spin to stay on top, and stomp to give the log a big kick that sends your rival sliding. First to make the other fall in twice wins!',
 arena(){bg(0);log(0)},

 init(){this.t=0;this.round=1;this.falls=[0,0];this.state='ready';this.st=1.3;this.reset()},
 reset(){this.s=0;this.rot=0;this.rt=0;this.wob=0;this.Q=[-.12,.12].map((th,i)=>({th,w:0,face:i?-1:1,cd:1,fall:false,fy:0,A:{t:0,w:0,st:0}}))},

 ai(i,dt){const c=this.Q[i],o=this.Q[1-i],A=c.A,sk=SK();A.t-=dt;
  if(A.t<=0){A.t=lerp(.3,.08,sk)*POP.rnd(.7,1.3);
   const f=c.th+(this.s+c.th*1.1)*lerp(.05,.3,sk),dz=lerp(.2,.06,sk);
   A.w=f>dz?-1:f<-dz?1:0;if(Math.random()<lerp(.12,0,sk))A.w=-A.w;
   const band=POP.band(this.falls[1-i]-this.falls[i],.3);
   if(c.cd<=0&&Math.abs(o.th)>.28&&Math.sign(o.th)===c.face&&(Math.sign(c.th)!==c.face||Math.abs(c.th)<.12)&&Math.random()<lerp(0,.8,sk)*band)A.st=1}
  const r={l:A.w<0,r:A.w>0};if(A.st){r.tu=1;A.st=0}return r},

 update(dt){this.t+=dt;const Q=this.Q;
  if(this.state==='ready'){inp(this,0,dt);inp(this,1,dt);this.st-=dt;if(this.st<=0){this.state='go';sfx('click')}return}
  if(this.state==='over'){Q.forEach(p=>{if(p.fall)p.fy+=dt*240});this.rot+=this.s*dt;this.st-=dt;
   if(this.st<=0){if(this.falls[0]>=2||this.falls[1]>=2||this.t>40)return this.finish();this.round++;this.reset();this.state='ready';this.st=1.1}return}
  this.rt+=dt;this.wob+=dt;
  Q.forEach((p,i)=>{const I=inp(this,i,dt);p.w=(I.r?1:0)-(I.l?1:0);if(p.w)p.face=p.w;p.cd-=dt;
   this.s+=-p.w*TQ*dt;if(I.tu&&p.cd<=0){p.cd=2;this.s+=p.face*1.1*POP.sb(i,'str',.2);/* Strength: a bigger stomp */sfx('thud');POP.shake(.15);POP.pop('Stomp!',LX+Math.sin(p.th)*R*2.2,LY-R-110,POP.teams[i].col)}});
  const lim=Math.max(SMAX,Math.abs(this.s));this.s=POP.clamp(this.s,-lim,lim);
  this.s+=(-this.s*.45+Math.sin(this.wob*1.7)*(.2+this.rt*.06)+POP.rnd(-1,1)*.4)*dt;
  this.rot+=this.s*dt;
  /* Focus: better balance, quicker footwork and less tipping */
  Q.forEach((p,i)=>{p.th+=(this.s+p.w*WALK*POP.sb(i,'foc',.15)+p.th*.7*POP.sb(i,'foc',-.2))*dt});
  const out=Q.map(p=>Math.abs(p.th)>FALL);
  if(out[0]||out[1]){this.state='over';this.st=1.7;sfx('splash');
   Q.forEach((p,i)=>{if(!out[i])return;p.fall=true;this.falls[i]++;POP.pop('Splash!',this.px(i),LY-40,'#4cc9f0')});
   if(out[0]!==out[1]){const L=out[0]?0:1;if(this.falls[L]>=2&&this.falls[1-L]===0)POP.die(L,'splash',this.px(L)+(L?26:-26),LY+30,{word:'Sploosh!',s:[1,.88][L]});else POP.hurt(L,1.2,'pain')}}
  else if(this.t>40){this.state='over';this.st=.6;const a=Math.abs(Q[0].th),b=Math.abs(Q[1].th);if(Math.abs(a-b)>.05)this.falls[a>b?0:1]+=0}},
 px(i){return LX+Math.sin(POP.clamp(this.Q[i].th,-1.4,1.4))*R*2.6},
 finish(){if(this.done)return;this.done=true;const[a,b]=this.falls;
  if(a!==b){this.result={winner:a<b?0:1};return}const x=Math.abs(this.Q[0].th),y=Math.abs(this.Q[1].th);this.result={winner:Math.abs(x-y)<.05?-1:x<y?0:1}},

 draw(){const Pp=POP.P,Q=this.Q;bg(44);log(this.rot);
  [1,0].forEach(i=>{const p=Q[i],c=Pp[i].c,s=[1,.88][i],x=this.px(i)+(i?26:-26),y=LY-R+Math.min(1,Math.abs(p.th))*30-(i?12:0)+p.fy;
   if(p.fall&&p.fy>60)return;
   g.save();g.translate(x,y);g.rotate(p.th*.6);drawChar(c,0,0,{s,pose:p.fall?'jump':p.w?'run':this.state==='over'?'cheer':'stand',mood:p.fall?'scared':Math.abs(p.th)>.5?'scared':Math.abs(p.th)>.25?'surprised':'grit',dir:p.face});g.restore()});
  Q.forEach((p,i)=>{if(p.fall&&p.fy>40){const x=this.px(i);for(let k=0;k<5;k++)shp(ell(x+Math.cos(k*1.25)*30,LY-10-Math.abs(Math.sin(k*1.7))*30,8,6,8),'#bde0fe',2)}});
  /* tipping? show which way to walk */
  Q.forEach((p,i)=>{if(!POP.me(i)||p.fall||this.state!=='go'||Math.abs(p.th)<.2)return;const d=p.th>0?-1:1;POP.cue(d<0?'◀ Walk':'Walk ▶',POP.clamp(this.px(i)+d*140,90,W-90),LY-R-90,Math.abs(p.th)>.5?'#e63946':'#2f80ed',24)});
  const ax=LX,ay=150,sl=this.s*60;shp(rr(ax-110,ay-20,220,40,10),'#fffdf5',2.5);txt('Spin',ax-80,ay+1,18);ln(ax+10,ay,ax+10+sl,ay,5,'#a0522d');
  if(Math.abs(sl)>6)shp([[ax+10+sl,ay-9],[ax+10+sl+Math.sign(sl)*14,ay],[ax+10+sl,ay+9]],'#a0522d',2);
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{for(let k=0;k<2;k++){const x=i?W-30-k*30:30+k*30;shp(ell(x,104,10,10,10),k<this.falls[i]?'#4cc9f0':'#fff',3)}});
  txt(`Round ${this.round}`,W/2,72,28);
  if(this.state==='ready')txt(this.st>.4?`Round ${this.round}`:'Go!',W/2,250,64,'#fff','center',7)}
});
})();
