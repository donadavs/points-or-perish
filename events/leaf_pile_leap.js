/* Fall special: Leaf Pile Leap. Each player leaps from a treehouse into a pile of autumn leaves.
   A power meter swings up and down: tap JUMP to leap. Land near the middle of the pile for up to 100 points.
   Miss the pile and you land with a SPLAT. Three leaps each, piles get smaller and further. Most points wins. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,sfx,badge,bar,SK,lerp}=POP;
const GY=[262,470],TX=90,ROUNDS=3,AIR=1;
const LC=['#e85d04','#f48c06','#dc2f02','#ffba08','#9d0208'];
const xOf=p=>200+p*700;                          // landing x for power 0..1
function band(y0,y1){const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#ffd6a5');gr.addColorStop(1,'#fff1d6');g.fillStyle=gr;g.fillRect(0,y0,W,y1-y0)}
function ground(y,seed){shp([[-10,y],[W+10,y],[W+10,y+40],[-10,y+40]],'#a5754a',3);for(let k=0;k<14;k++){const x=(k*71+seed*37)%W;g.fillStyle=LC[k%5];g.beginPath();g.ellipse(x,y+8+(k*13)%20,6,3,k,0,7);g.fill()}
 for(const x of [420,760]){shp(rr(x-8,y-90,16,90,3),'#6b4226',3);for(let k=0;k<5;k++)shp(ell(x+Math.cos(k*1.3)*34,y-104+Math.sin(k*2)*18,28,22,12),LC[(k+seed)%5],2.5)}}
function house(y){shp(rr(TX-60,y-100,16,100,2),'#6b4226',3);shp(rr(TX+30,y-100,16,100,2),'#6b4226',3);shp(rr(TX-70,y-110,130,14,3),'#bc6c25',3);shp(rr(TX-60,y-150,110,40,3),'#dda15e',3);shp([[TX-70,y-150],[TX-5,y-178],[TX+60,y-150]],'#9d0208',3)}
function pile(x,w,y){for(let k=0;k<9;k++){const px=x-w/2+((k+.5)/9)*w,ph=28*(1-Math.abs(k-4)/5);shp(ell(px,y-ph*.6,w/8+6,ph*.8+8,10),LC[k%5],2)}}
function leaves(){const T=POP.T;for(let k=0;k<22;k++){const x=((k*97+Math.sin(T*.8+k)*30+T*25)%W+W)%W,y=44+((k*67+T*50)%(H-44));g.fillStyle=LC[k%5];g.beginPath();g.ellipse(x,y,6,3,T*2+k,0,7);g.fill()}}
POP.event({
 id:'leaf_pile_leap',turns:true,name:'Leaf Pile Leap',where:'Maple Hill Treehouse',moves:0,act:'JUMP',
 help:['Jump: W or Space when the meter is right','Jump: ↑ when the meter is right'],
 touch:'Tap JUMP when the meter is in the green',
 blurb:'Autumn leaves everywhere! Leap from the treehouse into the leaf pile. Tap JUMP when the swinging power meter lines up with the pile. Land in the middle for big points, miss the pile and SPLAT. Three leaps each!',
 arena(){band(0,H);ground(440,0);house(440);pile(620,200,440)},
 init(){this.t=0;this.R=[0,1].map(()=>({r:0,ph:Math.random()*6,state:'aim',at:0,p:0,sc:0,out:false,last:null,pile:null}));this.R.forEach(R=>this.newPile(R));this.end=null;this.win=-1;this.A=[{},{}];this.who=0;this.go()},
 go(){const R=this.R[this.who];POP.turn&&POP.turn(this.who,{label:`Leap ${R.r+1} of ${ROUNDS}`})},
 pass(){const o=1-this.who,R=this.R[o];if(!(R.out||R.state==='done')){this.who=o;this.go()}else if(!(this.R[this.who].out||this.R[this.who].state==='done'))this.go()},
 newPile(R){const w=Math.max(130,230-R.r*40),c=POP.rnd(.35+R.r*.12,.6+R.r*.12);R.pile={x:xOf(c),w}},
 meter(R){return(1-Math.cos(R.ph))/2},
 ai(i){const R=this.R[i],a=this.A[i];if(R.out||R.state!=='aim'||i!==this.who)return{};
  const key=R.r;if(a.k!==key){a.k=key;const sd=lerp(.11,.025,SK());a.tgt=(R.pile.x-200)/700+(Math.random()+Math.random()+Math.random()-1.5)*sd*1.5;a.wait=POP.rnd(.6,1.8)}
  const v=this.meter(R),pv=a.pv;a.pv=v;if(R.at<a.wait||pv==null)return{};const t=POP.clamp(a.tgt,.01,.99);
  return (pv-t)*(v-t)<=0?{tu:1}:{}},
 speed(R){return 1.6+R.r*.55},
 update(dt){this.t+=dt;if(this.end!==null){this.end+=dt;if(this.end>1.8){this.done=true;this.result={winner:this.win}}return}
  for(let i=0;i<2;i++){const R=this.R[i];const ip=inp(this,i,dt);if(R.out||R.state==='done'||i!==this.who)continue;R.at+=dt;
   if(R.state==='aim'){if(ip.tu&&R.at>.4){R.p=this.meter(R);R.state='fly';R.at=0;sfx('jump')}else R.ph+=this.speed(R)*POP.sb(i,'foc',-.18)*Math.PI*dt;/* Focus: the meter swings slower for you */
    if(R.state==='aim'&&R.at>8){R.p=this.meter(R);R.state='fly';R.at=0;sfx('jump')}}
   else if(R.state==='fly'&&R.at>=AIR){const x=xOf(R.p),d=Math.abs(x-R.pile.x)/(R.pile.w/2*POP.sb(i,'foc',.08));
    if(d>1){R.out=true;R.state='done';R.last={x,pts:0};POP.die(i,'squash',x,GY[i],{s:.75,word:'SPLAT!'});POP.shake(.3);this.pass()}
    else{const pts=Math.round(100-70*d);R.sc+=pts;R.last={x,pts};sfx('crumble',{dur:.4})||sfx('poof');POP.pop(`+${pts}`,x,GY[i]-90,pts>85?'#06d6a0':'#ffb703');R.state='land';R.at=0}}
   else if(R.state==='land'&&R.at>1){R.r++;if(R.r>=ROUNDS)R.state='done';else{R.state='aim';R.at=0;this.newPile(R)}this.pass()}}
  const R=this.R,over=r=>r.out||r.state==='done';
  if((over(R[0])&&over(R[1]))||(R[0].out!==R[1].out&&(R[0].out||R[1].out))||this.t>100){
   if(R[0].out&&!R[1].out)this.win=1;else if(R[1].out&&!R[0].out)this.win=0;else{const d=R[0].sc-R[1].sc;this.win=d>0?0:d<0?1:-1}this.end=0;sfx(this.win<0?'thud':'win')}},
 draw(){const P=POP.P,T=POP.T;
  for(let i=0;i<2;i++){const R=this.R[i],y0=i?44+(H-44)/2:44,y1=y0+(H-44)/2,gy=GY[i];
   g.save();g.beginPath();g.rect(0,y0,W,y1-y0);g.clip();band(y0,y1);ground(gy,i*3);house(gy);if(R.pile&&!(R.state==='done'&&!R.out))pile(R.pile.x,R.pile.w,gy);
   const won=this.end!==null&&this.win===i,c=P[i].c;
   if(R.state==='aim'){drawChar(c,TX,gy-110,{s:.7,pose:'stand',mood:'grit'});
    const mx=TX+110,v=this.meter(R);shp(rr(mx,y0+30,26,140,8),'#fff',3);
    const lo=Math.max(0,(R.pile.x-R.pile.w/2-200)/700),hi=Math.min(1,(R.pile.x+R.pile.w/2-200)/700);shp(rr(mx+2,y0+170-hi*140,22,(hi-lo)*140,4),'#80ed99',0);
    ln(mx-6,y0+170-v*140,mx+32,y0+170-v*140,4,'#e63946')}
   else if(R.state==='fly'){const p=Math.min(1,R.at/AIR),x=TX+(xOf(R.p)-TX)*p,y=gy-110+110*p-Math.sin(p*Math.PI)*100;drawChar(c,x,y,{s:.7,pose:'jump',mood:'surprised'})}
   else if(!R.out){const x=R.last?R.last.x:TX;drawChar(c,x,gy+(R.state==='land'?8:0),{s:.7,pose:won||R.state==='land'?'cheer':'stand',mood:'happy'});if(R.state==='land')pile(R.pile.x,R.pile.w*.8,gy+6)}
   for(let k=0;k<ROUNDS;k++)shp(ell(W-200+k*26,y0+24,9,9,10),k<R.r+(R.state==='land'||R.out?1:0)?'#e85d04':'#fff',2);
   txt(`${R.sc} pts`,W-70,y0+24,24,POP.teams[i].col,'center',4);
   g.restore()}
  ln(0,44+(H-44)/2,W,44+(H-44)/2,4,'#111');leaves();
  badge(0,12,56);badge(1,12,44+(H-44)/2+12);
  if(this.end!==null)txt(this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,H/2+4,40,'#ffd23f','center',6)}
});
})();
