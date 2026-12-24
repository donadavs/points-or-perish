/* Background plugin API for Points or Perish. See bg/README.md.
   POP.bg({id,name,draw,anim,indoor,nosnow,tod,hang,trip,lines}) registers one background.
   draw() is the static picture: it runs once and is kept in ONE shared offscreen canvas (about 2 MB),
   so switching backgrounds redraws once and then costs a single drawImage per frame.
   anim(t) is optional and must stay cheap (a few shapes): it runs every frame on top. */
(function(){const P=window.POP;if(!P||P.bg)return;
const {g,W,H}=P;const C={id:null,c:null};
/* index.html wraps its code in a block, so the tables below must be handed over on POP:
   POP.BGNAME, POP.INDOOR, POP.NOSNOW, POP.HANG, POP.STORY. pickTod in index.html reads POP.BG_FIX[bg] ({tod,indoor,nosnow}). */
const G={BGNAME:P.BGNAME,INDOOR:P.INDOOR,NOSNOW:P.NOSNOW,HANG:P.HANG,STORY:P.STORY};
const FIX=P.BG_FIX=P.BG_FIX||{};P.BG_DEFS=P.BG_DEFS||{};
P.bg=function(def){if(!def||!def.id||!def.draw){console.error('POP.bg: needs id and draw',def&&def.id);return}
 const id=def.id;P.BG_DEFS[id]=def;FIX[id]={tod:def.tod||null,indoor:!!def.indoor,nosnow:!!(def.nosnow||def.indoor)};
 P.BGS[id]=function(){if(C.id===id&&C.c){g.drawImage(C.c,0,0)}else{
   g.save();g.fillStyle='#000';g.fillRect(0,0,W,H);try{def.draw()}catch(e){console.error('bg',id,e)}g.restore();
   try{C.c=C.c||document.createElement('canvas');C.c.width=W;C.c.height=H;C.c.getContext('2d').drawImage(g.canvas,0,0);C.id=id}catch(e){C.id=null}}
  if(def.anim){g.save();try{def.anim(P.T)}catch(e){}g.restore()}};
 if(G.BGNAME)G.BGNAME[id]=def.name||id;
 if(def.indoor&&G.INDOOR)G.INDOOR.add(id);if((def.nosnow||def.indoor)&&G.NOSNOW)G.NOSNOW.add(id);
 if(def.hang&&G.HANG&&!G.HANG.includes(id))G.HANG.push(id);
 /* a starter "trip" scene so every place shows up in play even before writers add their own */
 if(G.STORY&&def.trip&&def.lines&&!G.STORY.scenes.some(s=>s.id==='trip_'+id)){
  G.STORY.scenes.push({id:'trip_'+id,phase:'between',bg:id,trip:true,weight:1,roles:{A:{},B:{}},
   lines:[{who:'host',say:def.trip},{who:'A',say:def.lines[0]},{who:'B',say:def.lines[1]},{who:'host',say:def.lines[2]||'Everybody hold hands. We are going back to the show!'}]})}};
/* drawing kit for backgrounds */
P.bgk={
 seed(s){return()=>(s=(s*16807)%2147483647)/2147483647},
 fill(c){g.fillStyle=c;g.fillRect(0,0,W,H)},
 grad(stops,x0=0,y0=0,x1=0,y1=H){const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));g.fillStyle=gr;g.fillRect(0,0,W,H)},
 radial(x,y,r,a,b){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H)},
 dots(n,col,h=H,sz=2,s=7,y0=0){const r=P.bgk.seed(s);g.fillStyle=col;for(let k=0;k<n;k++)g.fillRect(r()*W,y0+r()*(h-y0),sz,sz)},
 ground(y,col,lw=3){P.shp([[-10,y],[W+10,y],[W+10,H+10],[-10,H+10]],col,lw)},
 wavy(y,amp,col,seed=1,lw=3){P.hills(y,amp,col,seed,0)},
 blob(x,y,r,col,lw=3,n=12,s=3){const q=P.bgk.seed(s);P.shp(Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=r*(.8+q()*.35);return[x+Math.cos(a)*k,y+Math.sin(a)*k]}),col,lw)},
 star(x,y,r,col,lw=2){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.45:r;p.push([x+Math.cos(a)*k,y+Math.sin(a)*k])}P.shp(p,col,lw)},
 eyes(x,y,s=1,col='#fff'){P.shp(P.ell(x-8*s,y,6*s,8*s,10),col,2);P.shp(P.ell(x+8*s,y,6*s,8*s,10),col,2);g.fillStyle='#111';g.fillRect(x-9*s,y-2*s,3*s,4*s);g.fillRect(x+7*s,y-2*s,3*s,4*s)}
};
})();
