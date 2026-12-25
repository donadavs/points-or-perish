/* Batch B7: Find the Cake. Watch three cups shuffle, then pick the one with the cake. Round 5 hides an anvil. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,SX=[300,480,660],TY=390,ROUNDS=5;
const cup=(x,y,lift)=>{const yy=y-lift;shp([[x-46,yy],[x-32,yy-96],[x+32,yy-96],[x+46,yy]],'#e63946',3);shp(rr(x-50,yy-8,100,14,6),'#c1121f',3);ln(x-26,yy-70,x+26,yy-70,3,'#fff')};
const cake=(x,y)=>{shp([[x-28,y],[x+28,y],[x+28,y-26],[x-28,y-34]],'#ffe5b4',3);shp([[x-28,y-34],[x+28,y-26],[x+28,y-20],[x-28,y-26]],'#ff8fab',2);shp(ell(x-6,y-40,6,6,8),'#e63946',2)};
const anvil=(x,y)=>{shp([[x-36,y],[x+36,y],[x+24,y-14],[x+30,y-30],[x+44,y-36],[x-30,y-36],[x-22,y-14]],'#495057',3)};
const table=()=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1b4332');gr.addColorStop(1,'#2d6a4f');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let k=0;k<5;k++)shp(ell(100+k*190,120,60,18,12),'#ffd23f33',0);
 shp([[140,TY],[820,TY],[860,H+10],[100,H+10]],'#fefae0',3);for(let x=150;x<820;x+=40)ln(x,TY,x-(480-x)*.08,H,1,'#e9d8a6');shp(rr(130,TY-8,700,14,4),'#bc6c25',3)};

POP.event({
 id:'shell_game',name:'Find the Cake',where:"The Host's Table",moves:1,act:'Pick',
 help:['Choose: A and D. Pick: W or Space','Choose: ← and →. Pick: ↑'],
 blurb:'A slice of cake hides under one of three cups. Watch the shuffle, then move your arrow and tap Pick. Five rounds, and they get faster. In round 5 one cup hides an anvil instead. Do not pick the anvil!',
 arena(){table();SX.forEach(x=>cup(x,TY,0))},
 init(){this.t=0;this.round=0;this.pts=[0,0];this.newRound()},
 newRound(){this.round++;this.ph='show';this.pt=0;this.cups=[0,1,2].map(s=>({slot:s,has:null}));
  const ck=Math.floor(Math.random()*3);this.cups[ck].has='cake';
  if(this.round===ROUNDS){const o=[0,1,2].filter(k=>k!==ck);this.cups[o[Math.floor(Math.random()*2)]].has='anvil'}
  const n=Math.min(11,2+this.round*2),dur=Math.max(.26,.6-this.round*.065);this.swaps=[];
  for(let k=0;k<n;k++){const a=Math.floor(Math.random()*3);this.swaps.push({a,b:(a+1+Math.floor(Math.random()*2))%3,dur})}
  this.sw=0;this.swt=0;this.ptr=[1,1];this.pick=[null,null];this.A=[{},{}];
  /* Cunning: a sharp eye sometimes spots a cake crumb by the right cup */
  this.peek=[0,1].map(i=>Math.random()<(POP.stat(i,'cun')-1)/4*.55)},
 slotOf(has){const c=this.cups.find(c=>c.has===has);return c?c.slot:-1},

 ai(i,dt){const A=this.A[i];if(this.ph!=='pick'||this.pick[i]!=null)return{};
  if(A.goal==null){const lead=this.pts[i]-this.pts[1-i],n=this.swaps.length,sp=this.swaps[0].dur;
   const p=lerp(.4,.95,SK())-n*.012-(.6-sp)*.4-(lead>0?.1:0)+.12*POP.sv(i,'cun')+(this.peek[i]?.25:0);
   A.goal=Math.random()<p?this.slotOf('cake'):Math.floor(Math.random()*3);A.rt=rnd(.35,.8)}
  A.rt-=dt;if(A.rt>0)return{};A.rt=rnd(.15,.3);
  const d=A.goal-this.ptr[i];return d<0?{tl:1,l:true}:d>0?{tr:1,r:true}:{tu:1,u:true}},

 update(dt){this.t+=dt;this.pt+=dt;
  if(this.ph==='show'&&this.pt>1.6){this.ph='shuffle';this.pt=0;sfx('thud')}
  else if(this.ph==='shuffle'){this.swt+=dt;const s=this.swaps[this.sw];
   if(s&&this.swt>=s.dur){const ca=this.cups.find(c=>c.slot===s.a),cb=this.cups.find(c=>c.slot===s.b);ca.slot=s.b;cb.slot=s.a;this.sw++;this.swt=0;sfx('tick')}
   if(this.sw>=this.swaps.length){this.ph='pick';this.pt=0}}
  else if(this.ph==='pick'){
   for(let i=0;i<2;i++){if(this.pick[i]!=null)continue;const I=inp(this,i,dt);
    if(I.tl)this.ptr[i]=Math.max(0,this.ptr[i]-1);if(I.tr)this.ptr[i]=Math.min(2,this.ptr[i]+1);if(I.tl||I.tr)sfx('click');
    if(I.tu){this.pick[i]=this.ptr[i];sfx('pop')}}
   if(this.pick.every(p=>p!=null)||this.pt>3.2){this.pick=this.pick.map((p,i)=>p??this.ptr[i]);this.ph='reveal';this.pt=0;
    const ck=this.slotOf('cake'),an=this.slotOf('anvil');
    [0,1].forEach(i=>{const x=SX[this.pick[i]];if(this.pick[i]===ck){this.pts[i]++;pop('Cake! +1',x+(i?30:-30),TY-180-i*36,POP.teams[i].col)}
     else if(this.pick[i]===an){POP.die(i,'squash',i?890:70,470,{dir:i?-1:1,word:'Clang!'})}
     else pop('empty',x+(i?30:-30),TY-180-i*36,'#adb5bd')});sfx('win')}}
  else if(this.ph==='reveal'&&this.pt>1.8){
   const dead=[0,1].some(i=>POP.P[i].c.dead),tie=this.pts[0]===this.pts[1];
   if(dead||(this.round>=ROUNDS&&!tie)||this.round>=ROUNDS+2)this.finish();else this.newRound()}},
 finish(){if(this.done)return;this.done=true;const sc=i=>(POP.P[i].c.dead?-100:0)+this.pts[i],a=sc(0),b=sc(1);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const P=POP.P,T=POP.T;table();POP.host(W/2,150,.7,this.ph==='show');
  const pos=c=>{let x=SX[c.slot],y=TY,z=0;const s=this.ph==='shuffle'&&this.swaps[this.sw];
   if(s&&(c.slot===s.a||c.slot===s.b)){const f=Math.min(1,this.swt/s.dur),to=c.slot===s.a?s.b:s.a;x=SX[c.slot]+(SX[to]-SX[c.slot])*f;z=c.slot===s.a?1:-1;y=TY+z*Math.sin(f*Math.PI)*22}return{x,y,z}};
  const lift=this.ph==='show'?Math.min(1,this.pt*3,Math.max(0,(1.5-this.pt)*3))*58:this.ph==='reveal'?Math.min(1,this.pt*4)*62:0;
  const cs=this.cups.slice().sort((a,b)=>pos(a).z-pos(b).z);
  cs.forEach(c=>{const p=pos(c);if(lift>0&&c.has){if(c.has==='cake')cake(p.x,p.y);else if(this.ph==='reveal'&&P.some(q=>q.c.dead))null;else anvil(p.x,p.y)}cup(p.x,p.y,lift)});
  if(this.ph==='pick')[0,1].forEach(i=>{if(!this.peek||!this.peek[i]||P[i].ctrl==='cpu'||this.pick[i]!=null)return;const x=SX[this.slotOf('cake')]+(i?22:-22);for(let k=0;k<3;k++)shp(ell(x+k*7-7,TY+6+(k%2)*3,3,2.5,6),'#f4c27a',1.2)});
  if(this.ph==='reveal')[0,1].forEach(i=>{if(P[i].c.dead&&this.pt<.5)anvil(i?890:70,200+this.pt*500)});
  // contestants watching
  [0,1].forEach(i=>{const c=P[i].c,x=i?890:70;drawChar(c,x,470,{pose:this.ph==='reveal'&&this.pick[i]===this.slotOf('cake')?'cheer':'stand',mood:this.ph==='shuffle'?'surprised':this.ph==='pick'?'grit':'happy',dir:i?-1:1})});
  // arrows
  const cpuHide=i=>POP.mode!=='2p'&&P[i].ctrl==='cpu';
  if(this.ph==='pick')[0,1].forEach(i=>{const col=POP.teams[i].col,y=TY+30+i*44;
   if(this.pick[i]!=null){txt('Locked in',i?W-110:110,128,22,col,'center',4);return}
   if(cpuHide(i)){txt('thinking...',W-110,128,22,col,'center',4);return}
   const x=SX[this.ptr[i]];shp([[x,y],[x-18,y+26],[x+18,y+26]],col,3);txt(POP.mode==='cpu'?'You':i?'P2':'P1',x,y+40,16,'#111')});
  if(this.ph==='reveal')[0,1].forEach(i=>{const x=SX[this.pick[i]]+(i?22:-22),y=TY+30;shp([[x,y],[x-14,y+22],[x+14,y+22]],POP.teams[i].col,3)});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>txt(`${this.pts[i]} cake${this.pts[i]===1?'':'s'}`,i?W-24:24,106,26,POP.teams[i].col,i?'right':'left',4));
  const rt=this.round>ROUNDS?'Sudden death':this.round===ROUNDS?'Round 5: beware the anvil':`Round ${this.round} of ${ROUNDS}`;
  txt(rt,W/2,72,24,'#fff','center',4);if(this.ph==='pick')txt(`Pick! ${Math.max(0,Math.ceil(3.2-this.pt))}`,W/2,240,40,'#ffd23f','center',5)}
});
})();
