(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'stomach',name:'Inside a Tummy',indoor:true,tod:'day',
trip:'A shrink ray, a sandwich, and one very big gulp later, we are broadcasting from inside somebody\'s tummy.',
lines:['It is squishy in here. Why is it SO squishy?','I think I am standing on a pickle.','Do not touch the bubbling green pool. That is not a hot tub.'],
draw(){K.radial(480,250,620,'#ff9bb3','#a8324f');
 for(let k=0;k<7;k++){const y=40+k*55;shp([[-10,y],[160,y+30],[320,y-10],[480,y+25],[640,y-5],[800,y+28],[970,y]],null,4,false,'#c94a6b')}
 shp([[-10,300],[200,250],[420,280],[620,240],[800,270],[970,250],[970,560],[-10,560]],'#e86a8a',3);
 shp(ell(560,470,240,46,20),'#9be15d',3);for(let k=0;k<6;k++)shp(ell(400+k*60,465+(k%2)*12,12,7,8),'#c5f08a',2);
 shp(rr(120,380,110,60,10),'#f4a261',3);ln(130,400,220,400,3,'#e76f51');shp(ell(300,420,30,16,10),'#6abf4b',3);shp(rr(820,390,60,46,6),'#ffd166',3);
 K.ground(436,null,0)},
anim(t){for(let k=0;k<4;k++){const q=(t*.4+k/4)%1;shp(ell(420+k*70,470-q*40,5+q*6,5+q*6,8),null,2,true,'#4f8a2b')}}
});})();
