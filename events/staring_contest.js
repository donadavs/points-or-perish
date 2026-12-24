/* Batch A4: Don't Blink. Your eyelids keep drooping, faster and faster: tap to pop them back open.
   Tap while they're already wide open and your eyes strain; three strains and they POP. Lids hit the bottom: you blinked. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const TL=45,READY=2.5,CX=[370,590];
const KINDS=['fly','onion','sneeze','boo','fake'];
function room(){g.fillStyle='#5a3e85';g.fillRect(0,44,W,H);
 for(let x=0;x<W;x+=120)shp(rr(x+10,150,100,220,4),'#4a2f72',2);
 shp(rr(-10,452,W+20,H),'#3c2a55',3);for(let x=0;x<W;x+=80)ln(x,452,x+30,H,1.5,'#2d1f40');
 ln(480,44,480,96,4);const a=POP.T*9;g.save();g.translate(480,100);for(let k=0;k<4;k++){g.rotate(Math.PI/2);shp([[0,0],[Math.cos(a)*120,-6],[Math.cos(a)*120,6]],'#c8a165',2)}g.restore();shp(ell(480,100,14,10,10),'#ffd23f',3);
 txt('THE GLARE ROOM',480,150,28,'#ffd23f','center',5)}
POP.event({
 id:'staring_contest',name:"Don't Blink",where:'The Glare Room',moves:0,act:'STARE',
 help:['Stare: TAP W or Space to keep your eyes open','Stare: TAP ↑ to keep your eyes open'],
 noYou:1, /* the eyes are labelled YOUR EYES; the arrow would cover the warning */
 blurb:'A staring contest! Your eyelids keep drooping, faster and faster. TAP to pop them back open. But tap while your eyes are already wide open and they strain: three strains and they go POP! Flies, onions and BOO! make them droop all at once.',
 arena(){room()},
 init(){this.t=0;this.lid=[1,1];this.strain=[0,0];this.flash=[0,0];this.out=[null,null];this.nx=READY+POP.rnd(2,3);this.ds=[];this.end=null;this.win=-1;this.A=[{},{}];this.started=false},
 rate(){const s=Math.max(0,this.t-READY);return .1+s*.02+s*s*.0005},   // droop per second: slow at first, brutal by 40 s
 ai(i,dt){const a=this.A[i],sk=SK();if(this.t<READY+.3||this.out[i])return{};
  if(a.cd>0){a.cd-=dt;return{}}
  if(a.th==null)a.th=lerp(.32,.5,sk)+POP.rnd(-.06,.06);
  const L=this.lid[i];
  if(L<a.th){a.cd=lerp(.32,.13,sk)*POP.rnd(.8,1.25);a.th=null;
      return{tu:1}}
  if(L>.91&&Math.random()<lerp(.05,.004,sk)){a.cd=.4;return{tu:1}}   // nervous extra tap
  return{}},
 update(dt){this.t+=dt;
  this.ds=this.ds.filter(d=>(d.t+=dt)<d.life);this.flash=this.flash.map(f=>Math.max(0,f-dt));
  if(this.end!==null){this.end+=dt;if(this.end>2.2){this.done=true;this.result={winner:this.win}}return}
  const I=[0,1].map(i=>inp(this,i,dt));
  if(this.t<READY){if(this.t>READY-.1&&!this.started){this.started=true;sfx('click')}return}
  const r=this.rate();
  for(let i=0;i<2;i++){if(this.out[i])continue;
   for(let k=0;k<(I[i].tu||0);k++){
    if(this.lid[i]>.9+.04*POP.sv(i,'foc')){this.strain[i]++;this.flash[i]=.5;sfx('ouch');POP.pop(this.strain[i]>=3?'':'STRAIN!',CX[i],250,'#e63946');
     if(this.strain[i]>=3){this.out[i]='pop';POP.die(i,'blast',CX[i],452,{word:'POP!'});POP.shake(.4);break}}
    this.lid[i]=Math.min(1,this.lid[i]+.3);sfx('tick')}
   if(this.out[i])continue;
   this.lid[i]-=r*POP.sb(i,'foc',-.15)*dt;/* Focus: eyelids droop slower */
   if(this.lid[i]<=0){this.lid[i]=0;this.out[i]='blink';sfx('thud');POP.hurt(i,1.5,'pain')}}
  if(this.t>=this.nx&&!this.out[0]&&!this.out[1]){const s=this.t-READY,kind=KINDS[Math.floor(Math.random()*KINDS.length)],who=kind==='onion'||kind==='fake'?2:Math.floor(Math.random()*2);
   this.ds.push({id:this.t,kind,who,t:0,life:kind==='fake'?1.4:1.6});
   const hit=kind==='fake'?0:(kind==='onion'?.22:POP.rnd(.2,.32))+s*.004;
   [0,1].forEach(i=>{if(who===i||who===2)this.lid[i]-=hit*POP.sb(i,'foc',-.25)});
   sfx(kind==='boo'?'bonk':'pop');this.nx=this.t+Math.max(1,POP.rnd(2.2,3.4)-s*.04)}
  const o=this.out;
  if(o[0]||o[1]||this.t>=TL+READY){this.win=o[0]&&!o[1]?1:o[1]&&!o[0]?0:o[0]&&o[1]?-1:this.lid[0]>this.lid[1]+.02?0:this.lid[1]>this.lid[0]+.02?1:-1;this.end=0;sfx('win')}},
 eye(x,y,L,i){const w=46,h=30,col=POP.teams[i].col;
  shp(ell(x,y,w,h,24),'#fff',3);shp(ell(x,y,15,15,14),'#4361ee',0);shp(ell(x,y,7,7,10),'#111',0);
  const lidY=y-h+(1-L)*2*h;g.save();g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.clip();shp(rr(x-w-2,y-h-2,2*w+4,lidY-(y-h)+2,0),'#f4a261',0);g.restore();
  ln(x-w*.8,lidY,x+w*.8,lidY,3,'#7f4f24');shp(ell(x,y,w,h,24),null,3.5);
  shp(rr(x-w,y+h+10,2*w,12,6),'#fff',2.5);const z=Math.max(.02,L);shp(rr(x-w,y+h+10,2*w*z,12,6),L<.25?'#e63946':L>.9?'#ffd23f':col,2.5);
  shp(rr(x-w+2*w*.9,y+h+6,3,20,1),'#111',0)},
 draw(){const P=POP.P,T=POP.T,me=POP.mode==='cpu';room();
  for(let i=0;i<2;i++){const c=P[i].c,dir=i?-1:1,x=CX[i],L=this.lid[i],o=this.out[i];
   const mood=o==='blink'?'sad':o==='pop'?'surprised':this.end!==null&&this.win===i?'happy':L<.3?'scared':L>.9?'surprised':'grit';
   g.save();if(this.flash[i]>0)g.translate(Math.sin(T*60+i)*5,0);
   drawChar(c,x,452,{dir,mood,pose:this.end!==null&&this.win===i?'cheer':'stand'});g.restore();
   const hy=452-(36+c.h*.75)*(c.sz||1);
   if(o==='blink')txt('*blink*',x,hy-60,26,'#fff','center',4);
   if(o==='pop'){for(let k=0;k<2;k++){const ex=x+(k?16:-16)+dir*Math.min(1,this.end||0)*80*(k?1.4:1),ey=hy-Math.sin(Math.min(1,this.end||0)*Math.PI)*90;shp(ell(ex,ey,12,12,10),'#fff',2.5);shp(ell(ex,ey,5,5,8),'#111',0)}}
   const ex=i?W-140:140;if(!o){txt(me&&i===0?'YOUR EYES':P[i].c.name,ex,196,18,'#fff','center',3);this.eye(ex,250,L,i)}
   for(let k=0;k<3;k++)txt(k<this.strain[i]?'✖':'○',ex-30+k*30,320,22,k<this.strain[i]?'#e63946':'#fff','center',3);txt('strain',ex,342,15,'#fff','center',3)}
  for(const d of this.ds){const k=d.t/d.life,tg=d.who===2?[0,1]:[d.who];
   for(const i of tg){const c=P[i].c,x=CX[i],hy=452-(36+c.h*.75)*(c.sz||1);
    if(d.kind==='fly'){const fx=x+Math.sin(T*20)*8+(1-Math.min(1,k*3))*200*(i?1:-1),fy=hy-10+Math.cos(T*25)*6;shp(ell(fx,fy,7,5,8),'#111',0);shp(ell(fx-4,fy-6,6,4,8),'rgba(255,255,255,.8)',1);shp(ell(fx+4,fy-6,6,4,8),'rgba(255,255,255,.8)',1);txt('bzz',fx,fy-22,16,'#fff')}
    if(d.kind==='sneeze'){g.save();g.globalAlpha=1-k;shp(ell(x,hy,60+k*60,40+k*30,14),'#b7e4c7',2);g.restore();txt('ACHOO!',x,hy-70,26,'#b7e4c7','center',4)}
    if(d.kind==='boo'){txt('BOO!',x+(i?-90:90),hy-40-k*20,44,'#fff','center',6)}}
   if(d.kind==='onion'){const y=200+Math.sin(T*3)*8;shp(ell(480,y,30,26,14),'#e9d8fd',3);shp([[470,y-24],[480,y-50],[490,y-24]],'#80b918',2);for(let s=-1;s<=1;s+=2)for(let j=0;j<3;j++)shp([[480+s*(40+j*12),y-10+j*10],[480+s*(52+j*14),y-20+j*10+Math.sin(T*8+j)*5],[480+s*(64+j*16),y-8+j*10]],null,2,false,'#80b918');txt('STINKY ONION',480,y+46,20,'#fff','center',4)}
   if(d.kind==='fake'){const y=Math.min(220,44+k*700);ln(480,44,480,y-30,3);shp(rr(380,y-30,200,64,8),'#ffd23f',4);txt('BLINK NOW!',480,y+2,32,'#e63946');if(k>.5)txt('(just kidding)',480,y+52,18,'#fff','center',3)}}
  badge(0,12,56);badge(1,W-12,56,'right');
  if(this.t<READY)txt(this.t<READY-1.6?'TAP to keep your eyes open!':this.t<READY-.8?"Don't tap when they're wide open...":'READY...',W/2,300,this.t<READY-.8?34:46,'#fff','center',6);
  else if(this.t<READY+.8)txt('STARE!',W/2,300,60,'#ffd23f','center',7);
  else if(this.end===null){txt(`${Math.floor(this.t-READY)}s`,W/2,190,28,'#fff','center',4);const sp=this.rate();txt(sp<.25?'Eyelids: heavy':sp<.45?'Eyelids: VERY heavy':'Eyelids: SUPER HEAVY!',W/2,222,18,sp<.45?'#fff':'#ffadad','center',3)}
  if(this.end!==null){const why=i=>this.out[i]==='pop'?'EYES POPPED!':'BLINKED!';const L=[0,1].filter(i=>this.out[i]);
   if(L.length)L.forEach(i=>txt(`${me&&i===0?'You':P[i].c.name}: ${why(i)}`,W/2,282+L.indexOf(i)*40,34,'#fff','center',6));
   else txt('TIME! Widest eyes win.',W/2,282,30,'#fff','center',5);
   txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS THE STARE!`,W/2,370,38,'#ffd23f','center',6)}}
});
})();
