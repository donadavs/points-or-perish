(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'mirror_maze',name:'The Hall of Mirrors',indoor:true,tod:'day',
trip:'We wandered into the funhouse hall of mirrors at the fair and now nobody can find the way out. There are so many of us!',
lines:['I look so TALL in this one!','Which one of me is the real me? Hello? Hi! Hello!','I just waved at myself and myself did not wave back. Concerning.'],
draw(){K.fill('#ffcad4');for(let x=0;x<W;x+=48){g.fillStyle='#f4acb7';g.fillRect(x,0,24,430)}
 for(let k=0;k<5;k++){const x=30+k*190,w=150;shp(rr(x,60,w,370,60),'#ffd166',5);const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#cfe8ff');gr.addColorStop(.5,'#ffffff');gr.addColorStop(1,'#a9cfee');g.fillStyle=gr;g.beginPath();g.ellipse(x+w/2,245,w/2-14,170,0,0,Math.PI*2);g.fill();ln(x+40,120,x+20,260,4,'rgba(255,255,255,.9)');
  const sx=[1.4,.6,1,1.8,.8][k],sy=[.7,1.5,1,.5,1.2][k];shp(ell(x+w/2,280,26*sx,40*sy,14),'rgba(120,100,180,.35)',0)}
 shp(rr(-10,10,W+20,30,0),'#8338ec',4);for(let k=0;k<16;k++)shp(ell(30+k*60,25,8,8,8),k%2?'#ffbe0b':'#fff',2);
 tiles('#fff','#111')},
anim(t){const x=(t*120)%W;g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x,60,20,370)}
});})();
