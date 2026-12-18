/* Batch B4: One Chair Left. Musical chairs, one chair, best of 5. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,CX=480,RX=300,RY=38,CY=440,REACH=78,TAU=Math.PI*2;
const pos=u=>({x:CX+RX*Math.cos(u*TAU),y:CY+RY*Math.sin(u*TAU),front:Math.sin(u*TAU)>0});
const near=u=>{const a=((u%1)+1)%1,d1=.25-a,d2=.75-a;let d=[d1,d2,d1+1,d2-1].reduce((b,v)=>Math.abs(v)<Math.abs(b)?v:b);return d};// signed loop distance to nearest chair side
const chair=(x,y,s=1)=>{shp(rr(x-30*s,y-110*s,60*s,64*s,8),'#c1121f',3);shp(rr(x-34*s,y-50*s,68*s,14*s,4),'#e5383b',3);
 [[-28,-36],[28,-36]].forEach(([a])=>ln(x+a*s,y-36*s,x+a*s*1.05,y,4,'#6a040f'))};
const ballroom=()=>{g.fillStyle='#3c1f4a';g.fillRect(0,0,W,H);for(let k=0;k<8;k++){const x=60+k*120;shp(rr(x-26,90,52,250,4),'#5a2d6e',2);shp(ell(x,90,30,12,10),'#ffd23f',2)}
 shp(ell(W/2,70,60,26,14),'#ffe8a3',3);for(let k=-3;k<=3;k++)ln(W/2+k*14,92,W/2+k*20,120,2,'#ffe8a3');
 shp(rr(-10,350,W+20,H-340),'#8c5e3c',3);for(let x=-40;x<W;x+=80)ln(x,350,x+60,H,1.5,'#6f4a2f');shp(ell(CX,CY,RX+50,RY+22,30),'#a8744d55',2,true,'#d4a373')};

POP.event({
 id:'musical_chairs',name:'One Chair Left',where:'The Ballroom',moves:1,act:'SIT',
 help:['Walk: A and D. Sit: W or Space','Walk: ← and →. Sit: ↑'],
 blurb:'March around the chair while the music plays. When it stops, dash to the chair and sit first! Sit too soon and you freeze. Watch out for fake stops. First to 3 wins, and a tie at 2-2 means the loser falls through the trapdoor.',
 arena(){ballroom();chair(CX,CY)},
 init(){this.t=0;this.wins=[0,0];this.round=0;this.pid=0;this.trap=null;this.R=[0,1].map(()=>({u:0,frz:0,seat:false,dir:1,ai:{}}));this.newRound()},
 newRound(){this.round++;this.mt=0;this.setPh('music');this.dur=rnd(2.6,5.2);this.fake=Math.random()<.55?rnd(1,this.dur-.6):-1;this.faked=false;this.winner=null;
  this.R.forEach((r,i)=>{r.u=(i?.5:0)+rnd(-.08,.08);r.frz=0;r.seat=false});this.final=this.wins[0]===2&&this.wins[1]===2},
 setPh(p){this.ph=p;this.pt=0;this.pid++},

 ai(i,dt){const r=this.R[i],A=r.ai,o=this.R[1-i];if(A.pid!==this.pid){A.pid=this.pid;A.fell=null;A.rt=lerp(.5,.18,SK())*rnd(.8,1.3)/POP.band(this.wins[i]-this.wins[1-i],.2)}
  if(r.frz>0||r.seat)return{};
  if(this.ph==='music'||this.ph==='scratch'){
   if(this.ph==='scratch'){if(A.fell==null)A.fell=Math.random()<lerp(.3,.03,SK())*POP.sb(i,'cun',-.5);if(A.fell){A.rt-=dt;if(A.rt<=0){A.fell=false;return{tu:1}}}}
   const d=near(r.u);if(A.lg==null||Math.abs(d)>.2)A.lg=Math.random()<lerp(.15,.85,SK());
   if(A.lg&&d>-.03&&d<.12)return{l:true};if(SK()>.4&&Math.abs(d)>.2)return{r:true};return{}}
  if(this.ph==='stop'){A.rt-=dt;if(A.rt>0)return{};const d=near(r.u),p=pos(r.u);
   if(Math.abs(p.x-CX)<REACH-12)return{tu:1};return d>0?{r:true}:{l:true}}
  return{}},

 update(dt){this.t+=dt;this.pt+=dt;const ph=this.ph;
  if(ph==='music'){this.mt+=dt;if(this.fake>0&&!this.faked&&this.mt>=this.fake){this.faked=true;this.setPh('scratch');sfx('bonk')}else if(this.mt>=this.dur){this.setPh('stop');sfx('thud')}}
  else if(ph==='scratch'&&this.pt>.7)this.setPh('music');
  window.MUSIC&&MUSIC.gate(this.ph==='music'); /* the song only plays while the chairs music is on */
  if(this.ph==='music'||this.ph==='scratch'||this.ph==='stop'){
   const order=Math.random()<.5?[0,1]:[1,0];
   for(const i of order){const r=this.R[i],I=inp(this,i,dt);if(r.seat)continue;if(r.frz>0){r.frz-=dt;continue}
    const v=(I.r?1:0)-(I.l?1:0);
    if(this.ph==='stop'){r.u+=v*.3*POP.sb(i,'spd',.2)*dt;/* Speed: a quicker dash to the chair */if(v)r.dir=v}else{r.u+=.11*(v>0?1.7:v<0?.45:1)*dt;r.dir=1}
    if(I.tu){const p=pos(r.u);
     if(this.ph!=='stop'){r.frz=POP.sb(i,'cun',-.5);/* Cunning: fooled less badly, back on your feet sooner */sfx('bonk');POP.hurt(i,1);pop('TOO SOON!',p.x,p.y-120,'#ff4d4d')}
     else if(Math.abs(p.x-CX)<REACH&&this.winner==null){r.seat=true;this.winner=i;sfx('win');pop('SEATED!',CX,CY-150,POP.teams[i].col)}
     else{r.frz=.35;pop('MISS',p.x,p.y-110,'#adb5bd')}}}
   if(this.ph==='stop'&&(this.winner!=null||this.pt>5)){const w=this.winner;if(w!=null)this.wins[w]++;
    this.setPh('result');if(this.final&&w!=null){this.trap=1-w;sfx('jump')}}}
  else if(this.ph==='result'){
   if(this.trap!=null&&this.pt>.6&&!POP.P[this.trap].c.dead){const p=pos(this.R[this.trap].u);POP.die(this.trap,'fall',p.x,p.y,{s:p.front?1:.86,word:'TRAPDOOR!'})}
   if(this.pt>1.7){if(this.wins[0]>=3||this.wins[1]>=3||this.round>=7||this.t>50)this.finish();else this.newRound()}}},
 finish(){if(this.done)return;this.done=true;const[a,b]=this.wins;this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const P=POP.P,T=POP.T;ballroom();
  // jukebox
  const play=this.ph==='music',jx=110,jy=250;shp(rr(jx-50,jy-80,100,150,40),'#e76f51',3);shp(ell(jx,jy-30,30,30,14),this.ph==='scratch'?'#ffd23f':play?'#06d6a0':'#ef233c',3);
  if(this.ph==='scratch'){txt('SCRATCH!',jx+20,jy-110,26,'#ffd23f','center',4)}
  if(play)for(let k=0;k<4;k++){const a=(T*.6+k/4)%1;txt(k%2?'♪':'♫',jx+40+a*140,jy-60-a*90+Math.sin(T*4+k)*10,34,'#ffd23f','center',3)}
  if(this.ph==='stop')txt('SIT!',W/2,150,64,'#ef233c','center',6);
  const draw=(i)=>{const r=this.R[i],c=P[i].c;if(r.seat){drawChar(c,CX,CY-50,{pose:'cheer',mood:'happy'});return}
   const p=pos(r.u),s=p.front?1:.86;if(this.trap===i&&this.ph==='result'){const f=Math.min(1,this.pt*2);shp(ell(p.x,p.y,40,10,12),'#111',2);if(c.dead)return;drawChar(c,p.x,p.y+f*60,{s,pose:'stand',mood:'scared'});return}
   drawChar(c,p.x,p.y,{s,pose:this.ph==='result'?(this.winner===i?'cheer':'stand'):r.frz>0?'stand':'run',mood:r.frz>0?'angry':this.ph==='stop'?'grit':'happy',dir:this.ph==='stop'?r.dir:(p.front?1:-1)});
   if(r.frz>.4){shp(rr(p.x-30,p.y-24-c.h*s-30,60,24,6),'#bde0fe',2);txt('FROZEN',p.x,p.y-24-c.h*s-18,16,'#1d3557')}};
  const back=[0,1].filter(i=>!this.R[i].seat&&!pos(this.R[i].u).front),front=[0,1].filter(i=>!back.includes(i)&&!this.R[i].seat);
  back.forEach(draw);if(this.final)shp(rr(CX-44,CY-2,88,12,3),'#555',2);chair(CX,CY);this.R.forEach((r,i)=>{if(r.seat)draw(i)});front.forEach(draw);
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const x=i?W-24:24;for(let k=0;k<3;k++)shp(ell(x+(i?-1:1)*k*26,112,10,10,10),k<this.wins[i]?POP.teams[i].col:'#fff',2.5)});
  txt(this.final?'FINAL ROUND: TRAPDOOR!':`Round ${this.round}`,W/2,72,26,this.final?'#ffd23f':'#fff','center',4)}
});
})();
