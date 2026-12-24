(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'brain',name:'Brain Headquarters',indoor:true,tod:'day',
trip:'Thanks to a very tiny submarine, we are now inside somebody\'s brain. Please do not touch any of the thoughts.',
lines:['So THIS is where the ideas come from.','I just stepped on a memory of a birthday cake. It was delicious.','Somebody find the switch that says "pay attention".'],
draw(){K.radial(480,270,560,'#ffc2d4','#b5179e');
 for(let k=0;k<9;k++){const y=30+k*44;shp(Array.from({length:14},(_,i)=>[i*75-20,y+Math.sin(i*1.3+k)*18]),null,6,false,'#e05799')}
 const r=K.seed(5);for(let k=0;k<7;k++){const x=80+k*130,y=120+r()*160;shp(ell(x,y,20,20,10),'#fff3b0',3);for(let j=0;j<4;j++){const a=j*1.6+k;ln(x,y,x+Math.cos(a)*70,y+Math.sin(a)*60,3,'#ffd6ff')}}
 K.ground(432,'#d0a3ff');for(let x=0;x<W;x+=60)ln(x,436,x+30,470,2,'#9d4edd')},
anim(t){const r=K.seed(5);for(let k=0;k<7;k++){const x=80+k*130,y=120+r()*160;if(Math.floor(t*3+k*1.7)%3===0){shp(ell(x,y,28,28,10),null,3,true,'#ffee32');ln(x,y,x+((k%2)?60:-60),y-40,3,'#ffee32')}}}
});})();
