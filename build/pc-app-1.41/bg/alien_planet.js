(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'alien_planet',name:'An Alien Planet',tod:'day',nosnow:true,
trip:'A friendly flying saucer gave us a lift. It dropped us off on a planet with two suns and a lot of wiggly plants.',
lines:['Two suns? I am going to need two pairs of sunglasses.','That plant just waved at me. I waved back. Was that rude?','Take me to your leader! Oh wait, they mean us.'],
draw(){K.grad(['#3a0ca3','#7209b7','#f72585']);shp(ell(200,110,50,50,16),'#ffd166',3);shp(ell(310,160,28,28,14),'#06d6a0',3);shp(ell(760,90,120,18,20),null,3,false,'#fff');shp(ell(760,90,70,70,20),'#4cc9f0',3);
 hills(330,40,'#b5179e',4);hills(390,30,'#560bad',2);
 const r=K.seed(31);for(let k=0;k<7;k++){const x=60+k*140,h=90+r()*120;ln(x,436,x+Math.sin(k)*20,436-h,7,'#80ffdb');shp(ell(x+Math.sin(k)*20,436-h,24,24,10),['#ff9e00','#80ffdb','#ffd166'][k%3],3);K.eyes(x+Math.sin(k)*20,436-h,.8)}
 K.ground(436,'#72efdd');for(let k=0;k<12;k++)shp(ell(r()*W,470+r()*60,14,6,8),'#48bfe3',2)},
anim(t){const x=480+Math.sin(t*.7)*300,y=70+Math.sin(t*1.3)*14;shp(ell(x,y,40,12,14),'#adb5bd',3);shp(ell(x,y-8,18,12,12),'#bde0fe',2)}
});})();
