/* Judged event: Statue Stack-Off. Drop wobbly blocks onto your pedestal to build a sculpture.
   Clipboard and a guest judge score it on a random criterion (tallness, neatness, wobbliness or colorfulness). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,clamp=POP.clamp,DUR=24,BH=22,TOP=400,MAXB=12,XS=[240,720],COLS=['#f25f5c','#ffd23f','#06d6a0','#2f80ed','#c77dff','#fb8500'];
/* --- shared judging panel (copied into each judged event: sculpture_showdown, splat_portrait, juggle_jamboree) ---
   Clipboard and the guest judge (POP.cameo(), a viewer-designed object, if there is one) each hold up a score from 1 to 10.
   The criterion is picked at random when the match starts and shown the whole time, so players know what to aim for. */
const QUIRK=['for having lovely arms','because it reminds me of soup','for confidence','because I like the color blue today','for the vibes','because it made me laugh','for being very brave','because I sneezed and it seemed nice'];
function judgeSetup(ev,stats,crit){const P=POP.P,ref=Math.max(stats[0],stats[1],crit.ref||1),clamp=POP.clamp;
 const base=stats.map(s=>clamp(Math.round(2+8*Math.max(0,s)/ref),1,10));
 ev.cards=[0,1].map(i=>P[i].c.dead?[0,0]:[base[i],clamp(base[i]+Math.round(POP.rnd(-1.3,1.3)),1,10)]);
 const live=[0,1].filter(i=>!P[i].c.dead);ev.bonus=-1;if(live.length===2&&Math.random()<.45){ev.bonus=live[Math.floor(Math.random()*2)];ev.cards[ev.bonus][1]=Math.min(10,ev.cards[ev.bonus][1]+1);ev.quirk=QUIRK[Math.floor(Math.random()*QUIRK.length)]}
 ev.tot=ev.cards.map(c=>c[0]+c[1]);ev.jt=0;ev.judge=POP.cameo?POP.cameo():null;
 ev.jwin=live.length===1?live[0]:live.length?(ev.tot[0]>ev.tot[1]?0:ev.tot[1]>ev.tot[0]?1:-1):-1;
 if(live.length===2&&ev.jwin<0&&Math.abs(stats[0]-stats[1])>1e-6){ev.jwin=stats[0]>stats[1]?0:1;ev.tb=1}}
function judgeUpdate(ev,dt){ev.jt+=dt;if(ev.jt>.9&&!ev.js1){ev.js1=1;POP.sfx('pop')}if(ev.jt>1.8&&!ev.js2){ev.js2=1;POP.sfx('pop')}
 if(ev.jt>3&&!ev.js3){ev.js3=1;POP.sfx(ev.jwin>=0?'applause':'aww')}if(ev.jt>5.2&&!ev.done){ev.done=true;ev.result={winner:ev.jwin}}}
function judgeDraw(ev,crit,xs,cy0=150){const {shp,rr,txt,ell,drawChar}=POP,P=POP.P,t=ev.jt;
 shp(rr(250,52,460,44,14),'#fffdf5',3);txt('The judges are scoring: '+crit.name,480,75,22,'#111');
 POP.host(70,250,.6,t<1.2);txt('Clipboard',70,300,16,'#111');
 if(ev.judge){drawChar(ev.judge,890,280,{s:.75,dead:false,talk:t>1.6&&t<2.6,pose:t>3?'cheer':'stand'});txt(ev.judge.name,890,302,16,'#111')}
 [0,1].forEach(i=>{const x=xs[i];[0,1].forEach(k=>{if(t<.9+.9*k)return;const cx=x-38+k*76,cy=cy0;shp(rr(cx-30,cy-26,60,52,6),'#fff',3);ln0(cx,cy+26,cx,cy+60);
   txt(String(ev.cards[i][k]),cx,cy+2,36,ev.cards[i][k]>=7?'#2b9348':ev.cards[i][k]<=3?'#d62828':'#111')});
  if(t>3){shp(rr(x-60,cy0+74,120,36,12),POP.teams[i].col,3);txt('Total '+ev.tot[i],x,cy0+93,22,'#fff','center',3)}});
 if(t>3.4&&ev.bonus>=0)txt((ev.judge?ev.judge.name:'Clipboard')+': +1 to '+P[ev.bonus].c.name+' '+ev.quirk+'!',480,118,18,'#555');
 if(t>3.6){g.font='36px '+POP.FONT;const ww=g.measureText(ev.jwin<0?'A TIE!':P[ev.jwin].c.name+' wins by a hair!').width;shp(rr(480-ww/2-24,256,ww+48,50,16),'#2b2540',3)}
 if(t>3.6)txt(ev.jwin<0?'A TIE!':P[ev.jwin].c.name+(ev.tb?' wins by a hair!':' wins!'),480,280,ev.tb?32:40,'#ffd23f','center',6)}
const ln0=(a,b,c,d)=>POP.ln(a,b,c,d,4,'#8d6e63');

const CRITS=[{id:'tall',name:'TALLNESS',ref:8,tip:'Stack it high!'},{id:'neat',name:'NEATNESS',ref:7,tip:'Line the blocks up neatly!'},
 {id:'wob',name:'WOBBLINESS',ref:3,tip:'Wobblier is better! Just don\'t let it fall.'},{id:'col',name:'COLORFULNESS',ref:5,tip:'Use lots of different colors!'}];
const newBlock=()=>({w:Math.round(rnd(58,84)),col:COLS[Math.floor(Math.random()*COLS.length)]});
POP.event({
 id:'sculpture_showdown',name:'Statue Stack-Off',where:'The Art Gallery',moves:0,act:'DROP',
 help:['Drop a block: W or Space','Drop a block: ↑'],
 blurb:'Build a sculpture! A block swings over your pedestal: tap to drop it. The judges pick a secret... well, not so secret... thing to score. If your tower leans too far, it falls. On you.',
 arena(){gallery()},
 init(){this.t=0;this.ph='make';this.crit=CRITS[Math.floor(Math.random()*CRITS.length)];
  this.R=[0,1].map(i=>({st:[],sx:rnd(-100,100),sd:Math.random()<.5?-1:1,nb:newBlock(),fall:null,cd:.6,wob:0,neat:0,miss:0,topple:0,done:false,cheer:0,ai:{e:null},debris:[]}))},
 topX(r){return r.st.length?r.st[r.st.length-1].x:0},
 ai(i,dt){const r=this.R[i];if(this.ph!=='make'||r.done||r.fall||r.cd>0)return{};const A=r.ai,o=this.R[1-i],lead=r.st.length-o.st.length;
  if(A.e==null){const err=lerp(30,5,SK())/POP.band(lead,.3);let aim=0;if(this.crit.id==='wob'&&r.st.length)aim=(Math.random()<.5?-1:1)*r.nb.w*.3*(Math.abs(this.lean(r))>16?0:1)-this.lean(r)*.6;
   else aim=-this.lean(r)*.5;A.e=aim+rnd(-err,err)}
  return Math.abs(r.sx-(this.topX(r)+A.e))<6?{tu:1}:{}},
 lean(r){return r.st.length?r.st.reduce((a,b)=>a+b.x,0)/r.st.length:0},
 update(dt){this.t+=dt;
  if(this.ph==='judge'){judgeUpdate(this,dt);return}
  this.R.forEach((r,i)=>{r.debris.forEach(d=>{d.vy+=1400*dt;d.y+=d.vy*dt;d.x+=d.vx*dt;d.a+=d.va*dt});r.debris=r.debris.filter(d=>d.y<H+60);r.cheer=Math.max(0,r.cheer-dt);
   if(r.done||POP.P[i].c.dead)return;r.cd-=dt;
   const sp=(150+r.st.length*14)*POP.sb(i,'foc',-.15);/* Focus: the block swings slower for you */r.sx+=r.sd*sp*dt;if(r.sx>110){r.sx=110;r.sd=-1}if(r.sx<-110){r.sx=-110;r.sd=1}
   const I=inp(this,i,dt);if(I.tu&&!r.fall&&r.cd<=0){r.fall={...r.nb,x:r.sx,y:this.hookY(r)+16,vy:0};r.nb=newBlock();r.cd=.45;r.ai.e=null;sfx('whoosh')}
   if(r.fall){const f=r.fall;f.vy+=1500*dt;f.y+=f.vy*dt;const land=TOP-r.st.length*BH-BH;
    if(f.y>=land){const top=r.st.length?r.st[r.st.length-1]:{x:0,w:120};const d=f.x-top.x,lim=(top.w+f.w)/2*.8;r.fall=null;
     if(Math.abs(d)>lim){r.miss++;r.debris.push({x:XS[i]+f.x,y:land,vx:d>0?120:-120,vy:-200,a:0,va:d>0?6:-6,w:f.w,col:f.col});sfx('thud');pop('MISS',XS[i]+f.x,land-20,'#d62828');if((d>0)===(i===1)&&Math.random()<.4)POP.hurt(i,1.2,'ko')}
     else{r.st.push({x:f.x,w:f.w,col:f.col});const q=Math.abs(d)/f.w;r.wob+=Math.min(.6,q);r.neat+=Math.max(0,1-q*2.5);sfx(q<.12?'ding':'thud');r.cheer=.6;
      if(q<.1)pop('PERFECT!',XS[i]+f.x,land-24,'#2b9348');else if(q>.3)pop('WOBBLE!',XS[i]+f.x,land-24,'#fb8500');
      if(Math.abs(this.lean(r))>24*POP.sb(i,'str',.2)&&r.st.length>=3)this.topple(i);/* Strength: you can hold a leaning tower up longer */else if(r.st.length>=MAXB){r.done=true;pop('TOO TALL TO REACH!',XS[i],120,'#2f80ed')}}}}});
  const over=this.t>=DUR||this.R.every((r,i)=>r.done||POP.P[i].c.dead);
  if(over&&this.ph==='make'&&this.R.every(r=>!r.fall)){this.ph='judge';sfx('drumroll',{dur:1.4});
   const st=this.R.map(r=>this.crit.id==='tall'?r.st.length+r.neat*.01:this.crit.id==='neat'?r.neat:this.crit.id==='wob'?r.wob:new Set(r.st.map(b=>b.col)).size+r.st.length*.01);judgeSetup(this,st,this.crit)}},
 topple(i){const r=this.R[i],dir=this.lean(r)>0?1:-1,n=r.st.length;r.topple++;POP.shake(.4);sfx('crash');
  r.st.forEach((b,k)=>r.debris.push({x:XS[i]+b.x,y:TOP-(k+1)*BH,vx:dir*rnd(60,200)*(1+k*.15),vy:-rnd(50,250),a:0,va:dir*rnd(3,8),w:b.w,col:b.col}));r.st=[];r.wob=0;r.neat=0;
  const me=i?1:-1;if(n>=4&&dir===me){POP.die(i,'squash',XS[i]+me*100,440,{word:'CRASH!'});r.done=true}else pop('TIMBER!',XS[i],200,'#d62828')},
 hookY(r){return Math.max(110,TOP-r.st.length*BH-150)},
 draw(){gallery();const P=POP.P;
  this.R.forEach((r,i)=>{const cx=XS[i];shp(rr(cx-60,TOP,120,40,4),'#e9ecef',3);shp(rr(cx-70,TOP+36,140,10,3),'#ced4da',2);
   r.st.forEach((b,k)=>{const y=TOP-(k+1)*BH;shp(rr(cx+b.x-b.w/2,y,b.w,BH,5),b.col,3)});
   r.debris.forEach(d=>{g.save();g.translate(d.x,d.y);g.rotate(d.a);shp(rr(-d.w/2,-BH/2,d.w,BH,5),d.col,3);g.restore()});
   if(this.ph==='make'&&!r.done&&!P[i].c.dead){const hy=this.hookY(r),hx=cx+r.sx;ln(hx,44,hx,hy,2,'#555');shp([[hx-6,hy],[hx+6,hy],[hx,hy+8]],'#888',2);
    if(!r.fall)shp(rr(hx-r.nb.w/2,hy+8,r.nb.w,BH,5),r.nb.col,3)}
   if(r.fall)shp(rr(cx+r.fall.x-r.fall.w/2,r.fall.y,r.fall.w,BH,5),r.fall.col,3);
   const me=i?1:-1;drawChar(P[i].c,cx+me*100,440,{dir:-me,pose:r.cheer>0||(this.ph==='judge'&&this.jwin===i&&this.jt>3)?'cheer':'stand',mood:Math.abs(this.lean(r))>20?'scared':'grit'})});
  badge(0,12,56);badge(1,W-12,56,'right');
  if(this.ph==='make'){shp(rr(330,100,300,56,14),'#fffdf5',3);txt('Judging: '+this.crit.name,W/2,118,22,'#111');txt(this.crit.tip,W/2,141,16,'#555');
   txt(`${Math.max(0,DUR-this.t).toFixed(0)}s`,W/2,186,30)}
  else judgeDraw(this,this.crit,XS)}
});
function gallery(){g.fillStyle='#f4ecd8';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=60)ln(x,0,x,430,1,'#e6dcc2');
 [[90,170],[800,170]].forEach(([x,y],k)=>{shp(rr(x-50,y-40,100,80,4),'#c9a227',4);shp(rr(x-40,y-30,80,60,2),['#bde0fe','#ffd6a5','#caffbf'][k],2);
  if(k===0)shp(ell(x,y,18,18,10),'#ffd23f',2);else if(k===1){shp([[x-30,y+25],[x-5,y-15],[x+15,y+10],[x+30,y-5],[x+30,y+25]],'#6a994e',2)}else shp(rr(x-14,y-14,28,28,6),'#f25f5c',2)});
 shp(rr(-10,430,W+20,130),'#a47148',3);for(let x=-40;x<W;x+=80)ln(x,430,x+40,H,1.5,'#8b5e34')}
})();
