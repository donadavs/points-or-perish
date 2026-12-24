(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'big_top',name:'The Big Top Circus',indoor:true,tod:'day',
trip:'We followed the smell of popcorn and walked right into the middle of a circus show. The crowd thinks we are the act.',
lines:['Ladies and gentlemen, I will now juggle! I cannot juggle!','The trapeze is very high. I am staying very low.','Does anyone else smell popcorn? I need to find it. For science.'],
draw(){K.fill('#4a0d18');for(let k=0;k<12;k++){g.fillStyle=k%2?'#e63946':'#fff';g.beginPath();g.moveTo(480,-40);g.lineTo(k*90-60,440);g.lineTo(k*90+30,440);g.fill()}
 shp(ell(480,-20,60,40,14),'#ffd23f',4);ln(200,60,200,440,4,'#555');ln(760,60,760,440,4,'#555');ln(200,120,350,200,2);ln(350,200,350,200,2);ln(300,120,300,190,2);ln(380,120,380,190,2);ln(300,190,380,190,5,'#ffd23f');
 for(let x=0;x<W;x+=40)shp(ell(x+20,410,22,22,12),['#ffbe0b','#3a86ff','#ff006e','#06d6a0'][(x/40)%4],2);
 shp(ell(480,480,300,60,24),'#c1121f',4);shp(ell(480,480,270,50,24),'#f6d98b',3);K.ground(436,null,0);
 shp(rr(700,360,70,70,6),'#3a86ff',3);K.star(735,395,18,'#ffd23f')},
anim(t){const a=Math.sin(t*1.6)*.5;g.save();g.translate(340,120);g.rotate(a);ln(-40,0,-40,70,2);ln(40,0,40,70,2);ln(-40,70,40,70,5,'#ffd23f');g.restore()}
});})();
