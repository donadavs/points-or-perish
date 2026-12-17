(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'ice_cave',name:'The Crystal Ice Cave',indoor:true,tod:'day',
trip:'We fell through a snowbank and landed in a glittering ice cave. It is pretty, and also very, very cold.',
lines:['My teeth are chattering in alphabetical order.','These crystals are so shiny I can see my own reflection. Hello, me!','Nobody lick the walls. I mean it.'],
draw(){K.radial(480,240,600,'#e0fbfc','#3d5a80');
 for(let k=0;k<12;k++){const x=k*84,h=70+(k*37)%110;shp([[x,-10],[x+42,h],[x+84,-10]],k%2?'#98c1d9':'#cfe8ef',3)}
 for(const[x,h,c]of[[120,200,'#bde0fe'],[180,130,'#a2d2ff'],[720,240,'#cdb4db'],[800,160,'#bde0fe'],[860,110,'#a2d2ff']]){shp([[x-28,430],[x-18,430-h*.7],[x,430-h],[x+18,430-h*.7],[x+28,430]],c,3);ln(x,430-h,x,430,1.5,'#fff')}
 K.ground(430,'#e0fbfc');for(let x=0;x<W;x+=120)ln(x,460,x+80,450,2,'#98c1d9')},
anim(t){for(let k=0;k<6;k++){const p=[[120,250],[720,210],[800,290],[180,320],[860,330],[400,120]][k];if(Math.floor(t*2+k*.7)%3===0)K.star(p[0],p[1],10,'#fff',1.5)}}
});})();
