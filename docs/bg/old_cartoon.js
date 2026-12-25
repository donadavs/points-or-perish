(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'old_cartoon',name:'Inside an Old Cartoon',indoor:true,tod:'day',
trip:'We fell into a very, very old cartoon. Everything is black and white, and the trees are dancing for some reason.',
lines:['Why is everything gray? Where did my colors go?','The trees are dancing. Should we dance? I feel like we should dance.','Whoever is playing the piano, please play something less bouncy.'],
draw(){K.fill('#e8e4d8');shp(ell(480,120,60,60,18),'#fff',4);K.eyes(470,112,1.4,'#fff');ln(455,140,505,140,3);shp([[455,140],[480,155],[505,140]],null,3,false);
 hills(320,30,'#bdb8a8',1);hills(380,26,'#9c988a',4);
 for(let k=0;k<4;k++){const x=100+k*250;shp(rr(x-10,300,20,130,8),'#555',3);K.blob(x,280,56,'#777',4,12,k+3);K.eyes(x,280,1,'#fff')}
 K.ground(430,'#cfcabb');for(let x=0;x<W;x+=50)ln(x,440,x+20,470,2,'#777');
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,W,16);g.fillRect(0,H-16,W,16)},
anim(t){const r=K.seed(Math.floor(t*10)%20+1);g.fillStyle='rgba(60,50,40,.35)';for(let k=0;k<12;k++)g.fillRect(r()*W,r()*H,2,2);g.fillRect(r()*W,0,1.5,H);
 const k=Math.floor(t*3)%4,x=100+k*250;g.globalAlpha=.25;g.fillStyle='#000';g.fillRect(x-60,220,120,10);g.globalAlpha=1}
});})();
