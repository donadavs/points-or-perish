/* Winter special: Sled Slalom. Both sledders zoom down their own track (top and bottom). Tap JUMP to hop rocks and snowmen.
   A crash slows you and stuns you. The third crash is a faceplant. First to the bottom (or furthest at the buzzer) wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const TL=40,GOAL=620,SX=190,UNIT=6,GY=[245,462],JT=.62,JH=70;
function slope(y,off){shp([[-10,y],[W+10,y],[W+10,y+20],[-10,y+20]],'#f8fbff',3);
 for(let k=0;k<6;k++){const x=((k*190-off*UNIT*.5)%1140+1140)%1140-90;const tx=x,ty=y-30;shp([[tx,ty-70],[tx+34,ty],[tx-34,ty]],'#2d6a4f',3);shp([[tx,ty-70],[tx+16,ty-42],[tx-16,ty-42]],'#fff',0);shp(rr(tx-6,ty,12,30,2),'#6b4226',2)}}
function bgBand(y0,y1){const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#bde0fe');gr.addColorStop(1,'#e7f3ff');g.fillStyle=gr;g.fillRect(0,y0,W,y1-y0)}
function obs(o,x,y){if(o.k==='rock'){shp([[x-26,y],[x-18,y-26],[x+4,y-34],[x+24,y-18],[x+28,y]],'#adb5bd',3);shp(ell(x-4,y-28,14,5,8),'#fff',0)}
 else{shp(ell(x,y-22,22,22,14),'#fff',3);shp(ell(x,y-56,15,15,12),'#fff',3);g.fillStyle='#111';g.fillRect(x-6,y-60,3,3);g.fillRect(x+3,y-60,3,3);shp([[x,y-55],[x+14,y-52],[x,y-50]],'#ff9f1c',1.5);ln(x-20,y-34,x-36,y-46,2.5,'#6b4226');ln(x+20,y-34,x+36,y-46,2.5,'#6b4226')}}
function sled(x,y,col){shp(rr(x-38,y-14,76,14,6),col,3);ln(x-40,y+4,x+40,y+4,3,'#555');ln(x+40,y+4,x+48,y-10,3,'#555')}
function flakes(){const T=POP.T;g.fillStyle='#fff';for(let k=0;k<40;k++){const x=((k*53+Math.sin(T+k)*20-T*60)%W+W)%W,y=44+((k*97+T*70)%(H-44));g.fillRect(x,y,4,4)}}
POP.event({
 id:'sled_slalom',name:'Sled Slalom',where:'Snowy Hill',moves:0,act:'JUMP',
 help:['Jump: W or Space','Jump: ↑'],
 blurb:'Zoom down the snowy hill on a sled! Tap JUMP to hop over rocks and snowmen. Crash and you lose speed, crash three times and you faceplant into the snow. First to the bottom wins!',
 arena(){bgBand(0,H);slope(440,0);obs({k:'man'},700,440)},
 init(){this.t=0;this.R=[0,1].map(i=>{const L=[];let d=40;while(d<GOAL-10){d+=POP.rnd(22,40);L.push({d,k:Math.random()<.6?'rock':'man',hit:false})}return{d:0,v:0,j:-1,crash:0,stun:0,out:false,fin:null,ob:L}});
  this.end=null;this.win=-1;this.A=[{},{}]},
 ai(i){const R=this.R[i],a=this.A[i];if(R.out||R.stun>0||R.j>=0)return{};
  const nx=R.ob.find(o=>o.d>R.d&&!o.hit);if(!nx)return{};
  if(a.o!==nx){a.o=nx;const err=lerp(.24,.05,SK())*POP.rnd(-1,1)+(Math.random()<lerp(.18,.03,SK())?POP.rnd(.25,.45)*(Math.random()<.5?-1:1):0);a.tt=JT*.5+err}
  const tta=(nx.d-R.d)/Math.max(1,R.v);if(tta<=a.tt){a.o=null;return{tu:1}}return{}},
 update(dt){this.t+=dt;if(this.end!==null){this.end+=dt;if(this.end>1.8){this.done=true;this.result={winner:this.win}}return}
  for(let i=0;i<2;i++){const R=this.R[i];if(R.out||R.fin!==null)continue;const ip=inp(this,i,dt);
   if(R.stun>0){R.stun-=dt;R.v=Math.max(4,R.v-30*dt);continue}
   /* Speed: picks speed back up faster. Strength: shakes off a crash sooner and loses less speed */
   const vmax=24+this.t*.35;R.v=Math.min(vmax,R.v+14*POP.sb(i,'spd',.15)*dt);R.d+=R.v*dt;
   if(R.j>=0){R.j+=dt;if(R.j>=JT)R.j=-1}else if(ip.tu){R.j=0;sfx('jump',{v:.6})}
   const hgt=R.j>=0?Math.sin(R.j/JT*Math.PI)*JH:0;
   for(const o of R.ob){if(o.hit||Math.abs(o.d-R.d)>2.2)continue;const oh=o.k==='rock'?30:62;if(hgt>oh*.55)continue;
    o.hit=true;R.crash++;R.v=3*POP.sb(i,'str',.3);R.j=-1;
    if(R.crash>=3){R.out=true;POP.die(i,'squash',SX,GY[i],{s:.8,word:'FACEPLANT!'});POP.shake(.4)}else{R.stun=POP.sb(i,'str',-.2);POP.hurt(i,1,'ko');sfx('crash',{v:.6});POP.pop('CRASH!',SX+40,GY[i]-90,'#4cc9f0')}break}
   if(R.d>=GOAL){R.fin=this.t;sfx('win')}}
  const R=this.R,done=(r)=>r.out||r.fin!==null;
  if((R[0].fin!==null||R[1].fin!==null)||(done(R[0])&&done(R[1]))||this.t>=TL||(R[0].out||R[1].out)&&this.t>2){
   const sc=r=>r.out?-1:r.fin!==null?1e6-r.fin:r.d;const a=sc(R[0]),b=sc(R[1]);this.win=Math.abs(a-b)<.5?-1:a>b?0:1;this.end=0}},
 draw(){const P=POP.P,T=POP.T;
  for(let i=0;i<2;i++){const R=this.R[i],y0=i?44+(H-44)/2:44,y1=y0+(H-44)/2,gy=GY[i];
   g.save();g.beginPath();g.rect(0,y0,W,y1-y0);g.clip();bgBand(y0,y1);slope(gy,R.d);
   const fx=SX+(GOAL-R.d)*UNIT;if(fx<W+40){for(let k=0;k<8;k++)shp(rr(fx,gy-80+k*10,10,10,0),k%2?'#111':'#fff',1);txt('FINISH',fx+5,gy-96,18,'#e63946')}
   for(const o of R.ob){const x=SX+(o.d-R.d)*UNIT;if(x<-60||x>W+60)continue;if(o.hit){g.save();g.globalAlpha=.5;obs(o,x,gy);g.restore()}else obs(o,x,gy)}
   const hgt=R.j>=0?Math.sin(R.j/JT*Math.PI)*JH:0,won=this.end!==null&&this.win===i;
   sled(SX,gy-hgt,POP.teams[i].col);drawChar(P[i].c,SX,gy-hgt-12,{s:.78,pose:won?'cheer':R.j>=0?'jump':'stand',mood:R.stun>0?'scared':won?'happy':'grit'});
   for(let k=0;k<3;k++){const x=W-130+k*28,y=y0+26;shp(ell(x,y,9,9,10),k<R.crash?'#e63946':'#fff',2)}
   bar(W-250,y0+44,220,R.d/GOAL,POP.teams[i].col);
   g.restore()}
  ln(0,44+(H-44)/2,W,44+(H-44)/2,4,'#111');flakes();
  badge(0,12,56);badge(1,12,44+(H-44)/2+12);
  txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,70,26,'#111');
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,H/2+4,40,'#ffd23f','center',6)}
});
})();
