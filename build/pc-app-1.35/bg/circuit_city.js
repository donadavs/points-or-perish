(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'circuit_city',name:'Inside the Computer',indoor:true,tod:'day',
trip:'Someone clicked the wrong button and we all got downloaded into a computer. Please wait while we are loading.',
lines:['I feel like a file. A very confused file.','Do not open that folder! It is full of cat videos!','Error, error! I mean, this is fun!'],
draw(){K.fill('#06281e');for(let x=0;x<W;x+=40)ln(x,0,x,H,1,'#0b4a36');for(let y=0;y<H;y+=40)ln(0,y,W,y,1,'#0b4a36');
 const r=K.seed(11);for(let k=0;k<26;k++){const x=r()*W,y=r()*400;ln(x,y,x+(r()-.5)*240,y,3,'#20c997');ln(x,y,x,y+(r()-.5)*160,3,'#20c997')}
 for(let k=0;k<6;k++){const x=40+k*160,h=90+(k*37)%120;shp(rr(x,430-h,120,h,4),'#222',3);for(let j=0;j<5;j++){ln(x+12+j*24,430-h,x+12+j*24,430-h-14,3,'#adb5bd')}txt(['CPU','RAM','ROM','GPU','I/O','USB'][k],x+60,430-h/2,24,'#20c997')}
 K.ground(430,'#0d3b2e');for(let x=0;x<W;x+=30)shp(rr(x,450,18,8,2),'#ffd23f',0)},
anim(t){for(let k=0;k<8;k++){const q=(t*.5+k/8)%1;g.fillStyle='#b9fbc0';g.fillRect(q*W,100+k*40,10,4)}}
});})();
