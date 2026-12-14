/* Batch A4: Don't Blink. Hold the button to keep your eyes open. Let go and you blink and lose. */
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
 help:['Stare: HOLD W or Space','Stare: HOLD ↑'],
 blurb:'A staring contest! Hold the button down to keep your eyes open. Let go and you blink. Flies, onions and silly signs will try to make you blink. Stare too long and your eyes go POP!',
 arena(){room()},
 init(){this.t=0;this.dry=[0,0];this.out=[null,null];this.nx=READY+POP.rnd(1.5,2.5);this.ds=[];this.end=null;this.win=-1;this.A=[{},{}];this.started=false},
 ai(i,dt){const a=this.A[i];
  for(const d of this.ds)if(!a[d.id]){a[d.id]=1;if(d.who===i||d.who===2){
   const p=d.kind==='fake'?lerp(.4,0,SK()):d.kind==='boo'?lerp(.45,.06,SK()):lerp(.35,.05,SK());
   if(Math.random()<p*(this.dry[i]<this.dry[1-i]?1.2:.85))a.blink=this.t+POP.rnd(.2,.5)}}
  if(this.t<READY*.4+i*.2)return{u:false};
  return{u:!(a.blink&&this.t>=a.blink)}},
 update(dt){this.t+=dt;
  this.ds=this.ds.filter(d=>(d.t+=dt)<d.life);
  if(this.end!==null){this.end+=dt;if(this.end>2){this.done=true;this.result={winner:this.win}}return}
  const I=[0,1].map(i=>inp(this,i,dt));
  if(this.t<READY+.6){if(this.t>=READY&&!this.started){this.started=true;sfx('click')}
   if(this.t<READY)return}
  for(let i=0;i<2;i++){if(this.out[i])continue;
   if(!I[i].u){if(this.t>READY+.6){this.out[i]='blink';sfx('thud')}continue}
   this.dry[i]+=(6+this.t*.08)*dt;
   if(this.dry[i]>=100){this.dry[i]=100;this.out[i]='pop';POP.die(i,'blast',CX[i],452,{word:'POP!'});POP.shake(.4)}}
  if(this.t>=this.nx&&!this.out[0]&&!this.out[1]){const kind=KINDS[Math.floor(Math.random()*KINDS.length)],who=kind==='onion'||kind==='fake'?2:Math.floor(Math.random()*2);
   this.ds.push({id:this.t,kind,who,t:0,life:kind==='fake'?1.4:1.6});
   if(kind!=='fake')[0,1].forEach(i=>{if(who===i||who===2)this.dry[i]+=kind==='onion'?15:POP.rnd(15,30)});
   sfx(kind==='boo'?'bonk':'pop');this.nx=this.t+Math.max(.9,POP.rnd(1.8,3)-this.t*.03)}
  const o=this.out;
  if(o[0]||o[1]||this.t>=TL){this.win=o[0]&&!o[1]?1:o[1]&&!o[0]?0:o[0]&&o[1]?-1:this.dry[0]<this.dry[1]?0:this.dry[1]<this.dry[0]?1:-1;this.end=0;sfx('win')}},
 draw(){const P=POP.P,T=POP.T;room();
  for(let i=0;i<2;i++){const c=P[i].c,dir=i?-1:1,x=CX[i],d=this.dry[i]/100,o=this.out[i];
   const mood=o==='blink'?'sad':o==='pop'?'surprised':this.end!==null&&this.win===i?'happy':d>.6?'grit':'angry';
   g.save();if(d>.7&&!o)g.translate(Math.sin(T*50+i)*d*3,0);
   drawChar(c,x,452,{dir,mood,pose:this.end!==null&&this.win===i?'cheer':'stand'});g.restore();
   const hy=452-(36+c.h*.75)*(c.sz||1);
   if(o==='blink'){txt('*blink*',x,hy-60,26,'#fff','center',4)}
   if(o==='pop'){for(let k=0;k<2;k++){const ex=x+(k?16:-16)+dir*Math.min(1,this.end||0)*80*(k?1.4:1),ey=hy-Math.sin(Math.min(1,this.end||0)*Math.PI)*90;shp(ell(ex,ey,12,12,10),'#fff',2.5);shp(ell(ex,ey,5,5,8),'#111',0)}}
   if(d>.35&&!o)for(let k=0;k<Math.floor(d*6);k++)ln(x-12+k*5,hy-4,x-16+k*6,hy+6,1.5,'#e63946');
   const mx=i?W-250:12;bar(mx,98,238,d,d>.75?'#e63946':POP.teams[i].col);txt('dry eyes',mx+119,130,16,'#fff');
  }
  for(const d of this.ds){const k=d.t/d.life,tg=d.who===2?[0,1]:[d.who];
   for(const i of tg){const c=P[i].c,x=CX[i],hy=452-(36+c.h*.75)*(c.sz||1);
    if(d.kind==='fly'){const fx=x+Math.sin(T*20)*8+(1-Math.min(1,k*3))*200*(i?1:-1),fy=hy-10+Math.cos(T*25)*6;shp(ell(fx,fy,7,5,8),'#111',0);shp(ell(fx-4,fy-6,6,4,8),'rgba(255,255,255,.8)',1);shp(ell(fx+4,fy-6,6,4,8),'rgba(255,255,255,.8)',1);txt('bzz',fx,fy-22,16,'#fff')}
    if(d.kind==='sneeze'){g.save();g.globalAlpha=1-k;shp(ell(x,hy,60+k*60,40+k*30,14),'#b7e4c7',2);g.restore();txt('ACHOO!',x,hy-70,26,'#b7e4c7','center',4)}
    if(d.kind==='boo'){txt('BOO!',x+(i?-90:90),hy-40-k*20,44,'#fff','center',6)}}
   if(d.kind==='onion'){const y=200+Math.sin(T*3)*8;shp(ell(480,y,30,26,14),'#e9d8fd',3);shp([[470,y-24],[480,y-50],[490,y-24]],'#80b918',2);for(let s=-1;s<=1;s+=2)for(let j=0;j<3;j++)shp([[480+s*(40+j*12),y-10+j*10],[480+s*(52+j*14),y-20+j*10+Math.sin(T*8+j)*5],[480+s*(64+j*16),y-8+j*10]],null,2,false,'#80b918');txt('STINKY ONION',480,y+46,20,'#fff','center',4)}
   if(d.kind==='fake'){const y=Math.min(220,44+k*700);ln(480,44,480,y-30,3);shp(rr(380,y-30,200,64,8),'#ffd23f',4);txt('BLINK NOW!',480,y+2,32,'#e63946');if(k>.5)txt('(just kidding)',480,y+52,18,'#fff','center',3)}}
  badge(0,12,56);badge(1,W-12,56,'right');
  if(this.t<READY)txt(this.t<READY-1.6?'HOLD THE BUTTON...':this.t<READY-.8?'READY...':'SET...',W/2,300,46,'#fff','center',6);
  else if(this.t<READY+.8)txt('STARE!',W/2,300,60,'#ffd23f','center',7);
  else if(this.end===null)txt(`${Math.floor(this.t-READY)}s`,W/2,190,28,'#fff','center',4);
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS THE STARE!`,W/2,330,38,'#ffd23f','center',6)}
});
})();
