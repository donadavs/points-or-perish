(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'ski_lodge',name:'Frostbite Lodge',
draw(){K.grad(['#a2d2ff','#e7f5ff']);
 shp([[-20,360],[220,80],[420,300],[600,60],[980,360]],'#adb5bd',3);shp([[160,140],[220,80],[280,150],[240,130],[200,150]],'#fff',2);shp([[540,120],[600,60],[660,130],[620,110],[580,130]],'#fff',2);
 ln(640,90,900,330,3,'#333');for(let k=1;k<5;k++){const x=640+k*52,y=90+k*48;ln(x,y,x,y+24,2);shp(rr(x-14,y+24,28,10,2),'#e63946',2)}
 hills(360,14,'#fff',4);for(const x of[60,120,860,920])shp([[x-26,420],[x,330],[x+26,420]],'#2d6a4f',3);
 shp(rr(300,280,330,150,4),'#8b5e34',4);shp([[280,284],[465,190],[650,284]],'#f8f9fa',4);for(let y=300;y<430;y+=22)ln(300,y,630,y,1.5,'#6f4518');
 shp(rr(440,350,50,80,3),'#4a2c12',3);for(const x of[330,540])shp(rr(x,320,60,44,3),'#ffd166',3);shp(rr(560,190,26,60,2),'#6c757d',3);
 shp(rr(330,250,270,34,6),'#1d3557',3);txt('FROSTBITE LODGE',465,276,24,'#fff','center',3);
 K.ground(430,'#f1faee');K.dots(60,'#fff',430,4,3)},
anim(t){g.fillStyle='rgba(220,220,220,.7)';for(let k=0;k<4;k++){const p=(t*.3+k*.25)%1;g.beginPath();g.arc(573+p*30,185-p*90,6+p*10,0,7);g.fill()}}
});})();
