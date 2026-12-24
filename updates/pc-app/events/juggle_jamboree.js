/* Judged event: Juggle Jamboree, a talent show. Run under falling props to catch them, tap to toss them back up.
   The judges score a random criterion: tosses, carefulness, showmanship or chaos. Drop five props and they all land on you. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,clamp=POP.clamp,DUR=26,HY=318,GRAV=700,MAXD=5,KINDS=['ball','pin','apple','ring'];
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
 if(t>3.6){g.font='36px '+POP.FONT;const ww=g.measureText(ev.jwin<0?'A tie!':P[ev.jwin].c.name+' wins by a hair!').width;shp(rr(480-ww/2-24,256,ww+48,50,16),'#2b2540',3)}
 if(t>3.6)txt(ev.jwin<0?'A tie!':P[ev.jwin].c.name+(ev.tb?' wins by a hair!':' wins!'),480,280,ev.tb?32:40,'#ffd23f','center',6)}
const ln0=(a,b,c,d)=>POP.ln(a,b,c,d,4,'#8d6e63');

const CRITS=[{id:'toss',name:'Most tosses',ref:16,tip:'Toss as many times as you can!'},{id:'care',name:'Carefulness',ref:12,tip:'Toss a lot, drop nothing!'},
 {id:'show',name:'Showmanship',ref:12,tip:'Keep lots of props in the air at once!'},{id:'chaos',name:'Chaos',ref:4,tip:'Drop things! (But five drops and it all lands on you.)'}];
const lo=i=>i*480+50,hi=i=>i*480+430;
function prop(k,x,y,a){g.save();g.translate(x,y);g.rotate(a);
 if(k==='ball')shp(ell(0,0,13,13,12),'#f25f5c',3);else if(k==='pin'){shp([[-5,-18],[5,-18],[9,0],[6,18],[-6,18],[-9,0]],'#fff',3);ln(-7,-6,7,-6,3,'#d62828')}
 else if(k==='apple'){shp(ell(0,2,13,12,12),'#80b918',3);ln(0,-10,3,-17,2.5,'#7f5539')}else{shp(ell(0,0,15,15,14),null,7,true,'#c77dff');shp(ell(0,0,15,15,14),null,2)}g.restore()}
POP.event({
 id:'juggle_jamboree',name:'Juggle Jamboree',where:'The Big Stage',moves:1,act:'Toss',
 help:['Move: A and D, toss: W or Space','Move: ← and →, toss: ↑'],
 blurb:'Talent show time! Run under falling props to catch them and tap to toss them back up. More props join as you go. The judges say what they want to see. Drop five and they all land on your head.',
 arena(){stage()},
 init(){this.t=0;this.ph='make';this.crit=CRITS[Math.floor(Math.random()*CRITS.length)];
  this.R=[0,1].map(i=>({x:(lo(i)+hi(i))/2,props:[],held:null,ht:0,toss:0,drop:0,airMax:0,next:0,done:false,ai:{tx:null,rt:0,e:0}}));
  this.R.forEach((r,i)=>{const p={x:r.x,y:HY,vx:0,vy:0,k:'ball',a:0,va:0};r.props.push(p);r.held=p})},
 ai(i,dt){const r=this.R[i],A=r.ai;if(this.ph!=='make'||r.done)return{};const o={};const chaos=this.crit.id==='chaos'&&r.drop<3;
  A.rt-=dt;if(A.rt<=0){A.rt=lerp(.5,.15,SK())*rnd(.8,1.3);A.e=rnd(-1,1)*lerp(60,8,SK());A.skip=chaos&&Math.random()<.35}
  const fl=r.props.filter(p=>p!==r.held&&!p.gone&&(p.vy>0||p.y<HY-40));let best=null,bt=9;
  fl.forEach(p=>{const dy=HY-p.y,tt=(-p.vy+Math.sqrt(Math.max(0,p.vy*p.vy+2*GRAV*dy)))/GRAV;if(tt<bt){bt=tt;best=p}});
  const tx=best&&!A.skip?clamp(best.x+best.vx*bt,lo(i)+20,hi(i)-20):null;
  if(tx!=null&&bt<lerp(.9,2.5,SK())){const d=tx+A.e-r.x;o.l=d<-8;o.r=d>8}
  const lead=r.toss-this.R[1-i].toss;if(r.held&&r.ht>lerp(.7,.2,SK())*rnd(.6,1.4)/POP.band(lead,.25))o.tu=1;return o},
 update(dt){this.t+=dt;if(this.ph==='judge'){judgeUpdate(this,dt);this.R.forEach(r=>this.phys(r,dt,true));return}
  this.R.forEach((r,i)=>{if(r.done||POP.P[i].c.dead){this.phys(r,dt,true);return}const I=inp(this,i,dt);
   const ms=290*POP.sb(i,'spd',.18);if(I.l)r.x-=ms*dt;if(I.r)r.x+=ms*dt;/* Speed: gets under props quicker */r.x=clamp(r.x,lo(i),hi(i));
   const cap=this.t<5?1:this.t<11?2:this.t<18?3:4;if(this.t>r.next&&r.props.filter(p=>!p.gone).length<cap){r.next=this.t+2.5;r.props.push({x:rnd(lo(i)+30,hi(i)-30),y:40,vx:0,vy:60,k:KINDS[r.props.length%KINDS.length],a:0,va:rnd(-4,4)});sfx('whoosh')}
   if(r.held){r.ht+=dt;r.held.x=r.x+18;r.held.y=HY;
    if(I.tu||r.ht>1.8){const p=r.held,strong=!!I.tu;p.vy=strong?-rnd(560,650):-380;const mid=(lo(i)+hi(i))/2;p.vx=clamp((mid-r.x)*.2+rnd(-45,45),-120,120);p.va=rnd(-8,8);r.held=null;r.ht=0;if(strong){r.toss++;sfx('swish')}else sfx('whoosh')}}
   this.phys(r,dt,false,i);const air=r.props.filter(p=>!p.gone&&p!==r.held&&p.y<HY-20).length;r.airMax=Math.max(r.airMax,air)});
  if((this.t>=DUR||this.R.every((r,i)=>r.done||POP.P[i].c.dead))&&this.ph==='make'){this.ph='judge';sfx('drumroll',{dur:1.4});
   const st=this.R.map(r=>this.crit.id==='toss'?r.toss-r.drop*.01:this.crit.id==='care'?r.toss-r.drop*3:this.crit.id==='show'?r.airMax*3+r.toss/3:r.drop+r.toss*.01);judgeSetup(this,st,this.crit)}},
 phys(r,dt,frozen,i){r.props.forEach(p=>{if(p===r.held||p.gone)return;const py=p.y;p.vy+=GRAV*dt;p.y+=p.vy*dt;p.x+=p.vx*dt;p.a+=p.va*dt;
   if(i!=null){if(p.x<lo(i)-20){p.x=lo(i)-20;p.vx=Math.abs(p.vx)}if(p.x>hi(i)+20){p.x=hi(i)+20;p.vx=-Math.abs(p.vx)}}
   if(!frozen&&py<HY&&p.y>=HY&&p.vy>0&&Math.abs(p.x-r.x)<52*(i!=null?POP.sb(i,'foc',.2):1)){/* Focus: safer hands, a wider catch */if(!r.held){r.held=p;r.ht=0;sfx('pop')}else{p.vy=-260;p.vx=rnd(-80,80);sfx('bonk')}}
   if(p.y>452){p.gone=true;if(!frozen&&i!=null){r.drop++;sfx('thud');pop('Drop '+r.drop,p.x,420,'#d62828');
     if(r.drop>=MAXD){r.done=true;POP.shake(.4);POP.die(i,'squash',r.x,440,{word:'Bonk bonk bonk!'})}
     }}});
  r.props=r.props.filter(p=>!p.gone||p===r.held)},
 draw(){stage();const P=POP.P;ln(W/2,120,W/2,430,3,'#5a189a');
  this.R.forEach((r,i)=>{drawChar(P[i].c,r.x,440,{dir:i?-1:1,pose:r.held?'jump':this.ph==='judge'&&this.jwin===i&&this.jt>3?'cheer':'stand',mood:r.drop>=4?'scared':'happy'});
   r.props.forEach(p=>prop(p.k,p.x,p.y,p.a));
   if(this.ph==='make'){txt(`tosses ${r.toss}   drops ${r.drop}/${MAXD}`,(lo(i)+hi(i))/2,128,18,r.drop>=4?'#d62828':'#fff','center',3)}});
  badge(0,12,56);badge(1,W-12,56,'right');
  if(this.ph==='make'){shp(rr(330,52,300,56,14),'#fffdf5',3);txt('Judging: '+this.crit.name,W/2,70,20,'#111');txt(this.crit.tip,W/2,93,15,'#555');txt(`${Math.max(0,DUR-this.t).toFixed(0)}s`,W/2,165,26,'#fff','center',3)}
  else judgeDraw(this,this.crit,[240,720],160)}
});
function stage(){g.fillStyle='#3c096c';g.fillRect(0,0,W,H);for(let k=0;k<5;k++){g.fillStyle='rgba(255,240,180,.08)';g.beginPath();g.moveTo(100+k*190,0);g.lineTo(40+k*190,430);g.lineTo(200+k*190,430);g.fill()}
 shp(rr(-10,-10,W+20,40),'#c1121f',3);for(let x=0;x<W;x+=60)shp([[x,28],[x+30,28],[x+15,50]],'#c1121f',3);
 shp(rr(-10,430,W+20,130),'#c9a66b',3);for(let x=-40;x<W;x+=80)ln(x,430,x+40,H,1.5,'#a8834a');shp(rr(-10,430,W+20,10),'#8d6e63',2)}
})();
