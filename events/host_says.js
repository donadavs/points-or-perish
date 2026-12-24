/* Batch B9: Clipboard Says. Obey only when the host says "Clipboard says". 3 strikes and the trapdoor opens. */
(function(){
const {g,W,H,shp,ell,rr,ln,txt,wrap,drawChar,inp,kill,sfx,badge,SK,lerp,pop}=POP;
const rnd=POP.rnd,DUR=40,MAXS=3,PX=[290,670],GY=452;
const PH={l:'go left',r:'go right',u:'jump',f:'freeze'};
const SNEAK=[['Clipboard SAYS... nothing. Jump!','u'],["Clipboard's cousin says go left",'l'],['Clip-bored says go right','r'],['Clipboard sighs. Jump!','u'],['Please go left. Thank you.','l'],['Clipboard says... wait. Go right!','r']];
const yard=()=>{POP.sky('#caf0f8','#ade8f4');shp(rr(-10,120,W+20,30),'#e9ecef',2);for(let x=10;x<W;x+=50)ln(x,120,x,150,2,'#adb5bd');
 shp(rr(-10,300,W+20,H),'#d4a373',3);for(let y=330;y<H;y+=40)ln(-10,y,W+10,y,1.5,'#bc8a5f');
 shp(rr(W/2-70,300,140,130,8),'#495057',3);shp(rr(W/2-90,292,180,16,4),'#6c757d',3);txt('THE DRILL YARD',W/2,370,18,'#fff')};
const pad=(x,open)=>{shp(rr(x-70,GY-2,140,22,4),'#6c757d',3);if(open){shp(rr(x-62,GY+2,124,60,2),'#111',0);ln(x-62,GY+2,x-74,GY+50,6,'#495057');ln(x+62,GY+2,x+74,GY+50,6,'#495057')}else ln(x,GY,x,GY+18,2,'#495057')};

POP.event({
 id:'host_says',name:'Clipboard Says',where:'The Drill Yard',moves:1,act:'JUMP',
 help:['Left: A. Right: D. Jump: W or Space','Left: ←. Right: →. Jump: ↑'],
 touch:'◀ step left, ▶ step right, tap JUMP',
 blurb:'Do what the host says, but ONLY when it starts with "Clipboard says". Go left, go right, jump, or freeze. Too slow, wrong move, or fooled? That is a strike. Three strikes and the trapdoor opens!',
 arena(){yard();POP.host(W/2,228,.9);PX.forEach(x=>pad(x,false))},
 init(){this.t=0;this.n=0;this.ph='gap';this.pt=0;this.cmd=null;
  this.R=[0,1].map(()=>({st:0,dead:false,res:null,act:null,at:0,mv:0,mvd:0,jy:0,jv:0,fall:0,ai:{}}))},
 next(){this.n++;const w=Math.max(.75,1.55-this.t*.022),says=Math.random()<.58;let txt0,act;
  if(!says&&this.t>10&&Math.random()<.5){const s=SNEAK[Math.floor(Math.random()*SNEAK.length)];txt0=s[0];act=s[1]}
  else{act='lruf'[Math.floor(Math.random()*4)];const p=PH[act];txt0=says?`Clipboard says: ${p}!`:`${p[0].toUpperCase()+p.slice(1)}!`}
  this.cmd={txt:txt0,act,says,w,id:this.n};this.ph='cmd';this.pt=0;this.R.forEach(r=>{r.res=null;r.act=null})},

 ai(i,dt){const r=this.R[i],A=r.ai,c=this.cmd;if(this.ph!=='cmd'||r.dead||r.res)return{};
  if(A.id!==c.id){A.id=c.id;const lead=this.R[1-i].st-r.st;A.rt=lerp(.85,.32,SK())*rnd(.8,1.3)/POP.band(lead,.15);A.do=null;
   const wrong=()=>{const o='lru'.split('').filter(a=>a!==c.act);return o[Math.floor(Math.random()*o.length)]};
   if(c.says){const ok=Math.random()<POP.clamp(lerp(.74,.97,SK())+.05*POP.sv(i,'cun'),0,.99);A.do=c.act==='f'?(ok?null:wrong()):(ok?c.act:Math.random()<.5?wrong():'slow')}
   else A.do=c.act!=='f'&&Math.random()<lerp(.3,.04,SK())*POP.sb(i,'cun',-.5)?c.act:null}
  A.rt-=dt;if(A.rt>0||!A.do||A.do==='slow')return{};const a=A.do;A.do=null;
  return a==='l'?{tl:1,l:true}:a==='r'?{tr:1,r:true}:{tu:1,u:true}},

 update(dt){this.t+=dt;this.pt+=dt;const c=this.cmd;
  this.R.forEach((r,i)=>{r.mvd=Math.max(0,r.mvd-dt);if(r.jv||r.jy<0){r.jv+=1800*dt;r.jy+=r.jv*dt;if(r.jy>=0){r.jy=0;r.jv=0}}
   if(r.dead){r.fall+=dt;return}
   const I=inp(this,i,dt),a=I.tl?'l':I.tr?'r':I.tu?'u':null;
   if(a){if(a==='u'&&r.jy===0){r.jv=-520;sfx('jump')}else if(a!=='u'){r.mv=a==='l'?-1:1;r.mvd=.35}}
   if(this.ph!=='cmd'||r.res||!a)return;
   r.act=a;if(c.says&&c.act===a)this.mark(i,true,'GOOD!');else this.mark(i,false,c.says?'WRONG!':'GOTCHA!')});
  /* Cunning: a sharp listener catches on quicker, so they get a little longer before TOO SLOW */
  if(this.ph==='cmd'){const wi=i=>c.w*POP.sb(i,'cun',.22);this.R.forEach((r,i)=>{if(r.dead||r.res||this.pt<wi(i))return;if(c.says&&c.act!=='f')this.mark(i,false,'TOO SLOW!');else this.mark(i,true,c.act==='f'&&c.says?'FROZEN, GOOD!':'')});
   if(this.R.every(r=>r.dead||r.res)){this.ph='gap';this.pt=0}}
  else if(this.ph==='gap'&&this.pt>.9){if(this.t<DUR&&this.R.every(r=>!r.dead))this.next();else if(this.pt>1.4)this.finish()}},
 mark(i,ok,word){const r=this.R[i];r.res=ok?'ok':'x';const x=PX[i];
  if(ok){if(word)pop(word,x,280,'#06d6a0')}else{r.st++;sfx('bonk');POP.hurt(i,.7);pop(word+' STRIKE '+r.st,x,280,'#ff4d4d');
   if(r.st>=MAXS){r.dead=true;sfx('thud');POP.die(i,'fall',x,GY,{word:'TRAPDOOR!'})}}},
 finish(){if(this.done)return;this.done=true;const sc=r=>(r.dead?-10:0)-r.st,a=sc(this.R[0]),b=sc(this.R[1]);this.result={winner:a===b?-1:a>b?0:1}},

 draw(){const P=POP.P,c=this.cmd;yard();POP.host(W/2,228,.9,this.ph==='cmd');
  shp(rr(110,100,740,62,14),'#fffdf5',3);shp([[460,160],[480,180],[500,160]],'#fffdf5',3);g.fillStyle='#fffdf5';g.fillRect(458,154,44,8);
  if(c&&this.ph==='cmd')txt(c.txt,W/2,126,c.txt.length>26?26:32,c.says?'#1d3557':'#111');else txt(this.t<1?'Listen carefully...':'...',W/2,126,28,'#adb5bd');
  if(this.ph==='cmd'){const f=1-this.pt/c.w;shp(rr(W/2-100,146,200,8,4),'#e9ecef',2);shp(rr(W/2-100,146,Math.max(4,200*f),8,4),f<.35?'#ef233c':'#ffd23f',0)}
  this.R.forEach((r,i)=>{const x=PX[i],ch=P[i].c;pad(x,r.dead);
   if(r.dead){return}
   const ox=r.mvd>0?r.mv*Math.sin(r.mvd/.35*Math.PI)*46:0;
   drawChar(ch,x+ox,GY+r.jy,{pose:r.jy<-2?'jump':r.mvd>0?'run':'stand',mood:r.res==='x'?'surprised':r.st>=2?'scared':'grit',dir:r.mvd>0?r.mv:1});
   for(let k=0;k<MAXS;k++)txt(k<r.st?'✖':'○',x-30+k*30,GY+40,26,k<r.st?'#ef233c':'#fff','center',k<r.st?3:0)});
  badge(0,12,56);badge(1,W-12,56,'right');
  txt(`${Math.max(0,Math.ceil(DUR-this.t))}s`,W/2,72,24,'#111')}
});
})();
