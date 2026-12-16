/* Birthday special: the Great Birthday Cake-Off. Mash to eat your cake, but stop when a candle on it lights up:
   biting a lit candle singes you (short stun). Three singes and you're toast. First to finish the cake, or most eaten, wins.
   Only comes up in Soph's birthday week (see the seasons block in index.html). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const TL=32,BITES=56,GRACE=.22,CX=[150,810],KX=[330,630],TOP=400;
const LAY=[['#ff8fab','#fff'],['#ffe066','#ff8fab'],['#9bf6ff','#fff'],['#ffc6ff','#ffe066']];
function age(){try{return window.SEASONS?SEASONS.bdayAge():0}catch(e){return 0}}
function room(){g.fillStyle='#ffe5ec';g.fillRect(0,44,W,H);
 for(let x=0;x<W;x+=60){g.fillStyle='#ffd1dc';g.fillRect(x,44,30,330)}
 g.strokeStyle='#5a3b1a';g.lineWidth=3;g.beginPath();g.moveTo(0,70);for(let x=0;x<=W;x+=40)g.lineTo(x,70+Math.sin(x/W*Math.PI*3)*10);g.stroke();
 for(let k=0;k<24;k++){const x=k*40+20,y=72+Math.sin((x)/W*Math.PI*3)*10;shp([[x-14,y],[x+14,y],[x,y+24]],['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93'][k%5],2)}
 const a=age(),msg=a?`HAPPY ${a}${ordSuf(a)} BIRTHDAY SOPH!`:'HAPPY BIRTHDAY SOPH!';
 shp(rr(240,112,480,50,10),'#fff',3);txt(msg,480,138,30,'#ff4d6d','center');
 for(const [x,c] of [[70,'#ff595e'],[120,'#1982c4'],[W-70,'#ffca3a'],[W-125,'#8ac926']]){const y=190+Math.sin(POP.T*1.5+x)*8;ln(x,y+34,x+Math.sin(x)*10,330,1.5,'#555');shp(ell(x,y,24,30,14),c,2.5)}
 shp(rr(-10,TOP,W+20,22,4),'#ffffff',3);shp(rr(-10,TOP+20,W+20,H),'#c77dff',3);for(let x=0;x<W;x+=46)shp(ell(x+20,TOP+22,14,8,8),'#fff',0)}
function ordSuf(n){const t=n%100;if(t>=11&&t<=13)return'TH';return['TH','ST','ND','RD'][n%10]||'TH'}
/* left fraction f (1 = whole cake). Layers come off from the top. */
function cake(x,f,cand,lit,T){const n=LAY.length,per=1/n;let y=TOP;shp(ell(x,TOP+2,110,14,16),'#fff',3);
 let top=y;for(let k=0;k<n;k++){const lf=Math.max(0,Math.min(1,(f-k*per)/per));if(lf<=0)break;const w=180-k*34,h=40*Math.max(.15,lf),xx=x-w/2;
  shp(rr(xx,y-h,w,h,8),LAY[k][0],3);if(lf>.3)for(let d=0;d<5;d++)shp(ell(xx+18+d*(w-36)/4,y-h+4,7,9,8),LAY[k][1],0);
  if(lf<1)for(let b=0;b<3;b++)shp(ell(xx+w-10-b*16,y-h,9,7*lf+3,8),'#ffe5ec',0);
  y-=h;top=y}
 if(f>0){const m=Math.min(5,Math.max(1,Math.ceil(f*5)));for(let k=0;k<m;k++){const cx=x-(m-1)*14+k*28;
   shp(rr(cx-4,top-30,8,30,2),['#4cc9f0','#ff6b9d','#80ed99','#ffd23f','#c77dff'][k],2);
   if(lit&&k===cand){const fl=1+Math.sin(T*30)*.15;g.save();g.globalAlpha=.35;shp(ell(cx,top-40,22,22,12),'#ffd23f',0);g.restore();
    shp([[cx,top-58*fl],[cx+7,top-38],[cx,top-31],[cx-7,top-38]],'#ff9f1c',2);shp(ell(cx,top-38,3,5,6),'#fff3b0',0)}}}
 return top}
POP.event({
 id:'cake_eating_contest',name:'Great Birthday Cake-Off',where:"Soph's Birthday Party",moves:0,act:'EAT',
 help:['Eat: tap W or Space. Stop when a candle lights!','Eat: tap ↑. Stop when a candle lights!'],
 blurb:'A cake eating contest for the birthday girl! Tap to gobble your giant birthday cake, but whenever a candle lights up, STOP or you get a singed tongue. Three singes and you are toast! First to finish the cake wins.',
 arena(){room();cake(300,1,0,false,0);cake(660,1,0,false,0)},
 init(){this.t=0;this.n=[0,0];this.sing=[0,0];this.stun=[0,0];this.lit=[0,0];this.litT=[0,0];this.cand=[0,0];this.next=[POP.rnd(1.8,3),POP.rnd(1.8,3)];
  this.chew=[0,0];this.out=[false,false];this.end=null;this.win=-1;this.A=[{w:0,r:0},{w:0,r:0}];this.crumbs=[]},
 ai(i,dt){const a=this.A[i];if(this.out[i]||this.stun[i]>0)return{};
  if(this.lit[i]>0){a.seen=a.seen||(this.litT[i]>(a.rt||(a.rt=lerp(.7,.32,SK())*POP.rnd(.6,1.3)*POP.sb(i,'cun',-.3))));if(a.seen)return{}}else{a.seen=false;a.rt=0}
  if(a.w>0){a.w-=dt;return{}}
  const lead=this.n[i]-this.n[1-i],rate=lerp(6,8,SK())*POP.band(lead>3?1:lead<-3?-1:0);
  if(Math.random()<rate*dt*1.6){a.w=1/rate*POP.rnd(.5,.9);return{tu:1}}return{}},
 update(dt){this.t+=dt;const T=POP.T;
  this.crumbs=this.crumbs.filter(c=>(c.t+=dt)<.7);this.crumbs.forEach(c=>{c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=600*dt});
  if(this.end!==null){this.end+=dt;if(this.end>1.8){this.done=true;this.result={winner:this.win}}return}
  for(let i=0;i<2;i++){this.chew[i]=Math.max(0,this.chew[i]-dt);if(this.out[i])continue;
   if(this.lit[i]>0){this.lit[i]-=dt;this.litT[i]+=dt}else{this.next[i]-=dt;if(this.next[i]<=0&&this.n[i]<BITES-2){this.lit[i]=POP.rnd(1,1.7);this.litT[i]=0;this.cand[i]=Math.floor(Math.random()*5);this.next[i]=this.lit[i]+POP.rnd(1.5,3.2);sfx('fire',{v:.5})}}
   const taps=inp(this,i,dt).tu||0;
   if(this.stun[i]>0){this.stun[i]-=dt;continue}
   for(let k=0;k<taps;k++){
    if(this.lit[i]>0&&this.litT[i]>GRACE){this.sing[i]++;this.lit[i]=0;this.stun[i]=1.2;
     if(this.sing[i]>=3){this.out[i]=true;POP.die(i,'toast',CX[i],TOP,{word:'TOASTED!'});POP.shake(.4)}
     else{POP.hurt(i,1.2,'pain');POP.pop('OUCH! HOT!',CX[i],TOP-150,'#ff6b1a');sfx('burn')}break}
    this.n[i]+=POP.sb(i,'str',.15);this.chew[i]=.22;/* Strength: bigger bites */sfx('chomp',{v:.6});
    for(let q=0;q<3;q++)this.crumbs.push({x:KX[i]+POP.rnd(-40,40),y:TOP-60,vx:POP.rnd(-120,120),vy:POP.rnd(-260,-120),t:0,c:LAY[Math.floor(Math.random()*4)][0]});
    if(this.n[i]>=BITES)break}}
  const fin=[0,1].filter(i=>this.n[i]>=BITES),o=this.out;
  if(fin.length||o[0]||o[1]||this.t>=TL){
   if(o[0]&&!o[1])this.win=1;else if(o[1]&&!o[0])this.win=0;
   else if(fin.length===1)this.win=fin[0];else{const d=this.n[0]-this.n[1];this.win=d>0?0:d<0?1:-1}
   this.end=0;sfx(this.win<0?'thud':'win')}},
 draw(){const P=POP.P,T=POP.T;room();
  for(let i=0;i<2;i++){const c=P[i].c,dir=i?-1:1,f=1-this.n[i]/BITES,won=this.end!==null&&this.win===i;
   const mood=this.out[i]?'sad':won?'happy':this.stun[i]>0?'scared':this.lit[i]>0?'surprised':'grit';
   drawChar(c,CX[i],TOP,{dir,pose:won?'cheer':'stand',mood,talk:this.chew[i]>0,s:1.05});
   if(this.chew[i]>0)shp(ell(CX[i]+dir*20,TOP-60,10,6,8),'#ff8fab',0);
   const top=cake(KX[i],f,this.cand[i],this.lit[i]>0,T);
   /* Cunning: a sharp eater sees the wick start to smoke just before a candle lights */
   if(!this.lit[i]&&!this.out[i]&&this.n[i]<BITES-2&&this.next[i]<(POP.stat(i,'cun')-1)/4*.7){for(let k=0;k<3;k++){const p=(T*1.5+k/3)%1;shp(ell(KX[i]-20+k*20+Math.sin(T*4+k)*4,top-36-p*30,3+p*4,3+p*4,8),`rgba(80,80,80,${.55*(1-p)})`,0)}}
   if(this.lit[i]>0&&!this.out[i])txt('STOP!',KX[i],top-80+Math.sin(T*20)*3,30,'#ff4d4d','center',5);
   bar(KX[i]-80,TOP+60,160,this.n[i]/BITES,POP.teams[i].col);
   for(let k=0;k<3;k++){const x=CX[i]-30+k*30,y=TOP+78;if(k<this.sing[i])shp([[x,y-14],[x+8,y+2],[x,y+8],[x-8,y+2]],'#ff9f1c',2);else shp(ell(x,y,7,7,10),'#fff',2)}}
  this.crumbs.forEach(c=>{g.fillStyle=c.c;g.fillRect(c.x,c.y,6,6)});
  badge(0,12,56);badge(1,W-12,56,'right');
  txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,200,30,'#111');
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,260,40,'#ffd23f','center',6)}
});
})();
