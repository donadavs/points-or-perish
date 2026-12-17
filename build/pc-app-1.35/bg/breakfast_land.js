(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'breakfast_land',name:'Breakfast Land',tod:'day',nosnow:true,
trip:'Somebody wished for "a world made of breakfast" right as a shooting star went by. So here we are, on Pancake Mountain.',
lines:['The river is made of syrup! I am going swimming. Slowly.','I just took a bite of the ground. It was a waffle!','The sun is a fried egg and I have never been happier.'],
draw(){K.grad(['#ffe5a0','#fff7e0']);shp(ell(780,110,80,60,18),'#fff',4);shp(ell(785,112,34,34,14),'#ffb703',3);
 for(let k=0;k<6;k++)shp(ell(220,400-k*36,170-k*14,26,18),'#e9a85b',3);shp(rr(190,170,60,36,6),'#fff3b0',3);g.fillStyle='#8b4513';g.beginPath();g.moveTo(140,230);g.quadraticCurveTo(220,190,300,240);g.lineTo(280,330);g.lineTo(140,280);g.fill();
 shp(rr(560,250,320,180,10),'#e0a458',4);for(let x=580;x<870;x+=46)for(let y=270;y<420;y+=46)shp(rr(x,y,30,30,4),'#c98a3a',2);
 g.fillStyle='#a0522d';g.fillRect(-10,440,W+20,40);for(let x=0;x<W;x+=60)shp(ell(x+30,460,16,5,8),'#c4743a',0);
 K.ground(480,'#ffe8a3');for(let k=0;k<6;k++)shp(ell(80+k*160,505,24,12,10),['#ff595e','#8ac926','#1982c4'][k%3],2)},
anim(t){const y=250+((t*30)%80);shp(ell(220,y,10,14,8),'#8b4513',0)}
});})();
