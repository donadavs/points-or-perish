(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'pirate_cove',name:'Treasure Island',tod:null,nosnow:true,
trip:'We found an old treasure map inside the host\'s clipboard and followed it to a secret island. X marks the spot!',
lines:['Arr, matey! I have always wanted to say that.','The map says dig here. My hands say please no.','A parrot just repeated everything I said. Rude. Rude. RUDE.'],
draw(){K.grad(['#48cae4','#caf0f8']);shp(ell(150,90,46,46,16),'#ffd23f',3);shp([[-10,300],[W+10,300],[W+10,440],[-10,440]],'#0077b6',3);
 g.save();g.translate(760,280);shp([[-90,0],[90,0],[70,30],[-70,30]],'#6f4518',3);ln(0,0,0,-110,5,'#4a2e10');shp([[4,-106],[70,-70],[4,-34]],'#f8f9fa',3);shp([[0,-110],[-30,-100],[0,-92]],'#111',2);g.restore();
 for(let x=0;x<W;x+=80)shp([[x,320],[x+40,314],[x+80,320]],null,2,false,'#fff');
 shp(ell(380,440,420,40,20),'#f6d98b',3);K.ground(440,'#f6d98b',0);
 ln(140,436,180,240,10,'#8d6e63');for(let j=0;j<5;j++){const a=-2.8+j*.7;shp([[180,240],[180+Math.cos(a)*90,240+Math.sin(a)*40+30],[180+Math.cos(a)*50,240+Math.sin(a)*20+40]],'#2d6a4f',2)}
 ln(450,460,490,500,6,'#c1121f');ln(490,460,450,500,6,'#c1121f');ln(560,430,600,380,4,'#8d6e63');shp([[590,370],[620,370],[612,392],[598,392]],'#adb5bd',2)},
anim(t){const y=270+Math.sin(t*1.5)*6;g.save();g.translate(0,y-280);g.restore();for(let k=0;k<3;k++){const x=(k*330+t*25)%W;shp([[x,330],[x+20,326],[x+40,330]],null,2,false,'#fff')}}
});})();
