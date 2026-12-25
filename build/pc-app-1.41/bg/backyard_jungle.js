(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'backyard_jungle',name:'Shrunk in the Backyard',tod:null,
trip:'Oops. The shrink ray went off. We are now the size of a peanut and this is the backyard. It is HUGE.',
lines:['That blade of grass is taller than a building!','Is that a ladybug or a flying car? Either way, I want a ride.','Nobody step on us! We are down here!'],
draw(){K.grad(['#9ae6ff','#e0fbff']);shp(ell(860,90,50,50,16),'#ffd23f',3);
 shp(rr(560,40,360,260,10),'#ff595e',5);for(let k=0;k<8;k++)shp(ell(600+k*42,120+(k%3)*50,14,14,10),'#111',0);txt('a giant ball?',740,320,20,'#555');
 const r=K.seed(21);for(let k=0;k<26;k++){const x=r()*W,h=200+r()*230,b=(r()-.5)*60;shp([[x-12,436],[x+b,436-h],[x+12,436]],['#2d6a4f','#40916c','#52b788'][k%3],3)}
 shp(ell(250,430,70,40,14),'#c1121f',3);ln(250,392,250,468,3);for(const[x,y]of[[220,415],[280,420],[235,445],[270,448]])shp(ell(x,y,9,9,8),'#111',0);shp(ell(250,392,22,16,10),'#111',2);
 K.ground(436,'#7f5539');for(let k=0;k<14;k++)shp(ell(r()*W,460+r()*70,10+r()*10,7,8),'#9c6644',2)},
anim(t){const x=((t*40)%(W+100))-50;g.fillStyle='#111';for(let k=0;k<5;k++){const ax=x-k*26;shp(ell(ax,470+Math.sin(t*12+k)*2,8,6,8),'#3b2b2b',2);shp(ell(ax+10,468,5,5,8),'#3b2b2b',2)}}
});})();
