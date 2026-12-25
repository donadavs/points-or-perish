/* Location event (circuit_city): Virus Dodge. Grumpy little computer viruses rain down inside the computer.
   Move left/right to dodge. FIREWALL makes a shield for a moment (then it needs to recharge).
   Three hits and you get zapped. Fewest hits after 35 s wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const LOC='circuit_city',GY=470,DUR=35,SHT=.7,CD=2.4,HP=3;
const back=()=>{const f=POP.BGS[LOC];if(f)f();else{g.fillStyle='#03122b';g.fillRect(0,0,W,H)}};
POP.event({
 id:'virus_dodge',name:'Virus Dodge',where:'Inside the Computer',location:LOC,moves:1,act:'Firewall',help:['P1: A/D move, W firewall','P2: ←/→ move, ↑ firewall'],
 blurb:'We got downloaded into the computer, and it is full of viruses! Dodge them as they fall. Your firewall blocks them for a moment, then needs to recharge. Three hits and you get zapped.',
 arena(){back()},
 init(){this.t=0;this.v=[];this.sp=0;this.R=[0,1].map(i=>({x:i?620:340,hp:HP,sh:0,cd:0,dead:false,inv:0,dir:i?-1:1,tx:null,lag:0}))},
 ai(i,dt){const r=this.R[i],a={};if(r.dead)return a;const o=this.R[1-i];
  const look=lerp(.3,.7,SK()),lead=r.hp-o.hp;let threat=null,best=1e9;
  for(const v of this.v){const tt=(GY-40-v.y)/v.vy;if(tt<0||tt>look)continue;const px=v.x+v.vx*tt;if(Math.abs(px-r.x)<56&&tt<best){best=tt;threat={v,px,tt}}}
  if(r.lag>0){r.lag-=dt;return r.last||a}
  const mid=i?620:340,score=m=>{let d=0;for(const v of this.v){const tt=(GY-40-v.y)/v.vy;if(tt<0||tt>look)continue;const px=v.x+v.vx*tt,mx=POP.clamp(r.x+m*270*Math.min(tt,.5),30,W-30);if(Math.abs(px-mx)<48)d+=1/(tt+.15)}return d+(m===0?0:.05)+Math.abs(r.x+m*60-mid)*.0004};
  const sc=[-1,0,1].map(score),m=[-1,0,1][sc.indexOf(Math.min(...sc))];if(m<0)a.l=1;else if(m>0)a.r=1;
  if(threat&&r.cd<=0&&threat.tt<.3&&Math.abs(threat.px-r.x)<30&&Math.min(...sc)>2&&Math.random()<lerp(.15,.8,SK())*(lead>0?.7:1))a.tu=1
  if(Math.random()<lerp(.1,.005,SK())*(lead>0?1.5:1)){r.lag=lerp(.4,.08,SK());r.last={...a}}return a},
 update(dt){this.t+=dt;const T=this.t;
  this.sp+=dt*lerp(1.4,3.4,Math.min(1,T/DUR));while(this.sp>1){this.sp--;const zig=T>10&&Math.random()<.3;this.v.push({x:POP.rnd(40,W-40),y:30,vx:zig?POP.rnd(-90,90):0,vy:POP.rnd(170,260)+T*3,r:16,k:Math.floor(Math.random()*3)})}
  this.v.forEach(v=>{v.x+=v.vx*dt;v.y+=v.vy*dt;if(v.x<20||v.x>W-20)v.vx*=-1});
  this.R.forEach((r,i)=>{if(r.dead)return;const I=inp(this,i,dt);
   const mv=(I.r?1:0)-(I.l?1:0);if(mv)r.dir=mv;r.x=POP.clamp(r.x+mv*270*POP.sb(i,'spd',.2)*dt,30,W-30);
   r.cd-=dt;r.sh-=dt;r.inv-=dt;if(I.tu&&r.cd<=0){r.sh=SHT*POP.sb(i,'foc',.4);r.cd=CD*POP.sb(i,'foc',-.2);sfx('zap',{p:1.6,v:.5})}
   for(const v of this.v){if(v.gone)continue;if(Math.abs(v.x-r.x)<34&&v.y>GY-110&&v.y<GY){
    if(r.sh>0){v.gone=1;sfx('pop');POP.pop&&POP.pop('Blocked!',v.x,v.y-20,'#4cc9f0')}
    else if(r.inv<=0){v.gone=1;r.hp--;r.inv=.8;sfx('electric',{v:.6});
     if(r.hp<=0){r.dead=true;POP.die(i,'zap',r.x,GY,{s:.9,dir:r.dir,word:'Crashed!'});POP.shake(.3)}else POP.hurt(i,.5)}}}});
  this.v=this.v.filter(v=>!v.gone&&v.y<GY+30);
  const d0=this.R[0].dead,d1=this.R[1].dead;
  if(d0||d1){this.done=true;this.result={winner:d0&&d1?-1:d0?1:0};return}
  if(T>DUR){this.done=true;const a=this.R[0].hp,b=this.R[1].hp;this.result={winner:a===b?-1:a>b?0:1}}},
 draw(){const P=POP.P,T=POP.T;back();g.fillStyle='rgba(3,18,43,.45)';g.fillRect(0,44,W,H);
  shp(rr(-10,GY,W+20,80,0),'#0b3d2e',3);for(let x=20;x<W;x+=60){ln(x,GY+10,x+30,GY+40,2,'#2ec4b6');shp(ell(x+30,GY+40,4,4,6),'#ffd23f',0)}
  for(const v of this.v){const col=['#80ed99','#ff70a6','#c77dff'][v.k],w=Math.sin(T*10+v.x)*2;
   shp(ell(v.x,v.y,v.r+w,v.r-w,10),col,2.5);for(let k=0;k<6;k++){const a=k/6*Math.PI*2+T;ln(v.x+Math.cos(a)*v.r,v.y+Math.sin(a)*v.r,v.x+Math.cos(a)*(v.r+8),v.y+Math.sin(a)*(v.r+8),2)}
   ln(v.x-8,v.y-6,v.x-2,v.y-3,2);ln(v.x+8,v.y-6,v.x+2,v.y-3,2);g.fillStyle='#111';g.fillRect(v.x-6,v.y-2,3,4);g.fillRect(v.x+3,v.y-2,3,4);ln(v.x-5,v.y+7,v.x+5,v.y+7,2)}
  [1,0].forEach(i=>{const r=this.R[i],c=P[i].c;if(r.dead)return;
   if(r.inv>0&&Math.floor(T*16)%2)return;
   drawChar(c,r.x,GY,{s:.9,dir:r.dir,pose:'run',mood:r.hp===1?'scared':r.sh>0?'grit':'surprised'});
   if(r.sh>0){g.globalAlpha=.5;shp(ell(r.x,GY-70,62,80,16),'#4cc9f0',3);g.globalAlpha=1}
   for(let k=0;k<HP;k++)shp(ell(r.x-16+k*16,GY+26,6,6,8),k<r.hp?POP.teams[i].col:'#333',2);
   if(r.cd>0)bar(r.x-30,GY+40,60,1-r.cd/CD,'#4cc9f0')});
  badge(0,12,56);badge(1,W-12,56,'right');txt(Math.max(0,DUR-this.t).toFixed(0),W/2,68,30,'#fff','center',5)}
});
})();
