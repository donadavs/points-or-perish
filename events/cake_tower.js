/* Batch C8: Cake Skyscraper. A crane swings each cake layer; drop it right on the one below. Overhang gets sliced off. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp}=POP;
const CX=[300,660],PLATE=500,LH=22,W0=150,DROPS=12,AMP=140,HOOK=160,CHX=[90,870];
const COLS=['#f7d08a','#7b4b2a','#ff8fab','#f7d08a','#c9e4ca','#7b4b2a'];
function bg(top){g.fillStyle='#ffe5ec';g.fillRect(0,top,W,H);for(let x=0;x<W;x+=48)shp(rr(x,top,24,H-top,0),'#ffd6e0',0);
 [[30,top+120],[W-210,top+120]].forEach(([x,y])=>{shp(rr(x,y,180,12,3),'#c08552',2.5);for(let k=0;k<4;k++){const cx=x+24+k*42;shp([[cx-14,y],[cx-10,y-18],[cx+10,y-18],[cx+14,y]],'#f4a261',2);shp(ell(cx,y-22,14,9,10),['#fff','#ff8fab','#a0e7e5','#fbe7c6'][k],2)}});
 shp(rr(-10,PLATE+14,W+20,60,0),'#e9c46a',3);for(let x=0;x<W;x+=70)ln(x,PLATE+14,x+20,H,1.5,'#c9a227');
 shp(rr(60,top+54,W-120,12,4),'#6c757d',3);txt('The Bakery Crane',W/2,PLATE+30,22,'#b5179e')}
function layer(x,y,w,k,a=1){if(w<1)return;g.globalAlpha=a;shp(rr(x-w/2,y-LH,w,LH,5),COLS[k%COLS.length],2.5);
 const n=Math.max(1,Math.floor(w/22));for(let j=0;j<n;j++){const dx=x-w/2+(j+.5)*w/n;shp(ell(dx,y-LH+2,w/n/2,5,8),'#fff',0)}ln(x-w/2+3,y-LH+1,x+w/2-3,y-LH+1,3,'#fff');g.globalAlpha=1}
function plate(cx){shp(ell(cx,PLATE+6,W0/2+30,10,18),'#fff',3);shp(rr(cx-12,PLATE+6,24,10,2),'#ddd',2)}

POP.event({
 id:'cake_tower',turns:true,name:'Cake Skyscraper',where:'The Bakery Crane',moves:0,act:'Drop',
 help:['W or Space: drop the cake layer','↑: drop the cake layer'],
 blurb:'Build the tallest cake in the bakery. The crane swings each layer back and forth; drop it right on top of the last one. Any overhang gets sliced off, and a perfect drop grows the cake back a bit. Miss completely and the whole cake lands on you!',
 arena(){bg(0);CX.forEach((cx,i)=>{plate(cx);for(let k=0;k<5;k++)layer(cx+(k%2?6:-6)*(i?1:-1),PLATE-k*LH,W0-k*8,k)})},

 init(){this.t=0;this.tt=0;this.sw=0;this.who=0;this.end=-1;POP.turn&&POP.turn(0,{label:`${DROPS} layers`});
  this.C=CX.map((cx,i)=>({S:[{x:cx,w:W0}],ph:Math.random()*6,drop:null,wait:.8,n:0,dead:false,bits:[],aim:null,flash:0}))},

 ai(i,dt){const c=this.C[i],sk=SK();if(c.drop||c.wait>0||c.dead||c.n>=DROPS||i!==this.who)return{};
  if(c.aim==null){const e=lerp(30,3,sk);/* no rubber band: the two goes are now one after the other */c.aim=POP.rnd(-e,e)}
  const top=c.S[c.S.length-1],x=this.cx(i),sp=this.om(c)*AMP;return Math.abs(x-(top.x+c.aim))<sp*dt*.8+.5?{tu:1}:{}},
 om(c){return(1.7+c.n*.13)*POP.sb(this.C.indexOf(c),'foc',-.075)},/* Focus: the crane swings a little slower for you */
 cx(i){const c=this.C[i];return CX[i]+Math.sin(c.ph)*AMP},

 update(dt){this.t+=dt;this.tt+=dt;
  this.C.forEach((c,i)=>{const I=inp(this,i,dt);c.flash-=dt;
   c.bits.forEach(b=>{b.vy+=900*dt;b.y+=b.vy*dt;b.x+=b.vx*dt});c.bits=c.bits.filter(b=>b.y<H+40);
   if(c.dead||c.n>=DROPS||i!==this.who)return;
   if(c.drop){const d=c.drop,top=c.S[c.S.length-1],ty=PLATE-(c.S.length-1)*LH;d.vy+=1400*dt;d.y+=d.vy*dt;
    if(d.y>=ty){c.drop=null;c.n++;c.wait=.45;c.aim=null;const L=Math.max(d.x-d.w/2,top.x-top.w/2),R=Math.min(d.x+d.w/2,top.x+top.w/2),k=c.S.length;
     if(R-L<=0){c.dead=true;c.bits.push({x:d.x,y:ty,w:d.w,k,vx:(d.x>top.x?1:-1)*120,vy:-100});sfx('thud');POP.shake(.35);
      POP.die(i,'squash',CHX[i],PLATE+14,{word:'Cake crash!',dir:i?-1:1})}
     else if(Math.abs(d.x-top.x)<=4*POP.sb(i,'foc',.25)){const w=Math.min(W0,d.w*1.05);c.S.push({x:top.x,w});c.flash=.6;sfx('win');POP.pop('Perfect!',top.x,ty-60,POP.teams[i].col)}
     else{const cut=d.w-(R-L);c.S.push({x:(L+R)/2,w:R-L});sfx('thud');
      if(cut>1){const left=d.x<top.x;c.bits.push({x:left?L-cut/2:R+cut/2,y:ty,w:cut,k,vx:left?-80:80,vy:-60});sfx('click')}}}}
   else{c.ph+=this.om(c)*dt;c.wait-=dt;
    if(c.wait<=0&&(I.tu||c.wait<-5)){const top=c.S[c.S.length-1];c.drop={x:this.cx(i),y:HOOK+LH+10,w:top.w,vy:0};sfx('jump')}}});
  const fin=c=>c.dead||c.n>=DROPS&&!c.drop,cw=this.C[this.who];
  if(this.end<0&&this.who===0&&(fin(cw)||this.tt>45)&&(this.sw+=dt)>1.2){if(cw.dead)this.end=1;else{cw.n=DROPS;this.who=1;this.tt=0;POP.turn&&POP.turn(1,{label:`${DROPS} layers`})}}
  const over=this.C.every(fin);
  if(this.end<0&&(over||this.who===1&&this.tt>45))this.end=1;if(this.end>=0){this.end-=dt;if(this.end<=0)this.finish()}},
 finish(){if(this.done)return;this.done=true;const[a,b]=this.C;
  if(a.dead!==b.dead){this.result={winner:a.dead?1:0};return}
  const ha=a.S.length,hb=b.S.length;if(ha!==hb){this.result={winner:ha>hb?0:1};return}
  const wa=a.S[ha-1].w,wb=b.S[hb-1].w;this.result={winner:Math.abs(wa-wb)<1?-1:wa>wb?0:1}},

 draw(){const P=POP.P,T=POP.T;bg(44);
  this.C.forEach((c,i)=>{plate(CX[i]);
   const top=c.S[c.S.length-1];c.S.forEach((s,k)=>{if(k)layer(s.x,PLATE-(k-1)*LH,s.w,k-1)});
   if(c.S.length===1)shp(ell(CX[i],PLATE,W0/2,6,14),null,2,true,'#bbb');
   if(c.flash>0){g.globalAlpha=c.flash;shp(ell(top.x,PLATE-(c.S.length-2)*LH-LH/2,top.w/2+16,18,14),null,4,true,'#ffd23f');g.globalAlpha=1}
   c.bits.forEach(b=>layer(b.x,b.y,b.w,b.k));
   const x=c.drop?c.drop.x:this.cx(i),live=!c.dead&&c.n<DROPS;
   shp(rr(x-22,104,44,22,5),'#ffb703',2.5);
   if(live&&!c.drop){ln(x,126,x,HOOK,2.5,'#333');shp([[x-10,HOOK],[x+10,HOOK],[x,HOOK+8]],'#888',2);if(c.wait<=0)layer(x,HOOK+LH+10,top.w,c.S.length-1);
    g.setLineDash([4,8]);ln(x,HOOK+LH+14,x,PLATE-(c.S.length-1)*LH,1.5,'rgba(0,0,0,.35)');g.setLineDash([])}
   if(c.drop)layer(c.drop.x,c.drop.y,c.drop.w,c.S.length-1);
   const ch=P[i].c,tall=c.S.length>8;drawChar(ch,CHX[i],PLATE+14,{pose:c.n>=DROPS?'cheer':'stand',mood:c.drop?'surprised':tall?'scared':'grit',dir:i?-1:1});
   txt(`${c.S.length-1} / ${DROPS}`,CX[i],PLATE+36,22,'#111')});
  badge(0,12,56);badge(1,W-12,56,'right')}
});
})();
