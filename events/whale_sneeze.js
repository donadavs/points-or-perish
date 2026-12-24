/* Location event (inside_whale): Whale Sneeze. Standing on the whale's tongue. "AH... AH..." means a sneeze is coming:
   the whale breathes in (pulls you back toward the throat), then "CHOO!" blows you toward the mouth.
   Hold GRIP to hang on, but grip gets tired fast. Blown out of the mouth = blast. Sucked into the throat = fall.
   Sometimes the whale fakes it. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const LOC='inside_whale',GY=440,MOUTH=900,THROAT=70,DUR=36,GRIP=2.2;
const back=()=>{const f=POP.BGS[LOC];if(f)f();else{g.fillStyle='#4a1d2e';g.fillRect(0,0,W,H)}};
POP.event({
 id:'whale_sneeze',name:'Whale Sneeze',where:'Inside a Whale',location:LOC,moves:1,act:'GRIP',help:['P1: A/D walk, hold W to grip','P2: ←/→ walk, hold ↑ to grip'],
 blurb:'We are inside a whale and it has a tickle in its nose. AH... AH... pulls you back toward the throat, so walk away from it. CHOO blows you out, so hold GRIP! Your grip gets tired, and sometimes the whale fakes it. Blown out of the mouth or sucked down the throat, you are out.',
 arena(){back()},
 init(){this.t=0;this.ph='calm';this.pt=0;this.next=2.2;this.R=[0,1].map(i=>({x:460,v:0,grip:GRIP,hold:false,dead:false,dir:i?-1:1,react:0,good:0,blown:0,miss:false}))},
 ai(i,dt){const r=this.R[i],a={};if(r.dead)return a;const o=this.R[1-i];
  if(this.ph==='calm'){r.react=lerp(.65,.12,SK())+Math.random()*.15;r.miss=Math.random()<lerp(.4,.04,SK())*POP.sb(i,'cun',-.2)*(this.R[0].blown+this.R[1].blown>0&&r.blown<o.blown?1.3:1);const mid=460;if(Math.abs(r.x-mid)>20)(r.x<mid?a.r=1:a.l=1);return a}
  if(this.ph==='ah'){// inhale pulls left: walk right; grip a bit before the expected choo
   if(!r.miss&&this.pt>r.react&&this.pt>this.ahLen-lerp(.15,.7,SK())-.1&&r.grip>.9)a.u=1;else if(r.x<520)a.r=1;
   if(r.x<THROAT+140&&r.grip>.3)a.u=1;return a}
  if(this.ph==='choo'){if(this.pt>(r.miss?.22+Math.random()*.2:lerp(.2,0,SK())*Math.random())&&r.grip>0)a.u=1;else if(r.x>MOUTH-260)a.l=1;return a}
  if(this.ph==='fake'){if(Math.random()<lerp(.03,.25,SK()))r.hold=false;else a.u=r.hold;if(r.x>600)a.l=1}
  return a},
 update(dt){this.t+=dt;this.pt+=dt;
  if(this.ph==='calm'&&this.pt>this.next){this.ph='ah';this.pt=0;this.ahLen=POP.rnd(.9,2.1);this.fake=this.t>8&&Math.random()<.25;this.tell=[0,1].map(i=>POP.P[i].ctrl!=='cpu'&&Math.random()<(POP.stat(i,'cun')-1)/4*.85);sfx('gasp',{v:.6})}
  else if(this.ph==='ah'&&this.pt>this.ahLen){this.pt=0;if(this.fake){this.ph='fake';sfx('aww',{v:.5})}else{this.ph='choo';sfx('explosion',{p:1.3,v:.6});POP.shake(.5)}}
  else if((this.ph==='choo'&&this.pt>.7)||(this.ph==='fake'&&this.pt>.8)){this.ph='calm';this.pt=0;this.next=POP.rnd(1.6,3.2)}
  const wind=this.ph==='ah'?-150-this.pt*40:this.ph==='choo'?1250:0;
  this.R.forEach((r,i)=>{if(r.dead)return;const I=inp(this,i,dt);
   r.hold=!!I.u&&r.grip>0;if(r.hold)r.grip-=dt/POP.sb(i,'str',.15);else r.grip=Math.min(GRIP,r.grip+dt*.65);
   const mv=r.hold?0:(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;
   r.x+=(mv*200+(r.hold?0:wind*POP.sb(i,'str',-.075)))*dt;if(!r.hold)r.blown+=Math.abs(wind)*dt;if(this.ph==='choo'&&r.hold&&!r.got){r.got=1}
   if(r.x>MOUTH){r.dead=true;POP.die(i,'blast',MOUTH-20,GY,{s:.8,dir:1,word:'ACHOO!'})}
   else if(r.x<THROAT){r.dead=true;POP.die(i,'fall',THROAT+10,GY,{s:.8,dir:-1,word:'GULP!'})}});
  if(this.ph!=='choo')this.R.forEach(r=>r.got=0);
  const d0=this.R[0].dead,d1=this.R[1].dead;
  if(d0||d1){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0};return}
  if(this.t>DUR){this.done=true;const a=this.R[0].blown,b=this.R[1].blown;this.result={winner:Math.abs(a-b)<20?-1:a<b?0:1}}},
 draw(){const P=POP.P,T=POP.T;back();g.fillStyle='rgba(80,10,30,.3)';g.fillRect(0,44,W,H);
  shp([[0,GY],[W,GY],[W,H],[0,H]],'#e56b6f',3);for(let x=40;x<W;x+=70)shp(ell(x,GY+20,8,4,8),'#d1495b',0);
  shp(rr(-20,GY-200,THROAT+20,200,40),'#3a0f22',3);txt('THROAT',THROAT-20,GY-220,16,'#fff','center',4);
  for(let k=0;k<5;k++)shp([[MOUTH+k*14,90],[MOUTH+7+k*14,140],[MOUTH+14+k*14,90]],'#fff',2);for(let k=0;k<5;k++)shp([[MOUTH+k*14,GY],[MOUTH+7+k*14,GY-40],[MOUTH+14+k*14,GY]],'#fff',2);
  g.fillStyle='rgba(180,220,255,.5)';g.fillRect(MOUTH+70,90,W,GY-90);
  if(this.ph==='ah'){txt('AH'+'.'.repeat(1+Math.floor(this.pt*3)%3)+(this.pt>.8?' AH...':''),W/2,150,46,'#fff','center',6);for(let k=0;k<6;k++){const x=(W-((T*300+k*160)%W));ln(x,200+k*35,x-40,200+k*35,2,'rgba(255,255,255,.6)')}}
  if(this.ph==='choo'){txt('CHOO!!',W/2,150,64,'#ffd23f','center',7);for(let k=0;k<8;k++){const x=(T*1200+k*120)%W;ln(x,170+k*30,x+80,170+k*30,3,'rgba(255,255,255,.8)')}}
  if(this.ph==='fake'&&this.pt>.1)txt('...nope.',W/2,150,40,'#fff','center',6);
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c;if(r.dead)return;const lean=this.ph==='choo'&&!r.hold?1:0;
   drawChar(c,r.x,GY-(i?22:0),{s:i?.75:.85,dir:r.dir,pose:r.hold?'pull':lean?'jump':'run',mood:this.ph==='ah'?'scared':this.ph==='choo'?(r.hold?'grit':'surprised'):'happy'});
   if(this.ph==='ah'&&this.tell&&this.tell[i]){const hy=GY-(i?22:0)-(i?120:136);if(this.fake&&this.pt>.4)txt('fake...?',r.x,hy,18,'#fff','center',4);else if(!this.fake&&this.pt>this.ahLen-.35)txt('!',r.x,hy,30,POP.teams[i].col,'center',5)}
   if(r.hold){shp(ell(r.x,GY+6,14,8,8),'#d1495b',2)}bar(r.x-30,GY+(i?-8:24),60,r.grip/GRIP,r.grip<.6?'#ff4d4d':POP.teams[i].col)});
  [0,1].forEach(i=>{const r=this.R[i];if(!POP.me(i)||r.dead||this.done)return;const y=GY-(i?190:200);if(this.ph==='choo'&&!r.hold)POP.cue('HOLD GRIP!',r.x,y,'#e63946');else if(this.ph==='ah'&&this.pt>.3&&!r.hold)POP.cue('WALK ▶ GET READY',r.x,y,'#2f80ed',20)});
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#fff','center',5)}
});
})();
