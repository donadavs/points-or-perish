/* Batch C7: Topple the Tower. Aim line sweeps up and down; tap to throw. Knock point blocks into the pit, leave the bombs alone. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,SK,lerp,cloud}=POP;
const PY=440,B=34,NC=5,NR=6,AR=7,BALLS=6,X0=[226,734-NC*B],HAND=[[80,PY-70],[880,PY-70]],VAL={blue:1,gold:3,bomb:-3};
const tri=u=>{u=((u%1)+1)%1;return u<.5?u*2:2-u*2};
const colX=(i,c)=>i?X0[1]+(NC-1-c)*B:X0[0]+c*B;      // column 0 is nearest the thrower
const rowY=r=>PY-(r+1)*B;
function bg(top){const gr=g.createLinearGradient(0,top,0,PY);gr.addColorStop(0,'#8ecae6');gr.addColorStop(1,'#e0f4ff');g.fillStyle=gr;g.fillRect(0,top,W,H);
 cloud(220,top+60,.8);cloud(760,top+80,.7);for(let x=0;x<W;x+=40)shp(rr(x,PY-70,30,70,4),'#d4a373',2);ln(0,PY-50,W,PY-50,3,'#a47148');
 shp([[-10,PY],[200,PY],[200,H+10],[-10,H+10]],'#7f5539',3);shp([[760,PY],[W+10,PY],[W+10,H+10],[760,H+10]],'#7f5539',3);
 shp([[200,PY],[760,PY],[760,H+10],[200,H+10]],'#1b1b2f',3);for(let k=0;k<6;k++)ln(220+k*90,H,250+k*90,PY+60,2,'#2c2c44');
 X0.forEach(x=>{shp(rr(x-8,PY,NC*B+16,16,3),'#9c6644',3);ln(x+20,PY+16,x+20,H,6,'#7f5539');ln(x+NC*B-20,PY+16,x+NC*B-20,H,6,'#7f5539')});
 txt('BLOCK YARD',W/2,top+24,22,'#5c3d2e')}
function block(x,y,t,s=1){if(t==='bomb'){shp(ell(x+B/2,y+B/2+2,B*.46*s,B*.46*s,12),'#222',2.5);ln(x+B/2,y+2,x+B/2+6,y-6,2,'#8d6e63');shp(ell(x+B/2+7,y-8,3,3,6),'#ff7b00',0);txt('!',x+B/2,y+B/2+3,18,'#ff4d4d');return}
 shp(rr(x+1,y+1,B-2,B-2,4),t==='gold'?'#ffd23f':'#4ea8de',2.5);if(t==='gold')txt('★',x+B/2,y+B/2+1,20,'#a67c00');else shp(rr(x+7,y+7,B-14,B-14,2),null,1.5,true,'#2b6cb0')}

POP.event({
 id:'tower_knockdown',turns:true,name:'Topple the Tower',where:'Block Yard',moves:0,act:'THROW',
 help:['W or Space: throw when the aim line is on your target','↑: throw when the aim line is on your target'],
 touch:'Tap THROW when the line is on your target',
 blurb:'Each of you has a block tower over a pit, and six balls. Tap to throw when the sweeping aim line is on a good row. Blue blocks score 1, gold stars 3. Hit a bomb and lose 3, and if you push a bomb off the back it bounces right back at you!',
 arena(){bg(0);[0,1].forEach(i=>{for(let c=0;c<NC;c++)for(let r=0;r<4;r++)block(colX(i,c),rowY(r),(c+r)%4?'blue':'gold')})},

 init(){this.t=0;this.tt=0;this.who=0;this.end=-1;this.fx=[];POP.turn&&POP.turn(0,{label:`${BALLS} balls`});
  this.C=[0,1].map(i=>{const G=[];for(let c=0;c<NC;c++){G.push([]);for(let r=0;r<NR;r++)G[c].push({type:'blue',y:0})}
   const put=(t,rows)=>{for(let n=0;n<50;n++){const c=Math.floor(Math.random()*NC),r=rows[Math.floor(Math.random()*rows.length)];if(G[c][r].type==='blue'){G[c][r].type=t;return}}};
   for(let k=0;k<4;k++)put('gold',[3,4,5]);for(let k=0;k<3;k++)put('bomb',[1,2,3,4]);
   return{G,mt:Math.random(),balls:BALLS,cd:1,sc:0,ball:null,fly:[],plan:null}})},

 rowEval(i,r){const G=this.C[i].G;let c=0;while(c<NC&&!G[c][r])c++;if(c>=NC)return null;
  const a=G[c][r];let v=VAL[a.type];if(a.type==='bomb')return v;let e=c+1;while(e<NC&&G[e][r])e++;
  if(e===NC&&e>c+1){const b=G[NC-1][r];v+=b.type==='bomb'?-20:VAL[b.type]}return v},

 ai(i,dt){const c=this.C[i],sk=SK();if(c.balls<=0||c.cd>0||c.dead||i!==this.who)return{};
  if(!c.plan){let best=0,bv=-1e9;for(let r=0;r<NR;r++){const v=this.rowEval(i,r);if(v!=null&&v+Math.random()*.6>bv){bv=v+Math.random()*.6;best=r}}
   const e=lerp(.45,.03,sk)*AR*.5;c.plan=POP.clamp((best+.5+POP.rnd(-e,e))/AR,0,.999)}
  if(Math.abs(tri(c.mt)-c.plan)<.012){c.plan=null;return{tu:1}}return{}},

 update(dt){this.t+=dt;this.tt+=dt;const T=this.tt;this.fx=this.fx.filter(f=>(f.t+=dt)<1);
  this.C.forEach((c,i)=>{const I=inp(this,i,dt),G=c.G;c.cd-=dt;if(i===this.who)c.mt+=dt*(.32+T*.006)*POP.sb(i,'foc',-.09);/* Focus: the aim line sweeps slower for you */
   if(I.tu&&c.balls>0&&c.cd<=0&&!c.dead&&this.end<0&&i===this.who){c.balls--;c.cd=.9;const a=tri(c.mt)*AR;c.ball={r:Math.floor(a),y:PY-a*B,x:HAND[i][0],hit:false};sfx('jump')}
   const b=c.ball;if(b){const d=i?-1:1;b.x+=d*950*dt;
    if(!b.hit&&b.r<NR){let k=0;while(k<NC&&!G[k][b.r])k++;
     if(k<NC&&(i?b.x<=colX(i,k)+B:b.x>=colX(i,k))){b.hit=true;this.hit(i,k,b.r);c.ball=null}}
    if(c.ball&&(b.x<-30||b.x>W+30))c.ball=null}
   for(let k=0;k<NC;k++)for(let r=0;r<NR;r++){const q=G[k][r];if(!q)continue;
    if(r>0&&!G[k][r-1]){q.y+=dt*10;if(q.y>=1){q.y=0;G[k][r-1]=q;G[k][r]=null}}else q.y=0}
   c.fly.forEach(f=>{f.t+=dt;f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.vx*.0003});
   if(c.fly.some(f=>f.boom&&f.t>.9&&!f.done)){const f=c.fly.find(f=>f.boom&&!f.done);f.done=true;c.dead=true;POP.die(i,'blast',HAND[i][0]+(i?20:-20),PY,{word:'BOOM!',dir:i?-1:1});POP.shake(.4);this.fx.push({x:HAND[i][0],y:PY-60,t:0})}
   c.fly=c.fly.filter(f=>f.t<2.5&&!(f.boom&&f.done))});
  const spent=c=>(c.balls<=0||c.dead)&&!c.ball&&c.cd<-.6&&!c.fly.some(f=>f.boom),cw=this.C[this.who];
  if(this.end<0&&this.who===0&&(spent(cw)||T>30)){if(T>30)cw.balls=0;if(cw.dead){this.end=.8}else{this.who=1;this.tt=0;POP.turn&&POP.turn(1,{label:`${BALLS} balls`})}}
  const idle=this.C.every(spent);
  if(this.end<0&&(idle||(this.who===1&&T>30)))this.end=.8;if(this.end>=0){this.end-=dt;if(this.end<=0)this.finish()}},
 hit(i,k,r){const c=this.C[i],G=c.G,q=G[k][r],d=i?-1:1,x=colX(i,k);
  if(q.type==='bomb'){G[k][r]=null;c.sc-=3;sfx('die');POP.shake(.3);POP.pop('KABOOM! -3',x+B/2,rowY(r)-30,'#ff4d4d');this.fx.push({x:x+B/2,y:rowY(r)+B/2,t:0});
   for(let a=k-1;a<=k+1;a++)for(let b=r-1;b<=r+1;b++)if(a>=0&&a<NC&&b>=0&&b<NR&&G[a][b]&&G[a][b].type!=='bomb'){const n=G[a][b];G[a][b]=null;c.fly.push({type:n.type,x:colX(i,a),y:rowY(b),vx:POP.rnd(-200,200),vy:-300,t:0,rot:0})}return}
  G[k][r]=null;c.sc+=VAL[q.type];sfx('bonk');POP.pop(`+${VAL[q.type]}`,x+B/2,rowY(r)-20,q.type==='gold'?'#ffd23f':POP.teams[i].col);
  c.fly.push({type:q.type,x,y:rowY(r),vx:d*POP.rnd(260,360),vy:-260,t:0,rot:0});
  let e=k+1;while(e<NC&&G[e][r])e++;if(e===k+1)return;            // blocks behind the hit one slide back a column
  if(e===NC){const n=G[NC-1][r];G[NC-1][r]=null;e=NC-1;const bx=colX(i,NC-1);
   if(n.type==='bomb'){c.fly.push({type:'bomb',x:bx,y:rowY(r),vx:d*120,vy:-200,t:0,rot:0,boom:true,back:true});POP.pop('UH OH...',bx,rowY(r)-40,'#ff4d4d')}
   else{c.sc+=VAL[n.type];c.fly.push({type:n.type,x:bx,y:rowY(r),vx:d*220,vy:-180,t:0,rot:0});POP.pop(`+${VAL[n.type]}`,bx+B/2,rowY(r)-46,POP.teams[i].col)}}
  for(let j=e;j>k+1;j--){G[j][r]=G[j-1][r];G[j-1][r]=null}},
 finish(){if(this.done)return;this.done=true;const d=this.C.map(c=>!!c.dead);
  if(d[0]!==d[1])this.result={winner:d[0]?1:0};else{const[a,b]=this.C.map(c=>c.sc);this.result={winner:a===b?-1:a>b?0:1}}},

 draw(){const P=POP.P,T=POP.T;bg(44);
  this.C.forEach((c,i)=>{const G=c.G;for(let k=0;k<NC;k++)for(let r=0;r<NR;r++){const q=G[k][r];if(q)block(colX(i,k),rowY(r)+q.y*B,q.type)}
   c.fly.forEach(f=>{let x=f.x,y=f.y;if(f.back){const u=Math.min(1,f.t/.9);x=lerp(f.x,HAND[i][0],u);y=lerp(f.y,PY-40,u)-Math.sin(u*Math.PI)*160}
    g.save();g.translate(x+B/2,y+B/2);g.rotate(f.rot*f.t*30);block(-B/2,-B/2,f.type);g.restore()});
   const ch=P[i].c,hx=HAND[i][0];drawChar(ch,hx+(i?20:-20),PY,{pose:ch.dead?'splat':c.ball||c.cd>.6?'pull':'stand',mood:c.fly.some(f=>f.back)?'scared':'grit',dir:i?-1:1});
   if(!c.dead&&c.balls>0&&this.end<0){const a=tri(c.mt)*AR,y=PY-a*B,ex=i?X0[1]-30:X0[0]+NC*B+30;g.setLineDash([8,8]);ln(HAND[i][0],y,ex,y,3,POP.teams[i].col);g.setLineDash([]);shp(ell(HAND[i][0],y,7,7,8),POP.teams[i].col,2)}
   if(c.ball)shp(ell(c.ball.x,c.ball.y,10,10,10),'#e63946',2.5);
   for(let k=0;k<c.balls;k++)shp(ell(i?W-20-k*16:20+k*16,PY+30,6,6,8),'#e63946',2)});
  this.fx.forEach(f=>{const r=20+f.t*110;g.globalAlpha=1-f.t;shp(ell(f.x,f.y,r,r*.8,14),'#ffb703',3);shp(ell(f.x,f.y,r*.5,r*.4,10),'#ff4d4d',0);g.globalAlpha=1});
  badge(0,12,56);badge(1,W-12,56,'right');
  this.C.forEach((c,i)=>txt(String(c.sc),i?W-60:60,112,40,POP.teams[i].col,'center',5))}
});
})();
