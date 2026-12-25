(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'pinball',name:'Inside a Pinball Machine',indoor:true,tod:'day',
trip:'We crawled into the arcade pinball machine to get back a lost coin. The coin is fine. We are not.',
lines:['Ding ding ding! Every time I take a step, I get points!','Watch out for the big silver ball! WATCH OUT!','I bounced off a bumper and now I see stars. Fun stars, though.'],
draw(){K.grad(['#240046','#5a189a']);for(let k=0;k<20;k++){g.fillStyle=k%2?'#7b2cbf':'#3c096c';g.fillRect(0,k*28,W,14)}
 for(const[x,y,c]of[[220,140,'#ff006e'],[420,90,'#ffbe0b'],[620,150,'#3a86ff'],[780,80,'#06d6a0']]){shp(ell(x,y,46,46,18),c,4);shp(ell(x,y,26,26,14),'#fff',3);txt('100',x,y,16,'#111')}
 shp([[40,330],[180,400],[180,420],[40,380]],'#ff006e',4);shp([[920,330],[780,400],[780,420],[920,380]],'#ff006e',4);
 for(let k=0;k<5;k++)shp(ell(300+k*90,260,10,10,8),['#ffbe0b','#fb5607','#ff006e','#8338ec','#3a86ff'][k],2);
 K.ground(430,'#10002b');for(let x=0;x<W;x+=40)shp(rr(x+10,450,20,6,3),'#9d4edd',0)},
anim(t){const x=480+Math.sin(t*1.3)*360,y=200+Math.cos(t*2.1)*110;shp(ell(x,y,22,22,14),'#ced4da',3);shp(ell(x-7,y-7,6,6,8),'#fff',0);
 for(const[k,xx,yy]of[[0,220,140],[1,420,90],[2,620,150],[3,780,80]])if(Math.floor(t*4+k)%4===0)shp(ell(xx,yy,56,56,18),null,3,true,'#fff')}
});})();
