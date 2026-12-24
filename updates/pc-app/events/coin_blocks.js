/* Batch B6: Bonk Box Bonanza. Jump to bonk prize boxes; one box at a time turns into a bomb (it flickers red first). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,clamp=POP.clamp,DUR=30,GY=452,BY=220,BH=64,BW=72,HEAD=80;
const BX=[0,1,2,3,4,5].map(k=>130+k*140);
const ceiling=()=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#5e548e');gr.addColorStop(1,'#9f86c0');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let y=40;y<150;y+=26)for(let x=(y/26%2)*30-30;x<W;x+=60)shp(rr(x,y,58,24,2),'#7a4f3a',2);
 BX.forEach(x=>{ln(x-20,150,x-20,BY,2,'#3d3d3d');ln(x+20,150,x+20,BY,2,'#3d3d3d')});
 shp(rr(-10,GY,W+20,H-GY+10),'#e0aaff',3);for(let x=0;x<W;x+=48)ln(x,GY,x,H,1.5,'#c77dff')};
function box(x,y,st,T){const col=st==='used'?'#a68a64':st==='flick'?(Math.floor(T*16)%2?'#ef233c':'#ffd23f'):'#ffd23f';
 shp(rr(x-BW/2,y,BW,BH,8),col,3);if(st!=='used')txt('?',x,y+BH/2+2,40,st==='flick'?'#fff':'#9c6644','center',st==='flick'?0:0);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>shp(ell(x+a*(BW/2-8),y+BH/2+b*(BH/2-8),3,3,6),'#111',0))}

POP.event({
 id:'coin_blocks',name:'Bonk Box Bonanza',where:'The Ceiling of Prizes',moves:1,act:'Jump',
 help:['Move: A and D. Jump: W or Space','Move: ← and →. Jump: ↑'],
 blurb:'Run under the prize boxes and jump to bonk out coins and stars. When a box flickers red, it has turned into a bomb! Bonk it and you lose all your points. Bonk two bombs and you are blown sky high.',
 arena(){ceiling();BX.forEach(x=>box(x,BY,'ready',0))},
 init(){this.t=0;this.nb=rnd(2.5,4);
  this.B=BX.map(x=>({x,cd:0,flick:0,bomb:0,bump:0,ign:[null,null]}));
  this.R=[0,1].map(i=>({x:i?620:340,y:0,vy:0,dir:i?-1:1,out:0,pts:0,booms:0,dead:false,ai:{rt:0,tg:null}}));this.coins=[]},

 ai(i,dt){const r=this.R[i],A=r.ai,o=this.R[1-i];if(r.out>0||r.dead)return{};
  const danger=b=>(b.flick>0||b.bomb>0)&&!b.ign[i]||(this.nxt===b&&this.nb<this.lead(i));
  this.B.forEach(b=>{if((b.flick>0||b.bomb>0)&&b.ign[i]==null)b.ign[i]=Math.random()<lerp(.5,.03,SK());if(!b.flick&&!b.bomb)b.ign[i]=null});
  A.rt-=dt;if(A.rt<=0){A.rt=lerp(.5,.15,SK())*rnd(.8,1.3);
   const c=this.B.filter(b=>b.cd<=.25&&!danger(b));c.sort((a,b)=>Math.abs(a.x-r.x)+(Math.abs(a.x-o.x)<60?120:0)-Math.abs(b.x-r.x)-(Math.abs(b.x-o.x)<60?120:0));
   A.tg=c.length?c[Math.random()<.15&&c.length>1?1:0]:null}
  if(!A.tg||danger(A.tg))return{};
  const dx=A.tg.x-r.x,sp=lerp(.55,1,SK())/POP.band(r.pts-o.pts,.15),a={};
  if(Math.abs(dx)>14){if(Math.random()<sp){a.l=dx<0;a.r=dx>0}}
  else if(r.y===0&&A.tg.cd<=0)a.tu=1;return a},

 /* Cunning: a sharp contestant spots which box is about to go bad, a moment before it flickers */
 lead(i){return(POP.stat(i,'cun')-1)/4*1.1},
 update(dt){this.t+=dt;const T=POP.T;
  if(!this.nxt||this.nxt.cd>0||this.nxt.flick||this.nxt.bomb){const c=this.B.filter(b=>b.cd<=0&&!b.flick&&!b.bomb);this.nxt=c.length?c[Math.floor(Math.random()*c.length)]:null}
  this.B.forEach(b=>{b.cd=Math.max(0,b.cd-dt);b.bump=Math.max(0,b.bump-dt);if(b.flick>0){b.flick-=dt;if(b.flick<=0)b.bomb=3}else if(b.bomb>0)b.bomb=Math.max(0,b.bomb-dt)});
  this.nb-=dt;if(this.nb<=0&&this.t<DUR-1){this.nb=rnd(3,4.5)-this.t*.03;const c=this.B.filter(b=>b.cd<=0&&!b.flick&&!b.bomb);if(c.length){(c.includes(this.nxt)?this.nxt:c[Math.floor(Math.random()*c.length)]).flick=.5;this.nxt=null;sfx('tick')}}
  this.R.forEach((r,i)=>{if(r.dead)return;if(r.out>0){r.out-=dt;r.vy+=2000*dt;r.y=Math.min(0,r.y+r.vy*dt);return}
   const I=inp(this,i,dt),v=(I.r?1:0)-(I.l?1:0);r.mv=v;if(v)r.dir=v;r.x=clamp(r.x+v*330*POP.sb(i,'spd',.18)*dt,30,W-30);
   if(I.tu&&r.y===0){r.vy=-760;sfx('jump')}
   const y0=r.y;r.vy+=2000*dt;r.y+=r.vy*dt;if(r.y>=0){r.y=0;r.vy=0}
   if(r.vy<0&&GY+r.y-HEAD<=BY+BH){const b=this.B.find(b=>Math.abs(b.x-r.x)<BW/2+6);
    if(b){r.vy=150;r.y=BY+BH+HEAD-GY;
     if(b.cd<=0){b.bump=.15;b.cd=1.5;
      if(b.bomb>0||b.flick>0){b.bomb=0;b.flick=0;r.booms++;POP.shake(.35);sfx('die');
       if(r.booms>=2){r.dead=true;POP.die(i,'blast',r.x,GY+r.y,{dir:r.dir,word:'Kaboom!'})}else{r.pts=0;r.out=3;POP.hurt(i,3,'ko');pop('Boom! All points gone',b.x,BY-30,'#ff4d4d')}}
      else{const star=Math.random()<.12,v=star?5:1;r.pts+=v;sfx(star?'win':'pop');this.coins.push({x:b.x,y:BY,t:0,star});pop('+'+v,b.x,BY-50,star?'#ffd23f':'#06d6a0')}}
     else sfx('bonk')}}});
  this.coins.forEach(c=>c.t+=dt);this.coins=this.coins.filter(c=>c.t<.6);
  if(this.t>=DUR||this.R.some(r=>r.dead))this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>(r.dead?-1000:0)+r.pts,a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const P=POP.P,T=POP.T;ceiling();
  this.B.forEach(b=>{const sh=b.bomb>0?Math.sin(T*40)*1.2:0;box(b.x+sh,BY-b.bump*50,b.cd>0?'used':b.flick>0?'flick':'ready',T)});
  [0,1].forEach(i=>{if(POP.P[i].ctrl!=='cpu'&&this.nxt&&this.nb<this.lead(i)&&this.t<DUR-1)txt('!',this.nxt.x+(i?14:-14),BY-18+Math.sin(T*12)*3,26,POP.teams[i].col,'center',4)});
  this.coins.forEach(c=>{const y=c.y-c.t*160;if(c.star)txt('★',c.x,y,44,'#ffd23f','center',3);else shp(ell(c.x,y,12*Math.abs(Math.cos(c.t*14))+2,14,10),'#ffd23f',2.5)});
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c,x=r.x,y=GY+r.y;
   if(r.dead){drawChar(c,x,GY);return}
   if(r.out>0){drawChar(c,x,y,{pose:'stand',mood:'sad',dir:r.dir});txt('✶',x-16,y-24-c.h-14+Math.sin(T*8)*4,22,'#ffd23f');txt('✶',x+16,y-24-c.h-8+Math.cos(T*8)*4,18,'#ffd23f');shp(rr(x-26,y+6,52,20,6),'#fff',2);txt(Math.ceil(r.out)+'s',x,y+17,16);return}
   drawChar(c,x,y,{pose:r.y<-2?'jump':r.mv?'run':'stand',mood:r.booms?'grit':'happy',dir:r.dir});
   shp(ell(x,GY+4,20,5,10),'rgba(0,0,0,.2)',0)});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const r=this.R[i],x=i?W-24:24,al=i?'right':'left';txt(`${r.pts} points`,x,106,28,POP.teams[i].col,al,4);if(r.booms)txt('bombs '+r.booms+'/2',x,134,18,'#ff4d4d',al)});
  txt(`${Math.max(0,Math.ceil(DUR-this.t))}s`,W/2,186,26,'#fff','center',4)}
});
})();
