(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'future_city',name:'The Future',tod:null,
trip:'We set the time machine to "tomorrow" and overshot by about a thousand years. Everything is shiny and floats.',
lines:['My car can fly now! I do not have a car, but if I did, it could fly!','The robots here are so polite. One just gave me a sticker.','In the future, do we still have to wake up early? Please say no.'],
draw(){K.grad(['#4361ee','#b8c0ff','#ffd6ff']);shp(ell(180,110,60,60,18),'#fff3b0',3);
 for(let k=0;k<8;k++){const x=k*125-10,h=200+(k*71)%180;shp(rr(x,430-h,90,h,30),['#e0aaff','#bde0fe','#caffbf','#ffd6a5'][k%4],4);shp(ell(x+45,430-h,50,16,14),'#fff',3);for(let y=430-h+30;y<410;y+=40)shp(rr(x+25,y,40,16,8),'#4cc9f0',2)}
 g.beginPath();g.moveTo(-10,300);g.bezierCurveTo(300,250,600,350,970,290);g.lineWidth=10;g.strokeStyle='#adb5bd';g.stroke();
 K.ground(430,'#e9ecef');for(let x=0;x<W;x+=80)shp(rr(x,450,40,6,3),'#4cc9f0',0);
 shp(rr(820,340,50,70,14),'#dee2e6',3);shp(rr(828,300,34,34,10),'#dee2e6',3);K.eyes(845,316,.7,'#4cc9f0');ln(845,300,845,284,2);ln(820,380,800,400,4);ln(870,380,890,360,4)},
anim(t){for(let k=0;k<3;k++){const x=((t*(120+k*40)+k*300)%(W+160))-80,y=110+k*60;shp(rr(x,y,70,24,12),['#ff006e','#ffbe0b','#3a86ff'][k],3);shp(ell(x+35,y,20,12,10),'#bde0fe',2)}}
});})();
