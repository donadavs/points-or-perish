(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'inside_tv',name:'Inside the TV',indoor:true,tod:'day',
trip:'Somebody sat on the remote, and now the whole cast is stuck inside the TV. Stay tuned.',
lines:['Hello, people watching at home! Can you please change the channel? We want out.','I can see your living room from here. Nice couch.','Wait, are we on a cooking show now? Where did this whisk come from?'],
draw(){K.fill('#2b2b2b');const cols=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];cols.forEach((c,k)=>{g.fillStyle=c;g.fillRect(k*W/7,0,W/7+1,330)});
 for(let k=0;k<7;k++){g.fillStyle=['#0000c0','#111','#c000c0','#111','#00c0c0','#111','#c0c0c0'][k];g.fillRect(k*W/7,330,W/7+1,40)}
 shp(ell(480,170,110,110,24),'rgba(255,255,255,.25)',4);txt('PLEASE STAND BY',480,170,34,'#fff','center',5);
 K.ground(430,'#3a3a3a');for(let x=0;x<W;x+=90)ln(x,440,x+50,500,3,'#555');
 shp(rr(-10,-10,W+20,34,0),'#5a3e2b',4);shp(rr(-10,H-24,W+20,34,0),'#5a3e2b',4);shp(rr(-10,-10,30,H+20,0),'#5a3e2b',4);shp(rr(W-20,-10,30,H+20,0),'#5a3e2b',4)},
anim(t){const r=K.seed(Math.floor(t*12)%30+1);g.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<40;k++)g.fillRect(r()*W,r()*420,3,2);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,(t*90)%H,W,10)}
});})();
