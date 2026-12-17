(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'rainbow_road',name:'Above the Rainbow',tod:'night',indoor:true,
trip:'We slid down a shooting star and landed on a giant rainbow floating in space. Do not look down. Okay, look down a little. Wow.',
lines:['Which color is the fastest? I am taking the yellow lane.','I can see the stars from up close. They are smaller than I thought.','If we slide off the end, do we get a pot of gold?'],
draw(){K.grad(['#03071e','#240046','#3c096c']);K.dots(120,'#fff',H,2,13);K.star(120,90,16,'#ffd23f');K.star(860,180,12,'#fff3b0');
 const cols=['#ff595e','#ff924c','#ffca3a','#8ac926','#1982c4','#6a4c93'];
 cols.forEach((c,k)=>{shp([[-20,520-k*16],[300,440-k*16],[660,460-k*16],[W+20,400-k*16],[W+20,416-k*16],[660,476-k*16],[300,456-k*16],[-20,536-k*16]],c,2)});
 shp(ell(760,110,46,46,16),'#e9c46a',3);shp(ell(740,100,10,10,8),'#cfa63a',0);shp(ell(780,126,14,14,8),'#cfa63a',0)},
anim(t){const q=(t*.25)%1;g.fillStyle='#fff';const x=q*W,y=60+q*120;g.fillRect(x,y,3,3);ln(x,y,x-40,y-12,2,'rgba(255,255,255,.6)')}
});})();
