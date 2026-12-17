(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'snow_globe',name:'Inside a Snow Globe',tod:'day',
trip:'Somebody shook the gift shop snow globe a little too hard and we all fell in. Hold onto your hats.',
lines:['Why is it snowing UP?','I can see a giant eyeball looking at us through the glass. Hello, giant!','Every time they shake it, I lose my lunch. Please put us down.'],
draw(){K.fill('#d8ecff');K.radial(480,240,520,'#eaf4ff','#90b8e0');
 shp([[300,430],[330,250],[360,250],[390,430]],'#2d6a4f',3);shp([[290,350],[345,180],[400,350]],'#2d6a4f',3);K.star(345,176,14,'#ffd23f');
 shp(rr(540,300,180,130,4),'#e63946',3);shp([[520,304],[630,220],[740,304]],'#fff',4);shp(rr(610,360,40,70,4),'#6d4c41',2);shp(rr(560,330,36,30,2),'#ffd166',2);
 K.ground(430,'#fff');
 g.save();g.beginPath();g.arc(480,280,560,0,Math.PI*2);g.lineWidth=10;g.strokeStyle='rgba(255,255,255,.7)';g.stroke();g.restore();
 g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(180,120,40,120,-.5,0,Math.PI*2);g.fill()},
anim(t){g.fillStyle='#fff';for(let k=0;k<40;k++){const x=(k*97+Math.sin(t+k)*30)%W,y=((k*53)-t*25)%430;g.fillRect(x,y<0?y+430:y,5,5)}}
});})();
