/* Batch A6: Swing for the Fences. Tap at the back of each swing to pump higher, then hold and let go to fly. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const L=200,OM=Math.PI,G=1100,GY=312,A0=15,STEP=12,MAXP=5,WIN=.2,FENCE=615,TL=32,D2R=Math.PI/180;
const OX=120,OY=[140,410-GY*.88],SC=[1,.88],DX=[0,26];
const scr=(i,x,y)=>[OX+DX[i]+x*SC[i],OY[i]+y*SC[i]];
function park(){const gr=g.createLinearGradient(0,44,0,452);gr.addColorStop(0,'#74c0fc');gr.addColorStop(1,'#d0ebff');g.fillStyle=gr;g.fillRect(0,44,W,H);
 POP.cloud(520,110,.8);POP.cloud(820,90,.6);POP.hills(380,18,'#8ce99a',2);
 shp(rr(-10,410,W+20,H),'#69db7c',3);shp([[OX+80,420],[OX+FENCE+8,420],[OX+FENCE+8,H+10],[OX+60,H+10]],'#ffe066',3);
 for(let m=10;m<=70;m+=10){const x=OX+m*10;ln(x,470,x,430,2.5);shp([[x,430],[x+22,437],[x,444]],m%20?'#ff8787':'#4dabf7',2);txt(`${m}`,x,486,16)}
 const fx=OX+FENCE+10;for(let y=250;y<H;y+=22)ln(fx-6,y,fx+60,y,3,'#495057');for(let x=fx;x<fx+60;x+=14)ln(x,250,x,H,3,'#495057');txt('FENCE',fx+28,240,18,'#c92a2a');
 txt('PLAYGROUND OF PERIL',600,140,26,'#1864ab','center',0)}
function frame(){const [px,py]=scr(0,0,0);shp([[px-70,452],[px-8,py-6],[px+8,py-6],[px+70,452]],null,6,false,'#e8590c');ln(px-80,py-6,px+100,py-6,7,'#c92a2a')}
POP.event({
 id:'swingset_launch',turns:true,name:'Swing for the Fences',where:'Playground of Peril',moves:0,act:'PUMP',
 help:['Tap W at the back to pump, hold then let go to fly','Tap ↑ at the back to pump, hold then let go to fly'],
 touch:'Tap PUMP at the back. Then hold, and let go to fly',
 blurb:'Tap when your swing is all the way at the back to swing higher (5 pumps max, but tap at the wrong time 3 times and you get tangled). Then HOLD the button and let go on the way up to fly. Furthest landing wins!',
 arena(){park();frame()},
 init(){this.t=0;this.tt=0;this.sw=0;this.who=0;this.end=null;this.win=-1;POP.turn&&POP.turn(0);
  this.S=[0,1].map(i=>({A:A0*D2R,ph:0,pumps:0,bad:0,pt:null,pph:0,fly:false,x:0,y:0,vx:0,vy:0,done:false,dist:0,note:'',tang:false,dead:false,flash:0}));this.A=[{},{}]},
 ai(i,dt){const s=this.S[i],a=this.A[i];if(s.fly||s.done||i!==this.who)return{};const now=this.t;
  if(a.on){if(now>=a.off){a.on=false;a.plan=null;return{u:false}}return{u:true}}
  if(!a.plan){const band=1;/* no rubber band: the two goes are now one after the other */
   if(s.pumps<MAXP&&s.bad<2||s.pumps<3){const back=((1.5*Math.PI-(s.ph%(2*Math.PI)))%(2*Math.PI)+2*Math.PI)%(2*Math.PI)/OM;
    const e=(lerp(.25,.04,SK())+.05)*band;a.plan={on:now+back+POP.rnd(-e,e),off:.1}}
   else{const th=(s.A*.45/D2R+POP.rnd(-1,1)*(lerp(25,4,SK())+7)*band)*D2R,phs=Math.asin(POP.clamp(th/s.A,-.99,.99));
    const cur=s.ph%(2*Math.PI);let d=((phs-cur)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);if(d/OM<.65)d+=2*Math.PI;
    a.plan={on:now+d/OM-.6,off:.6}}}
  if(now>=a.plan.on){a.on=true;a.off=now+a.plan.off;return{u:true,tu:1}}
  return{}},
 update(dt){this.t+=dt;this.tt+=dt;
  if(this.S[this.who].done&&this.who===0&&!this.S[1].done&&(this.sw+=dt)>1.4){this.who=1;this.tt=0;POP.turn&&POP.turn(1)}
  for(let i=0;i<2;i++){const s=this.S[i];s.flash=Math.max(0,s.flash-dt);
   if(s.done||i!==this.who){inp(this,i,dt);continue}
   if(s.fly){s.vy+=G*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.x>=FENCE&&!s.dead){s.x=FENCE;s.vx=-60;s.dead=true;s.note='SPLAT! Into the fence!';POP.die(i,'squash',scr(i,FENCE-20,0)[0],i?410:452,{s:SC[i],word:'CLANG!'});POP.shake(.4)}
    if(s.y>=GY){s.y=GY;s.done=true;s.dist=Math.max(0,(s.dead?s.proj:s.x)/10);if(s.x<=0)s.note='BACKWARDS!';sfx('thud')}
    continue}
   if(s.tang){continue}
   s.ph+=OM*dt;const I=inp(this,i,dt);
   if(I.tu&&s.pt===null){s.pt=this.t;s.pph=s.ph}
   const held=s.pt!==null?this.t-s.pt:0;
   if(s.pt!==null&&!I.u){
    if(held<.35&&s.pumps<MAXP){const off=((s.pph%(2*Math.PI))-1.5*Math.PI)/OM,win=WIN*POP.sb(i,'foc',.35);/* Focus: a wider pump window */
     if(Math.abs(off)<=win){s.pumps++;s.A+=STEP*D2R*(1-Math.abs(off)/win*.45);s.flash=.4;sfx('jump')}else{s.bad++;sfx('bonk');s.note='Bad pump!';s.flash=-.4;if(s.bad>=3){s.tang=true;s.done=true;s.dist=0;s.note='TANGLED!';sfx('thud')}}}
    else if(held>=.5)this.launch(i);
    s.pt=null}
   if(this.tt>TL-6&&!s.fly&&!s.done){s.note='Slipped off!';this.launch(i)}}
  if(this.end===null&&this.S.every(s=>s.done)){this.end=0;const d=this.S.map(s=>s.dist);this.win=d[0]>d[1]?0:d[1]>d[0]?1:-1;sfx('win')}
  if(this.end!==null){this.end+=dt;if(this.end>1.8){this.done=true;this.result={winner:this.win}}}},
 /* where a let-go right now would land (used by the Cunning hint) */
 proj(s){const th=s.A*Math.sin(s.ph),w=s.A*OM*Math.cos(s.ph),x=L*Math.sin(th),y=L*Math.cos(th),vx=L*Math.cos(th)*w,vy=-L*Math.sin(th)*w,ft=(-vy+Math.sqrt(vy*vy+2*G*(GY-y)))/G;return x+vx*ft},
 launch(i){const s=this.S[i],th=s.A*Math.sin(s.ph),w=s.A*OM*Math.cos(s.ph);
  s.fly=true;s.x=L*Math.sin(th);s.y=L*Math.cos(th);s.vx=L*Math.cos(th)*w;s.vy=-L*Math.sin(th)*w;sfx('jump');
  const ft=(-s.vy+Math.sqrt(s.vy*s.vy+2*G*(GY-s.y)))/G;s.proj=s.x+s.vx*ft},
 draw(){const P=POP.P,T=POP.T;park();
  [1,0].forEach(i=>{const s=this.S[i],c=P[i].c,sc=SC[i];
   const th=s.tang?0:s.A*Math.sin(s.ph),[px,py]=scr(i,0,0),sx=px+L*sc*Math.sin(th),sy=py+L*sc*Math.cos(th);
   if(i===0)frame();
   ln(px,py,sx,sy,3);if(!s.fly)ln(px+6,py,sx+6,sy,3);shp(rr(sx-26*sc,sy-4,52*sc,10,3),'#868e96',2.5);
   const won=this.end!==null&&this.win===i;
   if(s.tang){for(let k=0;k<5;k++)shp(ell(sx,sy-40-k*12,30*sc,8,10),null,2,true,'#495057');drawChar(c,sx,sy+6,{s:sc*.9,mood:'angry'});txt('TANGLED!',sx,sy-130,24,'#e63946','center',4)}
   else if(!s.fly)drawChar(c,sx,sy+6,{s:sc*.9,mood:s.pt!==null&&this.t-s.pt>=.5?'surprised':'happy',pose:s.pt!==null&&this.t-s.pt>=.5?'pull':'stand'});
   else{const [x,y]=scr(i,s.x,s.y);drawChar(c,x,y,{s:sc,pose:s.done?(s.dead?'splat':won?'cheer':'stand'):'jump',mood:s.dead?'sad':s.done?(won?'happy':'surprised'):'surprised'});
    if(s.done){txt(`${s.dist.toFixed(1)}m`,x,y-(70+c.h)*sc,26,'#fff','center',4);if(s.note)txt(s.note,x,y-(98+c.h)*sc,18,'#e63946','center',3)}}
   /* Cunning: a sharp swinger can judge where they would land if they let go now (red past the fence) */
   if(!s.fly&&!s.tang&&!s.done&&i===this.who&&POP.P[i].ctrl!=='cpu'&&POP.stat(i,'cun')>1){const px2=this.proj(s),[mx,my]=scr(i,Math.max(0,Math.min(FENCE+40,px2)),GY),bad=px2>=FENCE;g.globalAlpha=.25+.55*(POP.stat(i,'cun')-2)/3;shp(ell(mx,my,14*sc,5,10),bad?'#ff4d4d':'#06d6a0',2);g.globalAlpha=1}
   /* holding: say when a let-go lands well, and when it would hit the fence */
   if(!s.fly&&!s.tang&&!s.done&&i===this.who&&POP.me(i)&&s.pt!==null&&this.t-s.pt>=.5){const p=this.proj(s);let mx=0;for(let k=0;k<14;k++)mx=Math.max(mx,this.proj({A:s.A,ph:k*.1}));
    if(p>=FENCE)POP.cue('TOO FAR!',sx+90,sy-120*sc,'#e63946',22);else if(p>Math.min(mx,FENCE)*.8)POP.cue('LET GO!',sx+90,sy-120*sc)}
   if(!s.fly&&!s.tang){const back=Math.abs((((s.ph%(2*Math.PI))-1.5*Math.PI)/OM));
    if(s.pumps<MAXP&&back<WIN&&POP.P[i].ctrl!=='cpu'&&i===this.who)txt('PUMP!',sx-30,sy-90*sc,26,'#ffd23f','center',4);
    if(s.flash>0)txt('WHEE!',sx,sy-110*sc,22,'#2f9e44','center',3);if(s.flash<0)txt('oops',sx,sy-110*sc,22,'#e63946','center',3)}});
  badge(0,12,56);badge(1,W-12,56,'right');
  for(let i=0;i<2;i++){const s=this.S[i],x0=i?W-232:20;
   for(let k=0;k<MAXP;k++)shp(ell(x0+k*30+10,108,10,10,10),k<s.pumps?POP.teams[i].col:'#fff',2.5);
   for(let k=0;k<s.bad;k++)txt('x',x0+170+k*16,108,22,'#e63946');
   if(s.pumps>=MAXP&&!s.fly&&!s.done)txt('HOLD, then let go!',x0+100,134,18,'#111')}
  if(!this.S[this.who].fly&&!this.S[this.who].done)txt(`${P[this.who].c.name}: ${Math.max(0,TL-6-this.tt).toFixed(0)}s`,W/2,190,26,POP.teams[this.who].col,'center',3);
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} FLIES FURTHEST!`,W/2,240,36,'#ffd23f','center',6)}
});
})();
