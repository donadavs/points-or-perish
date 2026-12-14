/* Batch A3: Jawbreaker Jailbreak. Lick your way out of a giant candy ball. Gold stripe = 5x lick. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const TL=30,R0=150,RIN=72,LICK=.6,CX=[250,710],CY=300;
function vault(){g.fillStyle='#ffd6e8';g.fillRect(0,44,W,H);
 for(let x=-200;x<W+200;x+=70)shp([[x,44],[x+30,44],[x+230,H],[x+200,H]],'#ffc2dc',0);
 shp(rr(380,80,200,50,10),'#fff',3);txt('CANDY VAULT',480,106,26,'#e63946');
 shp(rr(420,140,120,170,6),'#adb5bd',3);shp(ell(480,225,40,40,16),'#ced4da',3);for(let k=0;k<6;k++){const a=k/6*Math.PI*2+POP.T*.2;ln(480,225,480+Math.cos(a)*34,225+Math.sin(a)*34,3)}
 shp([[-10,470],[W+10,470],[W+10,H+10],[-10,H+10]],'#c77dff',3);for(let x=0;x<W;x+=60)shp(ell(x+30,500,10,6,8),['#ff006e','#ffbe0b','#3a86ff'][(x/60)%3],2)}
function ball(x,y,r,gold,spin){g.save();g.globalAlpha=.5;shp(ell(x,y,r,r,28),'#ff8fab',3);g.restore();
 g.save();g.beginPath();g.arc(x,y,r-2,0,Math.PI*2);g.clip();
 const cols=['#fff','#4cc9f0','#ffbe0b','#80ed99'];
 for(let k=-4;k<=4;k++){const yy=y+k*r/3.2+((spin*20)%(r/3.2));g.globalAlpha=.35;shp([[x-r,yy-r*.25],[x+r,yy+r*.25],[x+r,yy+r*.25+r/9],[x-r,yy-r*.25+r/9]],cols[(k+8)%4],0)}
 g.globalAlpha=1;if(gold){const yy=y-r*.1;shp([[x-r,yy-r*.25],[x+r,yy+r*.25],[x+r,yy+r*.25+r/5],[x-r,yy-r*.25+r/5]],'#ffd60a',2)}
 g.restore();shp(ell(x-r*.4,y-r*.45,r*.18,r*.1,10),'rgba(255,255,255,.8)',0)}
POP.event({
 id:'jawbreaker_jailbreak',name:'Jawbreaker Jailbreak',where:'The Candy Vault',moves:0,act:'LICK',
 help:['Lick: mash W or Space','Lick: mash ↑'],
 blurb:'You are stuck inside a giant jawbreaker! Mash to lick your way out. When the gold stripe glows, a lick counts five times. First one free wins.',
 arena(){vault();ball(CX[0],CY,120,false,0);ball(CX[1],CY,120,false,0)},
 init(){this.t=0;this.r=[R0,R0];this.gold=[0,0];this.gn=[POP.rnd(2,4),POP.rnd(2,4)];this.end=null;this.win=-1;this.crumbs=[];this.A=[{},{}]},
 ai(i,dt){const a=this.A[i];
  if(this.gold[i]>0&&a.gw!==this.gn[i]){a.gw=this.gn[i];a.gHit=Math.random()<lerp(.2,.85,SK());a.gt=POP.rnd(.12,.3)}
  if(this.gold[i]>0&&a.gHit&&(a.gt-=dt)<=0){a.gHit=false;return{tu:1}}
  const lead=(this.r[1-i]-this.r[i])/R0,rate=lerp(4.5,8,SK())*POP.rnd(.9,1.1)*POP.band(Math.abs(lead)<.05?0:lead,.18);
  if(this.gold[i]>0&&!a.gHit)return{};       // missed the gold: freezes up for the window
  return Math.random()<rate*dt?{tu:1}:{}},
 update(dt){this.t+=dt;
  this.crumbs=this.crumbs.filter(c=>{c.t+=dt;c.x+=c.vx*dt;c.vy+=900*dt;c.y+=c.vy*dt;return c.t<1});
  if(this.end!==null){this.end+=dt;if(this.end>1.8){this.done=true;this.result={winner:this.win}}return}
  for(let i=0;i<2;i++){
   if(this.gold[i]>0){this.gold[i]-=dt;if(this.gold[i]<=0)this.gn[i]=this.t+POP.rnd(2,4)}
   else if(this.t>=this.gn[i]){this.gold[i]=.4*POP.sb(i,'foc',.4);/* Focus: the gold stripe glows a little longer for you */this.gn[i]=-this.t-1}
   const n=inp(this,i,dt).tu||0;
   for(let k=0;k<n;k++){const big=this.gold[i]>0;this.r[i]=Math.max(RIN,this.r[i]-LICK*(big?5:1)*POP.sb(i,'str',.15));/* Strength: bigger licks */
    if(big){this.gold[i]=0;this.gn[i]=this.t+POP.rnd(2,4);sfx('pop');this.crumbs.push(...Array.from({length:6},()=>({x:CX[i]+POP.rnd(-30,30),y:CY-this.r[i],vx:POP.rnd(-160,160),vy:POP.rnd(-320,-120),t:0,c:'#ffd60a'})))}
    else{if(Math.random()<.3)sfx('tick');if(Math.random()<.4)this.crumbs.push({x:CX[i]+POP.rnd(-20,20),y:CY-this.r[i]+4,vx:POP.rnd(-90,90),vy:POP.rnd(-200,-60),t:0,c:'#ff8fab'})}}}
  const free=[0,1].filter(i=>this.r[i]<=RIN);
  if(free.length||this.t>=TL){this.win=free.length===1?free[0]:this.r[0]<this.r[1]?0:this.r[1]<this.r[0]?1:-1;this.end=0;sfx('win');
   if(this.win>=0)for(let k=0;k<18;k++){const a=k/18*Math.PI*2;this.crumbs.push({x:CX[this.win]+Math.cos(a)*RIN,y:CY+Math.sin(a)*RIN,vx:Math.cos(a)*300,vy:Math.sin(a)*300-200,t:0,c:['#ff8fab','#4cc9f0','#ffbe0b','#fff'][k%4]})}}},
 draw(){const P=POP.P,T=POP.T;vault();
  for(let i=0;i<2;i++){const c=P[i].c,dir=i?-1:1,x=CX[i],r=this.r[i],out=this.end!==null&&this.win===i;
   const s=Math.min(1,100/((30+c.h)*(c.sz||1)));
   if(!out)shp(ell(x,470,r*.8,10,16),'rgba(0,0,0,.15)',0);
   drawChar(c,x,out?470:CY+48*s,{dir,s:out?1:s,pose:out?'cheer':'stand',mood:out?'happy':this.end!==null?'sad':'grit',talk:!out&&Math.sin(T*14+i)>0});
   if(!out){ball(x,CY,r,this.gold[i]>0,T*(i?-1:1));
    if(this.gold[i]>0)txt('GOLD! LICK!',x,CY-r-24,26,'#ffd60a','center',5)}
   txt(`${Math.round(100*(R0-r)/(R0-RIN))}%`,x,CY+R0+20,24,'#fff','center',4)}
  for(const c of this.crumbs)shp(ell(c.x,c.y,6,5,6),c.c,1.5);
  badge(0,12,56);badge(1,W-12,56,'right');
  const T0=POP.teams;bar(12,98,238,(R0-this.r[0])/(R0-RIN),T0[0].col);bar(W-250,98,238,(R0-this.r[1])/(R0-RIN),T0[1].col);
  txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,340,30,'#fff','center',4);
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} BREAKS FREE!`,W/2,410,38,'#ffd23f','center',6)}
});
})();
