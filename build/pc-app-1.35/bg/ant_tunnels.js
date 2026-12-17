(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'ant_tunnels',name:'The Ant Tunnels',indoor:true,tod:'day',
trip:'We shrank down chasing a dropped cookie and followed it straight into an ant colony. The ants are very organized. We are not.',
lines:['These tunnels go everywhere! It is like a subway made of dirt.','The ants are carrying a crumb ten times bigger than them. Show offs.','I am going to ask the queen for directions. And a snack.'],
draw(){K.fill('#8b5e34');const r=K.seed(41);for(let k=0;k<60;k++)shp(ell(r()*W,r()*H,6+r()*10,4+r()*6,8),'#7a5230',0);
 shp([[-10,-10],[W+10,-10],[W+10,30],[-10,30]],'#6abf4b',3);
 g.lineCap='round';g.lineWidth=70;g.strokeStyle='#3b2615';g.beginPath();g.moveTo(-20,380);g.bezierCurveTo(200,380,300,200,520,230);g.bezierCurveTo(700,260,760,120,980,140);g.stroke();
 g.lineWidth=60;g.beginPath();g.moveTo(520,230);g.bezierCurveTo(560,330,700,380,980,390);g.stroke();
 shp(ell(200,150,80,50,16),'#3b2615',3);for(let k=0;k<5;k++)shp(ell(160+k*20,160,8,12,8),'#fff8e1',2);
 K.ground(430,'#5a3a1e');for(let k=0;k<8;k++)shp(ell(r()*W,460+r()*60,12,8,8),'#4a2f17',0)},
anim(t){for(let k=0;k<6;k++){const q=(t*.08+k/6)%1,x=q*(W+40)-20,y=380-Math.sin(q*3.14)*120;shp(ell(x,y,8,6,8),'#111',0);shp(ell(x+9,y-1,5,5,6),'#111',0);if(k%2)shp(rr(x-6,y-16,14,10,3),'#fff3b0',1.5)}}
});})();
