(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'dino_valley',name:'Dinosaur Days',tod:null,nosnow:true,
trip:'The time machine said "a little while ago". It meant sixty-five million years. Say hello to the dinosaurs.',
lines:['That dinosaur has a very long neck and a very kind face.','Please do not eat us. We are mostly cardboard.','I found a dinosaur egg! It is bigger than me! Put it back, put it back!'],
draw(){K.grad(['#ffb347','#ffe5b4']);shp([[620,330],[740,120],[800,120],[920,330]],'#6d4c41',3);shp([[740,120],[770,90],[800,120]],'#ff6b00',3);
 hills(340,30,'#a3b18a',1);
 shp(ell(300,330,120,50,18),'#7cb518',4);ln(380,310,470,160,22,'#7cb518');shp(ell(480,150,30,18,12),'#7cb518',4);g.fillStyle='#111';g.fillRect(488,144,5,5);ln(200,330,120,370,16,'#7cb518');for(const x of[230,280,330,370])ln(x,360,x,430,14,'#7cb518');
 for(let k=0;k<6;k++){const x=40+k*170;ln(x,436,x,340,6,'#6b4226');for(let j=0;j<5;j++){const a=-2.6+j*.55;shp([[x,340],[x+Math.cos(a)*70,340+Math.sin(a)*40+20],[x+Math.cos(a)*40,340+Math.sin(a)*20+30]],'#386641',2)}}
 K.ground(436,'#bc6c25');shp(ell(860,470,26,32,12),'#fefae0',3);ln(850,460,870,480,2)},
anim(t){for(let k=0;k<3;k++){const q=(t*.4+k/3)%1;shp(ell(770+Math.sin(q*6)*10,100-q*90,10+q*16,8+q*12,8),'rgba(80,60,60,.5)',0)}}
});})();
