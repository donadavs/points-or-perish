/* Batch A5: High Noon Snack Draw. Wait for DRAW, then tap first. Fakes make you jump early. First to 3. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const TL=45,CX=[400,560],FAKES=['DRAWER!','DRAMA!','DRY!','DRAGON!','DRUM!'];
function junction(){const gr=g.createLinearGradient(0,44,0,420);gr.addColorStop(0,'#ffb347');gr.addColorStop(1,'#ffe5b4');g.fillStyle=gr;g.fillRect(0,44,W,H);
 shp(ell(700,250,40,40,18),'#ffd23f',3);
 for(const [x,h] of [[90,90],[880,120]]){shp(rr(x-14,420-h,28,h,10),'#52b788',3);shp(rr(x-40,420-h*.7,18,40,8),'#52b788',3);ln(x-22,420-h*.5,x-14,420-h*.5,3)}
 shp(rr(150,250,220,170,0),'#a0522d',3);shp(rr(130,230,260,30,4),'#8b4513',3);txt('SALOON',260,246,22,'#ffd23f');shp(rr(230,330,60,90,0),'#6b3a1f',3);
 shp(rr(-10,420,W+20,H),'#e0a96d',3);for(let k=0;k<12;k++)shp(ell((k*137)%W,450+(k*53)%80,4,2,6),'#c68b59',0);
 const tx=((POP.T*90)%(W+200))-100;g.save();g.translate(tx,436);g.rotate(POP.T*5);for(let k=0;k<5;k++)shp(ell(0,0,18-k*2,14-k,10),null,2,true,'#8b5a2b');g.restore()}
POP.event({
 id:'quick_draw',name:'High Noon Snack Draw',where:'Tumbleweed Junction',moves:0,act:'DRAW',
 help:['Draw: tap W or Space','Draw: tap ↑'],
 blurb:'Back to back at high noon. When the host shouts DRAW, tap as fast as you can! Tap too early, or on a trick word, and you lose the round. First to 3 wins.',
 arena(){junction()},
 init(){this.t=0;this.wins=[0,0];this.round=0;this.newRound();this.end=null;this.win=-1;this.A=[{},{}];this.splash=null},
 newRound(){this.round++;this.dt=null;this.ph='wait';this.pt=0;this.drawAt=POP.rnd(1.6,3.6);this.word='READY...';this.rw=-1;this.why='';
  const nf=Math.random()<Math.min(.9,.25+this.round*.18)?1+(Math.random()<this.round*.12?1:0):0;
  this.fakes=Array.from({length:nf},(_,k)=>({at:this.drawAt*(k+1)/(nf+1.3)+POP.rnd(-.1,.1),w:FAKES[Math.floor(Math.random()*FAKES.length)]}))},
 ai(i,dt){const a=this.A[i];if(this.ph!=='wait'&&this.ph!=='draw'){a.at=null;a.seen=null;return{}}
  const key=this.round+':'+this.word;
  if(a.seen!==key){a.seen=key;a.at=null;
   if(this.ph==='draw'){const lead=this.wins[i]-this.wins[1-i];a.at=this.pt+(lerp(.55,.22,SK())+POP.rnd(0,.16))*(lead>0?1.2:lead<0?.88:1)}
   else if(this.word!=='READY...'&&Math.random()<lerp(.25,.02,SK()))a.at=this.pt+lerp(.4,.25,SK())}
  if(a.at!==null&&this.pt>=a.at){a.at=null;return{tu:1}}return{}},
 update(dt){this.t+=dt;this.pt+=dt;
  if(this.end!==null){this.end+=dt;if(this.end>2.2){this.done=true;this.result={winner:this.win}}return}
  const I=[0,1].map(i=>inp(this,i,dt).tu||0);
  if(this.ph==='wait'){const f=this.fakes.find(f=>!f.done&&this.pt>=f.at);if(f){f.done=1;this.word=f.w;sfx('tick')}
   if(this.pt>=this.drawAt){this.ph='draw';this.pt=0;this.word='DRAW!';sfx('bonk')}
   else if(I[0]||I[1]){const early=I[0]&&I[1]?(Math.random()<.5?0:1):I[0]?0:1;this.rw=1-early;this.why=`${POP.P[early].c.name} jumped the gun!`;this.ph='res';this.pt=0;sfx('thud')}}
  /* Speed: a quicker draw. Each tap counts as a slightly shorter time for a speedy contestant, so a fast hand can still win a near tie */
  else if(this.ph==='draw'){this.dt=this.dt||[null,null];[0,1].forEach(i=>{if(I[i]&&this.dt[i]==null)this.dt[i]=this.pt});
   const k=[0,1].map(i=>POP.sb(i,'spd',-.075)),e=[0,1].map(i=>this.dt[i]==null?Infinity:this.dt[i]*k[i]);
   if((this.dt[0]!=null&&this.dt[1]!=null)||[0,1].some(i=>this.dt[i]!=null&&this.pt*k[1-i]>=e[i])){this.rw=e[0]===e[1]?(Math.random()<.5?0:1):e[0]<e[1]?0:1;this.why=`${Math.min(e[0],e[1]).toFixed(2)} s`;this.ph='res';this.pt=0;this.dt=null;sfx('splash')}
   else if(this.pt>3){this.rw=-1;this.why='Nobody drew!';this.ph='res';this.pt=0}}
  else if(this.ph==='res'&&this.pt>1.7){if(this.rw>=0)this.wins[this.rw]++;
   const w=this.wins;if(w[0]>=3||w[1]>=3||this.t>TL){this.win=w[0]>w[1]?0:w[1]>w[0]?1:-1;this.end=0;sfx('win');
    if(this.win>=0){const l=1-this.win;if(w[l]===0)POP.die(l,'splash',CX[l]+(l?60:-60),440,{word:'SPLOOSH!'});else POP.hurt(l,1.5,'pain');this.splash=l}}
   else this.newRound()}},
 draw(){const P=POP.P,T=POP.T;junction();
  const res=this.ph==='res',turned=this.ph==='draw'||res||this.end!==null;
  for(let i=0;i<2;i++){const c=P[i].c,x=CX[i]+(turned?(i?60:-60):0),face=turned?(i?-1:1):(i?1:-1);
   const won=(res&&this.rw===i)||(this.end!==null&&this.win===i),lost=(res&&this.rw===1-i)||(this.end!==null&&this.win===1-i);
   drawChar(c,x,440,{dir:face,pose:won&&this.end!==null?'cheer':'stand',mood:lost?'sad':won?'happy':this.ph==='draw'?'surprised':'grit'});
   const hy=440-(30+c.h*.5)*(c.sz||1);
   shp(rr(x+face*20-(face<0?34:0),hy,34,14,4),POP.teams[i].col,2.5);shp(rr(x+face*20+(face<0?-10:24)-(face<0?0:0),hy+10,10,16,2),POP.teams[i].col,2);
   if(res&&this.rw===i&&this.pt<1){const tx=CX[1-i]+(i?60:-60),k=Math.min(1,this.pt*4);for(let j=0;j<6;j++){const u=k*(j/6);shp(ell(lerp(x+face*56,tx,u),hy+4-Math.sin(u*Math.PI)*30,6,4,8),'#4cc9f0',1.5)}}
   if(lost&&(this.end!==null||this.pt>.25))for(let j=0;j<5;j++)shp(ell(x+Math.sin(j*2.3)*20,hy+((T*90+j*20)%60),3,5,6),'#4cc9f0',1);
   for(let k=0;k<3;k++)shp(ell(i?W-140+k*34:40+k*34,136,12,12,10),k<this.wins[i]?POP.teams[i].col:'#fff',2.5)}
  badge(0,12,56);badge(1,W-12,56,'right');txt('first to 3',W/2,136,20,'#6b3a1f');
  if(this.end===null){if(this.ph!=='res'){const dr=this.word==='DRAW!';txt(this.word,W/2,210,dr?80:50,dr?'#e63946':this.word==='READY...'?'#fff':'#ffd23f','center',dr?8:6)}
   else{txt(this.rw<0?'NO POINT':`${P[this.rw].c.name.toUpperCase()} WINS THE ROUND`,W/2,200,36,'#fff','center',5);txt(this.why,W/2,250,24,'#fff','center',4)}
   txt(`Round ${this.round}`,W/2,170-0,20,'#6b3a1f')}
  else txt(this.win<0?'A DRAW!':`${P[this.win].c.name.toUpperCase()} IS QUICKEST!`,W/2,210,40,'#ffd23f','center',6)}
});
})();
