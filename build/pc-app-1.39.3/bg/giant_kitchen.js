(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'giant_kitchen',name:'A Giant\'s Kitchen',indoor:true,tod:'day',
trip:'We climbed a beanstalk to film a nature special and ended up on a giant\'s kitchen counter. Use your inside voices.',
lines:['That spoon could fit our whole team in it. With room for a pool.','I found a crumb. It is bigger than my head. I am keeping it.','Shh! I hear footsteps. VERY big footsteps.'],
draw(){K.fill('#fff1d0');for(let x=0;x<W;x+=160)for(let y=0;y<330;y+=160)shp(rr(x,y,160,160,0),null,2,true,'#e9c46a');
 shp(rr(-60,40,360,300,30),'#e63946',5);shp(rr(-40,60,90,90,10),'#fff',3);txt('SALT',250,200,64,'#fff','center',6);
 shp(rr(480,-20,70,360,30),'#adb5bd',5);shp(ell(515,360,120,60,18),'#ced4da',5);
 shp(rr(700,130,280,210,20),'#ffb703',5);txt('JAM',840,240,60,'#9d0208','center',5);shp(rr(690,100,300,50,10),'#e9ecef',4);
 K.ground(430,'#a7c957');for(let x=0;x<W;x+=60)ln(x,430,x+40,H,2,'#6a994e');shp(ell(380,470,60,18,12),'#f4a261',3)},
anim(t){const r=K.seed(9);for(let k=0;k<5;k++){const y=(t*30+r()*400)%420;g.fillStyle='#fff8';g.fillRect(100+k*180,y,3,3)}}
});})();
