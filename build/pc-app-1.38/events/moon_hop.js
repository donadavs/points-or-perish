/* Location event (the_moon): Moon Hop. A floaty low-gravity race. Every jump lasts ages, so pick your
   take-off well or you land in the next crater. Crater = fall. Moon rocks = bonk. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp,LANES}=POP;
const LOC='the_moon',GR=560,JV=-430;
const back=v=>{const f=POP.BGS[LOC],w=v?v.w:W;if(!f){g.fillStyle='#05051a';g.fillRect(0,0,w,H);return}for(let x=0;x<w;x+=W){g.save();g.translate(x,0);f();g.restore()}};
POP.event({
 id:'moon_hop',name:'Moon Hop',where:'The Moon',location:LOC,moves:0,act:'Hop',help:['Hop: W or Space','Hop: ↑'],
 blurb:'A race on the Moon, where every hop floats for ages. Jump too early and you come down right in a crater. First to the flag wins.',
 arena(){back()},
 init(){this.t=0;this.len=5200;const ob=[];let x=800;
  while(x<this.len-400){const pit=Math.random()<.6;ob.push(pit?{x,type:'pit',w:90+Math.random()*80}:{x,type:'rock',w:30+Math.random()*16,h:24+Math.random()*12});x+=480+Math.random()*260}
  this.ob=ob;this.R=[0,1].map(()=>({d:60,y:0,vy:0,stun:0,fall:false,dead:false,fin:null,plan:{},boost:0}));this.cam=POP.camera({lead:.3,unit:10})},
 ai(i){const r=this.R[i],a={};if(r.y!==0)return a;const o=this.ob.find(o=>o.x+o.w>r.d-6);if(!o)return a;
  let jp=r.plan[o.x];
  if(jp===undefined){const lead=r.d-this.R[1-i].d,bad=Math.random()<(lerp(.3,.05,SK())+(lead>200?.15:0)-(lead<-300?.05:0))*POP.sb(i,'cun',-.5);
   // a hop covers about 370px; good take-off is just before the obstacle
   const near=Math.random()<lerp(.2,.75,SK())*(lead>150?.6:1);jp=r.plan[o.x]=bad?o.x-(Math.random()<.5?300+Math.random()*60:-2):o.x-(o.type==='pit'?(near?8+Math.random()*30:45+Math.random()*50):(near?14+Math.random()*30:50+Math.random()*50))}
  if(r.d>=jp&&r.d<o.x+o.w)a.tu=1;return a},
 update(dt){this.t+=dt;const sp=235+this.t*4,cam=this.cam;
  this.R.forEach((r,i)=>{
   if(r.fall){r.vy+=GR*dt;r.y+=r.vy*dt;if(r.y>60&&!r.dead){r.dead=true;POP.die(i,'fall',null,null,{at:()=>cam.screen(i,r.d,LANES.y[i]+10),s:LANES.s[i],word:'Cratered!'});if(!cam.visible(i))cam.say(i,'Cratered!')}return}
   if(r.dead||r.fin!==null)return;const I=inp(this,i,dt);
   if(r.stun>0)r.stun-=dt;else r.d+=(sp+(r.boost>0?70:0))*dt;r.boost-=dt;
   if(I.tu&&r.y===0){r.vy=JV;r.y=-1;sfx('boing',{p:.7});const o=this.ob.find(o=>o.x+o.w>r.d);if(o&&o.x-r.d<42&&o.x-r.d>-4){r.boost=1.6;sfx('sparkle',{v:.5});if(POP.P[i].ctrl!=='cpu'||POP.mode==='cpu'&&i===0)cam.say(i,'Super hop!','#ffd23f',r.d,LANES.y[i]-120)}}
   if(r.y<0){r.vy+=GR*dt;r.y+=r.vy*dt}
   const pit=this.ob.find(o=>o.type==='pit'&&r.d>o.x+10&&r.d<o.x+o.w-10);
   if(r.y>=0){if(pit){r.fall=true;r.vy=60;sfx('fall_whistle')}else{if(r.vy>0)sfx('land',{v:.5});r.y=0;r.vy=0}}
   const rk=this.ob.find(o=>o.type==='rock'&&r.d>o.x-12&&r.d<o.x+o.w+12);
   if(rk&&r.y>-rk.h&&r.stun<=0){r.stun=.8;r.d=rk.x-16;delete r.plan[rk.x];r.vy=-200;r.y=-1;sfx('bonk');POP.hurt(i,.8);cam.say(i,'Bonk!','#ffd23f',r.d,LANES.y[i]-100)}
   if(r.d>=this.len){r.fin=this.t-(r.d-this.len)/400;sfx('win');cam.say(i,'Finished!','#06d6a0',r.d,LANES.y[i]-110)}});
  if(this.R.every(r=>r.dead||r.fin!==null)||this.t>50)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},
 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;back();cam.follow(i=>R[i].d);
  cam.draw(v=>{const VW=v.w;
   /* Cunning: a sharp hopper can work out where a hop right now would land */
   {const i=v.i,r=i!=null&&R[i];if(r&&P[i].ctrl!=='cpu'&&r.y===0&&!r.fall&&!r.dead&&r.fin===null&&POP.stat(i,'cun')>1){const sp=235+this.t*4+(r.boost>0?70:0),ld=r.d+sp*(-2*JV/GR),bad=this.ob.some(o=>o.type==='pit'&&ld>o.x+10&&ld<o.x+o.w-10),sx=v.sx(ld);
    g.globalAlpha=.25+.55*(POP.stat(i,'cun')-2)/3;shp(ell(sx,LANES.y[i]+4,18,6,10),bad?'#ff4d4d':'#06d6a0',2);txt(bad?'✕':'✓',sx,LANES.y[i]-18,18,bad?'#ff4d4d':'#06d6a0','center',3);g.globalAlpha=1}}back(v);
   shp([[-10,398],[VW+10,398],[VW+10,H+10],[-10,H+10]],'#c9c9c9');ln(-10,432,VW+10,432,2,'#9e9e9e');
   for(let k=0;k<VW/180+2;k++){const sx=k*180-((v.x0*.9)%180+180)%180;shp(ell(sx+40,500,18,5,10),'#b0b0b0',0)}
   for(const o of this.ob){const sx=v.sx(o.x);if(o.type!=='pit'||sx>VW+80||sx+o.w<-80)continue;
    shp(ell(sx+o.w/2,398+(H-398)/2,o.w/2+10,(H-398)/2+6,18),'#7a7a7a');shp([[sx+6,398],[sx+o.w-6,398],[sx+o.w-14,H+10],[sx+14,H+10]],'#1a1a2e',2)}
   const fx=v.sx(this.len);if(fx<VW+60){ln(fx,452,fx,320,4);shp(rr(fx,320,60,38,2),'#ff595e',2);txt('Pop',fx+30,340,18,'#fff')}
   [1,0].forEach(i=>{const r=R[i],gy=LANES.y[i],s=LANES.s[i],c=P[i].c,x=v.sx(r.d);
    for(const o of this.ob){const sx=v.sx(o.x);if(o.type==='rock'&&sx<VW+60&&sx>-60){shp(ell(sx+o.w/2+(i?10:0),gy-o.h/2*s+2,o.w/2*s,o.h/2*s,9),'#8d8d8d');shp(ell(sx+o.w/2+(i?6:-4),gy-o.h/2*s,4,3,6),'#6c6c6c',0)}}
    if(x<-80||x>VW+80)return;
    if(r.boost>0&&r.y<0)for(let k=1;k<4;k++)shp(ell(x-k*16,gy+r.y*s-30*s,5-k,5-k,6),'#ffd23f',0);drawChar(c,x,gy+r.y*s,{s,pose:r.fall?'jump':r.fin!==null?'cheer':r.y<-2?'jump':r.stun>0?'stand':'run',mood:r.fall?'scared':r.stun>0?'angry':r.y<-80?'surprised':'happy'});
    if(r.y<-30)shp(ell(x,gy+4,18*s,4*s,10),'rgba(0,0,0,.25)',0)})});
  badge(0,12,56);badge(1,W-12,56,'right');[0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.len,POP.teams[i].col))}
});
})();
