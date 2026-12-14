(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'wild_west',name:'A Wild West Town',tod:null,nosnow:true,
trip:'Our tour bus took a wrong turn at a cactus and drove right into an old wild west town. Yeehaw, I guess.',
lines:['This town ain\'t big enough for the both of us. So I will scoot over.','A tumbleweed just rolled past and I think it winked.','Howdy, partner! Sorry, I do not know why I said that.'],
draw(){K.grad(['#ff9f1c','#ffe8b6']);shp(ell(480,330,90,90,20),'#ffbf69',0);hills(330,20,'#e09f3e',2);
 const fr=(x,w,h,c,t)=>{shp(rr(x,430-h,w,h,0),c,4);shp(rr(x-10,430-h-40,w+20,44,0),c,4);txt(t,x+w/2,430-h-18,24,'#fff','center',4);shp(rr(x+w/2-26,430-80,52,80,0),'#5c3d1e',3);ln(x+w/2,350,x+w/2,430,2)};
 fr(30,200,200,'#a0522d','SALOON');fr(320,170,160,'#8b5a2b','GENERAL STORE');fr(720,190,190,'#b5651d','SHERIFF');
 for(let x=0;x<W;x+=24)ln(x,430,x,410,3,'#6d4c41');
 shp(rr(580,330,24,100,10),'#2a9d8f',3);shp(rr(554,350,18,40,8),'#2a9d8f',3);shp(rr(612,340,18,40,8),'#2a9d8f',3);
 K.ground(430,'#e9c46a')},
anim(t){const x=((t*90)%(W+120))-60,a=t*5;g.save();g.translate(x,450);g.rotate(a);shp(ell(0,0,24,22,10),null,3,true,'#b08968');ln(-18,-8,18,10,2,'#b08968');ln(-14,12,16,-12,2,'#b08968');g.restore()}
});})();
