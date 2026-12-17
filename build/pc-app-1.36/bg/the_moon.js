(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'the_moon',name:'The Moon',indoor:true,tod:'day',
trip:'The show\'s budget went to a rocket, so today we are on the moon. Bounce gently, please.',
lines:['I just jumped and I am STILL going up!','Look, Earth is right there! Hi, everybody at home!','This place needs more snacks. And air. Mostly snacks.'],
draw(){K.fill('#05051a');K.dots(120,'#fff',430,2,8);
 shp(ell(760,130,80,80,24),'#1e6fd9',3);K.blob(740,110,30,'#52b788',0,10,2);K.blob(790,160,22,'#52b788',0,10,6);cloud(770,100,.5);
 K.ground(410,'#c9c9c9');shp([[-10,410],[200,390],[420,405],[660,385],[W+10,400],[W+10,430],[-10,430]],'#bdbdbd',3);
 for(const[x,y,r]of[[120,470,60],[460,500,40],[700,460,70],[880,510,30]]){shp(ell(x,y,r,r*.3,16),'#9e9e9e',3);shp(ell(x,y+4,r*.8,r*.2,14),'#8a8a8a',0)}
 ln(320,400,320,300,4,'#adb5bd');shp(rr(320,300,70,44,2),'#ff595e',2);txt('POP',355,322,20,'#fff')},
anim(t){const q=(t*.3)%1;g.fillStyle='#fff';g.fillRect(q*W,60+q*40,4,2)}
});})();
