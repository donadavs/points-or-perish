/* Judged event: Splat Portrait. Steer a bobbing paintbrush and splat paint onto your canvas.
   The judges score a random criterion: inside the lines, messiness, colorfulness or boldness.
   Splat too fast and the paint bucket on your easel tips over onto you. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,clamp=POP.clamp,DUR=24,XS=[240,720],CW=300,CH=200,CY=150,CELL=25,NX=12,NY=8,PAINT=16,R=24,COLS=['#f25f5c','#ffd23f','#06d6a0','#2f80ed','#c77dff','#fb8500'];
/* --- shared judging panel (copied into each judged event: sculpture_showdown, splat_portrait, juggle_jamboree) ---
   Clipboard and the guest judge (POP.cameo(), a viewer-designed object, if there is one) each hold up a score from 1 to 10.
   The criterion is picked at random when the match starts and shown the whole time, so players know what to aim for. */
const QUIRK=['for having lovely arms','because it reminds me of soup','for confidence','because I like the color blue today','for the vibes','because it made me laugh','for being very brave','because I sneezed and it seemed nice'];
function judgeSetup(ev,stats,crit){const P=POP.P,ref=Math.max(stats[0],stats[1],crit.ref||1),clamp=POP.clamp;
 const base=stats.map(s=>clamp(Math.round(2+8*Math.max(0,s)/ref),1,10));
 ev.cards=[0,1].map(i=>P[i].c.dead?[0,0]:[base[i],clamp(base[i]+Math.round(POP.rnd(-1.3,1.3)),1,10)]);
 const live=[0,1].filter(i=>!P[i].c.dead);ev.bonus=-1;if(live.length===2&&Math.random()<.45){ev.bonus=live[Math.floor(Math.random()*2)];ev.cards[ev.bonus][1]=Math.min(10,ev.cards[ev.bonus][1]+1);ev.quirk=QUIRK[Math.floor(Math.random()*QUIRK.length)]}
 ev.tot=ev.cards.map(c=>c[0]+c[1]);ev.jt=0;ev.judge=POP.cameo?POP.cameo():null;
 ev.jwin=live.length===1?live[0]:live.length?(ev.tot[0]>ev.tot[1]?0:ev.tot[1]>ev.tot[0]?1:-1):-1;
 if(live.length===2&&ev.jwin<0&&Math.abs(stats[0]-stats[1])>1e-6){ev.jwin=stats[0]>stats[1]?0:1;ev.tb=1}}
function judgeUpdate(ev,dt){ev.jt+=dt;if(ev.jt>.9&&!ev.js1){ev.js1=1;POP.sfx('pop')}if(ev.jt>1.8&&!ev.js2){ev.js2=1;POP.sfx('pop')}
 if(ev.jt>3&&!ev.js3){ev.js3=1;POP.sfx(ev.jwin>=0?'applause':'aww')}if(ev.jt>5.2&&!ev.done){ev.done=true;ev.result={winner:ev.jwin}}}
function judgeDraw(ev,crit,xs,cy0=150){const {shp,rr,txt,ell,drawChar}=POP,P=POP.P,t=ev.jt;
 shp(rr(250,52,460,44,14),'#fffdf5',3);txt('The judges are scoring: '+crit.name,480,75,22,'#111');
 POP.host(70,250,.6,t<1.2);txt('Clipboard',70,300,16,'#111');
 if(ev.judge){drawChar(ev.judge,890,280,{s:.75,dead:false,talk:t>1.6&&t<2.6,pose:t>3?'cheer':'stand'});txt(ev.judge.name,890,302,16,'#111')}
 [0,1].forEach(i=>{const x=xs[i];[0,1].forEach(k=>{if(t<.9+.9*k)return;const cx=x-38+k*76,cy=cy0;shp(rr(cx-30,cy-26,60,52,6),'#fff',3);ln0(cx,cy+26,cx,cy+60);
   txt(String(ev.cards[i][k]),cx,cy+2,36,ev.cards[i][k]>=7?'#2b9348':ev.cards[i][k]<=3?'#d62828':'#111')});
  if(t>3){shp(rr(x-60,cy0+74,120,36,12),POP.teams[i].col,3);txt('Total '+ev.tot[i],x,cy0+93,22,'#fff','center',3)}});
 if(t>3.4&&ev.bonus>=0)txt((ev.judge?ev.judge.name:'Clipboard')+': +1 to '+P[ev.bonus].c.name+' '+ev.quirk+'!',480,118,18,'#555');
 if(t>3.6){g.font='36px '+POP.FONT;const ww=g.measureText(ev.jwin<0?'A TIE!':P[ev.jwin].c.name+' wins by a hair!').width;shp(rr(480-ww/2-24,256,ww+48,50,16),'#2b2540',3)}
 if(t>3.6)txt(ev.jwin<0?'A TIE!':P[ev.jwin].c.name+(ev.tb?' wins by a hair!':' wins!'),480,280,ev.tb?32:40,'#ffd23f','center',6)}
const ln0=(a,b,c,d)=>POP.ln(a,b,c,d,4,'#8d6e63');

const SHAPES={
 heart:Array.from({length:24},(_,k)=>{const a=k/24*Math.PI*2,x=16*Math.pow(Math.sin(a),3),y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));return[x/17,y/17+.05]}),
 star:Array.from({length:10},(_,k)=>{const a=-Math.PI/2+k*Math.PI/5,r=k%2?.42:.95;return[Math.cos(a)*r*1.05,Math.sin(a)*r+.08]}),
 circle:Array.from({length:20},(_,k)=>{const a=k/20*Math.PI*2;return[Math.cos(a)*.62,Math.sin(a)*.85]}),
 house:[[-.6,.9],[-.6,-.05],[0,-.85],[.6,-.05],[.6,.9]],
 fish:[[-.85,0],[-.35,-.6],[.35,-.55],[.7,-.1],[.95,-.6],[.95,.6],[.7,.1],[.35,.55],[-.35,.6]]};
const SNAME={heart:'a heart',star:'a star',circle:'a ball',house:'a house',fish:'a fish'};
const CRITS=[{id:'inside',name:'INSIDE THE LINES',tip:'Paint inside the shape!'},{id:'mess',name:'MESSINESS',ref:30,tip:'Messier is better! Paint OUTSIDE the lines!'},
 {id:'col',name:'COLORFULNESS',ref:5,tip:'Fill the shape with lots of colors!'},{id:'bold',name:'BOLDNESS',ref:55,tip:'Cover as much canvas as you can!'}];
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
POP.event({
 id:'splat_portrait',name:'Splat Portrait',where:'The Paint Studio',moves:1,act:'SPLAT',
 help:['Move the brush: A and D, splat: W or Space','Move the brush: ← and →, splat: ↑'],
 blurb:'Paint a masterpiece! Steer your bouncing brush and splat paint on the canvas. The judges will tell you what they like. Careful: splat too fast and the paint bucket tips over. Onto you.',
 arena(){studio()},
 init(){this.t=0;this.ph='make';this.crit=CRITS[Math.floor(Math.random()*CRITS.length)];const ks=Object.keys(SHAPES);this.shape=ks[Math.floor(Math.random()*ks.length)];
  const P=SHAPES[this.shape];this.mask=[];for(let j=0;j<NY;j++)for(let k=0;k<NX;k++){const u=((k+.5)/NX-.5)*2,v=((j+.5)/NY-.5)*2;this.mask.push(inPoly(P,u,v))}
  this.nIn=this.mask.filter(Boolean).length;this.crit.ref=this.crit.id==='inside'?Math.round(this.nIn*.8):this.crit.ref;
  this.R=[0,1].map(i=>({x:rnd(-80,80),splats:[],cells:new Array(NX*NY).fill(null),left:PAINT,buck:0,tip:0,done:false,ai:{tk:null,rt:0}}))},
 brushY(i){return CY+CH/2+Math.sin(this.t*2.3*POP.sb(i,'foc',-.2)+i*1.7)*(CH/2-16)},/* Focus: your brush bobs slower */
 col(i){return COLS[Math.floor((this.t*.75+i*2.5))%COLS.length]},
 cellXY(k){return[-CW/2+(k%NX+.5)*CELL,CY+(Math.floor(k/NX)+.5)*CELL]},
 stats(r){let inn=0,out=0;const cs=new Set();r.cells.forEach((c,k)=>{if(!c)return;if(this.mask[k]){inn++;cs.add(c)}else out++});return{inn,out,cols:cs.size,all:inn+out}},
 ai(i,dt){const r=this.R[i];if(this.ph!=='make'||r.done||!r.left)return{};const A=r.ai,o=this.R[1-i],id=this.crit.id;
  if(A.tk==null||r.cells[A.tk]&&id!=='col'){const want=k=>!r.cells[k]&&(id==='mess'?!this.mask[k]:id==='bold'?true:this.mask[k]);const ks=[...Array(NX*NY).keys()].filter(want);
   A.tk=ks.length?ks[Math.floor(Math.random()*ks.length)]:Math.floor(Math.random()*NX*NY);A.err=rnd(-1,1)*lerp(28,4,SK())}
  const[tx,ty]=this.cellXY(A.tk),dx=tx+A.err-r.x,lead=this.stats(r).all-this.stats(o).all;const out={l:dx<-6,r:dx>6};
  A.rt-=dt;const safe=r.buck<lerp(.74,.5,SK())*(POP.band(-lead,.1));
  const sloppy=Math.random()<lerp(.9,0,SK())*dt;if(sloppy&&A.rt<=0){out.tu=1;A.rt=.08;return out}
  if(Math.abs(dx)<14&&Math.abs(ty-this.brushY(i))<16&&A.rt<=0&&(safe||Math.random()<lerp(.5,0,SK()))){out.tu=1;A.rt=lerp(.25,.5,SK())*rnd(.7,1.3)/POP.band(lead,.25);A.tk=null}return out},
 update(dt){this.t+=dt;if(this.ph==='judge'){judgeUpdate(this,dt);return}
  this.R.forEach((r,i)=>{if(r.done||POP.P[i].c.dead)return;r.buck=Math.max(0,r.buck-.55*POP.sb(i,'cun',.3)*dt);/* Cunning: paces the splats, so the bucket settles faster */const I=inp(this,i,dt);
   if(I.l)r.x-=260*dt;if(I.r)r.x+=260*dt;r.x=clamp(r.x,-CW/2+10,CW/2-10);
   if(I.tu&&r.left>0){const y=this.brushY(i),col=this.col(i);r.left--;r.buck+=.36;r.splats.push({x:r.x,y,col,s:Math.random()*99});sfx('squish');
    r.cells.forEach((c,k)=>{const[cx,cy]=this.cellXY(k);if(Math.hypot(cx-r.x,cy-y)<R)r.cells[k]=col});
    if(r.buck>=1){r.done=true;r.tip=1;POP.die(i,'goo',XS[i]+(i?170:-170),440,{word:'SPLOOSH!'})}else if(r.buck>.7)pop('WOBBLE!',XS[i]+(i?170:-170),300,'#fb8500');
    if(!r.left){r.done=true;pop('OUT OF PAINT',XS[i],CY-20,'#555')}}});
  if((this.t>=DUR||this.R.every((r,i)=>r.done||POP.P[i].c.dead))&&this.ph==='make'){this.ph='judge';sfx('drumroll',{dur:1.4});
   const st=this.R.map(r=>{const s=this.stats(r);return this.crit.id==='inside'?s.inn-.5*s.out:this.crit.id==='mess'?s.out+s.inn*.001:this.crit.id==='col'?s.cols+s.inn*.001:s.all});judgeSetup(this,st,this.crit)}},
 draw(){studio();const P=POP.P;
  this.R.forEach((r,i)=>{const cx=XS[i],x0=cx-CW/2,me=i?1:-1;
   ln(cx-90,CY+CH,cx-120,440,5,'#8d6e63');ln(cx+90,CY+CH,cx+120,440,5,'#8d6e63');shp(rr(x0-8,CY-8,CW+16,CH+16,4),'#c9a227',4);shp(rr(x0,CY,CW,CH,2),'#fffdf5',2);
   g.save();g.beginPath();g.rect(x0,CY,CW,CH);g.clip();
   r.splats.forEach(s=>{const pts=Array.from({length:12},(_,k)=>{const a=k/12*Math.PI*2,rr2=R*(.8+.35*Math.abs(Math.sin(s.s+k*1.7)));return[cx+s.x+Math.cos(a)*rr2,s.y+Math.sin(a)*rr2]});shp(pts,s.col,2)});g.restore();
   g.setLineDash([8,7]);shp(SHAPES[this.shape].map(([u,v])=>[cx+u*CW/2,CY+CH/2+v*CH/2]),null,3,true,'#555');g.setLineDash([]);
   // bucket on the easel's top
   const bx=cx+me*130,by=CY-34,wob=r.buck>.5?Math.sin(this.t*30)*r.buck*.25:0;if(!r.tip){g.save();g.translate(bx,by+20);g.rotate(wob);shp([[-16,-20],[16,-20],[12,10],[-12,10]],'#adb5bd',3);shp(ell(0,-20,16,5,10),this.col(i),2);g.restore()}
   POP.bar(cx-60,CY+CH+16,120,r.buck,r.buck>.7?'#d62828':'#ffd23f');txt('bucket wobble',cx,CY+CH+44,14,'#555');
   if(this.ph==='make'&&!r.done){const y=this.brushY(i),bx2=cx+r.x;g.save();g.translate(bx2,y);g.rotate(-.5);shp(rr(-4,-60,8,46,3),'#a47148',2);shp([[-8,-16],[8,-16],[4,4],[-4,4]],this.col(i),2);g.restore();
    shp(ell(bx2,y,5,5,8),null,2,true,'#111');txt(r.left+' splats left',cx,CY-22,16,'#555')}
   drawChar(P[i].c,cx+me*170,440,{dir:-me,pose:this.ph==='judge'&&this.jwin===i&&this.jt>3?'cheer':'stand',mood:r.buck>.7?'scared':'grit',talk:false})});
  badge(0,12,56);badge(1,W-12,56,'right');
  if(this.ph==='make'){shp(rr(330,52,300,56,14),'#fffdf5',3);txt('Paint '+SNAME[this.shape]+'! Judging: '+this.crit.name,W/2,70,18,'#111');txt(this.crit.tip,W/2,93,16,'#555');txt(`${Math.max(0,DUR-this.t).toFixed(0)}s`,W/2,128,26)}
  else judgeDraw(this,this.crit,XS,375)}
});
function studio(){g.fillStyle='#e8f1f2';g.fillRect(0,0,W,H);for(let k=0;k<6;k++)shp(ell(80+k*170,24+(k%2)*10,40,10,10),['#f25f5c','#ffd23f','#06d6a0','#2f80ed','#c77dff','#fb8500'][k],0);
 shp(rr(-10,430,W+20,130),'#d4a373',3);for(let k=0;k<18;k++)shp(ell((k*131)%W,460+(k*37)%70,9,4,8),['#f25f5c','#2f80ed','#06d6a0'][k%3],0);txt('STUDIO',W/2,410,22,'#888')}
})();
