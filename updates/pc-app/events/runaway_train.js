/* Location event (wild_west): Runaway Train. Run along the roofs of a runaway train to reach the engine.
   Jump the gaps between cars (miss = fall off). Do NOT be in the air under a low bridge (bonk). */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp,LANES}=POP;
const LOC='wild_west',ROOF=396;
const back=v=>{const f=POP.BGS[LOC],w=v?v.w:W;if(!f){g.fillStyle='#ffb347';g.fillRect(0,0,w,H);return}for(let x=0;x<w;x+=W){g.save();g.translate(x,0);f();g.restore()}};
POP.event({
 id:'runaway_train',name:'Runaway Train',where:'The Wild West',location:LOC,moves:0,act:'Jump',help:['Jump: W or Space','Jump: ↑'],
 blurb:'The train has no driver! Run along the roofs to the engine and pull the brake. Jump the gaps between cars, but stay low under the bridges.',
 arena(){back();shp(rr(80,360,380,70,6),'#9c4a2f',3);shp(rr(480,350,300,80,6),'#3d405b',3);shp(ell(220,438,18,18,10),'#333',2);shp(ell(620,438,18,18,10),'#333',2)},
 init(){this.t=0;this.len=5000;const ob=[];let x=600,lastGap=0;
  while(x<this.len-300){const br=Math.random()<.4&&x-lastGap>200;
   if(br)ob.push({x,type:'bridge',w:70});else{ob.push({x,type:'gap',w:55+Math.random()*45});lastGap=x}
   x+=300+Math.random()*240}
  this.ob=ob;this.R=[0,1].map(()=>({d:60,y:0,vy:0,stun:0,fall:false,dead:false,fin:null,plan:{},boost:0}));this.cam=POP.camera({lead:.3,unit:10});this.toot=1},
 ai(i){const r=this.R[i],a={};if(r.y!==0)return a;const o=this.ob.find(o=>o.x+o.w>r.d-10);if(!o)return a;let jp=r.plan[o.x];
  if(jp===undefined){const lead=r.d-this.R[1-i].d,bad=Math.random()<lerp(.24,.03,SK())+(lead>150?.14:0)-(lead<-250?.05:0);
   if(o.type==='bridge')jp=r.plan[o.x]=bad?o.x-60-Math.random()*60:null;
   else{const near=Math.random()<lerp(.15,.7,SK())*(lead>150?.6:1);jp=r.plan[o.x]=bad?o.x-(Math.random()<.5?-6:150):o.x-(near?10+Math.random()*26:42+Math.random()*30)}}
  if(jp!=null&&r.d>=jp&&r.d<o.x+o.w)a.tu=1;return a},
 update(dt){this.t+=dt;const sp=260+this.t*5,cam=this.cam;this.toot-=dt;if(this.toot<0){this.toot=4+Math.random()*3;sfx('whistle',{p:.8,v:.5})}
  this.R.forEach((r,i)=>{
   if(r.fall){r.vy+=1500*dt;r.y+=r.vy*dt;if(r.y>60&&!r.dead){r.dead=true;POP.die(i,'blast',null,null,{at:()=>cam.screen(i,r.d,LANES.y[i]+10),s:LANES.s[i],word:'Whoops!'});if(!cam.visible(i))cam.say(i,'Fell off!')}return}
   if(r.dead||r.fin!==null)return;const I=inp(this,i,dt);
   if(r.stun>0)r.stun-=dt;else r.d+=(sp*(1+.05*(POP.stat(i,'spd')-1)/4)+(r.boost>0?60:0))*dt;r.boost-=dt;
   if(I.tu&&r.y===0){r.vy=-560;r.y=-1;sfx('jump');const o=this.ob.find(o=>o.type==='gap'&&o.x+o.w>r.d);if(o&&o.x-r.d<40*POP.sb(i,'foc',.5)&&o.x-r.d>-4){r.boost=1.2;/* Focus: a wider window for a NICE jump */if(POP.P[i].ctrl!=='cpu'||POP.mode==='cpu'&&i===0)cam.say(i,'Nice!','#ffd23f',r.d,LANES.y[i]-120)}}
   if(r.y<0){r.vy+=1500*dt;r.y+=r.vy*dt}
   const gm=8*POP.sb(i,'foc',.5),gap=this.ob.find(o=>o.type==='gap'&&r.d>o.x+gm&&r.d<o.x+o.w-gm);/* Focus: surer footing on the edge of a gap */
   if(r.y>=0){if(gap){r.fall=true;r.vy=60;sfx('fall_whistle')}else{r.y=0;r.vy=0}}
   const br=this.ob.find(o=>o.type==='bridge'&&r.d>o.x-10&&r.d<o.x+o.w+10);
   if(br&&r.y<-30&&r.stun<=0){r.stun=.9;r.vy=200;sfx('bonk');POP.hurt(i,.9);POP.shake(.2);cam.say(i,'Bonk!','#ffd23f',r.d,LANES.y[i]-100)}
   if(r.d>=this.len){r.fin=this.t-(r.d-this.len)/sp;sfx('win');cam.say(i,'Brakes!','#06d6a0',r.d,LANES.y[i]-110)}});
  if(this.R.every(r=>r.dead||r.fin!==null)||this.t>45)this.finish()},
 finish(){if(this.done)return;this.done=true;const sc=r=>r.dead?-1e6+r.d:r.fin!==null?1e6-r.fin:r.d;const a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},
 draw(){const R=this.R,T=POP.T,P=POP.P,cam=this.cam;back();cam.follow(i=>R[i].d);
  cam.draw(v=>{const VW=v.w,x0=v.x0;back(v);
   const scroll=((T*600)%80+80)%80;shp([[-10,480],[VW+10,480],[VW+10,H+10],[-10,H+10]],'#c68b59');for(let x=-scroll;x<VW+80;x+=80)shp(rr(x,494,50,8,2),'#6b4226',0);ln(-10,490,VW+10,490,3,'#777');
   // cars: draw between gaps
   const gaps=this.ob.filter(o=>o.type==='gap');let start=-400;const cars=[];for(const o of gaps){cars.push([start,o.x+6]);start=o.x+o.w-6}cars.push([start,this.len+300]);
   cars.forEach(([a,b],k)=>{const sa=v.sx(a),sb=v.sx(b);if(sb<-20||sa>VW+20)return;const top=k===cars.length-1?'#3d405b':k%2?'#9c4a2f':'#b5651d';
    shp(rr(sa+8,ROOF,sb-sa-16,84,6),top,3);shp(rr(sa+2,ROOF-6,sb-sa-4,12,4),'#5c3a21',2);
    for(let wx=sa+40;wx<sb-60;wx+=90)shp(rr(wx,ROOF+20,44,30,4),'#ffe8a3',2);
    const wr=Math.sin(T*20)*4;[sa+40,sb-40].forEach(wx=>{shp(ell(wx,484,16,16,10),'#333',2);ln(wx-wr,484-12,wx+wr,484+12,2,'#aaa')})});
   const fx=v.sx(this.len);if(fx<VW+60){shp(rr(fx-10,ROOF-90,40,90,4),'#3d405b',3);shp(ell(fx+10,ROOF-100+Math.sin(T*5)*4,26,14,10),'#ddd',2);txt('Brake',fx+10,ROOF-40,14,'#fff')}
   [1,0].forEach(i=>{const r=R[i],gy=i?390:402,s=LANES.s[i],c=P[i].c,x=v.sx(r.d);
    if(x<-80||x>VW+80)return;
    drawChar(c,x,gy+r.y*s,{s,pose:r.fall?'stand':r.fin!==null?'cheer':r.y<-2?'jump':r.stun>0?'stand':'run',mood:r.fall?'scared':r.stun>0?'angry':this.ob.some(o=>o.type==='bridge'&&o.x>r.d&&o.x-r.d<180)?'surprised':'grit'})});
   for(const o of this.ob){if(o.type!=='bridge')continue;const sx=v.sx(o.x);if(sx>VW+80||sx+o.w<-80)continue;
    shp(rr(sx,190,o.w,150,4),'#8d6e63',3);ln(sx,250,sx+o.w,250,2,'#5d4037');ln(sx,300,sx+o.w,300,2,'#5d4037');shp(rr(sx-40,170,o.w+80,26,4),'#6d4c41',3);
    shp(rr(sx+o.w/2-30,140,60,26,4),'#ffd23f',2);txt('Low!',sx+o.w/2,154,16,'#111')}});
  badge(0,12,56);badge(1,W-12,56,'right');[0,1].forEach(i=>bar(i?W-250:12,98,238,R[i].d/this.len,POP.teams[i].col))}
});
})();
