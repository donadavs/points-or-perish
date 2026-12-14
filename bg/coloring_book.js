(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'coloring_book',name:'Inside a Coloring Book',indoor:true,tod:'day',
trip:'Someone left the crayons open and we fell into a coloring book. Nothing has color yet. We have to stay inside the lines.',
lines:['Hey! Somebody colored me in purple! I did not ask for purple!','Do NOT go outside the lines. That is the one rule.','I am going to color the sun green. It is my page now.'],
draw(){K.fill('#fffdf5');for(let y=20;y<H;y+=28)ln(0,y,W,y,1,'#dde7f5');ln(70,0,70,H,2,'#f4a6a6');
 shp(ell(820,100,50,50,16),null,4);for(let k=0;k<8;k++){const a=k*.785;ln(820+Math.cos(a)*62,100+Math.sin(a)*62,820+Math.cos(a)*86,100+Math.sin(a)*86,4)}
 shp(rr(200,240,220,190,4),null,4);shp([[180,244],[310,140],[440,244]],null,4);shp(rr(280,340,60,90,4),null,4);shp(rr(220,270,50,40,2),null,3);shp(rr(350,270,50,40,2),null,3);
 tree(620,432,1.1,null);hills(410,14,null,3);
 shp([[200,240],[310,140],[420,240]],'#ff595e',0);g.globalAlpha=.85;for(let k=0;k<18;k++)ln(205+k*6,240,250+k*4,175+k*3,5,'#ff595e');g.globalAlpha=1;
 shp(ell(620,340,40,36,12),null,0);for(let k=0;k<8;k++)ln(590+k*8,330,620+k*6,300+(k%2)*80,6,'rgba(106,191,75,.8)');
 for(const[x,c]of[[780,'#ff595e'],[820,'#1982c4'],[860,'#ffca3a']]){g.save();g.translate(x,420);g.rotate(-.5);shp(rr(-10,-90,20,90,2),c,3);shp([[-10,-90],[0,-110],[10,-90]],c,3);g.restore()}},
anim(t){const q=(t*.25)%1;g.globalAlpha=.6;ln(230,300+q*90,260,300+q*90,6,'#ffca3a');g.globalAlpha=1}
});})();
