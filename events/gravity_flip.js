/* Location event (upside_down): Gravity Flip. A corridor with a floor AND a ceiling, both full of holes.
   Tap FLIP to fall up (or down) to the other side. Run into a hole and you fall out of the world. Blocks bonk. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const LOC='upside_down',FL=[470,446],CE=[96,120],SC=[1,.88],GRV=2600;
const back=v=>{const f=POP.BGS[LOC],w=v?v.w:W;if(!f){g.fillStyle='#3c1f5c';g.fillRect(0,0,w,H);return}for(let x=0;x<w;x+=W){g.save();g.translate(x,0);f();g.restore()}};
POP.event({
 id:'gravity_flip',name:'Gravity Flip',where:'The Upside-Down World',location:LOC,moves:0,act:'Flip',help:['Flip gravity: W or Space','Flip gravity: ↑'],
 blurb:'Down is up and up is down! Run along the floor or the ceiling, and flip to the other side to dodge the holes. Fall in a hole and you fall right out of the world.',
 arena(){back()},
 init(){this.t=0;this.len=4800;const ob=[];let x=700,side=0;
  while(x<this.len-300){if(Math.random()<.6)side=1-side;const hole=Math.random()<.7;ob.push({x,side,type:hole?'hole':'block',w:hole?90+Math.random()*70:40});x+=(hole?ob[ob.length-1].w:40)+260+Math.random()*200}
  this.ob=ob;this.R=[0,1].map(()=>({d:60,side:0,pos:0,v:0,air:false,stun:0,fall:false,fy:0,dead:false,fin:null,plan:{},boost:0}));this.cam=POP.camera({lead:.3,unit:10})},
 holeAt(side,d){return this.ob.find(o=>o.type==='hole'&&o.side===side&&d>o.x+10&&d<o.x+o.w-10)},
 ai(i){const r=this.R[i],a={};if(r.air||r.fall)return a;
  const o=this.ob.find(o=>o.x+o.w>r.d-6&&o.side===r.side);if(!o)return a;
  let jp=r.plan[o.x];
  if(jp===undefined){const lead=r.d-this.R[1-i].d,bad=Math.random()<(lerp(.22,.03,SK())+(lead>150?.12:0)-(lead<-250?.05:0))*POP.sb(i,'cun',-.5);
   const near=Math.random()<lerp(.12,.7,SK())*(lead>150?.6:1);jp=r.plan[o.x]=bad?(Math.random()<.5?o.x+20:o.x-330):o.x-(near?20+Math.random()*50:90+Math.random()*80)}
  // flipping is only sensible if the other side is clear where we land
  const land=r.d+170;if(r.d>=jp&&r.d<o.x+o.w&&(!this.holeAt(1-r.side,land)||Math.random()<lerp(.3,0,SK())*POP.sb(i,'cun',-.6)))a.tu=1;return a},
 update(dt){this.t+=dt;const sp=250+this.t*4,cam=this.cam;
  this.R.forEach((r,i)=>{
   if(r.fall){r.fy+=dt*900;if(r.fy>80&&!r.dead){r.dead=true;const up=r.side===1;POP.die(i,'fall',null,null,{at:()=>cam.screen(i,r.d,up?60:540),s:SC[i]*.9,word:'Bye!'});if(!cam.visible(i))cam.say(i,'Fell out!')}return}
   if(r.dead||r.fin!==null)return;const I=inp(this,i,dt);
   if(r.stun>0)r.stun-=dt;else r.d+=(sp+(r.boost>0?60:0))*dt;r.boost-=dt;
   if(I.tu&&!r.air){const o=this.ob.find(o=>o.side===r.side&&o.x+o.w>r.d);if(o&&o.x-r.d<75&&o.x-r.d>-4){r.boost=1.2;if(POP.P[i].ctrl!=='cpu'||POP.mode==='cpu'&&i===0)cam.say(i,'Close one!','#ffd23f',r.d,280)}r.side=1-r.side;r.air=true;r.v=0;sfx('swish',{p:r.side?1.3:.8})}
   if(r.air){r.v+=GRV*dt;const tgt=r.side;r.pos+=(tgt?1:-1)*r.v*dt/(FL[i]-CE[i]);if(r.pos<=0||r.pos>=1){r.pos=tgt;r.air=false;sfx('land',{v:.5})}}
   if(!r.air&&this.holeAt(r.side,r.d)){r.fall=true;sfx('fall_whistle')}
   const bl=this.ob.find(o=>o.type==='block'&&o.side===r.side&&r.d>o.x-14&&r.d<o.x+o.w+14);
   if(bl&&!r.air&&r.stun<=0){r.stun=.7;r.d=bl.x-18;delete r.plan[bl.x];sfx('bonk');POP.hurt(i,.7);cam.say(i,'Bonk!','#ffd23f',r.d,300)}
   if(r.d>=this.len){r.fin=this.t-(r.d-this.len)/sp;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,280)}});
  if(this.R.every(r=>r.dead||r.fin!==null)||this.t>45)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},
 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;back();cam.follow(i=>R[i].d);
  cam.draw(v=>{const VW=v.w;back(v);
   g.fillStyle='rgba(60,20,90,.35)';g.fillRect(0,0,VW,H);
   shp([[-10,FL[0]-24],[VW+10,FL[0]-24],[VW+10,H+10],[-10,H+10]],'#7b2cbf');ln(-10,FL[0]-24,VW+10,FL[0]-24,3);
   shp([[-10,0],[VW+10,0],[VW+10,CE[0]+24],[-10,CE[0]+24]],'#7b2cbf');ln(-10,CE[0]+24,VW+10,CE[0]+24,3);
   for(let k=0;k<VW/140+2;k++){const sx=k*140-((v.x0)%140+140)%140;shp([[sx,CE[0]+24],[sx+8,CE[0]+50],[sx+16,CE[0]+24]],'#c77dff',0);shp([[sx+60,FL[0]-24],[sx+68,FL[0]-46],[sx+76,FL[0]-24]],'#c77dff',0)}
   for(const o of this.ob){const sx=v.sx(o.x);if(sx>VW+80||sx+o.w<-80)continue;const fl=o.side===0;
    if(o.type==='hole'){if(fl)shp(rr(sx,FL[0]-26,o.w,H-FL[0]+40,2),'#0b0418',2);else shp(rr(sx,-10,o.w,CE[0]+36,2),'#0b0418',2);
     for(let k=0;k<3;k++){const yy=fl?FL[0]+10+k*18:CE[0]-10-k*18;g.fillStyle='#fff';g.fillRect(sx+12+((k*37+o.x)%(o.w-24)),yy,3,3)}}
    else{fl?shp(rr(sx,FL[0]-80,o.w,58,4),'#ffbe0b',3):shp(rr(sx,CE[0]+22,o.w,58,4),'#ffbe0b',3)}}
   /* Cunning: a sharp runner can see where they would land if they flipped right now */
   {const i=v.i,r=R[i];if(i!=null&&r&&P[i].ctrl!=='cpu'&&!r.air&&!r.fall&&!r.dead&&r.fin===null&&POP.stat(i,'cun')>1){const ld=r.d+170,bad=!!this.holeAt(1-r.side,ld),sx=v.sx(ld),y=r.side?FL[0]-30:CE[0]+30;g.globalAlpha=.25+.55*(POP.stat(i,'cun')-2)/3;shp(ell(sx,y,16,6,10),bad?'#ff4d4d':'#06d6a0',2);txt(bad?'✕':'✓',sx,y+(r.side?-18:18),18,bad?'#ff4d4d':'#06d6a0','center',3);g.globalAlpha=1}}
   const fx=v.sx(this.len);if(fx<VW+60){shp(rr(fx,CE[0]+24,40,FL[0]-CE[0]-48,10),'#06d6a0',3);txt('Exit',fx+20,290,16,'#111')}
   [1,0].forEach(i=>{const r=R[i],c=P[i].c,x=v.sx(r.d),s=SC[i];if(x<-80||x>VW+80)return;
    const ff=r.fall?r.fy:0,y=lerp(FL[i],CE[i],r.pos)+(r.side?-ff:ff),flip=r.air?(r.side?r.pos>.5:r.pos>.5):r.side===1;
    const o={s,pose:r.fin!==null?'cheer':r.air||r.fall?'jump':r.stun>0?'stand':'run',mood:r.fall?'scared':r.air?'surprised':'happy'};
    if(flip){g.save();g.translate(x,y);g.scale(1,-1);drawChar(c,0,0,o);g.restore()}else drawChar(c,x,y,o)})});
  badge(0,12,56);badge(1,W-12,56,'right');[0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.len,POP.teams[i].col))}
});
})();
