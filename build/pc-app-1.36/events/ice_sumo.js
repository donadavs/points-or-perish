/* Batch C1: Slip & Shove. Sumo on a shrinking slab of ice. Best of 3 rounds. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,cloud}=POP;
const L0=150,R0=810,GY=420,CR=55;   // rink edges, ice top, how much each crack bites off
function bg(top){const gr=g.createLinearGradient(0,top,0,GY);gr.addColorStop(0,'#a9d6f5');gr.addColorStop(1,'#e8f6ff');g.fillStyle=gr;g.fillRect(0,top,W,H);
 cloud(150,top+70,.8);cloud(800,top+50,.7);
 shp([[-10,GY-40],[120,190],[220,280],[330,170],[470,GY-40]],'#c7d6e8',3);shp([[120,190],[150,230],[170,212],[195,250],[220,280]],'#fff',2);
 shp([[430,GY-40],[600,200],[700,290],[820,150],[970,GY-40]],'#b7c9de',3);shp([[820,150],[790,200],[812,190],[835,215],[860,196]],'#fff',2);
 shp([[-10,GY-40],[W+10,GY-40],[W+10,GY],[-10,GY]],'#9fb8cc',2);
 const wg=g.createLinearGradient(0,GY,0,H);wg.addColorStop(0,'#2a7fbf');wg.addColorStop(1,'#123d66');g.fillStyle=wg;g.fillRect(0,GY+8,W,H);
 for(let k=0;k<6;k++){const y=GY+40+k*18,o=Math.sin(POP.T*1.5+k)*20;ln(40+o+k*60,y,110+o+k*60,y,2,'rgba(255,255,255,.35)');ln(560-o+k*40,y+6,620-o+k*40,y+6,2,'rgba(255,255,255,.35)')}
 sign(30,GY-118,'FROZEN LAKE')}
function sign(x,y,t){ln(x+60,y+40,x+60,y+78,4,'#6d4c41');shp(rr(x,y,120,40,6),'#fffdf5',3);txt(t,x+60,y+21,18)}
function slab(L,R){shp(rr(L,GY,R-L,34,6),'#dff6ff',3);ln(L+20,GY+10,L+(R-L)*.3,GY+10,2,'#fff');ln(R-90,GY+20,R-30,GY+20,2,'#fff');shp(rr(L+6,GY+34,R-L-12,10,4),'#9ccfe6',2)}

POP.event({
 id:'ice_sumo',name:'Slip & Shove',where:'Frozen Lake Rink',moves:1,act:'SHOVE',
 help:['A/D slide, W or Space shove','←/→ slide, ↑ shove'],
 blurb:'Sumo on a slippery slab of ice. Slide about and shove your rival into the freezing lake, but the edges keep cracking off. Win two rounds to win!',
 arena(){bg(0);slab(L0,R0)},

 init(){this.t=0;this.round=1;this.wins=[0,0];this.state='ready';this.st=1.3;this.over=false;this.reset()},
 reset(){this.L=L0;this.R=R0;this.rt=0;this.cracks=0;this.loser=-1;
  this.C=[360,600].map((x,i)=>({x,v:0,dash:0,cd:.5,fy:0,fv:0,out:false,face:i?-1:1,A:{t:0,m:0,a:0}}))},

 ai(i,dt){const c=this.C[i],o=this.C[1-i],A=c.A,sk=SK(),d=o.x-c.x,s=Math.sign(d)||1,ad=Math.abs(d);A.t-=dt;
  if(A.t<=0){A.t=lerp(.45,.12,sk)*POP.rnd(.7,1.3);const band=POP.band(this.wins[i]-this.wins[1-i]);
   A.m=s;if(Math.random()<lerp(.35,.05,sk))A.m=Math.random()<.5?-s:0;
   const behind=s>0?c.x-this.L:this.R-c.x;                           // room behind me
   if(sk>.4&&behind<110&&Math.random()<sk)A.m=s;                       // edge awareness: get back to the middle
   if(ad<170&&c.cd<=0&&Math.random()<lerp(.4,.9,sk)*band)A.a=1;
   if(o.dash>0&&ad<210&&c.cd<=0&&Math.random()<lerp(.1,.6,sk))A.a=1}  // counter-shove (dodge)
  const r={l:A.m<0,r:A.m>0};if(A.a){r.tu=1;A.a=0}return r},

 update(dt){this.t+=dt;const C=this.C;
  if(this.state==='ready'){inp(this,0,dt);inp(this,1,dt);this.st-=dt;if(this.st<=0){this.state='go';sfx('click')}return}
  if(this.state==='over'){C.forEach(c=>{if(c.out){c.fv+=900*dt;c.fy=Math.min(70,c.fy+c.fv*dt);c.x+=c.v*dt*.3}});this.st-=dt;
   if(this.st<=0){if(this.wins[0]>=2||this.wins[1]>=2||this.t>40)return this.finish();this.round++;this.reset();this.state='ready';this.st=1.2}return}
  this.rt+=dt;const k=Math.min(3,Math.floor(this.rt/6));
  if(k>this.cracks){this.cracks=k;sfx('thud');POP.shake(.2);POP.pop('CRACK!',W/2,210,'#4cc9f0')}
  this.L+=(L0+k*CR-this.L)*Math.min(1,dt*6);this.R+=(R0-k*CR-this.R)*Math.min(1,dt*6);
  C.forEach((c,i)=>{const o=C[1-i],I=inp(this,i,dt),acc=(I.r?1:0)-(I.l?1:0),s=Math.sign(o.x-c.x)||1;
   c.face=s;c.cd-=dt;c.dash-=dt;
   if(c.dash<=0){c.v+=acc*850*dt;c.v*=1-.6*dt;c.v=POP.clamp(c.v,-400,400)}
   if(I.tu&&c.cd<=0){c.dash=.3;c.cd=1;c.v=s*560;sfx('jump')}
   c.x+=c.v*dt});
  const a=C[0],b=C[1],d=b.x-a.x,s=Math.sign(d)||1;
  /* Strength: a strong shover sends you further, a strong body slides back less */
  if(Math.abs(d)<64){const rv=(b.v-a.v)*s,ka=POP.sb(0,'str',.09),kb=POP.sb(1,'str',.09);
   if(rv<0){if(a.dash>0&&b.dash<=0){b.v=s*640*ka/kb;a.v*=.15;a.dash=0;sfx('bonk');POP.pop('SHOVE!',b.x,GY-130,POP.teams[0].col)}
    else if(b.dash>0&&a.dash<=0){a.v=-s*640*kb/ka;b.v*=.15;b.dash=0;sfx('bonk');POP.pop('SHOVE!',a.x,GY-130,POP.teams[1].col)}
    else if(a.dash>0&&b.dash>0){a.v=-s*380*kb/ka;b.v=s*380*ka/kb;a.dash=b.dash=0;sfx('bonk');POP.pop('CLASH!',(a.x+b.x)/2,GY-140,'#ffd23f')}
    else{const t=a.v;a.v=b.v*.9;b.v=t*.9}}
   const ov=64-Math.abs(d);a.x-=s*ov/2;b.x+=s*ov/2}
  const out=C.map(c=>c.x<this.L-8||c.x>this.R+8);
  if(out[0]||out[1]){this.state='over';this.st=1.8;sfx('splash');POP.shake(.25);
   C.forEach((c,i)=>{if(!out[i])return;c.out=true;c.fv=-160;POP.pop('SPLASH!',c.x,GY-60,'#4cc9f0')});
   if(out[0]!==out[1]){const L=out[0]?0:1;this.loser=L;this.wins[1-L]++;
    if(this.wins[1-L]>=2&&this.wins[L]===0)POP.die(L,'splash',C[L].x,GY+20,{word:'BRRR!'})}}
  else if(this.rt>20||this.t>44){this.state='over';this.st=.8;const m=(this.L+this.R)/2,da=Math.abs(a.x-m),db=Math.abs(b.x-m);
   if(Math.abs(da-db)>10){const L=da>db?0:1;this.loser=L;this.wins[1-L]++;POP.pop('TIME!',W/2,200,'#ffd23f')}}},
 finish(){if(this.done)return;this.done=true;const[w0,w1]=this.wins;this.result={winner:w0===w1?-1:w0>w1?0:1}},

 draw(){const C=this.C,P=POP.P,T=POP.T;bg(44);
  for(let k=0;k<this.cracks;k++)[L0+k*CR,R0-(k+1)*CR].forEach((x,j)=>{const y=GY+16+Math.sin(T*2+k+j)*4,x2=x+(j?1:-1)*(10+k*6);shp([[x2,y],[x2+CR-6,y+4],[x2+CR-12,y+22],[x2+4,y+18]],'#cfeefc',2)});
  slab(this.L,this.R);
  for(let k=1;k<=Math.min(3,this.cracks+1)&&this.state==='go';k++){if(this.rt%6>4.5){const x1=L0+k*CR,x2=R0-k*CR;[x1,x2].forEach(x=>shp([[x,GY],[x-6,GY+12],[x+4,GY+20],[x-2,GY+34]],null,2,false,'#2a7fbf'))}}
  C.forEach((c,i)=>{const ch=P[i].c,y=GY+c.fy;
   if(c.out&&c.fy>40){if(ch.dead)return;drawChar(ch,c.x,y,{pose:'jump',mood:'scared',dir:c.face});g.globalAlpha=.55;shp(rr(c.x-ch.w/2-22,y-ch.h-60,ch.w+44,ch.h+70,8),'#bfe9ff',3);g.globalAlpha=1;return}
   const edge=Math.min(c.x-this.L,this.R-c.x)<70;
   drawChar(ch,c.x,y,{pose:c.out?'jump':c.dash>0?'run':Math.abs(c.v)>90?'run':this.state==='over'&&!c.out?'cheer':'stand',mood:c.out?'scared':c.dash>0?'angry':edge?'scared':'grit',dir:c.face});
   if(c.dash>0)for(let k=1;k<4;k++)ln(c.x-c.face*(30+k*14),y-40-k*10,c.x-c.face*(60+k*14),y-40-k*10,3,'#fff')});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{for(let k=0;k<2;k++){const x=i?W-30-k*30:30+k*30;shp(ell(x,104,10,10,10),k<this.wins[i]?POP.teams[i].col:'#fff',3)}});
  txt(`Round ${this.round}`,W/2,72,28);
  if(this.state==='ready')txt(this.st>.4?`ROUND ${this.round}`:'GO!',W/2,220,64,'#fff','center',7);
  if(this.state==='go'){const left=6-this.rt%6;if(this.cracks<3)txt(`crack in ${left.toFixed(0)}`,W/2,104,20,'#2a7fbf')}}
});
})();
