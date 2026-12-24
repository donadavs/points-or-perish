/* Batch C5: Gorge Fling. Lock the angle, hold to pull back, let go to fling yourself across. Land in the rings. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,cloud}=POP;
const SX=170,SY=330,TOPY=360,GAP=[205,640],FALLS=880,CX=760,GR=600,TURNS=4,RINGS=[[24,3],[58,2],[96,1]];
const tri=u=>{u=((u%1)+1)%1;return u<.5?u*2:2-u*2};
const vel=p=>400+p*480,angOf=m=>(15+m*60)*Math.PI/180;
function fly(a,p,wind,f){let x=SX,y=SY,vx=Math.cos(a)*vel(p),vy=-Math.sin(a)*vel(p),dt=1/60;
 for(let k=0;k<600;k++){x+=vx*dt;vx+=wind*dt;vy+=GR*dt;y+=vy*dt;if(f&&f(x,y,k))return{x,y};if(vy>0&&y>=TOPY&&(x>GAP[1]||x<GAP[0]))return{x,y}}return{x,y}}
const ringPts=x=>{const d=Math.abs(x-CX);for(const[r,p]of RINGS)if(d<r)return p;return 0};
function bg(top){const gr=g.createLinearGradient(0,top,0,H);gr.addColorStop(0,'#7ec8e3');gr.addColorStop(1,'#d7f0ff');g.fillStyle=gr;g.fillRect(0,top,W,H);
 cloud(300,top+60,.8);cloud(620,top+90,.6);
 shp([[150,TOPY],[300,top+130],[420,TOPY]],'#9aa7b8',2);shp([[380,TOPY],[520,top+150],[660,TOPY]],'#aab5c4',2);
 shp([[GAP[0],TOPY],[GAP[1],TOPY],[GAP[1]-10,H+10],[GAP[0]+10,H+10]],'#3b2f4a',2);
 for(let k=0;k<5;k++)ln(GAP[0]+30+k*80,H,GAP[0]+60+k*80,TOPY+60+(k%2)*40,2,'#2a2136');
 shp([[-10,TOPY],[GAP[0],TOPY],[GAP[0]+12,H+10],[-10,H+10]],'#a0785a',3);shp([[GAP[1],TOPY],[FALLS,TOPY],[FALLS,H+10],[GAP[1]-12,H+10]],'#a0785a',3);
 shp(rr(-10,TOPY-8,GAP[0]+10,12,4),'#6abf4b',2.5);shp(rr(GAP[1],TOPY-8,FALLS-GAP[1],12,4),'#6abf4b',2.5);
 for(let k=RINGS.length-1;k>=0;k--){const[r]=RINGS[k];shp(ell(CX,TOPY-2,r,10,20),['#ff4d4d','#fff','#ff4d4d'][k],2.5)}
 txt('3',CX,TOPY-2,16);
 const wg=g.createLinearGradient(FALLS,0,W,0);wg.addColorStop(0,'#5ab0e6');wg.addColorStop(1,'#a6dcff');g.fillStyle=wg;g.fillRect(FALLS,top,W-FALLS,H);
 for(let k=0;k<6;k++){const y=top+((POP.T*260+k*90)%(H-top));ln(FALLS+10+k*8,y,FALLS+10+k*8,y+40,2,'#fff')}ln(FALLS,top,FALLS,H,3);
 txt('BOTTOMLESS GORGE',(GAP[0]+GAP[1])/2,TOPY+40,22,'#ddd')}
function sling(pull,ang){const bx=SX-Math.cos(ang)*pull*60,by=SY+Math.sin(ang)*pull*60-10;
 ln(SX-10,TOPY-4,SX-6,SY+10,8,'#7b4b2a');ln(SX-6,SY+10,SX-26,SY-40,6,'#7b4b2a');ln(SX-6,SY+10,SX+16,SY-40,6,'#7b4b2a');
 ln(SX-26,SY-40,bx,by,3,'#333');ln(SX+16,SY-40,bx,by,3,'#333');return[bx,by]}

POP.event({
 id:'slingshot_gorge',turns:true,name:'Gorge Fling',where:'Bottomless Gorge',moves:0,act:'PULL',
 help:['W or Space: tap to set the angle, hold to pull, let go to fling','↑: tap to set the angle, hold to pull, let go to fling'],
 touch:'Tap: set the angle. Hold: pull. Let go: fling!',
 blurb:'A giant slingshot on one side of a bottomless gorge, a bullseye on the other. Tap to set the angle, hold to pull back, let go in the green to fly. The wind pushes you a bit. Too short and down you go, too far and you hit the waterfall. Most ring points wins!',
 arena(){bg(0);sling(0,.8)},

 init(){this.t=0;this.turn=0;this.sc=[0,0];this.log=[[],[]];this.newTurn()},
 newTurn(){this.who=this.turn%2;POP.turn&&POP.turn(this.who,{label:`Shot ${Math.floor(this.turn/2)+1} of ${TURNS/2}`});this.ph='angle';this.pt=0;this.mt=Math.random();this.ang=null;this.pw=0;this.held=false;this.auto=false;this.need=true;this.f=null;this.plan=null;
  this.wind=POP.rnd(-1,1)*(15+this.turn*14)},

 ai(i){if(i!==this.who||this.pt<.6)return{};const sk=SK();
  if(!this.plan){const ae=lerp(15,3,sk),pe=lerp(.2,.04,sk),lead=this.sc[i]-this.sc[1-i];
   const a=angOf(.5),w=this.wind*POP.sb(i,'foc',-.15)*sk;let best=.5,bd=1e9;for(let p=0;p<=1;p+=.005){const d=Math.abs(fly(a,p,w).x-CX);if(d<bd){bd=d;best=p}}
   const band=lead>=3?.85:1;this.plan={a:(45+POP.rnd(-ae,ae)-15)/60,p:POP.clamp(best+POP.rnd(-pe,pe)*(2-band),0,1)}}
  if(this.ph==='angle')return Math.abs(tri(this.mt)-this.plan.a)<.02?{tu:1,u:true}:{};
  if(this.ph==='pull'){if(this.need)return{};return this.held&&this.pw>=this.plan.p?{}:{u:true,tu:this.held?0:1}}
  return{}},

 update(dt){this.t+=dt;this.pt+=dt;const i=this.who,I=[inp(this,0,dt),inp(this,1,dt)][i];
  /* Focus: slower angle and power meters, and the wind pushes a focused flyer around less */
  if(this.ph==='angle'){this.mt+=dt*.55*POP.sb(i,'foc',-.09);if((I.tu&&this.pt>.4)||this.pt>6){this.ang=angOf(tri(this.mt));this.ph='pull';this.pt=0;this.need=!!I.u;this.band=this.aim(this.ang);sfx('click')}}
  else if(this.ph==='pull'){if(this.need){if(!I.u)this.need=false;if(this.pt>3)this.need=false}
   else if(!this.held){if(I.u||this.pt>4){this.held=true;this.auto=!I.u;this.ht=0;sfx('tick')}}
   else{this.ht+=dt;this.pw=1-Math.abs(1-(this.ht/(1.4*POP.sb(i,'foc',.1)))%2);
    if((!I.u&&!this.auto)||this.ht>5||(this.auto&&this.ht>.9)){this.ph='fly';this.pt=0;sfx('jump');const a=this.ang;
     this.f={x:SX,y:SY,vx:Math.cos(a)*vel(this.pw),vy:-Math.sin(a)*vel(this.pw),state:'air',rot:0}}}}
  else if(this.ph==='fly'){const f=this.f;
   if(f.state==='air'){f.x+=f.vx*dt;f.vx+=this.wind*POP.sb(i,'foc',-.15)*dt;f.vy+=GR*dt;f.y+=f.vy*dt;f.rot+=dt*8;
    if(f.x>FALLS-10){f.state='falls';f.x=FALLS-10;sfx('splash');POP.die(i,'splash',FALLS-50,Math.min(H-20,f.y+40),{word:'SPLOOSH!',s:.8});this.pts=0;this.pt=0}
    else if(f.vy>0&&f.y>=TOPY&&f.x>GAP[1]){f.y=TOPY;f.state='land';this.pts=ringPts(f.x);sfx(this.pts?'win':'thud');POP.pop(this.pts?`+${this.pts}`:'MISS',f.x,TOPY-120,this.pts?POP.teams[i].col:'#555');this.pt=0}
    else if(f.y>TOPY+5&&f.x<GAP[1]&&f.x>GAP[0]-10){f.state='drop';this.pts=0;this.pt=0;POP.die(i,'fall',f.x,f.y+30,{word:'NOOO!',s:.8})}}
   else if(f.state==='drop'){f.vy+=GR*dt;f.y+=f.vy*dt;f.x+=f.vx*dt*.3;}
   else if(f.state==='falls'){f.y+=200*dt}
   if(f.state!=='air'&&this.pt>1.4){this.sc[i]+=this.pts;this.log[i].push(f.state==='land'?this.pts:'X');
    do{this.turn++}while(this.turn<TURNS&&POP.P[this.turn%2].c.dead);if(this.turn>=TURNS)return this.finish();this.newTurn()}}},
 /* which pulls land on the rings from this angle with no wind: the green part of the PULL bar */
 aim(a){let lo=null,hi=null,best=null,bd=1e9;for(let p=0;p<=1;p+=.02){const x=fly(a,p,0).x,d=Math.abs(x-CX);if(d<96){if(lo===null)lo=p;hi=p}if(d<bd){bd=d;best=p}}return lo===null?null:{lo,hi,best}},
 finish(){if(this.done)return;this.done=true;const d=POP.P.map(p=>p.c.dead);
  if(d[0]!==d[1])this.result={winner:d[0]?1:0};else{const[a,b]=this.sc;this.result={winner:a===b?-1:a>b?0:1}}},

 draw(){const P=POP.P,i=this.who,T=POP.T;bg(44);
  const ang=this.ang??angOf(tri(this.mt)),pull=this.ph==='pull'&&this.held?this.pw:0;
  const[bx,by]=sling(pull,ang);
  [0,1].forEach(j=>{if(j===i&&this.ph!=='angle'&&this.ph!=='pull')return;const c=P[j].c;if(c.dead)return;
   if(j===i)drawChar(c,bx,by+10,{pose:'stand',mood:pull>.7?'scared':'grit',s:.8});else drawChar(c,60,TOPY-6,{pose:'stand',mood:'happy',s:.75})});
  if(this.ph==='angle'||this.ph==='pull'){for(let k=1;k<6;k++){const r=k*22;shp(ell(SX+Math.cos(ang)*r*1.4,SY-30-Math.sin(ang)*r*1.4,3,3,6),'#fff',1.5)}}
  if(this.ph==='pull'&&this.held){shp(rr(40,170,20,140,6),'#fff',3);shp(rr(43,307-134*this.pw,14,Math.max(4,134*this.pw),4),POP.teams[i].col,0);txt('PULL',50,322,18,'#111');
   const b=this.band;if(b){const y=p=>307-134*p;shp(rr(36,y(b.hi)-3,28,y(b.lo)-y(b.hi)+6,5),null,4,true,'#2f9e44');ln(36,y(b.best),64,y(b.best),3,'#ffd23f');txt('RINGS',92,y(b.best),16,'#2f9e44','center',4)}}
  const f=this.f;if(f&&this.ph==='fly'){const c=P[i].c;
   if(f.state==='air'){g.save();g.translate(f.x,f.y);g.rotate(f.rot);drawChar(c,0,30,{pose:'jump',mood:'surprised',s:.8});g.restore()}
   else if(f.state==='land')drawChar(c,f.x,TOPY,{pose:this.pts?'cheer':'stand',mood:this.pts?'happy':'sad',s:.85});
   else if(f.state==='drop'&&f.y<H+40)drawChar(c,f.x,f.y+30,{pose:'jump',mood:'scared',s:.8});
   else if(f.state==='falls'){drawChar(c,f.x,Math.min(H+60,f.y+40),{pose:'splat',s:.8})}}
  const wx=W/2,wy=150,wl=this.wind*.9;shp(rr(wx-80,wy-18,160,36,10),'#fffdf5',2.5);txt('WIND',wx-48,wy,18);ln(wx+10,wy,wx+10+wl*.6,wy,4,'#2f80ed');
  if(Math.abs(wl)>4)shp([[wx+10+wl*.6,wy-8],[wx+10+wl*.6+Math.sign(wl)*12,wy],[wx+10+wl*.6,wy+8]],'#2f80ed',2);
  badge(0,12,56);badge(1,W-12,56,'right');
  [0,1].forEach(j=>{for(let k=0;k<2;k++){const x=j?W-104+k*46:12+k*46,r=this.log[j][k];shp(rr(x,98,40,32,6),j===i&&k===this.log[j].length?'#fff3b0':'#fff',2.5);if(r!==undefined)txt(String(r),x+20,115,22,r==='X'?'#e63946':'#111')}
   txt(`${this.sc[j]}`,j?W-130:124,115,30,POP.teams[j].col,'center',4)});
  txt(this.ph==='angle'?'Tap to set the angle':this.ph==='pull'?(this.held?'Let go to fling!':'Hold to pull back'):`${P[i].c.name} flies!`,W/2,72,26)}
});
})();
