/* Batch D10: Dance-Off. Notes fall down 3 lanes (LEFT, DANCE, RIGHT) to a hit line on the beat.
   Perfect (within 60 ms) = 3, good (within 130 ms) = 1, miss = 0. A 10-note streak doubles points.
   35 s song with a procedural beat; it gets busier as it goes. The loser's final pose collapses. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const BPM=120,BEAT=60/BPM,SONG=35,FALL=1.6,PF=.06,GD=.13,GOOD=GD;
let HITY=470,TOPY=150;   /* on a touch screen the hit line moves up so the on-screen buttons don't cover it */
const LC=['#ef476f','#ffd23f','#4cc9f0'],LN=['◀','★','▶'];

POP.event({
 id:'dance_off',name:'Dance-Off',where:'The Disco Garage',moves:1,act:'DANCE',
 help:['P1: A = left, W = middle, D = right','P2: ← left, ↑ middle, → right'],
 touch:'◀ left arrow, DANCE for the star, ▶ right arrow',
 blurb:'Notes fall down three lanes to the beat. Hit LEFT, DANCE or RIGHT just as each note reaches the line. Perfect hits score big, and a streak of 10 doubles your points. Best score when the song ends wins.',
 arena(){g.fillStyle='#240046';g.fillRect(0,0,W,H);shp(ell(480,110,40,40,14),'#ced4da',3);for(let k=0;k<6;k++)shp([[480,110],[200+k*120,430],[260+k*120,430]],['rgba(239,71,111,.25)','rgba(76,201,240,.25)','rgba(255,210,63,.25)'][k%3],0);
  shp(rr(-10,430,W+20,130),'#3c096c',3);for(let x=0;x<W;x+=80)shp(rr(x,430,80,40),(x/80)%2?'#7b2cbf':'#5a189a',1)},

 init(){HITY=POP.touch?300:470;TOPY=150;this.t=0;this.next=0;this.notes=[];let b=4;
  // procedural chart: same notes for both players
  while(b*BEAT<SONG-1.5){const tt=b*BEAT,dense=tt/SONG;this.notes.push({t:tt,l:Math.floor(Math.random()*3)});
   b+=Math.random()<.25+dense*.5?.5:1;if(Math.random()<.12)b+=1}
  this.S=[0,1].map(()=>({sc:0,streak:0,best:0,hits:this.notes.map(()=>null),fb:'',fbt:0,pose:0}));this.beatN=-1},

 judge(i,lane){const s=this.S[i],PERF=PF*POP.sb(i,'foc',.3),GOOD=GD*POP.sb(i,'foc',.25);/* Focus: wider timing windows */let best=-1,bd=1;this.notes.forEach((n,k)=>{if(s.hits[k]!==null||n.l!==lane)return;const d=Math.abs(n.t-this.t);if(d<bd){bd=d;best=k}});
  if(best<0||bd>GOOD*1.6){s.streak=0;s.fb='oops';s.fbt=.4;return}
  if(bd<=PERF){s.hits[best]=3}else if(bd<=GOOD){s.hits[best]=1}else{s.hits[best]=0;s.streak=0;s.fb='miss';s.fbt=.4;return}
  s.streak++;s.best=Math.max(s.best,s.streak);const pts=s.hits[best]*(s.streak>=10?2:1);s.sc+=pts;s.fb=s.hits[best]===3?'PERFECT!':'good';s.fbt=.45;s.pose=(s.pose+1)%4;sfx(s.hits[best]===3?'pop':'tick')},

 ai(i,dt){const s=this.S[i],a={};s.plan=s.plan||{};
  this.notes.forEach((n,k)=>{if(s.hits[k]!==null||s.plan[k]!==undefined||n.t-this.t>.5)return;
   const lead=s.sc-this.S[1-i].sc,b=lead>6?.9:lead<-6?1.08:1,r=Math.random();
   const pPerf=lerp(.3,.85,SK())*b,pMiss=lerp(.25,.03,SK())/b;
   s.plan[k]=r<pMiss?null:n.t+(r<pMiss+pPerf?POP.rnd(-.045,.045):(Math.random()<.5?-1:1)*POP.rnd(.07,.12))});
  for(const k in s.plan){const at=s.plan[k];if(at!==null&&this.t>=at){const l=this.notes[k].l;if(l===0)a.tl=1;else if(l===1)a.tu=1;else a.tr=1;s.plan[k]=null;break}}
  return a},

 update(dt){this.t+=dt;const bn=Math.floor(this.t/BEAT);if(bn!==this.beatN){if(this.beatN<0&&window.MUSIC)MUSIC.restart(); /* line the event song up with the beat */if(this.t>=SONG&&window.MUSIC)MUSIC.gate(false);this.beatN=bn;if(this.t<SONG)sfx(bn%2?'tick':'thud')}
  this.S.forEach((s,i)=>{const I=inp(this,i,dt);s.fbt=Math.max(0,s.fbt-dt);
   if(I.tl)this.judge(i,0);if(I.tu)this.judge(i,1);if(I.tr)this.judge(i,2);
   this.notes.forEach((n,k)=>{if(s.hits[k]===null&&this.t-n.t>GD*POP.sb(i,'foc',.25)*1.6){s.hits[k]=0;s.streak=0;s.fb='miss';s.fbt=.35}})});
  if(this.t>SONG){const a=this.S[0].sc,b=this.S[1].sc;if(!this.endT){this.endT=this.t;const L=a===b?-1:a>b?1:0;if(L>=0)POP.hurt(L,1.5,'ko')}
   if(this.t-this.endT>1.2){this.done=true;this.result={winner:a===b?-1:a>b?0:1}}}},

 drawLanes(i,x0){const s=this.S[i],T=POP.T,lw=70;
  shp(rr(x0-8,TOPY-10,lw*3+16,HITY-TOPY+40,10),'rgba(0,0,0,.35)',2);
  for(let l=0;l<3;l++){const lx=x0+l*lw+lw/2;ln(lx,TOPY,lx,HITY,1.5,'rgba(255,255,255,.25)');shp(ell(lx,HITY,26,14,12),null,3,true,LC[l]);txt(LN[l],lx,HITY+30,20,LC[l])}
  this.notes.forEach((n,k)=>{const dtn=n.t-this.t;if(dtn>FALL||dtn<-.3)return;if(s.hits[k]!==null&&s.hits[k]>0)return;const y=HITY-dtn/FALL*(HITY-TOPY),lx=x0+n.l*lw+lw/2;
   shp(ell(lx,y,24,14,12),s.hits[k]===0?'#6c757d':LC[n.l],3);txt(LN[n.l],lx,y+1,16,'#111')});
  if(s.fbt>0)txt(s.fb,x0+lw*1.5,TOPY+60,30,s.fb==='PERFECT!'?'#06d6a0':s.fb==='good'?'#fff':'#ff4d4d','center',4);
  txt(`${s.sc}`,x0+lw*1.5,TOPY-40,40,'#fff','center',5);if(s.streak>=10)txt(`x2 streak ${s.streak}`,x0+lw*1.5,TOPY-8,20,'#ffd23f','center',3)},

 draw(){const T=POP.T,P=POP.P,S=this.S,beat=(this.t/BEAT)%1;
  g.fillStyle='#240046';g.fillRect(0,44,W,H);
  for(let k=0;k<6;k++){const a=T*.7+k;shp([[W/2,110],[W/2+Math.cos(a)*600-30,560],[W/2+Math.cos(a)*600+30,560]],['rgba(239,71,111,.18)','rgba(76,201,240,.18)','rgba(255,210,63,.18)'][k%3],0)}
  shp(ell(W/2,110,34+(1-beat)*4,34+(1-beat)*4,14),'#ced4da',3);for(let q=0;q<6;q++)ln(W/2-30,96+q*6,W/2+30,96+q*6,1,'#868e96');
  shp(rr(-10,480,W+20,80),'#3c096c',3);for(let x=0;x<W;x+=80)shp(rr(x,480,80,60),((x/80)+Math.floor(this.t/BEAT))%2?'#7b2cbf':'#5a189a',1);
  this.drawLanes(0,40);this.drawLanes(1,W-40-210);
  const end=this.t>SONG,a=S[0].sc,b=S[1].sc;
  [0,1].forEach(i=>{const x=i?W/2+90:W/2-90,lost=end&&(i?b<a:a<b),won=end&&(i?b>a:a>b),ps=['cheer','jump','run','pull'][S[i].pose];
   drawChar(P[i].c,x,500-(beat<.2&&!end?6:0),{s:.9,dir:i?-1:1,pose:lost?'splat':won?'cheer':ps,mood:lost?'sad':S[i].fbt>0&&S[i].fb!=='PERFECT!'&&S[i].fb!=='good'?'surprised':'happy'})});
  badge(0,12,56);badge(1,W-12,56,'right');
  bar(W/2-120,170,240,Math.min(1,this.t/SONG),'#ffd23f');txt(end?(a===b?'TIE!':'WINNER!'):'song',W/2,200,20,'#fff','center',3)}
});
})();
