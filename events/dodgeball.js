/* Batch C2: Dodge or Dent. Lob balls at the other half, dodge theirs, catch one to turn it around. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp}=POP;
const GY=452,MID=480,LIM=[[60,420],[540,900]],FLY=.85,HR=38,SPD=300;
function bg(top){const gr=g.createLinearGradient(0,top,0,430);gr.addColorStop(0,'#f6d8ae');gr.addColorStop(1,'#e9b97a');g.fillStyle=gr;g.fillRect(0,top,W,H);
 for(let r=0;r<3;r++){const y=top+60+r*44;shp(rr(20,y,W-40,30,4),['#c0392b','#2f80ed','#27ae60'][r],2.5);for(let x=50;x<W-40;x+=90)shp(ell(x+(r%2)*40,y-4,9,9,8),'#ffe8cc',2)}
 shp([[-10,top+210],[W+10,top+210],[W+10,430],[-10,430]],'#d9a066',2);txt('THE DENT DOME',W/2,top+240,26,'#7a3e12');
 shp(rr(-10,430,W+20,130),'#e0a95f',3);for(let x=-40;x<W;x+=64)ln(x,430,x+30,H,1.5,'#b27a3c');
 ln(60,470,900,470,3,'#fff');ln(MID,430,MID,H,3,'#fff');shp(ell(MID,480,60,14,16),null,3,true,'#fff')}
function net(){ln(MID,300,MID,452,6,'#555');const sag=Math.sin(POP.T*2)*3;shp([[MID-6,300],[MID-8,340+sag],[MID-4,380]],null,3,false,'#333');for(let y=306;y<380;y+=12)ln(MID-10,y,MID+10,y+sag/3,1.5,'#333')}
function ball(x,y,r=13){shp(ell(x,y,r,r,12),'#e63946',2.5);ln(x-r*.6,y-r*.3,x+r*.6,y-r*.3,1.5,'#fff')}

POP.event({
 id:'dodgeball',name:'Dodge or Dent',where:'The Dent Dome',moves:1,act:'THROW',
 help:['A/D dodge, W or Space throw (tap as a ball lands to catch)','←/→ dodge, ↑ throw (tap as a ball lands to catch)'],
 blurb:'Dodgeball in the Dent Dome. Lob balls at the other side and dodge the ones coming at you. Tap THROW just as a ball lands on you to catch it! Three dents and you are out, and if you never landed one, you go flying!',
 arena(){bg(0);net()},

 init(){this.t=0;this.end=-1;this.B=[];
  this.C=[0,1].map(i=>({x:i?720:240,mv:0,balls:1,sp:.8,hits:0,inv:0,catchT:0,thr:0,lead:.5,A:{t:0,m:0,goal:i?720:240,dodge:null,catch:false}}))},

 ai(i,dt){const c=this.C[i],o=this.C[1-i],A=c.A,sk=SK(),[a,b]=LIM[i],r={};c.lead=lerp(0,.8,sk);A.t-=dt;
  const inc=this.B.find(q=>q.to===i&&!q.done);
  if(inc){if(A.dodge!==inc){A.dodge=inc;inc.react=lerp(.68,.15,sk)*POP.rnd(.8,1.3);A.catch=sk>.55&&Math.random()<lerp(0,.45,sk);
    A.wrong=Math.random()<lerp(.4,0,sk)}
   if(inc.t>inc.react){if(A.catch&&Math.abs(c.x-inc.tx)<HR-6){if(inc.fly-inc.t<.1)r.tu=1;return r}
    const room=c.x-a>b-c.x?-1:1;let away=c.x<inc.tx?-1:1;if(c.x-a<60)away=1;if(b-c.x<60)away=-1;if(A.wrong)away=-away;
    if(Math.abs(c.x-inc.tx)<HR+30){r.l=away<0;r.r=away>0}else if(room)A.goal=c.x}}
  else A.dodge=null;
  if(!inc||inc.t<=inc.react){if(A.t<=0){A.t=POP.rnd(.6,1.4);A.goal=POP.rnd(a+30,b-30)}
   if(Math.abs(A.goal-c.x)>12){r.l=A.goal<c.x;r.r=A.goal>c.x}}
  const lead=o.hits-c.hits;if(c.balls>0&&!inc&&Math.random()<lerp(.7,1.5,sk)*POP.band(lead)*dt)r.tu=1;
  return r},

 update(dt){this.t+=dt;const C=this.C;
  if(this.end>=0){this.end-=dt;this.B.forEach(q=>q.t+=dt);if(this.end<=0)this.finish();return}
  C.forEach((c,i)=>{const I=inp(this,i,dt),[a,b]=LIM[i];c.inv-=dt;c.catchT-=dt;c.thr-=dt;
   c.mv=(I.r?1:0)-(I.l?1:0);c.x=POP.clamp(c.x+c.mv*SPD*dt,a,b);
   if(c.balls<3){c.sp-=dt;if(c.sp<=0){c.balls++;c.sp=1.5}}
   if(I.tu){c.catchT=.15*POP.sb(i,'foc',.25);/* Focus: a longer catch window */const o=C[1-i];
    if(c.balls>0&&c.thr<=0){c.balls--;c.thr=.3;const[oa,ob]=LIM[1-i],tx=POP.clamp(o.x+o.mv*SPD*FLY*c.lead,oa,ob);
     this.B.push({from:i,to:1-i,x0:c.x,tx,t:0,done:false,fly:FLY*POP.sb(i,'str',-.06)})/* Strength: harder, faster throws */;sfx('jump')}}});
  this.B.forEach(q=>{q.t+=dt;if(q.done||q.t<q.fly)return;q.done=true;const v=C[q.to],th=C[q.from];
   if(Math.abs(v.x-q.tx)<HR){
    if(v.catchT>0){q.caught=true;v.balls=Math.min(3,v.balls+1);sfx('pop');POP.pop('CATCH!',v.x,GY-130,'#06d6a0');this.dent(q.from,th.x)}
    else if(v.inv<=0){q.hit=true;this.dent(q.to,v.x)}}
   else sfx('thud')});
  this.B=this.B.filter(q=>q.t<q.fly+.8);
  if(this.end<0&&this.t>40){this.end=.6}},
 dent(i,x){const c=this.C[i];c.hits++;c.inv=.5;sfx('bonk');POP.shake(.15);POP.pop(c.hits>=3?'OUT!':'DENT!',x,GY-120,'#ff4d4d');
  if(c.hits>=3&&this.end<0){if(this.C[1-i].hits===0)POP.die(i,'blast',x,GY,{word:'OUT!',dir:i?-1:1});else{POP.hurt(i,2,'ko');POP.pop('OUT!',x,GY-150,'#ff4d4d')}this.end=1.6}else POP.hurt(i,.6,'pain')},
 finish(){if(this.done)return;this.done=true;const[a,b]=this.C.map(c=>c.hits);this.result={winner:a===b?-1:a<b?0:1}},

 draw(){const C=this.C,P=POP.P,T=POP.T;bg(44);
  this.B.forEach(q=>{if(q.done)return;const u=q.t/q.fly;g.globalAlpha=.25+.5*u;shp(ell(q.tx,GY+4,18+u*16,6+u*3,12),'rgba(0,0,0,.6)',0);g.globalAlpha=1});
  C.forEach((c,i)=>{for(let k=0;k<c.balls;k++)ball(c.x+(i?1:-1)*(34+k*20),GY-10,10)});
  net();
  C.forEach((c,i)=>{const ch=P[i].c,dead=ch.dead,flick=c.inv>0&&Math.floor(T*20)%2;if(flick)g.globalAlpha=.5;
   const inc=this.B.some(q=>q.to===i&&!q.done&&Math.abs(c.x-q.tx)<HR+20);
   drawChar(ch,c.x,dead?GY+10:GY,{pose:dead?'splat':c.thr>0?'pull':c.mv?'run':this.end>=0&&C[1-i].hits>=3?'cheer':'stand',mood:c.hits>=2?'scared':inc?'surprised':c.inv>0?'angry':'grit',dir:i?-1:1});
   g.globalAlpha=1;if(c.catchT>0)shp(ell(c.x,GY-60,30,30,14),null,3,true,'#06d6a0')});
  this.B.forEach(q=>{let u=Math.min(1,q.t/FLY),x,y;
   if(!q.done){x=lerp(q.x0,q.tx,u);y=lerp(GY-60,GY-50,u)-Math.sin(Math.PI*u)*170}
   else if(q.caught)return;else{const k=(q.t-q.fly)/.8;x=q.tx+(q.to?1:-1)*k*160;y=GY-50-Math.abs(Math.sin(k*Math.PI*2))*60*(1-k)+k*30}
   ball(x,y)});
  /* a ball is about to land on the player: the ring closes in, tap when it goes green to catch it (or step aside) */
  this.B.forEach(q=>{const c=C[q.to],left=q.fly-q.t;if(q.done||!POP.me(q.to)||Math.abs(c.x-q.tx)>=HR||left>.55||c.catchT>0)return;shp(ell(c.x,GY-60,30+left*90,30+left*90,18),null,4,true,left<.15?'#2f9e44':'#ffd23f');});
  badge(0,12,56);badge(1,W-12,56,'right');
  C.forEach((c,i)=>{for(let k=0;k<3;k++){const x=i?W-30-k*30:30+k*30;shp(ell(x,104,10,10,10),k<c.hits?'#ff4d4d':'#fff',3)}});
  txt(`${Math.max(0,40-this.t).toFixed(0)}s`,W/2,72,28)}
});
})();
