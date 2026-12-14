(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'inside_painting',name:'Inside a Painting',tod:null,
trip:'We went on a field trip to the art museum and fell right into a painting. Try not to smudge anything.',
lines:['Everything is swirly! I am swirly! Are you swirly?','I can see the brush strokes on my own arm. Fancy.','If we stand still long enough, do we become famous?'],
draw(){K.fill('#1d3a8a');for(let k=0;k<11;k++){g.beginPath();for(let x=-20;x<=W+20;x+=20){const y=30+k*30+Math.sin(x*.02+k)*14;x?g.lineTo(x,y):g.moveTo(x,y)}g.lineWidth=12;g.strokeStyle=['#2f4cb3','#4a6cd4','#203a8f','#5b7fe0'][k%4];g.stroke()}
 for(const[x,y,r]of[[160,90,40],[420,60,26],[620,120,34],[300,200,22],[820,70,50]]){for(let j=4;j>0;j--){shp(ell(x,y,r*j/3,r*j/3,16),null,6,true,['#ffd60a','#ffea00','#fff3b0','#fffbe6'][j-1])}shp(ell(x,y,r*.5,r*.5,12),'#ffea00',0)}
 shp([[60,436],[90,200],[110,100],[130,200],[170,436]],'#1b2a1a',4);for(let k=0;k<8;k++)ln(80+k*10,436,100+k*2,140+k*20,5,'#2d4a2a');
 hills(370,26,'#3a5a40',2);hills(410,20,'#588157',5);for(let k=0;k<10;k++){shp(rr(400+k*48,330+(k%3)*8,30,30,2),'#e9c46a',2)}
 K.ground(436,'#344e41');
 shp([[-10,-10],[W+10,-10],[W+10,H+10],[-10,H+10],[-10,-10],[24,24],[24,H-24],[W-24,H-24],[W-24,24],[24,24]],'#c9a227',5)},
anim(t){g.save();g.translate(820,70);g.rotate(t*.6);for(let j=0;j<4;j++)ln(Math.cos(j*1.57)*20,Math.sin(j*1.57)*20,Math.cos(j*1.57+.6)*50,Math.sin(j*1.57+.6)*50,5,'#fff3b0');g.restore()}
});})();
