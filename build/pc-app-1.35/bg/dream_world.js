(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'dream_world',name:'The Dream World',tod:'night',nosnow:true,
trip:'Everybody fell asleep during the rules, so the show is happening inside a dream. Nothing here makes sense, which is normal for us.',
lines:['Why is the moon wearing a sleeping cap?','I am standing on a cloud made of pillows. Ten out of ten.','The stairs go nowhere. I climbed them anyway. Twice.'],
draw(){K.grad(['#2b1b5a','#7b5ea7','#f5b5d8']);K.dots(60,'#fff',300,3,4);
 shp(ell(780,110,60,60,18),'#fff3b0',3);shp(ell(805,95,52,52,18),'#7b5ea7',0);shp([[740,60],[790,30],[830,60]],'#4361ee',3);shp(ell(832,30,10,10,8),'#fff',2);
 for(let k=0;k<6;k++)shp(rr(120+k*44,330-k*40,60,16,4),'#ffc8dd',3);
 for(const[x,y,s]of[[480,140,1],[600,240,.7]]){shp(ell(x,y,38*s,38*s,14),'#fff',3);ln(x,y,x,y-24*s,3);ln(x,y,x+16*s,y+6*s,3);shp([[x-20*s,y+34*s],[x-10*s,y+60*s],[x,y+36*s]],'#fff',3)}
 for(let k=0;k<5;k++)cloud(80+k*210,440+(k%2)*10,1.6);K.ground(452,'#fde2f3',0)},
anim(t){for(let k=0;k<5;k++){const x=(k*200+t*30)%W,y=80+Math.sin(t+k)*30+k*20;txt('z',x,y,20+k*4,'rgba(255,255,255,.8)')}}
});})();
