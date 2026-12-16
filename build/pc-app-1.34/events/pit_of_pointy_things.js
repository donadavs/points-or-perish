/* Reference event: Pit of Pointy Things (tug of war over a spike pit).
   Copy this file to start a new event. See README.md for the full contract. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,drawChar,inp,sfx,badge,bar,SK,lerp,sky,sign}=POP;

POP.event({
 id:'pit_of_pointy_things',          // unique, snake_case, same as the file name
 name:'Pit of Pointy Things',        // shown on the intro card and in the HUD
 where:'Spike Canyon',               // location name, also labels story scenes held here
 moves:0,                            // 1 if the event uses left/right, 0 if not
 act:'PULL',                         // label on the action button, or null if no action
 help:['Pull: mash W or Space','Pull: mash ↑'],   // [player 1 keys, player 2 keys]
 blurb:'Tug of war over a pit full of spikes. Mash the action button as fast as you can. Whoever gets dragged over the edge gets skewered.',

 // Optional: backdrop used for story scenes before/after this event (full 960x540, characters stand on y=440).
 arena(){POP.sunnyBg();shp(rr(300,380,360,56,4),'#3b2b2b',3);for(let x=310;x<650;x+=26)shp([[x,436],[x+13,392],[x+26,436]],'#c0c0c0',2);
  ln(160,340,800,340,5,'#c9a66b');shp(rr(-10,430,310,130),'#8d6e63',3);shp(rr(660,430,310,130),'#8d6e63',3);shp(rr(300,436,360,124),'#3b2b2b',3)},

 // Reset all state here. POP.P[0] is team 0's player, POP.P[1] is team 1's (CPU in 1-player mode).
 init(){this.t=0;this.s=0;this.loser=-1;this.fy=0;this.fv=0;this.cpuR=[.95+Math.random()*.1,.95+Math.random()*.1]},

 // CPU brain for player i. Return the same shape as a human's input:
 // {l,r,u: held booleans, tl,tr,tu: presses this frame}. Use SK() (0..1) for skill and rubber-band a little.
 ai(i,dt){const lead=i?this.s:-this.s,band=lead>40?.75:lead<-40?1.15:1;return Math.random()<(lerp(4.4,8,SK())*this.cpuR[i]+this.t*.05)*band*dt?{tu:1}:{}},

 // Game logic. When it's over set this.done=true and this.result={winner:0|1|-1 (tie)}.
 // Call POP.die(i,style,x,y) when someone dies; x,y is where their feet are. See README for styles.
 update(dt){this.t+=dt;
  if(this.loser<0){const a=inp(this,0,dt).tu||0,b=inp(this,1,dt).tu||0;this.s+=(b*POP.sb(1,'str',.15)-a*POP.sb(0,'str',.15))*7;/* Strength: every pull counts for more */if(a||b)sfx('tick');
   if(300+this.s>372)this.loser=0;else if(660+this.s<588)this.loser=1;
   if(this.loser>=0){this.fv=-200;sfx('jump')}
   if(this.t>22&&this.loser<0){this.done=true;this.result={winner:this.s>0?1:this.s<0?0:-1}}}
  else if(!this.done){this.fv+=1300*dt;this.fy+=this.fv*dt;if(this.fy>100){this.fy=100;POP.die(this.loser,'blast',(this.loser?660:300)+this.s,H-26,{word:'BOING!'});this.done=true;this.result={winner:1-this.loser}}}},

 // Draw everything below the 44px HUD strip. Use badge() and bar() for the standard name tags and progress bars.
 draw(){const P=POP.P,gy=400;g.fillStyle='#bde0fe';g.fillRect(0,44,W,H);cloud(160,120);cloud(760,100,.8);hills(310,20,'#a7c957',1);
  shp([[-10,gy],[380,gy],[392,H+10],[-10,H+10]],'#6a994e');shp([[580,gy],[W+10,gy],[W+10,H+10],[568,H+10]],'#6a994e');
  shp([[380,gy],[580,gy],[568,H+10],[392,H+10]],'#3d2c2e');for(let x=394;x<562;x+=21)shp([[x,H+4],[x+10,H-46],[x+21,H+4]],'#ced4da',2);
  shp(rr(436,gy-120,70,34,4),'#ffd23f');ln(471,gy-86,471,gy-60,4);txt('POINTY',471,gy-103,18);
  const x0=300+this.s,x1=660+this.s,c0=P[0].c,c1=P[1].c;
  const y0=gy+(this.loser===0?this.fy:0),y1=gy+(this.loser===1?this.fy:0);
  const hy0=y0-24-c0.h/2+6,hy1=y1-24-c1.h/2+6;
  if(this.loser<0||!this.done){const mx=(x0+x1)/2;shp([[x0+34,hy0],[mx,Math.max(hy0,hy1)+6+Math.sin(POP.T*9)*3],[x1-34,hy1]],null,5,false,'#8d6e63');shp([[mx-6,hy0],[mx+6,hy0],[mx,hy0+22]],'#e63946',2)}
  const st=k=>this.loser===k?(this.done?{}:{pose:'stand',mood:'scared'}):this.loser>=0?{pose:'cheer'}:{pose:'pull',mood:(k?-this.s:this.s)>30?'angry':'grit'};
  drawChar(c0,x0,this.loser===0&&this.done?H-26:y0,{...st(0),dir:1});drawChar(c1,x1,this.loser===1&&this.done?H-26:y1,{...st(1),dir:-1});
  badge(0,12,56);badge(1,W-12,56,'right');
  const f=(this.s+76)/152,T=POP.teams;bar(330,104,300,f,T[1].col);shp(rr(330,104,300*(1-Math.min(1,Math.max(0,f))),14,6),T[0].col,3);
  txt(`${Math.max(0,22-this.t).toFixed(0)}s`,W/2,140,26)}
});
})();
