/* Batch A2: Spicy Taco Tummy. Mash to eat tacos, but the queasy meter rises. Burst and you're out. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const TL=25,CX=[250,710];
const cost=(n,t)=>9+2*Math.floor(n/3)+t*.12;             // queasy added per bite (hotter tacos over time)
function diner(){g.fillStyle='#ffe8c2';g.fillRect(0,44,W,H);
 for(let x=0;x<W;x+=48)g.fillStyle=(x/48)%2?'#ffd6a5':'#ffe8c2',g.fillRect(x,44,48,250);
 shp(rr(330,90,300,60,10),'#e63946',3);txt('HOT SAUCE DINER',480,121,30,'#fff','center',4);
 for(const [x,c] of [[110,'#ff6b1a'],[850,'#ffd23f']]){shp(rr(x-14,200,28,60,6),c,3);shp(rr(x-8,184,16,18,3),'#fff',2);txt('HOT',x,232,14)}
 shp(rr(-10,372,W+20,26,4),'#e0e0e0',3);shp(rr(-10,396,W+20,H),'#2a9d8f',3);
 for(let x=0;x<W;x+=60)shp(rr(x,410,30,30,0),'#21867a',0)}
function taco(x,y,s=1,bite=0){shp([[x-26*s,y],[x+26*s,y],[x+20*s,y-18*s],[x,y-24*s],[x-20*s,y-18*s]],'#f4c95d',2.5);
 for(let k=-2;k<=2;k++)shp(ell(x+k*9*s,y-20*s,6*s,5*s,6),k%2?'#80b918':'#e63946',1.5);
 if(bite)shp(ell(x+22*s,y-14*s,10*s*bite,9*s*bite,8),'#ffe8c2',0)}
POP.event({
 id:'taco_tummy',name:'Spicy Taco Tummy',where:'Hot Sauce Diner',moves:0,act:'EAT',
 help:['Eat: tap W or Space','Eat: tap ↑'],
 blurb:'Tap to gobble tacos, but every bite makes your tummy queasier. Stop and let it cool down, or BLEURGH! Most tacos when time runs out wins.',
 arena(){diner();for(let k=0;k<5;k++){taco(150+k*12,370-k*14);taco(800-k*12,370-k*14)}},
 init(){this.t=0;this.g=[0,0];this.n=[0,0];this.q=[0,0];this.burst=[null,null];this.end=null;this.win=-1;this.chew=[0,0];this.A=[{w:0},{w:0}]},
 ai(i,dt){const a=this.A[i],c=cost(this.n[i],this.t);if(this.burst[i]!==null)return{};
  if(a.w>0){a.w-=dt;return{}}
  a.r=(a.r||0)-dt;if(a.r<=0){a.r=.6;a.e=POP.rnd(-1,1)*lerp(22,2,SK())}          // misjudges its own tummy (less with skill)
  const lead=this.n[i]-this.n[1-i],th=lerp(84,97,SK())+(lead>=1?-6:lead<=-1?4:0);
  if(this.q[i]+a.e+c<th&&Math.random()<lerp(3,7,SK())*dt){a.w=POP.rnd(.05,.15);return{tu:1}}return{}},
 update(dt){this.t+=dt;
  if(this.end!==null){this.end+=dt;if(this.end>1.6){this.done=true;this.result={winner:this.win}}return}
  for(let i=0;i<2;i++){this.chew[i]=Math.max(0,this.chew[i]-dt);if(this.burst[i]!==null)continue;
   const n=inp(this,i,dt).tu||0;
   for(let k=0;k<n&&this.burst[i]===null;k++){this.q[i]+=cost(this.n[i],this.t)*POP.rnd(.85,1.15)*POP.sb(i,'str',-.15);/* Strength: a tough tummy gets queasy slower */this.n[i]+=.25;this.chew[i]=.25;sfx('pop');
    if(this.q[i]>=100){this.q[i]=100;this.burst[i]=this.n[i]-.25;POP.die(i,'goo',CX[i],372,{word:'BLEURGH!'});POP.shake(.4)}}
   if(this.burst[i]===null)this.q[i]=Math.max(0,this.q[i]-(6+.3*this.q[i])*dt)}
  const b=this.burst;
  if((b[0]!==null&&b[1]!==null)||(b[0]===null)!==(b[1]===null)||this.t>=TL){
   if(b[0]!==null&&b[1]===null)this.win=1;else if(b[1]!==null&&b[0]===null)this.win=0;
   else{const s0=b[0]??this.n[0],s1=b[1]??this.n[1];this.win=s0>s1?0:s1>s0?1:-1}
   this.end=0;sfx(this.win<0?'thud':'win')}},
 draw(){const P=POP.P,T=POP.T;diner();
  for(let i=0;i<2;i++){const c=P[i].c,dir=i?-1:1,x=CX[i],q=this.q[i]/100,dead=this.burst[i]!==null;
   const mood=dead?'sad':this.end!==null&&this.win===i?'happy':q>.75?'scared':q>.45?'grit':'happy';
   g.save();if(q>.6&&!dead)g.translate(Math.sin(T*40)*q*4,0);
   drawChar(c,x,372,{dir,pose:this.end!==null&&this.win===i?'cheer':'stand',mood,talk:this.chew[i]>0});g.restore();
   if(q>.5&&!dead){g.save();g.globalAlpha=(q-.5)*.8;shp(ell(x,372-(30+c.h/2)*(c.sz||1),c.w*.6*(c.sz||1)+10,c.h*.6*(c.sz||1)+10,14),'#80ed99',0);g.restore()}
   if(dead){for(let k=0;k<7;k++)shp(ell(x+Math.cos(k)*60*dir,398+Math.sin(k*2)*14+20,22+k%3*8,9,10),'#80ed99',2)}
   const left=Math.max(0,12-Math.floor(this.n[i])),px=x+dir*130;           // plate stack of tacos
   shp(ell(px,384,52,10,14),'#fff',3);for(let k=0;k<Math.min(left,8);k++)taco(px,380-k*13,1,k===Math.min(left,8)-1?(this.n[i]%1)*2:0);
   const mx=i?W-60:36;shp(rr(mx,150,24,200,8),'#fff',3);                  // queasy meter
   if(q>0)shp(rr(mx,150+200*(1-q),24,200*q,8),q>.75?'#e63946':q>.45?'#ffb703':'#80b918',3);
   ln(mx-4,150,mx+28,150,4,'#e63946');txt('UGH',mx+12,134,16,'#e63946');
   txt(`${this.n[i]} tacos`,x,452+38,30,'#fff','center',5)}
  badge(0,12,56);badge(1,W-12,56,'right');
  txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,190,30,'#111');
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,250,40,'#ffd23f','center',6)}
});
})();
