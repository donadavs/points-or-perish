(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'inside_whale',name:'Inside a Whale',indoor:true,tod:'day',
trip:'We went on a whale watching trip. The whale was also watching. Then the whale said "gulp". We are inside the whale now.',
lines:['It smells like a hundred-year-old tuna sandwich in here.','Let us make the whale sneeze! Everybody tickle the roof!','I built a little raft out of a lost umbrella. Who wants to sail?'],
draw(){K.radial(480,260,600,'#6c4675','#1c0f22');
 for(let k=0;k<10;k++){const x=k*100+10;ln(x,-10,x+20,120,10,'#3a2340');ln(x+20,120,x+60,40,8,'#3a2340')}
 shp([[-10,0],[200,60],[480,40],[760,60],[970,0]],null,6,false,'#9d6b9f');
 shp([[-10,360],[W+10,350],[W+10,440],[-10,440]],'#2a6f97',3);for(let x=0;x<W;x+=80)shp([[x,370],[x+40,364],[x+80,370]],null,2,false,'#a9d6e5');
 shp([[300,370],[460,370],[440,340],[320,340]],'#8b5a2b',3);ln(380,340,380,260,4,'#6d4c41');shp([[384,262],[430,300],[384,320]],'#fff',2);
 g.fillStyle='rgba(255,210,120,.18)';g.beginPath();g.ellipse(380,300,140,100,0,0,Math.PI*2);g.fill();
 shp(rr(600,300,40,50,6),'#ffd166',2);txt('...',620,326,22,'#111');K.ground(440,'#5c3a63')},
anim(t){for(let k=0;k<3;k++){const q=(t*.3+k/3)%1;shp(ell(620,290-q*120,6+q*8,6+q*8,8),'rgba(255,255,255,.2)',1.5,true,'#d7b5d9')}}
});})();
