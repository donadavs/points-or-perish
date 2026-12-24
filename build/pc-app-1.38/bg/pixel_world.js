(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'pixel_world',name:'Inside a Video Game',tod:'day',nosnow:true,
trip:'We got sucked into an old video game. Everything is made of squares now, including our feelings.',
lines:['I just found a coin floating in the air. Is that normal?','Why do I hear bleep bloop music every time I jump?','If I fall in a hole, do I lose a life? Asking for a friend.'],
draw(){K.grad(['#ff8fab','#ffc6a8','#ffe5b4']);const sq=(x,y,s,c)=>{g.fillStyle=c;g.fillRect(x,y,s,s)};
 for(let k=0;k<6;k++){const y=60+k*20;g.fillStyle=['#ff6f91','#ff8fa3','#ffa8b5','#ffc2c8','#ffd6d6','#ffe8e0'][k];g.fillRect(0,y,W,20)}
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<=10)sq(760+i*16,110+j*16,16,'#fff3b0');
 for(let k=0;k<5;k++){const x=40+k*200,h=4+(k%3)*2;for(let j=0;j<h;j++)for(let i=0;i<3;i++)sq(x+i*20-20,430-(j+1)*20,20,j===h-1?'#7b2cbf':'#9d4edd')}
 for(let k=0;k<5;k++){const x=300+k*40,c=k%2?'#4cc9f0':'#80ffdb';g.fillStyle=c;g.fillRect(x,270,40,40);g.strokeStyle='#111';g.lineWidth=3;g.strokeRect(x,270,40,40);if(k%2)txt('+',x+20,289,30,'#fff','center',3)}
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(!(i===0&&j===0)&&!(i===4&&j===0)&&!(i===2&&j===0)&&j-Math.abs(i-2)<3)sq(620+i*14,360+j*14,14,'#ff4d6d');
 for(let x=0;x<W;x+=32)for(let y=430;y<H;y+=32){g.fillStyle=y===430?'#06d6a0':'#118ab2';g.fillRect(x,y,32,32);g.strokeStyle='#073b4c';g.lineWidth=2;g.strokeRect(x,y,32,32)}
 txt('PTS 000300',120,30,22,'#fff','center',3);txt('HEARTS x3',820,30,22,'#fff','center',3)},
anim(t){const y=220+Math.abs(Math.sin(t*3))*-20;g.fillStyle='#ffd60a';g.fillRect(500,y,16,16);g.fillStyle='#fff';g.fillRect(504,y+4,4,4)}
});})();
