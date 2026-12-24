/* Batch C9: Spin & Fling. Alternate left and right to spin up, let go when the chicken swings to the front. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp,cloud,tree}=POP;
const GY=450,CXP=215,FX=270,PXM=10,MAXM=70,TURNS=4,OVER=1.1,BEST=Math.PI/2;
const angd=(a,b)=>{let d=((a-b)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;return d};
/* Focus: a wider perfect-release zone. Strength: you can spin faster before you fly off yourself */
const factor=(a,i)=>{const d=Math.abs(angd(a,BEST))*180/Math.PI,z=8*POP.sb(i,'foc',.6);return d<z?1:d<100?Math.cos((d-z)/(100-z)*Math.PI/2):0};
function bg(top){const gr=g.createLinearGradient(0,top,0,GY);gr.addColorStop(0,'#90e0ef');gr.addColorStop(1,'#e0fbfc');g.fillStyle=gr;g.fillRect(0,top,W,H);
 cloud(380,top+50,.8);cloud(760,top+80,.6);tree(470,GY-60,.6,'#52b788');tree(640,GY-64,.5,'#40916c');
 shp(rr(-10,GY-60,W+20,H-GY+70,0),'#95d5b2',3);
 for(let m=10;m<=60;m+=10){const x=FX+m*PXM;ln(x-14,GY+50,x+14,GY-40,2,'#fff');txt(`${m}m`,x+16,GY+60,18,'#2d6a4f')}
 const px=FX+62*PXM;shp(ell(px+40,GY+10,90,26,18),'#48cae4',3);txt('Pond',px+40,GY+12,18,'#03045e');
 shp(ell(CXP,GY+6,70,16,18),'#d8e2dc',3);
 shp(rr(8,GY-150,70,90,6),'#ffd23f',3);shp(rr(14,GY-140,58,36,4),'#bde0fe',2);txt('Host',43,GY-80,16);ln(20,GY-60,20,GY,3);ln(66,GY-60,66,GY,3);
 txt('Rubber Chicken Field',W/2+80,GY+80,22,'#1b4332')}
function chicken(x,y,r=0,s=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);shp(ell(0,0,14,8,10),'#ffe066',2);shp(ell(12,-6,6,6,8),'#ffe066',2);shp([[17,-7],[23,-5],[17,-3]],'#ff7b00',1.5);shp([[9,-12],[12,-17],[14,-11]],'#e63946',1.5);g.restore()}

POP.event({
 id:'hammer_fling',turns:true,name:'Spin & Fling',where:'Rubber Chicken Field',moves:1,act:'Let go',
 help:['Spin: tap A and D in turn. W or Space: let go','Spin: tap ← and → in turn. ↑: let go'],
 touch:'Tap ◀ ▶ in turn to spin, then tap Let go',
 blurb:'Rubber chicken throwing! Tap left and right in turn to spin faster and faster, then let go when the chicken swings through the green ring. Spin too fast and you fly off yourself. Longest throw wins!',
 arena(){bg(0);chicken(CXP+60,GY-50)},

 init(){this.t=0;this.turn=0;this.best=[0,0];this.log=[[],[]];this.newTurn()},
 newTurn(){this.who=this.turn%2;POP.turn&&POP.turn(this.who,{label:`Throw ${Math.floor(this.turn/2)+1} of ${TURNS/2}`});this.ph='spin';this.pt=0;this.sp=0;this.a=BEST+Math.PI;this.last=0;this.f=null;this.plan=null;this.pc=0},

 ai(i,dt){if(i!==this.who||this.ph!=='spin'||this.pt<.5)return{};const sk=SK();
  if(!this.plan){const lead=this.best[i]-this.best[1-i];const e=lerp(40,6,sk)*Math.PI/180;
   this.plan={sp:Math.min(1.08*POP.sb(i,'str',.1),lerp(.86,.98,sk)*(lead>15?.92:1)+POP.rnd(-.05,lerp(.27,.04,sk))),off:POP.rnd(-e,e),rate:lerp(5,9,sk)*POP.rnd(.85,1.15)}}
  const p=this.plan,r={};
  if(this.sp<p.sp){this.pc+=p.rate*dt;if(this.pc>=1){this.pc-=1;if(this.last>=0)r.tl=1;else r.tr=1}return r}
  const rot=3+this.sp*7;if(Math.abs(angd(this.a,BEST+p.off))<rot*dt*.75)r.tu=1;return r},

 update(dt){this.t+=dt;this.pt+=dt;const i=this.who,I=[inp(this,0,dt),inp(this,1,dt)][i];
  if(this.ph==='spin'){
   const pr=[];for(let k=0;k<(I.tl||0);k++)pr.push(-1);for(let k=0;k<(I.tr||0);k++)pr.push(1);
   pr.forEach(d=>{this.sp+=d!==this.last?.08:.012;this.last=d;sfx('tick')});
   this.sp=Math.max(0,this.sp-.12*dt);this.a-=(this.sp>0?3+this.sp*7:0)*dt;
   if(this.sp>OVER*POP.sb(i,'str',.1)){this.ph='out';this.pt=0;sfx('jump');this.f={x:CXP,y:GY,vx:640,vy:-480}}
   else if((I.tu&&this.sp>.08&&this.pt>.3)||this.pt>9){const fa=factor(this.a,i),m=fa>0?Math.round((60*Math.min(this.sp,1)+60*Math.max(0,this.sp-1))*fa*10)/10:0;
    this.m=m;this.ph='fly';this.pt=0;sfx('jump');this.booth=fa===0;const x0=CXP+60*Math.cos(this.a),y0=GY-40+18*Math.sin(this.a);
    this.f={x0,y0,x1:this.booth?40:FX+m*PXM,y1:this.booth?GY-110:GY}}}
  else if(this.ph==='out'){const f=this.f;f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
   if(f.y>GY&&!f.splash){f.splash=true;POP.die(i,'splash',Math.min(f.x,900),GY+16,{word:'Too fast!'});this.m=0;this.pt=0;this.ph='show'}}
  else if(this.ph==='fly'){if(this.pt>1.2){this.ph='show';this.pt=0;
    if(this.booth){sfx('bonk');POP.pop('Bonk! The booth!',90,GY-180,'#ff4d4d')}else{sfx(this.m>this.best[i]?'win':'thud');POP.pop(`${this.m}m`,this.f.x1,GY-60,POP.teams[i].col)}}}
  else if(this.ph==='show'&&this.pt>1.3){const dead=POP.P[i].c.dead;this.log[i].push(dead?'X':this.m);if(!dead)this.best[i]=Math.max(this.best[i],this.m);
   do{this.turn++}while(this.turn<TURNS&&POP.P[this.turn%2].c.dead);if(this.turn>=TURNS)return this.finish();this.newTurn()}},
 finish(){if(this.done)return;this.done=true;const d=POP.P.map(p=>p.c.dead);
  if(d[0]!==d[1])this.result={winner:d[0]?1:0};else{const[a,b]=this.best;this.result={winner:a===b?-1:a>b?0:1}}},

 draw(){const P=POP.P,T=POP.T,i=this.who;bg(44);
  [0,1].forEach(j=>{const fl=this.best[j];if(fl>0){const x=FX+fl*PXM;ln(x,GY,x,GY-50,3);shp([[x,GY-50],[x+26,GY-43],[x,GY-36]],POP.teams[j].col,2)}});
  const o=1-i,oc=P[o].c;if(!oc.dead)drawChar(oc,105,GY-2,{s:.7,pose:'stand',mood:'happy'});
  const ch=P[i].c,spin=this.ph==='spin';
  /* the spot where letting go throws furthest: in front of the thrower, nearest to us */
  if(spin){const on=this.sp>=.25,hot=on&&factor(this.a,i)>.9;g.globalAlpha=on?1:.45;shp(ell(CXP,GY-22,30,17,16),hot?'rgba(6,214,160,.6)':null,4,true,'#2f9e44');if(on)txt('◀ Let go here',CXP+150,GY-22,20,'#2f9e44','center',4);g.globalAlpha=1}
  if(this.ph!=='out'){const front=Math.sin(this.a)>0,cx=CXP+60*Math.cos(this.a),cy=GY-40+18*Math.sin(this.a),dir=Math.cos(this.a)>0?1:-1;
   if(spin&&!front){ln(CXP,GY-50,cx,cy,2.5,'#555');chicken(cx,cy,this.a)}
   drawChar(ch,CXP,GY,{pose:spin?(this.sp>.3?'pull':'stand'):this.ph==='fly'&&!this.booth?'cheer':'stand',mood:this.sp>.95?'scared':spin?'grit':this.booth?'sad':'happy',dir:spin?dir:1});
   if(spin&&front){ln(CXP,GY-50,cx,cy,2.5,'#555');chicken(cx,cy,this.a)}}
  else{const f=this.f;g.save();g.translate(f.x,f.y-40);g.rotate(this.pt*12);drawChar(ch,0,40,{pose:'jump',mood:'scared',s:.9});g.restore()}
  if(this.ph==='fly'||this.ph==='show'&&this.f&&this.f.x1!=null){const f=this.f,u=Math.min(1,this.pt/1.2)*(this.ph==='fly'?1:0)+(this.ph==='show'?1:0);
   const x=lerp(f.x0,f.x1,u),y=lerp(f.y0,f.y1,u)-Math.sin(u*Math.PI)*(this.booth?60:160+this.m*2);chicken(x,y,u*12)}
  if(spin){const x=280,y=150,w=260;shp(rr(x,y,w,22,8),'#fff',3);shp(rr(x+w*(1/OVER),y,w*(1-1/OVER),22,0),'#ff4d4d',0);shp(rr(x+w*.85/OVER,y,w*.15/OVER,22,0),'#06d6a0',0);
   shp(rr(x+2,y+3,Math.max(4,(w-4)*Math.min(1,this.sp/OVER)),16,6),POP.teams[i].col,2);txt('Spin',x-34,y+12,20);
   txt(this.sp<.25?'Tap left, right, left, right!':'Let go when the chicken is in the green ring!',W/2+80,y+46,22,'#1b4332')}
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(j=>{for(let k=0;k<2;k++){const x=j?W-130+k*60:12+k*60,r=this.log[j][k];shp(rr(x,98,54,32,6),j===i&&k===this.log[j].length?'#fff3b0':'#fff',2.5);if(r!==undefined)txt(r==='X'?'X':`${r}m`,x+27,115,18,r==='X'?'#e63946':'#111')}});
  txt(`${P[i].c.name}'s throw`,W/2,72,26)}
});
})();
