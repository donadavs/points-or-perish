/* Batch B11: Don't Open That. Take turns opening gift boxes; one hides a bomb. Hold OPEN for 1 s to PASS (once). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,TURN=5,SY=300,COLS=['#ff8fab','#8ecae6','#ffd23f','#b8f2e6','#cdb4db','#ffb4a2'];
const shop=()=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#ffe5ec');gr.addColorStop(1,'#ffc2d1');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let x=0;x<W;x+=60)ln(x,0,x,420,1,'#ffb3c6');shp(rr(300,110,360,44,10),'#fb6f92',3);txt('THE GIFT SHOP OF DOOM',W/2,133,22,'#fff');
 shp(rr(80,SY+2,800,18,4),'#8d6e63',3);ln(120,SY+20,120,420,6,'#6d4c41');ln(840,SY+20,840,420,6,'#6d4c41');shp(rr(-10,420,W+20,H),'#c9a66b',3)};
function gift(x,y,col,open,T){if(open){shp(rr(x-34,y-50,68,50,4),col,3);shp(rr(x-38,y-90-open*30,76,16,4),col,3)}
 else{shp(rr(x-34,y-60,68,60,4),col,3);shp(rr(x-38,y-70,76,16,4),col,3);ln(x,y-70,x,y,5,'#e63946');shp(ell(x-12,y-78,12,8,8),'#e63946',2);shp(ell(x+12,y-78,12,8,8),'#e63946',2)}}

POP.event({
 id:'bomb_boxes',turns:true,name:"Don't Open That",where:'The Gift Shop of Doom',moves:1,act:'OPEN',
 help:['Choose: A and D. Open: tap W or Space. Pass: hold it','Choose: ← and →. Open: tap ↑. Pass: hold it'],
 touch:'◀ ▶ choose, tap OPEN, or hold it to pass',
 blurb:'Take turns opening gift boxes. Most hold cake, but one hides a bomb! One box rattles, and it is usually the bomb. Hold OPEN for one second to pass your turn, but only once. Two bombs and you are out. You have 5 seconds per turn.',
 arena(){shop();[0,1,2,3,4,5].forEach(k=>gift(170+k*124,SY,COLS[k],0))},
 init(){this.t=0;this.turn=Math.random()<.5?0:1;this.pass=[1,1];this.cakes=[0,0];this.hold=[0,0];this.ptr=[0,0];this.boom=null;this.bombs=[0,0];this.shelf()},
 shelf(){const n=this.t<18?6:this.t<30?5:4,xs=Array.from({length:n},(_,k)=>W/2+(k-(n-1)/2)*124);
  this.B=xs.map((x,k)=>({x,col:COLS[(k+Math.floor(this.t))%6],open:0,bomb:false}));const b=Math.floor(Math.random()*n);this.B[b].bomb=true;
  this.rattle=Math.random()<.75?b:[...Array(n).keys()].filter(k=>k!==b)[Math.floor(Math.random()*(n-1))];this.startTurn(this.turn)},
 startTurn(i){this.turn=i;POP.turn&&POP.turn(i,{quick:true});this.ph='turn';this.pt=0;this.hold=[0,0];this.A={};const u=this.B.map((b,k)=>k).filter(k=>!this.B[k].open);
  this.ptr[i]=u.includes(this.ptr[i])?this.ptr[i]:u[0];
  /* Cunning: a sharp contestant sometimes hears the real bomb fizzing when they point at it (never shown which stat) */
  this.tell=Math.random()<(POP.stat(i,'cun')-1)/4*.7},
 closed(){return this.B.map((b,k)=>k).filter(k=>!this.B[k].open)},

 ai(i,dt){if(this.ph!=='turn'||this.turn!==i)return{};const A=this.A;
  if(A.goal==null){const u=this.closed(),safe=u.filter(k=>k!==this.rattle);A.wait=rnd(.7,1.5);
   const wise=SK()>.55&&this.pass[i]&&u.length<=3&&Math.random()<SK(),silly=this.pass[i]&&Math.random()<.08;
   const bomb=this.B.findIndex(b=>b.bomb&&!b.open),noB=u.filter(k=>k!==bomb);
   if(wise||silly)A.goal='pass';else if(this.tell&&noB.length&&Math.random()<lerp(.5,.95,SK()))A.goal=noB[Math.floor(Math.random()*noB.length)];else A.goal=safe.length&&u.includes(this.rattle)&&Math.random()<lerp(.05,.95,SK())?safe[Math.floor(Math.random()*safe.length)]:u[Math.floor(Math.random()*u.length)];
   A.held=0;A.step=0}
  A.wait-=dt;if(A.wait>0)return{};
  if(A.goal==='pass'){A.held+=dt;return{u:A.held<1.2}}
  const u=this.closed(),pi=u.indexOf(this.ptr[i]),gi=u.indexOf(A.goal);
  if(pi!==gi){A.step-=dt;if(A.step>0)return{};A.step=rnd(.15,.28);return gi<pi?{tl:1,l:true}:{tr:1,r:true}}
  if(!A.press){A.press=1;return{u:true,tu:1}}return{u:false}},

 update(dt){this.t+=dt;this.pt+=dt;
  this.B.forEach(b=>{if(b.open)b.open=Math.min(1,b.open+dt*4)});
  if(this.ph==='turn'){const i=this.turn,I=inp(this,i,dt),u=this.closed();let p=u.indexOf(this.ptr[i]);
   if(I.tl&&p>0){this.ptr[i]=u[p-1];sfx('click')}if(I.tr&&p<u.length-1){this.ptr[i]=u[p+1];sfx('click')}
   if(I.u)this.hold[i]+=dt;
   if(this.hold[i]>=1&&this.pass[i]){this.pass[i]=0;sfx('pop');pop('PASS!',i?720:240,220,POP.teams[i].col);this.ph='wait';this.pt=0;this.nextT=1-i;return}
   if(!I.u&&this.hold[i]>0){this.hold[i]=0;this.openBox(i,this.ptr[i]);return}
   if(this.pt>=TURN){this.openBox(i,u[Math.floor(Math.random()*u.length)]);pop('TOO SLOW!',W/2,200,'#ff4d4d')}}
  else if(this.ph==='wait'&&this.pt>.9){if(this.boom!=null)return this.finish();
   if(this.closed().length<=1)this.shelf(this.turn=this.nextT);else this.startTurn(this.nextT)}
  else if(this.ph==='boom'&&this.pt>1.6)this.finish();
  else if(this.ph==='sooty'&&this.pt>1.8){this.turn=this.nextT;this.shelf()}
  if(this.t>45&&this.ph!=='boom')this.finish()},
 openBox(i,k){const b=this.B[k];b.open=.01;this.ph='wait';this.pt=0;this.nextT=1-i;
  if(b.bomb){this.bombs[i]++;sfx('die');POP.shake(.5);if(this.bombs[i]>=2){this.boom=i;this.ph='boom';POP.die(i,'blast',i?820:140,470,{dir:i?-1:1,word:'KA-BOOM!'})}
   else{this.ph='sooty';POP.hurt(i,1.6,'ko');pop('BOOM! One more and you are out!',W/2,230,'#ff4d4d')}}
  else{this.cakes[i]++;sfx('win');pop('CAKE!',b.x,SY-130,'#06d6a0')}},
 finish(){if(this.done)return;this.done=true;const L=this.boom;const sc=k=>-this.bombs[k]*100+this.cakes[k];this.result={winner:L!=null?1-L:sc(0)===sc(1)?-1:sc(0)>sc(1)?0:1}},

 draw(){const P=POP.P,T=POP.T;shop();
  this.B.forEach((b,k)=>{const r=k===this.rattle&&!b.open&&(T%1.4)<.35?Math.sin(T*60)*3:0;
   if(b.open&&b.bomb){shp(ell(b.x,SY-40,60+b.open*30,50+b.open*30,14),'#ffd23f',3);shp(ell(b.x,SY-40,34,30,12),'#ff7b00',2);txt('BOOM',b.x,SY-40,26,'#111')}
   else{gift(b.x+r,SY,b.col,b.open,T);if(b.open){shp([[b.x-16,SY-50],[b.x+16,SY-50],[b.x+16,SY-66],[b.x-16,SY-72]],'#ffe5b4',2);shp(ell(b.x,SY-76,5,5,8),'#e63946',2)}}
   if(r)txt('rattle',b.x,SY+40,16,'#6d4c41')});
  if(this.ph==='turn'){const i=this.turn,x=this.B[this.ptr[i]].x,y=SY-150+Math.sin(T*6)*5,col=POP.teams[i].col;shp([[x,y+30],[x-18,y],[x+18,y]],col,3);
   if(this.hold[i]>.15){shp(rr(x-40,y-24,80,12,5),'#fff',2);shp(rr(x-40,y-24,Math.min(80,80*this.hold[i]),12,5),this.pass[i]?'#06d6a0':'#adb5bd',0);txt(this.pass[i]?'PASS':'no passes left',x,y-36,16)}
   if(this.tell&&this.B[this.ptr[i]].bomb){const b=this.B[this.ptr[i]];for(let k=0;k<3;k++){const p=(T*.8+k/3)%1;shp(ell(b.x+14+Math.sin(T*3+k)*6,SY-80-p*40,4+p*6,4+p*6,8),`rgba(90,90,90,${.5*(1-p)})`,0)}txt('fsss...',b.x+30,SY-92,14,'#555','left')}
   txt(`${P[i].c.name}'s turn  ${Math.max(0,Math.ceil(TURN-this.pt))}s`,W/2,190,28,col,'center',4)}
  [0,1].forEach(i=>{const c=P[i].c,x=i?820:140;if(c.dead)return;
   drawChar(c,x,470,{pose:this.boom!=null?'cheer':this.turn===i&&this.ph==='turn'?'stand':'stand',mood:this.turn===i&&this.ph==='turn'?'scared':'grit',dir:i?-1:1});
   txt((this.pass[i]?'1 pass':'no pass')+(this.bombs[i]?' · sooty!':''),x,500,18,'#6d4c41');if(this.bombs[i])for(let k=0;k<4;k++)shp(ell(x-12+k*9,470-24-c.h*.6+Math.sin(k*3)*6,5,4,6),'#343a40aa',0)});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>txt(`${this.cakes[i]} cake${this.cakes[i]===1?'':'s'}`,i?W-24:24,106,24,POP.teams[i].col,i?'right':'left',4))}
});
})();
