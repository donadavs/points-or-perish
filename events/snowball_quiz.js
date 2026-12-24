/* Batch B10: Snowball Smarts. True or false about the cast. LEFT = TRUE, RIGHT = FALSE. Wrong answers get pelted; 3 wrong = frozen solid. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,wrap,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,NQ=7,QT=5,PX=[250,710],GY=470;
// Cast facts (from the roster): name -> something true about them.
const CAST=[['Astronaut','treats every event like a space mission'],['Banana','is a prankster who thinks everything is a joke'],['Battery','cannot sit still for one second'],
 ['Brick','is super strong'],['Bucket','cries at absolutely everything'],['Cactus','hates hugs'],['Calculator','works out the odds out loud'],['Candle','is wildly dramatic'],
 ['Cheese','cannot stop making cheesy puns'],['Domino','thinks every plan is a chain reaction'],['Evil Cat','is always plotting'],['Feather','never says a word'],
 ['Frog','only ever says ribbit'],['Glue Stick','never lets go of a grudge'],['Goldfish','has a three-second memory'],['Good Cat','is kind to everyone, even their evil twin'],
 ['Hamster','hides snacks in their cheeks'],['Hourglass','thinks everything takes too long'],['Kite','hates being tied down'],['Lamp','thinks every idea they have is genius'],
 ['Magnet','gets attached to everyone'],['Marble','just rolls with it'],['Mirror','cannot stop admiring themselves'],['Mug','runs entirely on coffee'],
 ['Paperclip','panics about every choice'],['Peanut','thinks everything is rigged'],['Pigeon','is obsessed with bread'],['Pizza Slice','thinks everything is a party'],
 ['Plunger','helps way too much'],['Rubber Duck','only quacks and squeaks'],['Sandwich','is always hungry'],['Scissors','is brutally honest'],
 ['Snow Globe','lives in a fantasy world'],['Sock','is searching for their missing pair'],['Spoon','loves to gossip'],['Stamp','needs everything approved in writing'],
 ['Sticky Note','forgets everything instantly'],['Tape Measure','measures everything'],['Teapot','is polite even in a disaster'],['Thimble','warns everyone about danger'],
 ['Toaster','is hot-tempered'],['Toilet','insists they are a throne'],['Toothbrush','is obsessed with cleanliness'],['Traffic Cone','is gloomy and tired'],
 ['Trophy','already thinks they won'],['Umbrella','expects disaster at all times'],['Whistle','cheers for absolutely everything'],['Wrench','wants to fix everything'],
 ['Many Eyes','notices something nice about everyone'],['Shadow Horse','is a gentle giant'],['Grin','never stops smiling']];
const SILLY=[['A sponge can drink a whole lake.',0],['Snow is cold.',1],['Fish ride bicycles to school.',0],['A triangle has three sides.',1],['The moon is made of cheese.',0],
 ['Penguins live in the desert.',0],['Bananas are yellow when they are ripe.',1],['A spider has eight legs.',1],['Clouds are made of cotton candy.',0],['Ice melts when it gets warm.',1],
 ['Cows say moo.',1],['A week has ten days.',0],['Plants need water to grow.',1],['Toasters make ice cream.',0],['The sun comes up in the morning.',1],
 ['Snowmen love hot tubs.',0],['Bees make honey.',1],['A clipboard is a kind of sandwich.',0],['Frogs can jump.',1],['Socks always come in threes.',0],
 ['Rainbows have colours in them.',1],['Elephants are smaller than mice.',0],['Five is more than three.',1],['Pigeons are made of bread.',0],['You use an umbrella in the rain.',1],
 ['Snowballs are hot.',0],['A circle has corners.',0],['Owls are awake at night.',1],['Mugs can hold drinks.',1],['Rocks are softer than pillows.',0]];
function bank(){const q=SILLY.map(([s,a])=>({s,a:!!a}));
 CAST.forEach(([n,f],k)=>{q.push({s:`${n} ${f}.`,a:true});let o=CAST[(k+1+Math.floor(Math.random()*(CAST.length-1)))%CAST.length];q.push({s:`${n} ${o[1]}.`,a:false})});
 return q}
const hut=()=>{POP.sky('#b8c0ff','#e7ecff');for(let k=0;k<30;k++){g.fillStyle='#fff';g.fillRect((k*173+POP.T*20*(k%3+1))%W,(k*97+POP.T*40*(k%2+1))%H,3,3)}
 shp(rr(-10,420,W+20,H),'#f8f9fa',3);shp([[60,420],[60,250],[200,180],[340,250],[340,420]],'#8ecae6',3);shp([[620,420],[620,250],[760,180],[900,250],[900,420]],'#8ecae6',3);
 shp(rr(-10,416,W+20,14),'#fff',2)};
const cannon=(x,y,a)=>{shp(rr(x-26,y-18,52,36,10),'#6c757d',3);shp(rr(x-12,y+12,24,30+a*8,6),'#495057',3);shp(ell(x,y-24,20,10,10),'#fff',2)};
const ice=(x,y,c)=>{g.globalAlpha=.65;shp(rr(x-c.w/2-22,y-c.h-50,c.w+44,c.h+56,8),'#caf0f8',4,true,'#90e0ef');g.globalAlpha=1;ln(x-20,y-c.h-30,x+4,y-c.h,2,'#fff')};

POP.event({
 id:'snowball_quiz',name:'Snowball Smarts',where:'Frosty Quiz Hut',moves:1,act:null,
 help:['True: A. False: D','True: ←. False: →'],
 touch:'◀ True, False ▶',
 blurb:'True or false! Tap Left for true and Right for false. Answer fast for a bonus point. Get one wrong and the snowball cannon gets you. Three wrong and you are frozen solid!',
 arena(){hut();PX.forEach(x=>cannon(x,140,0))},
 init(){this.t=0;this.qn=0;this.pts=[0,0];this.wrong=[0,0];this.Q=bank().sort(()=>Math.random()-.5);this.next()},
 next(){this.qn++;this.q=this.Q[this.qn-1];this.ph='ask';this.pt=0;this.ans=[null,null];this.at=[0,0];this.A=[{},{}];this.res=[null,null];this.snow=[0,0];
  /* Cunning: a sharp contestant sometimes has a hunch (usually right) */
  this.hint=[0,1].map(i=>Math.random()<(POP.stat(i,'cun')-1)/4*.5?(Math.random()<.85?this.q.a:!this.q.a):null)},

 ai(i,dt){if(this.ph!=='ask'||this.ans[i]!=null||POP.P[i].c.dead)return{};const A=this.A[i];
  if(A.t==null){const lead=this.pts[i]-this.pts[1-i];A.ok=Math.random()<lerp(.55,.9,SK())*(lead>2?.9:1)+(this.hint[i]===this.q.a?.15:0);A.t=Math.min(4.7,lerp(3.5,1.2,SK())*rnd(.75,1.25))}
  if(this.pt<A.t)return{};const tr=A.ok?this.q.a:!this.q.a;return tr?{tl:1,l:true}:{tr:1,r:true}},

 update(dt){this.t+=dt;this.pt+=dt;
  if(this.ph==='ask'){[0,1].forEach(i=>{if(this.ans[i]!=null||POP.P[i].c.dead)return;const I=inp(this,i,dt);if(I.tl||I.tr){this.ans[i]=!!I.tl;this.at[i]=this.pt;sfx('click')}});
   const live=[0,1].filter(i=>!POP.P[i].c.dead);if(live.every(i=>this.ans[i]!=null)||this.pt>=QT){this.ph='reveal';this.pt=0;this.judge()}}
  else if(this.ph==='reveal'){this.snow=this.snow.map(s=>s?s+dt:0);
   if(this.pt>.5)[0,1].forEach(i=>{if(this.wrong[i]>=3&&!POP.P[i].c.dead)POP.die(i,'blast',PX[i],GY,{word:'Snowed out!'})});
   if(this.pt>1.9){const dead=[0,1].filter(i=>POP.P[i].c.dead).length;if(this.qn>=NQ||dead>0)this.finish();else this.next()}}},
 judge(){[0,1].forEach(i=>{if(POP.P[i].c.dead)return;const ok=this.ans[i]===this.q.a;this.res[i]=ok;
  if(ok){const fast=this.at[i]<2*POP.sb(i,'cun',.25);this.pts[i]+=fast?2:1;pop(fast?'+2 speedy!':'+1',PX[i],230,fast?'#ffd23f':'#06d6a0')}
  else{this.wrong[i]++;this.snow[i]=.01;sfx('splash');POP.hurt(i,1);pop(this.ans[i]==null?'Too slow!':'Wrong!',PX[i],230,'#ff4d4d')}});sfx(this.res.some(r=>r)?'win':'thud')},
 finish(){if(this.done)return;this.done=true;const sc=i=>(POP.P[i].c.dead?-100:0)+this.pts[i]-this.wrong[i]*.01,a=sc(0),b=sc(1);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const P=POP.P,T=POP.T;hut();
  shp(rr(150,96,660,96,14),'#fffdf5',3);txt(`Question ${this.qn} of ${NQ}`,W/2,114,18,'#6c757d');wrap(this.q.s,W/2,144,620,this.q.s.length>44?24:28,'#111','center');
  if(this.ph==='ask'){const f=1-this.pt/QT;shp(rr(W/2-120,180,240,8,4),'#fff',2);shp(rr(W/2-120,180,Math.max(4,240*f),8,4),f<.3?'#ef233c':'#4361ee',0)}
  if(this.ph==='reveal')txt(this.q.a?'True!':'False!',W/2,226,44,this.q.a?'#06d6a0':'#ef233c','center',5);
  [0,1].forEach(i=>{const x=PX[i],c=P[i].c;cannon(x,240-0,this.snow[i]?1:0);
   const hy=GY-24-c.h;
   if(c.dead)return;
   drawChar(c,x,GY,{pose:this.res[i]?'cheer':'stand',mood:this.res[i]===false?'sad':this.wrong[i]>=2?'scared':'grit'});
   for(let k=0;k<this.wrong[i];k++)shp(ell(x-14+k*14,hy-4-k*6,16,9,10),'#fff',2);
   if(this.ph==='ask'&&this.hint&&this.hint[i]!=null&&P[i].ctrl!=='cpu'&&this.ans[i]==null){const tx=x+(i?-150:150);shp(ell(tx,GY-130,70,26,14),'#fff',2.5);shp(ell(tx+(i?40:-40),GY-96,8,6,8),'#fff',2);txt(`hmm... ${this.hint[i]?'True':'False'}?`,tx,GY-130,18,'#555','center')}
   if(this.snow[i]&&this.snow[i]<.3){const f=this.snow[i]/.3;shp(ell(x,280+(hy-280)*f,14,14,10),'#fff',2.5)}
   if(this.ph==='ask'&&this.ans[i]!=null)txt('✔ Locked',x,hy-30,22,POP.teams[i].col,'center',4);
   if(this.ph==='reveal'&&this.ans[i]!=null)txt(this.ans[i]?'said true':'said false',x,hy-30,20,'#111','center');
   for(let k=0;k<3;k++)txt(k<this.wrong[i]?'❄':'○',x-30+k*30,GY+26,24,k<this.wrong[i]?'#4cc9f0':'#adb5bd','center',k<this.wrong[i]?2:0)});
  shp(rr(16,300,120,50,12),'#06d6a0',3);txt('◀ True',76,326,24,'#fff','center',3);shp(rr(W-136,300,120,50,12),'#ef233c',3);txt('False ▶',W-76,326,24,'#fff','center',3);
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>txt(`${this.pts[i]} points`,i?W-24:24,104,24,POP.teams[i].col,i?'right':'left',4))}
});
})();
