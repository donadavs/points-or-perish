(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'fairground',name:'The Carnival of Chaos',
draw(){K.grad(['#ffafcc','#ffe5ec']);cloud(120,70,.8);
 const cx=760,cy=220;for(let k=0;k<12;k++){const a=k/12*Math.PI*2;ln(cx,cy,cx+Math.cos(a)*150,cy+Math.sin(a)*150,2,'#6c757d')}shp(ell(cx,cy,150,150,40),null,4,false,'#6c757d');
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2,x=cx+Math.cos(a)*150,y=cy+Math.sin(a)*150;shp(rr(x-16,y,32,24,4),['#e63946','#ffbe0b','#3a86ff','#06d6a0'][k%4],2)}ln(cx-60,430,cx,cy,5,'#495057');ln(cx+60,430,cx,cy,5,'#495057');
 for(const[x,w,c]of[[60,220,'#e63946'],[300,260,'#3a86ff']]){for(let k=0;k<6;k++){g.fillStyle=k%2?c:'#fff';g.beginPath();g.moveTo(x+w/2,170);g.lineTo(x+k*w/6,300);g.lineTo(x+(k+1)*w/6,300);g.fill()}shp([[x+w/2,170],[x,300],[x+w,300]],null,3,false);shp(rr(x,300,w,130,0),c,3);shp(rr(x+w/2-30,350,60,80,30),'#3c0d16',3);ln(x+w/2,170,x+w/2,140,3);shp([[x+w/2,140],[x+w/2+26,148],[x+w/2,156]],'#ffd23f',2)}
 for(let x=20;x<W;x+=60){const y=120+Math.sin(x*.02)*10;shp(ell(x,y,7,7,8),['#ffbe0b','#ff006e','#06d6a0'][(x/60|0)%3],1.5)}
 K.ground(430,'#e9c46a');for(let x=0;x<W;x+=70)ln(x,440,x+40,520,2,'#d4a373')},
anim(t){for(let k=0;k<4;k++){const x=((t*30+k*240)%(W+80))-40,y=380-Math.abs(Math.sin(t*2+k))*20;shp(ell(x,y,14,18,10),['#ff006e','#3a86ff','#ffbe0b','#06d6a0'][k],2);ln(x,y+18,x+4,y+50,1.5)}}
});})();
