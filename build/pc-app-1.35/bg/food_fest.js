(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'food_fest',name:'The Great Food Festival',
draw(){K.grad(['#ffd6a5','#fff1e6']);cloud(800,70,.8);
 shp(rr(140,60,680,60,10),'#e76f51',4);txt('GREAT FOOD FESTIVAL',480,104,40,'#fff','center',5);ln(160,120,160,430,4,'#6b3e1f');ln(800,120,800,430,4,'#6b3e1f');
 for(const[x,c,n]of[[60,'#f4a261','TACOS'],[300,'#e9c46a','CAKES'],[540,'#2a9d8f','CANDY'],[760,'#e63946','PIES']]){shp(rr(x,280,170,150,4),'#fff',3);for(let k=0;k<5;k++){shp([[x+k*34,250],[x+k*34+34,250],[x+k*34+34,290],[x+k*34+17,300],[x+k*34,290]],k%2?c:'#fff',2.5)}shp(rr(x+10,330,150,40,4),c,2.5);txt(n,x+85,362,26,'#fff','center',3)}
 shp(ell(480,200,46,30,14),'#ffafcc',3);shp(rr(440,170,80,30,4),'#fff',3);shp([[478,150],[482,150],[482,170],[478,170]],'#ffd23f',2);
 K.ground(430,'#b08968');for(let x=0;x<W;x+=48)for(let y=440;y<H;y+=32)shp(rr(x+(y%64?24:0),y,46,30,3),null,1.2,true,'#9c6644')},
anim(t){g.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<5;k++){const p=(t*.4+k*.2)%1;g.beginPath();g.arc(150+k*170+Math.sin(t*2+k)*8,270-p*90,5+p*8,0,7);g.fill()}}
});})();
