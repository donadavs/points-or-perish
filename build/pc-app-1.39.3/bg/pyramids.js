(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'pyramids',name:'Ancient Pyramids',tod:null,nosnow:true,
trip:'The time machine had sand in it, which is how we ended up in front of the ancient pyramids. Do not touch anything shiny.',
lines:['That is the biggest triangle I have ever seen!','I walked like this for a whole minute and now my arms are stuck.','There is sand in places I did not know I had.'],
draw(){K.grad(['#ffd166','#fff1d0']);shp(ell(840,100,46,46,16),'#fff',3);
 for(const[x,w,h,c]of[[420,520,300,'#e9c46a'],[120,300,170,'#f4d58d'],[700,260,150,'#f4d58d']]){shp([[x-w/2,430],[x,430-h],[x+w/2,430]],c,4);for(let j=1;j<6;j++){const y=430-h*j/6;ln(x-w/2*(1-j/6),y,x+w/2*(1-j/6),y,1.5,'#c9a227')}shp([[x,430-h],[x+w/2,430],[x+w/6,430]],'rgba(0,0,0,.12)',0)}
 shp(rr(390,360,60,70,30),'#6d4c41',3);
 for(let k=0;k<2;k++){const x=240+k*480;shp(rr(x-14,260,28,170,2),'#c9a227',3);shp(rr(x-20,250,40,16,2),'#c9a227',3)}
 K.ground(430,'#f6d48f');K.dots(40,'#d4a373',H,4,3,440)},
anim(t){const x=((t*30)%(W+80))-40;shp([[x,180],[x+16,172],[x+32,180]],null,2,false,'#333')}
});})();
