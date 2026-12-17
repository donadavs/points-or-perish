(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'city_street',name:'Studio City',
draw(){K.grad(['#90e0ef','#e0fbfc']);cloud(140,70,.7);
 for(const[x,w,h,c]of[[-10,120,300,'#6c757d'],[100,90,360,'#adb5bd'],[180,140,260,'#8d99ae'],[700,110,340,'#adb5bd'],[800,170,280,'#6c757d']]){shp(rr(x,440-h,w,h,0),c,3);for(let y=440-h+20;y<420;y+=40)for(let xx=x+14;xx<x+w-20;xx+=30)shp(rr(xx,y,16,22,1),'#e0fbfc',1.5)}
 shp(rr(330,170,360,270,4),'#3a0ca3',4);shp(rr(330,170,360,60,4),'#7209b7',4);txt('STUDIO CITY TV',510,214,34,'#ffd23f','center',4);
 shp(rr(470,340,80,100,3),'#14213d',3);for(let k=0;k<5;k++)shp(ell(360+k*70,280,14,14,10),['#ff006e','#ffbe0b','#06d6a0','#3a86ff','#ff006e'][k],2);
 ln(300,440,300,330,4,'#333');shp(ell(300,320,14,24,10),'#222',3);shp(ell(300,312,5,5,8),'#e63946',0);shp(ell(300,328,5,5,8),'#06d6a0',0);
 K.ground(440,'#6c757d');for(let x=0;x<W;x+=90)shp(rr(x,486,50,8,2),'#fff',0);shp(rr(-10,430,W+20,14,0),'#adb5bd',2)},
anim(t){const x=((t*120)%(W+300))-150;shp(rr(x,450,120,40,10),'#ffbe0b',3);shp(rr(x+70,440,40,22,6),'#e0fbfc',2);shp(ell(x+25,492,12,12,10),'#222',2);shp(ell(x+95,492,12,12,10),'#222',2)}
});})();
