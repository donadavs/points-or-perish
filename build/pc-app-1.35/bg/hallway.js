(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'hallway',name:'Down the Hall',indoor:true,
draw(){K.fill('#c9ada7');shp([[0,0],[W,0],[620,170],[340,170]],'#9a8c98',3);shp([[0,H],[W,H],[620,330],[340,330]],'#6d597a',3);
 shp(rr(340,170,280,160,0),'#f2e9e4',3);shp(rr(450,220,60,110,3),'#4a4e69',3);
 for(let k=0;k<3;k++){const t=k/3,x0=40+t*260,h=300-t*150,y0=120+t*50;shp([[x0,y0],[x0+50-t*20,y0+15-t*5],[x0+50-t*20,y0+h-15+t*5],[x0,y0+h]],'#4a4e69',3);
  const x1=W-40-t*260;shp([[x1,y0],[x1-50+t*20,y0+15-t*5],[x1-50+t*20,y0+h-15+t*5],[x1,y0+h]],'#4a4e69',3)}
 for(let k=0;k<4;k++){const y=30+k*30;shp(ell(480,y,30-k*4,8-k,10),'#fff3b0',2)}
 shp([[380,H],[580,H],[520,330],[440,330]],'#e63946',2)}
});})();
