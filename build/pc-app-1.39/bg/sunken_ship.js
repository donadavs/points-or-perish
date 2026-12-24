(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'sunken_ship',name:'The Sunken Ship',indoor:true,tod:'day',
trip:'We took a submarine tour and parked next to an old sunken pirate ship. Everybody breathe through your bubble helmets.',
lines:['I found a treasure chest! It is full of... sand. And one sock.','That fish is giving me a look. A fishy look.','Arr! Sorry. The ship made me say it.'],
draw(){K.grad(['#0096c7','#023e8a','#03045e']);for(let k=0;k<6;k++){g.fillStyle='rgba(255,255,255,.06)';g.beginPath();g.moveTo(100+k*160,0);g.lineTo(160+k*160,0);g.lineTo(60+k*170,430);g.lineTo(20+k*170,430);g.fill()}
 g.save();g.translate(560,330);g.rotate(-.12);shp([[-260,-40],[240,-40],[200,90],[-220,90]],'#6f4518',4);for(let k=0;k<4;k++)ln(-240,-10+k*24,220,-10+k*24,2,'#4a2e10');shp(ell(-80,20,20,20,10),'#03045e',3);shp(ell(60,20,20,20,10),'#03045e',3);ln(0,-40,30,-250,10,'#6f4518');shp(rr(-60,-220,150,110,4),'rgba(255,255,255,.4)',3);g.restore();
 for(let k=0;k<6;k++){const x=40+k*170;ln(x,436,x+10,340,6,'#2d6a4f');ln(x+16,436,x+6,360,5,'#40916c')}
 shp(rr(120,390,80,46,6),'#b5651d',3);shp(rr(116,380,88,18,6),'#8b4513',3);shp(ell(160,388,12,12,8),'#ffd23f',2);
 K.ground(436,'#e9c46a');for(let k=0;k<6;k++)K.star(260+k*120,470+(k%2)*30,14,'#ff8fab',2)},
anim(t){for(let k=0;k<10;k++){const q=(t*.2+k/10)%1;shp(ell(100+k*90,500-q*520,4+k%3,4+k%3,8),null,1.5,true,'#bde0fe')}const fx=W-((t*50)%(W+120));shp([[fx,220],[fx-30,208],[fx-46,220],[fx-30,232]],'#ffbe0b',2);shp([[fx-46,220],[fx-62,208],[fx-62,232]],'#ffbe0b',2)}
});})();
