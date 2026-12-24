(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'under_the_bed',name:'Under the Bed',indoor:true,tod:'night',
trip:'We rolled under the bed to look for a lost marble and discovered a whole hidden world down here. Mind the dust bunnies.',
lines:['This is where all the lost socks go! I found eleven!','That dust bunny sneezed on me. Bless it.','Is it spooky under here, or am I just short?'],
draw(){K.fill('#2a2238');shp(rr(-10,-10,W+20,90,0),'#6c4ab6',4);for(let x=0;x<W;x+=40)ln(x,80,x+20,96,3,'#8d72e1');ln(-10,90,W+10,90,4,'#3b2f5c');
 shp(rr(60,90,40,340,4),'#5c3d1e',4);shp(rr(860,90,40,340,4),'#5c3d1e',4);
 g.fillStyle='rgba(255,230,150,.15)';g.beginPath();g.moveTo(W,140);g.lineTo(560,430);g.lineTo(W,430);g.fill();
 for(const[x,c]of[[240,'#ff595e'],[600,'#06d6a0'],[700,'#ffca3a']]){shp([[x,420],[x,370],[x+20,370],[x+20,400],[x+50,404],[x+54,424]],c,3);ln(x,382,x+20,382,3,'#fff')}
 for(const[x,s]of[[360,1],[480,.7],[780,1.2]]){K.blob(x,410,30*s,'#b8b8c8',3,12,x);K.eyes(x,404,.6*s,'#fff')}
 shp(ell(150,410,20,20,12),'#4cc9f0',3);shp(rr(500,380,60,50,4),'#e9c46a',3);txt('?',530,405,26,'#111');
 K.ground(430,'#4a3f5c')},
anim(t){const b=Math.sin(t*3)*3;K.blob(480,410+b,21,'#c8c8d8',2,12,480)}
});})();
