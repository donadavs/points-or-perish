/* Batch B5: Slam the Stalls. Whack-a-mole with three porta-potty doors each. LEFT, SLAM (middle), RIGHT. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,DUR=30,MAXESC=5,DW=96,DH=170,DY=410;
const doorX=(i,k)=>(i?720:240)+(k-1)*128;
const plaza=()=>{POP.sky('#ffd6a5','#fff1e6');shp(rr(-10,300,W+20,40),'#ced4da',2);POP.tiles('#e9ecef','#dee2e6');shp(rr(-10,400,W+20,32),'#adb5bd',3)};
function stall(x,col){shp(rr(x-DW/2-8,DY-DH-24,DW+16,DH+24,8),col,3);shp(rr(x-DW/2-12,DY-DH-34,DW+24,18,6),'#f8f9fa',3);shp(ell(x,DY-DH-12,8,4,8),'#ffd23f',1.5)}
function gremlin(x,y,s){shp(ell(x,y,30*s,34*s,14),'#8e44ad',3);shp(ell(x-10*s,y-8*s,7*s,8*s,8),'#fff',2);shp(ell(x+10*s,y-8*s,7*s,8*s,8),'#fff',2);
 shp(ell(x-9*s,y-6*s,3*s,3*s,6),'#111',0);shp(ell(x+11*s,y-6*s,3*s,3*s,6),'#111',0);shp([[x-14*s,y+10*s],[x,y+18*s],[x+14*s,y+10*s]],'#fff',2);
 shp([[x-24*s,y-24*s],[x-30*s,y-46*s],[x-12*s,y-30*s]],'#8e44ad',2);shp([[x+24*s,y-24*s],[x+30*s,y-46*s],[x+12*s,y-30*s]],'#8e44ad',2)}
function intern(x,y,s){shp(ell(x,y+4*s,22*s,28*s,12),'#90be6d',3);shp(ell(x-7*s,y-4*s,3*s,3*s,6),'#111',0);shp(ell(x+7*s,y-4*s,3*s,3*s,6),'#111',0);
 ln(x+18*s,y,x+30*s,y-34*s,3);shp(rr(x-4*s,y-70*s,72*s,36*s,4),'#fff',3);txt("Don't!",x+32*s,y-51*s,18*s,'#e63946')}

POP.event({
 id:'slam_the_doors',name:'Slam the Stalls',where:'The Porta-Potty Plaza',moves:1,act:'Slam',
 help:['Left door: A. Middle: W or Space. Right door: D','Left door: ←. Middle: ↑. Right door: →'],
 touch:'◀ left door, Slam for the middle, ▶ right door',
 blurb:'Troublemakers keep popping out of the porta-potties. Slam the right door fast: Left, Slam for the middle, or Right. Quick slams score double. Never slam the intern with the "Don\'t!" sign! Let 5 escape and you get carried off.',
 arena(){plaza();[0,1].forEach(i=>[0,1,2].forEach(k=>stall(doorX(i,k),['#4cc9f0','#80ed99','#ffafcc'][k])))},
 init(){this.t=0;this.ns=1;this.busy=[0,0,0];
  this.R=[0,1].map(()=>({pops:[],pts:0,esc:0,stun:0,dead:false,slam:[0,0,0],ai:{q:[]}}))},
 spawn(k,friend){const life=Math.max(.72,1.35-this.t*.022)*(friend?1.2:1);this.busy[k]=this.t+life+.35;
  /* Cunning: a sharp contestant boxes troublemakers in, so they take a little longer to escape */
  this.R.forEach((r,i)=>{if(!r.dead)r.pops.push({k,friend,t0:this.t,life:life*POP.sb(i,'cun',.12),st:'up',st2:0})})},

 ai(i,dt){const r=this.R[i],A=r.ai,o=this.R[1-i];
  r.pops.forEach(p=>{if(p.seen&&p.seen[i])return;(p.seen=p.seen||[])[i]=1;
   const rt=lerp(.55,.2,SK())*rnd(.8,1.3)/POP.band(r.pts-o.pts,.2);
   if(!p.friend){const wrong=Math.random()<lerp(.2,.02,SK());A.q.push({at:this.t+rt,k:wrong?(p.k+1+Math.floor(Math.random()*2))%3:p.k})}
   else if(Math.random()<lerp(.25,.03,SK()))A.q.push({at:this.t+rt*.8,k:p.k})});
  if(r.stun>0)return{};const n=A.q.findIndex(a=>a.at<=this.t);if(n<0)return{};const a=A.q.splice(n,1)[0];
  return a.k===0?{tl:1,l:true}:a.k===1?{tu:1,u:true}:{tr:1,r:true}},

 update(dt){this.t+=dt;
  if(this.t<DUR){this.ns-=dt;if(this.ns<=0){this.ns=Math.max(.5,1.05-this.t*.018)*rnd(.8,1.2);
   const free=[0,1,2].filter(k=>this.busy[k]<this.t);if(free.length){const k=free[Math.floor(Math.random()*free.length)];this.spawn(k,Math.random()<.15);
    const f2=free.filter(j=>j!==k);if(this.t>12&&f2.length&&Math.random()<.3)this.spawn(f2[Math.floor(Math.random()*f2.length)],Math.random()<.12)}}}
  this.R.forEach((r,i)=>{r.slam=r.slam.map(s=>Math.max(0,s-dt));if(r.dead)return;r.stun=Math.max(0,r.stun-dt);
   const I=inp(this,i,dt);const hits=[I.tl,I.tu,I.tr];
   if(r.stun<=0)for(let k=0;k<3;k++)if(hits[k]){r.slam[k]=.25;sfx('thud');const p=r.pops.find(p=>p.k===k&&p.st==='up'),x=doorX(i,k);
    if(!p){r.stun=.35;POP.hurt(i,.35);pop('Whiff',x,DY-DH-50,'#adb5bd')}
    else if(p.friend){p.st='oops';p.st2=0;r.pts-=3;POP.shake(.12);pop('Oops! -3',x,DY-DH-50,'#ff4d4d')}
    else{const fast=this.t-p.t0<.45*POP.sb(i,'spd',.25);/* Speed: quick slams count as fast for longer */p.st='slam';p.st2=0;r.pts+=fast?2:1;sfx('bonk');pop(fast?'+2 fast!':'+1',x,DY-DH-50,fast?'#ffd23f':'#06d6a0')}
    break}
   r.pops.forEach(p=>{p.st2+=dt;if(p.st==='up'&&this.t-p.t0>p.life){p.st='gone';p.st2=0;
    if(!p.friend){r.esc++;pop('Escaped!',doorX(i,p.k),DY-60,'#ff4d4d');if(r.esc>=MAXESC){r.dead=true;POP.die(i,'blast',i?720:240,505,{s:.8,word:'Carried off!'})}}}});
   r.pops=r.pops.filter(p=>p.st==='up'||p.st2<.6)});
  if(this.R.some(r=>r.dead)||this.t>=DUR+1.2)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>(r.dead?-1000:0)+r.pts-r.esc*.01,a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const P=POP.P,T=POP.T;plaza();shp(rr(W/2-6,120,12,300,4),'#6c757d',2);
  this.R.forEach((r,i)=>{[0,1,2].forEach(k=>{const x=doorX(i,k);stall(x,['#4cc9f0','#80ed99','#ffafcc'][k]);
    const p=r.pops.find(p=>p.k===k&&p.st!=='gone'),open=p&&p.st==='up'&&r.slam[k]<=0;
    shp(rr(x-DW/2,DY-DH,DW,DH,4),'#212529',2);
    if(p&&p.st==='up'){const a=Math.min(1,(this.t-p.t0)*7),y=DY-50-a*40;if(p.friend)intern(x-14,y,1);else gremlin(x,y,1)}
    if(p&&p.st==='slam'){txt('★',x-20,DY-DH-8,26,'#ffd23f');txt('★',x+22,DY-DH+4,20,'#ffd23f')}
    if(open)shp([[x-DW/2,DY-DH],[x-DW/2-34,DY-DH+14],[x-DW/2-34,DY-12],[x-DW/2,DY]],['#4cc9f0','#80ed99','#ffafcc'][k],3);
    else{shp(rr(x-DW/2,DY-DH,DW,DH,4),['#4cc9f0','#80ed99','#ffafcc'][k],3);shp(rr(x-22,DY-DH+16,44,14,6),'#fff',2);txt(k===0?'◀':k===2?'▶':'Slam',x,DY-DH+24,k===1?13:14,'#111');shp(ell(x+DW/2-14,DY-DH/2,5,5,8),'#adb5bd',2)}
    if(p&&p.st==='gone'&&!p.friend){const a=p.st2;gremlin(x+(k-1)*30+a*160*(i?1:-1),DY-40-Math.sin(a*12)*14,.7)}});
   const c=P[i].c,x=i?720:240;
   if(r.dead){drawChar(c,x,505);return}
   drawChar(c,x,505,{s:.8,pose:r.slam.some(s=>s>0)?'pull':'stand',mood:r.stun>0?'angry':r.esc>=3?'scared':'grit',dir:i?-1:1})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const r=this.R[i],x=i?W-24:24,al=i?'right':'left';txt(`${r.pts} points`,x,106,28,POP.teams[i].col,al,4);txt('escaped '+'●'.repeat(r.esc)+'○'.repeat(Math.max(0,MAXESC-r.esc)),x,136,18,'#495057',al)});
  txt(`${Math.max(0,Math.ceil(DUR-this.t))}s`,W/2,72,28,'#111')}
});
})();
