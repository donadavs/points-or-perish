(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'toy_box',name:'Inside the Toy Box',indoor:true,tod:'day',
trip:'Someone closed the lid on us during hide and seek. Welcome to the inside of the toy box.',
lines:['That wind-up soldier keeps saluting me. I saluted back. We are friends now.','Building blocks! I am going to build a tower taller than the lid!','Shh, do not wake up the jack-in-the-box.'],
draw(){K.fill('#c9a66b');for(let x=0;x<W;x+=24)ln(x,0,x+10,430,1.5,'#b08a57');shp(rr(-10,-10,W+20,40,0),'#8d6e43',4);
 const bl=(x,y,s,c,l)=>{shp(rr(x,y,s,s,4),c,4);txt(l,x+s/2,y+s/2,s*.6,'#fff','center',4)};bl(40,330,100,'#e63946','A');bl(140,330,100,'#457b9d','B');bl(90,230,100,'#2a9d8f','C');bl(760,350,80,'#f4a261','D');
 shp([[600,430],[640,300],[680,430]],'#ffd23f',4);shp(ell(640,300,50,16,14),'#ff595e',4);ln(640,284,640,250,5);
 shp(rr(360,260,110,170,6),'#ff70a6',4);shp(rr(380,200,70,70,30),'#fff',4);K.eyes(415,232,1);shp([[400,190],[415,150],[430,190]],'#ffd670',3);
 shp(rr(860,260,40,170,6),'#1d3557',4);shp(ell(880,240,22,22,12),'#ffcdb2',3);shp(rr(860,200,40,30,4),'#c1121f',3);
 K.ground(430,'#a47148');shp(ell(240,480,40,40,16),'#06d6a0',3);ln(200,480,280,480,3)},
anim(t){const a=Math.sin(t*6)*.3;g.save();g.translate(640,300);g.rotate(a);shp(ell(0,0,50,16,14),'#ff595e',4);g.restore()}
});})();
