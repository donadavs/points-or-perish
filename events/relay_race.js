/* Team event (Dave: a full roster matters). Relay Race: three legs, a different teammate each leg, with the
   team's player (P[i]) running the last leg. A team with fewer than three healthy members has to send someone
   twice, and a tired runner is slower. Mash to run, pass the baton at the line. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,drawChar,inp,sfx,badge,bar,SK,lerp,LANES}=POP;
const LEGS=3,LEG=760;
const crew=i=>{const P=POP.P[i].c,T=POP.teams&&POP.teams[i];const L=(T&&T.chars||[]).filter(c=>c&&c!==P&&!c.dead).slice(0,LEGS-1);
  const out=[];for(let k=0;k<LEGS-1;k++)out.push(L.length?L[k%L.length]:P);out.push(P);return out};
POP.event({
 id:'relay_race',name:'Relay Race',where:'Field Day Track',moves:0,act:'Run',team:true,
 help:['Run: mash W or Space','Run: mash ↑'],
 blurb:'A three-person relay! Mash to run your leg, then hand off the baton. Short a teammate? Someone runs twice, and tired legs are slow. Your own runner brings it home.',
 arena(){POP.sunnyBg();shp(rr(-10,400,W+20,160),'#d9774a',3);for(let y=410;y<540;y+=40)ln(-10,y,W+10,y,2,'#fff')},
 init(){this.t=0;this.cr=[crew(0),crew(1)];this.R=[0,1].map(i=>({leg:0,x:0,v:0,fin:null,hand:0}));
  this.tired=this.cr.map(C=>C.map((c,k)=>C.indexOf(c)<k));this.cpuR=[.95+Math.random()*.1,.95+Math.random()*.1]},
 ai(i,dt){const r=this.R[i],o=this.R[1-i],lead=(r.leg*LEG+r.x)-(o.leg*LEG+o.x),band=lead>120?.8:lead<-120?1.15:1;return Math.random()<lerp(5,8.5,SK())*this.cpuR[i]*band*dt?{tu:1}:{}},
 update(dt){this.t+=dt;
  this.R.forEach((r,i)=>{if(r.fin!==null)return;if(r.hand>0){r.hand-=dt;return}const I=inp(this,i,dt);
   /* each leg's runner uses their own stats. Speed: a faster stride. Strength: tired legs slow down less */
   const rc=this.cr[i][r.leg],ks=1+.15*(POP.cstat(rc,'spd')-3)/2,sp=(this.tired[i][r.leg]?.72+.08*(POP.cstat(rc,'str')-3)/2:1)*ks;if(I.tu){r.v=Math.min(330,r.v+55*sp);sfx('tick')}r.v=Math.max(0,r.v-160*dt);r.x+=r.v*dt*sp;
   if(r.x>=LEG){if(r.leg<LEGS-1){r.leg++;r.x=0;r.v=60;r.hand=.35;sfx('pop')}else{r.fin=this.t;sfx('win')}}});
  if(this.R.every(r=>r.fin!==null)||this.t>45){this.done=true;const sc=r=>r.fin!==null?1e6-r.fin:r.leg*LEG+r.x,a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}}},
 draw(){const T=POP.T;g.fillStyle='#bde0fe';g.fillRect(0,44,W,H);cloud(200,110);cloud(700,90,.8);hills(330,16,'#a7c957',1);
  shp(rr(-10,380,W+20,180),'#d9774a',3);ln(-10,420,W+10,420,2,'#fff');ln(-10,470,W+10,470,2,'#fff');
  const X=x=>80+x/LEG*(W-170);ln(X(LEG),390,X(LEG),500,4,'#fff');
  [1,0].forEach(i=>{const r=this.R[i],gy=i?440:490,s=i?.88:1,C=this.cr[i];
   C.forEach((c,k)=>{if(k<=r.leg)return;drawChar(c,X(LEG)+30+(k-r.leg)*40,gy,{s:s*.7,dir:-1,pose:'stand',mood:'happy'})});
   const c=C[r.leg],x=X(r.fin!==null?LEG:r.x);drawChar(c,x,gy,{s,pose:r.fin!==null?'cheer':r.v>20?'run':'stand',mood:this.tired[i][r.leg]?'sad':'grit'});
   if(r.fin===null)shp(rr(x+14,gy-40*s,22,8,3),'#ffd23f',2);
   if(this.tired[i][r.leg]&&r.fin===null)txt('tired!',x,gy-90*s,18,'#fff','center',3);
   txt(`Leg ${Math.min(LEGS,r.leg+1)} of ${LEGS}`,i?W-130:130,132,20,POP.teams[i].col,'center',3)});
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(i=>{const r=this.R[i];bar(i?W-250:12,98,238,(r.leg*LEG+(r.fin!==null?LEG:r.x))/(LEGS*LEG),POP.teams[i].col)})}
});
})();
