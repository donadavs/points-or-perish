/* Batch C6: Pie in the Face. Shooting gallery: steer your crosshair, pie the villains, spare the grandmas. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp}=POP;
const ROWS=[215,320,425],COLS=[150,282,414,546,678,810],DUR=30,CW=38,CH=50,PIEFLY=.22,SPD=430;
const PTS={villain:1,gold:4,grandma:-3};
function bg(top){g.fillStyle='#3d1e6d';g.fillRect(0,top,W,H);
 for(let k=0;k<12;k++)shp([[k*82-4,top],[k*82+78,top],[k*82+78,top+42],[k*82+37,top+56],[k*82-4,top+42]],k%2?'#fff':'#e63946',2.5);
 for(let k=0;k<14;k++)shp(ell(34+k*68,top+70,6,6,8),`hsl(${(k*50+POP.T*90)%360},90%,65%)`,1.5);
 shp(rr(40,top+82,W-80,400,10),'#6b3fa0',3);
 ROWS.forEach(y=>{shp(rr(60,y+30,W-120,14,4),'#c9a66b',2.5);ln(60,y+44,W-60,y+44,2,'#8d6e63')});
 shp(rr(-10,488,W+20,70,0),'#c9a66b',3);for(let x=0;x<W;x+=60)ln(x,488,x,H,1.5,'#8d6e63');txt('Carnival Booth',W/2,515,24,'#111')}
function cut(c,x,y,rise){const h=rise,tp=y+CH-h*CH*2;g.save();g.beginPath();g.rect(x-60,y-80,120,CH+80+30);g.clip();
 if(c.type==='grandma'){shp(rr(x-CW,tp+20,CW*2,CH*2-20,14),'#ffb3c6',3);shp(ell(x,tp+8,24,22,12),'#ffe0bd',3);shp(ell(x,tp-14,16,10,10),'#bbb',2.5);
  shp(ell(x-9,tp+6,7,7,8),null,2);shp(ell(x+9,tp+6,7,7,8),null,2);shp([[x-8,tp+18],[x,tp+22],[x+8,tp+18]],null,2,false);txt('♥',x,tp+48,24,'#e63946')}
 else{const gold=c.type==='gold';shp(rr(x-CW,tp+20,CW*2,CH*2-20,8),gold?'#ffd23f':'#5c5470',3);shp(ell(x,tp+8,24,22,12),gold?'#ffe680':'#b8a9c9',3);
  shp(rr(x-22,tp-22,44,14,3),'#111',2);ln(x-14,tp-2,x-4,tp+3,3);ln(x+14,tp-2,x+4,tp+3,3);shp([[x-14,tp+15],[x-4,tp+12],[x,tp+15],[x+4,tp+12],[x+14,tp+15],[x,tp+19]],'#111',1.5);
  if(gold)txt('$',x,tp+48,24,'#a67c00')}
 if(c.splat)shp(ell(x+c.splat,tp+8,18,14,10),'#fffdf5',2.5);
 g.restore()}
function pie(x,y,s=1){shp(ell(x,y,16*s,8*s,12),'#f4d35e',2.5);shp(ell(x,y-3*s,12*s,5*s,10),'#fffdf5',1.5)}

POP.event({
 id:'pie_gallery',name:'Pie in the Face',where:'Carnival Booth',moves:1,act:'Throw',
 help:['A/D move your crosshair, W or Space throw a pie','←/→ move your crosshair, ↑ throw a pie'],
 blurb:'A carnival shooting gallery with pies instead of darts. Your crosshair bobs up and down by itself; slide it over a villain and throw! Golden villains are worth 4, but pie a grandma and you lose 3. Most points in 30 seconds wins, and the loser gets a pie wall.',
 arena(){bg(0);cut({type:'villain'},282,ROWS[1],1);cut({type:'grandma'},546,ROWS[2],1)},

 init(){this.t=0;this.end=-1;this.spawn=.3;this.wall=null;this.fx=[];
  this.S=[];ROWS.forEach((y,r)=>COLS.forEach((x,k)=>this.S.push({x,y,r,type:null,st:'down',rise:0,up:0,splat:0})));
  this.C=[0,1].map(i=>({x:i?620:340,y:320,sc:0,cd:0,pies:[],mv:0,A:{t:0,tg:null}}))},

 ai(i,dt){const c=this.C[i],A=c.A,sk=SK(),r={},lead=c.sc-this.C[1-i].sc;A.t-=dt;
  if(A.t<=0||(A.tg&&A.tg.st!=='up')){A.t=lerp(.8,.1,sk)*POP.rnd(.8,1.3)*POP.band(-lead,.25);
   let best=null,bv=-1e9;for(const s of this.S)if(s.st==='up'&&s.type!=='grandma'&&s.up>lerp(.6,.1,sk)&&s.life-s.up>.35){const v=(s.type==='gold'?3:1)-Math.abs(s.x-c.x)/300+Math.random()*lerp(2,.3,sk);if(v>bv){bv=v;best=s}}
   A.tg=best;A.oops=Math.random()<lerp(.35,.02,sk)}
  const tg=A.tg;if(tg){if(Math.abs(tg.x-c.x)>8){r.l=tg.x<c.x;r.r=tg.x>c.x}
   const tol=lerp(50,8,sk),py=lerp(c.y,this.bob(i,this.t+PIEFLY),sk);if(Math.abs(tg.x-c.x)<tol&&Math.abs(tg.y-10-py)<lerp(70,45,sk)&&c.cd<=0)r.tu=1}
  if(A.oops&&c.cd<=0&&this.S.some(s=>s.st==='up'&&s.type==='grandma'&&Math.abs(s.x-c.x)<30&&Math.abs(s.y-c.y)<40)){r.tu=1;A.oops=false}
  return r},

 bob(i,t){return 320+118*Math.sin(t*1.7*POP.sb(i,'foc',-.2)+(i?Math.PI:0))},/* Focus: your crosshair bobs slower */
 update(dt){this.t+=dt;const T=this.t,C=this.C;this.fx=this.fx.filter(f=>(f.t+=dt)<.7);
  if(this.end>=0){this.end-=dt;if(this.wall){const w=this.wall;w.t+=dt;if(w.t>.5&&!w.k){w.k=1;POP.die(w.L,'squash',w.L?W-70:70,532,{word:'Pie wall!',s:.8});sfx('splash')}}if(this.end<=0)this.finish();return}
  this.spawn-=dt;if(this.spawn<=0){this.spawn=Math.max(.28,.6-T*.011)*POP.rnd(.7,1.3);const free=this.S.filter(s=>s.st==='down');
   if(free.length){const s=free[Math.floor(Math.random()*free.length)],q=Math.random();s.type=q<.07?'gold':q<.32?'grandma':'villain';s.st='rise';s.splat=0;
    s.life=(s.type==='gold'?1.1:s.type==='grandma'?2.6:2.3)*Math.max(.6,1-T*.012)}}
  this.S.forEach(s=>{if(s.st==='rise'){s.rise=Math.min(1,s.rise+dt*6);if(s.rise>=1){s.st='up';s.up=0}}
   else if(s.st==='up'){s.up+=dt;if(s.up>s.life)s.st='fall'}
   else if(s.st==='fall'){s.rise=Math.max(0,s.rise-dt*5);if(s.rise<=0){s.st='down';s.type=null}}});
  C.forEach((c,i)=>{const I=inp(this,i,dt);c.cd-=dt;c.mv=(I.r?1:0)-(I.l?1:0);c.x=POP.clamp(c.x+c.mv*SPD*dt,80,880);
   c.y=this.bob(i,this.t);
   if(I.tu&&c.cd<=0){c.cd=.42;c.pies.push({x:c.x,y:c.y,t:0});sfx('jump')}
   c.pies.forEach(p=>{p.t+=dt;if(p.t>=PIEFLY&&!p.done){p.done=true;
    const s=this.S.find(s=>(s.st==='up'||s.st==='rise'&&s.rise>.6)&&Math.abs(p.x-s.x)<CW*POP.sb(i,'foc',.1)&&p.y>s.y-CH-20&&p.y<s.y+CH);
    if(s){const v=PTS[s.type];c.sc+=v;s.st='fall';s.splat=POP.rnd(-8,8);sfx(v>0?'pop':'bonk');POP.pop(v>0?`+${v}`:'Grandma! -3',s.x,s.y-70,v>0?POP.teams[i].col:'#ff4d4d')}
    else this.fx.push({x:p.x,y:p.y,t:0})}});c.pies=c.pies.filter(p=>!p.done)});
  if(T>=DUR){const[a,b]=C.map(c=>c.sc);this.end=1;if(Math.abs(a-b)>=3){const L=a<b?0:1;this.wall={L,t:0};this.end=2.2}}},
 finish(){if(this.done)return;this.done=true;const[a,b]=this.C.map(c=>c.sc);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const C=this.C,P=POP.P,T=POP.T;bg(44);
  this.S.forEach(s=>{if(s.type&&s.rise>0)cut(s,s.x,s.y,s.rise)});
  this.fx.forEach(f=>{g.globalAlpha=1-f.t/.7;shp(ell(f.x,f.y,20,10,10),'#fffdf5',2);g.globalAlpha=1});
  [0,1].forEach(i=>{const ch=P[i].c,x=i?W-70:70,w=this.wall;let mood='grit',pose='stand';if(w){if(w.L===i){mood='scared';pose=ch.dead?'splat':'stand'}else{pose='cheer';mood='happy'}}
   drawChar(ch,x,532,{pose,mood,s:.8,dir:i?-1:1});
   if(w&&w.L===i){const n=Math.min(10,Math.floor(w.t*8));for(let k=0;k<n;k++)pie(x+Math.sin(k*2.3)*26,470-(k%4)*24,1.1);}});
  C.forEach((c,i)=>{c.pies.forEach(p=>{const u=p.t/PIEFLY,sx=i?W-70:70;pie(lerp(sx,p.x,u),lerp(480,p.y,u)-Math.sin(u*Math.PI)*60,lerp(.6,1,u))});
   const col=POP.teams[i].col;shp(ell(c.x,c.y,24,24,14),null,4,true,col);ln(c.x-32,c.y,c.x-12,c.y,3,col);ln(c.x+12,c.y,c.x+32,c.y,3,col);ln(c.x,c.y-32,c.x,c.y-12,3,col);ln(c.x,c.y+12,c.x,c.y+32,3,col);
   txt(POP.me(i)&&POP.mode==='cpu'?'You':P[i].c.name,c.x,c.y+44,POP.me(i)?20:16,'#fff','center',3)});
  badge(0,12,56);badge(1,W-12,56,'right');
  C.forEach((c,i)=>txt(String(c.sc),i?W-60:60,112,40,POP.teams[i].col,'center',5));
  txt(`${Math.max(0,DUR-this.t).toFixed(0)}s`,W/2,72,28,'#fff','center',4)}
});
})();
