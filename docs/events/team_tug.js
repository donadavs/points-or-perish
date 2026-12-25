/* Team event (Dave: some events use more than one teammate, so a full roster matters).
   Team Tug: the whole team (up to 4) pulls the rope over a mud pit. Every extra teammate adds pulling power,
   so a short-handed team is at a disadvantage. The team's player (P[i]) is at the front and is the one who
   falls in; teammates just help. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const crew=i=>{const P=POP.P[i].c,T=POP.teams&&POP.teams[i];const L=(T&&T.chars||[]).filter(c=>c&&c!==P&&!c.dead);return[P,...L].slice(0,4)};
POP.event({
 id:'team_tug',name:'Team Tug',where:'The Mud Pit',moves:0,act:'Pull',team:true,
 help:['Pull: mash W or Space','Pull: mash ↑'],
 blurb:'The whole team grabs the rope! Mash to pull. Every teammate adds pulling power, so a full team has the edge. Whoever gets dragged into the mud pit is going for a swim.',
 arena(){POP.sunnyBg();shp(rr(330,400,300,40,4),'#5b3a1a',3);ln(120,360,840,360,5,'#c9a66b');shp(rr(-10,430,340,130),'#7cb342',3);shp(rr(630,430,340,130),'#7cb342',3);shp(rr(330,436,300,124),'#6d4c2f',3)},
 init(){this.t=0;this.s=0;this.loser=-1;this.fy=0;this.fv=0;this.cr=[crew(0),crew(1)];this.pow=this.cr.map(c=>1+.22*(c.length-1));/* Strength: every puller's Strength adds a little (the whole crew counts) */this.pow=this.pow.map((p,i)=>p*(1+this.cr[i].reduce((a,ch)=>a+.07*(POP.cstat(ch,'str')-3)/2,0)/Math.max(1,this.cr[i].length)*2));this.cpuR=[.95+Math.random()*.1,.95+Math.random()*.1]},
 ai(i,dt){const lead=i?this.s:-this.s,band=lead>40?.75:lead<-40?1.15:1;return Math.random()<(lerp(4.4,8,SK())*this.cpuR[i]+this.t*.05)*band*dt?{tu:1}:{}},
 update(dt){this.t+=dt;
  if(this.loser<0){const a=inp(this,0,dt).tu||0,b=inp(this,1,dt).tu||0;this.s+=(b*this.pow[1]-a*this.pow[0])*6;if(a||b)sfx('tick');
   if(330+this.s>380)this.loser=0;else if(630+this.s<580)this.loser=1;
   if(this.loser>=0){this.fv=-220;sfx('jump')}
   if(this.t>24&&this.loser<0){this.done=true;this.result={winner:this.s>0?1:this.s<0?0:-1}}}
  else if(!this.done){this.fv+=1300*dt;this.fy+=this.fv*dt;if(this.fy>60){this.fy=60;POP.die(this.loser,'goo',(this.loser?630:330)+this.s,470,{word:'Sploosh!'});this.done=true;this.result={winner:1-this.loser}}}},
 draw(){const gy=430;g.fillStyle='#bde0fe';g.fillRect(0,44,W,H);cloud(180,120);cloud(740,100,.8);hills(320,18,'#a7c957',2);
  shp([[-10,gy],[400,gy],[408,H+10],[-10,H+10]],'#7cb342');shp([[560,gy],[W+10,gy],[W+10,H+10],[552,H+10]],'#7cb342');
  shp([[400,gy],[560,gy],[552,H+10],[408,H+10]],'#6d4c2f');for(let k=0;k<5;k++)shp(ell(420+k*30,gy+40+Math.sin(POP.T*3+k)*4,10,5,8),'#5b3a1a',1.5);
  txt('Mud',480,gy-40,22,'#5b3a1a','center',3);
  const x0=330+this.s,x1=630+this.s,ry=gy-46;
  if(!this.done||this.loser<0)ln(x0-260,ry,x1+260,ry,5,'#8d6e63');shp([[474+this.s,ry],[486+this.s,ry],[480+this.s,ry+22]],'#e63946',2);
  [0,1].forEach(i=>{const C=this.cr[i],dir=i?-1:1,base=i?x1:x0;
   C.forEach((c,k)=>{if(k===0)return;const x=base-dir*k*70;drawChar(c,x,gy,{s:.85,dir,pose:this.loser>=0&&this.loser!==i?'cheer':'pull',mood:'grit'})});
   const fall=this.loser===i,y=gy+(fall?this.fy:0);
   drawChar(C[0],base,fall&&this.done?470:y,{dir,pose:fall?'stand':this.loser>=0?'cheer':'pull',mood:fall?'scared':(i?-this.s:this.s)>30?'angry':'grit'});
   txt(`${C.length} pulling`,i?W-130:130,132,20,POP.teams[i].col,'center',3)});
  badge(0,12,56);badge(1,W-12,56,'right');
  const f=(this.s+50)/100,T=POP.teams;bar(330,100,300,f,T[1].col);shp(rr(330,100,300*(1-Math.min(1,Math.max(0,f))),14,6),T[0].col,3);
  txt(`${Math.max(0,24-this.t).toFixed(0)}s`,W/2,140,26)}
});
})();
