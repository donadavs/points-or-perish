(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'cloud_kingdom',name:'The Cloud Kingdom',tod:null,nosnow:true,
trip:'We flew a hot air balloon a little too high and landed in a kingdom made of clouds. Please do not jump. It is a long way down.',
lines:['I am walking on a cloud! Literally!','The castle is made of fluffy stuff. I just ate a little bit of a tower.','Is that a rainbow bridge? Dibs on walking on the purple part.'],
draw(){K.grad(['#8ecae6','#d8f3ff','#ffe5ec']);
 const arc=(r,c)=>{g.beginPath();g.arc(240,440,r,Math.PI,0);g.lineWidth=18;g.strokeStyle=c;g.stroke()};['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93'].forEach((c,k)=>arc(220-k*18,c));
 shp(rr(600,170,220,200,8),'#fff',4);for(let k=0;k<3;k++){shp(rr(590+k*95,110,50,100,6),'#fff',4);shp([[585+k*95,112],[615+k*95,60],[645+k*95,112]],'#ffafcc',4)}shp(rr(686,290,50,80,24),'#bde0fe',3);
 ln(615,60,615,36,3);shp([[615,36],[640,44],[615,52]],'#ffd23f',2);
 for(let k=0;k<8;k++)cloud(k*130,410+(k%2)*16,1.8);K.ground(440,'#fff',0)},
anim(t){cloud(((t*20)%(W+200))-100,120,.8);cloud(((t*12+400)%(W+200))-100,60,.6)}
});})();
