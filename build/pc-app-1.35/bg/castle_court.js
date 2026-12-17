(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'castle_court',name:'The Castle Courtyard',tod:null,
trip:'The time machine sputtered and parked us in the Middle Ages. Everybody bow to the nearest goat.',
lines:['I have been knighted! Sir Me of the Show!','There are no phones here. How do they tell each other jokes?','The drawbridge is up. We live here now, I guess.'],
draw(){K.grad(['#90e0ef','#caf0f8']);cloud(200,80);cloud(700,60,.8);
 shp(rr(120,120,720,310,0),'#adb5bd',4);for(let x=120;x<840;x+=48)shp(rr(x,100,30,24,0),'#adb5bd',3);
 for(const x of[60,820]){shp(rr(x,60,100,370,0),'#9ca3af',4);shp([[x-10,62],[x+50,-10],[x+110,62]],'#3a86ff',4);ln(x+50,-10,x+50,-40,3);shp([[x+50,-40],[x+80,-32],[x+50,-24]],'#ff006e',2)}
 shp(rr(390,250,180,180,90),'#6d4c41',4);for(let x=410;x<560;x+=26)ln(x,262,x,430,3,'#4a3428');
 for(const[x,y]of[[220,200],[660,200]])shp(rr(x,y,40,60,20),'#1d3557',3);
 shp(rr(230,300,30,130,4),'#c1121f',2);shp(rr(700,300,30,130,4),'#ffd23f',2);
 K.ground(430,'#a68a64');for(let x=0;x<W;x+=50)for(let y=440;y<H;y+=30)shp(rr(x+(y%60?25:0),y,48,28,4),null,1.5,true,'#7f6550')}
});})();
