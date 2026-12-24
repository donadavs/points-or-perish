/* Batch D8: Midnight Museum. Sneak right through 4 rooms to the diamond. HOLD POSE to freeze like a statue.
   Get caught moving (or not posing) in a spotlight and a net drops: back to the start of that room.
   Rooms: dinosaur hall (slow beam), painting gallery (two crossing beams), vase room (a guard with a torch), vault (fast sweep). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
const RM=1000,S0=260,SPD=260,DUR=45,NAMES=['Dinosaur Hall','Painting Gallery','Vase Room','The Vault'];
const rs=k=>S0+k*RM;

POP.event({
 id:'museum_heist',name:'Midnight Museum',where:'The Museum of Shiny Things',moves:1,act:'Pose',
 help:['P1: A/D sneak, hold W to pose','P2: ←/→ sneak, hold ↑ to pose'],
 blurb:'Sneak through the museum at midnight. When a spotlight sweeps over you, hold Pose and freeze like a statue. Get caught moving and a net drops on you. First to grab the diamond wins.',
 arena(){g.fillStyle='#14213d';g.fillRect(0,0,W,H);shp([[360,60],[300,430],[520,430]],'rgba(255,240,150,.35)',0);shp(rr(-10,430,W+20,130),'#3d405b',3);
  shp(rr(640,300,90,130,6),'#e5e5e5',3);shp([[685,250],[710,280],[685,300],[660,280]],'#a8dadc',3)},

 init(){this.t=0;this.FIN=rs(4)+260;this.guard={x:rs(2)+200,dir:1};
  this.R=[0,1].map(i=>({d:120,pose:false,still:0,net:0,cp:120,fin:null,wait:0,caught:0}));
  this.cam=POP.camera({lead:.35,unit:10})},
 ramp(){return 1+this.t/DUR*.5},
 // every beam lit right now: {x (floor centre), hw (half width), room, top (lamp x)}
 beams(t=this.t){const k=this.ramp(),b=[],gd=this.guard;
  b.push({x:rs(0)+500+400*Math.sin(t*.9*k),hw:95,lx:rs(0)+500});
  b.push({x:rs(1)+500+380*Math.sin(t*1.15*k),hw:80,lx:rs(1)+300},{x:rs(1)+500-380*Math.sin(t*1.15*k+.7),hw:80,lx:rs(1)+700});
  b.push({x:gd.x+gd.dir*150,hw:120,lx:gd.x+gd.dir*20,guard:1});
  const f=((t*.48*k)%1+1)%1;b.push({x:rs(3)+f*1000,hw:105,lx:rs(3)+500});
  return b},
 lit(x,t){return this.beams(t).some(b=>Math.abs(b.x-x)<b.hw)},

 ai(i,dt){const r=this.R[i],a={};if(r.fin!==null||r.net>0)return a;
  if(r.wait>0){r.wait-=dt;a.u=r.pose?1:0;return a}
  const m=(lerp(-15,25,SK())+8*POP.sv(i,'cun'))*(r.d>this.R[1-i].d+200?.8:1)+POP.rnd(-10,10),now=this.t,look=lerp(.1,.3,SK());
  let danger=false;for(let tau=0;tau<=look&&!danger;tau+=.05){for(const b of this.beams(now+tau)){const x=r.d+SPD*tau;if(Math.abs(b.x-x)<b.hw+m||Math.abs(b.x-r.d)<b.hw+m)danger=true}}
  if(danger){a.u=1;if(!r.pose)r.wait=lerp(.15,0,SK())*Math.random()}else{a.r=1;if(r.pose)r.wait=lerp(.3,.02,SK())*Math.random()}
  return a},

 update(dt){this.t+=dt;const R=this.R,cam=this.cam,gd=this.guard;
  gd.x+=gd.dir*110*this.ramp()*dt;if(gd.x>rs(3)-120){gd.dir=-1}else if(gd.x<rs(2)+120){gd.dir=1}
  R.forEach((r,i)=>{if(r.fin!==null)return;const I=inp(this,i,dt);
   if(r.net>0){r.net-=dt;if(r.net<=0){r.d=r.cp;sfx('pop')}return}
   r.pose=!!I.u;const mv=r.pose?0:(I.r?1:0)-(I.l?1:0);r.d=Math.max(60,r.d+mv*SPD*POP.sb(i,'spd',.15)*dt);r.still=mv?0:r.still+dt;
   const room=Math.floor((r.d-S0)/RM);if(room>=0&&room<4)r.cp=Math.max(r.cp,rs(room)+60);
   /* Cunning: a sneaky contestant can be in the light a split second before the guards notice */
   r.lt=!r.pose&&this.lit(r.d,this.t)&&room>=0&&room<4?(r.lt||0)+dt:0;
   if(r.lt>(POP.stat(i,'cun')-1)/4*.22){r.lt=0;r.net=1.1;r.caught++;POP.hurt(i,1,'ko');sfx('bonk');cam.say(i,'Caught!','#ff4d4d',r.d,LANES.y[i]-130)}
   if(r.d>=this.FIN){r.fin=this.t;sfx('win');cam.say(i,'Diamond!','#4cc9f0',r.d,LANES.y[i]-130)}});
  if(R.some(r=>r.fin!==null)||this.t>DUR)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:Math.abs(a-b)<1?-1:a>b?0:1}},

 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;
  cam.follow(i=>R[i].d);
  cam.draw(v=>{const x0=v.x0,VW=v.w;
   g.fillStyle='#14213d';g.fillRect(0,44,VW,H);
   for(let x=-((x0*.9)%120+120)%120;x<VW;x+=120){shp(rr(x,70,8,300),'#1d2d50',0)}
   shp(rr(-10,392,VW+20,H),'#3d405b',3);for(let x=-((x0)%90+90)%90;x<VW;x+=90)ln(x,392,x-30,H,1.2,'#2b2d42');
   for(let k=0;k<4;k++){const sx=v.sx(rs(k));if(sx>-200&&sx<VW+100){shp(rr(sx-40,170,80,222,8),'#5c4033',3);shp(ell(sx,280,6,6,6),'#ffd23f',0);txt(NAMES[k],sx+130,120,24,'#fca311','left',4);txt('checkpoint',sx,410,16,'#adb5bd')}}
   // exhibits
   const ex=(wx,fn)=>{const sx=v.sx(wx);if(sx>-220&&sx<VW+220)fn(sx)};
   ex(rs(0)+350,sx=>{for(let q=0;q<5;q++)shp(ell(sx+q*36,300-Math.sin(q*.7)*30,14,24,8),'#e9ecef',2.5);shp(ell(sx+200,270,40,24,10),'#e9ecef',3);for(let q=0;q<4;q++)ln(sx+30+q*40,320,sx+20+q*44,390,4,'#e9ecef')});
   ex(rs(0)+760,sx=>{shp(rr(sx-30,330,60,62),'#8d99ae',3);shp(ell(sx,300,26,30,10),'#e9ecef',3)});
   for(let q=0;q<3;q++)ex(rs(1)+200+q*300,sx=>{shp(rr(sx-55,150,110,90,4),'#fca311',4);shp(rr(sx-45,160,90,70,2),['#90e0ef','#f4acb7','#b7e4c7'][q],2);shp(ell(sx,195,14,18,10),'#ffe8d6',2)});
   for(let q=0;q<4;q++)ex(rs(2)+150+q*220,sx=>{shp(rr(sx-26,340,52,52),'#8d99ae',3);shp([[sx-14,340],[sx-20,300],[sx-8,280],[sx+8,280],[sx+20,300],[sx+14,340]],['#e76f51','#2a9d8f','#e9c46a','#f4a261'][q],3)});
   ex(rs(3)+500,sx=>{shp(ell(sx,250,120,120,24),'#6c757d',5);for(let q=0;q<6;q++){const a=q/6*Math.PI*2+T*.5;ln(sx,250,sx+Math.cos(a)*100,250+Math.sin(a)*100,4,'#495057')}});
   ex(this.FIN,sx=>{shp(rr(sx-40,320,80,72),'#e5e5e5',3);const b=Math.sin(T*4)*4;shp([[sx,250+b],[sx+30,280+b],[sx,320+b],[sx-30,280+b]],'#4cc9f0',3);shp([[sx-30,280+b],[sx+30,280+b]],null,2)});
   // the guard
   ex(this.guard.x,sx=>{const d=this.guard.dir;shp(rr(sx-18,320,36,72,8),'#1d3557',3);shp(ell(sx,300,18,18,10),'#ffe8d6',3);shp(rr(sx-20,280,40,10,3),'#1d3557',2);shp(ell(sx+d*7,298,3,3,6),'#111',0);ln(sx+d*14,340,sx+d*30,334,4)});
   // beams (translucent cones from the ceiling)
   for(const b of this.beams()){const bx=v.sx(b.x),lx=v.sx(b.lx);if(Math.max(bx,lx)<-200||Math.min(bx,lx)>VW+200)continue;
    const ly=b.guard?336:56;shp([[lx-8,ly],[lx+8,ly],[bx+b.hw,470],[bx-b.hw,470]],'rgba(255,240,150,.28)',0);shp(ell(bx,470,b.hw,16,16),'rgba(255,240,150,.45)',0);if(!b.guard)shp(rr(lx-16,48,32,16,4),'#adb5bd',2)}
   [1,0].forEach(i=>{const r=R[i],x=v.sx(r.d),gy=LANES.y[i],s=LANES.s[i]*.85;if(x<-80||x>VW+80)return;const lit=this.lit(r.d,this.t);
    drawChar(P[i].c,x,gy,{s,pose:r.fin!==null?'cheer':r.pose?'cheer':r.still>.1?'stand':'run',mood:r.net>0?'sad':lit?'scared':'grit'});
    if(r.pose&&r.net<=0)txt('statue',x,gy-150*s,18,'#fff','center',3);
    if(r.net>0){const ny=gy-160*s+Math.min(1,(1.1-r.net)*4)*60*s;ln(x,44,x,ny,2,'#adb5bd');shp(ell(x,ny+55*s,50*s,60*s,10),'rgba(200,200,200,.35)',2,true,'#ced4da');for(let q=-2;q<=2;q++)ln(x+q*18*s,ny,x+q*20*s,ny+110*s,1.2,'#ced4da')}})});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.FIN,POP.teams[i].col));txt(Math.max(0,DUR-this.t).toFixed(0),W/2,70,28,'#fff','center',4)}
});
})();
