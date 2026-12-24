/* Batch D11: Micro Mayhem. Both players play the same tiny microgame side by side (left half P1, right half P2).
   6 microgames from a pool of 8, each about 4 s, getting faster. A fail costs a heart (4 hearts); run out and you go boom.
   Most cleared after 6 wins; if level, sudden-death microgames until someone pulls ahead (45 s cap). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const HW=W/2,SLOT=[-130,0,130],CAP=45;

const MG={
 pop:{verb:'Pop!',def:false,init:p=>{p.sz=0},
  upd(p,I,dt){p.sz=.5+.5*Math.sin(p.mt*p.sp*3.2-1.6);if(I.tu){p.res=p.sz>.86;sfx('pop')}},
  ai:p=>({tu:p.ok?(p.sz>.9?1:0):(p.mt>=p.bad?1:0)}),
  draw(p,cx){const r=30+p.sz*80;if(p.res===null)shp(ell(cx,300,r*.9,r,16),'#ef476f',3);else if(p.res)txt('Pop!',cx,300,50,'#ffd23f','center',5);else shp(ell(cx,300,r*.9,r,16),'#adb5bd',3);ln(cx,300+r,cx,440,2);if(p.res===null){g.setLineDash([9,8]);shp(ell(cx,300,99*.9,99,24),null,3,true,'#6c757d');g.setLineDash([])}}},
 dodge:{verb:'Dodge!',def:true,init:p=>{p.slot=1;p.tgt=1},
  upd(p,I,dt){if(I.tl)p.slot=Math.max(0,p.slot-1);if(I.tr)p.slot=Math.min(2,p.slot+1);if(p.mt>p.len*.7&&p.res===null){p.res=p.slot!==p.tgt;if(!p.res){sfx('thud');POP.shake(.15)}}},
  ai:p=>p.mt>p.react&&p.ok&&p.slot===p.tgt?{tr:p.tgt<2?1:0,tl:p.tgt===2?1:0}:{},
  draw(p,cx){const ay=p.res===null?120+Math.max(0,(p.mt/(p.len*.7)))**2*300:420;shp(ell(cx+SLOT[p.tgt],440,40*(ay/420),8,10),'rgba(0,0,0,.3)',0);
   shp([[cx+SLOT[p.tgt]-40,ay],[cx+SLOT[p.tgt]+40,ay],[cx+SLOT[p.tgt]+28,ay-30],[cx+SLOT[p.tgt]-28,ay-30]],'#495057',3);txt('Anvil',cx+SLOT[p.tgt],ay-14,14,'#fff')}},
 catch:{verb:'Catch!',def:false,init:p=>{p.slot=1;p.tgt=Math.random()<.5?0:2},
  upd(p,I,dt){if(I.tl)p.slot=Math.max(0,p.slot-1);if(I.tr)p.slot=Math.min(2,p.slot+1);if(p.mt>p.len*.75&&p.res===null){p.res=p.slot===p.tgt;sfx(p.res?'win':'splash')}},
  ai:p=>p.mt>p.react?(p.ok?{tl:p.slot>p.tgt?1:0,tr:p.slot<p.tgt?1:0}:{}):{},
  draw(p,cx){const y=p.res===null?120+(p.mt/(p.len*.75))*250:p.res?300:430,x=cx+SLOT[p.tgt];shp(rr(x-30,y-30,60,34,6),'#ffafcc',3);shp(rr(x-30,y-40,60,12,6),'#fff',2);shp(ell(x,y-48,6,8,8),'#ef476f',2)}},
 stop:{verb:'Stop!',def:false,init:p=>{p.a=Math.random()*6;p.g=Math.random()*6},
  upd(p,I,dt){if(p.res===null){p.a+=dt*p.sp*4.2;if(I.tu){const d=Math.abs(((p.a-p.g)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI);p.res=d<.42;sfx('click')}}},
  ai:p=>{const d=Math.abs(((p.a-p.g)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI);return{tu:p.ok?(d<.2&&p.mt>.4?1:0):(p.mt>=p.bad&&d>.6?1:0)}},
  draw(p,cx){shp(ell(cx,300,110,110,24),'#fffdf5',4);const seg=[];for(let q=0;q<=8;q++){const a=p.g-.42+q*.105;seg.push([cx+Math.cos(a)*108,300+Math.sin(a)*108])}shp([[cx,300],...seg],'#06d6a0',2);
   ln(cx,300,cx+Math.cos(p.a)*100,300+Math.sin(p.a)*100,6,'#111');shp(ell(cx,300,10,10,8),'#ef476f',2)}},
 mash:{verb:'Mash!',def:false,init:p=>{p.n=0;p.need=Math.round(13+p.lv*1.5)},
  upd(p,I,dt){if(I.tu&&p.res===null){p.n++;sfx('tick');if(p.n>=p.need){p.res=true;sfx('pop')}}},
  ai:p=>({tu:Math.random()<(p.ok?p.need/(p.len*.75):p.need/(p.len*1.6))/60*1.1?1:0}),
  draw(p,cx){const f=Math.min(1,p.n/p.need),r=30+f*90;ln(cx-130,300-118,cx+130,300-118,3,'#ef476f');txt('to here',cx+150,196,16,'#ef476f');shp(ell(cx,420-r,r,r,18),p.res?'#ffd23f':'#4cc9f0',3);shp(rr(cx-20,420,40,30,4),'#adb5bd',3)}},
 dont:{verb:"Don't!",def:true,init:p=>{},
  upd(p,I,dt){if((I.tu||I.tl||I.tr)&&p.res===null){p.res=false;sfx('bonk')}},
  ai:p=>p.ok?{}:(p.mt>=p.bad?{tu:1}:{}),
  draw(p,cx){shp(ell(cx,300,70,70,16),p.res===false?'#adb5bd':'#ef476f',4);txt(p.res===false?'oops':'Push me',cx,300,22,'#fff','center',3);txt('(don\'t)',cx,400,20,'#6c757d')}},
 feed:{verb:'Feed!',def:false,init:p=>{p.o=0},
  upd(p,I,dt){p.o=Math.max(0,Math.sin(p.mt*p.sp*2.6-2.2));if(I.tu&&p.res===null){p.res=p.o>.55;sfx(p.res?'pop':'bonk')}},
  ai:p=>({tu:p.ok?(p.o>.8?1:0):(p.mt>=p.bad&&p.o<.2?1:0)}),
  draw(p,cx){shp(ell(cx,300,100,90,18),'#ffd166',4);shp(ell(cx,330,50,4+p.o*40,14),'#6a040f',3);shp(ell(cx-35,270,8,8,8),'#111',0);shp(ell(cx+35,270,8,8,8),'#111',0);
   if(p.res===null)shp(ell(cx+150,330,22,18,10),'#e9c46a',3);else if(p.res)txt('Yum!',cx,200,36,'#06d6a0','center',4)}},
 snip:{verb:'Snip!',def:false,init:p=>{p.x=-150;p.ln=POP.rnd(-60,60)},
  upd(p,I,dt){if(p.res===null){p.x=-170+((p.mt*p.sp*170)%340);if(I.tu){p.res=Math.abs(p.x-p.ln)<18;sfx('click')}}},
  ai:p=>({tu:p.ok?(Math.abs(p.x-p.ln)<8?1:0):(p.mt>=p.bad&&Math.abs(p.x-p.ln)>40?1:0)}),
  draw(p,cx){shp(rr(cx-170,250,340,120,4),'#fffdf5',3);for(let y=200;y<420;y+=16)ln(cx+p.ln,y,cx+p.ln,y+8,4,'#ef476f');
   const x=cx+p.x;shp(ell(x-12,420,12,9,10),null,3);shp(ell(x+12,420,12,9,10),null,3);ln(x-6,410,x+6,300,4);ln(x+6,410,x-6,300,4)}}
};
const POOL=Object.keys(MG);
/* one line on what to do, shown the whole time under the big word */
const HOW={pop:'Tap when it fills the circle',dodge:'Move out of the way: ◀ ▶',catch:'Move under the cupcake: ◀ ▶',stop:'Tap when the hand is on green',mash:'Tap fast, up to the line',dont:'Touch nothing!',feed:'Tap when the mouth is open',snip:'Tap on the dotted line'};

POP.event({
 id:'microgame_gauntlet',name:'Micro Mayhem',where:'The TV Studio',moves:1,act:'Go',
 help:['P1: A/D move, W go','P2: ←/→ move, ↑ go'],
 touch:'◀ ▶ move, tap Go',
 blurb:'Tiny games, four seconds each, getting faster every time. Read the big word and the hint under it, and do it quick. Fail and you lose a heart, and four lost hearts means kaboom. Clear the most to win.',
 arena(){g.fillStyle='#2b2d42';g.fillRect(0,0,W,H);shp(rr(220,90,520,300,20),'#8d99ae',5);shp(rr(240,110,480,260,10),'#4cc9f0',3);txt('Micro Mayhem',480,240,48,'#fff','center',5);shp(rr(-10,430,W+20,130),'#5c677d',3)},

 init(){this.t=0;this.lv=0;this.order=POOL.slice().sort(()=>Math.random()-.5).slice(0,6);this.P=[0,1].map(()=>({hearts:4,clear:0,dead:false}));this.start()},
 start(){const id=this.lv<this.order.length?this.order[this.lv]:POOL[Math.floor(Math.random()*POOL.length)];this.mg=MG[id];this.id=id;this.sp=Math.pow(1.15,this.lv);this.len=4/this.sp;this.mt=0;this.show=0;
  /* Focus: the moving parts (balloon, spinner, mouth, scissors) go a bit slower for you. Strength: MASH needs fewer taps */
  this.st=[0,1].map(i=>{const p={mt:0,sp:this.sp*POP.sb(i,'foc',-.14),len:this.len,res:null,lv:this.lv,react:POP.rnd(.15,.4)*lerp(1.8,.8,SK())};this.mg.init(p);if(p.need)p.need=Math.round(p.need/POP.sb(i,'str',.18));return p});
  if(this.id==='dodge')this.st.forEach(p=>p.tgt=p.slot)},

 ai(i,dt){const p=this.st[i];if(!p||this.show>0||p.res!==null||this.P[i].dead)return{};
  if(p.ok===undefined){const lead=this.P[i].clear-this.P[1-i].clear;p.ok=Math.random()<(lerp(.55,.92,SK())-.03*this.lv)*(lead>0?.92:lead<0?1.06:1);p.bad=POP.rnd(.2,.8)*this.len}
  return this.mg.ai(p)},

 update(dt){this.t+=dt;
  if(this.show>0){this.show-=dt;if(this.show<=0){
    const alive=this.P.filter(q=>!q.dead).length,a=this.P[0],b=this.P[1];
    if(a.dead||b.dead||this.t>CAP||(this.lv>=6&&a.clear!==b.clear)){this.done=true;this.result={winner:a.dead&&b.dead?(a.clear===b.clear?-1:a.clear>b.clear?0:1):a.dead?1:b.dead?0:a.clear===b.clear?-1:a.clear>b.clear?0:1};return}
    this.start()}return}
  this.mt+=dt;
  this.st.forEach((p,i)=>{if(this.P[i].dead)return;p.mt=this.mt;const I=inp(this,i,dt);if(p.res===null)this.mg.upd(p,I,dt)});
  if(this.mt>=this.len||this.st.every((p,i)=>p.res!==null||this.P[i].dead)&&this.mt>this.len*.5){
   this.st.forEach((p,i)=>{const q=this.P[i];if(q.dead)return;if(p.res===null)p.res=this.mg.def;if(p.res)q.clear++;else{q.hearts--;POP.hurt(i,.6,'pain');if(q.hearts<=0){q.dead=true;POP.die(i,'blast',(i?HW:0)+HW/2,470,{s:.55,word:'Kaboom!'})}}});
   sfx(this.st.some(p=>p.res)?'win':'bonk');this.lv++;this.show=.9}},

 draw(){const T=POP.T,Pl=POP.P;g.fillStyle='#2b2d42';g.fillRect(0,44,W,H);
  [0,1].forEach(i=>{const x0=i?HW:0,cx=x0+HW/2,p=this.st[i],q=this.P[i];
   g.save();g.beginPath();g.rect(x0+8,130,HW-16,H-138);g.clip();
   g.fillStyle=['#ffe5ec','#e0fbfc','#fff3b0','#d8f3dc'][this.lv%4];g.fillRect(x0,130,HW,H);
   if(!q.dead){this.mg.draw(p,cx);if(this.id==='dodge'||this.id==='catch')drawChar(Pl[i].c,cx+SLOT[p.slot],460,{s:.55,pose:'run',mood:p.res===false?'sad':'grit'})
    else drawChar(Pl[i].c,x0+60,500,{s:.5,pose:p.res?'cheer':'stand',mood:p.res===false?'sad':'happy'})}
   if(this.show<=0&&!q.dead){txt(this.mg.verb+' '+HOW[this.id],cx,154,20,'#111','center',0)}
   if(this.mt<.6&&this.show<=0)txt(this.mg.verb,cx,230,64,'#fff','center',7);
   if(this.show>0&&p.res!==null&&!q.dead)txt(p.res?'✓ Yes!':'✗ Nope',cx,250,52,p.res?'#06d6a0':'#ff4d4d','center',6);
   g.restore();shp(rr(x0+8,130,HW-16,H-138,12),null,5);
   for(let h=0;h<4;h++){const hx=x0+(i?74:30)+h*34,hy=112;shp([[hx,hy+12],[hx-14,hy-2],[hx-8,hy-10],[hx,hy-4],[hx+8,hy-10],[hx+14,hy-2]],h<q.hearts?'#ef476f':'#495057',2)}
   txt(`cleared ${q.clear}`,x0+HW-(i?24:64),112,22,'#fff','right',3)});
  bar(W/2-50,60+38,100,Math.min(1,this.mt/this.len),'#ffd23f');
  badge(0,12,56);badge(1,W-12,56,'right');txt(this.lv<6?`Game ${Math.min(6,this.lv+1)} of 6`:'Sudden death',W/2,80,20,'#fff','center',3)}
});
})();
