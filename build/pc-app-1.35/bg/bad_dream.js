(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'bad_dream',name:'A Bad Dream',tod:'night',indoor:true,
trip:'Somebody ate cheese before bed, so now we are all in a bad dream. Do not worry. It is only a little spooky.',
lines:['Why is the hallway getting longer?','I do not like those eyes in the dark. Wave hello, maybe they are friendly?','Okay, everybody pinch yourself on three. One, two...'],
draw(){K.radial(480,330,600,'#3c2a5a','#0c0718');
 shp([[300,0],[660,0],[560,420],[400,420]],'#22163a',3);for(let k=0;k<6;k++){const y=40+k*65,w=180-k*14;shp(rr(480-w/2-30,y,40,50,4),'#140c24',2);shp(rr(480+w/2-10,y,40,50,4),'#140c24',2)}
 shp(rr(460,330,40,90,4),'#ffd166',3);
 for(const[x,y,s]of[[90,120,1.2],[200,260,.9],[830,150,1.1],[720,300,.8],[880,330,1]])K.eyes(x,y,s,'#fff3b0');
 for(let k=0;k<4;k++){const x=40+k*280;ln(x,440,x+20,180,8,'#1b1030');ln(x+20,260,x+80,200,5,'#1b1030');ln(x+20,300,x-40,240,5,'#1b1030')}
 K.ground(440,'#1b1030')},
anim(t){const b=Math.floor(t*.7)%4;g.fillStyle='rgba(12,7,24,.9)';const pos=[[90,120],[200,260],[830,150],[720,300],[880,330]][b];g.fillRect(pos[0]-20,pos[1]-10,40,20)}
});})();
