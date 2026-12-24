/* Batch C3: Kaboom Bowling. Stop the aim meter, then the power meter. Red pins explode. Too much power and the ball comes back for you. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp}=POP;
const TOP=200,BOT=530,TW=280,BW=420,N=7,TURNS=6;
const tri=u=>{u=((u%1)+1)%1;return u<.5?u*2:2-u*2};            // 0..1..0 meter
const laneX=(a,y)=>{const f=(y-TOP)/(BOT-TOP),w=lerp(TW,BW,f);return W/2-w/2+a*w};   // a: 0..1 across the lane
const slotA=k=>(k+.5)/N;
function bg(top){const gr=g.createLinearGradient(0,top,0,H);gr.addColorStop(0,'#2b1d3f');gr.addColorStop(1,'#4b2e5e');g.fillStyle=gr;g.fillRect(0,top,W,H);
 for(let k=0;k<8;k++){const x=40+k*125;shp([[x,top+20],[x+30,top+20],[x+40,top+60],[x-10,top+60]],k%2?'#ffd23f':'#ff7aa2',2)}
 if(!top)txt('LANES OF RUIN',W/2,120,30,'#ffd23f','center',4);
 [[-10,W/2-BW/2-40],[W/2+BW/2+40,W+10]].forEach(([a,b])=>shp([[a,TOP-30],[b,TOP-30],[b,H+10],[a,H+10]],'#3a2a4a',2));
 shp([[W/2-TW/2-30,TOP-30],[W/2+TW/2+30,TOP-30],[W/2+BW/2+40,H+10],[W/2-BW/2-40,H+10]],'#22162e',3);
 shp([[W/2-TW/2,TOP-30],[W/2+TW/2,TOP-30],[W/2+BW/2,H+10],[W/2-BW/2,H+10]],'#e0b070',3);
 for(let k=1;k<10;k++){const a=k/10;ln(laneX(a,TOP-30),TOP-30,laneX(a,H),H,1,'#c79652')}
 for(let k=0;k<5;k++){const a=.3+k*.1;shp([[laneX(a,430)-6,430],[laneX(a,430)+6,430],[laneX(a,430),418]],'#7b4b2a',1.5)}}
function pin(x,y,red,s=1,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
 shp([[-6,0],[-10,-14],[-5,-26],[-4,-32],[-7,-40],[0,-46],[7,-40],[4,-32],[5,-26],[10,-14],[6,0]],red?'#ff4d4d':'#fffdf5',2.5);
 ln(-5,-30,5,-30,2.5,red?'#111':'#e63946');if(red)txt('!',0,-16,14,'#fff');g.restore()}

POP.event({
 id:'explosive_bowling',turns:true,name:'Kaboom Bowling',where:'Lanes of Ruin',moves:0,act:'ROLL',
 help:['W or Space: stop aim, then stop power','↑: stop aim, then stop power'],
 touch:'Tap ROLL to stop the aim, tap again to stop the power',
 blurb:'Bowling, but the red pins explode! Tap once to stop the aim and again to stop the power. Fill the power bar past the red line and the ball bounces right back at you. Most pins after three rolls wins.',
 arena(){bg(0);for(let k=0;k<N;k++)pin(laneX(slotA(k),TOP+18)-0,TOP+18+(k%2)*10,k===2||k===5)},

 init(){this.t=0;this.turn=0;this.sc=[0,0];this.rolls=[[],[]];this.fx=[];this.newTurn()},
 newTurn(){this.who=this.turn%2;POP.turn&&POP.turn(this.who,{label:`Roll ${Math.floor(this.turn/2)+1} of ${TURNS/2}`});this.ph='aim';this.pt=0;this.aim=null;this.pow=null;this.mt=Math.random();this.ball=null;this.plan=null;
  const reds=new Set();while(reds.size<2)reds.add(Math.floor(Math.random()*N));
  this.pins=Array.from({length:N},(_,k)=>({k,red:reds.has(k),down:false,dt:0,dx:0}));
  this.spd=1+this.turn*.09},

 ai(i,dt){if(i!==this.who||this.pt<.5)return{};const sk=SK();
  if(!this.plan){const lead=this.sc[i]-this.sc[1-i],band=POP.band(lead,.5);
   let best=3,bv=-1;for(let k=0;k<N;k++){const v=this.knock(slotA(k),.85).length+Math.random()*.5;if(v>bv){bv=v;best=k}}
   const ae=lerp(.25,.04,sk),pe=lerp(.2,.05,sk);
   this.plan={a:POP.clamp(slotA(best)+POP.rnd(-ae,ae),0,1),p:POP.clamp(lerp(.79,.87,sk)+POP.rnd(-pe,pe),0,1)}}
  const m=this.meter(),goal=this.ph==='aim'?this.plan.a:this.ph==='power'?this.plan.p:null;
  return goal!=null&&Math.abs(m-goal)<.035*this.spd?{tu:1}:{}},

 meter(){return tri(this.mt)},
 knock(a,p){const s=a*N-.5,r=.25+1.5*Math.min(p,.95),hit=new Set();
  for(let k=0;k<N;k++)if(Math.abs(k-s)<=r)hit.add(k);
  let grow=true;while(grow){grow=false;for(const k of [...hit])if(this.pins[k].red)for(const j of [k-1,k+1])if(j>=0&&j<N&&!hit.has(j)){hit.add(j);grow=true}}
  return [...hit]},

 update(dt){this.t+=dt;this.pt+=dt;const i=this.who,I=[inp(this,0,dt),inp(this,1,dt)][i],tap=I.tu&&this.pt>.4;
  this.fx=this.fx.filter(f=>(f.t+=dt)<.8);
  if(this.ph==='aim'||this.ph==='power'){this.mt+=dt*(this.ph==='aim'?.75:.95)*this.spd*POP.sb(i,'foc',-.18);/* Focus: the meters move slower for you */
   if(tap||this.pt>6.5){sfx('click');if(this.ph==='aim'){this.aim=this.meter();this.ph='power';this.mt=POP.rnd(0,.03);this.pt=.4}
    else{this.pow=this.meter();this.ph='roll';this.pt=0;this.ball={u:0,back:this.pow>.95};sfx('thud')}}}
  else if(this.ph==='roll'){const b=this.ball,sp=.55+this.pow*.9;
   if(!b.hit){b.u+=dt*sp;if(b.u>=1){b.hit=true;b.u=1;
     const ks=this.knock(this.aim,this.pow);ks.forEach(k=>{const p=this.pins[k];p.down=true;p.dx=(k-(this.aim*N-.5))||POP.rnd(-1,1)});
     if(ks.some(k=>this.pins[k].red)){sfx('die');POP.shake(.3);POP.pop('KABOOM!',laneX(this.aim,TOP),TOP-40,'#ff7b00');
      ks.filter(k=>this.pins[k].red).forEach(k=>this.fx.push({x:laneX(slotA(k),TOP+18),y:TOP,t:0}))}else sfx('bonk');
     this.got=b.back?0:ks.length}}
   else if(b.back){b.u-=dt*1.6;if(b.u<=0&&!b.sq){b.sq=true;POP.die(i,'squash',W/2,BOT,{word:'SPLAT!'});this.pt=0;this.ph='show'}}
   else{this.pins.forEach(p=>{if(p.down)p.dt+=dt});if(this.pins.every(p=>!p.down||p.dt>.5)){this.ph='show';this.pt=0}}}
  else if(this.ph==='show'){this.pins.forEach(p=>{if(p.down)p.dt+=dt});
   if(this.pt>1.1){this.sc[i]+=this.got||0;this.rolls[i].push(this.ball.back?'X':this.got);
    do{this.turn++}while(this.turn<TURNS&&POP.P[this.turn%2].c.dead);
    if(this.turn>=TURNS)return this.finish();this.newTurn()}}},
 finish(){if(this.done)return;this.done=true;const d=POP.P.map(p=>p.c.dead);
  if(d[0]!==d[1])this.result={winner:d[0]?1:0};else{const[a,b]=this.sc;this.result={winner:a===b?-1:a>b?0:1}}},

 draw(){const P=POP.P,T=POP.T,i=this.who;bg(44);
  this.pins.forEach(p=>{const x=laneX(slotA(p.k),TOP+18),y=TOP+18+(p.k%2)*10;if(p.down){const u=Math.min(1,p.dt*2.5);pin(x+p.dx*30*u,y-Math.sin(u*Math.PI)*40,p.red,1,p.dx*1.4*u+(p.dx>=0?1:-1)*u*.8)}else pin(x,y,p.red)});
  this.fx.forEach(f=>{const r=20+f.t*120;g.globalAlpha=1-f.t/.8;shp(ell(f.x,f.y,r,r*.7,14),'#ffb703',3);shp(ell(f.x,f.y,r*.55,r*.4,12),'#ff4d4d',0);g.globalAlpha=1});
  const b=this.ball;
  if(b&&!b.sq){const y=lerp(BOT-30,TOP+20,b.u),x=lerp(W/2,laneX(this.aim,y),b.u),r=lerp(20,10,b.u);shp(ell(x,y,r,r,14),'#3a0ca3',3);shp(ell(x-r*.3,y-r*.35,r*.18,r*.18,6),'#fff',0)}
  [0,1].forEach(j=>{const c=P[j].c,me=j===i,x=me?W/2:j?W-90:90;
   if(c.dead){drawChar(c,x,BOT+6,{pose:'splat',s:me?1:.85});return}
   drawChar(c,x,BOT,{pose:me&&this.ph==='roll'?'pull':me?'stand':'stand',mood:me&&b&&b.back&&b.hit?'scared':me?'grit':'happy',s:me?1:.85,dir:j?-1:1})});
  if(this.ph==='aim'||this.aim!=null){const y=330,m=this.ph==='aim'?this.meter():this.aim;
   shp(rr(W/2-150,y-10,300,20,8),'#fff',3);ln(laneX(0,y)-0,y-14,laneX(0,y),y+14,0);
   const mx=W/2-150+m*300;shp([[mx-10,y-24],[mx+10,y-24],[mx,y-8]],POP.teams[i].col,2.5);if(this.ph==='aim')txt('AIM',W/2,y+26,22,'#fff','center',4)}
  if(this.ph==='power'||this.pow!=null){const x=W/2+BW/2+90,y0=470,h=250,m=this.ph==='power'?this.meter():this.pow;
   shp(rr(x,y0-h,34,h,8),'#fff',3);shp(rr(x,y0-h*.92,34,h*.17,0),'#06d6a0',0);shp(rr(x,y0-h,34,h*.05,0),'#ff4d4d',0);
   shp(rr(x+3,y0-h*Math.min(1,m),28,Math.max(6,h*Math.min(1,m)),6),POP.teams[i].col,2.5);txt('POWER',x+17,y0+22,20,'#fff','center',4)}
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(j=>{for(let k=0;k<3;k++){const x=j?W-150+k*46:12+k*46,r=this.rolls[j][k];shp(rr(x,98,40,32,6),j===i&&k===this.rolls[j].length?'#fff3b0':'#fff',2.5);if(r!==undefined)txt(String(r),x+20,115,22,r==='X'?'#e63946':'#111')}
   txt(`${this.sc[j]}`,j?W-170:160,115,30,POP.teams[j].col,'center',4)});
  txt(`${P[i].c.name}'s roll`,W/2,TOP-48,26,'#fff','center',4)}
});
})();
