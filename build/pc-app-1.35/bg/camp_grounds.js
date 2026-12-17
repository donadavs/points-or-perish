(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'camp_grounds',name:'Camp Kerfuffle',
draw(){K.grad(['#8ecae6','#d8f3ff']);cloud(160,80);cloud(720,60,.9);
 hills(250,30,'#74c69d',2);shp([[-10,300],[W+10,290],[W+10,360],[-10,370]],'#4895ef',3);for(let x=40;x<W;x+=120)ln(x,325,x+40,325,2,'#fff');
 for(const x of[60,160,820,900])tree(x,300,.9,'#2d6a4f');
 K.ground(360,'#90be6d');
 for(const[x,c]of[[150,'#bc6c25'],[330,'#a0522d'],[640,'#bc6c25']]){shp(rr(x,300,130,80,3),c,3);shp([[x-12,302],[x+65,250],[x+142,302]],'#6b3e1f',3);shp(rr(x+50,330,30,50,2),'#3e2312',2);shp(rr(x+12,320,26,22,2),'#fff3b0',2)}
 ln(520,440,520,180,4,'#555');shp([[522,186],[600,200],[522,214]],'#e63946',2);
 shp(rr(230,200,360,44,8),'#6b3e1f',3);txt('CAMP KERFUFFLE',410,234,30,'#ffd23f','center',4);ln(250,244,250,300,4,'#6b3e1f');ln(570,244,570,300,4,'#6b3e1f');
 shp(rr(-10,436,W+20,120,0),'#b5835a',3);shp(ell(800,430,50,14,12),'#6c757d',3);for(let k=0;k<4;k++)ln(780+k*12,428,786+k*10,410,4,'#8d5524')},
anim(t){g.fillStyle='rgba(255,140,0,.9)';for(let k=0;k<3;k++){const y=410-((t*40+k*13)%30);g.fillRect(795+Math.sin(t*9+k)*6,y,6,8)}}
});})();
