/* Batch A10: Hot Potato Bomb. Catch the bomb as it lands, then throw it back. Don't be holding it when it goes off. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const GY=452,CX=[230,730],HY=330,CW=.13,EARLY=.35,FUMB=.8,BURN=1;
function kitchen(){g.fillStyle='#fff0f6';g.fillRect(0,44,W,H);
 for(let y=110;y<380;y+=36)for(let x=0;x<W;x+=36){g.fillStyle=((x+y)/36)%2?'#e9ecef':'#f8f9fa';g.fillRect(x,y,36,36)}
 shp(rr(60,96,180,70,6),'#ced4da',3);shp(rr(720,96,180,70,6),'#ced4da',3);
 for(let k=0;k<3;k++){shp(ell(100+k*50,150,14,10,10),'#adb5bd',2);shp(ell(760+k*50,150,14,10,10),'#adb5bd',2)}
 tiles2();
 shp(rr(400,250,160,GY-250,8),'#495057',3);shp(rr(420,300,120,90,6),'#212529',3);
 const fl=Math.sin(POP.T*8);g.save();g.globalAlpha=.7;shp(ell(480,360,40,14+fl*3,12),'#ff922b',0);g.restore();
 for(let k=0;k<4;k++)shp(ell(425+k*36,270,10,8,8),'#e03131',2);txt('KITCHEN NIGHTMARE',480,206,24,'#c2255c','center',0)}
function tiles2(){for(let y=GY;y<H;y+=30)for(let x=0;x<W;x+=60){g.fillStyle=((x/60+(y-GY)/30)|0)%2?'#ffc9c9':'#fff';g.fillRect(x,y,60,30)}ln(0,GY,W,GY,3)}
function bomb(x,y,heat){shp(ell(x,y,20,20,14),'#212529',3);shp(rr(x-6,y-28,12,10,3),'#868e96',2);ln(x,y-28,x+8,y-40,3,'#6b4226');
 const n=2+Math.floor(heat*8);for(let k=0;k<n;k++){const a=POP.T*20+k*2.4,r=6+heat*14;shp(ell(x+8+Math.cos(a)*r,y-40+Math.sin(a)*r,2+heat*2,2+heat*2,6),k%2?'#ffd43b':'#ff6b00',0)}
 shp(ell(x-7,y-7,5,4,6),'rgba(255,255,255,.6)',0)}
POP.event({
 id:'hot_potato',name:'Hot Potato Bomb',where:'The Kitchen Nightmare',moves:0,act:'CATCH',
 help:['Catch / throw: tap W or Space','Catch / throw: tap ↑'],
 touch:'Tap to catch it, tap again to throw it',
 blurb:'A bomb with a secret fuse flies back and forth over the oven. Tap when the ring turns green to catch it, then tap again to throw it back. Tap too early and you fumble! Whoever has it when it blows up loses.',
 arena(){kitchen()},
 init(){this.t=0;this.fuse=POP.rnd(10,25);this.at=Math.random()<.5?0:1;this.st='hold';this.k=0;this.hold=0;this.early=false;this.end=null;this.win=-1;this.hn=0;this.fl=0;this.A=[{h:-1,f:-1},{h:-1,f:-1}];this.msg=['',''];this.mt=[0,0];this.flight=1;this.burnt=false;this.hold=-.6},
 fly(to,slow){this.st='fly';this.to=to;this.k=0;this.flight=Math.max(.55,1-this.t*.02)*(slow?1.6:POP.sb(1-to,'str',-.1));/* Strength: a hard throw gives the other side less time */this.early=false;sfx('jump')},
 ai(i,dt){const a=this.A[i];
  if(this.st==='fly'&&this.to===i){if(a.f!==this.fl){a.f=this.fl;const e=lerp(.3,.05,SK());a.c=this.flight+POP.rnd(-e,e)}
   if(this.k>=a.c){a.c=1e9;return{tu:1}}return{}}
  if((this.st==='hold')&&this.at===i){if(a.h!==this.hn){a.h=this.hn;a.tw=lerp(.85,.15,SK())*POP.rnd(.8,1.3)}
   if(this.hold>=a.tw){a.tw=1e9;return{tu:1}}}
  return{}},
 update(dt){this.t+=dt;for(let i=0;i<2;i++)if(this.mt[i]>0)this.mt[i]-=dt;
  if(this.end!==null){this.end+=dt;if(this.end>2.2){this.done=true;this.result={winner:this.win}}return}
  const I=[0,1].map(i=>inp(this,i,dt).tu||0);
  if(this.st==='fly'){this.k+=dt;const to=this.to,left=this.flight-this.k;
   const cw=CW*POP.sb(to,'foc',.4);/* Focus: a wider catch window */
   if(I[to]){if(Math.abs(left)<=cw&&!this.early){this.st='hold';this.at=to;this.hold=0;this.hn=(this.hn||0)+1;sfx('click');this.say(to,'CAUGHT!')}
    else if(left>cw&&left<EARLY){this.early=true;this.say(to,'TOO EARLY!')}}
   if(left<-cw){this.st='fumble';this.at=to;this.k=0;sfx('bonk');this.say(to,'FUMBLE!');POP.hurt(to,FUMB,'pain')}}
  else if(this.st==='fumble'){this.k+=dt;if(this.k>=FUMB){this.st='hold';this.hold=0;this.hn=(this.hn||0)+1}}
  else if(this.st==='hold'){const i=this.at;this.hold+=dt;
   if(I[i]&&this.hold>0){this.fl=(this.fl||0)+1;this.fly(1-i,false)}
   else if(this.hold>BURN){this.say(i,'OW! HOT!');POP.hurt(i,.6,'pain');this.fl=(this.fl||0)+1;this.fly(1-i,true)}}
  if(this.t>=this.fuse){let l=this.at;if(this.st==='fly')l=this.k/this.flight>.5?this.to:1-this.to;
   this.burnt=this.st==='hold'&&this.hold>.5;this.win=1-l;this.end=0;sfx('die');POP.shake(.6);
   if(this.burnt)POP.die(l,'toast',CX[l],GY,{word:'KABOOM!'});else{POP.hurt(l,3,'ko');POP.pop('KABOOM!',CX[l],GY-180)}this.boomAt=l}},
 say(i,m){this.msg[i]=m;this.mt[i]=1},
 pos(){const T=POP.T;if(this.st==='fly'){const k=Math.min(1.15,this.k/this.flight),a=CX[1-this.to],b=CX[this.to];return[lerp(a,b,k),lerp(HY,HY,k)-Math.sin(Math.min(1,k)*Math.PI)*190]}
  if(this.st==='fumble')return[CX[this.at]+(this.at?-40:40),GY-20+Math.abs(Math.sin(this.k*12))*-10];
  return[CX[this.at]+(this.at?-36:36),HY+Math.sin(T*30)*(this.hold>.6?3:0)]},
 draw(){const P=POP.P;kitchen();const heat=Math.max(0,Math.min(1,1-(this.fuse-this.t)/6));
  for(let i=0;i<2;i++){const c=P[i].c,dir=i?-1:1,has=this.at===i&&this.st!=='fly';
   const mood=this.end!==null?(this.win===i?'happy':'sad'):has?(this.hold>.6?'scared':'grit'):this.st==='fly'&&this.to===i?'surprised':'happy';
   drawChar(c,CX[i],GY,{dir,mood,pose:this.end!==null&&this.win===i?'cheer':has?'pull':'stand'});
   if(this.end!==null&&this.boomAt===i)for(let k=0;k<5;k++)shp(ell(CX[i]+Math.sin(POP.T*2+k)*30,GY-150-k*22-(POP.T*30%20),10+k*3,7+k*2,8),'rgba(80,80,80,.45)',0);
   if(this.mt[i]>0)txt(this.msg[i],CX[i],GY-200,26,this.msg[i]==='CAUGHT!'?'#2f9e44':'#e03131','center',4)}
  if(this.end===null){const [x,y]=this.pos();bomb(x,y,heat);
   if(this.st==='fly'){const k=this.flight-this.k;if(k<.5&&k>-CW){const tx=CX[this.to]+(this.to?-36:36);shp(ell(tx,HY,30+k*80,30+k*80,16),null,3,true,k<=CW?'#2f9e44':'#ffd43b')}}}
  else{const l=this.boomAt;for(let k=0;k<10;k++){const a=k/10*Math.PI*2,r=40+Math.min(1,this.end*3)*90;shp(ell(CX[l]+Math.cos(a)*r,HY+Math.sin(a)*r*.7,18,14,8),k%2?'#ffd43b':'#ff6b00',2)}}
  if(this.end===null)[0,1].forEach(i=>{if(!POP.me(i))return;if(this.st==='hold'&&this.at===i&&this.hold>0)POP.cue('TAP TO THROW!',CX[i],GY-240,'#e8590c');else if(this.st==='fly'&&this.to===i&&Math.abs(this.flight-this.k)<=CW)POP.cue('CATCH!',CX[i],GY-240)});
  badge(0,12,56);badge(1,W-12,56,'right');
  txt('The fuse is a secret...',W/2,120,20,'#c2255c');
  if(this.end!==null)txt(`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,240,40,'#ffd23f','center',6)}
});
})();
