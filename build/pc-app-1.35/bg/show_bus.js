(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'show_bus',name:'The Show Bus',
draw(){K.grad(['#8ecae6','#f1faee']);cloud(200,70);cloud(640,90,.8);hills(300,26,'#95d5b2',1);hills(340,18,'#74c69d',3);
 K.ground(380,'#6c757d');for(let x=0;x<W;x+=100)shp(rr(x,420,60,8,2),'#ffd23f',0);shp(rr(-10,470,W+20,80,0),'#a7c957',3);
 shp(rr(160,220,620,180,24),'#ffbe0b',4);for(let x=200;x<700;x+=80)shp(rr(x,240,64,60,6),'#caf0f8',3);shp(rr(700,240,60,120,6),'#caf0f8',3);
 shp(rr(160,320,620,16,0),'#e63946',2);txt('POINTS OR PERISH TOUR',440,372,30,'#1d3557','center',0);
 for(const x of[260,640])shp(ell(x,400,38,38,16),'#222',4)},
anim(t){g.fillStyle='rgba(255,255,255,.7)';for(let k=0;k<3;k++){const p=(t*1.2+k/3)%1;g.beginPath();g.arc(150-p*90,380-p*20,6+p*12,0,7);g.fill()}
 for(let x=-((t*300)%100);x<W;x+=100)shp(rr(x,420,60,8,2),'#ffd23f',0)}
});})();
