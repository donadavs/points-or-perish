(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'upside_down',name:'The Upside-Down World',tod:null,nosnow:true,
trip:'We walked through a very strange door and now the sky is down there and the ground is up here. Try not to fall upward.',
lines:['My hair is fine. Wait, I do not have hair. Never mind.','The clouds are under my feet. I feel like a bird. An upside-down bird.','Everybody hold onto the grass so we do not fall into the sky!'],
flip:{ceil:110},   /* the ground is the ceiling at y=110: walkers hang upside down from it, floaters may stay right side up */
draw(){K.grad(['#bde8ff','#7ad3f7','#4fb3e8']);
 shp([[-10,-10],[W+10,-10],[W+10,96],[-10,96]],'#8d6e63',3);shp([[-10,96],[W+10,96],[W+10,112],[-10,112]],'#6abf4b',3);for(let x=10;x<W;x+=37)ln(x,112,x+4,122+(x*7)%10,2,'#4f9a36');
 for(const[x,s,c]of[[60,.8,'#4caf50'],[230,1,'#2e7d32'],[700,.9,'#43a047'],[900,.7,'#4caf50']]){g.save();g.translate(x,110);g.scale(1,-1);tree(0,0,s,c);g.restore()}
 g.save();g.translate(470,110);g.scale(1,-1);shp(rr(-60,-120,120,120,2),'#ffd166',3);shp([[-74,-118],[0,-170],[74,-118]],'#e63946',3);shp(rr(-14,-60,28,60,2),'#6d4c41',2);shp(rr(28,-90,24,24,2),'#bde0fe',2);g.restore();
 g.save();g.translate(590,110);g.scale(1,-1);ln(0,0,0,60,4,'#6d4c41');shp(rr(-40,40,80,30,4),'#fffdf5',3);g.restore();g.save();g.translate(590,165);g.rotate(Math.PI);txt('SKY',0,0,18,'#111');g.restore();
 for(let k=0;k<6;k++)cloud(70+k*170,300+(k%2)*80+(k%3)*20,1.2);shp(ell(860,470,46,46,16),'#ffd23f',3);
 for(let k=0;k<8;k++){const a=k*.785;ln(860+Math.cos(a)*58,470+Math.sin(a)*58,860+Math.cos(a)*78,470+Math.sin(a)*78,3,'#ffb703')}},
anim(t){const y=420-((t*30)%280);shp(ell(330,y,10,14,8),'#ffca3a',2);ln(330,y+14,330,y+30,1.5)}
});})();
