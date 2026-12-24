/* Batch A7: Rope of Doom. Jump the spinning rope as it speeds up. Last one standing wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
const AIR=.3,REC=.05,SAFE=[.04,.26],JH=90,SD=35,TL=55,CX=[430,540],EL=[120,840],RY=300,RR=150;
function gym(){g.fillStyle='#ffe3b3';g.fillRect(0,44,W,H);
 for(let x=0;x<W;x+=160){shp(rr(x+20,110,120,150,6),'#ffd08a',2)}
 shp(rr(330,70,300,50,8),'#1971c2',3);txt('GYM OF GRUDGES',480,96,28,'#fff');
 shp(rr(-10,400,W+20,H),'#d9a066',3);for(let y=420;y<H;y+=24)ln(0,y,W,y,1.5,'#b07a3c');ln(-10,470,W+10,470,3,'#c92a2a')}
function weight(x,a){shp(rr(x-10,380,20,90,4),'#495057',3);g.save();g.translate(x,RY);g.rotate(a);shp(rr(-60,-8,120,16,6),'#adb5bd',3);for(const s of [-1,1])shp(rr(s*60-16,-34,32,68,6),'#343a40',3);g.restore();shp(ell(x,RY,10,10,10),'#ffd23f',2)}
POP.event({
 id:'jump_rope',name:'Rope of Doom',where:'The Gym of Grudges',moves:0,act:'JUMP',
 help:['Jump: tap W or Space','Jump: tap ↑'],
 blurb:'Two giant gym weights spin a rope, faster and faster. Jump just before it hits your feet! Get tripped and you lose. After 35 seconds the rope catches fire, and that one really stings!',
 arena(){gym();weight(EL[0],0);weight(EL[1],0);ln(EL[0],RY,EL[1],RY+120,4)},
 init(){this.t=0;this.ph=.35;this.sp=1;this.slow=0;this.R=[0,1].map(()=>({air:-1,rec:0,out:false,ft:0}));this.end=null;this.win=-1;this.A=[{},{}];this.fire=false},
 ai(i,dt){const r=this.R[i],a=this.A[i];if(r.out)return{};
  const pass=Math.floor(this.ph)+1;
  if(a.pass!==pass){a.pass=pass;a.err=POP.rnd(-1,1)*lerp(.13,.025,SK());a.dud=Math.random()<lerp(.05,0,SK());a.smart=Math.random()<lerp(.3,.95,SK());a.did=false}
  const tp=(pass-this.ph)/(this.sp*(this.slow>0&&a.smart?.6:1));
  if(!a.did&&r.air<0&&r.rec<=0&&tp<=.15+a.err+(a.dud?.3:0)){a.did=true;return{tu:1}}
  return{}},
 update(dt){this.t+=dt;
  if(this.end!==null){this.end+=dt;for(const r of this.R)if(r.air>=0){r.air+=dt;if(r.air>AIR)r.air=-1}
   this.ph+=this.sp*dt*.3;if(this.end>2){this.done=true;this.result={winner:this.win}}return}
  this.fire=this.t>=SD;
  this.sp=this.t<SD?lerp(1,2.2,this.t/SD):2.2+(this.t-SD)*.04;
  if(this.slow<=0&&Math.random()<.06*dt&&this.t>6)this.slow=1.2;
  if(this.slow>0)this.slow-=dt;
  const sp=this.sp*(this.slow>0?.6:1),prev=this.ph;this.ph+=sp*dt;
  for(let i=0;i<2;i++){const r=this.R[i];if(r.out)continue;const I=inp(this,i,dt);
   if(r.air>=0){r.air+=dt;if(r.air>AIR){r.air=-1;r.rec=REC}}else if(r.rec>0)r.rec-=dt;
   else if(I.tu){r.air=0;sfx('jump')}}
  if(Math.floor(this.ph)>Math.floor(prev)){sfx('tick');
   const hit=[0,1].filter(i=>{const r=this.R[i];/* Focus: a steadier jumper has a wider safe window (lands a little early, clears a little late) */
const k=POP.sb(i,'foc',.3),mid=(SAFE[0]+SAFE[1])/2,hw=(SAFE[1]-SAFE[0])/2*k;return !r.out&&!(r.air>=mid-hw&&r.air<=mid+hw)});
   hit.forEach(i=>{this.R[i].out=true;if(this.fire)POP.die(i,'toast',CX[i],LANES.y[i],{s:LANES.s[i],word:'SIZZLE!'});else{POP.hurt(i,3,'ko');POP.pop('TRIP!',CX[i],LANES.y[i]-120)}POP.shake(.3)});
   if(hit.length){this.win=hit.length===2?-1:1-hit[0];this.end=0;sfx('win')}}
  if(this.end===null&&this.t>=TL){this.win=-1;this.end=0}},
 draw(){const P=POP.P,T=POP.T;gym();
  const a=this.ph*Math.PI*2,mid=Math.cos(a),front=Math.sin(a)<0;    // a=0 rope at the bottom (feet)
  const rope=()=>{const my=RY+RR*.95*Math.cos(a)+40,col=this.fire?'#ff6b00':'#c92a2a';
   shp([[EL[0],RY],[EL[0]+180,RY+(my-RY)*.75],[480,my],[EL[1]-180,RY+(my-RY)*.75],[EL[1],RY]],null,this.fire?7:5,false,col);
   if(this.fire)for(let k=0;k<6;k++){const x=lerp(EL[0]+60,EL[1]-60,k/5),y=lerp(RY,my,1-Math.pow((x-480)/360,2));shp([[x-8,y],[x,y-18-Math.sin(T*20+k)*6],[x+8,y]],'#ffd23f',1.5)}};
  weight(EL[0],a);weight(EL[1],a);
  if(!front)rope();
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c,gy=LANES.y[i],s=LANES.s[i];
   const y=r.air>=0?gy-Math.sin(Math.PI*r.air/AIR)*JH*s:gy;
   if(r.out){drawChar(c,CX[i],gy+6,{s,pose:'splat',mood:'sad'});for(let k=0;k<3;k++){const q=T*4+k*2.1;shp(ell(CX[i]+Math.cos(q)*30,gy-70*s+Math.sin(q)*8,5,5,6),'#ffd23f',1.5)}return}
   drawChar(c,CX[i],y,{s,dir:i?-1:1,pose:this.end!==null&&this.win===i?'cheer':r.air>=0?'jump':'stand',mood:this.fire?'scared':this.sp>1.7?'grit':'happy'})});
  if(front)rope();
  /* the first few passes say when to jump */
  {const tp=(Math.floor(this.ph)+1-this.ph)/(this.sp*(this.slow>0?.6:1));[0,1].forEach(i=>{const r=this.R[i];if(POP.me(i)&&!r.out&&this.end===null&&this.ph<7&&r.air<0&&tp<.42&&tp>.05)POP.cue('JUMP!',CX[i]+(i?90:-90),LANES.y[i]-150)})}
  badge(0,12,56);badge(1,W-12,56,'right');
  txt(this.fire?'FIRE ROPE! NEXT MISS LOSES!':`${Math.max(0,SD-this.t).toFixed(0)}s until FIRE`,W/2,140,this.fire?30:22,this.fire?'#ff6b00':'#111','center',this.fire?5:0);
  txt(`speed x${this.sp.toFixed(1)}`,W/2,170,18,'#495057');if(this.slow>0)txt('...slooow?',W/2,200,24,'#1971c2');
  if(this.end!==null)txt(this.win<0?'BOTH TRIPPED! TIE!':`${P[this.win].c.name.toUpperCase()} SURVIVES!`,W/2,250,38,'#ffd23f','center',6)}
});
})();
