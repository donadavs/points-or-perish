(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'inside_clock',name:'Inside the Clock Tower',indoor:true,tod:'day',
trip:'We hid inside the big clock tower to win hide and seek. Now we are stuck in the gears. Tick tock.',
lines:['If I stand on this gear, do I make time go faster?','I have been here five minutes and it feels like five minutes. Exactly.','Every time it chimes I jump out of my skin.'],
draw(){K.radial(480,200,560,'#f6e7c1','#8a6a3b');
 const gear=(x,y,r,c,n)=>{const p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2,k=i%2?r:r*1.16;p.push([x+Math.cos(a)*k,y+Math.sin(a)*k])}shp(p,c,4);shp(ell(x,y,r*.3,r*.3,12),'#5c4320',3)};
 gear(160,140,100,'#c9a227',12);gear(360,90,60,'#b08d57',9);gear(800,180,130,'#d4af37',16);gear(560,300,80,'#c9a227',11);
 ln(-10,250,W+10,250,6,'#5c4320');shp(ell(480,0,180,120,24),'#fffdf5',4);txt('XII',480,96,28,'#111');
 K.ground(430,'#6d4c41');for(let x=0;x<W;x+=80)ln(x,430,x,H,2,'#4a3428')},
anim(t){g.save();g.translate(480,0);g.rotate(t*.5);ln(0,0,0,90,5,'#111');g.restore();g.save();g.translate(560,300);g.rotate(t);for(let j=0;j<3;j++)ln(0,0,Math.cos(j*2.1)*30,Math.sin(j*2.1)*30,4,'#5c4320');g.restore()}
});})();
