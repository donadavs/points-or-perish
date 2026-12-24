/* Batch A9: Gone Fishing. Reel the instant your bobber really dips. Nibbles are fakes. Never reel a red-eyed monster. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp}=POP;
const TL=35,WL=320,CX=[150,810],BX=[350,610],BITE=.75,NIB=.5,MON=1/9;
function pond(){const gr=g.createLinearGradient(0,44,0,WL);gr.addColorStop(0,'#a5d8ff');gr.addColorStop(1,'#e7f5ff');g.fillStyle=gr;g.fillRect(0,44,W,H);
 POP.cloud(300,100,.7);POP.cloud(700,80,.9);POP.tree(60,WL,1.1,'#2b8a3e');POP.tree(900,WL,1.2,'#2f9e44');
 const wg=g.createLinearGradient(0,WL,0,H);wg.addColorStop(0,'#5c940d');wg.addColorStop(1,'#2b3d14');g.fillStyle=wg;g.fillRect(0,WL,W,H);ln(0,WL,W,WL,3);
 for(let k=0;k<6;k++)shp([[120+k*140,WL+60+(k%3)*40],[150+k*140,WL+56+(k%3)*40]],null,2,false,'#94d82d');
 for(const s of [0,1]){const x0=s?700:-10,x1=s?W+10:260;shp(rr(x0,WL-20,x1-x0,26,3),'#a47148',3);for(let x=x0+20;x<x1;x+=50)shp(rr(x,WL+6,14,110,2),'#7f5539',2.5)}
 shp(rr(390,60,180,40,8),'#fff',3);txt('MURKY POND',480,82,24,'#2b8a3e')}
const FISH=()=>{const r=Math.random();return r<.06?{w:10,n:'GOLDEN FISH',c:'#ffd43b'}:r<.16?{w:0,n:'old boot',c:'#6b4226'}:(()=>{const w=1+Math.floor(Math.random()*5);return{w,n:`${w} kg fish`,c:['#74c0fc','#63e6be','#ffa8a8','#b197fc','#ffc078'][w-1]}})()};
POP.event({
 id:'gone_fishing',name:'Gone Fishing',where:'Murky Pond',moves:0,act:'REEL',
 help:['Reel: tap W or Space','Reel: tap ↑'],
 blurb:'Tap the moment your bobber gets pulled under and a green ! pops up. A wiggling bobber is only a nibble, and tapping then snaps your line. And if you see red eyes, DO NOT reel. Heaviest catch wins.',
 arena(){pond()},
 init(){this.t=0;this.kg=[0,0];this.S=[0,1].map(()=>({st:'wait',id:0,tt:POP.rnd(1.2,3),k:0,msg:'',mt:0,catch:null}));this.end=null;this.win=-1;this.A=[{},{}];this.chomp=-1},
 ai(i,dt){const s=this.S[i],a=this.A[i];if(a.id!==s.id){a.id=s.id;a.at=null;
   const lead=this.kg[i]-this.kg[1-i],b=lead>4?1.2:lead<-4?.88:1;
   if(s.st==='bite')a.at=(lerp(.68,.25,SK())+POP.rnd(-.05,.12))*b;
   else if(s.st==='nib'&&Math.random()<lerp(.3,.03,SK())*POP.sb(i,'cun',-.6))a.at=POP.rnd(.15,.35);
   else if(s.st==='mon'&&Math.random()>lerp(.5,.95,SK()))a.at=lerp(.45,.25,SK())}
  if(a.at!==null&&s.k>=a.at){a.at=null;return{tu:1}}return{}},
 set(s,st,tt){s.st=st;s.k=0;s.tt=tt;s.id=(s.id||0)+1},
 update(dt){this.t+=dt;
  for(const s of this.S)if(s.mt>0)s.mt-=dt;
  if(this.end!==null){this.end+=dt;if(this.end>2){this.done=true;this.result={winner:this.win}}return}
  for(let i=0;i<2;i++){const s=this.S[i],tap=inp(this,i,dt).tu||0;s.k+=dt;
   if(s.st==='wait'){if(tap){s.msg='Nothing there!';s.mt=.8;this.set(s,'snap',1)}
    else if(s.k>=s.tt){const r=Math.random();if(r<.38)this.set(s,'nib',NIB);else if(Math.random()<MON)this.set(s,'mon',1.4);else this.set(s,'bite',BITE*POP.sb(i,'foc',.35));/* Focus: a steady angler gets longer to react to a real bite */if(s.st!=='nib')sfx('splash')}}
   else if(s.st==='nib'){if(tap){s.msg='SNAP! Just a nibble';s.mt=1.4;sfx('bonk');this.set(s,'snap',2)}else if(s.k>=s.tt)this.set(s,'wait',POP.rnd(.6,2.2))}
   else if(s.st==='bite'){if(tap){const f=FISH();this.kg[i]+=f.w;s.catch=f;s.msg=f.w?`+${f.w} kg!`:'An old boot...';s.mt=1.4;sfx(f.w?'win':'thud');this.set(s,'reel',.9)}
    else if(s.k>=s.tt){s.msg='It got away!';s.mt=1;this.set(s,'wait',POP.rnd(1,2.5))}}
   else if(s.st==='mon'){if(tap){this.chomp=i;this.set(s,'eaten',9);POP.die(i,'splash',CX[i],WL-20,{word:'CHOMP!'});POP.shake(.5)}
    else if(s.k>=s.tt){s.msg='Phew! It swam away.';s.mt=1.2;this.set(s,'wait',POP.rnd(.8,2))}}
   else if(s.st==='snap'||s.st==='reel'){if(s.k>=s.tt){s.catch=null;this.set(s,'wait',POP.rnd(1,2.6))}}}
  if(this.chomp>=0||this.t>=TL){this.win=this.chomp>=0?1-this.chomp:this.kg[0]>this.kg[1]?0:this.kg[1]>this.kg[0]?1:-1;this.end=0;sfx('win')}},
 draw(){const P=POP.P,T=POP.T;pond();
  for(let i=0;i<2;i++){const s=this.S[i],c=P[i].c,dir=i?-1:1,x=CX[i],bx=BX[i]+Math.sin(T*1.3+i)*6;
   const eaten=s.st==='eaten';
   if(!eaten)drawChar(c,x,WL-20,{dir,pose:this.end!==null&&this.win===i?'cheer':s.st==='reel'?'pull':'stand',mood:s.st==='mon'?'scared':s.st==='bite'?'surprised':s.st==='snap'?'angry':'happy'});
   const tipx=x+dir*120,tipy=WL-150;ln(x+dir*14,WL-60,tipx,tipy,4,'#6b4226');
   let by=WL+4;if(s.st==='nib')by+=Math.sin(s.k*40)*4+3;if(s.st==='bite'||s.st==='mon')by+=22;
   if(s.st==='reel'){const k=Math.min(1,s.k/.5);const fx=lerp(bx,tipx,k),fy=lerp(WL,tipy+30,k)-Math.sin(k*Math.PI)*60;ln(tipx,tipy,fx,fy,1.5);
    if(s.catch){const f=s.catch;if(f.w)shp(ell(fx,fy+16,22,12,12),f.c,2.5),shp([[fx-dir*20,fy+16],[fx-dir*34,fy+6],[fx-dir*34,fy+26]],f.c,2.5);else shp(rr(fx-12,fy,24,30,4),f.c,2.5)}}
   else if(s.st!=='snap'&&!eaten){ln(tipx,tipy,bx,by-10,1.5);
    if(s.st==='bite'||s.st==='mon'){for(let k=0;k<3;k++)shp(ell(bx,WL+4,14+k*10+(s.k*30)%10,4+k*2,12),null,1.5,true,'#d0ebff')}
    else{shp(ell(bx,by-6,9,9,10),'#fff',2);shp(ell(bx,by+2,9,6,10),'#e03131',2);
     /* Cunning: a sharp angler can tell a fake nibble */
     if(s.st==='nib'&&P[i].ctrl!=='cpu'&&POP.stat(i,'cun')>1){g.globalAlpha=(POP.stat(i,'cun')-1)/4;txt('just a nibble...',bx,by-30,15,'#555','center',3);g.globalAlpha=1}}
    if(s.st==='mon'){for(const e of [-14,14])shp(ell(bx+e,WL+26,6,4,8),'#ff0000',1.5);txt('NO!',bx,WL-44,34,'#e03131','center',6)}
    /* a real bite is the only time to reel: a big green mark */
    if(s.st==='bite'&&POP.me(i))txt('!',bx,WL-46,54,'#2f9e44','center',7)}
   else if(s.st==='snap')ln(tipx,tipy,tipx+dir*6,tipy+60+Math.sin(T*6)*8,1.5);
   if(eaten){const k=Math.min(1,s.k*2);shp(ell(bx,WL+20-k*40,70,50,16),'#364fc7',3);shp(ell(bx-24,WL-10-k*40,10,8,8),'#ff0000',2);shp(ell(bx+24,WL-10-k*40,10,8,8),'#ff0000',2);for(let j=-3;j<=3;j++)shp([[bx+j*14-6,WL+10-k*40],[bx+j*14,WL+28-k*40],[bx+j*14+6,WL+10-k*40]],'#fff',1.5)}
   if(s.mt>0&&s.msg)txt(s.msg,x+dir*30,WL-200,24,'#fff','center',4);
   txt(`${this.kg[i]} kg`,x,WL+60,32,'#fff','center',5)}
  badge(0,12,56);badge(1,W-12,56,'right');
  txt(`${Math.max(0,TL-this.t).toFixed(0)}s`,W/2,140,28,'#1864ab');
  if(this.end!==null)txt(this.chomp>=0?`${P[this.chomp].c.name.toUpperCase()} GOT CHOMPED!`:this.win<0?'TIE!':`${P[this.win].c.name.toUpperCase()} WINS!`,W/2,200,36,'#ffd23f','center',6)}
});
})();
