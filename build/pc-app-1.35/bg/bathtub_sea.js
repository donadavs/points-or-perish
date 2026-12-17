(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'bathtub_sea',name:'The Bathtub Ocean',indoor:true,tod:'day',
trip:'We shrank to the size of a jellybean and somebody ran a bath. We are sailing the great bathtub ocean.',
lines:['That rubber duck is the size of a cruise ship!','I am surfing on a bubble. A BUBBLE!','Nobody pull the plug. NOBODY pull the plug.'],
draw(){K.fill('#e0f2f1');for(let x=0;x<W;x+=80)for(let y=0;y<300;y+=80)shp(rr(x,y,80,80,0),null,2,true,'#b2dfdb');
 shp(rr(-10,240,W+20,40,20),'#fff',4);
 shp([[-10,280],[W+10,280],[W+10,440],[-10,440]],'#4fc3f7',3);for(let x=0;x<W;x+=60)shp([[x,296],[x+30,290],[x+60,296]],null,2,false,'#fff');
 shp(ell(680,260,110,70,18),'#ffd23f',5);shp(ell(760,190,60,56,16),'#ffd23f',5);shp([[810,190],[860,200],[812,212]],'#f77f00',4);shp(ell(770,178,10,12,8),'#111',0);shp(ell(640,250,40,24,12),'#ffc300',3);
 shp(rr(60,120,30,140,6),'#adb5bd',4);shp(rr(40,110,90,24,8),'#ced4da',4);
 K.ground(440,'#fff');for(let x=0;x<W;x+=50)ln(x,440,x,H,1.5,'#cfd8dc')},
anim(t){for(let k=0;k<12;k++){const x=(k*83+t*14)%W,y=270-((t*20+k*30)%200);shp(ell(x,y,8+k%4*4,8+k%4*4,10),'rgba(255,255,255,.3)',2,true,'#90caf9')}}
});})();
